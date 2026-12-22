import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { canAccessRoute } from '../services/authorizationService';
import { UnauthorizedPage } from '../pages/UnauthorizedPage';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { user, authReady } = useApp();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F1E3]/60 flex items-center justify-center px-6">
        <p className="text-sm font-medium text-[#102C54]/75">Verifying session…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!canAccessRoute(user, allowedRoles)) {
    return <UnauthorizedPage />;
  }

  return <>{children}</>;
}
