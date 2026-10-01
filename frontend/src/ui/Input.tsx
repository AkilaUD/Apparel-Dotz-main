import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes, useId, useState } from 'react';
import { motion } from 'framer-motion';

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
}

const sizeStyles = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-3 text-base',
  lg: 'px-5 py-4 text-lg',
};

const labelSizeStyles = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      size = 'md',
      leftElement,
      rightElement,
      className = '',
      id: providedId,
      disabled,
      required,
      type = 'text',
      autoComplete,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const hasError = Boolean(error);
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(false);

    const combinedId = [errorId, hintId].filter(Boolean).join(' ') || undefined;

    return (
      <div className={`w-full ${className}`}>
        {label && (
          <label
            htmlFor={id}
            className={`
              block mb-1.5 font-medium ${labelSizeStyles[size]} text-[var(--color-charcoal)]
              transition-all duration-[var(--duration-fast)]
              ${hasError ? 'text-[var(--color-danger)]' : ''}
              ${isFocused || hasValue ? 'translate-y-[-1.5rem] scale-75 text-[var(--color-mid-gray)]' : ''}
              pointer-events-none
            `}
          >
            {label}
            {required && <span className="text-[var(--color-danger)] ml-0.5" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative">
          {leftElement && (
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--color-warm-gray)]">
              {leftElement}
            </div>
          )}
          <input
            ref={ref}
            id={id}
            type={type}
            disabled={disabled}
            required={required}
            autoComplete={autoComplete}
            aria-invalid={hasError}
            aria-describedby={combinedId}
            aria-required={required}
            className={`
              w-full font-body rounded-[var(--radius-md)]
              bg-white border
              transition-all duration-[var(--duration-fast)]
              placeholder:text-[var(--color-warm-gray)]
              focus:outline-none focus:ring-2 focus:ring-[var(--color-accents)] focus:ring-offset-0
              disabled:bg-[var(--color-pearl)] disabled:cursor-not-allowed
              ${hasError
                ? 'border-[var(--color-danger)] focus:ring-[var(--color-danger)]'
                : 'border-[var(--color-pearl-dark)] hover:border-[var(--color-warm-gray)]'
              }
              ${leftElement ? 'pl-10' : ''}
              ${rightElement ? 'pr-10' : ''}
              ${sizeStyles[size]}
            `}
            onFocus={(e) => { setIsFocused(true); props.onFocus?.(e); }}
            onBlur={(e) => { setIsFocused(false); props.onBlur?.(e); }}
            onChange={(e) => { setHasValue(e.target.value.length > 0); props.onChange?.(e); }}
            {...props}
          />
          {rightElement && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--color-warm-gray)]">
              {rightElement}
            </div>
          )}
        </div>
        {error && (
          <motion.p
            id={errorId}
            role="alert"
            className="mt-1.5 text-sm text-[var(--color-danger)]"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {error}
          </motion.p>
        )}
        {hint && !error && (
          <p id={hintId} className="mt-1.5 text-sm text-[var(--color-warm-gray)]">
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  label?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  rows?: number;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      hint,
      size = 'md',
      rows = 4,
      className = '',
      id: providedId,
      disabled,
      required,
      autoComplete,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const hasError = Boolean(error);
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(false);

    const combinedId = [errorId, hintId].filter(Boolean).join(' ') || undefined;

    return (
      <div className={`w-full ${className}`}>
        {label && (
          <label
            htmlFor={id}
            className={`
              block mb-1.5 font-medium ${labelSizeStyles[size]} text-[var(--color-charcoal)]
              transition-all duration-[var(--duration-fast)]
              ${hasError ? 'text-[var(--color-danger)]' : ''}
              ${isFocused || hasValue ? 'translate-y-[-1.5rem] scale-75 text-[var(--color-mid-gray)]' : ''}
              pointer-events-none
            `}
          >
            {label}
            {required && <span className="text-[var(--color-danger)] ml-0.5" aria-hidden="true">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          disabled={disabled}
          required={required}
          autoComplete={autoComplete}
          rows={rows}
          aria-invalid={hasError}
          aria-describedby={combinedId}
          aria-required={required}
          className={`
            w-full font-body rounded-[var(--radius-md)]
            bg-white border resize-y min-h-[100px]
            transition-all duration-[var(--duration-fast)]
            placeholder:text-[var(--color-warm-gray)]
            focus:outline-none focus:ring-2 focus:ring-[var(--color-accents)] focus:ring-offset-0
            disabled:bg-[var(--color-pearl)] disabled:cursor-not-allowed
            ${hasError
              ? 'border-[var(--color-danger)] focus:ring-[var(--color-danger)]'
              : 'border-[var(--color-pearl-dark)] hover:border-[var(--color-warm-gray)]'
            }
            ${sizeStyles[size]}
          `}
          onFocus={(e) => { setIsFocused(true); props.onFocus?.(e); }}
          onBlur={(e) => { setIsFocused(false); props.onBlur?.(e); }}
          onChange={(e) => { setHasValue(e.target.value.length > 0); props.onChange?.(e); }}
          {...props}
        />
        {error && (
          <motion.p
            id={errorId}
            role="alert"
            className="mt-1.5 text-sm text-[var(--color-danger)]"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {error}
          </motion.p>
        )}
        {hint && !error && (
          <p id={hintId} className="mt-1.5 text-sm text-[var(--color-warm-gray)]">
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  placeholder?: string;
  options: { value: string; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      hint,
      size = 'md',
      placeholder,
      options,
      className = '',
      id: providedId,
      disabled,
      required,
      autoComplete,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const hasError = Boolean(error);
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(false);

    const combinedId = [errorId, hintId].filter(Boolean).join(' ') || undefined;

    return (
      <div className={`w-full ${className}`}>
        {label && (
          <label
            htmlFor={id}
            className={`
              block mb-1.5 font-medium ${labelSizeStyles[size]} text-[var(--color-charcoal)]
              transition-all duration-[var(--duration-fast)]
              ${hasError ? 'text-[var(--color-danger)]' : ''}
              ${isFocused || hasValue ? 'translate-y-[-1.5rem] scale-75 text-[var(--color-mid-gray)]' : ''}
              pointer-events-none
            `}
          >
            {label}
            {required && <span className="text-[var(--color-danger)] ml-0.5" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={id}
            disabled={disabled}
            required={required}
            autoComplete={autoComplete}
            aria-invalid={hasError}
            aria-describedby={combinedId}
            aria-required={required}
            className={`
              w-full font-body rounded-[var(--radius-md)]
              bg-white border appearance-none
              transition-all duration-[var(--duration-fast)]
              focus:outline-none focus:ring-2 focus:ring-[var(--color-accents)] focus:ring-offset-0
              disabled:bg-[var(--color-pearl)] disabled:cursor-not-allowed
              ${hasError
                ? 'border-[var(--color-danger)] focus:ring-[var(--color-danger)]'
                : 'border-[var(--color-pearl-dark)] hover:border-[var(--color-warm-gray)]'
              }
              pr-10
              ${sizeStyles[size]}
            `}
            onFocus={(e) => { setIsFocused(true); props.onFocus?.(e); }}
            onBlur={(e) => { setIsFocused(false); props.onBlur?.(e); }}
            onChange={(e) => { setHasValue(e.target.value !== ''); props.onChange?.(e); }}
            {...props}
          >
            {placeholder && <option value="" disabled>{placeholder}</option>}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--color-warm-gray)]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>
        </div>
        {error && (
          <motion.p
            id={errorId}
            role="alert"
            className="mt-1.5 text-sm text-[var(--color-danger)]"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {error}
          </motion.p>
        )}
        {hint && !error && (
          <p id={hintId} className="mt-1.5 text-sm text-[var(--color-warm-gray)]">
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Select.displayName = 'Select';