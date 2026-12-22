import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BedDouble,
  Building2,
  ClipboardList,
  FileBarChart2,
  Home,
  LayoutDashboard,
  RotateCcw,
  Users,
} from 'lucide-react';
import { DashboardLayout, NavItem } from '../layouts/DashboardLayout';
import { useApp } from '../context/AppContext';
import { ComplaintStatGrid } from '../components/ComplaintStatGrid';
import { ComplaintsWorkspace } from '../components/ComplaintsWorkspace';
import { ComplaintDetailModal } from '../components/ComplaintDetailModal';
import { HostelStructurePanel } from '../modules/hostel/HostelStructurePanel';
import { UserManagementPanel } from '../modules/users/UserManagementPanel';
import { ReportsPanel } from '../modules/reports/ReportsPanel';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ALL_PRIORITIES, ALL_STATUSES, DEPARTMENT_LABELS } from '../constants/categories';
import { Complaint, Department } from '../types';
import { getDaysOpen, getMonthKey } from '../utils/format';

const CHART_COLORS = ['#102C54', '#741B35', '#D5A642', '#1B3F72', '#166534'];
const PRIORITY_COLORS: Record<string, string> = {
  Critical: '#741B35',
  High: '#B68A2B',
  Medium: '#1B3F72',
  Low: '#6B7280',
};

