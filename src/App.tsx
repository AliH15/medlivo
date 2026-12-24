import { Component, lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import {
  getDashboardPathForRole,
  ProtectedRoute,
} from './components/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import { HomePage } from './pages/HomePage';

const DoctorsDiscoveryPage = lazy(() =>
  import('./pages/DoctorsDiscoveryPage').then((m) => ({
    default: m.DoctorsDiscoveryPage,
  }))
);
const DoctorProfilePage = lazy(() =>
  import('./pages/DoctorProfilePage').then((m) => ({
    default: m.DoctorProfilePage,
  }))
);
const BookAppointmentPage = lazy(() =>
  import('./pages/BookAppointmentPage').then((m) => ({
    default: m.BookAppointmentPage,
  }))
);
const TrackAppointmentPage = lazy(() =>
  import('./pages/TrackAppointmentPage').then((m) => ({
    default: m.TrackAppointmentPage,
  }))
);
const LoginPage = lazy(() =>
  import('./pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/auth/RegisterPage').then((m) => ({
    default: m.RegisterPage,
  }))
);
const DoctorRegisterPage = lazy(() =>
  import('./pages/auth/DoctorRegisterPage').then((m) => ({
    default: m.DoctorRegisterPage,
  }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const ResetPasswordPage = lazy(() =>
  import('./pages/auth/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  }))
);
const PatientDashboardPage = lazy(() =>
  import('./dashboards/patient/PatientDashboardPage').then((m) => ({
    default: m.PatientDashboardPage,
  }))
);
const DoctorDashboardPage = lazy(() =>
  import('./dashboards/doctor/DoctorDashboardPage').then((m) => ({
    default: m.DoctorDashboardPage,
  }))
);
const AdminDashboardPage = lazy(() =>
  import('./dashboards/admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);

function RouteLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white dark:bg-navy-900">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary-600 dark:text-primary-400">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading Medlivo...
      </div>
    </div>
  );
}

function RoleDashboardRedirect() {
  const { profile } = useAuth();
  return <Navigate to={getDashboardPathForRole(profile?.role)} replace />;
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-white p-6 text-center dark:bg-navy-900">
          <h1 className="text-xl font-bold text-red-600 dark:text-red-400">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
            {this.state.error.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary mt-5"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/doctors" element={<DoctorsDiscoveryPage />} />
            <Route path="/doctors/:id" element={<DoctorProfilePage />} />
            <Route path="/book" element={<BookAppointmentPage />} />
            <Route path="/book/:id" element={<BookAppointmentPage />} />
            <Route path="/track" element={<TrackAppointmentPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/register-doctor" element={<DoctorRegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <RoleDashboardRedirect />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/patient"
              element={
                <ProtectedRoute allowedRoles={['patient', 'admin']}>
                  <PatientDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/doctor"
              element={
                <ProtectedRoute allowedRoles={['doctor', 'admin']}>
                  <DoctorDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </AppErrorBoundary>
  );
}

export default App;
