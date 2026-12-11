import React, { useState } from 'react';
import { Eye, Heart, IdCard, MapPin, Shield, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { MINYA_LOCATION_MAP, SPORTS_MAP } from '../../data/taxonomy';
import type { Athlete } from '../../types/domain';
import { getVisibleAthleteData } from '../../utils/privacy';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { PrivacyMaskedField } from './PrivacyMaskedField';
import { VerificationBadge } from './VerificationBadge';

interface AthletePreviewCardProps {
  athlete: Athlete;
  onInspect?: (athlete: Athlete) => void;
  showPrivacyAudit?: boolean;
}

export const AthletePreviewCard: React.FC<AthletePreviewCardProps> = ({
  athlete,
  onInspect,
  showPrivacyAudit = false,
}) => {
  const { lang, t, pick } = useI18n();
  const { activeRole, activeUserId, favoriteIds, toggleFavorite, pushToast } = useAppState();

  const view = getVisibleAthleteData(athlete, activeRole, activeUserId, lang);
  const location = MINYA_LOCATION_MAP[view.locationId];
  const sport = SPORTS_MAP[view.sportId];
  const isFavorited = favoriteIds.includes(athlete.id);
  const [heartPop, setHeartPop] = useState(false);

  const handleFavorite = () => {
    setHeartPop(true);
    window.setTimeout(() => setHeartPop(false), 360);
    toggleFavorite(athlete.id);
    pushToast({
      tone: isFavorited ? 'info' : 'success',
      title: isFavorited ? t.athleteCard.favoriteAdd : t.athleteCard.favoriteSaved,
      description: view.displayName,
    });
  };

  return (
    <Card elevated interactive className="group flex flex-col justify-between overflow-hidden">
      <CardContent className="space-y-4">
        {/* Header row: Rating + Identity + Favorite */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2942] to-[#1D4ED8] text-white shadow-xs transition-transform duration-200 group-hover:scale-105">
              <span className="text-lg font-bold leading-none tabular-nums">
                {view.overallRating}
              </span>
              <span className="mt-0.5 text-[9px] text-white/80">OVR</span>
            </div>
            <div className="min-w-0 text-start">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-heading text-base font-bold text-[#0F172A] truncate">
                  {view.displayName}
                </h3>
                {view.isMinor && (
                  <span
                    title={t.privacy.minorShield}
                    className="inline-flex items-center gap-1 rounded-full bg-[#D97706]/12 px-2 py-0.5 text-[11px] font-medium text-[#B45309]"
                  >
                    <Shield className="h-3 w-3" />
                    <span>{athlete.ageCategory}</span>
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs font-medium text-[#475569]">
                {pick(sport.name)} • {pick(view.position)} • {view.ageLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleFavorite}
            aria-label={isFavorited ? t.athleteCard.favoriteSaved : t.athleteCard.favoriteAdd}
            className={`shrink-0 rounded-xl border p-2 transition-colors cursor-pointer ${
              isFavorited
                ? 'border-[#DC2626]/30 bg-[#DC2626]/10 text-[#DC2626]'
                : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''} ${heartPop ? 'animate-heart-pop' : ''}`} />
          </button>
        </div>

        {/* Location & Verification */}
        <div className="flex flex-wrap items-center gap-2">
          <VerificationBadge tier={view.verificationTier} />
          <Badge tone="slate" icon={<MapPin className="h-3 w-3" />}>
            {pick(location.name)} ({t.locationTypes[location.type]})
          </Badge>
        </div>

        {/* Bio */}
        <p className="text-sm leading-relaxed text-[#475569] text-start line-clamp-2">
          {pick(view.bio)}
        </p>

        {/* Physical Telemetry */}
        <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#EEF3F0]/70 p-2.5 text-center">
          <div>
            <p className="text-[11px] text-[#475569]">{t.athleteCard.height}</p>
            <p className="text-sm font-bold text-[#0F172A] tabular-nums">
              {view.benchmarks.heightCm} {t.athleteCard.cm}
            </p>
          </div>
          <div className="border-x border-[#E2E8F0]">
            <p className="text-[11px] text-[#475569]">{t.athleteCard.weight}</p>
            <p className="text-sm font-bold text-[#0F172A] tabular-nums">
              {view.benchmarks.weightKg} {t.athleteCard.kg}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#475569]">
              {view.benchmarks.sprint30mSec
                ? t.athleteCard.sprint30m
                : t.athleteCard.dominantSide}
            </p>
            <p className="text-sm font-bold text-[#0F172A] tabular-nums">
              {view.benchmarks.sprint30mSec
                ? `${view.benchmarks.sprint30mSec} ${t.athleteCard.sec}`
                : t.athleteCard[view.dominantSide]}
            </p>
          </div>
        </div>

        {/* Optional Live Minor-Privacy Audit Block */}
        {showPrivacyAudit && (
          <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
            <PrivacyMaskedField
              label={lang === 'ar' ? 'التواصل المباشر' : 'Direct Contact'}
              visibility={view.contactVisibility}
              value={view.contactValue}
            />
            <PrivacyMaskedField
              label={lang === 'ar' ? 'النطاق الجغرافي المعروض' : 'Visible Location'}
              visibility="visible"
              value={
                view.addressVisibility === 'full' && athlete.streetAddress
                  ? pick(athlete.streetAddress)
                  : `${pick(location.name)} — ${t.privacy.markazOnly}`
              }
            />
          </div>
        )}

        {/* Footer meta */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 text-xs text-[#475569]">
          <div className="flex items-center gap-3 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Video className="h-3.5 w-3.5 text-[#047857]" />
              {view.highlightsCount} {t.athleteCard.highlights}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {view.profileViews} {t.athleteCard.views}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Link
              to={`/talents/${athlete.id}/passport`}
              title={t.talentsEnhanced.viewPassport}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAF9] text-[#0F2942] transition-colors hover:border-[#047857] hover:bg-[#047857]/10 hover:text-[#047857]"
            >
              <IdCard className="h-4 w-4" />
            </Link>
            {onInspect && (
              <Button size="sm" variant="outline" onClick={() => onInspect(athlete)}>
                {t.athleteCard.inspectPrivacy}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
