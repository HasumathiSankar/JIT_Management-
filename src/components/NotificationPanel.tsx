import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatRelativeTime } from '../utils/format';

interface NotificationPanelProps {
  onSelectComplaintId?: (complaintId: string) => void;
}

export function NotificationPanel({ onSelectComplaintId }: NotificationPanelProps) {
  const { notifications, unreadCount, markRead, markAllRead } = useApp();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex items-center justify-center h-9 w-9 rounded-md border border-[#102C54]/15 bg-[#FFFDF5] text-[#102C54] hover:bg-[#F5F1E3] transition-colors"
        aria-label={`Notifications (${unreadCount} unread)`}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-[#741B35] text-[#FFFDF5] font-mono text-[10px] font-semibold tabular-nums">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#FFFDF5] border border-[#102C54]/15 rounded-lg shadow-xl z-40 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#102C54]/10 bg-[#F5F1E3]/60">
            <div>
              <h3 className="text-sm font-semibold text-[#0B1F3D]">Notifications</h3>
              <p className="text-xs text-[#0B1F3D]/60 tabular-nums">
                {unreadCount} unread update{unreadCount === 1 ? '' : 's'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#102C54] hover:text-[#741B35] transition-colors whitespace-nowrap"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-[#102C54]/10">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-[#0B1F3D]">No notifications yet</p>
                <p className="text-xs text-[#0B1F3D]/60 mt-1">
                  Updates on complaints will appear here.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    markRead(n.id);
                    if (onSelectComplaintId) {
                      onSelectComplaintId(n.complaintId);
                      setOpen(false);
                    }
                  }}
                  className={`w-full text-left px-4 py-3 transition-colors hover:bg-[#F5F1E3]/80 ${
                    !n.isRead ? 'bg-[#E8CA82]/18' : 'bg-[#FFFDF5]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0B1F3D]">{n.title}</span>
                    <span className="text-[11px] font-mono text-[#0B1F3D]/55 whitespace-nowrap tabular-nums">
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#0B1F3D]/75">{n.message}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#102C54]/65 font-mono">
                    <span>{n.complaintId}</span>
                    {!n.isRead && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans font-semibold text-[#741B35]">Unread</span>
                      </>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
