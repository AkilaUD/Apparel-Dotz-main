import React from 'react';
import { useState, type ReactNode, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

type ToastKind = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  kind: ToastKind;
  title: string;
  description?: string;
  duration?: number;
  action?: { label: string; onClick: () => void };
}

interface ToastContextValue {
  toast: (toast: Omit<Toast, 'id'>) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const icons: Record<ToastKind, ReactNode> = {
  success: <CheckCircle className="w-5 h-5" />,
  error: <AlertCircle className="w-5 h-5" />,
  info: <Info className="w-5 h-5" />,
  warning: <AlertCircle className="w-5 h-5" />,
};

const kindStyles: Record<ToastKind, string> = {
  success: 'border-[var(--color-success)] bg-[var(--color-success-bg)]',
  error: 'border-[var(--color-danger)] bg-[var(--color-danger-bg)]',
  info: 'border-[var(--color-info)] bg-[var(--color-info-bg)]',
  warning: 'border-[var(--color-accents)] bg-[var(--color-accents-light)]',
};

const kindTextColors: Record<ToastKind, string> = {
  success: 'text-[var(--color-success)]',
  error: 'text-[var(--color-danger)]',
  info: 'text-[var(--color-info)]',
  warning: 'text-[var(--color-charcoal)]',
};

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: string) => void;
}) {
  const [isHovered, setIsHovered] = useState(false);

  React.useEffect(() => {
    if (toast.duration !== 0) {
      const timer = setTimeout(() => onDismiss(toast.id), toast.duration ?? 5000);
      return () => clearTimeout(timer);
    }
  }, [toast, onDismiss]);

  return (
    <motion.div
      className={`
        relative flex items-start gap-3 p-4 rounded-[var(--radius-lg)]
        border shadow-[var(--shadow-card)] min-w-[320px] max-w-md
        ${kindStyles[toast.kind]}
      `}
      initial={{ opacity: 0, x: 100, y: 20 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, x: 100, y: 20 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="alert"
      aria-live={toast.kind === 'error' ? 'assertive' : 'polite'}
    >
      <span className={`flex-shrink-0 ${kindTextColors[toast.kind]}`} aria-hidden="true">
        {icons[toast.kind]}
      </span>
      <div className="flex-1 min-w-0">
        <h4 className={`font-semibold text-[var(--color-charcoal)] ${kindTextColors[toast.kind]}`}>
          {toast.title}
        </h4>
        {toast.description && (
          <p className="mt-1 text-[var(--text-caption)] text-[var(--color-mid-gray)]">
            {toast.description}
          </p>
        )}
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action?.onClick();
              onDismiss(toast.id);
            }}
            className="mt-2 text-sm font-medium underline hover:no-underline"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <motion.button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="flex-shrink-0 p-1 text-[var(--color-warm-gray)] hover:text-[var(--color-charcoal)] rounded-[var(--radius-sm)] hover:bg-[var(--color-pearl)] transition-colors"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </motion.button>
      {!isHovered && toast.duration !== 0 && (
        <motion.div
          className="absolute bottom-0 left-0 h-1 rounded-bl-[var(--radius-lg)] rounded-br-[var(--radius-lg)]"
          style={{ backgroundColor: kindStyles[toast.kind].replace('border-', 'bg-') }}
          initial={{ width: '100%' }}
          animate={{ width: '0%' }}
          transition={{ duration: (toast.duration ?? 5000) / 1000, ease: 'linear' }}
          aria-hidden="true"
        />
      )}
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2, 9);
    const newToast = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);
    return id;
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toast: addToast, dismiss: dismissToast }}>
      {children}
      <AnimatePresence>
        <div className="fixed bottom-6 right-6 z-[var(--z-toast)] flex flex-col-reverse gap-3 pointer-events-none">
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
          ))}
        </div>
      </AnimatePresence>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export function useToastHelpers() {
  const { toast, dismiss } = useToast();

  return {
    success: (title: string, description?: string, options?: Partial<Toast>) =>
      toast({ kind: 'success', title, description, ...options }),
    error: (title: string, description?: string, options?: Partial<Toast>) =>
      toast({ kind: 'error', title, description, ...options }),
    info: (title: string, description?: string, options?: Partial<Toast>) =>
      toast({ kind: 'info', title, description, ...options }),
    warning: (title: string, description?: string, options?: Partial<Toast>) =>
      toast({ kind: 'warning', title, description, ...options }),
    dismiss,
  };
}