import { Link } from 'react-router-dom';
import { ArrowRight, Award, MapPin, Star } from 'lucide-react';
import { FEATURED_DOCTORS } from '../../data/homepageData';

export function FeaturedDoctorsSection() {
  return (
    <section className="bg-slate-50/70 py-16 dark:bg-navy-900/95 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-600">
              Featured Doctors
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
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

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_DOCTORS.map((doctor) => (
            <article
              key={doctor.id}
              className="card-surface flex flex-col overflow-hidden p-0 hover:-translate-y-1"
            >
              <div className="relative h-52 w-full overflow-hidden bg-primary-50">
                <img
                  src={doctor.imageUrl}
                  alt={doctor.fullName}
                  className="h-full w-full object-cover object-top transition-transform duration-300 hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-primary-700 shadow-sm">
                  {doctor.specialty}
                </span>
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-navy-900/90 px-2.5 py-1 text-xs font-semibold text-white">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {doctor.rating.toFixed(1)}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-bold text-navy-900">{doctor.fullName}</h3>
                <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{doctor.qualification}</p>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <p className="flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 shrink-0 text-accent-600" />
                    <span>{doctor.experienceYears} years experience</span>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-600" />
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
      </div>
    </section>
  );
}
