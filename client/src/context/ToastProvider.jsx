import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ToastContext } from './toastContext';

const MAX_TOASTS = 4;
const DURATIONS = { success: 4000, info: 4000, error: 6000 }; // errors stay a little longer

const styles = {
  success: { border: 'border-l-brand-600', icon: 'text-brand-600', Icon: CheckCircle2 },
  error: { border: 'border-l-red-500', icon: 'text-red-500', Icon: AlertCircle },
  info: { border: 'border-l-gold-500', icon: 'text-gold-600', Icon: Info },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (type, message) => {
      if (!message) return;
      const id = nextId.current++;
      setToasts((list) => [...list, { id, type, message }].slice(-MAX_TOASTS));
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), DURATIONS[type])
      );
    },
    [dismiss]
  );

  // Clear any pending timers if the provider is ever removed
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => clearTimeout(timer));
      pending.clear();
    };
  }, []);

  const api = useMemo(
    () => ({
      success: (message) => show('success', message),
      error: (message) => show('error', message),
      info: (message) => show('info', message),
      dismiss,
    }),
    [show, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 top-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
      >
        {toasts.map(({ id, type, message }) => {
          const { border, icon, Icon } = styles[type];
          return (
            <div
              key={id}
              role={type === 'error' ? 'alert' : 'status'}
              className={`pointer-events-auto flex animate-toast-in items-start gap-3 rounded-lg border border-silver-200 border-l-4 bg-white p-3 shadow-lg ${border}`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${icon}`} />
              <p className="flex-1 break-words text-sm text-silver-800">{message}</p>
              <button
                onClick={() => dismiss(id)}
                aria-label="Dismiss notification"
                className="rounded p-0.5 text-silver-400 hover:bg-silver-100 hover:text-silver-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}