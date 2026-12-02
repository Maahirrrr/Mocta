import React from 'react';
import { Check, Info, AlertCircle, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'info' | 'success' | 'warn';
}

interface ToastNoticeProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastNotice: React.FC<ToastNoticeProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-[108px] left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2 max-w-[340px] w-max pointer-events-none"
    >
      {toasts.map((t) => {
        const tone = t.tone || 'info';
        return (
          <div
            key={t.id}
            role="status"
            className="rounded-lg pointer-events-auto bg-[#171716] border border-[#2d2d2a] px-3.5 py-2.5 text-[13.5px] text-[#f7f6f2] flex items-center justify-between gap-3 transition-all duration-200"
          >
            <div className="flex items-center gap-2 min-w-0">
              {tone === 'success' ? (
                <Check className="w-4 h-4 text-[#b4e7c6] shrink-0" aria-hidden="true" />
              ) : tone === 'warn' ? (
                <AlertCircle className="w-4 h-4 text-[#d9603a] shrink-0" aria-hidden="true" />
              ) : (
                <Info className="w-4 h-4 text-[#2b8bf2] shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">{t.message}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss notification"
              className="text-[#a3a29a] hover:text-[#f7f6f2] p-0.5 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
