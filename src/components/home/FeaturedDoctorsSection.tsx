import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Loader2, MapPin, Star } from 'lucide-react';
import { DoctorAvatar } from '../DoctorAvatar';
import { fetchDoctors } from '../../services/doctorsService';
import type { Doctor } from '../../types';

export function FeaturedDoctorsSection() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchDoctors()
      .then((list) => {
        if (active) setDoctors(list.slice(0, 4));
      })
      .catch(() => {
        if (active) setDoctors([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-slate-50/70 py-16 dark:bg-navy-900/95 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
              Featured Doctors
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-4xl">
              Top-Rated Specialists Near You
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              Book verified doctors with transparent PKR consultation fees and real-time slot
              availability.
            </p>
          </div>
          <Link to="/doctors" className="btn-secondary">
            Browse All Doctors
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 flex items-center justify-center py-12 text-sm text-slate-500 dark:text-slate-300">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary-600 dark:text-primary-400" />
            Loading verified specialists...
          </div>
        ) : doctors.length === 0 ? (
          <div className="card-surface mt-10 py-12 text-center">
            <p className="text-base font-bold text-navy-900 dark:text-white">
              No doctors available yet
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Doctors can register their profile and degree to appear here.
            </p>
            <Link to="/register-doctor" className="btn-primary mt-4">
              Register as a Doctor
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {doctors.map((doctor) => (
              <article
                key={doctor.id}
                className="card-surface flex flex-col overflow-hidden p-0 hover:-translate-y-1"
              >
                <div className="relative h-52 w-full overflow-hidden bg-primary-50 dark:bg-navy-800">
                  <DoctorAvatar
                    name={doctor.fullName}
                    imageUrl={doctor.imageUrl}
                    className="h-52 w-full rounded-none"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-primary-700 shadow-sm dark:bg-navy-900/90 dark:text-primary-300">
                    {doctor.specialty}
                  </span>
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-navy-900/90 px-2.5 py-1 text-xs font-semibold text-white">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {doctor.rating.toFixed(1)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-bold text-navy-900 dark:text-white">
                    {doctor.fullName}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {doctor.qualification}
                  </p>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <p className="flex items-center gap-1.5">
                      <Award className="h-3.5 w-3.5 shrink-0 text-accent-600 dark:text-accent-400" />
                      <span>{doctor.experienceYears} years experience</span>
                    </p>
                    <p className="flex items-start gap-1.5">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-600 dark:text-primary-400" />
                      <span>
                        {doctor.clinicAddress}, {doctor.city}
                      </span>
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-700">
                    <div>
                      <span className="block text-[11px] font-medium uppercase tracking-wide text-slate-400">
                        Consultation Fee
                      </span>
                      <span className="text-base font-extrabold text-navy-900 dark:text-white">
                        PKR {doctor.consultationFeePkr.toLocaleString()}
                      </span>
                    </div>
                    <Link
                      to={`/doctors/${doctor.id}`}
                      className="btn-primary px-3.5 py-2 text-xs"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
