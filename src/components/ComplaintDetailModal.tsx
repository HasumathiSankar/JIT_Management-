import { FormEvent, useState } from 'react';
import { Check, MessageSquarePlus, ShieldAlert, X } from 'lucide-react';
import { Complaint, ComplaintPriority, ComplaintStatus } from '../types';
import {
  ALL_PRIORITIES,
  ALL_STATUSES,
  DEPARTMENT_LABELS,
  ROLE_LABELS,
  SECTION_LABELS,
} from '../constants/categories';
import { useApp } from '../context/AppContext';
import { canManageComplaint } from '../services/authorizationService';
import { formatDateTime } from '../utils/format';
import { PriorityText, StatusText } from './StatusText';

interface ComplaintDetailModalProps {
  complaint: Complaint | null;
  onClose: () => void;
}

export function ComplaintDetailModal({ complaint, onClose }: ComplaintDetailModalProps) {
  const { user, changeComplaintStatus, addRemark, changePriority } = useApp();

  const [nextStatus, setNextStatus] = useState<ComplaintStatus>(complaint?.status ?? 'Acknowledged');
  const [statusNote, setStatusNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [remarkText, setRemarkText] = useState('');
  const [overridePriority, setOverridePriority] = useState<ComplaintPriority>(
    complaint?.priority ?? 'Medium'
  );
  const [priorityReason, setPriorityReason] = useState('');
  const [actionError, setActionError] = useState('');

  if (!complaint) return null;

  const canManage = canManageComplaint(user, complaint);

  const handleQuickAcknowledge = () => {
    setActionError('');
    const res = changeComplaintStatus(
      complaint.id,
      'Acknowledged',
      'Complaint reviewed and acknowledged.'
    );
    if (!res.ok) setActionError(res.error);
  };

  const handleStatusUpdate = (e: FormEvent) => {
    e.preventDefault();
    setActionError('');
    if (nextStatus === 'Rejected' && !rejectionReason.trim()) {
      setActionError('A rejection reason is mandatory.');
      return;
    }
    const res = changeComplaintStatus(complaint.id, nextStatus, statusNote, rejectionReason);
    if (!res.ok) {
      setActionError(res.error);
      return;
    }
    setStatusNote('');
    setRejectionReason('');
  };

  const handleAddRemark = (e: FormEvent) => {
    e.preventDefault();
    setActionError('');
    if (!remarkText.trim()) {
      setActionError('Please enter remark text.');
      return;
    }
    const res = addRemark(complaint.id, remarkText);
    if (!res.ok) {
      setActionError(res.error);
      return;
    }
    setRemarkText('');
  };

  const handlePriorityOverride = (e: FormEvent) => {
    e.preventDefault();
    setActionError('');
    if (overridePriority === complaint.priority) {
      setActionError('Choose a different priority level to record a change.');
      return;
    }
    if (!priorityReason.trim()) {
      setActionError('Please enter a reason for manually changing priority.');
      return;
    }
    const res = changePriority(complaint.id, overridePriority, priorityReason);
    if (!res.ok) {
      setActionError(res.error);
      return;
    }
    setPriorityReason('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3D]/55 p-3 sm:p-6 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="complaint-modal-title"
    >
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#FFFDF5] border border-[#102C54]/20 rounded-lg shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#102C54]/12 bg-[#F5F1E3]/65 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#0B1F3D]/65 font-mono">
              <span className="font-semibold text-[#102C54]">{complaint.id}</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans">{DEPARTMENT_LABELS[complaint.department]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans">{SECTION_LABELS[complaint.section]}</span>
            </div>
            <h2
              id="complaint-modal-title"
              className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#0B1F3D] leading-snug"
            >
              {complaint.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#102C54]/70 hover:text-[#0B1F3D] hover:bg-[#102C54]/5 rounded-md shrink-0"
            aria-label="Close complaint details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
          {actionError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-md bg-[#741B35]/8 border border-[#741B35]/25 text-xs text-[#561226]"
            >
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#741B35]" />
              <span>{actionError}</span>
            </div>
          )}

          {/* Core Summary Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#102C54]/10">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-[11px] text-[#0B1F3D]/55 mb-1">Current Status</p>
                <StatusText status={complaint.status} className="text-sm" />
              </div>
              <div>
                <p className="text-[11px] text-[#0B1F3D]/55 mb-1">Priority</p>
                <PriorityText priority={complaint.priority} className="text-sm" />
              </div>
              <div>
                <p className="text-[11px] text-[#0B1F3D]/55 mb-1">Category</p>
                <p className="text-xs font-medium text-[#0B1F3D]">{complaint.category}</p>
              </div>
            </div>

            {canManage && complaint.status === 'Pending' && (
              <button
                type="button"
                onClick={handleQuickAcknowledge}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#102C54] text-[#FFFDF5] text-xs font-semibold hover:bg-[#0B1F3D] transition-colors whitespace-nowrap"
              >
                <Check className="h-3.5 w-3.5" />
                Acknowledge Complaint
              </button>
            )}
          </div>

          {/* Details & Photo */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#102C54]">
                  Description
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0B1F3D]/85">
                  {complaint.description}
                </p>
              </div>

              {complaint.status === 'Rejected' && complaint.rejectionReason && (
                <div className="p-3.5 rounded-md bg-[#741B35]/6 border border-[#741B35]/20">
                  <p className="text-xs font-semibold text-[#741B35]">Rejection Reason</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#561226]">
                    {complaint.rejectionReason}
                  </p>
                </div>
              )}

              <div className="p-4 rounded-md bg-[#F5F1E3]/65 border border-[#102C54]/10 text-xs">
                <p className="font-semibold text-[#102C54]">
                  Rule-Based Priority Recommendation: {complaint.recommendedPriority}
                </p>
                <p className="mt-1 text-[#0B1F3D]/75 leading-relaxed">{complaint.priorityReason}</p>
              </div>

              {complaint.imageDataUrl && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#102C54] mb-2">
                    Attached Photograph
                  </h3>
                  <img
                    src={complaint.imageDataUrl}
                    alt={`Uploaded evidence for ${complaint.id}`}
                    className="max-h-64 w-auto rounded-md border border-[#102C54]/15 object-contain bg-[#F5F1E3]"
                  />
                  {complaint.imageName && (
                    <p className="mt-1 text-[11px] font-mono text-[#0B1F3D]/55">
                      {complaint.imageName}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Metadata Column */}
            <dl className="lg:col-span-5 divide-y divide-[#102C54]/10 text-xs border-t lg:border-t-0 lg:border-l border-[#102C54]/10 lg:pl-6">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#0B1F3D]/60">Student</dt>
                <dd className="text-right font-medium text-[#0B1F3D]">{complaint.studentName}</dd>
              </div>
              {complaint.studentRegisterNumber && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#0B1F3D]/60">Register No.</dt>
                  <dd className="text-right font-mono text-[#0B1F3D]">
                    {complaint.studentRegisterNumber}
                  </dd>
                </div>
              )}
              {complaint.studentDepartment && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#0B1F3D]/60">Academic Dept.</dt>
                  <dd className="text-right text-[#0B1F3D]">{complaint.studentDepartment}</dd>
                </div>
              )}
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#0B1F3D]/60">Location</dt>
                <dd className="text-right text-[#0B1F3D]">{complaint.location}</dd>
              </div>
              {complaint.block && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#0B1F3D]/60">Block / Floor / Room</dt>
                  <dd className="text-right text-[#0B1F3D]">
                    {[complaint.block, complaint.floor, complaint.roomNumber]
                      .filter(Boolean)
                      .join(' · ')}
                  </dd>
                </div>
              )}
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#0B1F3D]/60">Assigned To</dt>
                <dd className="text-right font-medium text-[#102C54]">
                  {complaint.assignedTo ?? 'Unassigned'}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#0B1F3D]/60">Created</dt>
                <dd className="text-right font-mono tabular-nums text-[#0B1F3D]">
                  {formatDateTime(complaint.createdAt)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#0B1F3D]/60">Last Updated</dt>
                <dd className="text-right font-mono tabular-nums text-[#0B1F3D]">
                  {formatDateTime(complaint.updatedAt)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Authority Controls */}
          {canManage && (
            <div className="pt-6 border-t border-[#102C54]/12 grid grid-cols-1 md:grid-cols-2 gap-6">
              <form onSubmit={handleStatusUpdate} className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#102C54]">
                  Update Status
                </h3>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as ComplaintStatus)}
                  className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {nextStatus === 'Rejected' && (
                  <textarea
                    rows={2}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Mandatory reason for rejection..."
                    className="w-full p-2.5 rounded-md border border-[#741B35]/35 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
                  />
                )}
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional status update note"
                  className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#102C54] text-[#FFFDF5] text-xs font-semibold hover:bg-[#0B1F3D] transition-colors"
                >
                  Save Status
                </button>
              </form>

              <form onSubmit={handlePriorityOverride} className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#102C54]">
                  Override Priority
                </h3>
                <select
                  value={overridePriority}
                  onChange={(e) => setOverridePriority(e.target.value as ComplaintPriority)}
                  className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
                >
                  {ALL_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={priorityReason}
                  onChange={(e) => setPriorityReason(e.target.value)}
                  placeholder="Mandatory reason for priority override"
                  className="w-full h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md border border-[#741B35] text-[#741B35] text-xs font-semibold hover:bg-[#741B35] hover:text-[#FFFDF5] transition-colors"
                >
                  Update Priority
                </button>
              </form>
            </div>
          )}

          {/* Remarks Section */}
          <div className="pt-6 border-t border-[#102C54]/12 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#102C54]">
              Remarks ({complaint.remarks.length})
            </h3>
            {complaint.remarks.length === 0 ? (
              <p className="text-xs text-[#0B1F3D]/55">No administrative remarks added yet.</p>
            ) : (
              <div className="divide-y divide-[#102C54]/10">
                {complaint.remarks.map((r) => (
                  <div key={r.id} className="py-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2 text-[#0B1F3D]/60">
                      <span className="font-semibold text-[#0B1F3D]">{r.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ROLE_LABELS[r.authorRole]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatDateTime(r.timestamp)}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#0B1F3D]/85 leading-relaxed">{r.text}</p>
                  </div>
                ))}
              </div>
            )}

            {canManage && (
              <form onSubmit={handleAddRemark} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={remarkText}
                  onChange={(e) => setRemarkText(e.target.value)}
                  placeholder="Write an update or instruction for the student..."
                  className="flex-1 h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#F5F1E3] border border-[#102C54]/20 text-[#102C54] text-xs font-semibold hover:bg-[#E8CA82]/40 transition-colors whitespace-nowrap"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  Add Remark
                </button>
              </form>
            )}
          </div>

          {/* Status Timeline */}
          <div className="pt-6 border-t border-[#102C54]/12 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#102C54] mb-3">
                Status History Timeline
              </h3>
              <ol className="space-y-3">
                {complaint.statusHistory.map((h) => (
                  <li key={h.id} className="pb-3 border-b border-[#102C54]/10 last:border-b-0 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <StatusText status={h.status} />
                      <span className="font-mono text-[11px] text-[#0B1F3D]/55 tabular-nums">
                        {formatDateTime(h.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-[#0B1F3D]/80">{h.note}</p>
                    <p className="mt-0.5 text-[11px] text-[#0B1F3D]/55">
                      {h.changedBy} · {ROLE_LABELS[h.changedByRole]}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#102C54] mb-3">
                Priority Change History
              </h3>
              {complaint.priorityHistory.length === 0 ? (
                <p className="text-xs text-[#0B1F3D]/55">
                  No manual priority overrides recorded. Current level matches automated
                  recommendation ({complaint.recommendedPriority}).
                </p>
              ) : (
                <ol className="space-y-3">
                  {complaint.priorityHistory.map((ph) => (
                    <li key={ph.id} className="pb-3 border-b border-[#102C54]/10 last:border-b-0 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#0B1F3D]">
                          {ph.previousPriority} → {ph.newPriority}
                        </span>
                        <span className="font-mono text-[11px] text-[#0B1F3D]/55 tabular-nums">
                          {formatDateTime(ph.timestamp)}
                        </span>
                      </div>
                      <p className="mt-1 text-[#0B1F3D]/80">{ph.reason}</p>
                      <p className="mt-0.5 text-[11px] text-[#0B1F3D]/55">
                        {ph.changedBy} · {ROLE_LABELS[ph.changedByRole]}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
