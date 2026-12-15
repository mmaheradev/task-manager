import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Delete task',
  message = 'This task will be permanently removed',
  confirmLabel = 'Delete',
  loading = false,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
      />
      <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#19191b] p-6 shadow-popover dark:shadow-popover-dark border border-black/[0.08] dark:border-white/[0.08]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="w-9 h-9 rounded-lg bg-[#dc2626]/[0.08] dark:bg-[#e5484d]/10 text-[#dc2626] dark:text-[#e5484d] flex items-center justify-center mb-4">
          <AlertTriangle className="w-4 h-4" strokeWidth={1.5} />
        </div>

        <h3
          id="confirm-modal-title"
          className="text-[16px] font-medium text-[#171717] dark:text-[#ededed]"
        >
          {title}
        </h3>
        <p className="mt-2 text-[14px] text-[#525252] dark:text-[#a1a1a6] leading-relaxed">
          {message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="h-9 px-4 rounded-lg text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] hover:text-[#171717] dark:hover:text-[#ededed] transition-colors duration-150"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="h-9 px-4 rounded-lg text-[13px] font-medium text-white bg-[#dc2626] hover:bg-[#b91c1c] dark:bg-[#e5484d] dark:hover:bg-[#dc2626] disabled:opacity-60 transition-colors duration-150"
          >
            {loading ? 'Deleting' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
