import { forwardRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
  whileTap?: { scale?: number };
  whileHover?: { scale?: number };
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-[var(--color-ink)] text-[var(--color-cream)] border-[var(--color-ink)] hover:bg-[var(--color-charcoal-soft)] hover:border-[var(--color-charcoal-soft)]',
  secondary: 'bg-transparent text-[var(--color-charcoal)] border-[var(--color-pearl-dark)] hover:bg-[var(--color-pearl)] hover:border-[var(--color-warm-gray)]',
  ghost: 'bg-transparent text-[var(--color-charcoal)] border-transparent hover:bg-[var(--color-pearl)]',
  danger: 'bg-[var(--color-danger)] text-white border-[var(--color-danger)] hover:bg-[var(--color-danger)/90] hover:border-[var(--color-danger)/90]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-5 py-2.5 text-base gap-2',
  lg: 'px-8 py-3 text-lg gap-2.5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = '',
      children,
      whileTap,
      whileHover,
      onClick,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <motion.button
        ref={ref}
        type="button"
        disabled={isDisabled}
        onClick={onClick}
        className={`
          inline-flex items-center justify-center font-medium rounded-[var(--radius-md)]
          transition-colors duration-[var(--duration-fast)]
          disabled:opacity-50 disabled:cursor-not-allowed
          focus-visible:outline-2 focus-visible:outline-[var(--color-accents)] focus-visible:outline-offset-2
          ${fullWidth ? 'w-full' : ''}
          ${variantStyles[variant]}
          ${sizeStyles[size]}
          ${className}
        `}
        whileTap={whileTap ?? { scale: 0.98 }}
        whileHover={isDisabled ? undefined : (whileHover ?? { scale: 1.02 })}
        aria-busy={isLoading}
        {...props}
      >
        {isLoading ? (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : leftIcon ? (
          <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>
        ) : null}
        <span className={isLoading ? 'sr-only' : ''}>{children}</span>
        {!isLoading && rightIcon && <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>}
      </motion.button>
    );
  },
);

Button.displayName = 'Button';