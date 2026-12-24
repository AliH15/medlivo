import { apiRequest } from './api';
import type { AppointmentStatus } from '../types';

export interface AdminDoctorRow {
  id: string;
  full_name: string;
  specialty: string;
  qualification: string;
  experience_years: number;
  consultation_fee_pkr: number;
  clinic_name: string;
  clinic_address: string;
  city: string;
  about: string;
  image_url: string | null;
}

export interface AdminPatientRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  created_at: string;
}

export interface AdminAppointmentRow {
  id: string;
  appointment_code: string;
  doctor_name: string;
  specialty: string;
  patient_name: string;
  patient_phone: string;
  patient_email: string;
  appointment_date: string;
  appointment_time: string;
  consultation_fee_pkr: number;
  status: AppointmentStatus;
}

export interface AdminOverviewData {
  analytics: {
    totalDoctors: number;
    totalPatients: number;
    totalAppointments: number;
    pendingAppointments: number;
    confirmedAppointments: number;
    completedAppointments: number;
    cancelledAppointments: number;
    totalRevenuePkr?: number;
    specialtyBreakdown: { specialty: string; count: number }[];
  };
  doctors: AdminDoctorRow[];
  patients: AdminPatientRow[];
  appointments: AdminAppointmentRow[];
}

export interface DoctorUpsertPayload {
  id?: string;
  fullName: string;
  specialty: string;
  qualification: string;
  experienceYears: number;
  consultationFeePkr: number;
  clinicName: string;
  clinicAddress: string;
  city: string;
  about?: string;
  imageUrl?: string;
}

export async function fetchAdminOverview(
  accessToken: string
): Promise<AdminOverviewData> {
  const res = await apiRequest<AdminOverviewData>('/admin/overview', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.data) throw new Error('Unable to load admin overview.');
  return res.data;
}

export async function createAdminDoctor(
  payload: DoctorUpsertPayload,
  accessToken: string
): Promise<AdminDoctorRow> {
  const res = await apiRequest<AdminDoctorRow>('/admin/doctors', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
  if (!res.data) throw new Error('Failed to create doctor.');
  return res.data;
}

export async function updateAdminDoctor(
  payload: DoctorUpsertPayload & { id: string },
  accessToken: string
): Promise<AdminDoctorRow> {
  const res = await apiRequest<AdminDoctorRow>('/admin/doctors', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
  if (!res.data) throw new Error('Failed to update doctor.');
  return res.data;
}

export async function deleteAdminDoctor(
  id: string,
  accessToken: string
): Promise<void> {
  await apiRequest('/admin/doctors', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ id }),
  });
}

export async function updateAdminAppointmentStatus(
  appointmentId: string,
  status: 'Confirmed' | 'Cancelled' | 'Completed',
  accessToken: string
): Promise<AdminAppointmentRow> {
  const res = await apiRequest<AdminAppointmentRow>('/admin/appointments', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ appointmentId, status }),
  });
  if (!res.data) throw new Error('Failed to update appointment.');
  return res.data;
}

export async function deleteAdminPatient(
  id: string,
  accessToken: string
): Promise<void> {
  await apiRequest('/admin/patients', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ id }),
  });
}
