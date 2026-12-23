import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function getDashboardPathForRole(role?: UserRole | null): string {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'doctor') return '/dashboard/doctor';
  return '/dashboard/patient';
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading || (user && !profile)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-navy-900">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary-600 dark:text-primary-400">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading your dashboard...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return <Navigate to={getDashboardPathForRole(profile.role)} replace />;
  }

  return <>{children}</>;
}
