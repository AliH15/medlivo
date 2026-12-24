import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Banknote,
  BarChart3,
  CalendarCheck2,
  Check,
  Clock,
  Loader2,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { MainLayout } from '../../layouts/MainLayout';
import { useAuth } from '../../hooks/useAuth';
import { useRealtimeSubscription } from '../../hooks/useRealtimeSubscription';
import {
  createAdminDoctor,
  deleteAdminDoctor,
  deleteAdminPatient,
  fetchAdminOverview,
  updateAdminAppointmentStatus,
  updateAdminDoctor,
  type AdminDoctorRow,
  type AdminOverviewData,
  type DoctorUpsertPayload,
} from '../../services/adminService';
import { AppointmentStatusBadge } from '../../components/AppointmentStatusBadge';
import { formatDisplayDate } from '../../utils/dateFormat';
import { MEDICAL_SPECIALTIES, PAKISTAN_CITIES } from '../../data/homepageData';

type AdminTab = 'analytics' | 'doctors' | 'appointments' | 'patients';

const EMPTY_DOCTOR_FORM: DoctorUpsertPayload = {
  fullName: '',
  specialty: 'Cardiology',
  qualification: '',
  experienceYears: 5,
  consultationFeePkr: 2500,
  clinicName: '',
  clinicAddress: '',
  city: 'Lahore',
  about: '',
  imageUrl: '',
};

