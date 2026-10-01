import React from 'react';
import { forwardRef } from 'react';
import { motion, type Transition } from 'framer-motion';

interface CardProps {
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  children: React.ReactNode;
  className?: string;
  initial?: { opacity?: number; y?: number };
  animate?: { opacity?: number; y?: number };
  transition?: Transition;
  whileHover?: { y?: number; boxShadow?: string };
}

const variantStyles = {
  default: 'bg-white border border-[var(--color-pearl-dark)]',
  elevated: 'bg-white shadow-[var(--shadow-card)] border-none',
  outlined: 'bg-transparent border-2 border-[var(--color-pearl-dark)]',
};

const paddingStyles = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      padding = 'md',
      hoverable = false,
      className = '',
      children,
      initial = { opacity: 0, y: 20 },
      animate = { opacity: 1, y: 0 },
      transition = { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const },
      whileHover,
      className: propClassName = '',
    },
    ref,
  ) => (
    <motion.div
      ref={ref}
      className={`
        rounded-[var(--radius-lg)] overflow-hidden
        ${variantStyles[variant]}
        ${paddingStyles[padding]}
        ${hoverable ? 'transition-shadow duration-[var(--duration-base)]' : ''}
        ${propClassName || className}
      `}
      initial={initial}
      animate={animate}
      transition={transition}
      whileHover={hoverable ? (whileHover ?? { y: -4, boxShadow: 'var(--shadow-elevated)' }) : undefined}
    >
      {children}
    </motion.div>
  ),
);

Card.displayName = 'Card';

interface CardGridProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4;
  gap?: 'sm' | 'md' | 'lg';
  stagger?: boolean;
  className?: string;
}

const columnStyles = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gapStyles = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
};

export function CardGrid({
  children,
  columns = 3,
  gap = 'md',
  stagger = true,
  className = '',
}: CardGridProps) {
  const childArray = React.Children.toArray(children);

  return (
    <div className={`${columnStyles[columns]} ${gapStyles[gap]} ${className}`}>
      {childArray.map((child, index) =>
        React.isValidElement(child) ? (
          React.cloneElement(child as React.ReactElement<any>, {
            initial: stagger ? { opacity: 0, y: 20 } : undefined,
            animate: stagger ? { opacity: 1, y: 0 } : undefined,
            transition: stagger
              ? { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const, delay: index * 0.08 }
              : undefined,
          })
        ) : child,
      )}
    </div>
  );
}

interface CardStackProps {
  children: React.ReactNode;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

const stackGapStyles = {
  sm: 'space-y-3',
  md: 'space-y-4',
  lg: 'space-y-6',
};

export function CardStack({ children, gap = 'md', className = '' }: CardStackProps) {
  const childArray = React.Children.toArray(children);

  return (
    <div className={`${stackGapStyles[gap]} ${className}`}>
      {childArray.map((child, index) =>
        React.isValidElement(child) ? (
          React.cloneElement(child as React.ReactElement<any>, {
            initial: { opacity: 0, y: 16 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.35, delay: index * 0.06 },
          })
        ) : child,
      )}
    </div>
  );
}