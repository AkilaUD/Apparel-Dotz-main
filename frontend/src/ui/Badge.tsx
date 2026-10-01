import { motion, type HTMLMotionProps } from 'framer-motion';
import { type ReactNode } from 'react';

type BadgeVariant = 'default' | 'success' | 'danger' | 'info' | 'outline';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps extends Omit<HTMLMotionProps<'span'>, 'children'> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  children: ReactNode;
}

const variantStyles = {
  default: 'bg-[var(--color-ink)] text-[var(--color-cream)]',
  success: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border border-[var(--color-success)/20]',
  danger: 'bg-[var(--color-danger-bg)] text-[var(--color-danger)] border border-[var(--color-danger)/20]',
  info: 'bg-[var(--color-info-bg)] text-[var(--color-info)] border border-[var(--color-info)/20]',
  outline: 'bg-transparent text-[var(--color-charcoal)] border border-[var(--color-pearl-dark)]',
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-[var(--text-micro)] gap-1',
  md: 'px-2.5 py-1 text-[var(--text-caption-sm)] gap-1.5',
  lg: 'px-3 py-1.5 text-[var(--text-caption)] gap-2',
};

export function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  className = '',
  children,
  whileHover,
  ...props
}: BadgeProps) {
  return (
    <motion.span
      className={`
        inline-flex items-center font-medium rounded-[var(--radius-full)]
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className}
      `}
      whileHover={whileHover}
      {...props}
    >
      {dot && (
        <motion.span
          className="w-1.5 h-1.5 rounded-full bg-current"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      )}
      {children}
    </motion.span>
  );
}

interface CountBadgeProps {
  count: number;
  max?: number;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}

export function CountBadge({ count, max = 99, variant = 'default', size = 'md', className = '' }: CountBadgeProps) {
  const displayCount = count > max ? `${max}+` : count;
  const showZero = count === 0;

  if (showZero) return null;

  return (
    <Badge variant={variant} size={size} className={className} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}>
      {displayCount}
    </Badge>
  );
}