import { CalendarCheck2, Clock, Lock, ShieldCheck } from 'lucide-react';

const HIGHLIGHTS = [
  {
    title: 'PMC-Verified Specialists',
    description:
      'Every doctor profile includes verified qualifications, years of experience, and authentic clinic details.',
    icon: ShieldCheck,
    accent: 'bg-primary-50 text-primary-600',
  },
  {
    title: 'Zero Double Bookings',
    description:
      'Atomic database slot locking ensures two patients can never accidentally reserve the same time slot.',
    icon: Lock,
    accent: 'bg-accent-50 text-accent-600',
  },
  {
    title: 'Instant Confirmation & ID',
    description:
      'Receive a unique appointment ID and email confirmation immediately after booking online.',
    icon: CalendarCheck2,
    accent: 'bg-primary-50 text-primary-600',
  },
  {
    title: 'Save Hours of Waiting',
    description:
      'Pick your exact clinic time slot in advance and manage rescheduling or history from your dashboard.',
    icon: Clock,
    accent: 'bg-accent-50 text-accent-600',
  },
];

export function WhyChooseMedlivoSection() {
  return (
    <section id="why-medlivo" className="bg-white py-16 dark:bg-navy-900 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
            Why Choose Medlivo
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Healthcare Booking Built for Reliability
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            Designed for patients and clinics across Pakistan with transparent PKR pricing and
            enterprise-grade security.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card-surface text-left">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.accent}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-navy-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
