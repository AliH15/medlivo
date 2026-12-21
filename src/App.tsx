import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { DoctorsDiscoveryPage } from './pages/DoctorsDiscoveryPage';
import { DoctorProfilePage } from './pages/DoctorProfilePage';
import { BookAppointmentPage } from './pages/BookAppointmentPage';
import { TrackAppointmentPage } from './pages/TrackAppointmentPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { PatientDashboardPage } from './dashboards/patient/PatientDashboardPage';
import { DoctorDashboardPage } from './dashboards/doctor/DoctorDashboardPage';
import { AdminDashboardPage } from './dashboards/admin/AdminDashboardPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/doctors" element={<DoctorsDiscoveryPage />} />
          <Route path="/doctors/:id" element={<DoctorProfilePage />} />
          <Route path="/book" element={<BookAppointmentPage />} />
          <Route path="/book/:id" element={<BookAppointmentPage />} />
          <Route path="/track" element={<TrackAppointmentPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/dashboard/patient"
            element={
              <ProtectedRoute allowedRoles={['patient', 'doctor', 'admin']}>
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
