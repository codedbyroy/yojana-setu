import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const TOAST_EVENT = 'yojana-setu:toast';

interface ToastMessage {
  id: string;
  message: string;
}

interface ToastPayload {
  message: string;
  durationMs: number;
}

function isToastPayload(value: unknown): value is ToastPayload {
  if (typeof value !== 'object' || value === null) return false;
  const payload = value as Partial<ToastPayload>;
  return typeof payload.message === 'string'
    && typeof payload.durationMs === 'number'
    && Number.isFinite(payload.durationMs);
}

export function announceToast(message: string, durationMs = 4000) {
  if (typeof window === 'undefined') return;
  const duration = Number.isFinite(durationMs) ? Math.min(Math.max(durationMs, 1000), 10000) : 4000;
  window.dispatchEvent(new CustomEvent<ToastPayload>(TOAST_EVENT, {
    detail: { message, durationMs: duration },
  }));
}

export function ToastStack() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const timers = new Map<string, number>();
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      const payload = typeof detail === 'string'
        ? { message: detail, durationMs: 4000 }
        : isToastPayload(detail)
          ? detail
          : null;
      if (!payload?.message.trim()) return;
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((current) => [...current, { id, message: payload.message.trim() }].slice(-4));
      timers.set(id, window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
        timers.delete(id);
      }, payload.durationMs));
    };

    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  function dismissToast(id: string) {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }

  return (
    <div className="toast-stack" role="status" aria-live="polite" aria-relevant="additions removals" aria-atomic="false">
      {toasts.map((toast) => (
        <div className="toast-stack__item" key={toast.id}>
          <span>{toast.message}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => dismissToast(toast.id)}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
