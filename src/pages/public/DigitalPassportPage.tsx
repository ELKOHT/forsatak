import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Copy,
  Eye,
  IdCard,
  Info,
  MapPin,
  Medal,
  Printer,
  Shield,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PerformanceTrendChart } from '../../components/domain/PerformanceTrendChart';
import { SkillRadarChart } from '../../components/domain/SkillRadarChart';
import { VerificationBadge } from '../../components/domain/VerificationBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Select } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { AnimatedCounter, AnimatedProgressBar, ScrollReveal } from '../../components/ui/Motion';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import {
  getAthleteAchievements,
  getAthletePassportId,
  getAthleteProgressHistory,
} from '../../data/athleteEnrichment';
import { MINYA_LOCATION_MAP, SPORTS_MAP } from '../../data/taxonomy';
import type { SkillMetrics } from '../../types/domain';
import { getVisibleAthleteData } from '../../utils/privacy';

const SKILL_KEYS: (keyof SkillMetrics)[] = [
  'speed',
  'stamina',
  'technique',
  'tactics',
  'teamwork',
  'discipline',
];

/**
 * Deterministic decorative verification SVG matrix (represents a local demo passport stamp).
 */
const PassportQrGraphic: React.FC<{ seed: string }> = ({ seed }) => {
  const cells = useMemo(() => {
    const grid: boolean[] = [];
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 9973;
    }
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isCorner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
        grid.push(isCorner || ((hash + r * 13 + c * 7) % 3 !== 0));
      }
    }
    return grid;
  }, [seed]);

  return (
    <svg
      viewBox="0 0 70 70"
      className="h-16 w-16 rounded-xl bg-white p-1.5 shadow-sm"
      aria-hidden="true"
    >
      {cells.map((filled, idx) => {
        const r = Math.floor(idx / 7);
        const c = idx % 7;
        return filled ? (
          <rect
            key={idx}
            x={c * 10 + 1}
            y={r * 10 + 1}
            width={8}
            height={8}
            rx={1.5}
            fill="#0F2942"
          />
        ) : null;
      })}
    </svg>
  );
};

