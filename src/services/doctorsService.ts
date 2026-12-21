import { apiRequest } from './api';
import { DOCTORS } from '../data/doctorsData';
import type { Doctor } from '../types';

export async function fetchDoctors(): Promise<Doctor[]> {
  try {
    const res = await apiRequest<Doctor[]>('/doctors/list');
    if (res.data && res.data.length > 0) {
      return res.data;
    }
    return DOCTORS;
  } catch {
    return DOCTORS;
  }
}

export async function fetchDoctorById(id: string): Promise<Doctor | null> {
  try {
    const params = new URLSearchParams({ id });
    const res = await apiRequest<Doctor>(`/doctors/detail?${params.toString()}`);
    if (res.data) {
      return res.data;
    }
  } catch {
    // Fallback to local catalog if backend is not connected
  }
  return DOCTORS.find((doc) => doc.id === id) ?? null;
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
