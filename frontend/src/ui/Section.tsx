import { type ReactNode } from 'react';

interface SectionProps {
  children: ReactNode;
  variant?: 'default' | 'narrow' | 'medium' | 'wide' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  id?: string;
  as?: 'section' | 'div' | 'header' | 'footer' | 'main' | 'article';
}

const variantStyles = {
  default: 'container-medium',
  narrow: 'container-narrow',
  medium: 'container-medium',
  wide: 'container-wide',
  full: 'container-full',
};

const paddingStyles = {
  none: '',
  sm: 'py-8',
  md: 'py-12 lg:py-16',
  lg: 'py-16 lg:py-24',
  xl: 'py-20 lg:py-32',
};

export function Section({
  children,
  variant = 'default',
  padding = 'md',
  className = '',
  id,
  as: Component = 'section',
}: SectionProps) {
  return (
    <Component
      id={id}
      className={`
        w-full ${variantStyles[variant]} ${paddingStyles[padding]} ${className}
      `}
    >
      {children}
    </Component>
  );
}

interface ContainerProps {
  children: ReactNode;
  size?: 'narrow' | 'medium' | 'wide' | 'full';
  className?: string;
}

const containerStyles = {
  narrow: 'container-narrow',
  medium: 'container-medium',
  wide: 'container-wide',
  full: 'container-full',
};

export function Container({ children, size = 'medium', className = '' }: ContainerProps) {
  return (
    <div className={`${containerStyles[size]} ${className}`}>
      {children}
    </div>
  );
}

interface GridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3 | 4 | 5 | 6 | 12;
  cols?: { base?: number; sm?: number; md?: number; lg?: number; xl?: number };
  gap?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const gapStyles = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
  xl: 'gap-12',
};

export function Grid({
  children,
  columns,
  cols,
  gap = 'md',
  className = '',
}: GridProps) {
  let gridClass = '';

  if (cols) {
    const parts: string[] = [];
    if (cols.base) parts.push(`grid-cols-${cols.base}`);
    if (cols.sm) parts.push(`sm:grid-cols-${cols.sm}`);
    if (cols.md) parts.push(`md:grid-cols-${cols.md}`);
    if (cols.lg) parts.push(`lg:grid-cols-${cols.lg}`);
    if (cols.xl) parts.push(`xl:grid-cols-${cols.xl}`);
    gridClass = parts.join(' ');
  } else if (columns) {
    gridClass = `grid-cols-1 sm:grid-cols-2 lg:grid-cols-${columns}`;
  } else {
    gridClass = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
  }

  return (
    <div className={`${gridClass} ${gapStyles[gap]} ${className}`}>
      {children}
    </div>
  );
}

interface FlexProps {
  children: ReactNode;
  direction?: 'row' | 'col' | 'row-reverse' | 'col-reverse';
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  gap?: 'sm' | 'md' | 'lg' | 'xl';
  wrap?: boolean;
  className?: string;
}

const flexDirectionStyles = {
  row: 'flex-row',
  col: 'flex-col',
  'row-reverse': 'flex-row-reverse',
  'col-reverse': 'flex-col-reverse',
};

const alignStyles = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
};

const justifyStyles = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly',
};

export function Flex({
  children,
  direction = 'row',
  align = 'stretch',
  justify = 'start',
  gap = 'md',
  wrap = false,
  className = '',
}: FlexProps) {
  return (
    <div
      className={`
        flex ${flexDirectionStyles[direction]} ${alignStyles[align]} ${justifyStyles[justify]}
        ${gapStyles[gap]}
        ${wrap ? 'flex-wrap' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

interface StackProps {
  children: ReactNode;
  direction?: 'vertical' | 'horizontal';
  gap?: 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end' | 'stretch';
  className?: string;
}

const stackGapStyles = {
  sm: 'space-y-3',
  md: 'space-y-4',
  lg: 'space-y-6',
  xl: 'space-y-8',
};

const hStackGapStyles = {
  sm: 'space-x-3',
  md: 'space-x-4',
  lg: 'space-x-6',
  xl: 'space-x-8',
};

const stackAlignStyles = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
};

export function Stack({
  children,
  direction = 'vertical',
  gap = 'md',
  align = 'stretch',
  className = '',
}: StackProps) {
  const isHorizontal = direction === 'horizontal';

  return (
    <div
      className={`
        flex ${isHorizontal ? 'flex-row' : 'flex-col'}
        ${isHorizontal ? hStackGapStyles[gap] : stackGapStyles[gap]}
        ${stackAlignStyles[align]}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

interface DividerProps {
  variant?: 'default' | 'dashed' | 'thick';
  className?: string;
}

const dividerStyles = {
  default: 'border-t border-[var(--color-pearl-dark)]',
  dashed: 'border-t-2 border-dashed border-[var(--color-pearl-dark)]',
  thick: 'border-t-2 border-[var(--color-ink)]',
};

export function Divider({ variant = 'default', className = '' }: DividerProps) {
  return <hr className={`${dividerStyles[variant]} ${className}`} aria-hidden="true" />;
}