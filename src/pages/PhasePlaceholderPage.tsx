import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Stethoscope } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';

interface PhasePlaceholderPageProps {
  title: string;
  description: string;
  phaseLabel: string;
}

export function PhasePlaceholderPage({
  title,
  description,
  phaseLabel,
}: PhasePlaceholderPageProps) {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  const specialty = searchParams.get('specialty');
  const city = searchParams.get('city');

  return (
    <MainLayout>
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
          <Stethoscope className="h-7 w-7" />
        </div>
        <span className="mt-5 inline-block rounded-full bg-accent-50 px-3.5 py-1 text-xs font-semibold text-accent-700">
          {phaseLabel}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-navy-900">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{description}</p>

        {(query || specialty || city) && (
          <div className="mt-6 rounded-2xl border border-primary-100 bg-primary-50/50 p-4 text-xs text-primary-900">
            Active search filters:{' '}
            {[
              query ? `Query: "${query}"` : null,
              specialty ? `Specialty: ${specialty}` : null,
              city ? `City: ${city}` : null,
            ]
              .filter(Boolean)
              .join(' • ')}
          </div>
        )}

        <div className="mt-8">
          <Link to="/" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Back to Homepage
          </Link>
        </div>
      </section>
    </MainLayout>
  );
}
