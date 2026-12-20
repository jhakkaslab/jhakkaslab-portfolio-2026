import type { ReactNode } from 'react';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  required = false,
  error,
  className = '',
  children,
}: FormFieldProps) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label
        htmlFor={id}
        className="text-[0.72rem] font-bold uppercase tracking-[0.09em] text-white sm:text-[0.75rem]"
      >
        {label}
        {required && (
          <span className="ml-1 text-[#f7b00d]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-[0.78rem] font-medium leading-snug text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}
