import React, { useMemo } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LocationSelectOptions } from '../../components/domain/LocationSelectOptions';
import { OpportunityPreviewCard } from '../../components/domain/OpportunityPreviewCard';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { ScrollReveal } from '../../components/ui/Motion';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { AGE_CATEGORIES, SPORTS_CATALOG } from '../../data/taxonomy';
import type { AgeCategory } from '../../types/domain';

export const OpportunitiesPage: React.FC = () => {
  const { t, pick } = useI18n();
  const { opportunities } = useAppState();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') ?? '';
  const sportFilter = searchParams.get('sport') ?? 'all';
  const locationFilter = searchParams.get('location') ?? 'all';
  const ageFilter = searchParams.get('age') ?? 'all';
  const statusFilter = searchParams.get('status') ?? 'all';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => setSearchParams({}, { replace: true });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return opportunities.filter((opp) => {
      if (sportFilter !== 'all' && opp.sportId !== sportFilter) return false;
      if (locationFilter !== 'all' && opp.locationId !== locationFilter) return false;
      if (ageFilter !== 'all' && !opp.ageCategories.includes(ageFilter as AgeCategory)) {
        return false;
      }
      if (statusFilter !== 'all' && opp.status !== statusFilter) return false;
      if (q) {
        const text = `${opp.title.ar} ${opp.title.en} ${opp.clubName.ar} ${opp.clubName.en}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [opportunities, query, sportFilter, locationFilter, ageFilter, statusFilter]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="text-start space-y-1">
        <h1 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          {t.opportunitiesPage.title}
        </h1>
        <p className="text-sm text-[#475569]">{t.opportunitiesPage.subtitle}</p>
      </div>

      {/* Filters */}
      <Card elevated>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-3 start-3.5 h-4 w-4 text-[#64748B]" />
              <Input
                value={query}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder={t.opportunitiesPage.searchPlaceholder}
                className="ps-9"
              />
            </div>

            <Select value={sportFilter} onChange={(e) => updateParam('sport', e.target.value)}>
              <option value="all">{t.sports.all}</option>
              {SPORTS_CATALOG.map((s) => (
                <option key={s.id} value={s.id}>
                  {pick(s.name)}
                </option>
              ))}
            </Select>

            <Select value={locationFilter} onChange={(e) => updateParam('location', e.target.value)}>
              <LocationSelectOptions />
            </Select>

            <Select value={ageFilter} onChange={(e) => updateParam('age', e.target.value)}>
              <option value="all">{t.talentsPage.allAges}</option>
              {AGE_CATEGORIES.map((age) => (
                <option key={age} value={age}>
                  {age}
                </option>
              ))}
            </Select>

            <Select value={statusFilter} onChange={(e) => updateParam('status', e.target.value)}>
              <option value="all">{t.opportunitiesPage.allStatuses}</option>
              <option value="open">{t.opportunityCard.open}</option>
              <option value="closing_soon">{t.opportunityCard.closing_soon}</option>
              <option value="closed">{t.opportunityCard.closed}</option>
            </Select>
          </div>

          <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-xs">
            <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
              <SlidersHorizontal className="h-4 w-4 text-[#047857]" />
              <span className="tabular-nums">{filtered.length}</span>
              <span>{t.opportunitiesPage.resultsCount}</span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={resetFilters}
              leadingIcon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              {t.talentsPage.resetFilters}
            </Button>
          </div>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="font-heading text-lg font-bold text-[#0F172A]">
              {t.opportunitiesPage.emptyTitle}
            </p>
            <p className="text-sm text-[#475569]">{t.opportunitiesPage.emptyBody}</p>
            <Button variant="outline" onClick={resetFilters}>
              {t.talentsPage.resetFilters}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((opp, idx) => (
            <ScrollReveal key={opp.id} delayMs={idx * 55}>
              <OpportunityPreviewCard
                opportunity={opp}
                onAction={(o) => navigate(`/opportunities/${o.id}`)}
              />
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
};
