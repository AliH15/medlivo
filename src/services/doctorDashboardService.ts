import { apiRequest } from './api';
import type { AdminAppointmentRow, AdminDoctorRow } from './adminService';

export interface DoctorAvailabilityRow {
  id: string;
  doctor_id: string;
  available_date: string;
  time_slots: string[];
}

export interface DoctorDashboardData {
  doctor: AdminDoctorRow;
  availability: DoctorAvailabilityRow[];
  appointments: (AdminAppointmentRow & { notes?: string | null })[];
}

export async function fetchDoctorDashboard(
  accessToken: string
): Promise<DoctorDashboardData> {
  const res = await apiRequest<DoctorDashboardData>('/doctors/dashboard', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.data) throw new Error('Unable to load doctor dashboard.');
  return res.data;
}

export async function updateDoctorProfile(
  payload: {
    fullName?: string;
    qualification?: string;
    experienceYears?: number;
    consultationFeePkr?: number;
    clinicName?: string;
    clinicAddress?: string;
    city?: string;
    about?: string;
    imageUrl?: string;
  },
  accessToken: string
): Promise<AdminDoctorRow> {
  const res = await apiRequest<AdminDoctorRow>('/doctors/profile', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
  if (!res.data) throw new Error('Unable to update doctor profile.');
  return res.data;
}

export async function saveDoctorAvailability(
  availableDate: string,
  timeSlots: string[],
  accessToken: string
): Promise<DoctorAvailabilityRow> {
  const res = await apiRequest<DoctorAvailabilityRow>('/doctors/availability', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ availableDate, timeSlots }),
  });
  if (!res.data) throw new Error('Unable to save availability.');
  return res.data;
}

export async function deleteDoctorAvailability(
  availableDate: string,
  accessToken: string
): Promise<void> {
  await apiRequest('/doctors/availability', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ availableDate }),
  });
}

export async function updateDoctorAppointmentStatus(
  appointmentId: string,
  status: 'Confirmed' | 'Cancelled' | 'Completed',
  accessToken: string
): Promise<AdminAppointmentRow> {
  const res = await apiRequest<AdminAppointmentRow>(
    '/doctors/appointment-status',
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ appointmentId, status }),
    }
  );
  if (!res.data) throw new Error('Unable to update appointment status.');
  return res.data;
}
