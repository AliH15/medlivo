import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Eye,
  Heart,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { MEDICAL_SPECIALTIES, type SpecialtyItem } from '../../data/homepageData';

const ICON_MAP: Record<SpecialtyItem['iconName'], typeof Heart> = {
  Heart,
  Brain,
  Baby,
  Bone,
  Eye,
  Sparkles,
  Stethoscope,
  Activity,
};

export function SpecialtiesSection() {
  return (
    <section id="specialties" className="bg-white py-16 dark:bg-navy-900 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
              Medical Specialties
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Consult Top Specialists by Department
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              Choose a medical specialty to view qualified doctors, clinic locations, and
              available appointment slots.
            </p>
          </div>
          <Link
            to="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 transition-colors hover:text-primary-700"
          >
            View all doctors
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {MEDICAL_SPECIALTIES.map((specialty) => {
            const Icon = ICON_MAP[specialty.iconName];
            return (
              <Link
                key={specialty.id}
                to={`/doctors?specialty=${encodeURIComponent(specialty.name)}`}
                className="card-surface group flex flex-col justify-between hover:-translate-y-1 hover:border-primary-200"
              >
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-600 group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-navy-900">{specialty.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {specialty.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold dark:border-slate-700">
                  <span className="text-accent-600">{specialty.doctorCount} Doctors</span>
                  <span className="inline-flex items-center gap-1 text-primary-600 transition-transform group-hover:translate-x-0.5">
                    Explore <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
