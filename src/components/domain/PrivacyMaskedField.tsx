import React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { useI18n } from '../../context/I18nContext';

interface PrivacyMaskedFieldProps {
  label: string;
  visibility: 'visible' | 'mediated_only' | 'hidden_minor';
  value?: string | null;
}

export const PrivacyMaskedField: React.FC<PrivacyMaskedFieldProps> = ({
  label,
  visibility,
  value,
}) => {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-3.5 py-2.5 text-start">
      <span className="text-xs font-medium text-[#475569]">{label}</span>
      {visibility === 'visible' && value ? (
        <span className="text-sm font-semibold text-[#0F172A] tabular-nums">{value}</span>
      ) : visibility === 'mediated_only' ? (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span>{t.privacy.mediatedContact}</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309]">
          <Lock className="h-3.5 w-3.5 shrink-0" />
          <span>{t.privacy.maskedContact}</span>
        </span>
      )}
    </div>
  );
};
