import { Complaint, Department, PortalType, User, UserRole } from '../types';

/**
 * Centralized Authorization Policy Service
 * Mirrors server-side RBAC checks enforced in server.ts and server/userStore.ts.
 */

export function getAllowedDepartmentsForUser(user: User | null): Department[] {
  if (!user || !user.isActive) return [];

  switch (user.role) {
    case 'director':
    case 'college_admin':
      return ['college_admin', 'boys_hostel', 'girls_hostel'];
    case 'boys_admin':
    case 'boys_warden':
      return ['boys_hostel'];
    case 'girls_admin':
    case 'girls_warden':
      return ['girls_hostel'];
    case 'student': {
      const depts: Department[] = ['college_admin'];
      if (user.hostelType === 'boys') depts.push('boys_hostel');
      if (user.hostelType === 'girls') depts.push('girls_hostel');
      return depts;
    }
    default:
      return [];
  }
}

export function canAccessDepartment(user: User | null, department: Department): boolean {
  return getAllowedDepartmentsForUser(user).includes(department);
}

export function canViewComplaint(user: User | null, complaint: Complaint): boolean {
  if (!user || !user.isActive) return false;
  if (user.role === 'director' || user.role === 'college_admin') return true;
  if (user.role === 'student') return complaint.studentId === user.id;
  return canAccessDepartment(user, complaint.department);
}

export function canManageComplaint(user: User | null, complaint: Complaint): boolean {
  if (!user || !user.isActive) return false;
  if (user.role === 'student') return false;
  if (user.role === 'director' || user.role === 'college_admin') return true;
  if (user.role === 'boys_admin' || user.role === 'boys_warden') {
    return complaint.department === 'boys_hostel';
  }
  if (user.role === 'girls_admin' || user.role === 'girls_warden') {
    return complaint.department === 'girls_hostel';
  }
  return false;
}

export function canSubmitComplaint(user: User | null): boolean {
  return Boolean(user && user.isActive && user.role === 'student');
}

export function canManageHostel(user: User | null, hostelType: 'boys' | 'girls'): boolean {
  if (!user || !user.isActive) return false;
  if (user.role === 'director' || user.role === 'college_admin') return true;
  if (hostelType === 'boys' && (user.role === 'boys_admin' || user.role === 'boys_warden')) {
    return true;
  }
  if (hostelType === 'girls' && (user.role === 'girls_admin' || user.role === 'girls_warden')) {
    return true;
  }
  return false;
}

export function canManageUsers(user: User | null): boolean {
  if (!user || !user.isActive) return false;
  return (
    user.role === 'director' ||
    user.role === 'college_admin' ||
    user.role === 'boys_admin' ||
    user.role === 'girls_admin'
  );
}

export function canViewReports(user: User | null): boolean {
  if (!user || !user.isActive) return false;
  return user.role !== 'student';
}

export function getPortalForUser(user: User | null): PortalType | null {
  if (!user) return null;
  if (user.role === 'director' || user.role === 'college_admin') return 'admin';
  if (user.role === 'boys_admin' || user.role === 'boys_warden') return 'boys';
  if (user.role === 'girls_admin' || user.role === 'girls_warden') return 'girls';
  if (user.role === 'student') {
    if (user.hostelType === 'boys') return 'boys';
    if (user.hostelType === 'girls') return 'girls';
    return 'admin';
  }
  return null;
}

export function canAccessPortal(user: User | null, portal: PortalType): boolean {
  if (!user || !user.isActive) return false;
  if (portal === 'admin') return user.role === 'director' || user.role === 'college_admin';
  if (portal === 'boys') {
    return (
      user.role === 'boys_admin' ||
      user.role === 'boys_warden' ||
      (user.role === 'student' && user.hostelType === 'boys')
    );
  }
  if (portal === 'girls') {
    return (
      user.role === 'girls_admin' ||
      user.role === 'girls_warden' ||
      (user.role === 'student' && user.hostelType === 'girls')
    );
  }
  return false;
}

export function getPostLoginPath(user: User): string {
  switch (user.role) {
    case 'director':
      return '/director';
    case 'college_admin':
      return '/college-admin';
    case 'boys_admin':
    case 'boys_warden':
      return '/boys-hostel/select';
    case 'girls_admin':
    case 'girls_warden':
      return '/girls-hostel/select';
    case 'student':
      if (user.hostelType === 'boys') return '/boys-hostel/select';
      if (user.hostelType === 'girls') return '/girls-hostel/select';
      return '/student';
    default:
      return '/admin/login';
  }
}

export function getDefaultDashboardPath(role: UserRole, hostelType?: User['hostelType']): string {
  switch (role) {
    case 'director':
      return '/director';
    case 'college_admin':
      return '/college-admin';
    case 'boys_admin':
    case 'boys_warden':
      return '/boys-hostel';
    case 'girls_admin':
    case 'girls_warden':
      return '/girls-hostel';
    case 'student':
      if (hostelType === 'boys') return '/student';
      if (hostelType === 'girls') return '/student';
      return '/student';
    default:
      return '/admin/login';
  }
}

export function canAccessRoute(user: User | null, allowedRoles: UserRole[]): boolean {
  if (!user || !user.isActive) return false;
  return allowedRoles.includes(user.role);
}