export const DigitalPassportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { lang, t, pick, isRTL } = useI18n();
  const { athletes, activeRole, activeUserId, pushToast } = useAppState();

  const athlete = athletes.find((a) => a.id === id) ?? athletes[0];
  const view = getVisibleAthleteData(athlete, activeRole, activeUserId, lang);
  const location = MINYA_LOCATION_MAP[view.locationId];
  const sport = SPORTS_MAP[view.sportId];
  const passportId = getAthletePassportId(athlete);
  const achievements = getAthleteAchievements(athlete);
  const progressHistory = getAthleteProgressHistory(athlete);
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/talents/${athlete.id}/passport`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback if clipboard API unavailable
    }
    pushToast({
      tone: 'success',
      title: t.passportPage.shareCopied,
      description: passportId,
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Top Bar: Back + Athlete Passport Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/talents/${athlete.id}`}>
            <Button variant="ghost" size="sm" leadingIcon={<BackIcon className="h-4 w-4" />}>
              {t.passportPage.openFullProfile}
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto sm:min-w-[280px]">
          <Select
            aria-label={t.passportPage.selectAthleteLabel}
            value={athlete.id}
            onChange={(e) => navigate(`/talents/${e.target.value}/passport`)}
          >
            {athletes.map((ath) => {
              const v = getVisibleAthleteData(ath, activeRole, activeUserId, lang);
              return (
                <option key={ath.id} value={ath.id}>
                  {v.displayName} — {pick(SPORTS_MAP[ath.sportId].name)} ({ath.overallRating})
                </option>
              );
            })}
          </Select>
        </div>
      </div>

      {/* OFFICIAL DIGITAL SPORTS PASSPORT CARD */}
      <section className="relative overflow-hidden rounded-3xl border border-[#1D4ED8]/30 bg-gradient-to-br from-[#0A192F] via-[#0F2942] to-[#064E3B] p-6 text-white shadow-2xl sm:p-10">
        <div className="pointer-events-none absolute -top-24 end-10 h-64 w-64 rounded-full bg-[#1D4ED8]/30 blur-3xl animate-pulse-glow" />
        <div className="pointer-events-none absolute -bottom-24 start-12 h-64 w-64 rounded-full bg-[#10B981]/20 blur-3xl animate-pulse-glow" />

        <div className="relative z-10 space-y-8">
          {/* Passport Top Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
            <div className="flex items-center gap-3 text-start">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 border border-white/20">
                <IdCard className="h-6 w-6 text-[#34D399]" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#34D399]">{t.passportPage.badge}</p>
                <h1 className="font-heading text-xl font-extrabold sm:text-2xl">
                  {t.passportPage.title}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopyLink}
                leadingIcon={<Copy className="h-3.5 w-3.5" />}
                className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                {t.passportPage.sharePassport}
              </Button>
              <Button
                size="sm"
                variant="amber"
                onClick={() => setPrintPreviewOpen(true)}
                leadingIcon={<Printer className="h-3.5 w-3.5" />}
              >
                {t.passportPage.printPassport}
              </Button>
            </div>
          </div>

          {/* Passport Credential Body */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Athlete Identity + OVR */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center lg:col-span-8 text-start">
              <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-3xl border-2 border-[#34D399]/50 bg-gradient-to-br from-[#047857] to-[#1D4ED8] shadow-xl">
                <span className="font-heading text-4xl font-extrabold leading-none">
                  <AnimatedCounter value={view.overallRating} durationMs={850} />
                </span>
                <span className="mt-1 text-[10px] font-bold tracking-widest text-white/85">
                  OVR INDEX
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">
                    {view.displayName}
                  </h2>
                  {view.isMinor && (
                    <Badge tone="amber" icon={<Shield className="h-3.5 w-3.5" />}>
                      {t.privacy.minorShield}
                    </Badge>
                  )}
                </div>

                <p className="text-sm font-medium text-white/85">
                  {pick(sport.name)} • {pick(view.position)} • {view.ageLabel}
                  {view.birthYearVisible && ` • ${t.privacy.birthYearPrefix} ${view.birthYearVisible}`}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <VerificationBadge tier={view.verificationTier} />
                  <Badge tone="slate" icon={<MapPin className="h-3 w-3" />}>
                    {pick(location.name)} ({t.locationTypes[location.type]})
                  </Badge>
                </div>
              </div>
            </div>

            {/* Passport Serial + QR Seal */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs lg:col-span-4 text-start">
              <div className="space-y-1.5 min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-white/70">
                  {t.passportPage.passportIdLabel}
                </p>
                <p className="font-mono text-sm font-bold text-[#34D399] truncate">{passportId}</p>
                <p className="text-[11px] text-white/75">{t.passportPage.issuedOrgValue}</p>
              </div>
              <div className="flex flex-col items-center gap-1 shrink-0">
                <PassportQrGraphic seed={passportId} />
                <span className="text-[9px] text-white/70">{t.passportPage.qrVerifyNote}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sports Information Grid */}
      <ScrollReveal>
        <Card elevated>
          <CardHeader className="text-start">
            <h2 className="font-heading text-lg font-bold text-[#0F172A]">
              {t.passportPage.sportInfoTitle}
            </h2>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 text-start">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5">
              <p className="text-xs text-[#475569]">{t.passportPage.clubAffiliation}</p>
              <p className="mt-1 text-sm font-bold text-[#0F172A]">{pick(view.clubOrCenter)}</p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5">
              <p className="text-xs text-[#475569]">{t.talentsPage.sportLabel}</p>
              <p className="mt-1 text-sm font-bold text-[#0F172A]">{pick(sport.name)}</p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5">
              <p className="text-xs text-[#475569]">{t.talentsPage.positionLabel}</p>
              <p className="mt-1 text-sm font-bold text-[#0F172A]">{pick(view.position)}</p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5">
              <p className="text-xs text-[#475569]">{t.passportPage.dominantSide}</p>
              <p className="mt-1 text-sm font-bold text-[#0F172A]">
                {t.athleteCard[view.dominantSide]}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5">
              <p className="text-xs text-[#475569]">{t.passportPage.ageBracket}</p>
              <p className="mt-1 text-sm font-bold text-[#047857]">{athlete.ageCategory}</p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5">
              <p className="text-xs text-[#475569]">{t.passportPage.viewsCount}</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-[#0F172A] tabular-nums">
                <Eye className="h-4 w-4 text-[#1D4ED8]" />
                <AnimatedCounter value={view.profileViews} durationMs={750} />
              </p>
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Skills Breakdown & Radar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-6">
          <Card elevated className="h-full">
            <CardHeader className="text-start">
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {t.passportPage.skillsBreakdownTitle}
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              {SKILL_KEYS.map((key, idx) => (
                <div key={key} className="space-y-1.5 text-start">
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span className="text-[#0F172A]">{t.skills[key]}</span>
                    <span className="text-[#047857] tabular-nums">{view.skills[key]} / 100</span>
                  </div>
                  <AnimatedProgressBar
                    value={view.skills[key]}
                    delayMs={idx * 70}
                    barClassName={
                      idx % 2 === 0
                        ? 'bg-gradient-to-r from-[#047857] to-[#10B981]'
                        : 'bg-gradient-to-r from-[#0F2942] to-[#1D4ED8]'
                    }
                  />
                </div>
              ))}

              {/* Physical Benchmarks Mini Strip */}
              <div className="mt-6 grid grid-cols-3 gap-2.5 border-t border-[#E2E8F0] pt-4 text-center">
                <div className="rounded-xl bg-[#EEF3F0]/70 p-3">
                  <p className="text-[11px] text-[#475569]">{t.athleteCard.height}</p>
                  <p className="mt-0.5 font-heading text-base font-bold text-[#0F172A] tabular-nums">
                    {view.benchmarks.heightCm} {t.athleteCard.cm}
                  </p>
                </div>
                <div className="rounded-xl bg-[#EEF3F0]/70 p-3">
                  <p className="text-[11px] text-[#475569]">{t.athleteCard.weight}</p>
                  <p className="mt-0.5 font-heading text-base font-bold text-[#0F172A] tabular-nums">
                    {view.benchmarks.weightKg} {t.athleteCard.kg}
                  </p>
                </div>
                <div className="rounded-xl bg-[#EEF3F0]/70 p-3">
                  <p className="text-[11px] text-[#475569]">
                    {view.benchmarks.sprint30mSec
                      ? t.athleteCard.sprint30m
                      : t.athleteProfilePage.enduranceLabel}
                  </p>
                  <p className="mt-0.5 font-heading text-base font-bold text-[#047857] tabular-nums">
                    {view.benchmarks.sprint30mSec
                      ? `${view.benchmarks.sprint30mSec} ${t.athleteCard.sec}`
                      : `${view.benchmarks.enduranceScore ?? 85}/100`}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delayMs={90} className="lg:col-span-6">
          <Card elevated className="h-full">
            <CardHeader className="text-start">
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {t.athleteProfilePage.radarTitle}
              </h2>
            </CardHeader>
            <CardContent className="flex justify-center py-6">
              <SkillRadarChart skills={view.skills} primaryLabel={view.displayName} size={320} />
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Achievements + Progress Trajectory */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-5">
          <Card elevated className="h-full">
            <CardHeader className="flex items-center gap-2 text-start">
              <Medal className="h-5 w-5 text-[#D97706]" />
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {t.passportPage.achievementsTitle}
              </h2>
            </CardHeader>
            <CardContent className="space-y-3 text-start">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5 transition-colors hover:border-[#047857]/40"
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      ach.tier === 'gold'
                        ? 'bg-[#D97706]/15 text-[#B45309]'
                        : ach.tier === 'badge'
                        ? 'bg-[#047857]/12 text-[#047857]'
                        : 'bg-[#1D4ED8]/12 text-[#1D4ED8]'
                    }`}
                  >
                    <Award className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#0F172A]">{pick(ach.title)}</p>
                    <p className="text-xs text-[#475569]">
                      {pick(ach.competition)} • <span className="tabular-nums">{ach.year}</span>
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delayMs={100} className="lg:col-span-7">
          <Card elevated className="h-full">
            <CardHeader className="flex items-center gap-2 text-start">
              <TrendingUp className="h-5 w-5 text-[#047857]" />
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {t.passportPage.progressTitle}
              </h2>
            </CardHeader>
            <CardContent>
              <PerformanceTrendChart milestones={progressHistory} />
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Simulation Integrity Footnote */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 text-xs text-[#475569] text-start">
        <Info className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-0.5" />
        <span>{t.passportPage.simulationFootnote}</span>
      </div>

      {/* Print / Card Preview Modal */}
      <Modal
        open={printPreviewOpen}
        onClose={() => setPrintPreviewOpen(false)}
        title={t.passportPage.printPassport}
        description={passportId}
      >
        <div className="space-y-4 text-start">
          <div className="rounded-2xl border border-[#E2E8F0] bg-gradient-to-br from-[#0F2942] to-[#1D4ED8] p-5 text-white space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-heading text-base font-bold">{view.displayName}</span>
              <Badge tone="emerald" icon={<CheckCircle2 className="h-3 w-3" />}>
                {view.overallRating} OVR
              </Badge>
            </div>
            <p className="text-xs text-white/85">
              {pick(sport.name)} • {pick(view.position)} • {pick(location.name)}
            </p>
            <p className="font-mono text-xs text-[#34D399]">{passportId}</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#475569]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#047857]" />
            <span>{t.passportPage.printNote}</span>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPrintPreviewOpen(false)}>
              {t.showcase.close}
            </Button>
            <Button
              variant="primary"
              leadingIcon={<Printer className="h-4 w-4" />}
              onClick={() => {
                setPrintPreviewOpen(false);
                window.print();
              }}
            >
              {t.passportPage.printPassport}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
