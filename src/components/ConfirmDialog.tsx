import { X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3D]/55 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md bg-[#FFFDF5] border border-[#102C54]/15 rounded-lg p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <h3 id="confirm-dialog-title" className="font-display text-lg font-semibold text-[#0B1F3D]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="text-[#102C54]/60 hover:text-[#0B1F3D] p-1 rounded"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#0B1F3D]/80">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-medium text-[#102C54] border border-[#102C54]/20 rounded-md hover:bg-[#F5F1E3] transition-colors whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-xs font-semibold text-[#FFFDF5] rounded-md transition-colors whitespace-nowrap ${
              destructive
                ? 'bg-[#741B35] hover:bg-[#561226]'
                : 'bg-[#102C54] hover:bg-[#0B1F3D]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
