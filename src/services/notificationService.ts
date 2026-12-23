import { AppNotification, Department, User, UserRole } from '../types';
import { createLocalStorageRepository, STORAGE_KEYS } from './storageService';

const notificationRepo = createLocalStorageRepository<AppNotification>(STORAGE_KEYS.notifications);

export function getNotificationsForUser(user: User | null): AppNotification[] {
  if (!user) return [];
  const all = notificationRepo.getAll();

  return all
    .filter((n) => {
      // Students receive notifications strictly for their own complaints
      if (user.role === 'student') {
        return n.recipientUserId === user.id;
      }
      // Wardens, Hostel Admins & College Admin see their targeted or department notifications
      if (user.role === 'boys_warden' || user.role === 'boys_admin') {
        return n.recipientUserId === user.id || n.department === 'boys_hostel';
      }
      if (user.role === 'girls_warden' || user.role === 'girls_admin') {
        return n.recipientUserId === user.id || n.department === 'girls_hostel';
      }
      if (user.role === 'college_admin') {
        return (
          n.recipientUserId === user.id ||
          n.department === 'college_admin' ||
          n.department === 'boys_hostel' ||
          n.department === 'girls_hostel'
        );
      }
      // Director sees direct notifications or director-role notifications
      return n.recipientUserId === user.id || n.recipientRole === 'director';
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function createNotification(input: {
  recipientUserId: string;
  recipientRole?: UserRole;
  department?: Department;
  complaintId: string;
  title: string;
  message: string;
  type: AppNotification['type'];
}): AppNotification {
  const entry: AppNotification = {
    id: `ntf-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    recipientUserId: input.recipientUserId,
    recipientRole: input.recipientRole,
    department: input.department,
    complaintId: input.complaintId,
    title: input.title,
    message: input.message,
    type: input.type,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  notificationRepo.upsert(entry);
  return entry;
}

export function markNotificationRead(id: string): void {
  const existing = notificationRepo.getById(id);
  if (!existing) return;
  notificationRepo.upsert({ ...existing, isRead: true });
}

export function markAllNotificationsRead(user: User): void {
  const mine = new Set(getNotificationsForUser(user).map((n) => n.id));
  const updated = notificationRepo.getAll().map((n) =>
    mine.has(n.id) ? { ...n, isRead: true } : n
  );
  notificationRepo.saveAll(updated);
}
