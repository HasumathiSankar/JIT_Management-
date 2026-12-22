import {
  Complaint,
  ComplaintPriority,
  ComplaintSection,
  ComplaintStatus,
  Department,
  User,
} from '../types';
import { createLocalStorageRepository, STORAGE_KEYS, safeReadJson, safeWriteJson } from './storageService';
import { analyzeComplaintPriority } from './priorityService';
import { canAccessDepartment, canManageComplaint, canViewComplaint } from './authorizationService';
import { createNotification } from './notificationService';
import { SECTION_LABELS } from '../constants/categories';

const complaintRepo = createLocalStorageRepository<Complaint>(STORAGE_KEYS.complaints);

function generateUniqueComplaintId(): string {
  let counter = safeReadJson<number>(STORAGE_KEYS.complaintCounter, 1017);
  const existingIds = new Set(complaintRepo.getAll().map((c) => c.id));
  let candidate = `JIT-2026-${counter}`;
  while (existingIds.has(candidate)) {
    counter += 1;
    candidate = `JIT-2026-${counter}`;
  }
  safeWriteJson(STORAGE_KEYS.complaintCounter, counter + 1);
  return candidate;
}

function getDefaultAssigneeName(department: Department, availableUsers: User[] = []): string {
  const roleMap: Record<Department, User['role']> = {
    college_admin: 'college_admin',
    boys_hostel: 'boys_warden',
    girls_hostel: 'girls_warden',
  };
  const assignee = availableUsers.find((u) => u.role === roleMap[department] && u.isActive);
  return assignee?.name ?? 'Assigned Authority';
}

export function getComplaintsForUser(user: User | null): Complaint[] {
  if (!user) return [];
  return complaintRepo
    .getAll()
    .filter((c) => canViewComplaint(user, c))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export interface CreateComplaintInput {
  title: string;
  department: Department;
  section: ComplaintSection;
  category: string;
  description: string;
  location: string;
  block?: string;
  floor?: string;
  roomNumber?: string;
  imageDataUrl?: string;
  imageName?: string;
}

export function createComplaint(
  user: User,
  input: CreateComplaintInput,
  availableUsers: User[] = []
): { ok: true; complaint: Complaint } | { ok: false; error: string } {
  if (!canAccessDepartment(user, input.department)) {
    return {
      ok: false,
      error: 'You are not authorized to submit complaints to the selected department.',
    };
  }
  if (!input.title.trim()) return { ok: false, error: 'Complaint title is required.' };
  if (!input.category.trim()) return { ok: false, error: 'Please select a complaint category.' };
  if (!input.description.trim() || input.description.trim().length < 10) {
    return { ok: false, error: 'Please provide a clear description (at least 10 characters).' };
  }
  if (!input.location.trim()) return { ok: false, error: 'Location is required.' };

  const now = new Date().toISOString();
  const id = generateUniqueComplaintId();
  const analysis = analyzeComplaintPriority(input.title, input.category, input.description);
  const assignedTo = getDefaultAssigneeName(input.department, availableUsers);

  const complaint: Complaint = {
    id,
    title: input.title.trim(),
    description: input.description.trim(),
    department: input.department,
    section: input.section,
    category: input.category,
    location: input.location.trim(),
    block: input.block?.trim() || undefined,
    floor: input.floor?.trim() || undefined,
    roomNumber: input.roomNumber?.trim() || undefined,
    imageDataUrl: input.imageDataUrl,
    imageName: input.imageName,
    studentId: user.id,
    studentName: user.name,
    studentRegisterNumber: user.registerNumber,
    studentDepartment: user.departmentName,
    priority: analysis.priority,
    recommendedPriority: analysis.priority,
    priorityReason: analysis.reason,
    priorityMatchedKeywords: analysis.matchedKeywords,
    status: 'Pending',
    assignedTo,
    createdAt: now,
    updatedAt: now,
    remarks: [],
    statusHistory: [
      {
        id: `sh-${Date.now()}`,
        status: 'Pending',
        changedBy: user.name,
        changedByRole: user.role,
        note: 'Complaint submitted via JIT Management portal.',
        timestamp: now,
      },
    ],
    priorityHistory: [],
  };

  try {
    complaintRepo.upsert(complaint);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to save complaint.',
    };
  }

  // Notify student (confirmation)
  createNotification({
    recipientUserId: user.id,
    complaintId: id,
    title: 'Complaint Submitted',
    message: `Your complaint ${id} ("${complaint.title}") has been registered under ${SECTION_LABELS[complaint.section]} with ${complaint.priority} priority.`,
    type: 'submitted',
  });

  // Notify department authority
  createNotification({
    recipientUserId: 'department-broadcast',
    department: input.department,
    complaintId: id,
    title: `New ${analysis.priority} Complaint`,
    message: `${user.name} submitted ${id} under ${SECTION_LABELS[complaint.section]}: "${complaint.title}".`,
    type: 'submitted',
  });

  // Notify director on Critical complaints
  if (analysis.priority === 'Critical') {
    createNotification({
      recipientUserId: 'director-broadcast',
      recipientRole: 'director',
      complaintId: id,
      title: 'Critical Priority Complaint Filed',
      message: `${id} ("${complaint.title}") was automatically flagged as Critical priority.`,
      type: 'priority_change',
    });
  }

  return { ok: true, complaint };
}

