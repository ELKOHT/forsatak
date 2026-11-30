import React from 'react';

export type BadgeTone = 'emerald' | 'amber' | 'navy' | 'slate' | 'success' | 'warning' | 'danger';

interface BadgeProps {
  tone?: BadgeTone;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  emerald: 'bg-[#047857]/10 text-[#047857] border-[#047857]/20',
  amber: 'bg-[#D97706]/12 text-[#B45309] border-[#D97706]/25',
  navy: 'bg-[#0F2942]/10 text-[#0F2942] border-[#0F2942]/20',
  slate: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
  success: 'bg-[#16A34A]/10 text-[#15803D] border-[#16A34A]/20',
  warning: 'bg-[#EA580C]/10 text-[#C2410C] border-[#EA580C]/20',
  danger: 'bg-[#DC2626]/10 text-[#B91C1C] border-[#DC2626]/20',
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'slate',
  icon,
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 ${TONE_CLASSES[tone]} ${className}`}
    >
      {icon && <span className="shrink-0 inline-flex">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
