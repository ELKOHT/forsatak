import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  IdCard,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AthletePreviewCard } from '../../components/domain/AthletePreviewCard';
import { DistributionBarChart } from '../../components/domain/DistributionBarChart';
import { LocationSelectOptions } from '../../components/domain/LocationSelectOptions';
import { OpportunityPreviewCard } from '../../components/domain/OpportunityPreviewCard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { AnimatedCounter, ScrollReveal } from '../../components/ui/Motion';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { computeMinyaDistribution } from '../../data/seedData';
import { MINYA_LOCATIONS, SPORTS_CATALOG } from '../../data/taxonomy';

export const HomePage: React.FC = () => {
  const { t, pick, isRTL } = useI18n();
  const { athletes, opportunities, clubs } = useAppState();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [sport, setSport] = useState('all');
  const [locationId, setLocationId] = useState('all');

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const featuredAthletes = useMemo(
    () =>
      [...athletes]
        .filter((a) => a.verificationTier !== 'unverified')
        .sort((a, b) => b.overallRating - a.overallRating)
        .slice(0, 3),
    [athletes]
  );

  const activeTrials = useMemo(
    () => opportunities.filter((o) => o.status !== 'closed').slice(0, 2),
    [opportunities]
  );

  const distributionRows = useMemo(() => computeMinyaDistribution(athletes), [athletes]);
  const openTrialsCount = useMemo(
    () => opportunities.filter((o) => o.status !== 'closed').length,
    [opportunities]
  );

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (sport !== 'all') params.set('sport', sport);
    if (locationId !== 'all') params.set('location', locationId);
    const qs = params.toString();
    navigate(qs ? `/talents?${qs}` : '/talents');
  };

  return (
    <div className="space-y-16 pb-16 overflow-x-clip">
      {/* 1. ANIMATED SPORTS-TECH HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0A192F] via-[#0F2942] to-[#133A63] text-white">
        {/* Animated Background Glow Orbs & Pitch Lines */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-24 start-1/4 h-72 w-72 rounded-full bg-[#1D4ED8]/25 blur-3xl animate-pulse-glow" />
          <div className="absolute -bottom-24 end-1/6 h-80 w-80 rounded-full bg-[#047857]/25 blur-3xl animate-pulse-glow" />
          <svg
            className="absolute inset-0 h-full w-full opacity-[0.07]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern id="fskHeroGrid" width="48" height="48" patternUnits="userSpaceOnUse">
                <path d="M 48 0 L 0 0 0 48" fill="none" stroke="white" strokeWidth="0.8" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#fskHeroGrid)" />
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-18">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 text-start lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#34D399] backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>{t.landing.heroBadge}</span>
              </div>

              <h1 className="font-heading text-3xl font-extrabold leading-tight sm:text-5xl">
                {t.landing.heroTitle}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                {t.landing.heroSubtitle}
              </p>

              {/* Quick Search Jump Form */}
              <form
                onSubmit={handleHeroSearch}
                className="grid grid-cols-1 gap-2.5 rounded-2xl bg-white p-2.5 text-[#0F172A] shadow-2xl sm:grid-cols-2 lg:grid-cols-12"
              >
                <div className="relative sm:col-span-2 lg:col-span-4">
                  <Search className="pointer-events-none absolute top-3 start-3 h-4 w-4 text-[#64748B]" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.landing.heroSearchPlaceholder}
                    className="h-10 w-full rounded-xl bg-[#EEF3F0]/70 ps-9 pe-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]"
                  />
                </div>
                <div className="lg:col-span-3">
                  <select
                    value={sport}
                    onChange={(e) => setSport(e.target.value)}
                    className="h-10 w-full rounded-xl bg-[#EEF3F0]/70 px-3 text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]"
                  >
                    <option value="all">{t.landing.heroAllSports}</option>
                    {SPORTS_CATALOG.map((s) => (
                      <option key={s.id} value={s.id}>
                        {pick(s.name)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="lg:col-span-3">
                  <select
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="h-10 w-full rounded-xl bg-[#EEF3F0]/70 px-2.5 text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]"
                  >
                    <LocationSelectOptions allLabel={t.landing.heroAllLocations} />
                  </select>
                </div>
                <div className="sm:col-span-2 lg:col-span-2">
                  <Button
                    type="submit"
                    variant="primary"
                    className="h-10 w-full px-2.5 text-xs sm:text-sm whitespace-nowrap"
                  >
                    {t.landing.heroSearchCta}
                  </Button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/opportunities">
                  <Button variant="amber" trailingIcon={<ArrowIcon className="h-4 w-4" />}>
                    {t.landing.heroExploreTrialsCta}
                  </Button>
                </Link>
                <Link to="/passport">
                  <Button
                    variant="outline"
                    leadingIcon={<IdCard className="h-4 w-4" />}
                    className="border-[#34D399]/40 bg-[#047857]/25 text-white hover:bg-[#047857]/45 hover:text-white"
                  >
                    {t.landing.viewPassportCta}
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button
                    variant="outline"
                    className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    {t.landing.heroJoinCta}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Column: Floating Sports-Tech Stat Cards */}
            <div className="grid grid-cols-2 gap-3.5 lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs text-start animate-float-slow">
                <Users className="h-6 w-6 text-[#34D399]" />
                <p className="mt-3 font-heading text-3xl font-extrabold">
                  <AnimatedCounter value={athletes.length} />
                </p>
                <p className="mt-1 text-xs text-white/80">{t.landing.statsAthletes}</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs text-start animate-float-reverse">
                <MapPin className="h-6 w-6 text-[#60A5FA]" />
                <p className="mt-3 font-heading text-3xl font-extrabold">
                  <AnimatedCounter value={MINYA_LOCATIONS.length} />
                </p>
                <p className="mt-1 text-xs text-white/80">{t.landing.statsLocations}</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs text-start animate-float-reverse">
                <Calendar className="h-6 w-6 text-[#FBBF24]" />
                <p className="mt-3 font-heading text-3xl font-extrabold">
                  <AnimatedCounter value={openTrialsCount} />
                </p>
                <p className="mt-1 text-xs text-white/80">{t.landing.statsTrials}</p>
              </div>
              <div className="rounded-2xl border border-[#34D399]/30 bg-gradient-to-br from-[#047857]/35 to-[#1D4ED8]/25 p-5 backdrop-blur-xs text-start animate-float-slow">
                <ShieldCheck className="h-6 w-6 text-[#34D399]" />
                <p className="mt-3 font-heading text-3xl font-extrabold">
                  <AnimatedCounter value={100} suffix="%" />
                </p>
                <p className="mt-1 text-xs text-white/85">{t.landing.statsSafety}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FORSAKTAK MISSION & INTRODUCTION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <ScrollReveal>
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-4 text-start lg:col-span-5">
                <Badge tone="navy" icon={<Target className="h-3.5 w-3.5 text-[#1D4ED8]" />}>
                  {t.landing.missionBadge}
                </Badge>
                <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
                  {t.landing.missionTitle}
                </h2>
                <p className="text-sm leading-relaxed text-[#475569] sm:text-base">
                  {t.landing.missionBody}
                </p>
                <div className="pt-1">
                  <Link to="/about">
                    <Button variant="outline" size="sm" trailingIcon={<ArrowIcon className="h-4 w-4" />}>
                      {t.nav.about}
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
                {t.landing.missionPoints.map((pt, idx) => (
                  <ScrollReveal key={idx} delayMs={idx * 90}>
                    <div className="h-full rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-5 text-start transition-all duration-200 hover:-translate-y-0.5 hover:border-[#047857]/40 hover:shadow-md">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2942] to-[#1D4ED8] text-white">
                        {idx === 0 ? (
                          <Compass className="h-5 w-5" />
                        ) : idx === 1 ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <ShieldCheck className="h-5 w-5" />
                        )}
                      </div>
                      <h3 className="mt-4 font-heading text-base font-bold text-[#0F172A]">
                        {pt.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#475569]">{pt.desc}</p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
        <ScrollReveal>
          <div className="flex flex-wrap items-end justify-between gap-3 text-start">
            <div>
              <h2 className="font-heading text-2xl font-bold text-[#0F172A] sm:text-3xl">
                {t.landing.howItWorksTitle}
              </h2>
              <p className="mt-1 text-sm text-[#475569]">{t.landing.howItWorksSub}</p>
            </div>
            <Link to="/about">
              <Button variant="ghost" size="sm" trailingIcon={<ArrowIcon className="h-4 w-4" />}>
                {t.nav.about}
              </Button>
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {t.landing.howItWorksSteps.map((item, idx) => (
            <ScrollReveal key={item.step} delayMs={idx * 110}>
              <Card elevated interactive className="relative h-full overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-[#0F2942] via-[#1D4ED8] to-[#047857]" />
                <CardContent className="space-y-3 text-start">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#047857]/10 font-heading text-base font-extrabold text-[#047857] tabular-nums">
                      {item.step}
                    </span>
                    <ArrowIcon className="h-4 w-4 text-[#94A3B8]" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#0F172A]">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-[#475569]">{item.desc}</p>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 4. FEATURED VERIFIED TALENTS */}
      <section className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6">
        <ScrollReveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="text-start">
              <h2 className="font-heading text-2xl font-bold text-[#0F172A]">
                {t.landing.featuredTalentsTitle}
              </h2>
              <p className="mt-1 text-sm text-[#475569]">{t.landing.featuredTalentsSub}</p>
            </div>
            <Link to="/talents">
              <Button variant="outline" size="sm" trailingIcon={<ArrowIcon className="h-4 w-4" />}>
                {t.landing.viewAllTalents}
              </Button>
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredAthletes.map((athlete, idx) => (
            <ScrollReveal key={athlete.id} delayMs={idx * 100}>
              <AthletePreviewCard
                athlete={athlete}
                onInspect={(a) => navigate(`/talents/${a.id}`)}
              />
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 5. SPORTS CATEGORIES (7 SPORTS EXPLORER) */}
      <section className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6">
        <ScrollReveal>
          <div className="text-start">
            <h2 className="font-heading text-2xl font-bold text-[#0F172A]">
              {t.landing.sportsExploreTitle}
            </h2>
            <p className="mt-1 text-sm text-[#475569]">{t.landing.sportsExploreSub}</p>
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {SPORTS_CATALOG.map((sp, idx) => {
            const count = athletes.filter((a) => a.sportId === sp.id).length;
            return (
              <ScrollReveal key={sp.id} delayMs={idx * 45}>
                <Link
                  to={`/talents?sport=${sp.id}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-start transition-all duration-200 hover:-translate-y-1 hover:border-[#047857] hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#047857]/10 text-[#047857] transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#047857] group-hover:text-white">
                      <Trophy className="h-4 w-4" />
                    </div>
                    <Badge tone={sp.id === 'football' ? 'emerald' : 'navy'} className="tabular-nums">
                      {count}
                    </Badge>
                  </div>
                  <p className="mt-3 font-heading text-sm font-bold text-[#0F172A]">
                    {pick(sp.name)}
                  </p>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* 6. ANIMATED STATISTICS BAND */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <ScrollReveal>
          <div className="rounded-3xl bg-gradient-to-r from-[#0F2942] via-[#133861] to-[#064E3B] p-6 text-white shadow-xl sm:p-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="space-y-1 text-start">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#34D399]">
                  {t.brand.regionTag}
                </p>
                <h2 className="font-heading text-2xl font-extrabold">{t.landing.statsBandTitle}</h2>
              </div>
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                <div className="text-start">
                  <p className="font-heading text-3xl font-extrabold text-[#34D399]">
                    <AnimatedCounter value={athletes.length} />
                  </p>
                  <p className="mt-1 text-xs text-white/80">{t.landing.statsAthletes}</p>
                </div>
                <div className="text-start">
                  <p className="font-heading text-3xl font-extrabold text-[#60A5FA]">
                    <AnimatedCounter value={clubs.length} />
                  </p>
                  <p className="mt-1 text-xs text-white/80">{t.landing.statsVerifiedCoaches}</p>
                </div>
                <div className="text-start">
                  <p className="font-heading text-3xl font-extrabold text-[#FBBF24]">
                    <AnimatedCounter value={MINYA_LOCATIONS.length} />
                  </p>
                  <p className="mt-1 text-xs text-white/80">{t.landing.statsLocations}</p>
                </div>
                <div className="text-start">
                  <p className="font-heading text-3xl font-extrabold text-white">
                    <AnimatedCounter value={openTrialsCount} />
                  </p>
                  <p className="mt-1 text-xs text-white/80">{t.landing.statsTrials}</p>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 7. UPCOMING TRIALS + MINYA GEOGRAPHIC COVERAGE */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="text-start">
                <h2 className="font-heading text-2xl font-bold text-[#0F172A]">
                  {t.landing.upcomingTrialsTitle}
                </h2>
                <p className="mt-1 text-sm text-[#475569]">{t.landing.upcomingTrialsSub}</p>
              </div>
              <Link to="/opportunities">
                <Button variant="outline" size="sm" trailingIcon={<ArrowIcon className="h-4 w-4" />}>
                  {t.landing.viewAllTrials}
                </Button>
              </Link>
            </div>
          </ScrollReveal>
          <div className="space-y-4">
            {activeTrials.map((opp, idx) => (
              <ScrollReveal key={opp.id} delayMs={idx * 100}>
                <OpportunityPreviewCard
                  opportunity={opp}
                  onAction={(o) => navigate(`/opportunities/${o.id}`)}
                />
              </ScrollReveal>
            ))}
          </div>
        </div>

        <ScrollReveal delayMs={120} className="lg:col-span-5 self-start">
          <Card elevated>
            <CardHeader className="text-start">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#047857]" />
                <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                  {t.landing.coverageTitle}
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#475569]">{t.landing.coverageSub}</p>
            </CardHeader>
            <CardContent>
              <DistributionBarChart rows={distributionRows} />
            </CardContent>
          </Card>
        </ScrollReveal>
      </section>

      {/* 8. MINOR PROTECTION CHARTER + DUAL CTA */}
      <section className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#047857]/25 bg-[#047857]/[0.06] p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4 text-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#047857] text-white shadow-sm">
                <Award className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-heading text-xl font-bold text-[#0F172A]">
                  {t.landing.safetyBannerTitle}
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-[#475569]">
                  {t.landing.safetyBannerBody}
                </p>
              </div>
            </div>
            <Link to="/safety" className="shrink-0">
              <Button variant="primary" trailingIcon={<ArrowIcon className="h-4 w-4" />}>
                {t.landing.safetyBannerCta}
              </Button>
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={80}>
          <div className="rounded-3xl border border-[#1D4ED8]/20 bg-gradient-to-br from-[#0F2942] to-[#1D4ED8] p-6 text-white shadow-lg sm:p-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-2 text-start">
                <h2 className="font-heading text-2xl font-extrabold">{t.landing.ctaTitle}</h2>
                <p className="text-sm leading-relaxed text-white/85">{t.landing.ctaSubtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link to="/auth">
                  <Button variant="amber" size="lg" leadingIcon={<Building2 className="h-4 w-4" />}>
                    {t.landing.ctaAthleteBtn}
                  </Button>
                </Link>
                <Link to="/talents">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                    trailingIcon={<ArrowIcon className="h-4 w-4" />}
                  >
                    {t.landing.ctaScoutBtn}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
