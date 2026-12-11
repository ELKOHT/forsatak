import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'amber';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#047857] text-white hover:bg-[#065F46] active:bg-[#064E3B] shadow-sm focus-visible:ring-[#047857]',
  secondary:
    'bg-[#0F2942] text-white hover:bg-[#173A5C] shadow-sm focus-visible:ring-[#0F2942]',
  amber:
    'bg-[#D97706] text-white hover:bg-[#B45309] shadow-sm focus-visible:ring-[#D97706]',
  outline:
    'border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#EEF3F0] hover:border-[#94A3B8] focus-visible:ring-[#047857]',
  ghost:
    'bg-transparent text-[#475569] hover:bg-[#EEF3F0] hover:text-[#0F172A] focus-visible:ring-[#047857]',
  danger:
    'bg-[#DC2626] text-white hover:bg-[#B91C1C] shadow-sm focus-visible:ring-[#DC2626]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-5 text-base gap-2.5 rounded-xl',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  leadingIcon,
  trailingIcon,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-medium transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {leadingIcon && <span className="shrink-0 inline-flex">{leadingIcon}</span>}
      <span>{children}</span>
      {trailingIcon && <span className="shrink-0 inline-flex">{trailingIcon}</span>}
    </button>
  );
};
