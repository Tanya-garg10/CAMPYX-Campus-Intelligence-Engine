import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'success' | 'info' | 'error';
}

export const ToastContainer: React.FC<{
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const tone = toast.tone ?? 'success';
          const borderClass =
            tone === 'error'
              ? 'border-rose-500/45 bg-[#191120]/95 text-rose-100'
              : tone === 'info'
                ? 'border-[#4F8CFF]/45 bg-[#111B2D]/95 text-slate-100'
                : 'border-emerald-500/45 bg-[#0F1E24]/95 text-emerald-100';
          const icon =
            tone === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : tone === 'info' ? (
              <Info className="w-4 h-4 text-[#4F8CFF] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            );

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto rounded-xl border px-4 py-3 shadow-xl backdrop-blur-md flex items-center justify-between gap-3 text-xs font-medium ${borderClass}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {icon}
                <span className="leading-snug">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="p-1 rounded-md text-slate-400 hover:text-white transition-colors shrink-0"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
