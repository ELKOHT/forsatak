import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { OpportunityPreviewCard } from '../../components/domain/OpportunityPreviewCard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { MINYA_LOCATION_MAP, SPORTS_MAP } from '../../data/taxonomy';

export const ClubDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, pick, isRTL } = useI18n();
  const { clubs, opportunities } = useAppState();

  const club = clubs.find((c) => c.id === id) ?? clubs[0];
  const loc = MINYA_LOCATION_MAP[club.locationId];
  const clubTrials = opportunities.filter((o) => o.clubId === club.id);
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <Link to="/clubs">
        <Button variant="ghost" size="sm" leadingIcon={<BackIcon className="h-4 w-4" />}>
          {t.clubDetailPage.backToClubs}
        </Button>
      </Link>

      {/* Club Header */}
      <Card elevated className="overflow-hidden">
        <div className="bg-[#0F2942] p-6 text-white sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4 text-start">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-white">
                <Building2 className="h-7 w-7" />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-heading text-2xl font-extrabold">{pick(club.name)}</h1>
                  <Badge
                    tone={club.verified ? 'emerald' : 'slate'}
                    icon={club.verified ? <CheckCircle2 className="h-3.5 w-3.5" /> : undefined}
                  >
                    {club.verified ? t.clubsPage.verifiedClub : t.clubsPage.pendingClub}
                  </Badge>
                </div>
                <p className="text-sm text-white/80">
                  {t.clubsPage.types[club.type]} • {t.clubDetailPage.foundedLabel}:{' '}
                  <span className="tabular-nums">{club.foundedYear}</span>
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs text-white/75">
                  <MapPin className="h-3.5 w-3.5 text-[#34D399]" />
                  {pick(loc.name)} — {pick(club.address)}
                </p>
              </div>
            </div>
          </div>
        </div>
        <CardContent className="space-y-4 text-start">
          <p className="text-sm leading-relaxed text-[#0F172A]">{pick(club.description)}</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#475569]">
              {t.clubDetailPage.sportsOffered}:
            </span>
            {club.sports.map((sp) => (
              <Badge key={sp} tone="emerald">
                {pick(SPORTS_MAP[sp].name)}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Facilities */}
        <Card elevated className="lg:col-span-6">
          <CardHeader className="text-start">
            <h2 className="font-heading text-lg font-bold text-[#0F172A]">
              {t.clubDetailPage.facilitiesTitle}
            </h2>
          </CardHeader>
          <CardContent className="space-y-2.5 text-start">
            {club.facilities.map((fac, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#0F172A]"
              >
                <CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" />
                <span>{pick(fac)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Coaches */}
        <Card elevated className="lg:col-span-6">
          <CardHeader className="text-start">
            <h2 className="font-heading text-lg font-bold text-[#0F172A]">
              {t.clubDetailPage.coachesTitle}
            </h2>
          </CardHeader>
          <CardContent className="space-y-2.5 text-start">
            {club.coaches.map((coach, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-3.5 py-2.5"
              >
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">{pick(coach.name)}</p>
                  <p className="text-xs text-[#475569]">{pick(coach.role)}</p>
                </div>
                <Badge
                  tone={coach.verified ? 'emerald' : 'slate'}
                  icon={coach.verified ? <ShieldCheck className="h-3.5 w-3.5" /> : undefined}
                >
                  {coach.verified ? t.verification.coach_verified : t.verification.unverified}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Club Trials */}
      <div className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
          {t.clubDetailPage.trialsTitle}
        </h2>
        {clubTrials.length === 0 ? (
          <Card>
            <CardContent className="text-center text-sm text-[#475569] py-8">
              {t.clubDetailPage.noTrials}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {clubTrials.map((opp) => (
              <OpportunityPreviewCard
                key={opp.id}
                opportunity={opp}
                onAction={(o) => navigate(`/opportunities/${o.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
