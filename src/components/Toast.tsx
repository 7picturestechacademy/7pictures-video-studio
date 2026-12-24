import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  kind: 'success' | 'warning' | 'info';
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 left-3 right-3 z-50 flex flex-col gap-2 md:bottom-5 md:left-auto md:right-5 md:w-full md:max-w-sm pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.kind === 'success'
            ? CheckCircle2
            : toast.kind === 'warning'
              ? AlertTriangle
              : Info;
        const iconColor =
          toast.kind === 'success'
            ? 'text-[#22C55E]'
            : toast.kind === 'warning'
              ? 'text-[#F97316]'
              : 'text-[#A1A1AA]';

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-center gap-3 rounded-[12px] border border-[#2A2A33] bg-[#1C1C22] px-3.5 py-2.5 text-sm text-[#F4F4F5] shadow-xl"
          >
            <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} aria-hidden="true" />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[#A1A1AA] hover:bg-[#2A2A33] hover:text-[#F4F4F5]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
