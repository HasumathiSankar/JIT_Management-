import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/ToastContainer';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { HostelModuleSelectPage } from './pages/HostelModuleSelectPage';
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

          {/* Dedicated Portal Login Routes */}
          <Route path="/admin/login" element={<LoginPage portal="admin" />} />
          <Route path="/boys-hostel/login" element={<LoginPage portal="boys" />} />
          <Route path="/girls-hostel/login" element={<LoginPage portal="girls" />} />
          <Route path="/login" element={<Navigate to="/admin/login" replace />} />

          {/* Post-Login Hostel Module Selection Routes */}
          <Route
            path="/boys-hostel/select"
            element={
              <ProtectedRoute
                allowedRoles={['boys_admin', 'boys_warden', 'student']}
                requiredHostelType="boys"
                loginPath="/boys-hostel/login"
              >
                <HostelModuleSelectPage hostelType="boys" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/girls-hostel/select"
            element={
              <ProtectedRoute
                allowedRoles={['girls_admin', 'girls_warden', 'student']}
                requiredHostelType="girls"
                loginPath="/girls-hostel/login"
              >
                <HostelModuleSelectPage hostelType="girls" />
              </ProtectedRoute>
            }
          />

          {/* Role-Isolated Dashboard Routes */}
          <Route
            path="/director"
            element={
              <ProtectedRoute allowedRoles={['director']} loginPath="/admin/login">
                <DirectorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/college-admin"
            element={
              <ProtectedRoute allowedRoles={['college_admin', 'director']} loginPath="/admin/login">
                <CollegeAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/boys-hostel"
            element={
              <ProtectedRoute
                allowedRoles={['boys_admin', 'boys_warden']}
                loginPath="/boys-hostel/login"
              >
                <HostelDashboard hostelType="boys" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/girls-hostel"
            element={
              <ProtectedRoute
                allowedRoles={['girls_admin', 'girls_warden']}
                loginPath="/girls-hostel/login"
              >
                <HostelDashboard hostelType="girls" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']} loginPath="/boys-hostel/login">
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
