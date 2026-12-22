import { useState } from 'react';
import { Camera } from 'lucide-react';

interface DoctorAvatarProps {
  name: string;
  imageUrl?: string | null;
  className?: string;
}

export function DoctorAvatar({
  name,
  imageUrl,
  className = 'h-24 w-24 rounded-2xl',
}: DoctorAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <img
        src={imageUrl}
        alt={name}
        onError={() => setFailed(true)}
        className={`${className} shrink-0 object-cover object-top`}
      />
    );
  }

  const initials = name
    .replace(/^Dr\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      aria-label={name}
      className={`${className} flex shrink-0 flex-col items-center justify-center border border-primary-100 bg-gradient-to-br from-primary-50 to-accent-50 text-primary-700 dark:border-slate-700 dark:from-navy-700 dark:to-navy-800 dark:text-primary-300`}
    >
      <Camera className="h-6 w-6 opacity-80" />
      {initials && (
        <span className="mt-1 text-xs font-bold tracking-wider">{initials}</span>
      )}
    </div>
  );
}
