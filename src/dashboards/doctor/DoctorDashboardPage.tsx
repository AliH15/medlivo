import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Phone,
  Plus,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { MainLayout } from '../../layouts/MainLayout';
import { DoctorAvatar } from '../../components/DoctorAvatar';
import { AvatarSettingsField } from '../../components/AvatarSettingsField';
import { useAuth } from '../../hooks/useAuth';
import { useRealtimeSubscription } from '../../hooks/useRealtimeSubscription';
import {
  deleteDoctorAvailability,
  fetchDoctorDashboard,
  saveDoctorAvailability,
  updateDoctorAppointmentStatus,
  updateDoctorProfile,
  type DoctorDashboardData,
} from '../../services/doctorDashboardService';
import { AppointmentStatusBadge } from '../../components/AppointmentStatusBadge';
import { formatDisplayDate } from '../../utils/dateFormat';
import { PAKISTAN_CITIES } from '../../data/homepageData';

type DoctorTab = 'appointments' | 'availability' | 'profile';

const DEFAULT_TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
  '06:30 PM',
];

export function DoctorDashboardPage() {
  const { user, session } = useAuth();
  const [activeTab, setActiveTab] = useState<DoctorTab>('appointments');
  const [data, setData] = useState<DoctorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Availability state
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedSlots, setSelectedSlots] = useState<string[]>([
    '10:00 AM',
    '11:00 AM',
    '05:00 PM',
  ]);
  const [customSlot, setCustomSlot] = useState('');
  const [savingSlots, setSavingSlots] = useState(false);

  // Profile state
  const [fullName, setFullName] = useState('');
  const [qualification, setQualification] = useState('');
  const [experienceYears, setExperienceYears] = useState(0);
  const [feePkr, setFeePkr] = useState(0);
  const [clinicName, setClinicName] = useState('');
  const [clinicAddress, setClinicAddress] = useState('');
  const [city, setCity] = useState('Lahore');
  const [about, setAbout] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!session?.access_token) return;
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await fetchDoctorDashboard(session.access_token);
      setData(res);
      setFullName(res.doctor.full_name);
      setQualification(res.doctor.qualification);
      setExperienceYears(res.doctor.experience_years);
      setFeePkr(res.doctor.consultation_fee_pkr);
      setClinicName(res.doctor.clinic_name);
      setClinicAddress(res.doctor.clinic_address);
      setCity(res.doctor.city);
      setAbout(res.doctor.about ?? '');
      setImageUrl(res.doctor.image_url ?? '');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to load doctor dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useRealtimeSubscription({
    channelName: `doctor-appointments-${data?.doctor.id ?? 'none'}`,
    table: 'appointments',
    filter: data?.doctor.id ? `doctor_id=eq.${data.doctor.id}` : undefined,
    enabled: Boolean(data?.doctor.id && session?.access_token),
    onEvent: loadDashboard,
  });

  async function handleAppointmentAction(
    appointmentId: string,
    status: 'Confirmed' | 'Cancelled' | 'Completed'
  ) {
    if (!session?.access_token) return;
    setBusyId(appointmentId);
    setErrorMessage('');
    try {
      await updateDoctorAppointmentStatus(
        appointmentId,
        status,
        session.access_token
      );
      await loadDashboard();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to update status.'
      );
    } finally {
      setBusyId(null);
    }
  }

  function toggleSlot(slot: string) {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  }

  async function handleSaveAvailability(event: FormEvent) {
    event.preventDefault();
    if (!session?.access_token || selectedSlots.length === 0) return;
    setSavingSlots(true);
    setErrorMessage('');
    try {
      await saveDoctorAvailability(
        newDate,
        selectedSlots,
        session.access_token
      );
      await loadDashboard();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to save availability.'
      );
    } finally {
      setSavingSlots(false);
    }
  }

  async function handleDeleteDate(availableDate: string) {
    if (!session?.access_token) return;
    setBusyId(availableDate);
    try {
      await deleteDoctorAvailability(availableDate, session.access_token);
      await loadDashboard();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to remove date.'
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveProfile(event: FormEvent) {
    event.preventDefault();
    if (!session?.access_token) return;
    setSavingProfile(true);
    setProfileSaved(false);
    setErrorMessage('');
    try {
      await updateDoctorProfile(
        {
          fullName,
          qualification,
          experienceYears,
          consultationFeePkr: feePkr,
          clinicName,
          clinicAddress,
          city,
          about,
          imageUrl,
        },
        session.access_token
      );
      setProfileSaved(true);
      await loadDashboard();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to save profile.'
      );
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <MainLayout>
      <section className="border-b border-slate-100 bg-gradient-to-b from-primary-50/60 to-white py-8 dark:border-slate-800 dark:from-navy-800 dark:to-navy-900">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <DoctorAvatar
              name={data?.doctor.full_name || 'Doctor'}
              imageUrl={data?.doctor.image_url}
              className="h-16 w-16 rounded-2xl"
            />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
                Doctor Dashboard
              </span>
              <h1 className="mt-0.5 text-2xl font-extrabold text-navy-900 dark:text-white sm:text-3xl">
                {data?.doctor.full_name || 'Specialist Portal'}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Manage patient appointment requests, clinic availability, and your profile photo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="btn-secondary self-start sm:self-center"
          >
            <Settings className="h-4 w-4" />
            Profile & Photo Settings
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-700">
          {(
            [
              {
                id: 'appointments',
                label: `Appointments (${data?.appointments.length ?? 0})`,
              },
              { id: 'availability', label: 'Available Days & Slots' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {errorMessage && (
          <div className="mb-6 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {loading ? (
          <div className="card-surface flex items-center justify-center py-14 text-sm text-slate-500 dark:text-slate-300">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary-600 dark:text-primary-400" />
            Loading doctor workspace...
          </div>
        ) : (
          <>
            {activeTab === 'appointments' && (
              <div className="space-y-4">
                {data?.appointments.length === 0 ? (
                  <div className="card-surface py-12 text-center text-sm text-slate-500 dark:text-slate-300">
                    No appointments assigned yet.
                  </div>
                ) : (
                  data?.appointments.map((appt) => (
                    <article
                      key={appt.id}
                      className="card-surface flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary-700 dark:text-primary-400">
                            {appt.appointment_code}
                          </span>
                          <AppointmentStatusBadge status={appt.status} />
                        </div>

                        <h3 className="text-lg font-bold text-navy-900 dark:text-white">
                          {appt.patient_name}
                        </h3>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
                            {formatDisplayDate(appt.appointment_date)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-primary-600 dark:text-primary-400" />
                            {appt.appointment_time}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            {appt.patient_phone}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5 text-slate-400" />
                            {appt.patient_email}
                          </span>
                        </div>

                        {appt.notes && (
                          <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-navy-900/70 dark:text-slate-300">
                            <strong>Reason:</strong> {appt.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {appt.status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === appt.id}
                              onClick={() =>
                                handleAppointmentAction(appt.id, 'Confirmed')
                              }
                              className="btn-accent px-3.5 py-2 text-xs"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Accept
                            </button>
                            <button
                              type="button"
                              disabled={busyId === appt.id}
                              onClick={() =>
                                handleAppointmentAction(appt.id, 'Cancelled')
                              }
                              className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </>
                        )}
                        {appt.status === 'Confirmed' && (
                          <button
                            type="button"
                            disabled={busyId === appt.id}
                            onClick={() =>
                              handleAppointmentAction(appt.id, 'Completed')
                            }
                            className="btn-primary px-3.5 py-2 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}

            {activeTab === 'availability' && (
              <div className="grid gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handleSaveAvailability}
                  className="card-surface space-y-4 lg:col-span-5"
                >
                  <h2 className="text-lg font-bold text-navy-900">
                    Add / Update Available Day
                  </h2>
                  <div>
                    <label
                      htmlFor="avail-date"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500"
                    >
                      Date
                    </label>
                    <input
                      id="avail-date"
                      type="date"
                      required
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <span className="mb-2 block text-xs font-semibold uppercase text-slate-500">
                      Select Time Slots
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {Array.from(new Set([...DEFAULT_TIME_SLOTS, ...selectedSlots])).map((slot) => {
                        const active = selectedSlots.includes(slot);
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => toggleSlot(slot)}
                            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                              active
                                ? 'border-accent-600 bg-accent-500 text-white'
                                : 'border-slate-200 bg-slate-50 text-navy-800 hover:border-accent-300 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-200'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={customSlot}
                        onChange={(e) => setCustomSlot(e.target.value)}
                        placeholder="Custom slot (e.g. 07:30 PM)"
                        aria-label="Custom time slot"
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const trimmed = customSlot.trim();
                          if (!trimmed) return;
                          if (!selectedSlots.includes(trimmed)) {
                            setSelectedSlots((prev) => [...prev, trimmed]);
                          }
                          setCustomSlot('');
                        }}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingSlots || selectedSlots.length === 0}
                    className="btn-primary w-full"
                  >
                    <Plus className="h-4 w-4" />
                    {savingSlots ? 'Saving...' : 'Save Day & Slots'}
                  </button>
                </form>

                <div className="space-y-4 lg:col-span-7">
                  <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                    Published Schedule
                  </h2>
                  {data?.availability.length === 0 ? (
                    <div className="card-surface py-10 text-center text-sm text-slate-500 dark:text-slate-300">
                      No availability dates published yet.
                    </div>
                  ) : (
                    data?.availability.map((day) => (
                      <div
                        key={day.id}
                        className="card-surface flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="font-bold text-navy-900 dark:text-white">
                            {formatDisplayDate(day.available_date)}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {day.time_slots.map((slot) => (
                              <span
                                key={slot}
                                className="rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-900/50 dark:text-primary-300"
                              >
                                {slot}
                              </span>
                            ))}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busyId === day.available_date}
                          onClick={() => handleDeleteDate(day.available_date)}
                          className="inline-flex items-center gap-1 self-start rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-900/50 sm:self-center"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="card-surface max-w-2xl space-y-4"
              >
                <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                  Doctor Profile & Photo Settings
                </h2>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Profile Picture
                  </label>
                  <AvatarSettingsField
                    userId={user?.id}
                    displayName={fullName || 'Doctor'}
                    value={imageUrl}
                    onChange={setImageUrl}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Qualification
                    </label>
                    <input
                      type="text"
                      required
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Experience (Years)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Fee (PKR)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={feePkr}
                      onChange={(e) => setFeePkr(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    >
                      {PAKISTAN_CITIES.filter((c) => c !== 'All Cities').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Clinic Name
                    </label>
                    <input
                      type="text"
                      required
                      value={clinicName}
                      onChange={(e) => setClinicName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Clinic Address
                    </label>
                    <input
                      type="text"
                      required
                      value={clinicAddress}
                      onChange={(e) => setClinicAddress(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    About / Bio
                  </label>
                  <textarea
                    rows={3}
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>

                {profileSaved && (
                  <div className="flex items-center gap-2 rounded-xl bg-accent-50 px-3.5 py-2.5 text-xs font-semibold text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">
                    <CheckCircle2 className="h-4 w-4" />
                    Doctor profile updated.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-primary"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </form>
            )}
          </>
        )}
      </section>
    </MainLayout>
  );
}
