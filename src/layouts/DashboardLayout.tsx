import { ReactNode, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeftRight, LogOut, LucideIcon, Menu, X } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { NotificationPanel } from '../components/NotificationPanel';
import { useApp } from '../context/AppContext';
import { ROLE_LABELS } from '../constants/categories';
import { getPortalForUser } from '../services/authorizationService';

export interface NavItem {
  id: string;
  label: string;
  Icon: LucideIcon;
  badge?: number;
}

interface DashboardLayoutProps {
  sectionTitle: string;
  subtitle?: string;
  navItems: NavItem[];
  activeNav: string;
  onSelectNav: (id: string) => void;
  onSelectNotificationComplaint?: (complaintId: string) => void;
  headerAction?: ReactNode;
  onSwitchModule?: () => void;
  switchModuleLabel?: string;
  children: ReactNode;
}

export function DashboardLayout({
  sectionTitle,
  subtitle,
  navItems,
  activeNav,
  onSelectNav,
  onSelectNotificationComplaint,
  headerAction,
  onSwitchModule,
  switchModuleLabel = 'Switch Module',
  children,
}: DashboardLayoutProps) {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    const portal = getPortalForUser(user);
    await logout();
    if (portal === 'boys') {
      navigate('/boys-hostel/login');
    } else if (portal === 'girls') {
      navigate('/girls-hostel/login');
    } else {
      navigate('/admin/login');
    }
  };

  const handleNavClick = (id: string) => {
    onSelectNav(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1F3D] text-[#FFFDF5]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#FFFDF5]/10">
        <Link to="/" className="shrink-0">
          <BrandLogo variant="light" size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-[#FFFDF5]/70 hover:text-[#FFFDF5]"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 py-4 border-b border-[#FFFDF5]/10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#E8CA82]/90">
          {user ? ROLE_LABELS[user.role] : 'Portal'}
        </p>
        <p className="mt-1 text-sm font-semibold text-[#FFFDF5] truncate">
          {user?.name ?? 'User'}
        </p>
        {user?.departmentName && (
          <p className="text-xs text-[#FFFDF5]/60 truncate mt-0.5">{user.departmentName}</p>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Dashboard navigation">
        {navItems.map(({ id, label, Icon, badge }) => {
          const isActive = activeNav === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavClick(id)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm transition-colors text-left ${
                isActive
                  ? 'bg-[#1B3F72] text-[#FFFDF5] font-semibold'
                  : 'text-[#FFFDF5]/75 hover:bg-[#102C54] hover:text-[#FFFDF5] font-medium'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#E8CA82]' : 'text-[#FFFDF5]/60'}`}
                  aria-hidden="true"
                />
                <span className="truncate whitespace-nowrap">{label}</span>
              </span>
              {typeof badge === 'number' && badge > 0 && (
                <span className="font-mono text-[11px] tabular-nums text-[#E8CA82] shrink-0">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#FFFDF5]/10 space-y-1">
        {onSwitchModule && (
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onSwitchModule();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-[#E8CA82] hover:bg-[#102C54] hover:text-[#FFFDF5] transition-colors"
          >
            <ArrowLeftRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{switchModuleLabel}</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-[#FFFDF5]/80 hover:bg-[#741B35] hover:text-[#FFFDF5] transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFDF5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B1F3D]/55"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-[#FFFDF5]/95 backdrop-blur-sm border-b border-[#102C54]/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#102C54] hover:bg-[#F5F1E3] rounded-md"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#0B1F3D] truncate leading-tight">
                {sectionTitle}
              </h1>
              {subtitle && (
                <p className="text-xs text-[#0B1F3D]/60 truncate hidden sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {headerAction}
            <NotificationPanel onSelectComplaintId={onSelectNotificationComplaint} />
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
