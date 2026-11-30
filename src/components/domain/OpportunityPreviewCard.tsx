import React from 'react';
import { Calendar, MapPin, Users } from 'lucide-react';
import { useI18n } from '../../context/I18nContext';
import { MINYA_LOCATION_MAP, SPORTS_MAP } from '../../data/taxonomy';
import type { Opportunity } from '../../types/domain';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { VerificationBadge } from './VerificationBadge';

interface OpportunityPreviewCardProps {
  opportunity: Opportunity;
  onAction?: (opportunity: Opportunity) => void;
}

export const OpportunityPreviewCard: React.FC<OpportunityPreviewCardProps> = ({
  opportunity,
  onAction,
}) => {
  const { t, pick } = useI18n();
  const location = MINYA_LOCATION_MAP[opportunity.locationId];
  const sport = SPORTS_MAP[opportunity.sportId];
  const fillPct = Math.min(
    100,
    Math.round((opportunity.applicantsCount / opportunity.capacity) * 100)
  );

  const statusTone =
    opportunity.status === 'open'
      ? 'success'
      : opportunity.status === 'closing_soon'
      ? 'warning'
      : 'slate';

  return (
    <Card elevated interactive>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="text-start space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="emerald">{pick(sport.name)}</Badge>
              <Badge tone={statusTone}>{t.opportunityCard[opportunity.status]}</Badge>
            </div>
            <h3 className="font-heading text-base font-bold text-[#0F172A] pt-1">
              {pick(opportunity.title)}
            </h3>
            <p className="text-xs font-medium text-[#475569]">{pick(opportunity.clubName)}</p>
          </div>
          <VerificationBadge tier={opportunity.requiredVerification} />
        </div>

        <p className="text-sm text-[#475569] text-start">{pick(opportunity.description)}</p>

        <div className="grid grid-cols-1 gap-2 text-xs text-[#475569] sm:grid-cols-2">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#047857] shrink-0" />
            <span>
              {pick(location.name)} • {pick(opportunity.venue)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 tabular-nums">
            <Calendar className="h-3.5 w-3.5 text-[#047857] shrink-0" />
            <span>
              {t.opportunityCard.dateLabel}: {opportunity.dateISO}
            </span>
          </div>
        </div>

        {/* Capacity Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 font-medium text-[#0F172A]">
              <Users className="h-3.5 w-3.5 text-[#047857]" />
              {t.opportunityCard.capacity}
            </span>
            <span className="font-semibold text-[#0F172A] tabular-nums">
              {opportunity.applicantsCount} / {opportunity.capacity} ({fillPct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF3F0]">
            <div
              className="h-full rounded-full bg-[#047857] transition-all"
              style={{ width: `${fillPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[#475569]">{t.opportunityCard.ages}:</span>
            {opportunity.ageCategories.map((age) => (
              <Badge key={age} tone="navy">
                {age}
              </Badge>
            ))}
          </div>
          {onAction && (
            <Button size="sm" variant="primary" onClick={() => onAction(opportunity)}>
              {t.opportunityCard.previewAction}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
