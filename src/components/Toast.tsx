import React from 'react';
import { Check, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  variant?: 'success' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 right-4 z-50 flex items-start gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-lg transition-all duration-200 md:bottom-5 md:left-auto md:right-5 md:max-w-sm"
    >
      <div
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
          toast.variant === 'info'
            ? 'bg-zinc-100 text-zinc-700'
            : 'bg-emerald-100 text-emerald-700'
        }`}
      >
        {toast.variant === 'info' ? (
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-zinc-900">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-xs text-zinc-600 line-clamp-2 break-all">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-colors cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
};