export function AdminDashboardPage() {
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Doctor modal/form state
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const [doctorForm, setDoctorForm] =
    useState<DoctorUpsertPayload>(EMPTY_DOCTOR_FORM);
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadOverview = useCallback(async () => {
    if (!session?.access_token) return;
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await fetchAdminOverview(session.access_token);
      setOverview(data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to load admin dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useRealtimeSubscription({
    channelName: 'admin-live-appointments',
    table: 'appointments',
    enabled: Boolean(session?.access_token),
    onEvent: loadOverview,
  });

  useRealtimeSubscription({
    channelName: 'admin-live-doctors',
    table: 'doctors',
    enabled: Boolean(session?.access_token),
    onEvent: loadOverview,
  });

  function openAddDoctor() {
    setEditingDoctorId(null);
    setDoctorForm(EMPTY_DOCTOR_FORM);
    setShowDoctorForm(true);
  }

  function openEditDoctor(doc: AdminDoctorRow) {
    setEditingDoctorId(doc.id);
    setDoctorForm({
      id: doc.id,
      fullName: doc.full_name,
      specialty: doc.specialty,
      qualification: doc.qualification,
      experienceYears: doc.experience_years,
      consultationFeePkr: doc.consultation_fee_pkr,
      clinicName: doc.clinic_name,
      clinicAddress: doc.clinic_address,
      city: doc.city,
      about: doc.about,
      imageUrl: doc.image_url ?? '',
    });
    setShowDoctorForm(true);
  }

  async function handleSaveDoctor(event: FormEvent) {
    event.preventDefault();
    if (!session?.access_token) return;
    setSavingDoctor(true);
    setErrorMessage('');
    try {
      if (editingDoctorId) {
        await updateAdminDoctor(
          { ...doctorForm, id: editingDoctorId },
          session.access_token
        );
      } else {
        await createAdminDoctor(doctorForm, session.access_token);
      }
      setShowDoctorForm(false);
      await loadOverview();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to save doctor.'
      );
    } finally {
      setSavingDoctor(false);
    }
  }

  async function handleDeleteDoctor(id: string) {
    if (!session?.access_token) return;
    setBusyId(id);
    setErrorMessage('');
    try {
      await deleteAdminDoctor(id, session.access_token);
      await loadOverview();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to delete doctor.'
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleAppointmentStatus(
    appointmentId: string,
    status: 'Confirmed' | 'Cancelled'
  ) {
    if (!session?.access_token) return;
    setBusyId(appointmentId);
    setErrorMessage('');
    try {
      await updateAdminAppointmentStatus(
        appointmentId,
        status,
        session.access_token
      );
      await loadOverview();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to update appointment.'
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeletePatient(patientId: string) {
    if (!session?.access_token) return;
    setBusyId(patientId);
    setErrorMessage('');
    try {
      await deleteAdminPatient(patientId, session.access_token);
      await loadOverview();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to remove patient.'
      );
    } finally {
      setBusyId(null);
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredDoctors = (overview?.doctors ?? []).filter(
    (d) =>
      !normalizedQuery ||
      d.full_name.toLowerCase().includes(normalizedQuery) ||
      d.specialty.toLowerCase().includes(normalizedQuery) ||
      d.city.toLowerCase().includes(normalizedQuery)
  );
  const filteredAppointments = (overview?.appointments ?? []).filter(
    (a) =>
      !normalizedQuery ||
      a.appointment_code.toLowerCase().includes(normalizedQuery) ||
      a.patient_name.toLowerCase().includes(normalizedQuery) ||
      a.doctor_name.toLowerCase().includes(normalizedQuery)
  );
  const filteredPatients = (overview?.patients ?? []).filter(
    (p) =>
      !normalizedQuery ||
      p.full_name.toLowerCase().includes(normalizedQuery) ||
      p.email.toLowerCase().includes(normalizedQuery) ||
      p.city.toLowerCase().includes(normalizedQuery)
  );

  const analytics = overview?.analytics;

  return (
    <MainLayout>
      <section className="border-b border-slate-100 bg-gradient-to-b from-primary-50/60 to-white py-8 dark:border-slate-800 dark:from-navy-800 dark:to-navy-900">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Control Center (RBAC Protected)
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-navy-900 dark:text-white sm:text-3xl">
              Medlivo Platform Administration
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Manage doctors, patients, appointments, and platform analytics.
            </p>
          </div>
          <button type="button" onClick={openAddDoctor} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Doctor
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* KPI Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-surface flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
              <Stethoscope className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                Total Doctors
              </p>
              <p className="text-2xl font-extrabold text-navy-900">
                {analytics?.totalDoctors ?? 0}
              </p>
            </div>
          </div>

          <div className="card-surface flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-50 text-accent-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                Total Patients
              </p>
              <p className="text-2xl font-extrabold text-navy-900">
                {analytics?.totalPatients ?? 0}
              </p>
            </div>
          </div>

          <div className="card-surface flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
              <CalendarCheck2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                Total Appointments
              </p>
              <p className="text-2xl font-extrabold text-navy-900">
                {analytics?.totalAppointments ?? 0}
              </p>
            </div>
          </div>

          <div className="card-surface flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                Pending ({analytics?.pendingAppointments ?? 0}) / Revenue
              </p>
              <p className="inline-flex items-center gap-1 text-xl font-extrabold text-navy-900 dark:text-white">
                <Banknote className="h-5 w-5 text-accent-500" />
                PKR {(analytics?.totalRevenuePkr ?? 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {(
            [
              { id: 'analytics', label: 'Analytics' },
              {
                id: 'doctors',
                label: `Doctors (${overview?.doctors.length ?? 0})`,
              },
              {
                id: 'appointments',
                label: `Appointments (${overview?.appointments.length ?? 0})`,
              },
              {
                id: 'patients',
                label: `Patients (${overview?.patients.length ?? 0})`,
              },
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

        {/* Search Bar for Doctors, Appointments, Patients */}
        {activeTab !== 'analytics' && (
          <div className="relative mb-5 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-navy-900 focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-navy-800 dark:text-white"
            />
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {loading ? (
          <div className="card-surface flex items-center justify-center py-14 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary-600" />
            Loading admin data...
          </div>
        ) : (
          <>
            {activeTab === 'analytics' && analytics && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="card-surface">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
                    <BarChart3 className="h-5 w-5 text-primary-600" />
                    Appointment Status Breakdown
                  </h2>
                  <div className="mt-5 space-y-3 text-sm">
                    {[
                      {
                        label: 'Pending',
                        count: analytics.pendingAppointments,
                        color: 'bg-amber-500',
                      },
                      {
                        label: 'Confirmed',
                        count: analytics.confirmedAppointments,
                        color: 'bg-accent-500',
                      },
                      {
                        label: 'Completed',
                        count: analytics.completedAppointments,
                        color: 'bg-primary-600',
                      },
                      {
                        label: 'Cancelled',
                        count: analytics.cancelledAppointments,
                        color: 'bg-red-500',
                      },
                    ].map((row) => {
                      const pct = analytics.totalAppointments
                        ? Math.round((row.count / analytics.totalAppointments) * 100)
                        : 0;
                      return (
                        <div key={row.label}>
                          <div className="mb-1 flex justify-between font-medium">
                            <span>{row.label}</span>
                            <span>
                              {row.count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${row.color}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="card-surface">
                  <h2 className="text-lg font-bold text-navy-900">
                    Appointments by Specialty
                  </h2>
                  {analytics.specialtyBreakdown.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500">
                      No appointments recorded yet.
                    </p>
                  ) : (
                    <div className="mt-5 space-y-3 text-sm">
                      {analytics.specialtyBreakdown.map((item) => (
                        <div
                          key={item.specialty}
                          className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5"
                        >
                          <span className="font-semibold text-navy-900">
                            {item.specialty}
                          </span>
                          <span className="rounded-full bg-primary-50 px-3 py-0.5 text-xs font-bold text-primary-700">
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'doctors' && (
              <div className="space-y-4">
                {filteredDoctors.length === 0 ? (
                  <div className="card-surface py-12 text-center">
                    <p className="font-bold text-navy-900 dark:text-white">No matching doctors found</p>
                    <button
                      type="button"
                      onClick={openAddDoctor}
                      className="btn-primary mt-4"
                    >
                      Add Doctor
                    </button>
                  </div>
                ) : (
                  filteredDoctors.map((doc) => (
                    <article
                      key={doc.id}
                      className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
                          {doc.specialty}
                        </span>
                        <h3 className="mt-1.5 text-lg font-bold text-navy-900">
                          {doc.full_name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {doc.qualification} • {doc.experience_years} yrs •{' '}
                          {doc.clinic_name}, {doc.city}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-extrabold text-navy-900">
                          PKR {doc.consultation_fee_pkr.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditDoctor(doc)}
                          className="btn-secondary px-3 py-2 text-xs"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyId === doc.id}
                          onClick={() => handleDeleteDoctor(doc.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}

            {activeTab === 'appointments' && (
              <div className="space-y-4">
                {filteredAppointments.map((appt) => (
                  <article
                    key={appt.id}
                    className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary-700">
                          {appt.appointment_code}
                        </span>
                        <AppointmentStatusBadge status={appt.status} />
                      </div>
                      <h3 className="text-base font-bold text-navy-900">
                        {appt.patient_name} → {appt.doctor_name} ({appt.specialty})
                      </h3>
                      <p className="text-xs text-slate-500">
                        {formatDisplayDate(appt.appointment_date)} at{' '}
                        {appt.appointment_time} • {appt.patient_phone} •{' '}
                        {appt.patient_email}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {appt.status === 'Pending' && (
                        <button
                          type="button"
                          disabled={busyId === appt.id}
                          onClick={() =>
                            handleAppointmentStatus(appt.id, 'Confirmed')
                          }
                          className="btn-accent px-3 py-2 text-xs"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Confirm
                        </button>
                      )}
                      {(appt.status === 'Pending' ||
                        appt.status === 'Confirmed') && (
                        <button
                          type="button"
                          disabled={busyId === appt.id}
                          onClick={() =>
                            handleAppointmentStatus(appt.id, 'Cancelled')
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {activeTab === 'patients' && (
              <div className="card-surface overflow-x-auto p-0">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-700 dark:bg-navy-900/70 dark:text-slate-400">
                    <tr>
                      <th className="px-5 py-3.5">Patient</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Phone</th>
                      <th className="px-5 py-3.5">City</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {filteredPatients.map((patient) => (
                      <tr key={patient.id}>
                        <td className="px-5 py-3.5 font-semibold text-navy-900 dark:text-white">
                          {patient.full_name || '—'}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                          {patient.email}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                          {patient.phone || '—'}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                          {patient.city}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            disabled={busyId === patient.id}
                            onClick={() => handleDeletePatient(patient.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>

      {/* Add/Edit Doctor Modal */}
      {showDoctorForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-card dark:border dark:border-slate-700 dark:bg-navy-800 sm:p-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-xl font-extrabold text-navy-900">
                {editingDoctorId ? 'Edit Doctor' : 'Add New Doctor'}
              </h2>
              <button
                type="button"
                onClick={() => setShowDoctorForm(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDoctor} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={doctorForm.fullName}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, fullName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Specialty
                  </label>
                  <select
                    value={doctorForm.specialty}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, specialty: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    {MEDICAL_SPECIALTIES.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Qualification
                  </label>
                  <input
                    type="text"
                    required
                    value={doctorForm.qualification}
                    onChange={(e) =>
                      setDoctorForm({
                        ...doctorForm,
                        qualification: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Experience (Yrs)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={doctorForm.experienceYears}
                    onChange={(e) =>
                      setDoctorForm({
                        ...doctorForm,
                        experienceYears: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Fee (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={doctorForm.consultationFeePkr}
                    onChange={(e) =>
                      setDoctorForm({
                        ...doctorForm,
                        consultationFeePkr: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Clinic Name
                  </label>
                  <input
                    type="text"
                    required
                    value={doctorForm.clinicName}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, clinicName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    City
                  </label>
                  <select
                    value={doctorForm.city}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, city: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    {PAKISTAN_CITIES.filter((c) => c !== 'All Cities').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Clinic Address
                </label>
                <input
                  type="text"
                  required
                  value={doctorForm.clinicAddress}
                  onChange={(e) =>
                    setDoctorForm({
                      ...doctorForm,
                      clinicAddress: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDoctorForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingDoctor}
                  className="btn-primary"
                >
                  {savingDoctor ? 'Saving...' : 'Save Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
