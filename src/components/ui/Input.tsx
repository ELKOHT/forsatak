import React from 'react';

interface BaseFieldProps {
  label?: string;
  hint?: string;
  error?: string;
}

type InputProps = BaseFieldProps & React.InputHTMLAttributes<HTMLInputElement>;

export const Input: React.FC<InputProps> = ({
  label,
  hint,
  error,
  id,
  className = '',
  ...rest
}) => {
  const generatedId = React.useId();
  const inputId = id || generatedId;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-[#0F172A] text-start">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`h-10 w-full rounded-xl border bg-[#EEF3F0]/60 px-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-colors focus:border-[#047857] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/15 ${
          error ? 'border-[#DC2626]' : 'border-[#E2E8F0]'
        } ${className}`}
        {...rest}
      />
      {error ? (
        <p className="text-xs text-[#DC2626]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#475569]">{hint}</p>
      ) : null}
    </div>
  );
};

interface SelectProps extends BaseFieldProps, React.SelectHTMLAttributes<HTMLSelectElement> {
  children: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({
  label,
  hint,
  error,
  id,
  className = '',
  children,
  ...rest
}) => {
  const generatedId = React.useId();
  const selectId = id || generatedId;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-[#0F172A] text-start">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`h-10 w-full rounded-xl border bg-[#EEF3F0]/60 px-3.5 text-sm text-[#0F172A] transition-colors focus:border-[#047857] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/15 ${
          error ? 'border-[#DC2626]' : 'border-[#E2E8F0]'
        } ${className}`}
        {...rest}
      >
        {children}
      </select>
      {error ? (
        <p className="text-xs text-[#DC2626]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#475569]">{hint}</p>
      ) : null}
    </div>
  );
};

type TextareaProps = BaseFieldProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea: React.FC<TextareaProps> = ({
  label,
  hint,
  error,
  id,
  className = '',
  ...rest
}) => {
  const generatedId = React.useId();
  const textareaId = id || generatedId;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={textareaId} className="text-sm font-medium text-[#0F172A] text-start">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={`min-h-[88px] w-full rounded-xl border bg-[#EEF3F0]/60 p-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-colors focus:border-[#047857] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/15 ${
          error ? 'border-[#DC2626]' : 'border-[#E2E8F0]'
        } ${className}`}
        {...rest}
      />
      {error ? (
        <p className="text-xs text-[#DC2626]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#475569]">{hint}</p>
      ) : null}
    </div>
  );
};
