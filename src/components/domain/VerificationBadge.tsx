import React from 'react';
import { Award, CheckCircle2, FileText } from 'lucide-react';
import { useI18n } from '../../context/I18nContext';
import type { VerificationTier } from '../../types/domain';
import { Badge, type BadgeTone } from '../ui/Badge';

interface VerificationBadgeProps {
  tier: VerificationTier;
  className?: string;
}

const TIER_CONFIG: Record<
  VerificationTier,
  { tone: BadgeTone; icon: React.ReactNode }
> = {
  field_verified: {
    tone: 'amber',
    icon: <Award className="h-3.5 w-3.5" />,
  },
  coach_verified: {
    tone: 'emerald',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  unverified: {
    tone: 'slate',
    icon: <FileText className="h-3.5 w-3.5" />,
  },
};

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({ tier, className = '' }) => {
  const { t } = useI18n();
  const cfg = TIER_CONFIG[tier];

  return (
    <Badge tone={cfg.tone} icon={cfg.icon} className={className}>
      {t.verification[tier]}
    </Badge>
  );
};
