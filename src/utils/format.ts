import { Complaint } from '../types';
import { DEPARTMENT_LABELS, SECTION_LABELS } from '../constants/categories';

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(iso: string): string {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  if (Number.isNaN(diffMs)) return '—';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

export function generateUsernameFromStudent(name: string, registerNumber: string): string {
  const cleanName = name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .split(/\s+/)[0] || 'student';
  const cleanReg = registerNumber.toLowerCase().replace(/[^a-z0-9]/g, '').slice(-4) || '0001';
  return `${cleanName}.${cleanReg}`;
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportComplaintsToCsv(complaints: Complaint[], filename = 'jit-complaints-report.csv'): void {
  const headers = [
    'Complaint ID',
    'Title',
    'Department',
    'Section',
    'Category',
    'Priority',
    'Recommended Priority',
    'Status',
    'Student Name',
    'Register Number',
    'Academic Department',
    'Location',
    'Block',
    'Floor',
    'Room Number',
    'Assigned To',
    'Created Date',
    'Last Updated',
    'Description',
    'Rejection Reason',
  ];

  const rows = complaints.map((c) => [
    c.id,
    c.title,
    DEPARTMENT_LABELS[c.department],
    SECTION_LABELS[c.section],
    c.category,
    c.priority,
    c.recommendedPriority,
    c.status,
    c.studentName,
    c.studentRegisterNumber ?? '',
    c.studentDepartment ?? '',
    c.location,
    c.block ?? '',
    c.floor ?? '',
    c.roomNumber ?? '',
    c.assignedTo ?? '',
    formatDateTime(c.createdAt),
    formatDateTime(c.updatedAt),
    c.description,
    c.rejectionReason ?? '',
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export function validateAndReadImage(
  file: File
): Promise<{ ok: true; dataUrl: string; name: string } | { ok: false; error: string }> {
  return new Promise((resolve) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      resolve({
        ok: false,
        error: 'Unsupported image format. Please upload a JPG, PNG, or WebP file.',
      });
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      resolve({
        ok: false,
        error: 'Image size exceeds 2 MB. Please choose a smaller photograph.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve({ ok: true, dataUrl: reader.result, name: file.name });
      } else {
        resolve({ ok: false, error: 'Unable to read image file.' });
      }
    };
    reader.onerror = () => resolve({ ok: false, error: 'Failed to read the selected image.' });
    reader.readAsDataURL(file);
  });
}

export function getMonthKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
}

export function getDaysOpen(createdAt: string, updatedAt: string, status: string): number {
  const start = new Date(createdAt).getTime();
  const end = status === 'Resolved' || status === 'Rejected' ? new Date(updatedAt).getTime() : Date.now();
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, Math.round((end - start) / (1000 * 60 * 60 * 24)));
}
