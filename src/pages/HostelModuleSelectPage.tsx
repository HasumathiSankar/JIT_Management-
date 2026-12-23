import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BedDouble, LogOut, UtensilsCrossed } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { JIT_ASSETS } from '../constants/assets';
import { ROLE_LABELS } from '../constants/categories';
import { HostelModuleType } from '../types';

interface HostelModuleSelectPageProps {
  hostelType: 'boys' | 'girls';
}

export function HostelModuleSelectPage({ hostelType }: HostelModuleSelectPageProps) {
  const navigate = useNavigate();
  const { user, setSelectedModule, logout } = useApp();

  const label = hostelType === 'boys' ? 'Boys Hostel' : 'Girls Hostel';
  const roomsTitle = hostelType === 'boys' ? 'Boys Hostel Rooms' : 'Girls Hostel Rooms';
  const isStudent = user?.role === 'student';

  const handleSelect = (mod: HostelModuleType) => {
    setSelectedModule(mod);
    if (isStudent) {
      navigate(`/student?module=${mod}`, { replace: true });
    } else {
      navigate(`/${hostelType}-hostel?module=${mod}`, { replace: true });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate(`/${hostelType}-hostel/login`, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F5F1E3]/70 flex flex-col">
      <header className="bg-[#FFFDF5] border-b border-[#102C54]/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo variant="dark" size="sm" />
          </Link>
          <div className="flex items-center gap-4">
            {user && (
              <span className="hidden sm:inline text-xs text-[#0B1F3D]/70">
                <strong className="text-[#0B1F3D]">{user.name}</strong> · {ROLE_LABELS[user.role]}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#741B35] hover:text-[#561226] whitespace-nowrap"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12 lg:py-16">
        <div className="w-full max-w-4xl space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#741B35]">
              {label} Management Portal
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#0B1F3D] balance-text">
              Select {label} Module
            </h1>
            <p className="mt-2.5 text-sm text-[#0B1F3D]/72 leading-relaxed">
              Choose the workspace you would like to open. Your selection is remembered during this
              session and can be switched anytime from the dashboard sidebar.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Option 1: Mess Management */}
            <button
              type="button"
              onClick={() => handleSelect('mess')}
              className="group text-left bg-[#FFFDF5] border border-[#102C54]/15 rounded-lg overflow-hidden hover:border-[#102C54]/45 shadow-sm transition-all flex flex-col"
            >
              <div className="aspect-[16/9] w-full bg-[#F5F1E3] overflow-hidden">
                <SafeImage
                  src={JIT_ASSETS.mess}
                  alt={`${label} dining hall and mess management`}
                  fallbackTitle={`${label} Mess`}
                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[#B68A2B]">
                    <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                    <span className="font-mono text-xs uppercase tracking-wider">Module 01</span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-[#0B1F3D] group-hover:text-[#102C54]">
                    Mess Management
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#0B1F3D]/72">
                    {isStudent
                      ? `Submit and track dining hall, food quality, drinking water, and hygiene complaints for the ${label}.`
                      : `Manage ${label} dining hall operations, food quality, hygiene, drinking water, and mess complaints.`}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#102C54] group-hover:text-[#741B35]">
                  Open {label} Mess Dashboard
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </button>

            {/* Option 2: Boys/Girls Hostel Rooms */}
            <button
              type="button"
              onClick={() => handleSelect('rooms')}
              className="group text-left bg-[#FFFDF5] border border-[#102C54]/15 rounded-lg overflow-hidden hover:border-[#741B35]/45 shadow-sm transition-all flex flex-col"
            >
              <div className="aspect-[16/9] w-full bg-[#F5F1E3] overflow-hidden">
                <SafeImage
                  src={JIT_ASSETS.campus}
                  alt={`${label} residential rooms management`}
                  fallbackTitle={roomsTitle}
                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[#B68A2B]">
                    <BedDouble className="h-4 w-4" aria-hidden="true" />
                    <span className="font-mono text-xs uppercase tracking-wider">Module 02</span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-[#0B1F3D] group-hover:text-[#741B35]">
                    {roomsTitle}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#0B1F3D]/72">
                    {isStudent
                      ? `Manage your floor and room details and track residential room maintenance complaints for the ${label}.`
                      : `Manage floor and room assignments, capacities, maintenance, electrical, plumbing, and room complaints for the ${label}.`}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#741B35] group-hover:text-[#561226]">
                  Open {roomsTitle} Dashboard
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          </div>
        </div>
      </main>

      <footer className="py-5 text-center text-xs text-[#0B1F3D]/55 border-t border-[#102C54]/10 bg-[#FFFDF5]">
        Jansons Institute of Technology, Coimbatore · {label} Management
      </footer>
    </div>
  );
}