export function updateComplaintStatus(
  actor: User,
  complaintId: string,
  newStatus: ComplaintStatus,
  note: string,
  rejectionReason?: string
): { ok: true; complaint: Complaint } | { ok: false; error: string } {
  const existing = complaintRepo.getById(complaintId);
  if (!existing) return { ok: false, error: 'Complaint record not found.' };
  if (!canManageComplaint(actor, existing)) {
    return { ok: false, error: 'You do not have permission to update this complaint.' };
  }

  if (newStatus === 'Rejected' && !rejectionReason?.trim()) {
    return { ok: false, error: 'A clear reason is mandatory when rejecting a complaint.' };
  }

  const now = new Date().toISOString();
  const historyNote =
    newStatus === 'Rejected'
      ? `Rejected: ${rejectionReason!.trim()}`
      : note.trim() || `Status updated to ${newStatus}.`;

  const updated: Complaint = {
    ...existing,
    status: newStatus,
    assignedTo: existing.assignedTo || actor.name,
    rejectionReason: newStatus === 'Rejected' ? rejectionReason!.trim() : existing.rejectionReason,
    updatedAt: now,
    statusHistory: [
      ...existing.statusHistory,
      {
        id: `sh-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        status: newStatus,
        changedBy: actor.name,
        changedByRole: actor.role,
        note: historyNote,
        timestamp: now,
      },
    ],
  };

  complaintRepo.upsert(updated);

  const notifTypeMap: Record<ComplaintStatus, 'acknowledged' | 'status_change' | 'resolved' | 'rejected'> = {
    Pending: 'status_change',
    Acknowledged: 'acknowledged',
    'In Progress': 'status_change',
    Resolved: 'resolved',
    Rejected: 'rejected',
  };

  const titleMap: Record<ComplaintStatus, string> = {
    Pending: 'Status Updated to Pending',
    Acknowledged: 'Complaint Acknowledged',
    'In Progress': 'Complaint In Progress',
    Resolved: 'Complaint Resolved',
    Rejected: 'Complaint Rejected',
  };

  createNotification({
    recipientUserId: existing.studentId,
    complaintId: existing.id,
    title: titleMap[newStatus],
    message:
      newStatus === 'Rejected'
        ? `${actor.name} rejected ${existing.id}. Reason: ${rejectionReason!.trim()}`
        : `${actor.name} updated ${existing.id} ("${existing.title}") to ${newStatus}.${note.trim() ? ` Note: ${note.trim()}` : ''}`,
    type: notifTypeMap[newStatus],
  });

  return { ok: true, complaint: updated };
}

export function addComplaintRemark(
  actor: User,
  complaintId: string,
  text: string
): { ok: true; complaint: Complaint } | { ok: false; error: string } {
  const existing = complaintRepo.getById(complaintId);
  if (!existing) return { ok: false, error: 'Complaint record not found.' };
  if (!canManageComplaint(actor, existing)) {
    return { ok: false, error: 'You do not have permission to add remarks to this complaint.' };
  }
  if (!text.trim()) return { ok: false, error: 'Remark text cannot be empty.' };

  const now = new Date().toISOString();
  const updated: Complaint = {
    ...existing,
    updatedAt: now,
    remarks: [
      ...existing.remarks,
      {
        id: `rmk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        authorName: actor.name,
        authorRole: actor.role,
        text: text.trim(),
        timestamp: now,
      },
    ],
  };

  complaintRepo.upsert(updated);

  createNotification({
    recipientUserId: existing.studentId,
    complaintId: existing.id,
    title: 'New Remark Added',
    message: `${actor.name} added a remark on ${existing.id}: "${text.trim()}"`,
    type: 'remark',
  });

  return { ok: true, complaint: updated };
}

export function overrideComplaintPriority(
  actor: User,
  complaintId: string,
  newPriority: ComplaintPriority,
  reason: string
): { ok: true; complaint: Complaint } | { ok: false; error: string } {
  const existing = complaintRepo.getById(complaintId);
  if (!existing) return { ok: false, error: 'Complaint record not found.' };
  if (!canManageComplaint(actor, existing)) {
    return { ok: false, error: 'You do not have permission to change complaint priority.' };
  }
  if (newPriority === existing.priority) {
    return { ok: false, error: 'Select a different priority level to update.' };
  }
  if (!reason.trim()) {
    return { ok: false, error: 'A reason is required when manually overriding priority.' };
  }

  const now = new Date().toISOString();
  const updated: Complaint = {
    ...existing,
    priority: newPriority,
    updatedAt: now,
    priorityHistory: [
      ...existing.priorityHistory,
      {
        id: `ph-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        previousPriority: existing.priority,
        newPriority,
        reason: reason.trim(),
        changedBy: actor.name,
        changedByRole: actor.role,
        timestamp: now,
      },
    ],
  };

  complaintRepo.upsert(updated);

  createNotification({
    recipientUserId: existing.studentId,
    complaintId: existing.id,
    title: 'Complaint Priority Updated',
    message: `${actor.name} changed ${existing.id} priority from ${existing.priority} to ${newPriority}. Reason: ${reason.trim()}`,
    type: 'priority_change',
  });

  return { ok: true, complaint: updated };
}
