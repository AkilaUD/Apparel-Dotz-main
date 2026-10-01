import React from 'react';
import { motion } from 'framer-motion';

const displaySizes = {
  1: 'text-[var(--text-display)]',
  2: 'text-[var(--text-headline)]',
  3: 'text-[var(--text-title)]',
};

const headlineSizes = {
  1: 'text-[var(--text-headline)]',
  2: 'text-[var(--text-title)]',
  3: 'text-[var(--text-body-lg)]',
  4: 'text-[var(--text-body)]',
};

const bodySizes = {
  lg: 'text-[var(--text-body-lg)] leading-relaxed',
  md: 'text-[var(--text-body)] leading-relaxed',
  sm: 'text-[var(--text-caption)] leading-normal',
};

const captionStyles = {
  default: 'text-[var(--text-caption-sm)] text-[var(--color-mid-gray)]',
  muted: 'text-[var(--text-caption-sm)] text-[var(--color-warm-gray)]',
  uppercase: 'text-[var(--text-micro)] uppercase tracking-wider text-[var(--color-charcoal)] font-medium',
  mono: 'text-[var(--text-micro)] font-mono text-[var(--color-mid-gray)]',
};

const labelSizes = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

const linkStyles = {
  default: 'text-[var(--color-accents)] hover:text-[var(--color-accents-hover)] font-medium transition-colors',
  muted: 'text-[var(--color-mid-gray)] hover:text-[var(--color-charcoal)] transition-colors',
  underline: 'text-[var(--color-charcoal)] underline underline-offset-2 hover:text-[var(--color-accents)] transition-colors',
};

const weightStylesDisplay = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
};

const weightStylesHeadline = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
};

interface DisplayProps {
  level?: 1 | 2 | 3;
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  className?: string;
  children: React.ReactNode;
}

export function Display({
  level = 1,
  weight = 'semibold',
  className = '',
  children,
}: DisplayProps) {
  const Tag = [motion('h1'), motion('h2'), motion('h3')][level - 1] || motion('h1');
  return (
    <Tag
      className={`
        font-display font-normal tracking-tight text-[var(--color-ink)]
        ${displaySizes[level]}
        ${weightStylesDisplay[weight]}
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const }}
    >
      {children}
    </Tag>
  );
}

interface HeadlineProps {
  level?: 1 | 2 | 3 | 4;
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  className?: string;
  children: React.ReactNode;
}

export function Headline({
  level = 2,
  weight = 'semibold',
  className = '',
  children,
}: HeadlineProps) {
  const Tag = [motion('h1'), motion('h2'), motion('h3'), motion('h4')][level - 1] || motion('h2');
  return (
    <Tag
      className={`
        font-display font-medium tracking-tight text-[var(--color-charcoal)]
        ${headlineSizes[level]}
        ${weightStylesHeadline[weight]}
        ${className}
      `}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const }}
    >
      {children}
    </Tag>
  );
}

interface BodyProps {
  size?: 'lg' | 'md' | 'sm';
  muted?: boolean;
  lead?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Body({
  size = 'md',
  muted = false,
  lead = false,
  className = '',
  children,
}: BodyProps) {
  return (
    <motion.p
      className={`
        font-body ${bodySizes[size]}
        ${muted ? 'text-[var(--color-mid-gray)]' : 'text-[var(--color-charcoal)]'}
        ${lead ? 'text-[var(--text-body-lg)]' : ''}
        ${className}
      `}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const }}
    >
      {children}
    </motion.p>
  );
}

export function Caption({
  variant = 'default',
  className = '',
  children,
}: {
  variant?: 'default' | 'muted' | 'uppercase' | 'mono';
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={`${captionStyles[variant]} ${className}`}>
      {children}
    </span>
  );
}

export function Label({
  size = 'md',
  required,
  className = '',
  children,
}: {
  size?: 'sm' | 'md' | 'lg';
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block font-medium ${labelSizes[size]} text-[var(--color-charcoal)] ${className}`}>
      {children}
      {required && <span className="text-[var(--color-danger)] ml-0.5" aria-hidden="true">*</span>}
    </label>
  );
}

export function Link({
  variant = 'default',
  className = '',
  children,
}: {
  variant?: 'default' | 'muted' | 'underline';
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a className={`${linkStyles[variant]} ${className}`}>
      {children}
    </a>
  );
}

export function Text({ variant, className = '', children }: {
  variant?: 'highlight' | 'strikethrough' | 'small';
  className?: string;
  children: React.ReactNode;
}) {
  const variantClasses: Record<string, string> = {
    highlight: 'bg-[var(--color-accents-light)] px-1 rounded',
    strikethrough: 'line-through text-[var(--color-warm-gray)]',
    small: 'text-[var(--text-caption-sm)]',
  };

  return (
    <span className={`${variantClasses[variant || '']} ${className}`}>
      {children}
    </span>
  );
}

interface StaggerContainerProps {
  children: React.ReactNode;
  stagger?: number;
  delay?: number;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
}

export function StaggerContainer({
  children,
  stagger = 0.08,
  delay = 0,
  className = '',
  as: Component = 'div',
}: StaggerContainerProps) {
  const childArray = React.Children.toArray(children);

  return (
    <Component className={className}>
      {childArray.map((child, index) =>
        React.isValidElement(child) ? (
          React.cloneElement(child as React.ReactElement<any>, {
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            transition: {
              duration: 0.4,
              ease: [0.25, 0.46, 0.45, 0.94] as const,
              delay: delay + index * stagger,
            },
          })
        ) : child,
      )}
    </Component>
  );
}

interface RevealProps {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
}

export function Reveal({
  children,
  direction = 'up',
  distance = 30,
  delay = 0,
  duration = 0.6,
  className = '',
  once = true,
}: RevealProps) {
  const [isVisible, setIsVisible] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold: 0.1, rootMargin: '50px' },
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [once]);

  const transform = {
    up: { y: distance },
    down: { y: -distance },
    left: { x: distance },
    right: { x: -distance },
  }[direction];

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, ...transform }}
      animate={isVisible ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, ...transform }}
      transition={{ duration, ease: [0.25, 0.46, 0.45, 0.94] as const, delay }}
    >
      {children}
    </motion.div>
  );
}