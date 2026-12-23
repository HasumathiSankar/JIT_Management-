import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  CheckCheck,
  ClipboardList,
  LayoutDashboard,
  PlusCircle,
  UserCircle2,
} from 'lucide-react';
import { DashboardLayout, NavItem } from '../layouts/DashboardLayout';
import { useApp } from '../context/AppContext';
import { ComplaintStatGrid } from '../components/ComplaintStatGrid';
import { ComplaintForm } from '../components/ComplaintForm';
import { ComplaintsWorkspace } from '../components/ComplaintsWorkspace';
import { ComplaintDetailModal } from '../components/ComplaintDetailModal';
import { Complaint, ComplaintSection, Department, HostelModuleType } from '../types';
import { formatRelativeTime } from '../utils/format';
import { getAllowedDepartmentsForUser } from '../services/authorizationService';
import { DEPARTMENT_LABELS, FLOORS } from '../constants/categories';

export function StudentDashboard() {
  const {
    user,
    complaints,
    notifications,
    unreadCount,
    departments,
    hostels,
    selectedModule,
    setSelectedModule,
    updateProfile,
    markRead,
    markAllRead,
  } = useApp();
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

  const [activeNav, setActiveNav] = useState<
    'overview' | 'submit' | 'complaints' | 'profile' | 'notifications'
  >('overview');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Student Profile editable state
  const [profileDept, setProfileDept] = useState(user?.departmentName ?? '');
  const [profileFloor, setProfileFloor] = useState(user?.floor ?? '');
  const [profileRoom, setProfileRoom] = useState(user?.roomNumber ?? '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setProfileDept(user?.departmentName ?? '');
    setProfileFloor(user?.floor ?? '');
    setProfileRoom(user?.roomNumber ?? '');
  }, [user?.departmentName, user?.floor, user?.roomNumber]);

  const isHostelStudent = user?.hostelType === 'boys' || user?.hostelType === 'girls';
  const hostelDept: Department | undefined =
    user?.hostelType === 'boys'
      ? 'boys_hostel'
      : user?.hostelType === 'girls'
        ? 'girls_hostel'
        : undefined;

  const initialFormDepartment: Department | undefined =
    isHostelStudent && activeModule ? hostelDept : undefined;
  const initialFormSection: ComplaintSection | undefined =
    isHostelStudent && activeModule
      ? activeModule === 'mess'
        ? 'mess'
        : 'hostel_block'
      : undefined;

  const roomSuggestions = useMemo(() => {
    if (!isHostelStudent) return [];
    const hostel = hostels.find((h) => h.type === user?.hostelType);
    if (!hostel) return [];
    const seen = new Set<string>();
    const rooms: string[] = [];
    for (const blk of hostel.blocks) {
      for (const rm of blk.rooms) {
        if (!seen.has(rm.roomNumber)) {
          seen.add(rm.roomNumber);
          rooms.push(rm.roomNumber);
        }
      }
    }
    return rooms;
  }, [isHostelStudent, hostels, user?.hostelType]);

  const profileIncomplete =
    !user?.departmentName?.trim() ||
    (isHostelStudent && (!user?.floor?.trim() || !user?.roomNumber?.trim()));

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
    { id: 'profile', label: 'My Profile', Icon: UserCircle2 },
    { id: 'notifications', label: 'Notifications', Icon: Bell, badge: unreadCount },
  ];

  const roomSummary = isHostelStudent
    ? [
        user?.floor ? user.floor : null,
        user?.roomNumber ? `Room ${user.roomNumber}` : 'Room unassigned',
      ]
        .filter(Boolean)
        .join(' · ')
    : 'Day Scholar';

  const moduleTitle = isHostelStudent
    ? activeModule === 'mess'
      ? 'Mess Management'
      : activeModule === 'rooms'
        ? user?.hostelType === 'boys'
          ? "Boys' Hostel Rooms"
          : "Girls' Hostel Rooms"
        : user?.hostelType === 'boys'
          ? "Boys' Hostel"
          : "Girls' Hostel"
    : undefined;

  const subtitle = user
    ? [
        user.departmentName || 'Department not set',
        user.registerNumber,
        user.hostelType === 'boys'
          ? `Boys Hostel · ${roomSummary}`
          : user.hostelType === 'girls'
            ? `Girls Hostel · ${roomSummary}`
            : 'Day Scholar',
        moduleTitle,
      ]
        .filter(Boolean)
        .join(' · ')
    : undefined;

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSaved(false);

    if (!profileDept.trim()) {
      setProfileError('Please select your academic department.');
      return;
    }
    if (isHostelStudent && !profileFloor.trim()) {
      setProfileError('Please select your hostel floor number.');
      return;
    }
    if (isHostelStudent && !profileRoom.trim()) {
      setProfileError('Please enter or select your hostel room number.');
      return;
    }

    setProfileSaving(true);
    const res = await updateProfile({
      departmentName: profileDept.trim(),
      floor: isHostelStudent ? profileFloor.trim() : undefined,
      roomNumber: isHostelStudent ? profileRoom.trim() : undefined,
    });
    setProfileSaving(false);

    if (!res.ok) {
      setProfileError(res.error);
      return;
    }
    setProfileSaved(true);
  };

  const handleSwitchModule =
    isHostelStudent && user?.hostelType
      ? () => {
          setSelectedModule(null);
          navigate(`/${user.hostelType}-hostel/select`);
        }
      : undefined;

  const departmentChoices = useMemo(() => {
    const list = [...departments];
    if (profileDept && !list.includes(profileDept)) {
      list.unshift(profileDept);
    }
    return list;
  }, [departments, profileDept]);

  return (
    <DashboardLayout
      sectionTitle="Student Portal"
      subtitle={subtitle}
      navItems={navItems}
      activeNav={activeNav}
      onSelectNav={(id) => setActiveNav(id as typeof activeNav)}
      onSelectNotificationComplaint={(id) => setSelectedId(id)}
      onSwitchModule={handleSwitchModule}
      switchModuleLabel={
        activeModule === 'mess'
          ? `Switch to ${user?.hostelType === 'boys' ? "Boys'" : "Girls'"} Hostel Rooms`
          : activeModule === 'rooms'
            ? 'Switch to Mess Management'
            : 'Choose Hostel Module'
      }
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
              {moduleTitle && (
                <p className="font-mono text-xs text-[#B68A2B] mb-1">{moduleTitle}</p>
              )}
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

          {profileIncomplete && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-[#E8CA82]/18 border border-[#D5A642]/45 text-xs text-[#0B1F3D]">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 text-[#B68A2B] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">
                  Please complete your academic department
                  {isHostelStudent ? ', floor number, and room number' : ''} in My Profile so
                  complaints are routed accurately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveNav('profile')}
                className="px-4 py-2 rounded-md bg-[#102C54] text-[#FFFDF5] font-semibold hover:bg-[#0B1F3D] whitespace-nowrap shrink-0"
              >
                Update Profile
              </button>
            </div>
          )}

          {/* Compact Student Profile Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg p-5 text-xs">
            <div>
              <p className="text-[#0B1F3D]/55 uppercase tracking-[0.08em] text-[10px] font-semibold">
                Department
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0B1F3D]">
                {user?.departmentName || 'Not selected'}
              </p>
            </div>
            {isHostelStudent ? (
              <>
                <div>
                  <p className="text-[#0B1F3D]/55 uppercase tracking-[0.08em] text-[10px] font-semibold">
                    Floor Number
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0B1F3D]">
                    {user?.floor || 'Not selected'}
                  </p>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[#0B1F3D]/55 uppercase tracking-[0.08em] text-[10px] font-semibold">
                      Room Number
                    </p>
                    <p className="mt-1 text-sm font-mono font-semibold text-[#102C54]">
                      {user?.roomNumber || 'Not assigned'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNav('profile')}
                    className="text-xs font-semibold text-[#741B35] hover:text-[#561226] underline"
                  >
                    Edit
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="text-[#0B1F3D]/55 uppercase tracking-[0.08em] text-[10px] font-semibold">
                    Register Number
                  </p>
                  <p className="mt-1 text-sm font-mono font-semibold text-[#102C54]">
                    {user?.registerNumber || '—'}
                  </p>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[#0B1F3D]/55 uppercase tracking-[0.08em] text-[10px] font-semibold">
                      Accommodation
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#0B1F3D]">Day Scholar</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNav('profile')}
                    className="text-xs font-semibold text-[#741B35] hover:text-[#561226] underline"
                  >
                    Edit
                  </button>
                </div>
              </>
            )}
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
          key={`${initialFormDepartment ?? 'default'}-${initialFormSection ?? 'default'}`}
          initialDepartment={initialFormDepartment}
          initialSection={initialFormSection}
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

      {activeNav === 'profile' && (
        <section className="max-w-2xl space-y-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3D]">My Profile</h2>
            <p className="mt-1 text-sm text-[#0B1F3D]/70">
              Keep your academic department
              {isHostelStudent ? ', floor number, and room number' : ''} up to date. Changes are
              saved directly to your account record.
            </p>
          </div>

          <form
            onSubmit={handleSaveProfile}
            noValidate
            className="bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg p-6 sm:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#102C54]/10 text-xs">
              <div>
                <p className="text-[#0B1F3D]/55">Full Name</p>
                <p className="mt-1 text-sm font-semibold text-[#0B1F3D]">{user?.name}</p>
              </div>
              <div>
                <p className="text-[#0B1F3D]/55">Username</p>
                <p className="mt-1 font-mono text-sm text-[#102C54]">{user?.username}</p>
              </div>
              {user?.registerNumber && (
                <div>
                  <p className="text-[#0B1F3D]/55">Register Number</p>
                  <p className="mt-1 font-mono text-sm text-[#0B1F3D]">{user.registerNumber}</p>
                </div>
              )}
              <div>
                <p className="text-[#0B1F3D]/55">Residence</p>
                <p className="mt-1 text-sm text-[#0B1F3D]">
                  {user?.hostelType === 'boys'
                    ? "Boys' Hostel"
                    : user?.hostelType === 'girls'
                      ? "Girls' Hostel"
                      : 'Day Scholar'}
                </p>
              </div>
            </div>

            {profileError && (
              <div
                role="alert"
                className="p-3 rounded-md bg-[#741B35]/8 border border-[#741B35]/25 text-xs text-[#561226]"
              >
                {profileError}
              </div>
            )}

            {profileSaved && (
              <div
                role="status"
                className="p-3 rounded-md bg-[#166534]/8 border border-[#166534]/25 text-xs text-[#166534]"
              >
                Profile details saved successfully.
              </div>
            )}

            <div>
              <label
                htmlFor="stu-profile-dept"
                className="block text-xs font-semibold text-[#102C54] mb-1.5"
              >
                Academic Department *
              </label>
              <select
                id="stu-profile-dept"
                value={profileDept}
                onChange={(e) => {
                  setProfileDept(e.target.value);
                  setProfileSaved(false);
                }}
                required
                className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D]"
              >
                <option value="">Select department</option>
                {departmentChoices.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {isHostelStudent && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="stu-profile-floor"
                    className="block text-xs font-semibold text-[#102C54] mb-1.5"
                  >
                    Floor Number *
                  </label>
                  <select
                    id="stu-profile-floor"
                    value={profileFloor}
                    onChange={(e) => {
                      setProfileFloor(e.target.value);
                      setProfileSaved(false);
                    }}
                    required
                    className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D]"
                  >
                    <option value="">Select floor</option>
                    {FLOORS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="stu-profile-room"
                    className="block text-xs font-semibold text-[#102C54] mb-1.5"
                  >
                    Room Number *
                  </label>
                  <input
                    id="stu-profile-room"
                    type="text"
                    list="jit-hostel-room-list"
                    value={profileRoom}
                    onChange={(e) => {
                      setProfileRoom(e.target.value);
                      setProfileSaved(false);
                    }}
                    placeholder="e.g., B-101 or G-204"
                    required
                    className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D] font-mono placeholder:font-sans placeholder:text-[#0B1F3D]/40"
                  />
                  {roomSuggestions.length > 0 && (
                    <datalist id="jit-hostel-room-list">
                      {roomSuggestions.map((rn) => (
                        <option key={rn} value={rn} />
                      ))}
                    </datalist>
                  )}
                </div>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={profileSaving}
                className="px-6 py-2.5 rounded-md bg-[#102C54] text-[#FFFDF5] text-sm font-semibold hover:bg-[#0B1F3D] transition-colors disabled:opacity-60"
              >
                {profileSaving ? 'Saving...' : 'Save Profile Details'}
              </button>
            </div>
          </form>
        </section>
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
