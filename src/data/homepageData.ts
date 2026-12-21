import { DOCTORS } from './doctorsData';

export interface SpecialtyItem {
  id: string;
  name: string;
  description: string;
  doctorCount: number;
  iconName:
    | 'Heart'
    | 'Brain'
    | 'Baby'
    | 'Bone'
    | 'Eye'
    | 'Sparkles'
    | 'Stethoscope'
    | 'Activity';
}

export interface TestimonialItem {
  id: string;
  patientName: string;
  city: string;
  specialtyVisited: string;
  rating: number;
  quote: string;
}

export const MEDICAL_SPECIALTIES: SpecialtyItem[] = [
  {
    id: 'cardiology',
    name: 'Cardiology',
    description: 'Heart health, ECG, hypertension & cardiac care',
    doctorCount: 42,
    iconName: 'Heart',
  },
  {
    id: 'dermatology',
    name: 'Dermatology',
    description: 'Skin, hair, nail & aesthetic treatments',
    doctorCount: 36,
    iconName: 'Sparkles',
  },
  {
    id: 'pediatrics',
    name: 'Pediatrics',
    description: 'Child health, vaccinations & growth monitoring',
    doctorCount: 54,
    iconName: 'Baby',
  },
  {
    id: 'neurology',
    name: 'Neurology',
    description: 'Migraine, epilepsy, stroke & nerve disorders',
    doctorCount: 28,
    iconName: 'Brain',
  },
  {
    id: 'orthopedics',
    name: 'Orthopedics',
    description: 'Bone fractures, joint replacement & sports injury',
    doctorCount: 31,
    iconName: 'Bone',
  },
  {
    id: 'ophthalmology',
    name: 'Ophthalmology',
    description: 'Vision care, cataract & laser eye surgery',
    doctorCount: 24,
    iconName: 'Eye',
  },
  {
    id: 'general-medicine',
    name: 'General Medicine',
    description: 'Primary care, fever, diabetes & routine checkups',
    doctorCount: 68,
    iconName: 'Stethoscope',
  },
  {
    id: 'pulmonology',
    name: 'Pulmonology',
    description: 'Asthma, allergies & respiratory wellness',
    doctorCount: 19,
    iconName: 'Activity',
  },
];

export const FEATURED_DOCTORS = DOCTORS.slice(0, 4);

export const PATIENT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    patientName: 'Hamza Raza',
    city: 'Lahore',
    specialtyVisited: 'Cardiology',
    rating: 5,
    quote:
      'Booked a cardiologist in Gulberg within two minutes. No waiting on phone calls, and the fee in PKR was clearly listed upfront.',
  },
  {
    id: 't2',
    patientName: 'Maham Siddiqui',
    city: 'Karachi',
    specialtyVisited: 'Pediatrics',
    rating: 5,
    quote:
      'Finding a trusted pediatrician in Clifton with open evening slots used to take hours. Medlivo sent my appointment ID immediately.',
  },
  {
    id: 't3',
    patientName: 'Zainab Malik',
    city: 'Islamabad',
    specialtyVisited: 'Dermatology',
    rating: 5,
    quote:
      'Clean, fast, and reliable. I checked verified patient reviews, picked my preferred time slot, and walked right into the clinic on time.',
  },
];

export const PAKISTAN_CITIES = ['All Cities', 'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi'];
