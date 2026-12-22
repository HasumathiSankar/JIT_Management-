import { useMemo, useState } from 'react';
import { Bell, CheckCheck, ClipboardList, LayoutDashboard, PlusCircle } from 'lucide-react';
import { DashboardLayout, NavItem } from '../layouts/DashboardLayout';
import { useApp } from '../context/AppContext';
import { ComplaintStatGrid } from '../components/ComplaintStatGrid';
import { ComplaintForm } from '../components/ComplaintForm';
import { ComplaintsWorkspace } from '../components/ComplaintsWorkspace';
import { ComplaintDetailModal } from '../components/ComplaintDetailModal';
import { Complaint } from '../types';
import { formatRelativeTime } from '../utils/format';
import { getAllowedDepartmentsForUser } from '../services/authorizationService';
import { DEPARTMENT_LABELS } from '../constants/categories';

export function StudentDashboard() {
  const { user, complaints, notifications, unreadCount, markRead, markAllRead } = useApp();
  const [activeNav, setActiveNav] = useState<'overview' | 'submit' | 'complaints' | 'notifications'>('overview');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedComplaint: Complaint | null = useMemo(
    () => complaints.find((c) => c.id === selectedId) ?? null,
    [complaints, selectedId]
  );

  const counts = useMemo(() => {
    return {
      total: complaints.length,
      pending: complaints.filter((c) => c.status === 'Pending').length,
      acknowledged: complaints.filter((c) => c.status === 'Acknowledged').length,
      inProgress: complaints.filter((c) => c.status === 'In Progress').length,
      resolved: complaints.filter((c) => c.status === 'Resolved').length,
    };
  }, [complaints]);

  const allowedDepartments = getAllowedDepartmentsForUser(user);

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
    { id: 'submit', label: 'Submit Complaint', Icon: PlusCircle },
    { id: 'complaints', label: 'My Complaints', Icon: ClipboardList, badge: counts.total },
    { id: 'notifications', label: 'Notifications', Icon: Bell, badge: unreadCount },
  ];

  const subtitle = user
    ? [
        user.registerNumber,
        user.year,
        user.section ? `Sec ${user.section}` : undefined,
        user.hostelType === 'boys'
          ? `Boys Hostel · ${user.roomNumber ?? 'Unassigned'}`
          : user.hostelType === 'girls'
            ? `Girls Hostel · ${user.roomNumber ?? 'Unassigned'}`
            : 'Day Scholar',
      ]
        .filter(Boolean)
        .join(' · ')
    : undefined;

  return (
    <DashboardLayout
      sectionTitle="Student Portal"
      subtitle={subtitle}
      navItems={navItems}
      activeNav={activeNav}
      onSelectNav={(id) => setActiveNav(id as typeof activeNav)}
      onSelectNotificationComplaint={(id) => setSelectedId(id)}
      headerAction={
        activeNav !== 'submit' ? (
          <button
            type="button"
            onClick={() => setActiveNav('submit')}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#741B35] text-[#FFFDF5] text-xs font-semibold hover:bg-[#561226] transition-colors whitespace-nowrap"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            New Complaint
          </button>
        ) : undefined
      }
    >
      {activeNav === 'overview' && (
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3D]">
                Welcome, {user?.name}
              </h2>
              <p className="mt-1 text-sm text-[#0B1F3D]/70">
                Eligible divisions:{' '}
                {allowedDepartments.map((d) => DEPARTMENT_LABELS[d]).join(' · ')}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('submit')}
              className="sm:hidden inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#741B35] text-[#FFFDF5] text-xs font-semibold"
            >
              <PlusCircle className="h-4 w-4" />
              New Complaint
            </button>
          </div>

          <ComplaintStatGrid
            items={[
              { label: 'Total Submitted', value: counts.total, accent: 'navy' },
              { label: 'Pending', value: counts.pending, accent: 'gold' },
              { label: 'Acknowledged', value: counts.acknowledged, accent: 'navy' },
              { label: 'In Progress', value: counts.inProgress, accent: 'slate' },
              { label: 'Resolved', value: counts.resolved, accent: 'green' },
            ]}
          />

          <ComplaintsWorkspace
            title="Your Recent Complaints"
            description="Select any row to inspect status history, remarks, and resolution updates."
            complaints={complaints}
            showDepartmentColumn
            allowCsvExport={false}
            onSelectComplaint={(c) => setSelectedId(c.id)}
            emptyAction={{
              label: 'Submit First Complaint',
              onClick: () => setActiveNav('submit'),
            }}
          />
        </div>
      )}

      {activeNav === 'submit' && (
        <ComplaintForm
          onSuccess={(c) => {
            setSelectedId(c.id);
          }}
        />
      )}

      {activeNav === 'complaints' && (
        <ComplaintsWorkspace
          title="My Complaint History"
          description="Only complaints registered under your student account are visible here."
          complaints={complaints}
          showDepartmentColumn
          allowCsvExport={false}
          onSelectComplaint={(c) => setSelectedId(c.id)}
          emptyAction={{
            label: 'Register Complaint',
            onClick: () => setActiveNav('submit'),
          }}
        />
      )}

      {activeNav === 'notifications' && (
        <section className="space-y-4 max-w-3xl">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#0B1F3D]">
                Notifications
              </h2>
              <p className="mt-1 text-sm text-[#0B1F3D]/68">
                Updates for complaints submitted under your account.
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102C54] hover:text-[#741B35] whitespace-nowrap"
              >
                <CheckCheck className="h-4 w-4" />
                Mark all read
              </button>
            )}
          </div>

          <div className="bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg divide-y divide-[#102C54]/10">
            {notifications.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#0B1F3D]/60">
                No notifications received yet.
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    markRead(n.id);
                    setSelectedId(n.complaintId);
                  }}
                  className={`w-full text-left px-5 py-4 hover:bg-[#F5F1E3]/70 transition-colors ${
                    !n.isRead ? 'bg-[#E8CA82]/16' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm font-semibold text-[#0B1F3D]">{n.title}</p>
                    <span className="font-mono text-[11px] text-[#0B1F3D]/55 whitespace-nowrap tabular-nums">
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#0B1F3D]/78">{n.message}</p>
                  <p className="mt-1.5 font-mono text-[11px] text-[#102C54]">
                    {n.complaintId}
                    {!n.isRead && (
                      <span className="ml-2 font-sans font-semibold text-[#741B35]">· Unread</span>
                    )}
                  </p>
                </button>
              ))
            )}
          </div>
        </section>
      )}

      <ComplaintDetailModal
        key={selectedComplaint?.id ?? 'none'}
        complaint={selectedComplaint}
        onClose={() => setSelectedId(null)}
      />
    </DashboardLayout>
  );
}
