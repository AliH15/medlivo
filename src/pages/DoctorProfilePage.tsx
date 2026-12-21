import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Languages,
  MapPin,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { DOCTORS } from '../data/doctorsData';
import { fetchDoctorById } from '../services/doctorsService';
import type { Doctor } from '../types';
import { formatDisplayDate } from '../utils/dateFormat';

export function DoctorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState<Doctor | undefined>(() =>
    DOCTORS.find((item) => item.id === id)
  );

  useEffect(() => {
    if (!id) return;
    fetchDoctorById(id).then((loaded) => {
      if (loaded) setDoctor(loaded);
    });
  }, [id]);

  const [selectedDate, setSelectedDate] = useState(
    doctor?.availability[0]?.date ?? ''
  );
  const [selectedTime, setSelectedTime] = useState(
    doctor?.availability[0]?.slots[0] ?? ''
  );

  if (!doctor) {
    return (
      <MainLayout>
        <section className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="text-2xl font-extrabold text-navy-900">Doctor Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            The doctor profile you requested could not be found.
          </p>
          <Link to="/doctors" className="btn-primary mt-6">
            Browse All Doctors
          </Link>
        </section>
      </MainLayout>
    );
  }

  const activeDay =
    doctor.availability.find((day) => day.date === selectedDate) ??
    doctor.availability[0];

  function handleSelectDate(date: string) {
    setSelectedDate(date);
    const matchingDay = doctor?.availability.find((d) => d.date === date);
    setSelectedTime(matchingDay?.slots[0] ?? '');
  }

  function handleProceedToBook() {
    if (!doctor || !selectedDate || !selectedTime) return;
    const params = new URLSearchParams({
      date: selectedDate,
      time: selectedTime,
    });
    navigate(`/book/${doctor.id}?${params.toString()}`);
  }

  return (
    <MainLayout>
      <div className="border-b border-slate-100 bg-slate-50/60 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Doctor Discovery
          </Link>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Profile, Clinic, Reviews */}
          <div className="space-y-8 lg:col-span-8">
            <div className="card-surface flex flex-col gap-6 sm:flex-row">
              <img
                src={doctor.imageUrl}
                alt={doctor.fullName}
                className="h-36 w-36 shrink-0 rounded-2xl object-cover object-top"
              />

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
                    {doctor.specialty}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    PMC Verified
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {doctor.rating.toFixed(1)} ({doctor.reviewCount} reviews)
                  </span>
                </div>

                <h1 className="mt-3 text-2xl font-extrabold text-navy-900 sm:text-3xl">
                  {doctor.fullName}
                </h1>
                <p className="mt-1 text-sm font-semibold text-primary-700">
                  {doctor.qualification}
                </p>

                <div className="mt-4 grid gap-2.5 text-sm text-slate-600 sm:grid-cols-2">
                  <p className="flex items-center gap-2">
                    <Award className="h-4 w-4 shrink-0 text-accent-600" />
                    <span>{doctor.experienceYears} years clinical experience</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Languages className="h-4 w-4 shrink-0 text-primary-600" />
                    <span>{doctor.languages.join(', ')}</span>
                  </p>
                  <p className="flex items-start gap-2 sm:col-span-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
                    <span>
                      <strong>{doctor.clinicName}</strong> — {doctor.clinicAddress},{' '}
                      {doctor.city}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="card-surface">
              <h2 className="text-lg font-bold text-navy-900">About Doctor</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {doctor.about}
              </p>
            </div>

            {/* Patient Reviews */}
            <div className="card-surface">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-navy-900">Patient Reviews</h2>
                  <p className="text-xs text-slate-500">
                    Verified feedback from Medlivo appointments
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-700">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {doctor.rating.toFixed(1)} / 5.0
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {doctor.reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-navy-900">
                          {review.patientName}
                        </span>
                        {review.verifiedVisit && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-accent-50 px-2 py-0.5 text-[11px] font-semibold text-accent-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Verified Visit
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">{review.date}</span>
                    </div>

                    <div className="mt-1.5 flex items-center gap-0.5">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>

                    <p className="mt-2 text-sm text-slate-600">{review.comment}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Fee & Availability Slot Picker */}
          <aside className="lg:col-span-4">
            <div className="card-surface sticky top-24 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Consultation Fee
                  </span>
                  <p className="text-2xl font-extrabold text-navy-900">
                    PKR {doctor.consultationFeePkr.toLocaleString()}
                  </p>
                </div>
                <span className="rounded-xl bg-accent-50 px-3 py-1.5 text-xs font-semibold text-accent-700">
                  Pay at Clinic
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-navy-900">
                  1. Select Available Date
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                  {doctor.availability.map((day) => {
                    const isSelected = day.date === activeDay?.date;
                    return (
                      <button
                        key={day.date}
                        type="button"
                        onClick={() => handleSelectDate(day.date)}
                        className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-all ${
                          isSelected
                            ? 'border-primary-600 bg-primary-50 text-primary-700 shadow-sm'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-primary-200'
                        }`}
                      >
                        <span className="block">{formatDisplayDate(day.date)}</span>
                        <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
                          {day.slots.length} slots
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeDay && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
                    <Clock className="h-4 w-4 text-primary-600" />
                    2. Select Time Slot
                  </h3>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {activeDay.slots.map((slot) => {
                      const isSelected = slot === selectedTime;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedTime(slot)}
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                            isSelected
                              ? 'border-accent-600 bg-accent-500 text-white shadow-sm'
                              : 'border-slate-200 bg-slate-50/70 text-navy-800 hover:border-accent-300 hover:bg-accent-50'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleProceedToBook}
                disabled={!selectedDate || !selectedTime}
                className="btn-primary w-full py-3"
              >
                <CalendarCheck2 className="h-4 w-4" />
                Book Appointment ({selectedTime})
              </button>

              <p className="text-center text-xs text-slate-500">
                Instant booking confirmation • No hidden charges
              </p>
            </div>
          </aside>
        </div>
      </section>
    </MainLayout>
  );
}
