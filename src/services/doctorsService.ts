import { apiRequest } from './api';
import type { Doctor } from '../types';

const CACHE_TTL_MS = 30_000;
let doctorsCache: { data: Doctor[]; expiresAt: number } | null = null;
const doctorDetailCache = new Map<string, { data: Doctor; expiresAt: number }>();

export async function fetchDoctors(): Promise<Doctor[]> {
  const now = Date.now();
  if (doctorsCache && doctorsCache.expiresAt > now) {
    return doctorsCache.data;
  }

  const res = await apiRequest<Doctor[]>('/doctors/list');
  const data = res.data ?? [];
  doctorsCache = { data, expiresAt: now + CACHE_TTL_MS };
  return data;
}

export async function fetchDoctorById(id: string): Promise<Doctor | null> {
  const now = Date.now();
  const cached = doctorDetailCache.get(id);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const params = new URLSearchParams({ id });
  const res = await apiRequest<Doctor>(`/doctors/detail?${params.toString()}`);
  if (res.data) {
    doctorDetailCache.set(id, { data: res.data, expiresAt: now + CACHE_TTL_MS });
  }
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
  doctorDetailCache.delete(payload.doctorId);
  return res.data;
}
