import { useMemo, useState } from 'react';
import {
  BedDouble,
  BookOpen,
  Building2,
  FileBarChart2,
  FlaskConical,
  LayoutDashboard,
  Presentation,
  Users,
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
import { Complaint } from '../types';

export function CollegeAdminDashboard() {
  const { complaints } = useApp();
  const [activeNav, setActiveNav] = useState<
    | 'overview'
    | 'classroom'
    | 'hall'
    | 'laboratory'
    | 'boys_hostel'
    | 'girls_hostel'
    | 'hostel_structure'
    | 'users'
    | 'reports'
  >('overview');
  const [structureTab, setStructureTab] = useState<'boys' | 'girls'>('boys');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const collegeComplaints = useMemo(
    () => complaints.filter((c) => c.department === 'college_admin'),
    [complaints]
  );

  const boysComplaints = useMemo(
    () => complaints.filter((c) => c.department === 'boys_hostel'),
    [complaints]
  );

  const girlsComplaints = useMemo(
    () => complaints.filter((c) => c.department === 'girls_hostel'),
    [complaints]
  );

  const selectedComplaint: Complaint | null = useMemo(
    () => complaints.find((c) => c.id === selectedId) ?? null,
    [complaints, selectedId]
  );

  const counts = useMemo(
    () => ({
      total: collegeComplaints.length,
      pending: collegeComplaints.filter((c) => c.status === 'Pending').length,
      acknowledged: collegeComplaints.filter((c) => c.status === 'Acknowledged').length,
      inProgress: collegeComplaints.filter((c) => c.status === 'In Progress').length,
      resolved: collegeComplaints.filter((c) => c.status === 'Resolved').length,
      critical: collegeComplaints.filter((c) => c.priority === 'Critical').length,
      classroom: collegeComplaints.filter((c) => c.section === 'classroom').length,
      hall: collegeComplaints.filter((c) => c.section === 'hall').length,
      laboratory: collegeComplaints.filter((c) => c.section === 'laboratory').length,
      boys: boysComplaints.length,
      girls: girlsComplaints.length,
    }),
    [collegeComplaints, boysComplaints.length, girlsComplaints.length]
  );

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
    { id: 'classroom', label: 'Classrooms', Icon: BookOpen, badge: counts.classroom },
    { id: 'hall', label: 'Halls', Icon: Presentation, badge: counts.hall },
    { id: 'laboratory', label: 'Laboratories', Icon: FlaskConical, badge: counts.laboratory },
    { id: 'boys_hostel', label: "Boys' Hostel", Icon: Building2, badge: counts.boys },
    { id: 'girls_hostel', label: "Girls' Hostel", Icon: Building2, badge: counts.girls },
    { id: 'hostel_structure', label: 'Hostel Rooms', Icon: BedDouble },
    { id: 'users', label: 'User Accounts', Icon: Users },
    { id: 'reports', label: 'Reports & Export', Icon: FileBarChart2 },
  ];

  return (
    <DashboardLayout
      sectionTitle="College Administration"
      subtitle="Academic Facilities, Boys' Hostel & Girls' Hostel Oversight"
      navItems={navItems}
      activeNav={activeNav}
      onSelectNav={(id) => setActiveNav(id as typeof activeNav)}
      onSelectNotificationComplaint={(id) => setSelectedId(id)}
    >
      {activeNav === 'overview' && (
        <div className="space-y-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3D]">
              Academic Facilities &amp; Campus Oversight
            </h2>
            <p className="mt-1 text-sm text-[#0B1F3D]/70">
              Manage classroom, hall, and laboratory complaints alongside overall supervision of
              Boys&apos; and Girls&apos; Hostel administration.
            </p>
          </div>

          <ComplaintStatGrid
            items={[
              { label: 'Academic Total', value: counts.total, accent: 'navy' },
              { label: 'Pending', value: counts.pending, accent: 'gold' },
              { label: 'In Progress', value: counts.inProgress, accent: 'slate' },
              { label: 'Resolved', value: counts.resolved, accent: 'green' },
              { label: "Boys' Hostel", value: counts.boys, accent: 'navy' },
              { label: "Girls' Hostel", value: counts.girls, accent: 'burgundy' },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Classroom Visual Card with Uploaded JIT Classroom Photograph */}
            <button
              type="button"
              onClick={() => setActiveNav('classroom')}
              className="text-left bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg overflow-hidden hover:bg-[#F5F1E3]/60 transition-colors flex flex-col"
            >
              <div className="aspect-[16/9] w-full bg-[#F5F1E3] overflow-hidden">
                <SafeImage
                  src={JIT_ASSETS.classroom}
                  alt="Jansons Institute of Technology classroom"
                  fallbackTitle="JIT Classroom"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="font-mono text-xs text-[#B68A2B]">Section A</p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[#0B1F3D]">
                    Classroom Complaints
                  </h3>
                  <p className="mt-1.5 text-xs text-[#0B1F3D]/70 leading-relaxed">
                    Projectors, smart boards, fans, lighting, electrical, furniture, seating, and ventilation.
                  </p>
                </div>
                <p className="mt-4 font-mono text-sm font-semibold text-[#102C54] tabular-nums">
                  {counts.classroom} complaint{counts.classroom === 1 ? '' : 's'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveNav('hall')}
              className="text-left p-5 bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg hover:bg-[#F5F1E3]/60 transition-colors flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-xs text-[#B68A2B]">Section B</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#0B1F3D]">
                  Hall Complaints
                </h3>
                <p className="mt-1.5 text-xs text-[#0B1F3D]/70 leading-relaxed">
                  Sound system, projector, lighting, air conditioning, stage maintenance, and cleanliness.
                </p>
              </div>
              <p className="mt-4 font-mono text-sm font-semibold text-[#102C54] tabular-nums">
                {counts.hall} complaint{counts.hall === 1 ? '' : 's'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveNav('laboratory')}
              className="text-left p-5 bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg hover:bg-[#F5F1E3]/60 transition-colors flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-xs text-[#B68A2B]">Section C</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#0B1F3D]">
                  Laboratory Complaints
                </h3>
                <p className="mt-1.5 text-xs text-[#0B1F3D]/70 leading-relaxed">
                  Equipment malfunction, computers, software installation, networking, and safety issues.
                </p>
              </div>
              <p className="mt-4 font-mono text-sm font-semibold text-[#102C54] tabular-nums">
                {counts.laboratory} complaint{counts.laboratory === 1 ? '' : 's'}
              </p>
            </button>
          </div>

          <ComplaintsWorkspace
            title="All College Facility Complaints"
            description="Search, filter, acknowledge, add remarks, and record resolutions."
            complaints={collegeComplaints}
            showBlockFilter
            onSelectComplaint={(c) => setSelectedId(c.id)}
          />
        </div>
      )}

      {activeNav === 'classroom' && (
        <div className="space-y-6">
          {/* Classroom Section Banner */}
          <div className="relative h-48 sm:h-56 w-full rounded-lg overflow-hidden border border-[#102C54]/12 bg-[#F5F1E3]">
            <SafeImage
              src={JIT_ASSETS.classroom}
              alt="Jansons Institute of Technology classroom"
              fallbackTitle="JIT Classroom"
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0B1F3D]/85 via-[#0B1F3D]/35 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-4 left-5 right-5 text-[#FFFDF5]">
              <p className="font-mono text-xs text-[#E8CA82]">Section A · Academic Estates</p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold">
                Classroom Complaints
              </h2>
              <p className="text-xs text-[#FFFDF5]/85 mt-0.5">
                Lecture halls and smart classrooms · {counts.classroom} recorded complaint{counts.classroom === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          <ComplaintsWorkspace
            title="Classroom Complaint Queue"
            description="Issues reported inside lecture halls and classrooms."
            complaints={collegeComplaints}
            fixedSection="classroom"
            showBlockFilter
            onSelectComplaint={(c) => setSelectedId(c.id)}
          />
        </div>
      )}

      {activeNav === 'hall' && (
        <ComplaintsWorkspace
          title="Hall Complaints"
          description="Auditorium and seminar hall infrastructure issues."
          complaints={collegeComplaints}
          fixedSection="hall"
          showBlockFilter
          onSelectComplaint={(c) => setSelectedId(c.id)}
        />
      )}

      {activeNav === 'laboratory' && (
        <ComplaintsWorkspace
          title="Laboratory Complaints"
          description="Lab equipment, computer, network, software, and safety reports."
          complaints={collegeComplaints}
          fixedSection="laboratory"
          showBlockFilter
          onSelectComplaint={(c) => setSelectedId(c.id)}
        />
      )}

      {activeNav === 'boys_hostel' && (
        <ComplaintsWorkspace
          title="Boys' Hostel Oversight Queue"
          description="College-wide oversight of all Boys' Hostel mess and residential room complaints."
          complaints={boysComplaints}
          onSelectComplaint={(c) => setSelectedId(c.id)}
        />
      )}

      {activeNav === 'girls_hostel' && (
        <ComplaintsWorkspace
          title="Girls' Hostel Oversight Queue"
          description="College-wide oversight of all Girls' Hostel mess and residential room complaints."
          complaints={girlsComplaints}
          onSelectComplaint={(c) => setSelectedId(c.id)}
        />
      )}

      {activeNav === 'hostel_structure' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2 border-b border-[#102C54]/12 pb-3">
            <button
              type="button"
              onClick={() => setStructureTab('boys')}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                structureTab === 'boys'
                  ? 'bg-[#102C54] text-[#FFFDF5]'
                  : 'bg-[#F5F1E3] text-[#102C54] hover:bg-[#E8CA82]/45'
              }`}
            >
              Boys&apos; Hostel
            </button>
            <button
              type="button"
              onClick={() => setStructureTab('girls')}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                structureTab === 'girls'
                  ? 'bg-[#102C54] text-[#FFFDF5]'
                  : 'bg-[#F5F1E3] text-[#102C54] hover:bg-[#E8CA82]/45'
              }`}
            >
              Girls&apos; Hostel
            </button>
          </div>
          <HostelStructurePanel hostelType={structureTab} />
        </div>
      )}

      {activeNav === 'users' && <UserManagementPanel />}

      {activeNav === 'reports' && (
        <ReportsPanel
          title="College Administration & Hostel Report"
          complaints={complaints}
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
