import { useCallback, useState, type ReactNode } from 'react';
import { ApiError } from './api';

// ---------------------------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------------------------

const moneyFormatters = new Map<string, Intl.NumberFormat>();

export function formatMoney(amount: number | null | undefined, currency = 'USD'): string {
  if (amount === null || amount === undefined) return '—';
  let formatter = moneyFormatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat(undefined, { style: 'currency', currency });
    moneyFormatters.set(currency, formatter);
  }
  return formatter.format(amount);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleDateString();
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleString();
}

// ---------------------------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------------------------

/** Turns an unknown thrown value into a message plus any per-field validation detail. */
export function describeError(error: unknown): { message: string; fields: Record<string, string[]> } {
  if (error instanceof ApiError) {
    return { message: error.message, fields: error.fieldErrors };
  }
  if (error instanceof TypeError) {
    // fetch() rejects with TypeError for DNS, TLS, CORS and offline failures.
    return {
      message: 'Could not reach the server. Check that the API is running and reachable.',
      fields: {},
    };
  }
  return { message: error instanceof Error ? error.message : 'Something went wrong.', fields: {} };
}

/** First validation message for a field, tolerating the casing the API uses for property names. */
export function fieldError(fields: Record<string, string[]>, name: string): string | undefined {
  const entry = Object.entries(fields).find(
    ([key]) => key.toLowerCase() === name.toLowerCase(),
  );
  return entry?.[1]?.join(' ');
}

// ---------------------------------------------------------------------------------------------
// Layout primitives
// ---------------------------------------------------------------------------------------------

export function Status({
  isLoading,
  error,
  isEmpty,
  emptyText = 'No records found.',
  children,
}: {
  isLoading: boolean;
  error?: string;
  isEmpty?: boolean;
  emptyText?: string;
  children?: ReactNode;
}) {
  if (isLoading) return <p className="status">Loading…</p>;
  if (error) return <p className="status error" role="alert">{error}</p>;
  if (isEmpty) return <p className="status">{emptyText}</p>;
  return <>{children}</>;
}

export function Notice({
  kind = 'info',
  children,
}: {
  kind?: 'info' | 'success' | 'error';
  children: ReactNode;
}) {
  if (!children) return null;
  return (
    <p className={`status ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}

export function ProductImage({ src, alt }: { src?: string | null; alt: string }) {
  // Seeded and admin-created products may legitimately have no image; show a neutral tile
  // instead of a broken image icon.
  if (!src || !src.trim()) {
    return <div className="image-placeholder" aria-hidden="true">{alt.slice(0, 1).toUpperCase()}</div>;
  }
  return <img className="product-image" src={src} alt={alt} loading="lazy" />;
}

// ---------------------------------------------------------------------------------------------
// Forms
// ---------------------------------------------------------------------------------------------

export function Field({
  label,
  name,
  type = 'text',
  required,
  placeholder,
  autoComplete,
  error,
  multiline,
  rows,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  multiline?: boolean;
  rows?: number;
  defaultValue?: string;
}) {
  const id = `field-${name}`;
  const shared = {
    id,
    name,
    required,
    placeholder,
    autoComplete,
    defaultValue,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
  } as const;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea {...shared} rows={rows ?? 4} />
      ) : (
        <input {...shared} type={type} />
      )}
      {error && (
        <span className="field-error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}

export function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}) {
  const id = `field-${name}`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} value={value} onChange={event => onChange(event.target.value)}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Pager({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pager" aria-label="Pagination">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1}>
        Previous
      </button>
      <span>
        Page {page} of {totalPages}
      </span>
      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= totalPages}>
        Next
      </button>
    </nav>
  );
}

/**
 * Wraps an async action with pending/error state and per-field validation messages, so every form
 * gets consistent failure handling instead of hand-rolling try/catch.
 */
export function useAsyncAction<TArgs extends unknown[]>(action: (...args: TArgs) => Promise<unknown>) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string[]>>({});

  const run = useCallback(
    async (...args: TArgs) => {
      setIsPending(true);
      setError('');
      setFields({});
      try {
        await action(...args);
        return true;
      } catch (caught) {
        const described = describeError(caught);
        setError(described.message);
        setFields(described.fields);
        return false;
      } finally {
        setIsPending(false);
      }
    },
    [action],
  );

  return { run, isPending, error, fieldErrors: fields, reset: () => setError('') };
}
