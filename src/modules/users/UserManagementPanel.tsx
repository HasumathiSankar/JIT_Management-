import { FormEvent, useMemo, useState } from 'react';
import { KeyRound, Pencil, UserCheck, UserPlus, UserX, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FLOORS, ROLE_LABELS } from '../../constants/categories';
import { HostelType, User, UserRole } from '../../types';
import { generateUsernameFromStudent } from '../../utils/format';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { canManageUsers } from '../../services/authorizationService';

export function UserManagementPanel() {
  const { user, users, departments, createUser, updateUser, toggleUserStatus, resetPassword } =
    useApp();

  const isBoysAdmin = user?.role === 'boys_admin';
  const isGirlsAdmin = user?.role === 'girls_admin';
  const isHostelScopedAdmin = isBoysAdmin || isGirlsAdmin;

  const allowedCreationRoles = useMemo<UserRole[]>(() => {
    if (user?.role === 'director' || user?.role === 'college_admin') {
      return [
        'student',
        'college_admin',
        'boys_admin',
        'boys_warden',
        'girls_admin',
        'girls_warden',
      ];
    }
    if (isBoysAdmin) return ['student', 'boys_warden'];
    if (isGirlsAdmin) return ['student', 'girls_warden'];
    return [];
  }, [user?.role, isBoysAdmin, isGirlsAdmin]);

  const filterRoles = useMemo<UserRole[]>(() => {
    if (user?.role === 'director') {
      return [
        'student',
        'college_admin',
        'boys_admin',
        'boys_warden',
        'girls_admin',
        'girls_warden',
        'director',
      ];
    }
    if (user?.role === 'college_admin') {
      return [
        'student',
        'college_admin',
        'boys_admin',
        'boys_warden',
        'girls_admin',
        'girls_warden',
        'director',
      ];
    }
    if (isBoysAdmin) return ['student', 'boys_warden', 'boys_admin'];
    if (isGirlsAdmin) return ['student', 'girls_warden', 'girls_admin'];
    return [];
  }, [user?.role, isBoysAdmin, isGirlsAdmin]);

  const defaultHostelType: HostelType = isBoysAdmin
    ? 'boys'
    : isGirlsAdmin
      ? 'girls'
      : 'boys';

  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [toggleTarget, setToggleTarget] = useState<User | null>(null);
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [resetPw, setResetPw] = useState('');
  const [resetConfirm, setResetConfirm] = useState('');
  const [resetError, setResetError] = useState('');

  const [name, setName] = useState('');
  const [registerNumber, setRegisterNumber] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [departmentName, setDepartmentName] = useState(departments[0] ?? '');
  const [year, setYear] = useState('I Year');
  const [section, setSection] = useState('A');
  const [hostelType, setHostelType] = useState<HostelType>(defaultHostelType);
  const [floor, setFloor] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const departmentChoices = useMemo(() => {
    const list = [...departments];
    if (departmentName && !list.includes(departmentName)) {
      list.unshift(departmentName);
    }
    return list;
  }, [departments, departmentName]);

  const canEditTarget = (target: User): boolean => {
    if (!user) return false;
    if (user.role === 'director') return true;
    if (user.role === 'college_admin') return target.role !== 'director';
    if (isBoysAdmin) {
      return (
        target.role === 'boys_warden' ||
        (target.role === 'student' && target.hostelType === 'boys')
      );
    }
    if (isGirlsAdmin) {
      return (
        target.role === 'girls_warden' ||
        (target.role === 'student' && target.hostelType === 'girls')
      );
    }
    return false;
  };

  const resetForm = () => {
    setEditingUser(null);
    setName('');
    setRegisterNumber('');
    setRole('student');
    setDepartmentName(departments[0] ?? '');
    setYear('I Year');
    setSection('A');
    setHostelType(defaultHostelType);
    setFloor('');
    setRoomNumber('');
    setUsername('');
    setPassword('');
    setError('');
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (u: User) => {
    setEditingUser(u);
    setName(u.name);
    setRegisterNumber(u.registerNumber ?? '');
    setRole(u.role);
    setDepartmentName(u.departmentName);
    setYear(u.year ?? 'I Year');
    setSection(u.section ?? 'A');
    setHostelType(
      isBoysAdmin ? 'boys' : isGirlsAdmin ? 'girls' : (u.hostelType ?? 'day_scholar')
    );
    setFloor(u.floor ?? '');
    setRoomNumber(u.roomNumber ?? '');
    setUsername(u.username);
    setPassword('');
    setError('');
    setShowForm(true);
  };

  const handleAutoUsername = (nextName: string, nextReg: string) => {
    if (!editingUser && role === 'student' && (nextName || nextReg)) {
      setUsername(generateUsernameFromStudent(nextName, nextReg));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const resolvedHostelType = isBoysAdmin
      ? 'boys'
      : isGirlsAdmin
        ? 'girls'
        : hostelType;

    if (role === 'student' && !departmentName.trim()) {
      setError('Please select a department for the student.');
      return;
    }

    if (editingUser) {
      const res = await updateUser(editingUser.id, {
        name: name.trim(),
        username: username.trim().toLowerCase(),
        role,
        departmentName,
        registerNumber: role === 'student' ? registerNumber : undefined,
        year: role === 'student' ? year : undefined,
        section: role === 'student' ? section : undefined,
        hostelType: role === 'student' ? resolvedHostelType : undefined,
        floor:
          role === 'student' && resolvedHostelType !== 'day_scholar' ? floor : undefined,
        roomNumber:
          role === 'student' && resolvedHostelType !== 'day_scholar'
            ? roomNumber.trim()
            : undefined,
        newPassword: password.trim() || undefined,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setShowForm(false);
      resetForm();
    } else {
      const res = await createUser({
        name,
        username,
        password,
        role,
        departmentName,
        registerNumber: role === 'student' ? registerNumber : undefined,
        year: role === 'student' ? year : undefined,
        section: role === 'student' ? section : undefined,
        hostelType: role === 'student' ? resolvedHostelType : undefined,
        floor:
          role === 'student' && resolvedHostelType !== 'day_scholar' ? floor : undefined,
        roomNumber:
          role === 'student' && resolvedHostelType !== 'day_scholar'
            ? roomNumber.trim()
            : undefined,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setShowForm(false);
      resetForm();
    }
  };

  const filtered = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${u.name} ${u.username} ${u.registerNumber ?? ''} ${u.departmentName}`
      .toLowerCase()
      .includes(q);
  });

  if (!canManageUsers(user)) {
    return (
      <div className="p-6 rounded-lg bg-[#741B35]/8 border border-[#741B35]/25 text-sm text-[#561226]">
        You do not have permission to manage user accounts.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3D]">
            {isBoysAdmin
              ? "Boys' Hostel Accounts"
              : isGirlsAdmin
                ? "Girls' Hostel Accounts"
                : 'Student & User Account Management'}
          </h2>
          <p className="mt-1 text-sm text-[#0B1F3D]/68">
            {isBoysAdmin
              ? "Manage boys' hostel wardens and resident student accounts."
              : isGirlsAdmin
                ? "Manage girls' hostel wardens and resident student accounts."
                : 'Manage institutional accounts with server-side authentication. Public administrator and warden registration is disabled.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#102C54] text-[#FFFDF5] text-xs font-semibold hover:bg-[#0B1F3D] whitespace-nowrap shrink-0"
        >
          <UserPlus className="h-4 w-4" />
          Add User Account
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 bg-[#F5F1E3]/60 border border-[#102C54]/10 rounded-lg p-3.5">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, username, register number, or department..."
          className="flex-1 h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as UserRole | 'all')}
          className="h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs"
        >
          <option value="all">All roles</option>
          {filterRoles.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="border-b border-[#102C54]/12 bg-[#F5F1E3]/65 text-[11px] uppercase tracking-[0.06em] font-semibold text-[#102C54]">
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Username</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Department / Room</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#102C54]/10 text-xs">
            {filtered.map((u) => {
              const editable = canEditTarget(u);
              return (
                <tr key={u.id} className="hover:bg-[#F5F1E3]/40">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-[#0B1F3D]">{u.name}</p>
                    {u.registerNumber && (
                      <p className="font-mono text-[11px] text-[#0B1F3D]/55">{u.registerNumber}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#102C54] whitespace-nowrap">
                    {u.username}
                  </td>
                  <td className="py-3.5 px-4 text-[#0B1F3D]/80 whitespace-nowrap">
                    {ROLE_LABELS[u.role]}
                  </td>
                  <td className="py-3.5 px-4 text-[#0B1F3D]/75">
                    <span>{u.departmentName}</span>
                    {u.role === 'student' && (
                      <span className="block text-[11px] text-[#0B1F3D]/55">
                        {u.hostelType === 'boys'
                          ? `Boys Hostel · ${[u.floor, u.roomNumber ? `Room ${u.roomNumber}` : 'Unassigned'].filter(Boolean).join(', ')}`
                          : u.hostelType === 'girls'
                            ? `Girls Hostel · ${[u.floor, u.roomNumber ? `Room ${u.roomNumber}` : 'Unassigned'].filter(Boolean).join(', ')}`
                            : 'Day Scholar'}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`font-medium ${u.isActive ? 'text-[#166534]' : 'text-[#741B35]'}`}
                    >
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-3">
                    {editable ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          className="inline-flex items-center gap-1 text-[#102C54] hover:text-[#741B35] font-semibold"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(u);
                            setResetPw('');
                            setResetConfirm('');
                            setResetError('');
                          }}
                          className="inline-flex items-center gap-1 text-[#1B3F72] hover:text-[#0B1F3D] font-semibold"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          Reset Password
                        </button>
                        {u.role !== 'director' && u.id !== user?.id && (
                          <button
                            type="button"
                            onClick={() => setToggleTarget(u)}
                            className="inline-flex items-center gap-1 text-[#741B35] hover:text-[#561226] font-semibold"
                          >
                            {u.isActive ? (
                              <>
                                <UserX className="h-3.5 w-3.5" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3.5 w-3.5" />
                                Activate
                              </>
                            )}
                          </button>
                        )}
                      </>
                    ) : (
                      <span className="text-[11px] text-[#0B1F3D]/40">Protected</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3D]/55 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FFFDF5] border border-[#102C54]/20 rounded-lg p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#102C54]/10 pb-3">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#0B1F3D]">
                  {editingUser ? 'Edit User Account' : 'Create User Account'}
                </h3>
                <p className="text-xs text-[#0B1F3D]/60 mt-0.5">
                  Passwords are hashed on the server with a unique random salt before storage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1 text-[#102C54]/60 hover:text-[#0B1F3D]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-md bg-[#741B35]/8 border border-[#741B35]/25 text-xs text-[#561226]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[#102C54] mb-1">Full Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    handleAutoUsername(e.target.value, registerNumber);
                  }}
                  className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5]"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-[#102C54] mb-1">Account Role *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5]"
                >
                  {allowedCreationRoles.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>

              {role === 'student' && (
                <>
                  <div>
                    <label className="block font-semibold text-[#102C54] mb-1">
                      Register Number *
                    </label>
                    <input
                      type="text"
                      value={registerNumber}
                      onChange={(e) => {
                        setRegisterNumber(e.target.value);
                        handleAutoUsername(name, e.target.value);
                      }}
                      placeholder="e.g., 711124104099"
                      className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#102C54] mb-1">
                      Department *
                    </label>
                    <select
                      value={departmentName}
                      onChange={(e) => setDepartmentName(e.target.value)}
                      required
                      className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5]"
                    >
                      <option value="">Select department</option>
                      {departmentChoices.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#102C54] mb-1">Year</label>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5]"
                    >
                      <option value="I Year">I Year</option>
                      <option value="II Year">II Year</option>
                      <option value="III Year">III Year</option>
                      <option value="IV Year">IV Year</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#102C54] mb-1">Section</label>
                    <select
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5]"
                    >
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                    </select>
                  </div>
                  {!isHostelScopedAdmin && (
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-[#102C54] mb-1">
                        Accommodation
                      </label>
                      <select
                        value={hostelType}
                        onChange={(e) => setHostelType(e.target.value as HostelType)}
                        className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5]"
                      >
                        <option value="boys">Boys Hostel</option>
                        <option value="girls">Girls Hostel</option>
                        <option value="day_scholar">Day Scholar</option>
                      </select>
                    </div>
                  )}
                  {(isHostelScopedAdmin || hostelType !== 'day_scholar') && (
                    <>
                      <div>
                        <label className="block font-semibold text-[#102C54] mb-1">
                          Floor Number
                        </label>
                        <select
                          value={floor}
                          onChange={(e) => setFloor(e.target.value)}
                          className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5]"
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
                        <label className="block font-semibold text-[#102C54] mb-1">
                          Room Number
                        </label>
                        <input
                          type="text"
                          value={roomNumber}
                          onChange={(e) => setRoomNumber(e.target.value)}
                          placeholder={isGirlsAdmin || hostelType === 'girls' ? 'e.g., G-101' : 'e.g., B-101'}
                          className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] font-mono placeholder:font-sans"
                        />
                      </div>
                    </>
                  )}
                </>
              )}

              {role !== 'student' && (
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#102C54] mb-1">Division</label>
                  <input
                    type="text"
                    value={departmentName}
                    onChange={(e) => setDepartmentName(e.target.value)}
                    className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5]"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-[#102C54] mb-1">
                  Unique Username *
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] font-mono"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-[#102C54] mb-1">
                  {editingUser ? 'New Password (optional)' : 'Assigned Password *'}
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={editingUser ? 'Leave blank to keep existing' : 'Enter password (min 8 chars)'}
                  className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] font-mono"
                />
              </div>
            </div>
            <p className="text-[11px] text-[#0B1F3D]/55 leading-relaxed">
              Security notice: credentials are verified on the backend using salted bcrypt hashing
              and never stored in browser storage or displayed outside authorized portals.
            </p>

            <div className="pt-4 border-t border-[#102C54]/10 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-md border border-[#102C54]/20 text-xs font-medium text-[#102C54]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-[#102C54] text-[#FFFDF5] text-xs font-semibold hover:bg-[#0B1F3D]"
              >
                {editingUser ? 'Save Changes' : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Password Reset Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3D]/55 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setResetError('');
              if (resetPw.length < 8) {
                setResetError('New password must be at least 8 characters long.');
                return;
              }
              if (resetPw !== resetConfirm) {
                setResetError('Passwords do not match.');
                return;
              }
              const res = await resetPassword(resetTarget.id, resetPw);
              if (!res.ok) {
                setResetError(res.error);
                return;
              }
              setResetTarget(null);
            }}
            className="w-full max-w-md bg-[#FFFDF5] border border-[#102C54]/20 rounded-lg p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#102C54]/10 pb-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#0B1F3D]">
                  Reset Account Password
                </h3>
                <p className="text-xs text-[#0B1F3D]/65 mt-0.5">
                  {resetTarget.name} (<span className="font-mono">{resetTarget.username}</span>)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1 text-[#102C54]/60 hover:text-[#0B1F3D]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {resetError && (
              <div className="p-3 rounded-md bg-[#741B35]/8 border border-[#741B35]/25 text-xs text-[#561226]">
                {resetError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#102C54] mb-1">New Password *</label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={resetPw}
                  onChange={(e) => setResetPw(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5]"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-[#102C54] mb-1">
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={resetConfirm}
                  onChange={(e) => setResetConfirm(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5]"
                  required
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#102C54]/10 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="px-4 py-2 rounded-md border border-[#102C54]/20 text-xs font-medium text-[#102C54]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-[#102C54] text-[#FFFDF5] text-xs font-semibold hover:bg-[#0B1F3D]"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        title={toggleTarget?.isActive ? 'Deactivate Account' : 'Activate Account'}
        description={
          toggleTarget
            ? `${
                toggleTarget.isActive
                  ? 'Deactivating this account will prevent sign-in until reactivated.'
                  : 'Activating this account will restore portal access.'
              } Account: ${toggleTarget.name} (${toggleTarget.username}).`
            : ''
        }
        confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        destructive={Boolean(toggleTarget?.isActive)}
        onCancel={() => setToggleTarget(null)}
        onConfirm={async () => {
          if (toggleTarget) {
            await toggleUserStatus(toggleTarget.id);
            setToggleTarget(null);
          }
        }}
      />
    </div>
  );
}
