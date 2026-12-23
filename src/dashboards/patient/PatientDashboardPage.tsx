import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Loader2,
  LogOut,
  MapPin,
  Settings,
  XCircle,
} from 'lucide-react';
import { MainLayout } from '../../layouts/MainLayout';
import { DoctorAvatar } from '../../components/DoctorAvatar';
import { AvatarSettingsField } from '../../components/AvatarSettingsField';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import {
  cancelMyAppointment,
  fetchMyAppointments,
  type BookedAppointmentRecord,
} from '../../services/appointmentsService';
import { AppointmentStatusBadge } from '../../components/AppointmentStatusBadge';
import { formatDisplayDate } from '../../utils/dateFormat';
import { PAKISTAN_CITIES } from '../../data/homepageData';

type DashboardTab = 'upcoming' | 'history' | 'profile';

export function PatientDashboardPage() {
  const { user, profile, session, signOut, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<DashboardTab>('upcoming');
  const [appointments, setAppointments] = useState<BookedAppointmentRecord[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Profile edit state
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [city, setCity] = useState(profile?.city ?? 'Lahore');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
    setPhone(profile?.phone ?? '');
    setCity(profile?.city ?? 'Lahore');
    setAvatarUrl(profile?.avatar_url ?? '');
  }, [profile]);

  const loadAppointments = useCallback(async () => {
    if (!session?.access_token) return;
    setLoadingAppointments(true);
    setErrorMessage('');
    try {
      const list = await fetchMyAppointments(session.access_token);
      setAppointments(list);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to load your appointments.'
      );
    } finally {
      setLoadingAppointments(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const todayIso = new Date().toISOString().slice(0, 10);

  const upcomingAppointments = useMemo(
    () =>
      appointments.filter(
        (a) =>
          (a.status === 'Pending' || a.status === 'Confirmed') &&
          a.appointment_date >= todayIso
      ),
    [appointments, todayIso]
  );

  const historyAppointments = useMemo(
    () =>
      appointments.filter(
        (a) =>
          a.status === 'Completed' ||
          a.status === 'Cancelled' ||
          a.appointment_date < todayIso
      ),
    [appointments, todayIso]
  );

  async function handleCancelAppointment(appointmentId: string) {
    if (!session?.access_token) return;
    setCancellingId(appointmentId);
    setErrorMessage('');
    try {
      const updated = await cancelMyAppointment(
        appointmentId,
        session.access_token
      );
      setAppointments((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to cancel appointment.'
      );
    } finally {
      setCancellingId(null);
    }
  }

  async function handleProfileSave(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setErrorMessage('');
    setProfileSaved(false);
    setSavingProfile(true);

    try {
      const { error } = await supabase
        .from('users')
        .update({
          full_name: fullName.trim(),
          phone: phone.trim(),
          city,
          avatar_url: avatarUrl.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      await refreshProfile();
      setProfileSaved(true);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to update profile.'
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleLogout() {
    await signOut();
    navigate('/login');
  }

  const displayedList =
    activeTab === 'upcoming' ? upcomingAppointments : historyAppointments;

  return (
    <MainLayout>
      <section className="border-b border-slate-100 bg-gradient-to-b from-primary-50/60 to-white py-8 dark:border-slate-800 dark:from-navy-800 dark:to-navy-900">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <DoctorAvatar
              name={profile?.full_name || user?.email || 'Patient'}
              imageUrl={profile?.avatar_url}
              className="h-16 w-16 rounded-2xl"
            />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
                Patient Dashboard
              </span>
              <h1 className="mt-0.5 text-2xl font-extrabold text-navy-900 dark:text-white sm:text-3xl">
                Welcome, {profile?.full_name || user?.email}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Manage your upcoming visits, appointment history, and profile photo.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="btn-secondary"
            >
              <Settings className="h-4 w-4" />
              Settings
            </button>
            <Link to="/doctors" className="btn-primary">
              <CalendarPlus className="h-4 w-4" />
              Book New Appointment
            </Link>
            <button type="button" onClick={handleLogout} className="btn-secondary">
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setActiveTab('upcoming')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'upcoming'
                ? 'bg-primary-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-800'
            }`}
          >
            Upcoming Appointments ({upcomingAppointments.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'history'
                ? 'bg-primary-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-800'
            }`}
          >
            Appointment History ({historyAppointments.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'profile'
                ? 'bg-primary-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-800'
            }`}
          >
            <Settings className="h-4 w-4" />
            Settings & Photo
          </button>
        </div>

        {errorMessage && (
          <div className="mb-6 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {activeTab === 'profile' ? (
          <div className="card-surface max-w-xl p-6 sm:p-8">
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">
              Account & Photo Settings
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Upload your profile photo and update your contact details.
            </p>

            <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Profile Photo
                </label>
                <AvatarSettingsField
                  userId={user?.id}
                  displayName={fullName || user?.email || 'Patient'}
                  value={avatarUrl}
                  onChange={setAvatarUrl}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email ?? ''}
                  className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 dark:border-slate-700 dark:bg-navy-900/70 dark:text-slate-400"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-phone"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-city"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                  >
                    City
                  </label>
                  <select
                    id="profile-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:outline-none"
                  >
                    {PAKISTAN_CITIES.filter((c) => c !== 'All Cities').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {profileSaved && (
                <div className="flex items-center gap-2 rounded-xl bg-accent-50 px-3.5 py-2.5 text-xs font-semibold text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Profile updated successfully.
                </div>
              )}

              <button type="submit" disabled={savingProfile} className="btn-primary">
                {savingProfile ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Profile Changes'
                )}
              </button>
            </form>
          </div>
        ) : loadingAppointments ? (
          <div className="card-surface flex items-center justify-center py-14 text-sm font-medium text-slate-500 dark:text-slate-300">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary-600 dark:text-primary-400" />
            Loading your appointments...
          </div>
        ) : displayedList.length === 0 ? (
          <div className="card-surface py-14 text-center">
            <p className="text-lg font-bold text-navy-900 dark:text-white">
              {activeTab === 'upcoming'
                ? 'No upcoming appointments'
                : 'No past appointment history yet'}
            </p>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              Discover verified specialists and book your next consultation online.
            </p>
            <Link to="/doctors" className="btn-primary mt-5">
              Find a Doctor
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedList.map((appt) => {
              const canCancel =
                activeTab === 'upcoming' &&
                (appt.status === 'Pending' || appt.status === 'Confirmed');

              return (
                <article
                  key={appt.id}
                  className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-primary-700 dark:text-primary-400">
                        {appt.appointment_code}
                      </span>
                      <AppointmentStatusBadge status={appt.status} />
                    </div>

                    <h3 className="text-lg font-bold text-navy-900 dark:text-white">
                      {appt.doctor_name}{' '}
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        • {appt.specialty}
                      </span>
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
                        <MapPin className="h-3.5 w-3.5 text-primary-600 dark:text-primary-400" />
                        {appt.clinic_address}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 dark:border-slate-700 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <span className="text-base font-extrabold text-navy-900 dark:text-white">
                      PKR {appt.consultation_fee_pkr.toLocaleString()}
                    </span>

                    {canCancel && (
                      <button
                        type="button"
                        disabled={cancellingId === appt.id}
                        onClick={() => handleCancelAppointment(appt.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-900/50"
                      >
                        {cancellingId === appt.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        Cancel Appointment
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </MainLayout>
  );
}
