import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

const TONE_STYLES = {
  success: {
    border: 'border-[#16A34A]/30 bg-white',
    icon: <CheckCircle2 className="h-5 w-5 text-[#16A34A]" />,
  },
  info: {
    border: 'border-[#047857]/30 bg-white',
    icon: <Info className="h-5 w-5 text-[#047857]" />,
  },
  warning: {
    border: 'border-[#EA580C]/30 bg-white',
    icon: <AlertTriangle className="h-5 w-5 text-[#EA580C]" />,
  },
  error: {
    border: 'border-[#DC2626]/30 bg-white',
    icon: <XCircle className="h-5 w-5 text-[#DC2626]" />,
  },
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useAppState();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 end-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 pointer-events-none">
      {toasts.map((toast) => {
        const style = TONE_STYLES[toast.tone];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-lg animate-scale-in ${style.border}`}
          >
            <span className="mt-0.5 shrink-0">{style.icon}</span>
            <div className="flex-1 text-start">
              <p className="text-sm font-semibold text-[#0F172A]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#475569]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-[#64748B] hover:bg-[#EEF3F0] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
