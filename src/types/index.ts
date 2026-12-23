export type UserRole =
  | 'director'
  | 'college_admin'
  | 'boys_admin'
  | 'boys_warden'
  | 'girls_admin'
  | 'girls_warden'
  | 'student';

export type PortalType = 'admin' | 'boys' | 'girls';

export type HostelModuleType = 'mess' | 'rooms';

export type Department = 'college_admin' | 'boys_hostel' | 'girls_hostel';

export type ComplaintSection =
  | 'classroom'
  | 'hall'
  | 'laboratory'
  | 'mess'
  | 'hostel_block';

export type ComplaintPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type ComplaintStatus =
  | 'Pending'
  | 'Acknowledged'
  | 'In Progress'
  | 'Resolved'
  | 'Rejected';

export type HostelType = 'boys' | 'girls' | 'day_scholar';

export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  isActive: boolean;
  departmentName: string; // Academic department or administrative division
  registerNumber?: string;
  year?: string;
  section?: string;
  hostelType?: HostelType;
  hostelBlock?: string;
  floor?: string;
  roomNumber?: string;
  createdAt: string;
}

export interface ComplaintHistoryEntry {
  id: string;
  status: ComplaintStatus;
  changedBy: string;
  changedByRole: UserRole;
  note: string;
  timestamp: string;
}

export interface PriorityHistoryEntry {
  id: string;
  previousPriority: ComplaintPriority;
  newPriority: ComplaintPriority;
  reason: string;
  changedBy: string;
  changedByRole: UserRole;
  timestamp: string;
}

export interface ComplaintRemark {
  id: string;
  authorName: string;
  authorRole: UserRole;
  text: string;
  timestamp: string;
}

export interface Complaint {
  id: string; // e.g., JIT-2026-1001
  title: string;
  description: string;
  department: Department;
  section: ComplaintSection;
  category: string;
  location: string;
  block?: string;
  floor?: string;
  roomNumber?: string;
  imageDataUrl?: string;
  imageName?: string;
  studentId: string;
  studentName: string;
  studentRegisterNumber?: string;
  studentDepartment?: string;
  priority: ComplaintPriority;
  recommendedPriority: ComplaintPriority;
  priorityReason: string;
  priorityMatchedKeywords: string[];
  status: ComplaintStatus;
  rejectionReason?: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  remarks: ComplaintRemark[];
  statusHistory: ComplaintHistoryEntry[];
  priorityHistory: PriorityHistoryEntry[];
}

export interface AppNotification {
  id: string;
  recipientUserId: string;
  recipientRole?: UserRole;
  department?: Department;
  complaintId: string;
  title: string;
  message: string;
  type: 'submitted' | 'acknowledged' | 'status_change' | 'remark' | 'resolved' | 'rejected' | 'priority_change';
  isRead: boolean;
  createdAt: string;
}

export interface HostelRoom {
  id: string;
  roomNumber: string;
  floor: string;
  capacity: number;
  occupiedStudentIds: string[];
}

export interface HostelBlock {
  id: string;
  name: string;
  floors: string[];
  rooms: HostelRoom[];
}

export interface Hostel {
  id: string;
  name: string;
  type: 'boys' | 'girls';
  wardenUsername: string;
  blocks: HostelBlock[];
}

export interface PriorityAnalysisResult {
  priority: ComplaintPriority;
  reason: string;
  matchedKeywords: string[];
}

export interface StorageRepository<T> {
  getAll(): T[];
  getById(id: string): T | undefined;
  saveAll(items: T[]): void;
  upsert(item: T): T;
  remove(id: string): void;
}
