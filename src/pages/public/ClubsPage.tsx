import React, { useMemo, useState } from 'react';
import { Building2, Calendar, CheckCircle2, MapPin, Search, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LocationSelectOptions } from '../../components/domain/LocationSelectOptions';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { ScrollReveal } from '../../components/ui/Motion';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { MINYA_LOCATION_MAP, SPORTS_CATALOG, SPORTS_MAP } from '../../data/taxonomy';

export const ClubsPage: React.FC = () => {
  const { t, pick } = useI18n();
  const { clubs, opportunities } = useAppState();

  const [query, setQuery] = useState('');
  const [locationId, setLocationId] = useState('all');
  const [sportId, setSportId] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clubs.filter((club) => {
      if (locationId !== 'all' && club.locationId !== locationId) return false;
      if (sportId !== 'all' && !club.sports.includes(sportId as typeof club.sports[number])) {
        return false;
      }
      if (verifiedOnly && !club.verified) return false;
      if (q) {
        const text = `${club.name.ar} ${club.name.en} ${club.description.ar} ${club.description.en}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [clubs, query, locationId, sportId, verifiedOnly]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="text-start space-y-1">
        <h1 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          {t.clubsPage.title}
        </h1>
        <p className="text-sm text-[#475569]">{t.clubsPage.subtitle}</p>
      </div>

      {/* Filters */}
      <Card elevated>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-3 start-3.5 h-4 w-4 text-[#64748B]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.clubsPage.searchPlaceholder}
              className="ps-9"
            />
          </div>
          <div className="md:col-span-3">
            <Select value={locationId} onChange={(e) => setLocationId(e.target.value)}>
              <LocationSelectOptions />
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select value={sportId} onChange={(e) => setSportId(e.target.value)}>
              <option value="all">{t.sports.all}</option>
              {SPORTS_CATALOG.map((s) => (
                <option key={s.id} value={s.id}>
                  {pick(s.name)}
                </option>
              ))}
            </Select>
          </div>
          <label className="md:col-span-2 flex h-10 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#EEF3F0]/60 px-3 text-sm font-medium text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-[#047857]"
            />
            <span>{t.clubsPage.verifiedOnly}</span>
          </label>
        </CardContent>
      </Card>

      {/* Clubs Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((club, idx) => {
          const loc = MINYA_LOCATION_MAP[club.locationId];
          const activeTrials = opportunities.filter(
            (o) => o.clubId === club.id && o.status !== 'closed'
          ).length;

          return (
            <ScrollReveal key={club.id} delayMs={idx * 65}>
              <Card elevated interactive className="flex h-full flex-col justify-between">
              <CardContent className="space-y-4 text-start">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0F2942] text-white">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-heading text-base font-bold text-[#0F172A]">
                        {pick(club.name)}
                      </h2>
                      <p className="text-xs text-[#475569]">{t.clubsPage.types[club.type]}</p>
                    </div>
                  </div>
                  <Badge
                    tone={club.verified ? 'emerald' : 'slate'}
                    icon={club.verified ? <CheckCircle2 className="h-3.5 w-3.5" /> : undefined}
                  >
                    {club.verified ? t.clubsPage.verifiedClub : t.clubsPage.pendingClub}
                  </Badge>
                </div>

                <p className="text-sm leading-relaxed text-[#475569] line-clamp-2">
                  {pick(club.description)}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {club.sports.map((sp) => (
                    <Badge key={sp} tone="navy">
                      {pick(SPORTS_MAP[sp].name)}
                    </Badge>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#EEF3F0]/60 p-3 text-xs text-[#0F172A]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#047857]" />
                    <span className="tabular-nums font-semibold">{club.coachesCount}</span>{' '}
                    {t.clubsPage.coachesLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#D97706]" />
                    <span className="tabular-nums font-semibold">{activeTrials}</span>{' '}
                    {t.clubsPage.activeTrialsLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                  <span className="inline-flex items-center gap-1 text-xs text-[#475569]">
                    <MapPin className="h-3.5 w-3.5 text-[#047857]" />
                    {pick(loc.name)}
                  </span>
                  <Link to={`/clubs/${club.id}`}>
                    <Button size="sm" variant="outline">
                      {t.clubsPage.viewProfile}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
};
