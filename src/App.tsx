import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/ToastContainer';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { StudentDashboard } from './dashboards/StudentDashboard';
import { CollegeAdminDashboard } from './dashboards/CollegeAdminDashboard';
import { HostelDashboard } from './dashboards/HostelDashboard';
import { DirectorDashboard } from './dashboards/DirectorDashboard';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/director"
            element={
              <ProtectedRoute allowedRoles={['director']}>
                <DirectorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/college-admin"
            element={
              <ProtectedRoute allowedRoles={['college_admin']}>
                <CollegeAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/boys-hostel"
            element={
              <ProtectedRoute allowedRoles={['boys_warden']}>
                <HostelDashboard hostelType="boys" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/girls-hostel"
            element={
              <ProtectedRoute allowedRoles={['girls_warden']}>
                <HostelDashboard hostelType="girls" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
