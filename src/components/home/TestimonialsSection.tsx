import { Quote, Star } from 'lucide-react';
import { PATIENT_TESTIMONIALS } from '../../data/homepageData';

export function TestimonialsSection() {
  return (
    <section className="bg-gradient-to-b from-primary-50/50 to-white py-16 dark:from-navy-800/50 dark:to-navy-900 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-primary-600">
            Patient Testimonials
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Trusted by Patients Across Pakistan
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            Real feedback from patients who booked consultations through Medlivo.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PATIENT_TESTIMONIALS.map((item) => (
            <article key={item.id} className="card-surface flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-primary-200" />
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">“{item.quote}”</p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-700">
                <p className="text-sm font-bold text-navy-900 dark:text-white">{item.patientName}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.city} • {item.specialtyVisited}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
