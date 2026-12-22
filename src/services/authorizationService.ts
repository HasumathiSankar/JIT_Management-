import { Complaint, Department, User, UserRole } from '../types';

/**
 * Centralized Authorization Policy Service
 *
 * NOTE: In this localStorage demonstration, client-side checks prevent accidental
 * cross-department navigation and illustrate strict RBAC boundaries. For production,
 * identical policies must be enforced server-side and in Firestore Security Rules.
 */

export function getAllowedDepartmentsForUser(user: User | null): Department[] {
  if (!user || !user.isActive) return [];

  switch (user.role) {
    case 'director':
      return ['college_admin', 'boys_hostel', 'girls_hostel'];
    case 'college_admin':
      return ['college_admin'];
    case 'boys_warden':
      return ['boys_hostel'];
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
  if (user.role === 'director') return true;
  if (user.role === 'student') return complaint.studentId === user.id;
  return canAccessDepartment(user, complaint.department);
}

export function canManageComplaint(user: User | null, complaint: Complaint): boolean {
  if (!user || !user.isActive) return false;
  if (user.role === 'student') return false;
  if (user.role === 'director') return true;
  if (user.role === 'college_admin') return complaint.department === 'college_admin';
  if (user.role === 'boys_warden') return complaint.department === 'boys_hostel';
  if (user.role === 'girls_warden') return complaint.department === 'girls_hostel';
  return false;
}

export function canSubmitComplaint(user: User | null): boolean {
  return Boolean(user && user.isActive && user.role === 'student');
}

export function canManageHostel(user: User | null, hostelType: 'boys' | 'girls'): boolean {
  if (!user || !user.isActive) return false;
  if (user.role === 'director') return true;
  if (hostelType === 'boys' && user.role === 'boys_warden') return true;
  if (hostelType === 'girls' && user.role === 'girls_warden') return true;
  return false;
}

export function canManageUsers(user: User | null): boolean {
  if (!user || !user.isActive) return false;
  return user.role === 'director';
}

export function canViewReports(user: User | null): boolean {
  if (!user || !user.isActive) return false;
  return user.role !== 'student';
}

export function getDefaultDashboardPath(role: UserRole): string {
  switch (role) {
    case 'director':
      return '/director';
    case 'college_admin':
      return '/college-admin';
    case 'boys_warden':
      return '/boys-hostel';
    case 'girls_warden':
      return '/girls-hostel';
    case 'student':
      return '/student';
    default:
      return '/login';
  }
}

export function canAccessRoute(user: User | null, allowedRoles: UserRole[]): boolean {
  if (!user || !user.isActive) return false;
  return allowedRoles.includes(user.role);
}
