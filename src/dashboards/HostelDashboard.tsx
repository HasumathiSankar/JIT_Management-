import { useMemo, useState } from 'react';
import {
  BedDouble,
  Building2,
  FileBarChart2,
  LayoutDashboard,
  UtensilsCrossed,
} from 'lucide-react';
import { DashboardLayout, NavItem } from '../layouts/DashboardLayout';
import { useApp } from '../context/AppContext';
import { ComplaintStatGrid } from '../components/ComplaintStatGrid';
import { ComplaintsWorkspace } from '../components/ComplaintsWorkspace';
import { ComplaintDetailModal } from '../components/ComplaintDetailModal';
import { HostelStructurePanel } from '../modules/hostel/HostelStructurePanel';
import { ReportsPanel } from '../modules/reports/ReportsPanel';
import { SafeImage } from '../components/SafeImage';
import { JIT_ASSETS } from '../constants/assets';
import { Complaint } from '../types';

interface HostelDashboardProps {
  hostelType: 'boys' | 'girls';
}

export function HostelDashboard({ hostelType }: HostelDashboardProps) {
  const { complaints, hostels } = useApp();
  const [activeNav, setActiveNav] = useState<'overview' | 'mess' | 'blocks' | 'structure' | 'reports'>('overview');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const deptKey = hostelType === 'boys' ? 'boys_hostel' : 'girls_hostel';
  const label = hostelType === 'boys' ? "Boys' Hostel" : "Girls' Hostel";
  const hostel = hostels.find((h) => h.type === hostelType);

  // Strict dataset isolation inside dashboard layer in addition to service RBAC
  const hostelComplaints = useMemo(
    () => complaints.filter((c) => c.department === deptKey),
    [complaints, deptKey]
  );

  const selectedComplaint: Complaint | null = useMemo(
    () => hostelComplaints.find((c) => c.id === selectedId) ?? null,
    [hostelComplaints, selectedId]
  );

  const counts = useMemo(
    () => ({
      total: hostelComplaints.length,
      pending: hostelComplaints.filter((c) => c.status === 'Pending').length,
      acknowledged: hostelComplaints.filter((c) => c.status === 'Acknowledged').length,
      inProgress: hostelComplaints.filter((c) => c.status === 'In Progress').length,
      resolved: hostelComplaints.filter((c) => c.status === 'Resolved').length,
      critical: hostelComplaints.filter((c) => c.priority === 'Critical').length,
      mess: hostelComplaints.filter((c) => c.section === 'mess').length,
      blocks: hostelComplaints.filter((c) => c.section === 'hostel_block').length,
    }),
    [hostelComplaints]
  );

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
    { id: 'mess', label: 'Mess Problems', Icon: UtensilsCrossed, badge: counts.mess },
    { id: 'blocks', label: 'Hostel Block Problems', Icon: Building2, badge: counts.blocks },
    { id: 'structure', label: 'Hostel Structure', Icon: BedDouble },
    { id: 'reports', label: 'Reports & Export', Icon: FileBarChart2 },
  ];

  return (
    <DashboardLayout
      sectionTitle={`${label} Warden`}
      subtitle={hostel?.name ?? `${label} Management`}
      navItems={navItems}
      activeNav={activeNav}
      onSelectNav={(id) => setActiveNav(id as typeof activeNav)}
      onSelectNotificationComplaint={(id) => setSelectedId(id)}
    >
      {activeNav === 'overview' && (
        <div className="space-y-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3D]">
              {hostel?.name ?? label} Operations
            </h2>
            <p className="mt-1 text-sm text-[#0B1F3D]/70">
              Isolated complaint queue for {label.toLowerCase()} mess and residential blocks only.
            </p>
          </div>

          <ComplaintStatGrid
            items={[
              { label: 'Total Complaints', value: counts.total, accent: 'navy' },
              { label: 'Pending', value: counts.pending, accent: 'gold' },
              { label: 'Acknowledged', value: counts.acknowledged, accent: 'navy' },
              { label: 'In Progress', value: counts.inProgress, accent: 'slate' },
              { label: 'Resolved', value: counts.resolved, accent: 'green' },
              { label: 'Critical', value: counts.critical, accent: 'burgundy' },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mess Problems Visual Card with Uploaded JIT Mess Photograph */}
            <button
              type="button"
              onClick={() => setActiveNav('mess')}
              className="text-left bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg overflow-hidden hover:bg-[#F5F1E3]/60 transition-colors flex flex-col"
            >
              <div className="aspect-[16/9] w-full bg-[#F5F1E3] overflow-hidden">
                <SafeImage
                  src={JIT_ASSETS.mess}
                  alt="Jansons Institute of Technology hostel dining hall and mess"
                  fallbackTitle="JIT Mess & Dining Hall"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-[#B68A2B]">Section A</p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[#0B1F3D]">
                    Mess Problems
                  </h3>
                  <p className="mt-1 text-xs text-[#0B1F3D]/70 leading-relaxed">
                    Food quality, quantity, hygiene, drinking water, dining hall cleanliness, serving, and pest control.
                  </p>
                </div>
                <p className="mt-4 font-mono text-sm font-semibold text-[#102C54] tabular-nums">
                  {counts.mess} recorded complaint{counts.mess === 1 ? '' : 's'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveNav('blocks')}
              className="text-left p-6 bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg hover:bg-[#F5F1E3]/60 transition-colors flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-mono text-[#B68A2B]">Section B</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#0B1F3D]">
                  Hostel Block Problems
                </h3>
                <p className="mt-1 text-xs text-[#0B1F3D]/70 leading-relaxed">
                  Water supply, leakage, electrical, fan, lighting, bathroom, plumbing, furniture, doors, and Wi-Fi.
                </p>
              </div>
              <p className="mt-4 font-mono text-sm font-semibold text-[#102C54] tabular-nums">
                {counts.blocks} recorded complaint{counts.blocks === 1 ? '' : 's'}
              </p>
            </button>
          </div>

          <ComplaintsWorkspace
            title={`All ${label} Complaints`}
            description="Acknowledge complaints, update statuses, add remarks, override priority, or reject with a reason."
            complaints={hostelComplaints}
            showBlockFilter
            onSelectComplaint={(c) => setSelectedId(c.id)}
          />
        </div>
      )}

      {activeNav === 'mess' && (
        <div className="space-y-6">
          {/* Mess Problems Banner */}
          <div className="relative h-48 sm:h-56 w-full rounded-lg overflow-hidden border border-[#102C54]/12 bg-[#F5F1E3]">
            <SafeImage
              src={JIT_ASSETS.mess}
              alt="Jansons Institute of Technology hostel dining hall and mess"
              fallbackTitle="JIT Mess & Dining Hall"
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0B1F3D]/85 via-[#0B1F3D]/35 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-4 left-5 right-5 text-[#FFFDF5]">
              <p className="font-mono text-xs text-[#E8CA82]">Section A · {label}</p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold">
                Mess Problems
              </h2>
              <p className="text-xs text-[#FFFDF5]/85 mt-0.5">
                Dining hall operations &amp; food quality · {counts.mess} recorded complaint{counts.mess === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          <ComplaintsWorkspace
            title={`${label} — Mess Complaint Queue`}
            description="Food quality, hygiene, drinking water, dining cleanliness, serving, and pest complaints."
            complaints={hostelComplaints}
            fixedSection="mess"
            onSelectComplaint={(c) => setSelectedId(c.id)}
          />
        </div>
      )}

      {activeNav === 'blocks' && (
        <ComplaintsWorkspace
          title={`${label} — Hostel Block Problems`}
          description="Maintenance complaints across residential blocks, floors, and rooms."
          complaints={hostelComplaints}
          fixedSection="hostel_block"
          showBlockFilter
          onSelectComplaint={(c) => setSelectedId(c.id)}
        />
      )}

      {activeNav === 'structure' && <HostelStructurePanel hostelType={hostelType} />}

      {activeNav === 'reports' && (
        <ReportsPanel title={`${label} Complaint Report`} complaints={hostelComplaints} />
      )}

      <ComplaintDetailModal
        key={selectedComplaint?.id ?? 'none'}
        complaint={selectedComplaint}
        onClose={() => setSelectedId(null)}
      />
    </DashboardLayout>
  );
}
