import { ComplaintPriority, ComplaintSection, ComplaintStatus, Department, UserRole } from '../types';

export const DEPARTMENT_LABELS: Record<Department, string> = {
  college_admin: 'College Administration',
  boys_hostel: 'Boys Hostel',
  girls_hostel: 'Girls Hostel',
};

export const SECTION_LABELS: Record<ComplaintSection, string> = {
  classroom: 'Classroom',
  hall: 'Hall',
  laboratory: 'Laboratory',
  mess: 'Mess Problems',
  hostel_block: 'Hostel Block Problems',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  director: 'Director',
  college_admin: 'College Administrator',
  boys_admin: 'Boys Hostel Administrator',
  boys_warden: 'Boys Hostel Warden',
  girls_admin: 'Girls Hostel Administrator',
  girls_warden: 'Girls Hostel Warden',
  student: 'Student',
};

export const SECTIONS_BY_DEPARTMENT: Record<Department, ComplaintSection[]> = {
  college_admin: ['classroom', 'hall', 'laboratory'],
  boys_hostel: ['mess', 'hostel_block'],
  girls_hostel: ['mess', 'hostel_block'],
};

export const CATEGORIES_BY_SECTION: Record<ComplaintSection, string[]> = {
  classroom: [
    'Projector problems',
    'Smart board problems',
    'Fan problems',
    'Lighting problems',
    'Electrical problems',
    'Furniture damage',
    'Seating problems',
    'Cleaning',
    'Ventilation',
    'Other',
  ],
  hall: [
    'Sound system',
    'Projector',
    'Lighting',
    'Air conditioning',
    'Seating',
    'Electrical problems',
    'Stage maintenance',
    'Cleanliness',
    'Other',
  ],
  laboratory: [
    'Equipment malfunction',
    'Computer problems',
    'Software installation',
    'Network problems',
    'Electrical problems',
    'Lab furniture',
    'Safety issues',
    'Equipment maintenance',
    'Other',
  ],
  mess: [
    'Food quality',
    'Food quantity',
    'Food hygiene',
    'Drinking water',
    'Dining hall cleanliness',
    'Food serving',
    'Pest problems',
    'Other',
  ],
  hostel_block: [
    'Water supply',
    'Water leakage',
    'Electrical problems',
    'Fan problems',
    'Lighting problems',
    'Bathroom maintenance',
    'Plumbing',
    'Room maintenance',
    'Furniture damage',
    'Cleaning',
    'Door and window problems',
    'Internet and Wi-Fi',
    'Other',
  ],
};

export const ALL_STATUSES: ComplaintStatus[] = [
  'Pending',
  'Acknowledged',
  'In Progress',
  'Resolved',
  'Rejected',
];

export const ALL_PRIORITIES: ComplaintPriority[] = ['Critical', 'High', 'Medium', 'Low'];

export const ACADEMIC_DEPARTMENTS = [
  'Artificial Intelligence & Data Science',
  'Computer Science & Business Systems',
  'Computer Science & Engineering',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'M.E. Computer Science & Engineering (AI & ML)',
  'M.E. VLSI Design & Embedded Systems',
  'M.E. Computer-Aided Design',
  'Science & Humanities',
];

export const COLLEGE_BLOCKS = [
  'Main Academic Block A',
  'Academic Block B',
  'Engineering Block C',
  'Innovation & Labs Wing',
  'Auditorium & Seminar Complex',
];

export const FLOORS = ['Ground Floor', 'First Floor', 'Second Floor', 'Third Floor'];

export const MESS_LOCATIONS = {
  boys_hostel: ['Boys Dining Hall — Ground Floor', 'Boys Mess Annex', 'Boys Tiffin Counter'],
  girls_hostel: ['Girls Dining Hall — Ground Floor', 'Girls Mess Wing', 'Girls Refreshment Area'],
};
