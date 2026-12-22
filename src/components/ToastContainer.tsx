import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-full max-w-sm px-4 sm:px-0 pointer-events-none no-print"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;
        const borderClass =
          toast.type === 'success'
            ? 'border-[#166534]/30'
            : toast.type === 'error'
              ? 'border-[#741B35]/40'
              : 'border-[#D5A642]/50';
        const iconColor =
          toast.type === 'success'
            ? 'text-[#166534]'
            : toast.type === 'error'
              ? 'text-[#741B35]'
              : 'text-[#B68A2B]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 bg-[#FFFDF5] border ${borderClass} rounded-lg px-4 py-3 shadow-lg`}
          >
            <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${iconColor}`} aria-hidden="true" />
            <p className="text-xs leading-relaxed text-[#0B1F3D] flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#0B1F3D]/50 hover:text-[#0B1F3D] p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
