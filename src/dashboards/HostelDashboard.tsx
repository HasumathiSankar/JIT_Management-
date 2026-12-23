import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BedDouble,
  Building2,
  FileBarChart2,
  LayoutDashboard,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { DashboardLayout, NavItem } from '../layouts/DashboardLayout';
import { useApp } from '../context/AppContext';
import { ComplaintStatGrid } from '../components/ComplaintStatGrid';
import { ComplaintsWorkspace } from '../components/ComplaintsWorkspace';
import { ComplaintDetailModal } from '../components/ComplaintDetailModal';
import { HostelStructurePanel } from '../modules/hostel/HostelStructurePanel';
import { UserManagementPanel } from '../modules/users/UserManagementPanel';
import { ReportsPanel } from '../modules/reports/ReportsPanel';
import { SafeImage } from '../components/SafeImage';
import { JIT_ASSETS } from '../constants/assets';
import { Complaint, HostelModuleType } from '../types';
import { canManageUsers } from '../services/authorizationService';

interface HostelDashboardProps {
  hostelType: 'boys' | 'girls';
}

export function HostelDashboard({ hostelType }: HostelDashboardProps) {
  const { user, complaints, hostels, selectedModule, setSelectedModule } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const rawParam = searchParams.get('module');
  const queryModule: HostelModuleType | null =
    rawParam === 'mess' || rawParam === 'rooms' ? rawParam : null;
  const activeModule: HostelModuleType | null = queryModule ?? selectedModule;

  useEffect(() => {
    if (queryModule && queryModule !== selectedModule) {
      setSelectedModule(queryModule);
    }
  }, [queryModule, selectedModule, setSelectedModule]);

  const [activeNav, setActiveNav] = useState<'overview' | 'queue' | 'structure' | 'users' | 'reports'>('overview');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    setActiveNav('overview');
  }, [activeModule]);

  const deptKey = hostelType === 'boys' ? 'boys_hostel' : 'girls_hostel';
  const label = hostelType === 'boys' ? "Boys' Hostel" : "Girls' Hostel";
  const hostel = hostels.find((h) => h.type === hostelType);
  const canSeeUsers = canManageUsers(user);

  // Strict dataset isolation inside dashboard layer in addition to service RBAC
  const hostelComplaints = useMemo(
    () => complaints.filter((c) => c.department === deptKey),
    [complaints, deptKey]
  );

  const moduleSection = activeModule === 'mess' ? 'mess' : 'hostel_block';
  const moduleComplaints = useMemo(
    () => hostelComplaints.filter((c) => c.section === moduleSection),
    [hostelComplaints, moduleSection]
  );

  const selectedComplaint: Complaint | null = useMemo(
    () => hostelComplaints.find((c) => c.id === selectedId) ?? null,
    [hostelComplaints, selectedId]
  );

  const counts = useMemo(
    () => ({
      total: moduleComplaints.length,
      pending: moduleComplaints.filter((c) => c.status === 'Pending').length,
      acknowledged: moduleComplaints.filter((c) => c.status === 'Acknowledged').length,
      inProgress: moduleComplaints.filter((c) => c.status === 'In Progress').length,
      resolved: moduleComplaints.filter((c) => c.status === 'Resolved').length,
      critical: moduleComplaints.filter((c) => c.priority === 'Critical').length,
    }),
    [moduleComplaints]
  );

  if (!activeModule) {
    return <Navigate to={`/${hostelType}-hostel/select`} replace />;
  }

  const isMess = activeModule === 'mess';
  const roleLabel =
    hostelType === 'boys'
      ? user?.role === 'boys_admin'
        ? "Boys' Hostel Administrator"
        : "Boys' Hostel Warden"
      : user?.role === 'girls_admin'
        ? "Girls' Hostel Administrator"
        : "Girls' Hostel Warden";

  const moduleLabel = isMess ? 'Mess Management' : `${label} Rooms`;

  const navItems: NavItem[] = isMess
    ? [
        { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
        { id: 'queue', label: 'Mess Complaints', Icon: UtensilsCrossed, badge: counts.total },
        ...(canSeeUsers ? [{ id: 'users', label: 'Hostel Accounts', Icon: Users }] : []),
        { id: 'reports', label: 'Reports & Export', Icon: FileBarChart2 },
      ]
    : [
        { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
        { id: 'queue', label: 'Room Complaints', Icon: Building2, badge: counts.total },
        { id: 'structure', label: 'Floors & Rooms', Icon: BedDouble },
        ...(canSeeUsers ? [{ id: 'users', label: 'Hostel Accounts', Icon: Users }] : []),
        { id: 'reports', label: 'Reports & Export', Icon: FileBarChart2 },
      ];

  const handleSwitchModule = () => {
    setSelectedModule(null);
    navigate(`/${hostelType}-hostel/select`);
  };

  return (
    <DashboardLayout
      sectionTitle={roleLabel}
      subtitle={`${hostel?.name ?? label} · ${moduleLabel}`}
      navItems={navItems}
      activeNav={activeNav}
      onSelectNav={(id) => setActiveNav(id as typeof activeNav)}
      onSelectNotificationComplaint={(id) => setSelectedId(id)}
      onSwitchModule={handleSwitchModule}
      switchModuleLabel={isMess ? `Switch to ${label} Rooms` : 'Switch to Mess Management'}
    >
      {activeNav === 'overview' && isMess && (
        <div className="space-y-8">
          <div className="relative h-48 sm:h-56 w-full rounded-lg overflow-hidden border border-[#102C54]/12 bg-[#F5F1E3]">
            <SafeImage
              src={JIT_ASSETS.mess}
              alt={`Jansons Institute of Technology ${label.toLowerCase()} dining hall and mess`}
              fallbackTitle={`${label} Mess & Dining Hall`}
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0B1F3D]/85 via-[#0B1F3D]/35 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-4 left-5 right-5 text-[#FFFDF5]">
              <p className="font-mono text-xs text-[#E8CA82]">{label} · Mess Management</p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold">
                Dining Hall &amp; Mess Operations
              </h2>
              <p className="text-xs text-[#FFFDF5]/85 mt-0.5">
                Food quality, hygiene, drinking water, dining cleanliness, serving, and pest control.
              </p>
            </div>
          </div>

          <ComplaintStatGrid
            items={[
              { label: 'Total Mess Issues', value: counts.total, accent: 'navy' },
              { label: 'Pending', value: counts.pending, accent: 'gold' },
              { label: 'Acknowledged', value: counts.acknowledged, accent: 'navy' },
              { label: 'In Progress', value: counts.inProgress, accent: 'slate' },
              { label: 'Resolved', value: counts.resolved, accent: 'green' },
              { label: 'Critical', value: counts.critical, accent: 'burgundy' },
            ]}
          />

          <ComplaintsWorkspace
            title={`${label} — Mess Complaint Queue`}
            description="Acknowledge complaints, update statuses, add remarks, override priority, or reject with a reason."
            complaints={hostelComplaints}
            fixedSection="mess"
            onSelectComplaint={(c) => setSelectedId(c.id)}
          />
        </div>
      )}

      {activeNav === 'overview' && !isMess && (
        <div className="space-y-8">
          <div>
            <p className="font-mono text-xs text-[#B68A2B]">{label} · Residential Rooms</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3D]">
              {hostel?.name ?? label} Rooms
            </h2>
            <p className="mt-1 text-sm text-[#0B1F3D]/70">
              Room maintenance complaints and floor-based allocation isolated exclusively to{' '}
              {label.toLowerCase()} residents.
            </p>
          </div>

          <ComplaintStatGrid
            items={[
              { label: 'Total Room Issues', value: counts.total, accent: 'navy' },
              { label: 'Pending', value: counts.pending, accent: 'gold' },
              { label: 'Acknowledged', value: counts.acknowledged, accent: 'navy' },
              { label: 'In Progress', value: counts.inProgress, accent: 'slate' },
              { label: 'Resolved', value: counts.resolved, accent: 'green' },
              { label: 'Critical', value: counts.critical, accent: 'burgundy' },
            ]}
          />

          <ComplaintsWorkspace
            title={`${label} — Room Complaint Queue`}
            description="Water supply, electrical, fan, lighting, bathroom, plumbing, furniture, doors, and Wi-Fi issues."
            complaints={hostelComplaints}
            fixedSection="hostel_block"
            onSelectComplaint={(c) => setSelectedId(c.id)}
          />
        </div>
      )}

      {activeNav === 'queue' && isMess && (
        <ComplaintsWorkspace
          title={`${label} — Mess Complaints`}
          description="Food quality, hygiene, drinking water, dining cleanliness, serving, and pest complaints."
          complaints={hostelComplaints}
          fixedSection="mess"
          onSelectComplaint={(c) => setSelectedId(c.id)}
        />
      )}

      {activeNav === 'queue' && !isMess && (
        <ComplaintsWorkspace
          title={`${label} — Room Complaints`}
          description="Maintenance complaints across hostel floors and rooms."
          complaints={hostelComplaints}
          fixedSection="hostel_block"
          onSelectComplaint={(c) => setSelectedId(c.id)}
        />
      )}

      {activeNav === 'structure' && !isMess && <HostelStructurePanel hostelType={hostelType} />}

      {activeNav === 'users' && canSeeUsers && <UserManagementPanel />}

      {activeNav === 'reports' && (
        <ReportsPanel
          title={`${label} — ${isMess ? 'Mess Management' : 'Room Management'} Report`}
          complaints={moduleComplaints}
        />
      )}

      <ComplaintDetailModal
        key={selectedComplaint?.id ?? 'none'}
        complaint={selectedComplaint}
        onClose={() => setSelectedId(null)}
      />
    </DashboardLayout>
  );
}
