import { apiRequest } from './api';
import type { AppointmentStatus } from '../types';

export interface CreateBookingPayload {
  doctorId: string;
  doctorName: string;
  specialty: string;
  clinicAddress: string;
  consultationFeePkr: number;
  appointmentDate: string;
  appointmentTime: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  notes?: string;
  patientId?: string;
}

export interface BookedAppointmentRecord {
  id: string;
  appointment_code: string;
  doctor_id: string;
  doctor_name: string;
  specialty: string;
  clinic_address: string;
  consultation_fee_pkr: number;
  patient_name: string;
  appointment_date: string;
  appointment_time: string;
  status: AppointmentStatus;
  created_at: string;
}

export async function fetchBookedSlots(
  doctorId: string,
  date: string
): Promise<string[]> {
  const params = new URLSearchParams({ doctorId, date });
  const response = await apiRequest<{ bookedTimes: string[] }>(
    `/appointments/booked-slots?${params.toString()}`
  );
  return response.data?.bookedTimes ?? [];
}

export async function bookAppointment(
  payload: CreateBookingPayload,
  accessToken?: string
): Promise<BookedAppointmentRecord> {
  const response = await apiRequest<BookedAppointmentRecord>('/appointments/book', {
    method: 'POST',
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    body: JSON.stringify(payload),
  });
  if (!response.data) {
    throw new Error('Booking confirmation could not be retrieved.');
  }
  return response.data;
}

export async function fetchMyAppointments(
  accessToken: string
): Promise<BookedAppointmentRecord[]> {
  const response = await apiRequest<BookedAppointmentRecord[]>('/appointments/my', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return response.data ?? [];
}

export async function cancelMyAppointment(
  appointmentId: string,
  accessToken: string
): Promise<BookedAppointmentRecord> {
  const response = await apiRequest<BookedAppointmentRecord>(
    '/appointments/cancel',
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ appointmentId }),
    }
  );
  if (!response.data) {
    throw new Error('Unable to cancel appointment.');
  }
  return response.data;
}

export async function createStripeCheckoutSession(
  appointmentId: string
): Promise<{ url: string; sessionId: string }> {
  const response = await apiRequest<{ url: string; sessionId: string }>(
    '/payments/create-checkout',
    {
      method: 'POST',
      body: JSON.stringify({ appointmentId }),
    }
  );
  if (!response.data?.url) {
    throw new Error('Unable to start Stripe checkout.');
  }
  return response.data;
}

export async function trackAppointmentStatus(
  code: string
): Promise<BookedAppointmentRecord> {
  const params = new URLSearchParams({ code: code.trim().toUpperCase() });
  const response = await apiRequest<BookedAppointmentRecord>(
    `/appointments/status?${params.toString()}`
  );
  if (!response.data) {
    throw new Error('Appointment record not found.');
  }
  return response.data;
}
