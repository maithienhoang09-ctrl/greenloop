import { X } from 'lucide-react';
import { useGreenLoop } from '../context/GreenLoopContext';

export function ToastShelf() {
  const { toasts, dismissToast } = useGreenLoop();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed right-5 bottom-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`flex items-start justify-between gap-3 px-4 py-3 rounded-xl border text-sm font-medium shadow-md transition-opacity ${
            toast.kind === 'error'
              ? 'bg-red-950 text-red-50 border-red-800'
              : toast.kind === 'info'
              ? 'bg-slate-900 text-slate-50 border-slate-700'
              : 'bg-emerald-950 text-emerald-50 border-emerald-800'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Đóng thông báo"
            className="text-current/70 hover:text-current p-0.5 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
