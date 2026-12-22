import { HeartPulse } from 'lucide-react';

interface LogoProps {
  showTagline?: boolean;
}

export function Logo({ showTagline = false }: LogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
        <HeartPulse className="h-5 w-5" />
      </div>
      <div className="flex flex-col">
        <span className="text-xl font-extrabold tracking-tight text-navy-900 dark:text-white">
          Med<span className="text-primary-600 dark:text-primary-400">livo</span>
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Your Health, Just a Click Away
          </span>
        )}
      </div>
    </div>
  );
}
