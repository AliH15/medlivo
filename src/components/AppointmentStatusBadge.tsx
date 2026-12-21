import type { AppointmentStatus } from '../types';

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Confirmed: 'bg-accent-50 text-accent-700 border-accent-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
  Completed: 'bg-primary-50 text-primary-700 border-primary-200',
};

interface AppointmentStatusBadgeProps {
  status: AppointmentStatus;
}

export function AppointmentStatusBadge({ status }: AppointmentStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}
