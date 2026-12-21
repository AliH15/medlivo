import type { Doctor } from '../types';

function addDaysIso(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

export const UPCOMING_DATES = [
  addDaysIso(0),
  addDaysIso(1),
  addDaysIso(2),
  addDaysIso(3),
  addDaysIso(4),
];

export const DOCTORS: Doctor[] = [
  {
    id: 'dr-ayesha-khan',
    fullName: 'Dr. Ayesha Khan',
    specialty: 'Cardiology',
    qualification: 'MBBS, FCPS (Cardiology)',
    experienceYears: 14,
    consultationFeePkr: 3500,
    clinicName: 'Shifa Heart & Medical Centre',
    clinicAddress: 'Plot 14, F-8 Markaz',
    city: 'Islamabad',
    rating: 4.9,
    reviewCount: 218,
    imageUrl:
      'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80',
    about:
      'Senior consultant cardiologist specializing in preventive cardiology, hypertension management, echocardiography, and women’s cardiovascular health.',
    languages: ['English', 'Urdu'],
    availability: [
      { date: UPCOMING_DATES[0], slots: ['10:00 AM', '11:30 AM', '04:00 PM', '05:30 PM'] },
      { date: UPCOMING_DATES[1], slots: ['09:30 AM', '12:00 PM', '03:30 PM'] },
      { date: UPCOMING_DATES[3], slots: ['10:30 AM', '02:00 PM', '05:00 PM'] },
    ],
    reviews: [
      {
        id: 'r1',
        patientName: 'Tariq Mahmood',
        rating: 5,
        date: '2 weeks ago',
        comment:
          'Very thorough ECG evaluation and clear explanation of blood pressure medication. Zero rush.',
        verifiedVisit: true,
      },
      {
        id: 'r2',
        patientName: 'Sadia Noreen',
        rating: 5,
        date: '1 month ago',
        comment:
          'Punctual clinic timing and compassionate staff. Highly recommended in Islamabad.',
        verifiedVisit: true,
      },
    ],
  },
  {
    id: 'dr-bilal-ahmed',
    fullName: 'Dr. Bilal Ahmed',
    specialty: 'Dermatology',
    qualification: 'MBBS, FCPS (Dermatology)',
    experienceYears: 11,
    consultationFeePkr: 2500,
    clinicName: 'Gulberg Skin & Laser Clinic',
    clinicAddress: '88-B, Main Boulevard, Gulberg III',
    city: 'Lahore',
    rating: 4.8,
    reviewCount: 174,
    imageUrl:
      'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80',
    about:
      'Board-certified dermatologist treating acne, eczema, hair loss, and clinical skin allergies with evidence-based protocols.',
    languages: ['English', 'Urdu', 'Punjabi'],
    availability: [
      { date: UPCOMING_DATES[0], slots: ['12:00 PM', '02:30 PM', '06:00 PM'] },
      { date: UPCOMING_DATES[2], slots: ['11:00 AM', '01:00 PM', '04:30 PM'] },
      { date: UPCOMING_DATES[4], slots: ['10:00 AM', '03:00 PM'] },
    ],
    reviews: [
      {
        id: 'r3',
        patientName: 'Amina Khalid',
        rating: 5,
        date: '1 week ago',
        comment:
          'Explained my skincare routine simply without pushing unnecessary expensive products.',
        verifiedVisit: true,
      },
      {
        id: 'r4',
        patientName: 'Faisal Javed',
        rating: 4,
        date: '3 weeks ago',
        comment: 'Clean clinic in Gulberg and saw visible improvement within three weeks.',
        verifiedVisit: true,
      },
    ],
  },
  {
    id: 'dr-sana-tariq',
    fullName: 'Dr. Sana Tariq',
    specialty: 'Pediatrics',
    qualification: 'MBBS, MRCPCH (UK), FCPS',
    experienceYears: 12,
    consultationFeePkr: 2800,
    clinicName: 'Clifton Child Care Clinic',
    clinicAddress: 'Suite 204, Clifton Block 4',
    city: 'Karachi',
    rating: 4.9,
    reviewCount: 263,
    imageUrl:
      'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=600&q=80',
    about:
      'Dedicated pediatrician focusing on newborn care, childhood immunizations, nutrition counseling, and pediatric respiratory infections.',
    languages: ['English', 'Urdu'],
    availability: [
      { date: UPCOMING_DATES[1], slots: ['10:00 AM', '11:00 AM', '05:00 PM', '06:30 PM'] },
      { date: UPCOMING_DATES[2], slots: ['09:30 AM', '01:30 PM', '05:30 PM'] },
      { date: UPCOMING_DATES[3], slots: ['11:00 AM', '04:00 PM'] },
    ],
    reviews: [
      {
        id: 'r5',
        patientName: 'Maham Siddiqui',
        rating: 5,
        date: '5 days ago',
        comment:
          'So gentle with kids! She answered every vaccination question patiently.',
        verifiedVisit: true,
      },
    ],
  },
  {
    id: 'dr-usman-farooq',
    fullName: 'Dr. Usman Farooq',
    specialty: 'Orthopedics',
    qualification: 'MBBS, MS (Orthopedics), FACS',
    experienceYears: 16,
    consultationFeePkr: 4000,
    clinicName: 'DHA Ortho & Joint Care',
    clinicAddress: 'Commercial Lane 3, DHA Phase 5',
    city: 'Lahore',
    rating: 4.7,
    reviewCount: 142,
    imageUrl:
      'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80',
    about:
      'Consultant orthopedic & sports injury surgeon experienced in knee arthroscopy, joint preservation, and fracture rehabilitation.',
    languages: ['English', 'Urdu', 'Punjabi'],
    availability: [
      { date: UPCOMING_DATES[0], slots: ['03:00 PM', '04:30 PM', '06:00 PM'] },
      { date: UPCOMING_DATES[2], slots: ['11:30 AM', '02:30 PM'] },
    ],
    reviews: [
      {
        id: 'r6',
        patientName: 'Kamran Sheikh',
        rating: 5,
        date: '2 weeks ago',
        comment:
          'Recommended structured physiotherapy before surgery—my knee recovery has been great.',
        verifiedVisit: true,
      },
    ],
  },
  {
    id: 'dr-hina-qureshi',
    fullName: 'Dr. Hina Qureshi',
    specialty: 'Neurology',
    qualification: 'MBBS, FCPS (Neurology)',
    experienceYears: 10,
    consultationFeePkr: 3200,
    clinicName: 'NeuroWellness Centre',
    clinicAddress: 'Saddar Medical Plaza, Bank Road',
    city: 'Rawalpindi',
    rating: 4.8,
    reviewCount: 119,
    imageUrl:
      'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80',
    about:
      'Neurologist specializing in chronic migraine management, epilepsy care, neuropathy, and stroke rehabilitation.',
    languages: ['English', 'Urdu'],
    availability: [
      { date: UPCOMING_DATES[1], slots: ['10:00 AM', '12:30 PM', '04:00 PM'] },
      { date: UPCOMING_DATES[4], slots: ['11:00 AM', '02:00 PM', '05:00 PM'] },
    ],
    reviews: [
      {
        id: 'r7',
        patientName: 'Nadia Hussain',
        rating: 5,
        date: '3 weeks ago',
        comment:
          'Her migraine prevention plan reduced my headaches significantly in one month.',
        verifiedVisit: true,
      },
    ],
  },
  {
    id: 'dr-omer-saeed',
    fullName: 'Dr. Omer Saeed',
    specialty: 'General Medicine',
    qualification: 'MBBS, FCPS (Medicine), MRCP',
    experienceYears: 9,
    consultationFeePkr: 1800,
    clinicName: 'MedCare Family Polyclinic',
    clinicAddress: 'PECHS Block 6, Shahrah-e-Faisal',
    city: 'Karachi',
    rating: 4.6,
    reviewCount: 195,
    imageUrl:
      'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80',
    about:
      'Internal medicine physician focused on diabetes care, thyroid disorders, seasonal fevers, and comprehensive preventive health checkups.',
    languages: ['English', 'Urdu'],
    availability: [
      { date: UPCOMING_DATES[0], slots: ['09:00 AM', '10:30 AM', '01:00 PM', '07:00 PM'] },
      { date: UPCOMING_DATES[1], slots: ['09:30 AM', '11:30 AM', '06:00 PM'] },
      { date: UPCOMING_DATES[2], slots: ['10:00 AM', '05:00 PM'] },
    ],
    reviews: [
      {
        id: 'r8',
        patientName: 'Salman Raza',
        rating: 5,
        date: '1 week ago',
        comment:
          'Affordable PKR 1,800 fee and very detailed diabetes diet & lab review.',
        verifiedVisit: true,
      },
    ],
  },
  {
    id: 'dr-mariam-zahid',
    fullName: 'Dr. Mariam Zahid',
    specialty: 'Ophthalmology',
    qualification: 'MBBS, FCPS (Ophthalmology), FRCS',
    experienceYears: 13,
    consultationFeePkr: 3000,
    clinicName: 'ClearSight Eye Institute',
    clinicAddress: 'Blue Area, Jinnah Avenue',
    city: 'Islamabad',
    rating: 4.9,
    reviewCount: 156,
    imageUrl:
      'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=600&q=80',
    about:
      'Consultant ophthalmologist offering LASIK evaluations, cataract microsurgery, glaucoma screening, and pediatric eye exams.',
    languages: ['English', 'Urdu'],
    availability: [
      { date: UPCOMING_DATES[1], slots: ['11:00 AM', '01:00 PM', '03:30 PM'] },
      { date: UPCOMING_DATES[3], slots: ['10:00 AM', '12:00 PM', '04:00 PM'] },
    ],
    reviews: [
      {
        id: 'r9',
        patientName: 'Imran Butt',
        rating: 5,
        date: '1 month ago',
        comment:
          'Modern diagnostic equipment and crystal-clear explanation of my father’s cataract options.',
        verifiedVisit: true,
      },
    ],
  },
  {
    id: 'dr-danish-ali',
    fullName: 'Dr. Danish Ali',
    specialty: 'Pulmonology',
    qualification: 'MBBS, FCPS (Pulmonology)',
    experienceYears: 8,
    consultationFeePkr: 2200,
    clinicName: 'BreathWell Chest Clinic',
    clinicAddress: 'Johar Town, Block H2',
    city: 'Lahore',
    rating: 4.7,
    reviewCount: 88,
    imageUrl:
      'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=600&q=80',
    about:
      'Chest & respiratory specialist treating asthma, allergic bronchitis, sleep apnea, and post-infectious lung recovery.',
    languages: ['English', 'Urdu', 'Punjabi'],
    availability: [
      { date: UPCOMING_DATES[0], slots: ['04:00 PM', '05:30 PM', '07:00 PM'] },
      { date: UPCOMING_DATES[2], slots: ['03:00 PM', '05:00 PM'] },
      { date: UPCOMING_DATES[4], slots: ['11:00 AM', '01:30 PM'] },
    ],
    reviews: [
      {
        id: 'r10',
        patientName: 'Zohaib Anwar',
        rating: 5,
        date: '2 weeks ago',
        comment:
          'Helped get my seasonal asthma under control quickly with proper inhaler technique.',
        verifiedVisit: true,
      },
    ],
  },
];