export function DirectorDashboard() {
  const { complaints, restoreSampleData } = useApp();
  const [activeNav, setActiveNav] = useState<
    | 'overview'
    | 'all'
    | 'college_admin'
    | 'boys_hostel'
    | 'girls_hostel'
    | 'hostel_structure'
    | 'users'
    | 'reports'
  >('overview');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [analyticsDept, setAnalyticsDept] = useState<Department | 'all'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [structureTab, setStructureTab] = useState<'boys' | 'girls'>('boys');
  const [confirmReset, setConfirmReset] = useState(false);

  const selectedComplaint: Complaint | null = useMemo(
    () => complaints.find((c) => c.id === selectedId) ?? null,
    [complaints, selectedId]
  );

  const filteredForAnalytics = useMemo(() => {
    return complaints.filter((c) => {
      if (analyticsDept !== 'all' && c.department !== analyticsDept) return false;
      if (dateFrom && new Date(c.createdAt) < new Date(`${dateFrom}T00:00:00`)) return false;
      if (dateTo && new Date(c.createdAt) > new Date(`${dateTo}T23:59:59`)) return false;
      return true;
    });
  }, [complaints, analyticsDept, dateFrom, dateTo]);

  const counts = useMemo(
    () => ({
      total: complaints.length,
      college: complaints.filter((c) => c.department === 'college_admin').length,
      boys: complaints.filter((c) => c.department === 'boys_hostel').length,
      girls: complaints.filter((c) => c.department === 'girls_hostel').length,
      pending: complaints.filter((c) => c.status === 'Pending').length,
      critical: complaints.filter((c) => c.priority === 'Critical').length,
      resolved: complaints.filter((c) => c.status === 'Resolved').length,
    }),
    [complaints]
  );

  const byDepartment = useMemo(() => {
    const depts: Department[] = ['college_admin', 'boys_hostel', 'girls_hostel'];
    return depts.map((d) => ({
      name: DEPARTMENT_LABELS[d].replace(' Administration', ''),
      total: filteredForAnalytics.filter((c) => c.department === d).length,
      resolved: filteredForAnalytics.filter((c) => c.department === d && c.status === 'Resolved')
        .length,
    }));
  }, [filteredForAnalytics]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    filteredForAnalytics.forEach((c) => map.set(c.category, (map.get(c.category) ?? 0) + 1));
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [filteredForAnalytics]);

  const byPriority = useMemo(() => {
    return ALL_PRIORITIES.map((p) => ({
      name: p,
      value: filteredForAnalytics.filter((c) => c.priority === p).length,
    })).filter((item) => item.value > 0);
  }, [filteredForAnalytics]);

  const byStatus = useMemo(() => {
    return ALL_STATUSES.map((s) => ({
      name: s,
      count: filteredForAnalytics.filter((c) => c.status === s).length,
    }));
  }, [filteredForAnalytics]);

  const monthlyTrend = useMemo(() => {
    const map = new Map<string, { month: string; total: number; resolved: number }>();
    [...filteredForAnalytics]
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .forEach((c) => {
        const key = getMonthKey(c.createdAt);
        const existing = map.get(key) ?? { month: key, total: 0, resolved: 0 };
        existing.total += 1;
        if (c.status === 'Resolved') existing.resolved += 1;
        map.set(key, existing);
      });
    return Array.from(map.values());
  }, [filteredForAnalytics]);

  const resolutionPerformance = useMemo(() => {
    const depts: Department[] = ['college_admin', 'boys_hostel', 'girls_hostel'];
    return depts.map((d) => {
      const list = filteredForAnalytics.filter((c) => c.department === d);
      const resolved = list.filter((c) => c.status === 'Resolved');
      const avgDays =
        resolved.length > 0
          ? (
              resolved.reduce((acc, c) => acc + getDaysOpen(c.createdAt, c.updatedAt, c.status), 0) /
              resolved.length
            ).toFixed(1)
          : '—';
      const rate = list.length > 0 ? Math.round((resolved.length / list.length) * 100) : 0;
      return {
        dept: DEPARTMENT_LABELS[d],
        total: list.length,
        resolved: resolved.length,
        pending: list.filter((c) => c.status === 'Pending').length,
        rate: `${rate}%`,
        avgDays,
      };
    });
  }, [filteredForAnalytics]);

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Executive Overview', Icon: LayoutDashboard },
    { id: 'all', label: 'All Complaints', Icon: ClipboardList, badge: counts.total },
    { id: 'college_admin', label: 'College Admin', Icon: Building2, badge: counts.college },
    { id: 'boys_hostel', label: 'Boys Hostel', Icon: Home, badge: counts.boys },
    { id: 'girls_hostel', label: 'Girls Hostel', Icon: Home, badge: counts.girls },
    { id: 'hostel_structure', label: 'Hostel Structure', Icon: BedDouble },
    { id: 'users', label: 'User Management', Icon: Users },
    { id: 'reports', label: 'Reports & Export', Icon: FileBarChart2 },
  ];

  return (
    <DashboardLayout
      sectionTitle="Director Dashboard"
      subtitle="Consolidated Oversight · Jansons Institute of Technology"
      navItems={navItems}
      activeNav={activeNav}
      onSelectNav={(id) => setActiveNav(id as typeof activeNav)}
      onSelectNotificationComplaint={(id) => setSelectedId(id)}
      headerAction={
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#102C54]/18 bg-[#FFFDF5] text-xs font-medium text-[#102C54] hover:bg-[#F5F1E3] whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Sample Data
        </button>
      }
    >
      {activeNav === 'overview' && (
        <div className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3D]">
                Institutional Overview
              </h2>
              <p className="mt-1 text-sm text-[#0B1F3D]/70">
                Combined complaint analytics across College Administration, Boys Hostel, and Girls Hostel.
              </p>
            </div>

            {/* Analytics Filter Toolbar */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={analyticsDept}
                onChange={(e) => setAnalyticsDept(e.target.value as Department | 'all')}
                aria-label="Filter analytics by department"
                className="h-9 px-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs"
              >
                <option value="all">All divisions</option>
                <option value="college_admin">College Administration</option>
                <option value="boys_hostel">Boys Hostel</option>
                <option value="girls_hostel">Girls Hostel</option>
              </select>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label="Analytics start date"
                className="h-9 px-2.5 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label="Analytics end date"
                className="h-9 px-2.5 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-xs"
              />
            </div>
          </div>

          <ComplaintStatGrid
            items={[
              { label: 'Total Institutional', value: counts.total, accent: 'navy' },
              { label: 'College Admin', value: counts.college, accent: 'slate' },
              { label: 'Boys Hostel', value: counts.boys, accent: 'navy' },
              { label: 'Girls Hostel', value: counts.girls, accent: 'navy' },
              { label: 'Pending', value: counts.pending, accent: 'gold' },
              { label: 'Critical', value: counts.critical, accent: 'burgundy' },
              { label: 'Resolved', value: counts.resolved, accent: 'green' },
            ]}
          />

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-[#0B1F3D]">Complaints by Department</h3>
              <p className="text-xs text-[#0B1F3D]/55 mt-0.5">Total filed vs. resolved count</p>
              <div className="h-64 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byDepartment} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#102C54" strokeOpacity={0.08} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#102C54' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#102C54' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFDF5',
                        border: '1px solid rgba(16,44,84,0.18)',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="total" name="Total" fill="#102C54" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="resolved" name="Resolved" fill="#D5A642" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-[#0B1F3D]">Monthly Complaint Trends</h3>
              <p className="text-xs text-[#0B1F3D]/55 mt-0.5">Chronological intake and resolution pace</p>
              <div className="h-64 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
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
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Area
                      type="monotone"
                      dataKey="total"
                      name="Submitted"
                      stroke="#102C54"
                      fill="#102C54"
                      fillOpacity={0.14}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="resolved"
                      name="Resolved"
                      stroke="#741B35"
                      fill="#741B35"
                      fillOpacity={0.12}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-[#0B1F3D]">Complaints by Priority</h3>
              <div className="h-60 mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={byPriority}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={78}
                      paddingAngle={2}
                    >
                      {byPriority.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={PRIORITY_COLORS[entry.name] ?? CHART_COLORS[0]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFDF5',
                        border: '1px solid rgba(16,44,84,0.18)',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-[#0B1F3D]">Status Distribution</h3>
              <div className="h-60 mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={byStatus}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#102C54" strokeOpacity={0.08} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#102C54' }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={82}
                      tick={{ fontSize: 11, fill: '#102C54' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFDF5',
                        border: '1px solid rgba(16,44,84,0.18)',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Records" fill="#741B35" radius={[0, 3, 3, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-[#0B1F3D]">Top Categories</h3>
              <div className="h-60 mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={byCategory}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#102C54" strokeOpacity={0.08} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#102C54' }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      tick={{ fontSize: 10, fill: '#102C54' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFDF5',
                        border: '1px solid rgba(16,44,84,0.18)',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Complaints" fill="#B68A2B" radius={[0, 3, 3, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Resolution Performance Table */}
          <div className="bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-[#102C54]/10">
              <h3 className="text-sm font-semibold text-[#0B1F3D]">
                Division Resolution Performance
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-[#102C54]/12 bg-[#F5F1E3]/65 text-[11px] uppercase tracking-[0.06em] font-semibold text-[#102C54]">
                    <th className="py-3 px-5">Division</th>
                    <th className="py-3 px-5 text-right">Total</th>
                    <th className="py-3 px-5 text-right">Pending</th>
                    <th className="py-3 px-5 text-right">Resolved</th>
                    <th className="py-3 px-5 text-right">Resolution Rate</th>
                    <th className="py-3 px-5 text-right">Avg. Days to Resolve</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#102C54]/10 text-xs font-mono tabular-nums">
                  {resolutionPerformance.map((row) => (
                    <tr key={row.dept} className="hover:bg-[#F5F1E3]/40">
                      <td className="py-3.5 px-5 font-sans font-semibold text-[#0B1F3D]">
                        {row.dept}
                      </td>
                      <td className="py-3.5 px-5 text-right">{row.total}</td>
                      <td className="py-3.5 px-5 text-right text-[#8C6413]">{row.pending}</td>
                      <td className="py-3.5 px-5 text-right text-[#166534]">{row.resolved}</td>
                      <td className="py-3.5 px-5 text-right font-semibold text-[#102C54]">
                        {row.rate}
                      </td>
                      <td className="py-3.5 px-5 text-right text-[#0B1F3D]/75">{row.avgDays}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeNav === 'all' && (
        <ComplaintsWorkspace
          title="All Institutional Complaints"
          description="Full read and oversight access across College Administration, Boys Hostel, and Girls Hostel."
          complaints={complaints}
          showDepartmentColumn
          showDepartmentFilter
          showBlockFilter
          onSelectComplaint={(c) => setSelectedId(c.id)}
        />
      )}

      {activeNav === 'college_admin' && (
        <ComplaintsWorkspace
          title="College Administration Complaints"
          description="Classrooms, halls, and laboratories across academic blocks."
          complaints={complaints.filter((c) => c.department === 'college_admin')}
          showBlockFilter
          onSelectComplaint={(c) => setSelectedId(c.id)}
        />
      )}

      {activeNav === 'boys_hostel' && (
        <ComplaintsWorkspace
          title="Boys' Hostel Complaints"
          description="Mess and residential block complaints in the Boys' Hostel."
          complaints={complaints.filter((c) => c.department === 'boys_hostel')}
          showBlockFilter
          onSelectComplaint={(c) => setSelectedId(c.id)}
        />
      )}

      {activeNav === 'girls_hostel' && (
        <ComplaintsWorkspace
          title="Girls' Hostel Complaints"
          description="Mess and residential block complaints in the Girls' Hostel."
          complaints={complaints.filter((c) => c.department === 'girls_hostel')}
          showBlockFilter
          onSelectComplaint={(c) => setSelectedId(c.id)}
        />
      )}

      {activeNav === 'hostel_structure' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 p-1 bg-[#F5F1E3] rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setStructureTab('boys')}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                structureTab === 'boys'
                  ? 'bg-[#FFFDF5] text-[#0B1F3D] shadow-sm'
                  : 'text-[#102C54]/70 hover:text-[#0B1F3D]'
              }`}
            >
              Boys&rsquo; Hostel Structure
            </button>
            <button
              type="button"
              onClick={() => setStructureTab('girls')}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                structureTab === 'girls'
                  ? 'bg-[#FFFDF5] text-[#0B1F3D] shadow-sm'
                  : 'text-[#102C54]/70 hover:text-[#0B1F3D]'
              }`}
            >
              Girls&rsquo; Hostel Structure
            </button>
          </div>
          <HostelStructurePanel key={structureTab} hostelType={structureTab} />
        </div>
      )}

      {activeNav === 'users' && <UserManagementPanel />}

      {activeNav === 'reports' && (
        <ReportsPanel
          title="Institutional Complaints Report"
          complaints={complaints}
          allowDepartmentFilter
        />
      )}

      <ComplaintDetailModal
        key={selectedComplaint?.id ?? 'none'}
        complaint={selectedComplaint}
        onClose={() => setSelectedId(null)}
      />

      <ConfirmDialog
        open={confirmReset}
        title="Restore Sample Demonstration Data"
        description="This will reset sample complaints, notifications, and hostel structures back to the initial demonstration records. Managed user accounts and your active session will not be affected."
        confirmLabel="Restore Data"
        destructive
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          restoreSampleData();
          setConfirmReset(false);
        }}
      />
    </DashboardLayout>
  );
}
