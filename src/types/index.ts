export type UserRole = 'patient' | 'doctor' | 'admin';

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';

export interface DoctorReview {
  id: string;
  patientName: string;
  rating: number;
  date: string;
  comment: string;
  verifiedVisit: boolean;
}

export interface DoctorAvailabilityDay {
  date: string; // YYYY-MM-DD
  slots: string[];
}

export interface Doctor {
  id: string;
  fullName: string;
  specialty: string;
  qualification: string;
  experienceYears: number;
  consultationFeePkr: number;
  clinicName: string;
  clinicAddress: string;
  city: string;
  rating: number;
  reviewCount: number;
  imageUrl?: string;
  about: string;
  languages: string[];
  availability: DoctorAvailabilityDay[];
  reviews: DoctorReview[];
}

export interface Appointment {
  id: string;
  appointmentCode: string;
  doctorId: string;
  patientId: string;
  appointmentDate: string;
  appointmentTime: string;
  status: AppointmentStatus;
  notes?: string;
}
