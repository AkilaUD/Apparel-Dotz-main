import { Fragment, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}

const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-4xl',
};

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  className = '',
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <Fragment>
      <motion.div
        className="fixed inset-0 bg-[var(--color-ink)/60] z-[var(--z-modal)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className={`
            w-full ${sizeStyles[size]} bg-white rounded-[var(--radius-xl)]
            shadow-[var(--shadow-dramatic)] overflow-hidden
            ${className}
          `}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? 'modal-title' : undefined}
          aria-describedby={description ? 'modal-description' : undefined}
        >
          {(title || description) && (
            <div className="flex items-start justify-between p-6 border-b border-[var(--color-pearl)]">
              <div>
                {title && (
                  <h2 id="modal-title" className="text-[var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id="modal-description" className="mt-1 text-[var(--text-body)] text-[var(--color-mid-gray)]">
                    {description}
                  </p>
                )}
              </div>
              <motion.button
                type="button"
                onClick={onClose}
                className="p-1 rounded-[var(--radius-md)] text-[var(--color-warm-gray)] hover:text-[var(--color-ink)] hover:bg-[var(--color-pearl)] transition-colors duration-[var(--duration-fast)]"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Close modal"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </motion.button>
            </div>
          )}
          <div className="p-6">{children}</div>
        </motion.div>
      </motion.div>
    </Fragment>
  );
}

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  position?: 'right' | 'left';
  size?: 'sm' | 'md' | 'lg' | 'full';
  className?: string;
}

const drawerSizeStyles = {
  sm: 'w-72',
  md: 'w-96',
  lg: 'w-[32rem]',
  full: 'w-full max-w-full',
};

const positionStyles = {
  right: 'right-0',
  left: 'left-0',
};

export function Drawer({
  isOpen,
  onClose,
  children,
  position = 'right',
  size = 'md',
  className = '',
}: DrawerProps) {
  if (!isOpen) return null;

  const isRight = position === 'right';

  return (
    <Fragment>
      <motion.div
        className="fixed inset-0 bg-[var(--color-ink)/60] z-[var(--z-drawer)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.aside
        className={`
          fixed inset-y-0 ${positionStyles[position]} ${drawerSizeStyles[size]}
          bg-white z-[var(--z-drawer)] flex flex-col
          shadow-[var(--shadow-dramatic)]
          ${className}
        `}
        initial={{ x: isRight ? '100%' : '-100%' }}
        animate={{ x: 0 }}
        exit={{ x: isRight ? '100%' : '-100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between p-4 border-b border-[var(--color-pearl)]">
          <h3 className="text-[var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            {typeof children === 'string' ? children : 'Drawer'}
          </h3>
          <motion.button
            type="button"
            onClick={onClose}
            className="p-1 rounded-[var(--radius-md)] text-[var(--color-warm-gray)] hover:text-[var(--color-ink)] hover:bg-[var(--color-pearl)] transition-colors duration-[var(--duration-fast)]"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </motion.button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </motion.aside>
    </Fragment>
  );
}