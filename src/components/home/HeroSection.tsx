import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { MEDICAL_SPECIALTIES, PAKISTAN_CITIES } from '../../data/homepageData';

export function HeroSection() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [city, setCity] = useState('All Cities');

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (specialty) params.set('specialty', specialty);
    if (city && city !== 'All Cities') params.set('city', city);
    const searchString = params.toString();
    navigate(searchString ? `/doctors?${searchString}` : '/doctors');
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary-50/80 via-white to-white pb-16 pt-12 dark:from-navy-800 dark:via-navy-900 dark:to-navy-900 sm:pt-16 lg:pb-24 lg:pt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-100 bg-white px-4 py-1.5 text-xs font-semibold text-primary-700 shadow-sm dark:border-slate-700 dark:bg-navy-800 dark:text-primary-300">
              <Sparkles className="h-3.5 w-3.5 text-accent-500" />
              Trusted Healthcare Platform Across Pakistan
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-navy-900 sm:text-5xl lg:text-[3.35rem]">
              Your Health,{' '}
              <span className="bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
                Just a Click Away.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Discover PMC-verified specialists in Lahore, Karachi, Islamabad, and Rawalpindi.
              Compare transparent consultation fees in PKR and book confirmed clinic slots in
              seconds.
            </p>

            {/* Doctor Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-card dark:border-slate-700 dark:bg-navy-800"
            >
              <div className="grid gap-3 md:grid-cols-12">
                <div className="relative md:col-span-5">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Doctor name or symptom..."
                    aria-label="Search doctor name or symptom"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-3 text-sm text-navy-900 placeholder:text-slate-400 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-100 dark:border-slate-700 dark:bg-navy-900 dark:text-white dark:focus:bg-navy-900"
                  />
                </div>

                <div className="relative md:col-span-3">
                  <Stethoscope className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <select
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    aria-label="Select medical specialty"
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-8 text-sm text-navy-900 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-100 dark:border-slate-700 dark:bg-navy-900 dark:text-white dark:focus:bg-navy-900"
                  >
                    <option value="">All Specialties</option>
                    {MEDICAL_SPECIALTIES.map((item) => (
                      <option key={item.id} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative md:col-span-2">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    aria-label="Select city"
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-6 text-sm text-navy-900 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-100 dark:border-slate-700 dark:bg-navy-900 dark:text-white dark:focus:bg-navy-900"
                  >
                    {PAKISTAN_CITIES.map((cityName) => (
                      <option key={cityName} value={cityName}>
                        {cityName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <button type="submit" className="btn-primary h-full w-full py-3">
                    Search
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-accent-500" />
                300+ Verified Specialists
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-accent-500" />
                Instant Booking ID
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-primary-600" />
                Zero Double-Booking Guarantee
              </span>
            </div>
          </div>

          {/* Right visual card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white p-3 shadow-card dark:border-slate-800 dark:bg-navy-800">
                <img
                  src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80"
                  alt="Doctor consulting with patient using digital health records"
                  className="h-80 w-full rounded-2xl object-cover sm:h-96"
                />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-slate-100 bg-white p-3.5 text-center shadow-soft dark:border-slate-800 dark:bg-navy-800">
                  <p className="text-xl font-extrabold text-primary-600 dark:text-primary-400">24/7</p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">Online Booking</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-white p-3.5 text-center shadow-soft dark:border-slate-800 dark:bg-navy-800">
                  <p className="text-xl font-extrabold text-accent-600 dark:text-accent-400">4.9★</p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">Patient Rating</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-white p-3.5 text-center shadow-soft dark:border-slate-800 dark:bg-navy-800">
                  <p className="text-xl font-extrabold text-navy-900 dark:text-white">PKR</p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">Upfront Fees</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
