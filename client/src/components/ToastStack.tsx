import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const TOAST_EVENT = 'yojana-setu:toast';

interface ToastMessage {
  id: string;
  message: string;
}

export function announceToast(message: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<string>(TOAST_EVENT, { detail: message }));
}

export function ToastStack() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const timers = new Map<string, number>();
    const onToast = (event: Event) => {
      const message = (event as CustomEvent<unknown>).detail;
      if (typeof message !== 'string' || !message.trim()) return;
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((current) => [...current, { id, message: message.trim() }].slice(-4));
      timers.set(id, window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
        timers.delete(id);
      }, 4000));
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
