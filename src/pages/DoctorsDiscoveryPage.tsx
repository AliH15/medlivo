import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Award,
  Calendar,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { DoctorAvatar } from '../components/DoctorAvatar';
import { UPCOMING_DATES } from '../data/doctorsData';
import { fetchDoctors } from '../services/doctorsService';
import type { Doctor } from '../types';
import { MEDICAL_SPECIALTIES, PAKISTAN_CITIES } from '../data/homepageData';
import { formatDisplayDate } from '../utils/dateFormat';

type FeeFilter = 'all' | 'under-2500' | '2500-3500' | 'above-3500';
type SortOption = 'rating-desc' | 'experience-desc' | 'fee-asc' | 'fee-desc';

const FEE_FILTER_OPTIONS: { value: FeeFilter; label: string }[] = [
  { value: 'all', label: 'All Fees' },
  { value: 'under-2500', label: 'Under PKR 2,500' },
  { value: '2500-3500', label: 'PKR 2,500 – 3,500' },
  { value: 'above-3500', label: 'Above PKR 3,500' },
];

export function DoctorsDiscoveryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctorsList, setDoctorsList] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchDoctors()
      .then((list) => {
        if (active) setDoctorsList(list);
      })
      .catch(() => {
        if (active) setDoctorsList([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [specialty, setSpecialty] = useState(searchParams.get('specialty') ?? '');
  const [city, setCity] = useState(searchParams.get('city') ?? 'All Cities');
  const [feeRange, setFeeRange] = useState<FeeFilter>('all');
  const [availableDate, setAvailableDate] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');

  function resetFilters() {
    setQuery('');
    setSpecialty('');
    setCity('All Cities');
    setFeeRange('all');
    setAvailableDate('');
    setSortBy('rating-desc');
    setSearchParams({});
  }

  const filteredDoctors = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const matches = doctorsList.filter((doc) => {
      if (normalizedQuery) {
        const haystack = `${doc.fullName} ${doc.specialty} ${doc.qualification} ${doc.clinicName} ${doc.city}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }

      if (specialty && doc.specialty !== specialty) return false;
      if (city && city !== 'All Cities' && doc.city !== city) return false;

      if (feeRange === 'under-2500' && doc.consultationFeePkr >= 2500) return false;
      if (
        feeRange === '2500-3500' &&
        (doc.consultationFeePkr < 2500 || doc.consultationFeePkr > 3500)
      ) {
        return false;
      }
      if (feeRange === 'above-3500' && doc.consultationFeePkr <= 3500) return false;

      if (availableDate) {
        const hasDate = doc.availability.some(
          (day) => day.date === availableDate && day.slots.length > 0
        );
        if (!hasDate) return false;
      }

      return true;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'rating-desc') return b.rating - a.rating || b.reviewCount - a.reviewCount;
      if (sortBy === 'experience-desc') return b.experienceYears - a.experienceYears;
      if (sortBy === 'fee-asc') return a.consultationFeePkr - b.consultationFeePkr;
      return b.consultationFeePkr - a.consultationFeePkr;
    });
  }, [doctorsList, query, specialty, city, feeRange, availableDate, sortBy]);

  return (
    <MainLayout>
      <section className="border-b border-slate-100 bg-gradient-to-b from-primary-50/70 to-white py-10 dark:border-slate-800 dark:from-navy-800 dark:to-navy-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
            Doctor Discovery
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-4xl">
            Find & Compare Verified Specialists
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            Filter by specialty, city, consultation fee in PKR, and real-time available dates.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by doctor name, clinic, or specialty..."
                aria-label="Search doctors by name"
                className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-base text-navy-900 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100 dark:border-slate-700 dark:bg-navy-800 dark:text-white dark:placeholder:text-slate-400"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-doctors" className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Sort by
              </label>
              <select
                id="sort-doctors"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-3.5 text-sm font-medium text-navy-900 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100 dark:border-slate-700 dark:bg-navy-800 dark:text-white"
              >
                <option value="rating-desc">Highest Rated</option>
                <option value="experience-desc">Most Experienced</option>
                <option value="fee-asc">Fee: Low to High (PKR)</option>
                <option value="fee-desc">Fee: High to Low (PKR)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-3">
            <div className="card-surface sticky top-24 space-y-5 p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-700">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-navy-900 dark:text-white">
                  <SlidersHorizontal className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                  Filters
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <div>
                <label
                  htmlFor="filter-specialty"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Specialty
                </label>
                <select
                  id="filter-specialty"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-navy-900 dark:text-white dark:focus:bg-navy-900"
                >
                  <option value="">All Specialties</option>
                  {MEDICAL_SPECIALTIES.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-city"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  City
                </label>
                <select
                  id="filter-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-navy-900 dark:text-white dark:focus:bg-navy-900"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Consultation Fee (PKR)
                </span>
                <div className="space-y-1.5">
                  {FEE_FILTER_OPTIONS.map((option) => (
                    <label
                      key={option.value}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-navy-700/60"
                    >
                      <input
                        type="radio"
                        name="feeRange"
                        value={option.value}
                        checked={feeRange === option.value}
                        onChange={() => setFeeRange(option.value)}
                        className="text-primary-600 focus:ring-primary-500"
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="filter-date"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Available Date
                </label>
                <select
                  id="filter-date"
                  value={availableDate}
                  onChange={(e) => setAvailableDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-navy-900 dark:text-white dark:focus:bg-navy-900"
                >
                  <option value="">Any Available Date</option>
                  {UPCOMING_DATES.map((dateIso) => (
                    <option key={dateIso} value={dateIso}>
                      {formatDisplayDate(dateIso)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </aside>

          {/* Results */}
          <div className="lg:col-span-9">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Showing <span className="font-bold text-navy-900 dark:text-white">{filteredDoctors.length}</span>{' '}
                {filteredDoctors.length === 1 ? 'doctor' : 'doctors'}
              </p>
            </div>

            {loading ? (
              <div className="card-surface flex items-center justify-center py-14 text-sm text-slate-500 dark:text-slate-300">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary-600 dark:text-primary-400" />
                Loading verified doctors...
              </div>
            ) : filteredDoctors.length === 0 ? (
              <div className="card-surface py-14 text-center">
                <p className="text-lg font-bold text-navy-900 dark:text-white">No matching doctors found</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Try clearing one of your filters or selecting another date.
                </p>
                <button type="button" onClick={resetFilters} className="btn-primary mt-5">
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {filteredDoctors.map((doctor) => {
                  const nextDay = doctor.availability[0];
                  return (
                    <article
                      key={doctor.id}
                      className="card-surface flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <DoctorAvatar
                          name={doctor.fullName}
                          imageUrl={doctor.imageUrl}
                          className="h-24 w-24 rounded-2xl"
                        />

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 dark:bg-primary-900/50 dark:text-primary-300">
                              {doctor.specialty}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {doctor.rating.toFixed(1)} ({doctor.reviewCount} reviews)
                            </span>
                          </div>

                          <Link
                            to={`/doctors/${doctor.id}`}
                            className="mt-2 block text-xl font-bold text-navy-900 hover:text-primary-600 dark:text-white dark:hover:text-primary-400"
                          >
                            {doctor.fullName}
                          </Link>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {doctor.qualification}
                          </p>

                          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                            <span className="inline-flex items-center gap-1">
                              <Award className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
                              {doctor.experienceYears} yrs exp
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-primary-600 dark:text-primary-400" />
                              {doctor.clinicName}, {doctor.city}
                            </span>
                            {nextDay && (
                              <span className="inline-flex items-center gap-1 text-accent-700 dark:text-accent-400">
                                <Calendar className="h-3.5 w-3.5" />
                                Next: {formatDisplayDate(nextDay.date)} ({nextDay.slots[0]})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-700 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                        <div className="sm:text-right">
                          <span className="block text-[11px] font-medium uppercase tracking-wide text-slate-400">
                            Consultation Fee
                          </span>
                          <span className="text-lg font-extrabold text-navy-900 dark:text-white">
                            PKR {doctor.consultationFeePkr.toLocaleString()}
                          </span>
                        </div>
                        <Link to={`/doctors/${doctor.id}`} className="btn-primary">
                          View Profile & Slots
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
