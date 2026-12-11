import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Eye,
  Heart,
  IdCard,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AthletePreviewCard } from '../../components/domain/AthletePreviewCard';
import { LocationSelectOptions } from '../../components/domain/LocationSelectOptions';
import { VerificationBadge } from '../../components/domain/VerificationBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { ScrollReveal, SkeletonAthleteCard } from '../../components/ui/Motion';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import {
  AGE_CATEGORIES,
  MINYA_LOCATION_MAP,
  SPORTS_CATALOG,
  SPORTS_MAP,
  VERIFICATION_TIERS,
} from '../../data/taxonomy';
import { usePrefersReducedMotion } from '../../hooks/useMotion';
import type { SportId, VerificationTier } from '../../types/domain';
import { getVisibleAthleteData } from '../../utils/privacy';

type SortOption = 'rating' | 'views' | 'youngest' | 'verified';

const VERIFY_RANK: Record<VerificationTier, number> = {
  field_verified: 3,
  coach_verified: 2,
  unverified: 1,
};

export const TalentsPage: React.FC = () => {
  const { lang, t, pick } = useI18n();
  const {
    athletes,
    activeRole,
    activeUserId,
    favoriteIds,
    toggleFavorite,
    savedFilterPresets,
    saveFilterPreset,
    removeFilterPreset,
    pushToast,
  } = useAppState();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const reducedMotion = usePrefersReducedMotion();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isTransitioning, setIsTransitioning] = useState(false);

  const query = searchParams.get('q') ?? '';
  const sportFilter = searchParams.get('sport') ?? 'all';
  const positionFilter = searchParams.get('position') ?? 'all';
  const locationFilter = searchParams.get('location') ?? 'all';
  const ageFilter = searchParams.get('age') ?? 'all';
  const verifyFilter = searchParams.get('verify') ?? 'all';
  const sideFilter = searchParams.get('side') ?? 'all';
  const minRating = Number(searchParams.get('minRating') ?? '0');
  const sortBy = (searchParams.get('sort') as SortOption) || 'rating';

  const triggerBriefSkeleton = () => {
    if (reducedMotion) return;
    setIsTransitioning(true);
    window.setTimeout(() => setIsTransitioning(false), 200);
  };

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === '0') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key === 'sport') {
      next.delete('position');
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    triggerBriefSkeleton();
    setSearchParams({}, { replace: true });
  };

  const handleViewSwitch = (mode: 'grid' | 'list') => {
    if (mode === viewMode) return;
    triggerBriefSkeleton();
    setViewMode(mode);
  };

  const handleSavePreset = () => {
    const qs = searchParams.toString();
    const parts: string[] = [];
    if (sportFilter !== 'all' && SPORTS_MAP[sportFilter as SportId]) {
      parts.push(pick(SPORTS_MAP[sportFilter as SportId].name));
    }
    if (locationFilter !== 'all' && MINYA_LOCATION_MAP[locationFilter as keyof typeof MINYA_LOCATION_MAP]) {
      parts.push(pick(MINYA_LOCATION_MAP[locationFilter as keyof typeof MINYA_LOCATION_MAP].name));
    }
    if (ageFilter !== 'all') parts.push(ageFilter);
    if (minRating > 0) parts.push(`${minRating}+`);
    const label = parts.length > 0 ? parts.join(' • ') : t.talentsEnhanced.chipAll;
    saveFilterPreset(label, qs);
    pushToast({
      tone: 'success',
      title: t.talentsEnhanced.presetSaved,
      description: label,
    });
  };

  const availablePositions = useMemo(() => {
    if (sportFilter !== 'all' && SPORTS_MAP[sportFilter as SportId]) {
      return SPORTS_MAP[sportFilter as SportId].positions;
    }
    return [];
  }, [sportFilter]);

  const filteredAthletes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = athletes.filter((ath) => {
      const visible = getVisibleAthleteData(ath, activeRole, activeUserId, lang);
      if (sportFilter !== 'all' && ath.sportId !== sportFilter) return false;
      if (locationFilter !== 'all' && ath.locationId !== locationFilter) return false;
      if (ageFilter !== 'all' && ath.ageCategory !== ageFilter) return false;
      if (verifyFilter !== 'all' && ath.verificationTier !== verifyFilter) return false;
      if (sideFilter !== 'all' && ath.dominantSide !== sideFilter) return false;
      if (ath.overallRating < minRating) return false;

      if (positionFilter !== 'all') {
        const posText = `${ath.position.ar} ${ath.position.en}`.toLowerCase();
        if (!posText.includes(positionFilter.toLowerCase())) return false;
      }

      if (q) {
        const loc = MINYA_LOCATION_MAP[ath.locationId];
        const sport = SPORTS_MAP[ath.sportId];
        const haystack = [
          visible.displayName,
          ath.position.ar,
          ath.position.en,
          ath.clubOrCenter.ar,
          ath.clubOrCenter.en,
          loc.name.ar,
          loc.name.en,
          sport.name.ar,
          sport.name.en,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'views') return b.profileViews - a.profileViews;
      if (sortBy === 'youngest') return a.age - b.age;
      if (sortBy === 'verified') {
        const diff = VERIFY_RANK[b.verificationTier] - VERIFY_RANK[a.verificationTier];
        return diff !== 0 ? diff : b.overallRating - a.overallRating;
      }
      return b.overallRating - a.overallRating;
    });
  }, [
    athletes,
    activeRole,
    activeUserId,
    lang,
    query,
    sportFilter,
    positionFilter,
    locationFilter,
    ageFilter,
    verifyFilter,
    sideFilter,
    minRating,
    sortBy,
  ]);

  const applyQuickChip = (chip: 'all' | 'field' | 'football' | 'u17' | 'top') => {
    triggerBriefSkeleton();
    const next = new URLSearchParams();
    if (chip === 'field') next.set('verify', 'field_verified');
    if (chip === 'football') next.set('sport', 'football');
    if (chip === 'u17') next.set('age', 'U17');
    if (chip === 'top') next.set('minRating', '85');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="text-start space-y-1">
          <h1 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            {t.talentsPage.title}
          </h1>
          <p className="text-sm text-[#475569]">{t.talentsPage.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/passport">
            <Button size="sm" variant="secondary" leadingIcon={<IdCard className="h-4 w-4" />}>
              {t.talentsEnhanced.viewPassport}
            </Button>
          </Link>
          <Button
            size="sm"
            variant={viewMode === 'grid' ? 'primary' : 'outline'}
            onClick={() => handleViewSwitch('grid')}
            leadingIcon={<LayoutGrid className="h-4 w-4" />}
          >
            {t.talentsPage.gridView}
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'list' ? 'primary' : 'outline'}
            onClick={() => handleViewSwitch('list')}
            leadingIcon={<List className="h-4 w-4" />}
          >
            {t.talentsPage.listView}
          </Button>
        </div>
      </div>

      {/* Quick Filter Chips & Saved Presets */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 font-semibold text-[#475569]">
          <Sparkles className="h-3.5 w-3.5 text-[#047857]" />
          {t.talentsEnhanced.quickFiltersLabel}
        </span>
        {[
          { id: 'all' as const, label: t.talentsEnhanced.chipAll, active: searchParams.toString() === '' },
          { id: 'field' as const, label: t.talentsEnhanced.chipFieldVerified, active: verifyFilter === 'field_verified' },
          { id: 'football' as const, label: t.talentsEnhanced.chipFootball, active: sportFilter === 'football' },
          { id: 'u17' as const, label: t.talentsEnhanced.chipUnder18, active: ageFilter === 'U17' },
          { id: 'top' as const, label: t.talentsEnhanced.chipTopRated, active: minRating === 85 },
        ].map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => applyQuickChip(chip.id)}
            className={`rounded-full border px-3 py-1 font-medium transition-colors cursor-pointer ${
              chip.active
                ? 'border-[#047857] bg-[#047857] text-white'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#047857]/50 hover:text-[#0F172A]'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {savedFilterPresets.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-[#475569]">
            <Bookmark className="h-3.5 w-3.5 text-[#1D4ED8]" />
            {t.talentsEnhanced.savedPresetsLabel}
          </span>
          {savedFilterPresets.map((preset) => (
            <span
              key={preset.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1D4ED8]/25 bg-[#1D4ED8]/8 px-3 py-1 font-medium text-[#0F2942]"
            >
              <button
                type="button"
                onClick={() => {
                  triggerBriefSkeleton();
                  setSearchParams(new URLSearchParams(preset.queryString), { replace: true });
                }}
                className="hover:underline cursor-pointer"
              >
                {preset.label}
              </button>
              <button
                type="button"
                onClick={() => removeFilterPreset(preset.id)}
                aria-label="Remove preset"
                className="rounded-full p-0.5 text-[#475569] hover:bg-white cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Multi-Facet Filter Bar */}
      <Card elevated>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-3 start-3.5 h-4 w-4 text-[#64748B]" />
              <Input
                value={query}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder={t.talentsPage.searchPlaceholder}
                className="ps-9"
              />
            </div>

            <Select
              value={sportFilter}
              onChange={(e) => updateParam('sport', e.target.value)}
              aria-label={t.talentsPage.sportLabel}
            >
              <option value="all">{t.sports.all}</option>
              {SPORTS_CATALOG.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {pick(sp.name)}
                </option>
              ))}
            </Select>

            <Select
              value={locationFilter}
              onChange={(e) => updateParam('location', e.target.value)}
              aria-label={t.talentsPage.locationLabel}
            >
              <LocationSelectOptions />
            </Select>

            <Select
              value={ageFilter}
              onChange={(e) => updateParam('age', e.target.value)}
              aria-label={t.talentsPage.ageLabel}
            >
              <option value="all">{t.talentsPage.allAges}</option>
              {AGE_CATEGORIES.map((age) => (
                <option key={age} value={age}>
                  {age}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
            <Select
              label={t.talentsPage.positionLabel}
              value={positionFilter}
              onChange={(e) => updateParam('position', e.target.value)}
              disabled={availablePositions.length === 0}
            >
              <option value="all">{t.talentsPage.allPositions}</option>
              {availablePositions.map((pos) => (
                <option key={pos.id} value={pos.name.ar}>
                  {pick(pos.name)}
                </option>
              ))}
            </Select>

            <Select
              label={t.talentsPage.verificationLabel}
              value={verifyFilter}
              onChange={(e) => updateParam('verify', e.target.value)}
            >
              <option value="all">{t.talentsPage.allVerification}</option>
              {VERIFICATION_TIERS.map((tier) => (
                <option key={tier.id} value={tier.id}>
                  {pick(tier.label)}
                </option>
              ))}
            </Select>

            <Select
              label={t.talentsPage.sideLabel}
              value={sideFilter}
              onChange={(e) => updateParam('side', e.target.value)}
            >
              <option value="all">{t.talentsPage.allSides}</option>
              <option value="right">{t.athleteCard.right}</option>
              <option value="left">{t.athleteCard.left}</option>
              <option value="both">{t.athleteCard.both}</option>
            </Select>

            <div className="flex flex-col gap-1.5 text-start">
              <div className="flex items-center justify-between text-xs font-medium text-[#0F172A]">
                <span>{t.talentsPage.minRatingLabel}</span>
                <span className="font-bold text-[#047857] tabular-nums">{minRating}+</span>
              </div>
              <input
                type="range"
                min={0}
                max={90}
                step={5}
                value={minRating}
                onChange={(e) => updateParam('minRating', e.target.value)}
                className="h-10 w-full accent-[#047857] cursor-pointer"
              />
            </div>

            <Select
              label={t.talentsPage.sortLabel}
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value)}
            >
              <option value="rating">{t.talentsPage.sortRating}</option>
              <option value="verified">{t.talentsPage.sortVerified}</option>
              <option value="views">{t.talentsPage.sortViews}</option>
              <option value="youngest">{t.talentsPage.sortYoungest}</option>
            </Select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3 text-xs">
            <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
              <SlidersHorizontal className="h-4 w-4 text-[#047857]" />
              <span className="tabular-nums">{filteredAthletes.length}</span>
              <span>{t.talentsPage.resultsCount}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleSavePreset}
                leadingIcon={<Bookmark className="h-3.5 w-3.5" />}
              >
                {t.talentsEnhanced.savePreset}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={resetFilters}
                leadingIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                {t.talentsPage.resetFilters}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {isTransitioning ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <SkeletonAthleteCard key={i} />
          ))}
        </div>
      ) : filteredAthletes.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="font-heading text-lg font-bold text-[#0F172A]">
              {t.talentsPage.emptyTitle}
            </p>
            <p className="text-sm text-[#475569]">{t.talentsPage.emptyBody}</p>
            <Button variant="outline" onClick={resetFilters}>
              {t.talentsPage.resetFilters}
            </Button>
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredAthletes.map((athlete, idx) => (
            <ScrollReveal key={athlete.id} delayMs={Math.min(idx * 45, 270)}>
              <AthletePreviewCard
                athlete={athlete}
                onInspect={(a) => navigate(`/talents/${a.id}`)}
              />
            </ScrollReveal>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAthletes.map((athlete, idx) => {
            const visible = getVisibleAthleteData(athlete, activeRole, activeUserId, lang);
            const loc = MINYA_LOCATION_MAP[visible.locationId];
            const sport = SPORTS_MAP[visible.sportId];
            const saved = favoriteIds.includes(athlete.id);

            return (
              <ScrollReveal key={athlete.id} delayMs={Math.min(idx * 35, 210)}>
                <Card elevated interactive>
                  <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4 text-start">
                      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2942] to-[#1D4ED8] text-white">
                        <span className="text-lg font-bold leading-none tabular-nums">
                          {visible.overallRating}
                        </span>
                        <span className="text-[9px] text-white/75">OVR</span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-heading text-base font-bold text-[#0F172A]">
                            {visible.displayName}
                          </h3>
                          {visible.isMinor && (
                            <Badge tone="amber" icon={<Shield className="h-3 w-3" />}>
                              {athlete.ageCategory}
                            </Badge>
                          )}
                          <VerificationBadge tier={visible.verificationTier} />
                        </div>
                        <p className="text-xs text-[#475569]">
                          {pick(sport.name)} • {pick(visible.position)} • {visible.ageLabel} •{' '}
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-[#047857]" />
                            {pick(loc.name)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                      <span className="hidden md:inline-flex items-center gap-1 text-xs text-[#475569] me-1 tabular-nums">
                        <Eye className="h-3.5 w-3.5" />
                        {visible.profileViews}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          toggleFavorite(athlete.id);
                          pushToast({
                            tone: saved ? 'info' : 'success',
                            title: saved
                              ? t.athleteCard.favoriteAdd
                              : t.athleteCard.favoriteSaved,
                            description: visible.displayName,
                          });
                        }}
                        className={`rounded-xl border p-2 cursor-pointer transition-colors ${
                          saved
                            ? 'border-[#DC2626]/30 bg-[#DC2626]/10 text-[#DC2626]'
                            : 'border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                      </button>
                      <Link to={`/talents/${athlete.id}/passport`}>
                        <Button size="sm" variant="outline" leadingIcon={<IdCard className="h-3.5 w-3.5" />}>
                          {t.talentsEnhanced.viewPassport}
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => navigate(`/talents/${athlete.id}`)}
                      >
                        {t.athleteCard.inspectPrivacy}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
};
