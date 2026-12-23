import { Link } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getDefaultDashboardPath } from '../services/authorizationService';

export function UnauthorizedPage() {
  const { user } = useApp();
  const returnPath = user ? getDefaultDashboardPath(user.role, user.hostelType) : '/';

  return (
    <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center bg-[#FFFDF5] border border-[#102C54]/14 rounded-lg p-8">
        <ShieldOff className="h-10 w-10 text-[#741B35] mx-auto" aria-hidden="true" />
        <h1 className="mt-4 font-display text-2xl font-semibold text-[#0B1F3D]">
          Access Restricted
        </h1>
        <p className="mt-2 text-sm text-[#0B1F3D]/75 leading-relaxed">
          Your current role does not have permission to open this division or record. Each
          administrative role is strictly isolated to its assigned responsibilities.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            to={returnPath}
            className="px-5 py-2.5 rounded-md bg-[#102C54] text-[#FFFDF5] text-sm font-medium hover:bg-[#0B1F3D] transition-colors"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
