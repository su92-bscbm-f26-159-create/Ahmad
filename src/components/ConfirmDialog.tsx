import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => !busy && onCancel()}
            className="absolute inset-0 bg-[#111315]/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative bg-white border border-[#E4E4E0] shadow-xl max-w-md w-full p-8"
          >
            <button
              onClick={onCancel}
              disabled={busy}
              aria-label="Close dialog"
              className="absolute top-6 right-6 text-[#5A5E63] hover:text-[#111315] transition-colors disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>
            <h2
              id="confirm-dialog-title"
              className="font-serif text-2xl font-medium text-[#111315] pr-8"
            >
              {title}
            </h2>
            <p className="text-sm text-[#5A5E63] leading-relaxed mt-3">{description}</p>
            <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-[#E4E4E0]">
              <button
                onClick={onCancel}
                disabled={busy}
                className="px-5 py-2.5 text-xs font-medium text-[#111315] border border-[#E4E4E0] hover:border-[#111315] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                disabled={busy}
                className={`px-5 py-2.5 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                  destructive
                    ? 'bg-red-700 hover:bg-red-800'
                    : 'bg-[#111315] hover:bg-[#26292E]'
                }`}
              >
                {busy ? 'Processing...' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
