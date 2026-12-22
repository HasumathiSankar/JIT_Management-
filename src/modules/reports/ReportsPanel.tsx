import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Printer } from 'lucide-react';
import { Complaint, ComplaintPriority, ComplaintStatus, Department } from '../../types';
import {
  ALL_PRIORITIES,
  ALL_STATUSES,
  DEPARTMENT_LABELS,
  SECTION_LABELS,
} from '../../constants/categories';
import { exportComplaintsToCsv, formatDate, getMonthKey } from '../../utils/format';
import { ComplaintStatGrid } from '../../components/ComplaintStatGrid';
import { PriorityText, StatusText } from '../../components/StatusText';

interface ReportsPanelProps {
  title: string;
  complaints: Complaint[];
  allowDepartmentFilter?: boolean;
}

export function ReportsPanel({
  title,
  complaints,
  allowDepartmentFilter = false,
}: ReportsPanelProps) {
  const [departmentFilter, setDepartmentFilter] = useState<Department | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState<ComplaintPriority | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'all'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const categories = useMemo(
    () => Array.from(new Set(complaints.map((c) => c.category))).sort(),
    [complaints]
  );

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (departmentFilter !== 'all' && c.department !== departmentFilter) return false;
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (priorityFilter !== 'all' && c.priority !== priorityFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (dateFrom && new Date(c.createdAt) < new Date(`${dateFrom}T00:00:00`)) return false;
      if (dateTo && new Date(c.createdAt) > new Date(`${dateTo}T23:59:59`)) return false;
      return true;
    });
  }, [complaints, departmentFilter, categoryFilter, priorityFilter, statusFilter, dateFrom, dateTo]);

  const monthlyData = useMemo(() => {
    const map = new Map<string, number>();
    [...filtered]
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .forEach((c) => {
        const key = getMonthKey(c.createdAt);
        map.set(key, (map.get(key) ?? 0) + 1);
      });
    return Array.from(map.entries()).map(([month, count]) => ({ month, count }));
  }, [filtered]);

  const statusCounts = useMemo(() => {
    const resolved = filtered.filter((c) => c.status === 'Resolved').length;
    const pending = filtered.filter((c) => c.status === 'Pending').length;
    const critical = filtered.filter((c) => c.priority === 'Critical').length;
    const rate = filtered.length ? Math.round((resolved / filtered.length) * 100) : 0;
    return { resolved, pending, critical, rate };
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3D]">{title}</h2>
          <p className="mt-1 text-sm text-[#0B1F3D]/68">
            Filter records, review monthly volume, download CSV spreadsheets, or print summaries.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              exportComplaintsToCsv(filtered, `jit-report-${new Date().toISOString().slice(0, 10)}.csv`)
            }
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#102C54] text-[#FFFDF5] text-xs font-semibold hover:bg-[#0B1F3D] disabled:opacity-45 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-[#102C54] text-xs font-semibold hover:bg-[#F5F1E3] whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Print Header */}
      <div className="hidden print:block border-b border-[#102C54] pb-3 mb-4">
        <h1 className="font-display text-xl font-bold text-[#0B1F3D]">
          JIT Management — {title}
        </h1>
        <p className="text-xs text-[#0B1F3D]/70 mt-1">
          Jansons Institute of Technology, Coimbatore · Generated {formatDate(new Date().toISOString())}
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 bg-[#F5F1E3]/60 border border-[#102C54]/10 rounded-lg p-3.5 no-print">
        {allowDepartmentFilter && (
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value as Department | 'all')}
            aria-label="Filter report by department"
            className="h-9 px-2.5 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs"
          >
            <option value="all">All divisions</option>
            <option value="college_admin">College Admin</option>
            <option value="boys_hostel">Boys Hostel</option>
            <option value="girls_hostel">Girls Hostel</option>
          </select>
        )}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter report by category"
          className="h-9 px-2.5 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs"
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
          aria-label="Filter report by priority"
          className="h-9 px-2.5 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs"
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
          aria-label="Filter report by status"
          className="h-9 px-2.5 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs"
        >
          <option value="all">All statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          aria-label="Start date"
          className="h-9 px-2.5 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          aria-label="End date"
          className="h-9 px-2.5 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs"
        />
      </div>

      <ComplaintStatGrid
        cols="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
        items={[
          { label: 'Matching Records', value: filtered.length, accent: 'navy' },
          { label: 'Pending', value: statusCounts.pending, accent: 'gold' },
          { label: 'Critical', value: statusCounts.critical, accent: 'burgundy' },
          { label: 'Resolved', value: statusCounts.resolved, accent: 'green' },
          { label: 'Resolution Rate', value: `${statusCounts.rate}%`, accent: 'navy' },
        ]}
      />

      {monthlyData.length > 0 && (
        <div className="bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-[#0B1F3D] mb-4">Monthly Complaint Volume</h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#102C54" strokeOpacity={0.08} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#102C54' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#102C54' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF5',
                    border: '1px solid rgba(16,44,84,0.18)',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Complaints" fill="#102C54" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="overflow-x-auto bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead>
            <tr className="border-b border-[#102C54]/12 bg-[#F5F1E3]/65 text-[11px] uppercase tracking-[0.06em] font-semibold text-[#102C54]">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Title</th>
              <th className="py-3 px-4">Division / Section</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Priority</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#102C54]/10 text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#0B1F3D]/60">
                  No records match the selected report filters.
                </td>
              </tr>
            ) : (
              filtered.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-mono text-[#102C54] whitespace-nowrap">{c.id}</td>
                  <td className="py-3 px-4 text-[#0B1F3D] font-medium max-w-xs truncate">
                    {c.title}
                  </td>
                  <td className="py-3 px-4 text-[#0B1F3D]/75 whitespace-nowrap">
                    {DEPARTMENT_LABELS[c.department]} · {SECTION_LABELS[c.section]}
                  </td>
                  <td className="py-3 px-4 text-[#0B1F3D]/80 whitespace-nowrap">{c.category}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <PriorityText priority={c.priority} />
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusText status={c.status} />
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-[#0B1F3D]/65 whitespace-nowrap tabular-nums">
                    {formatDate(c.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
