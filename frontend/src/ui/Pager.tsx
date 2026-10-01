import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PagerProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  showNumbers?: boolean;
  maxNumbers?: number;
  className?: string;
  'aria-label'?: string;
}

export function Pager({
  page,
  totalPages,
  onChange,
  showNumbers = true,
  maxNumbers = 5,
  className = '',
  'aria-label': ariaLabel = 'Pagination',
}: PagerProps) {
  if (totalPages <= 1) return null;

  const pages = React.useMemo(() => {
    if (totalPages <= maxNumbers) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const half = Math.floor(maxNumbers / 2);
    let start = Math.max(1, page - half);
    let end = Math.min(totalPages, start + maxNumbers - 1);

    if (end - start + 1 < maxNumbers) {
      start = Math.max(1, end - maxNumbers + 1);
    }

    const result: (number | 'ellipsis')[] = [];
    result.push(1);
    if (start > 2) result.push('ellipsis');
    for (let i = start; i <= end; i++) result.push(i);
    if (end < totalPages - 1) result.push('ellipsis');
    if (end < totalPages) result.push(totalPages);
    return result;
  }, [page, totalPages, maxNumbers]);

  return (
    <motion.nav
      className={`flex items-center justify-center gap-2 ${className}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      aria-label={ariaLabel}
    >
      <motion.button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={`
          p-2 rounded-[var(--radius-md)] text-[var(--color-mid-gray)]
          hover:text-[var(--color-ink)] hover:bg-[var(--color-pearl)]
          disabled:opacity-30 disabled:cursor-not-allowed
          transition-colors duration-[var(--duration-fast)]
        `}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Previous page"
        aria-disabled={page <= 1}
      >
        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
      </motion.button>

      {showNumbers && (
        <div className="flex items-center gap-1" role="group" aria-label="Page numbers">
          {pages.map((p, index) =>
            p === 'ellipsis' ? (
              <span key="ellipsis-start" className="px-2 text-[var(--color-warm-gray)]" aria-hidden="true">
                …
              </span>
            ) : (
              <motion.button
                key={p}
                type="button"
                onClick={() => onChange(p as number)}
                className={`
                  min-w-[2.5rem] h-9 rounded-[var(--radius-md)] font-medium text-sm
                  transition-all duration-[var(--duration-fast)]
                  ${p === page
                    ? 'bg-[var(--color-ink)] text-[var(--color-cream)]'
                    : 'text-[var(--color-charcoal)] hover:bg-[var(--color-pearl)] hover:text-[var(--color-ink)]'
                  }
                `}
                whileHover={p !== page ? { scale: 1.05 } : undefined}
                whileTap={p !== page ? { scale: 0.95 } : undefined}
                aria-label={`Page ${p}`}
                aria-current={p === page ? 'page' : undefined}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                {p}
              </motion.button>
            ),
          )}
        </div>
      )}

      <motion.button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className={`
          p-2 rounded-[var(--radius-md)] text-[var(--color-mid-gray)]
          hover:text-[var(--color-ink)] hover:bg-[var(--color-pearl)]
          disabled:opacity-30 disabled:cursor-not-allowed
          transition-colors duration-[var(--duration-fast)]
        `}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Next page"
        aria-disabled={page >= totalPages}
      >
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </motion.button>
    </motion.nav>
  );
}

interface PageInfoProps {
  page: number;
  totalPages: number;
  totalItems?: number;
  className?: string;
}

export function PageInfo({ page, totalPages, totalItems, className = '' }: PageInfoProps) {
  return (
    <div className={`text-[var(--text-caption)] text-[var(--color-mid-gray)] ${className}`}>
      {totalItems !== undefined ? (
        <>
          Showing <span className="font-medium text-[var(--color-charcoal)]">
            {((page - 1) * 12) + 1}–{Math.min(page * 12, totalItems)}
          </span>{' '}
          of <span className="font-medium text-[var(--color-charcoal)]">{totalItems}</span> results
        </>
      ) : (
        <>
          Page <span className="font-medium text-[var(--color-charcoal)]">{page}</span> of{' '}
          <span className="font-medium text-[var(--color-charcoal)]">{totalPages}</span>
        </>
      )}
    </div>
  );
}