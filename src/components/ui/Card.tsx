import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({
  elevated = false,
  interactive = false,
  className = '',
  children,
  ...rest
}) => {
  return (
    <div
      className={`rounded-2xl border border-[#E2E8F0] bg-white ${
        elevated ? 'shadow-[0_4px_20px_-2px_rgba(15,23,42,0.06)]' : 'shadow-xs'
      } ${
        interactive
          ? 'transition-all duration-250 ease-out hover:-translate-y-0.5 hover:border-[#047857]/40 hover:shadow-[0_14px_30px_-6px_rgba(15,41,66,0.12)]'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <div className={`border-b border-[#E2E8F0] px-5 py-4 ${className}`} {...rest}>
    {children}
  </div>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <div className={`p-5 ${className}`} {...rest}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <div
    className={`border-t border-[#E2E8F0] bg-[#F8FAF9] px-5 py-3.5 rounded-b-2xl ${className}`}
    {...rest}
  >
    {children}
  </div>
);
