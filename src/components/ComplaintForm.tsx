import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { CheckCircle2, ImagePlus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CATEGORIES_BY_SECTION,
  COLLEGE_BLOCKS,
  DEPARTMENT_LABELS,
  FLOORS,
  MESS_LOCATIONS,
  SECTIONS_BY_DEPARTMENT,
  SECTION_LABELS,
} from '../constants/categories';
import { Complaint, ComplaintSection, Department } from '../types';
import { getAllowedDepartmentsForUser } from '../services/authorizationService';
import { analyzeComplaintPriority } from '../services/priorityService';
import { validateAndReadImage } from '../utils/format';
import { PriorityText } from './StatusText';

interface ComplaintFormProps {
  onSuccess?: (complaint: Complaint) => void;
  initialDepartment?: Department;
  initialSection?: ComplaintSection;
}

export function ComplaintForm({
  onSuccess,
  initialDepartment,
  initialSection,
}: ComplaintFormProps) {
  const { user, hostels, submitComplaint } = useApp();
  const allowedDepartments = useMemo(() => getAllowedDepartmentsForUser(user), [user]);

  const resolvedInitialDept: Department =
    initialDepartment && allowedDepartments.includes(initialDepartment)
      ? initialDepartment
      : (allowedDepartments[0] ?? 'college_admin');

  const initialSections = SECTIONS_BY_DEPARTMENT[resolvedInitialDept];
  const resolvedInitialSection: ComplaintSection =
    initialSection && initialSections.includes(initialSection)
      ? initialSection
      : initialSections[0];

  const [department, setDepartment] = useState<Department>(resolvedInitialDept);
  const availableSections = SECTIONS_BY_DEPARTMENT[department];
  const [section, setSection] = useState<ComplaintSection>(resolvedInitialSection);
  const [category, setCategory] = useState<string>(
    CATEGORIES_BY_SECTION[resolvedInitialSection][0]
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(() =>
    resolvedInitialSection === 'mess' &&
    (resolvedInitialDept === 'boys_hostel' || resolvedInitialDept === 'girls_hostel')
      ? MESS_LOCATIONS[resolvedInitialDept][0]
      : ''
  );
  const [block, setBlock] = useState(() =>
    resolvedInitialDept === 'college_admin' ? COLLEGE_BLOCKS[0] : ''
  );
  const [floor, setFloor] = useState(user?.floor || FLOORS[0]);
  const [roomNumber, setRoomNumber] = useState(user?.roomNumber ?? '');
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>();
  const [imageName, setImageName] = useState<string | undefined>();
  const [imageError, setImageError] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedComplaint, setSubmittedComplaint] = useState<Complaint | null>(null);

  const isHostelRoomSection =
    section === 'hostel_block' &&
    (department === 'boys_hostel' || department === 'girls_hostel');

  const hostelRoomSuggestions = useMemo(() => {
    if (department !== 'boys_hostel' && department !== 'girls_hostel') return [];
    const targetType = department === 'boys_hostel' ? 'boys' : 'girls';
    const hostel = hostels.find((h) => h.type === targetType);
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
  }, [department, hostels]);

  const handleDepartmentChange = (nextDept: Department) => {
    setDepartment(nextDept);
    const nextSections = SECTIONS_BY_DEPARTMENT[nextDept];
    setSection(nextSections[0]);
    setCategory(CATEGORIES_BY_SECTION[nextSections[0]][0]);
    if (nextDept === 'college_admin') {
      setBlock(COLLEGE_BLOCKS[0]);
      setRoomNumber('');
      setLocation('');
    } else if (nextSections[0] === 'mess') {
      setLocation(MESS_LOCATIONS[nextDept][0]);
      setBlock('');
      setRoomNumber('');
    } else {
      setBlock('');
      setFloor(user?.floor || FLOORS[0]);
      setRoomNumber(user?.roomNumber ?? '');
      setLocation('');
    }
  };

  const handleSectionChange = (nextSection: ComplaintSection) => {
    setSection(nextSection);
    setCategory(CATEGORIES_BY_SECTION[nextSection][0]);
    if (nextSection === 'mess' && (department === 'boys_hostel' || department === 'girls_hostel')) {
      setLocation(MESS_LOCATIONS[department][0]);
    } else if (nextSection === 'hostel_block') {
      setBlock('');
      setFloor(user?.floor || FLOORS[0]);
      setRoomNumber(user?.roomNumber ?? '');
      setLocation('');
    } else if (location.includes('Dining Hall') || location.includes('Mess')) {
      setLocation('');
    }
  };

  const blockOptions = useMemo(() => {
    if (department === 'college_admin') return COLLEGE_BLOCKS;
    return [];
  }, [department]);

  const priorityPreview = useMemo(() => {
    if (!title.trim() && !description.trim()) return null;
    return analyzeComplaintPriority(title, category, description);
  }, [title, category, description]);

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    setImageError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await validateAndReadImage(file);
    if (!result.ok) {
      setImageError(result.error);
      e.target.value = '';
      return;
    }
    setImageDataUrl(result.dataUrl);
    setImageName(result.name);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const resolvedLocation =
      section === 'mess' && (department === 'boys_hostel' || department === 'girls_hostel')
        ? location.trim() || MESS_LOCATIONS[department][0]
        : isHostelRoomSection
          ? location.trim() ||
            [floor, roomNumber.trim() ? `Room ${roomNumber.trim()}` : '']
              .filter(Boolean)
              .join(', ')
          : location.trim() ||
            [block, floor, roomNumber.trim() ? `Room ${roomNumber.trim()}` : '']
              .filter(Boolean)
              .join(', ');

    if (!title.trim()) {
      setFormError('Please enter a brief complaint title.');
      return;
    }
    if (!category) {
      setFormError('Please select a complaint category.');
      return;
    }
    if (description.trim().length < 10) {
      setFormError('Please provide a clear description of at least 10 characters.');
      return;
    }
    if (isHostelRoomSection && (!floor.trim() || !roomNumber.trim())) {
      setFormError('Please select your floor number and enter your room number.');
      return;
    }
    if (!resolvedLocation) {
      setFormError('Please specify the location, block, or dining area.');
      return;
    }

    const res = submitComplaint({
      title,
      department,
      section,
      category,
      description,
      location: resolvedLocation,
      block: isHostelRoomSection || section === 'mess' ? undefined : block,
      floor: section === 'mess' ? undefined : floor,
      roomNumber: section === 'mess' ? undefined : roomNumber.trim(),
      imageDataUrl,
      imageName,
    });

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    setSubmittedComplaint(res.complaint);
    setTitle('');
    setDescription('');
    setLocation('');
    setImageDataUrl(undefined);
    setImageName(undefined);
    onSuccess?.(res.complaint);
  };

  if (submittedComplaint) {
    return (
      <div className="bg-[#FFFDF5] border border-[#166534]/25 rounded-lg p-8 max-w-2xl">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3D]">
              Complaint Submitted Successfully
            </h2>
            <p className="mt-2 text-sm text-[#0B1F3D]/75">
              Your complaint has been recorded under{' '}
              <strong>{DEPARTMENT_LABELS[submittedComplaint.department]}</strong> and routed to the
              assigned authority.
            </p>

            <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-[#102C54]/10 text-xs">
              <div>
                <dt className="text-[#0B1F3D]/55">Complaint ID</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-[#102C54]">
                  {submittedComplaint.id}
                </dd>
              </div>
              <div>
                <dt className="text-[#0B1F3D]/55">Recommended Priority</dt>
                <dd className="mt-1">
                  <PriorityText priority={submittedComplaint.priority} />
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#0B1F3D]/55">Priority Rationale</dt>
                <dd className="mt-1 text-[#0B1F3D]/80 leading-relaxed">
                  {submittedComplaint.priorityReason}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setSubmittedComplaint(null)}
                className="px-5 py-2.5 rounded-md bg-[#102C54] text-[#FFFDF5] text-xs font-semibold hover:bg-[#0B1F3D] transition-colors"
              >
                Submit Another Complaint
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg p-6 sm:p-8 max-w-3xl space-y-6"
    >
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#0B1F3D]">
          Register a New Complaint
        </h2>
        <p className="mt-1 text-sm text-[#0B1F3D]/68">
          Only departments permitted for your accommodation status are shown below.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="p-3.5 rounded-md bg-[#741B35]/8 border border-[#741B35]/25 text-xs text-[#561226]"
        >
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="cf-dept" className="block text-xs font-semibold text-[#102C54] mb-1.5">
            Department *
          </label>
          <select
            id="cf-dept"
            value={department}
            onChange={(e) => handleDepartmentChange(e.target.value as Department)}
            className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D]"
          >
            {allowedDepartments.map((d) => (
              <option key={d} value={d}>
                {DEPARTMENT_LABELS[d]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="cf-section" className="block text-xs font-semibold text-[#102C54] mb-1.5">
            Section *
          </label>
          <select
            id="cf-section"
            value={section}
            onChange={(e) => handleSectionChange(e.target.value as ComplaintSection)}
            className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D]"
          >
            {availableSections.map((s) => (
              <option key={s} value={s}>
                {SECTION_LABELS[s]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="cf-category" className="block text-xs font-semibold text-[#102C54] mb-1.5">
            Category *
          </label>
          <select
            id="cf-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D]"
          >
            {CATEGORIES_BY_SECTION[section].map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="cf-title" className="block text-xs font-semibold text-[#102C54] mb-1.5">
          Complaint Title *
        </label>
        <input
          id="cf-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={140}
          placeholder="Concise summary of the issue"
          className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D] placeholder:text-[#0B1F3D]/40"
        />
      </div>

      <div>
        <label htmlFor="cf-desc" className="block text-xs font-semibold text-[#102C54] mb-1.5">
          Detailed Description *
        </label>
        <textarea
          id="cf-desc"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what happened, when you noticed it, and any safety or operational impact."
          className="w-full p-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D] placeholder:text-[#0B1F3D]/40 resize-y"
        />
      </div>

      {/* Location Fields */}
      {section === 'mess' && (department === 'boys_hostel' || department === 'girls_hostel') ? (
        <div>
          <label htmlFor="cf-location" className="block text-xs font-semibold text-[#102C54] mb-1.5">
            Mess or Dining Location *
          </label>
          <select
            id="cf-location"
            value={location || MESS_LOCATIONS[department][0]}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D]"
          >
            {MESS_LOCATIONS[department].map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      ) : isHostelRoomSection ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cf-floor" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Floor Number *
              </label>
              <select
                id="cf-floor"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                required
                className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D]"
              >
                {FLOORS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cf-room" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Room Number *
              </label>
              <input
                id="cf-room"
                type="text"
                list="cf-hostel-rooms"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder={department === 'girls_hostel' ? 'e.g., G-101' : 'e.g., B-101'}
                required
                className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D] font-mono placeholder:font-sans placeholder:text-[#0B1F3D]/40"
              />
              {hostelRoomSuggestions.length > 0 && (
                <datalist id="cf-hostel-rooms">
                  {hostelRoomSuggestions.map((rn) => (
                    <option key={rn} value={rn} />
                  ))}
                </datalist>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="cf-location-text" className="block text-xs font-semibold text-[#102C54] mb-1.5">
              Specific Location Note (Optional)
            </label>
            <input
              id="cf-location-text"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Near washroom entrance or window side"
              className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D] placeholder:text-[#0B1F3D]/40"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="cf-block" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Block
              </label>
              <select
                id="cf-block"
                value={block}
                onChange={(e) => setBlock(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D]"
              >
                <option value="">Select block</option>
                {blockOptions.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cf-floor" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Floor
              </label>
              <select
                id="cf-floor"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D]"
              >
                {FLOORS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cf-room" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Room Number
              </label>
              <input
                id="cf-room"
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g., A-204"
                className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D] placeholder:text-[#0B1F3D]/40"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cf-location-text" className="block text-xs font-semibold text-[#102C54] mb-1.5">
              Specific Location Note *
            </label>
            <input
              id="cf-location-text"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Main Academic Block A, near Room 204 entrance"
              className="w-full h-10 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D] placeholder:text-[#0B1F3D]/40"
            />
          </div>
        </div>
      )}

      {/* Optional Photo Upload */}
      <div>
        <label className="block text-xs font-semibold text-[#102C54] mb-1.5">
          Supporting Photograph (Optional)
        </label>
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[#102C54]/20 bg-[#F5F1E3]/60 text-xs font-medium text-[#102C54] hover:bg-[#F5F1E3] cursor-pointer transition-colors">
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span>{imageName ? 'Replace photo' : 'Upload JPG, PNG, or WebP'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              className="sr-only"
            />
          </label>
          <span className="text-xs text-[#0B1F3D]/55">Maximum 2 MB.</span>
        </div>
        {imageError && <p className="mt-2 text-xs text-[#741B35]">{imageError}</p>}
        {imageDataUrl && (
          <div className="mt-3 flex items-start gap-3">
            <img
              src={imageDataUrl}
              alt="Selected complaint evidence preview"
              className="h-24 w-32 object-cover rounded-md border border-[#102C54]/15"
            />
            <div className="text-xs text-[#0B1F3D]/75 space-y-2">
              <p className="font-mono break-all">{imageName}</p>
              <button
                type="button"
                onClick={() => {
                  setImageDataUrl(undefined);
                  setImageName(undefined);
                }}
                className="inline-flex items-center gap-1 text-[#741B35] hover:text-[#561226] font-medium"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove photo
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live Rule-Based Priority Preview */}
      {priorityPreview && (
        <div className="pt-4 border-t border-[#102C54]/10 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs bg-[#F5F1E3]/55 p-4 rounded-md">
          <div>
            <p className="font-semibold text-[#102C54]">Automated Priority Estimate</p>
            <p className="mt-1 text-[#0B1F3D]/75 leading-relaxed">{priorityPreview.reason}</p>
          </div>
          <div className="shrink-0">
            <PriorityText priority={priorityPreview.priority} />
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="submit"
          className="px-6 py-2.5 rounded-md bg-[#741B35] text-[#FFFDF5] text-sm font-semibold hover:bg-[#561226] transition-colors"
        >
          Submit Complaint
        </button>
      </div>
    </form>
  );
}
