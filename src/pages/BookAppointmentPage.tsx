import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { DoctorAvatar } from '../components/DoctorAvatar';
import { fetchDoctorById, fetchDoctors } from '../services/doctorsService';
import type { Doctor } from '../types';
import { formatDisplayDate } from '../utils/dateFormat';
import {
  bookAppointment,
  createStripeCheckoutSession,
  fetchBookedSlots,
  type BookedAppointmentRecord,
} from '../services/appointmentsService';
import { AppointmentStatusBadge } from '../components/AppointmentStatusBadge';
import { useAuth } from '../hooks/useAuth';
import { useRealtimeSubscription } from '../hooks/useRealtimeSubscription';

export function BookAppointmentPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { session, profile, user } = useAuth();

  const [doctorsList, setDoctorsList] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [selectedDoctorId, setSelectedDoctorId] = useState(id ?? '');

  const [selectedDate, setSelectedDate] = useState(
    searchParams.get('date') ?? ''
  );
  const [selectedTime, setSelectedTime] = useState(
    searchParams.get('time') ?? ''
  );

  useEffect(() => {
    let active = true;
    setLoadingDoctors(true);

    Promise.allSettled([
      fetchDoctors(),
      id ? fetchDoctorById(id) : Promise.resolve(null),
    ])
      .then(([listRes, detailRes]) => {
        if (!active) return;

        const loadedList =
          listRes.status === 'fulfilled' ? listRes.value : [];
        const loadedDoc =
          detailRes.status === 'fulfilled' ? detailRes.value : null;

        let merged = [...loadedList];
        if (loadedDoc) {
          merged = merged.some((d) => d.id === loadedDoc.id)
            ? merged.map((d) => (d.id === loadedDoc.id ? loadedDoc : d))
            : [loadedDoc, ...merged];
        }

        setDoctorsList(merged);

        const targetDoc = loadedDoc ?? merged[0];
        if (targetDoc) {
          setSelectedDoctorId(targetDoc.id);
          if (!searchParams.get('date') && targetDoc.availability[0]?.date) {
            setSelectedDate(targetDoc.availability[0].date);
          }
          if (!searchParams.get('time') && targetDoc.availability[0]?.slots[0]) {
            setSelectedTime(targetDoc.availability[0].slots[0]);
          }
        }
      })
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });

    return () => {
      active = false;
    };
  }, [id, searchParams]);

  const doctor =
    doctorsList.find((doc) => doc.id === selectedDoctorId) ?? doctorsList[0];

  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (profile?.full_name && !patientName) setPatientName(profile.full_name);
    if (profile?.phone && !patientPhone) setPatientPhone(profile.phone);
    if ((profile?.email || user?.email) && !patientEmail) {
      setPatientEmail(profile?.email || user?.email || '');
    }
  }, [profile, user, patientName, patientPhone, patientEmail]);

  const [submitting, setSubmitting] = useState(false);
  const [payingOnline, setPayingOnline] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookedAppointmentRecord | null>(null);

  const activeDay =
    doctor?.availability.find((d) => d.date === selectedDate) ??
    doctor?.availability[0];

  useEffect(() => {
    let cancelled = false;
    if (!doctor?.id || !selectedDate) return;

    setLoadingSlots(true);
    fetchBookedSlots(doctor.id, selectedDate)
      .then((times) => {
        if (!cancelled) {
          setBookedSlots(times);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBookedSlots([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingSlots(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [doctor?.id, selectedDate]);

  useRealtimeSubscription({
    channelName: `booking-slots-${doctor?.id ?? 'none'}`,
    table: 'appointments',
    filter: doctor?.id ? `doctor_id=eq.${doctor.id}` : undefined,
    enabled: Boolean(doctor?.id && selectedDate),
    onEvent: () => {
      if (!doctor?.id || !selectedDate) return;
      fetchBookedSlots(doctor.id, selectedDate)
        .then(setBookedSlots)
        .catch(() => {});
    },
  });

  function handleDoctorChange(newDoctorId: string) {
    setSelectedDoctorId(newDoctorId);
    const nextDoctor = doctorsList.find((d) => d.id === newDoctorId);
    const nextDate = nextDoctor?.availability[0]?.date ?? '';
    const nextTime = nextDoctor?.availability[0]?.slots[0] ?? '';
    setSelectedDate(nextDate);
    setSelectedTime(nextTime);
    setErrorMessage('');
  }

  function handleDateChange(newDate: string) {
    setSelectedDate(newDate);
    const matching = doctor?.availability.find((d) => d.date === newDate);
    setSelectedTime(matching?.slots[0] ?? '');
    setErrorMessage('');
  }

  function validateForm(): string | null {
    if (!selectedDate || !selectedTime) {
      return 'Please select an available appointment date and time slot.';
    }
    if (bookedSlots.includes(selectedTime)) {
      return 'That time slot is already booked. Please choose another available slot.';
    }
    if (patientName.trim().length < 2) {
      return 'Please enter the patient’s full name (at least 2 characters).';
    }
    const cleanPhone = patientPhone.replace(/[\s-]/g, '');
    if (!/^(?:\+92|0)3\d{9}$/.test(cleanPhone)) {
      return 'Please enter a valid Pakistani mobile number (e.g. 03001234567 or +923001234567).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientEmail.trim())) {
      return 'Please enter a valid email address.';
    }
    return null;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorMessage('');

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const record = await bookAppointment(
        {
          doctorId: doctor.id,
          doctorName: doctor.fullName,
          specialty: doctor.specialty,
          clinicAddress: `${doctor.clinicName}, ${doctor.clinicAddress}, ${doctor.city}`,
          consultationFeePkr: doctor.consultationFeePkr,
          appointmentDate: selectedDate,
          appointmentTime: selectedTime,
          patientName: patientName.trim(),
          patientPhone: patientPhone.trim(),
          patientEmail: patientEmail.trim(),
          notes: notes.trim() || undefined,
        },
        session?.access_token
      );

      setConfirmedBooking(record);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to complete appointment booking.';
      setErrorMessage(msg);
      // Refresh booked slots in case of a 409 conflict
      fetchBookedSlots(doctor.id, selectedDate)
        .then(setBookedSlots)
        .catch(() => {});
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedBooking) {
    return (
      <MainLayout>
        <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
          <div className="card-surface border-accent-200 p-8 text-center dark:border-accent-800/50">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-50 text-accent-600 dark:bg-accent-900/40 dark:text-accent-400">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <h1 className="mt-4 text-2xl font-extrabold text-navy-900 dark:text-white sm:text-3xl">
              Appointment Request Submitted
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Save your unique Appointment ID below to track status updates anytime.
            </p>

            <div className="mt-6 rounded-2xl border border-primary-100 bg-primary-50/70 p-4 dark:border-primary-800/60 dark:bg-primary-950/60">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary-700 dark:text-primary-300">
                Unique Appointment ID
              </span>
              <p className="mt-1 font-mono text-2xl font-extrabold tracking-wide text-navy-900 dark:text-white">
                {confirmedBooking.appointment_code}
              </p>
              <div className="mt-2 flex justify-center">
                <AppointmentStatusBadge status={confirmedBooking.status} />
              </div>
            </div>

            <div className="mt-6 space-y-2.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-5 text-left text-sm dark:border-slate-700 dark:bg-navy-900/70">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">Doctor</span>
                <span className="font-semibold text-navy-900 dark:text-white">
                  {confirmedBooking.doctor_name} ({confirmedBooking.specialty})
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">Date & Time</span>
                <span className="font-semibold text-navy-900 dark:text-white">
                  {formatDisplayDate(confirmedBooking.appointment_date)} at{' '}
                  {confirmedBooking.appointment_time}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">Clinic</span>
                <span className="text-right font-medium text-navy-800 dark:text-slate-200">
                  {confirmedBooking.clinic_address}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-t border-slate-200 pt-2.5 dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400">Consultation Fee</span>
                <span className="font-extrabold text-navy-900 dark:text-white">
                  PKR {confirmedBooking.consultation_fee_pkr.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                disabled={payingOnline}
                onClick={async () => {
                  setPayingOnline(true);
                  try {
                    const { url } = await createStripeCheckoutSession(
                      confirmedBooking.id
                    );
                    window.location.href = url;
                  } catch (err) {
                    setErrorMessage(
                      err instanceof Error
                        ? err.message
                        : 'Unable to start online payment.'
                    );
                    setPayingOnline(false);
                  }
                }}
                className="btn-accent"
              >
                {payingOnline ? 'Redirecting to Stripe...' : 'Pay Online Now (Stripe)'}
              </button>
              <Link
                to={`/track?code=${encodeURIComponent(confirmedBooking.appointment_code)}`}
                className="btn-primary"
              >
                Track Appointment Status
              </Link>
              <Link to="/doctors" className="btn-secondary">
                Browse More Doctors
              </Link>
            </div>
          </div>
        </section>
      </MainLayout>
    );
  }

  if (loadingDoctors) {
    return (
      <MainLayout>
        <section className="flex min-h-[50vh] items-center justify-center px-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary-600 dark:text-primary-400">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading booking schedule...
          </div>
        </section>
      </MainLayout>
    );
  }

  if (!doctor) {
    return (
      <MainLayout>
        <section className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            No Doctor Selected
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Please select a verified doctor from the directory to book an appointment.
          </p>
          <Link to="/doctors" className="btn-primary mt-6">
            Browse Doctors
          </Link>
        </section>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="border-b border-slate-100 bg-slate-50/60 py-4 dark:border-slate-800 dark:bg-navy-800/60">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            to={`/doctors/${doctor.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {doctor.fullName}
          </Link>
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
            Online Appointment Booking
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold text-navy-900">
            Complete Your Appointment Reservation
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Protected by atomic slot locking to prevent double bookings.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Booking Form */}
          <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-8">
            <div className="card-surface space-y-5">
              <h2 className="text-lg font-bold text-navy-900">
                1. Doctor & Schedule
              </h2>

              <div>
                <label
                  htmlFor="booking-doctor"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Select Doctor
                </label>
                <select
                  id="booking-doctor"
                  value={doctor.id}
                  onChange={(e) => handleDoctorChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-navy-900 focus:border-primary-500 focus:bg-white focus:outline-none"
                >
                  {doctorsList.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.fullName} — {doc.specialty} ({doc.city}) • PKR{' '}
                      {doc.consultationFeePkr.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-primary-600" />
                  Select Appointment Date
                </span>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {doctor.availability.map((day) => {
                    const isSelected = day.date === activeDay?.date;
                    return (
                      <button
                        key={day.date}
                        type="button"
                        onClick={() => handleDateChange(day.date)}
                        className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-all ${
                          isSelected
                            ? 'border-primary-600 bg-primary-50 text-primary-700 dark:border-primary-400 dark:bg-primary-900/50 dark:text-primary-300'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-primary-200 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-200'
                        }`}
                      >
                        {formatDisplayDate(day.date)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeDay && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-accent-600" />
                      Select Time Slot
                    </span>
                    {loadingSlots && (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <Loader2 className="h-3 w-3 animate-spin" /> Checking availability...
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {activeDay.slots.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      const isSelected = slot === selectedTime && !isBooked;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setSelectedTime(slot)}
                          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                            isBooked
                              ? 'cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400 line-through dark:border-slate-800 dark:bg-navy-900/50 dark:text-slate-500'
                              : isSelected
                                ? 'border-accent-600 bg-accent-500 text-white shadow-sm'
                                : 'border-slate-200 bg-slate-50/70 text-navy-800 hover:border-accent-300 hover:bg-accent-50 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-200 dark:hover:bg-navy-700'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="card-surface space-y-4">
              <h2 className="text-lg font-bold text-navy-900">
                2. Patient Information
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="patient-name"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    Patient Full Name *
                  </label>
                  <input
                    id="patient-name"
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Ali Hassan"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="patient-phone"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    Mobile Number (Pakistan) *
                  </label>
                  <input
                    id="patient-phone"
                    type="tel"
                    required
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="03001234567 or +923001234567"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="patient-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Email Address *
                </label>
                <input
                  id="patient-email"
                  type="email"
                  required
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  placeholder="patient@example.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>

              <div>
                <label
                  htmlFor="patient-notes"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Reason for Visit (Optional)
                </label>
                <textarea
                  id="patient-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Briefly describe symptoms or questions for the doctor..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>

              {errorMessage && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-3"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Confirming Reservation...
                  </>
                ) : (
                  <>
                    <CalendarCheck2 className="h-4 w-4" />
                    Confirm Appointment
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-4">
            <div className="card-surface sticky top-24 space-y-4">
              <div className="flex items-center gap-3.5 border-b border-slate-100 pb-4 dark:border-slate-700">
                <DoctorAvatar
                  name={doctor.fullName}
                  imageUrl={doctor.imageUrl}
                  className="h-16 w-16 rounded-2xl"
                />
                <div>
                  <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">
                    {doctor.specialty}
                  </span>
                  <h3 className="text-base font-bold text-navy-900 dark:text-white">
                    {doctor.fullName}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{doctor.qualification}</p>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <p className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" />
                  <span>
                    {doctor.clinicName}, {doctor.clinicAddress}, {doctor.city}
                  </span>
                </p>
                <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Calendar className="h-4 w-4 shrink-0 text-accent-600 dark:text-accent-400" />
                  <span>
                    {selectedDate ? formatDisplayDate(selectedDate) : 'Select date'} •{' '}
                    {selectedTime || 'Select time'}
                  </span>
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-700">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Consultation Fee
                </span>
                <span className="text-xl font-extrabold text-navy-900 dark:text-white">
                  PKR {doctor.consultationFeePkr.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-primary-50/70 p-3 text-xs text-primary-800 dark:bg-primary-900/40 dark:text-primary-200">
                <ShieldCheck className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" />
                <span>
                  Atomic slot reservation guarantees no duplicate bookings.
                </span>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </MainLayout>
  );
}
