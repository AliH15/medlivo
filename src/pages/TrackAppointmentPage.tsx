import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  Search,
  UserCheck,
} from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import {
  trackAppointmentStatus,
  type BookedAppointmentRecord,
} from '../services/appointmentsService';
import { AppointmentStatusBadge } from '../components/AppointmentStatusBadge';
import { useRealtimeSubscription } from '../hooks/useRealtimeSubscription';
import { formatDisplayDate } from '../utils/dateFormat';

export function TrackAppointmentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get('code') ?? '';
  const paidSuccess = searchParams.get('paid') === 'true';

  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [record, setRecord] = useState<BookedAppointmentRecord | null>(null);

  async function lookupCode(targetCode: string) {
    const trimmed = targetCode.trim().toUpperCase();
    if (!trimmed) {
      setErrorMessage('Please enter your Appointment ID (e.g. MED-A1B2C3).');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setRecord(null);

    try {
      const data = await trackAppointmentStatus(trimmed);
      setRecord(data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to find appointment.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialCode.trim()) {
      lookupCode(initialCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useRealtimeSubscription({
    channelName: `track-appointment-${record?.id ?? 'none'}`,
    table: 'appointments',
    filter: record?.id ? `id=eq.${record.id}` : undefined,
    enabled: Boolean(record?.id),
    onEvent: () => {
      if (record?.appointment_code) {
        trackAppointmentStatus(record.appointment_code)
          .then(setRecord)
          .catch(() => {});
      }
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const upper = code.trim().toUpperCase();
    if (upper) {
      setSearchParams({ code: upper });
    }
    lookupCode(upper);
  }

  return (
    <MainLayout>
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
            Appointment Status Tracking
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-navy-900">
            Track Your Appointment
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Enter your unique Medlivo Appointment ID to check whether your visit is
            Pending, Confirmed, Completed, or Cancelled.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-soft dark:border-slate-700 dark:bg-navy-800 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter Appointment ID (e.g. MED-A1B2C3)"
              aria-label="Appointment ID"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-4 font-mono text-sm uppercase text-navy-900 focus:border-primary-500 focus:bg-white focus:outline-none"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary py-3">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking...
              </>
            ) : (
              'Check Status'
            )}
          </button>
        </form>

        {paidSuccess && (
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-accent-200 bg-accent-50 p-4 text-sm font-semibold text-accent-700 dark:border-accent-800/60 dark:bg-accent-900/40 dark:text-accent-300">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>Payment successful! Your appointment is being confirmed.</span>
          </div>
        )}

        {errorMessage && (
          <div className="mt-6 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {record && (
          <div className="card-surface mt-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-700">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Appointment ID
                </span>
                <p className="font-mono text-xl font-extrabold text-navy-900 dark:text-white">
                  {record.appointment_code}
                </p>
              </div>
              <AppointmentStatusBadge status={record.status} />
            </div>

            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Doctor</p>
                  <p className="font-bold text-navy-900 dark:text-white">
                    {record.doctor_name} ({record.specialty})
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-accent-600 dark:text-accent-400" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Scheduled Slot</p>
                  <p className="font-bold text-navy-900 dark:text-white">
                    {formatDisplayDate(record.appointment_date)} at{' '}
                    {record.appointment_time}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 sm:col-span-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Clinic Location</p>
                  <p className="font-medium text-navy-800 dark:text-slate-200">
                    {record.clinic_address}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-sm dark:border-slate-700">
              <span className="text-slate-500 dark:text-slate-400">
                Patient: <strong className="text-navy-900 dark:text-white">{record.patient_name}</strong>
              </span>
              <span className="font-extrabold text-navy-900 dark:text-white">
                PKR {record.consultation_fee_pkr.toLocaleString()}
              </span>
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            to="/doctors"
            className="text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            Need to book a new appointment? Browse Doctors →
          </Link>
        </div>
      </section>
    </MainLayout>
  );
}
