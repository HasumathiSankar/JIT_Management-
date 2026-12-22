import {
  AlertTriangle,
  ArrowUp,
  CheckCircle2,
  Clock,
  Eye,
  Minus,
  MinusCircle,
  Wrench,
  XCircle,
} from 'lucide-react';
import { ComplaintPriority, ComplaintStatus } from '../types';

const STATUS_STYLE: Record<ComplaintStatus, { color: string; Icon: typeof Clock }> = {
  Pending: { color: 'text-[#8C6413]', Icon: Clock },
  Acknowledged: { color: 'text-[#1B3F72]', Icon: Eye },
  'In Progress': { color: 'text-[#102C54]', Icon: Wrench },
  Resolved: { color: 'text-[#166534]', Icon: CheckCircle2 },
  Rejected: { color: 'text-[#741B35]', Icon: XCircle },
};

const PRIORITY_STYLE: Record<ComplaintPriority, { color: string; Icon: typeof AlertTriangle }> = {
  Critical: { color: 'text-[#741B35] font-semibold', Icon: AlertTriangle },
  High: { color: 'text-[#9A3412] font-semibold', Icon: ArrowUp },
  Medium: { color: 'text-[#1B3F72] font-medium', Icon: Minus },
  Low: { color: 'text-[#4B5563] font-medium', Icon: MinusCircle },
};

export function StatusText({ status, className = '' }: { status: ComplaintStatus; className?: string }) {
  const { color, Icon } = STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${color} ${className}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function PriorityText({ priority, className = '' }: { priority: ComplaintPriority; className?: string }) {
  const { color, Icon } = PRIORITY_STYLE[priority];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs whitespace-nowrap ${color} ${className}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{priority}</span>
    </span>
  );
}
