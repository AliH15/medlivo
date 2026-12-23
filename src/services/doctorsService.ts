import { apiRequest } from './api';
import type { Doctor } from '../types';

export async function fetchDoctors(): Promise<Doctor[]> {
  const res = await apiRequest<Doctor[]>('/doctors/list');
  return res.data ?? [];
}

export async function fetchDoctorById(id: string): Promise<Doctor | null> {
  const params = new URLSearchParams({ id });
  const res = await apiRequest<Doctor>(`/doctors/detail?${params.toString()}`);
  return res.data ?? null;
}

export async function submitDoctorReview(
  payload: {
    doctorId: string;
    patientName: string;
    rating: number;
    comment: string;
  },
  accessToken: string
) {
  const res = await apiRequest('/doctors/reviews', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
  return res.data;
}
