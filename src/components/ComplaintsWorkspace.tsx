import { useMemo, useState } from 'react';
import { Download, RotateCcw, Search } from 'lucide-react';
import {
  ALL_PRIORITIES,
  ALL_STATUSES,
  DEPARTMENT_LABELS,
  SECTION_LABELS,
} from '../constants/categories';
import { Complaint, ComplaintPriority, ComplaintSection, ComplaintStatus, Department } from '../types';
import { exportComplaintsToCsv, formatDate } from '../utils/format';
import { PriorityText, StatusText } from './StatusText';

interface ComplaintsWorkspaceProps {
  title: string;
  description?: string;
  complaints: Complaint[];
  showDepartmentColumn?: boolean;
  showBlockFilter?: boolean;
  showDepartmentFilter?: boolean;
  fixedSection?: ComplaintSection;
  allowCsvExport?: boolean;
  onSelectComplaint: (complaint: Complaint) => void;
  emptyAction?: { label: string; onClick: () => void };
}

export function ComplaintsWorkspace({
  title,
  description,
  complaints,
  showDepartmentColumn = false,
  showBlockFilter = false,
  showDepartmentFilter = false,
  fixedSection,
  allowCsvExport = true,
  onSelectComplaint,
  emptyAction,
}: ComplaintsWorkspaceProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<ComplaintPriority | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [blockFilter, setBlockFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<Department | 'all'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const scoped = useMemo(
    () => (fixedSection ? complaints.filter((c) => c.section === fixedSection) : complaints),
    [complaints, fixedSection]
  );

  const categories = useMemo(
    () => Array.from(new Set(scoped.map((c) => c.category))).sort(),
    [scoped]
  );

  const blocks = useMemo(
    () => Array.from(new Set(scoped.map((c) => c.block).filter(Boolean) as string[])).sort(),
    [scoped]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scoped.filter((c) => {
      if (q) {
        const hay = `${c.id} ${c.title} ${c.description} ${c.studentName} ${c.location} ${c.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && c.priority !== priorityFilter) return false;
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (blockFilter !== 'all' && c.block !== blockFilter) return false;
      if (departmentFilter !== 'all' && c.department !== departmentFilter) return false;
      if (dateFrom) {
        if (new Date(c.createdAt) < new Date(`${dateFrom}T00:00:00`)) return false;
      }
      if (dateTo) {
        if (new Date(c.createdAt) > new Date(`${dateTo}T23:59:59`)) return false;
      }
      return true;
    });
  }, [scoped, search, statusFilter, priorityFilter, categoryFilter, blockFilter, departmentFilter, dateFrom, dateTo]);

  const hasFilters =
    Boolean(search) ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    categoryFilter !== 'all' ||
    blockFilter !== 'all' ||
    departmentFilter !== 'all' ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setBlockFilter('all');
    setDepartmentFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3D]">{title}</h2>
          {description && <p className="mt-1 text-sm text-[#0B1F3D]/68">{description}</p>}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono text-[#0B1F3D]/60 tabular-nums">
            {filtered.length} of {scoped.length} shown
          </span>
          {allowCsvExport && filtered.length > 0 && (
            <button
              type="button"
              onClick={() =>
                exportComplaintsToCsv(
                  filtered,
                  `jit-${fixedSection ?? 'complaints'}-export.csv`
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs font-medium text-[#102C54] hover:bg-[#F5F1E3] transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#F5F1E3]/60 border border-[#102C54]/10 rounded-lg p-3.5 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="h-4 w-4 text-[#102C54]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, title, student, category, or location..."
              aria-label="Search complaints"
              className="w-full h-9 pl-9 pr-3 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs text-[#0B1F3D] placeholder:text-[#0B1F3D]/45"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {showDepartmentFilter && (
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value as Department | 'all')}
                aria-label="Filter by department"
                className="h-9 px-2.5 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
              >
                <option value="all">All departments</option>
                <option value="college_admin">College Admin</option>
                <option value="boys_hostel">Boys Hostel</option>
                <option value="girls_hostel">Girls Hostel</option>
              </select>
            )}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="h-9 px-2.5 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as ComplaintPriority | 'all')}
              aria-label="Filter by priority"
              className="h-9 px-2.5 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
            >
              <option value="all">All priorities</option>
              {ALL_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ComplaintStatus | 'all')}
              aria-label="Filter by status"
              className="h-9 px-2.5 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
            >
              <option value="all">All statuses</option>
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {showBlockFilter && blocks.length > 0 && (
              <select
                value={blockFilter}
                onChange={(e) => setBlockFilter(e.target.value)}
                aria-label="Filter by block"
                className="h-9 px-2.5 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
              >
                <option value="all">All blocks</option>
                {blocks.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="inline-flex items-center gap-2 text-[#0B1F3D]/70">
            <span>From</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="h-8 px-2 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
            />
          </label>
          <label className="inline-flex items-center gap-2 text-[#0B1F3D]/70">
            <span>To</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="h-8 px-2 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs text-[#0B1F3D]"
            />
          </label>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#741B35] hover:text-[#561226] ml-auto"
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg">
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-display text-lg font-semibold text-[#0B1F3D]">
              No matching complaints found
            </p>
            <p className="mt-1 text-xs text-[#0B1F3D]/65 max-w-md mx-auto">
              {hasFilters
                ? 'Try adjusting or clearing your active search and filter criteria.'
                : 'Complaints submitted to this section will appear here.'}
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 px-4 py-2 rounded-md border border-[#102C54]/20 text-xs font-semibold text-[#102C54] hover:bg-[#F5F1E3]"
              >
                Clear filters
              </button>
            ) : (
              emptyAction && (
                <button
                  type="button"
                  onClick={emptyAction.onClick}
                  className="mt-4 px-4 py-2 rounded-md bg-[#102C54] text-xs font-semibold text-[#FFFDF5] hover:bg-[#0B1F3D]"
                >
                  {emptyAction.label}
                </button>
              )
            )}
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-[#102C54]/12 bg-[#F5F1E3]/65 text-[11px] uppercase tracking-[0.06em] font-semibold text-[#102C54]">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Complaint</th>
                {showDepartmentColumn && <th className="py-3 px-4">Division</th>}
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#102C54]/10 text-xs">
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => onSelectComplaint(c)}
                  className="hover:bg-[#F5F1E3]/50 transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-4 font-mono text-[#102C54] whitespace-nowrap tabular-nums">
                    {c.id}
                  </td>
                  <td className="py-3.5 px-4 max-w-xs">
                    <p className="font-semibold text-[#0B1F3D] truncate">{c.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#0B1F3D]/60 truncate">
                      {c.studentName} · {c.location}
                    </p>
                  </td>
                  {showDepartmentColumn && (
                    <td className="py-3.5 px-4 text-[#0B1F3D]/75 whitespace-nowrap">
                      <span>{DEPARTMENT_LABELS[c.department]}</span>
                    </td>
                  )}
                  <td className="py-3.5 px-4 text-[#0B1F3D]/80 whitespace-nowrap">
                    <span>{c.category}</span>
                    {!fixedSection && (
                      <span className="block text-[11px] text-[#0B1F3D]/55">
                        {SECTION_LABELS[c.section]}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <PriorityText priority={c.priority} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusText status={c.status} />
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-[#0B1F3D]/65 whitespace-nowrap tabular-nums">
                    {formatDate(c.createdAt)}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectComplaint(c);
                      }}
                      className="font-semibold text-[#741B35] hover:text-[#561226] underline underline-offset-2"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
