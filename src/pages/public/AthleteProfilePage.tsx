import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Heart,
  IdCard,
  MapPin,
  Medal,
  Pause,
  Play,
  Send,
  Shield,
  ShieldCheck,
  TrendingUp,
  Video,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PerformanceTrendChart } from '../../components/domain/PerformanceTrendChart';
import { PrivacyMaskedField } from '../../components/domain/PrivacyMaskedField';
import { SkillRadarChart } from '../../components/domain/SkillRadarChart';
import { VerificationBadge } from '../../components/domain/VerificationBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Select, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { AnimatedProgressBar, ScrollReveal } from '../../components/ui/Motion';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import {
  getAthleteAchievements,
  getAthleteProgressHistory,
} from '../../data/athleteEnrichment';
import { MINYA_LOCATION_MAP, SPORTS_MAP } from '../../data/taxonomy';
import type { HighlightClip, SkillMetrics } from '../../types/domain';
import { getVisibleAthleteData } from '../../utils/privacy';

const SKILL_KEYS: (keyof SkillMetrics)[] = [
  'speed',
  'stamina',
  'technique',
  'tactics',
  'teamwork',
  'discipline',
];

export const AthleteProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { lang, t, pick, isRTL } = useI18n();
  const {
    athletes,
    evaluations,
    activeRole,
    activeUserId,
    favoriteIds,
    toggleFavorite,
    sendOutreachRequest,
    pushToast,
  } = useAppState();

  const athlete = athletes.find((a) => a.id === id) ?? athletes[0];
  const view = getVisibleAthleteData(athlete, activeRole, activeUserId, lang);
  const location = MINYA_LOCATION_MAP[view.locationId];
  const sport = SPORTS_MAP[view.sportId];
  const athleteEvaluations = evaluations.filter((ev) => ev.athleteId === athlete.id);
  const achievements = getAthleteAchievements(athlete);
  const progressHistory = getAthleteProgressHistory(athlete);
  const isFavorited = favoriteIds.includes(athlete.id);
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  const [outreachOpen, setOutreachOpen] = useState(false);
  const [outreachType, setOutreachType] = useState<'trial_invite' | 'guardian_contact'>(
    'trial_invite'
  );
  const [outreachMessage, setOutreachMessage] = useState('');
  const [activeClip, setActiveClip] = useState<HighlightClip | null>(null);
  const [clipPlaying, setClipPlaying] = useState(false);
  const [clipProgress, setClipProgress] = useState(18);

  const openClipModal = (clip: HighlightClip) => {
    setClipPlaying(false);
    setClipProgress(18);
    setActiveClip(clip);
  };

  const closeClipModal = () => {
    setClipPlaying(false);
    setActiveClip(null);
  };

  useEffect(() => {
    if (!activeClip || !clipPlaying) return;
    const timer = window.setInterval(() => {
      setClipProgress((p) => (p >= 100 ? 0 : p + 4));
    }, 350);
    return () => window.clearInterval(timer);
  }, [activeClip, clipPlaying]);

  const canSendOutreach =
    activeRole === 'scout' || activeRole === 'club' || activeRole === 'coach' || activeRole === 'admin';

  const handleOpenOutreach = () => {
    if (!canSendOutreach) {
      pushToast({
        tone: 'warning',
        title: t.athleteProfilePage.contactVisitorPrompt,
        description: t.athleteProfilePage.outreachVisitorError,
      });
      return;
    }
    setOutreachOpen(true);
  };

  const handleSubmitOutreach = (e: React.FormEvent) => {
    e.preventDefault();
    sendOutreachRequest({
      athleteId: athlete.id,
      requestType: outreachType,
      message: outreachMessage,
      mediatedViaGuardian: view.isMinor,
    });
    setOutreachOpen(false);
    setOutreachMessage('');
    pushToast({
      tone: 'success',
      title: t.athleteProfilePage.outreachSentTitle,
      description: view.isMinor ? t.privacy.mediatedContact : view.displayName,
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/talents">
          <Button variant="ghost" size="sm" leadingIcon={<BackIcon className="h-4 w-4" />}>
            {t.athleteProfilePage.backToDirectory}
          </Button>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {view.clubId && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/clubs/${view.clubId}`)}
            >
              {pick(view.clubOrCenter)}
            </Button>
          )}
          <Link to={`/talents/${athlete.id}/passport`}>
            <Button variant="secondary" size="sm" leadingIcon={<IdCard className="h-4 w-4" />}>
              {t.talentsEnhanced.viewPassport}
            </Button>
          </Link>
        </div>
      </div>

      {/* Minor Privacy Shield Banner */}
      <div
        className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-start ${
          view.isMinor
            ? 'border-[#D97706]/30 bg-[#D97706]/10'
            : 'border-[#047857]/25 bg-[#047857]/[0.06]'
        }`}
      >
        <ShieldCheck
          className={`h-5 w-5 shrink-0 mt-0.5 ${
            view.isMinor ? 'text-[#B45309]' : 'text-[#047857]'
          }`}
        />
        <p className="text-sm font-medium text-[#0F172A]">
          {view.isMinor
            ? t.athleteProfilePage.privacyBannerMinor
            : t.athleteProfilePage.privacyBannerAdult}
        </p>
      </div>

      {/* Profile Header Card */}
      <Card elevated className="overflow-hidden">
        <div className="bg-gradient-to-br from-[#0B1F35] via-[#0F2942] to-[#1D4ED8] p-6 text-white sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4 text-start">
              <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#047857] to-[#10B981] text-white shadow-md">
                <span className="text-2xl font-extrabold leading-none tabular-nums">
                  {view.overallRating}
                </span>
                <span className="mt-1 text-[10px] text-white/85">OVR</span>
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">
                    {view.displayName}
                  </h1>
                  {view.isMinor && (
                    <Badge tone="amber" icon={<Shield className="h-3.5 w-3.5" />}>
                      {t.privacy.minorShield}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-white/85">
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

            <div className="flex flex-wrap items-center gap-2.5">
              <Link to={`/talents/${athlete.id}/passport`}>
                <Button
                  variant="outline"
                  className="border-[#34D399]/40 bg-[#047857]/25 text-white hover:bg-[#047857]/45 hover:text-white"
                  leadingIcon={<IdCard className="h-4 w-4" />}
                >
                  {t.talentsEnhanced.viewPassport}
                </Button>
              </Link>

              <Button
                variant={isFavorited ? 'danger' : 'outline'}
                className={
                  isFavorited
                    ? ''
                    : 'border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white'
                }
                leadingIcon={<Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />}
                onClick={() => {
                  toggleFavorite(athlete.id);
                  pushToast({
                    tone: isFavorited ? 'info' : 'success',
                    title: isFavorited
                      ? t.athleteCard.favoriteAdd
                      : t.athleteCard.favoriteSaved,
                    description: view.displayName,
                  });
                }}
              >
                {isFavorited ? t.athleteCard.favoriteSaved : t.athleteCard.favoriteAdd}
              </Button>

              <Button
                variant="amber"
                leadingIcon={<Send className="h-4 w-4" />}
                onClick={handleOpenOutreach}
              >
                {t.athleteProfilePage.contactCta}
              </Button>
            </div>
          </div>
        </div>

        <CardContent className="space-y-5 text-start">
          <p className="text-sm leading-relaxed text-[#0F172A]">{pick(view.bio)}</p>

          {/* Role-Aware Privacy Fields */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#475569]">
              {t.athleteProfilePage.privacyFieldsTitle} ({t.roles[activeRole]})
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <PrivacyMaskedField
                label={lang === 'ar' ? 'التواصل' : 'Contact'}
                visibility={view.contactVisibility}
                value={view.contactValue}
              />
              <PrivacyMaskedField
                label={lang === 'ar' ? 'العنوان' : 'Location'}
                visibility="visible"
                value={
                  view.addressVisibility === 'full' && athlete.streetAddress
                    ? pick(athlete.streetAddress)
                    : `${pick(location.name)} — ${t.privacy.markazOnly}`
                }
              />
              <PrivacyMaskedField
                label={t.athleteProfilePage.guardianTitle}
                visibility={view.guardianLabel ? 'visible' : 'hidden_minor'}
                value={view.guardianLabel}
              />
              <PrivacyMaskedField
                label={t.athleteProfilePage.schoolLabel}
                visibility={view.schoolVisible && athlete.schoolName ? 'visible' : 'hidden_minor'}
                value={
                  view.schoolVisible && athlete.schoolName ? pick(athlete.schoolName) : null
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Radar + Animated Skill Bars + Benchmarks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-6">
          <Card elevated className="h-full">
            <CardHeader className="text-start">
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {t.athleteProfilePage.radarTitle}
              </h2>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-center">
                <SkillRadarChart skills={view.skills} primaryLabel={view.displayName} />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-[#E2E8F0] pt-4">
                {SKILL_KEYS.map((key, idx) => (
                  <div key={key} className="space-y-1.5 text-start">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#0F172A]">{t.skills[key]}</span>
                      <span className="text-[#047857] tabular-nums">{view.skills[key]} / 100</span>
                    </div>
                    <AnimatedProgressBar value={view.skills[key]} delayMs={idx * 60} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <div className="lg:col-span-6 space-y-6">
          <ScrollReveal delayMs={80}>
            <Card elevated>
              <CardHeader className="text-start">
                <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                  {t.athleteProfilePage.benchmarksTitle}
                </h2>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3 text-start">
                <div className="rounded-xl bg-[#EEF3F0]/70 p-3.5">
                  <p className="text-xs text-[#475569]">{t.athleteCard.height}</p>
                  <p className="mt-1 font-heading text-xl font-bold text-[#0F172A] tabular-nums">
                    {view.benchmarks.heightCm} {t.athleteCard.cm}
                  </p>
                </div>
                <div className="rounded-xl bg-[#EEF3F0]/70 p-3.5">
                  <p className="text-xs text-[#475569]">{t.athleteCard.weight}</p>
                  <p className="mt-1 font-heading text-xl font-bold text-[#0F172A] tabular-nums">
                    {view.benchmarks.weightKg} {t.athleteCard.kg}
                  </p>
                </div>
                <div className="rounded-xl bg-[#EEF3F0]/70 p-3.5">
                  <p className="text-xs text-[#475569]">{t.athleteCard.dominantSide}</p>
                  <p className="mt-1 font-heading text-xl font-bold text-[#0F172A]">
                    {t.athleteCard[view.dominantSide]}
                  </p>
                </div>
                {view.benchmarks.sprint30mSec && (
                  <div className="rounded-xl bg-[#EEF3F0]/70 p-3.5">
                    <p className="text-xs text-[#475569]">{t.athleteCard.sprint30m}</p>
                    <p className="mt-1 font-heading text-xl font-bold text-[#047857] tabular-nums">
                      {view.benchmarks.sprint30mSec} {t.athleteCard.sec}
                    </p>
                  </div>
                )}
                {view.benchmarks.verticalJumpCm && (
                  <div className="rounded-xl bg-[#EEF3F0]/70 p-3.5">
                    <p className="text-xs text-[#475569]">{t.athleteProfilePage.jumpLabel}</p>
                    <p className="mt-1 font-heading text-xl font-bold text-[#047857] tabular-nums">
                      {view.benchmarks.verticalJumpCm} {t.athleteCard.cm}
                    </p>
                  </div>
                )}
                {view.benchmarks.enduranceScore && (
                  <div className="rounded-xl bg-[#EEF3F0]/70 p-3.5">
                    <p className="text-xs text-[#475569]">
                      {t.athleteProfilePage.enduranceLabel}
                    </p>
                    <p className="mt-1 font-heading text-xl font-bold text-[#047857] tabular-nums">
                      {view.benchmarks.enduranceScore} / 100
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </ScrollReveal>

          {/* Highlight Clips */}
          <ScrollReveal delayMs={120}>
            <Card elevated>
              <CardHeader className="flex items-center gap-2 text-start">
                <Video className="h-5 w-5 text-[#047857]" />
                <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                  {t.athleteProfilePage.highlightsTitle}
                </h2>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {view.highlights.map((clip) => (
                  <div
                    key={clip.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-3.5 py-2.5 text-start transition-colors hover:border-[#047857]/40"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">{pick(clip.title)}</p>
                      <p className="text-xs text-[#475569] tabular-nums">
                        {pick(clip.category)} • {clip.duration} • {clip.dateISO}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      leadingIcon={<Play className="h-3.5 w-3.5" />}
                      onClick={() => openClipModal(clip)}
                    >
                      {t.athleteProfilePage.watchClip}
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>
      </div>

      {/* Achievements + Performance Progress Chart */}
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
                  className="flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5"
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

      {/* Verified Evaluations Timeline */}
      <ScrollReveal>
        <Card elevated>
          <CardHeader className="flex items-center gap-2 text-start">
            <Award className="h-5 w-5 text-[#047857]" />
            <h2 className="font-heading text-lg font-bold text-[#0F172A]">
              {t.athleteProfilePage.evaluationsTitle}
            </h2>
          </CardHeader>
          <CardContent className="space-y-4 text-start">
            {athleteEvaluations.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#475569]">
                {t.athleteProfilePage.noEvaluations}
              </p>
            ) : (
              athleteEvaluations.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-sm font-bold text-[#0F172A]">
                        {pick(ev.evaluatorName)}
                      </span>
                      <Badge tone={ev.evaluatorRole === 'coach' ? 'emerald' : 'navy'}>
                        {ev.evaluatorRole === 'coach'
                          ? t.athleteProfilePage.coachRole
                          : t.athleteProfilePage.scoutRole}
                      </Badge>
                      {ev.verifiedBadgeIssued && (
                        <Badge tone="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                          {t.athleteProfilePage.badgeIssued}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#475569] tabular-nums">
                      <span>{pick(ev.evaluatorOrg)}</span>
                      <span>•</span>
                      <span>{ev.dateISO}</span>
                      <Badge tone="amber" className="tabular-nums">
                        {ev.overallScore} / 100
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-[#0F172A]">{pick(ev.summary)}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Safe Contact / Trial Invitation Modal */}
      <Modal
        open={outreachOpen}
        onClose={() => setOutreachOpen(false)}
        title={t.athleteProfilePage.outreachModalTitle}
        description={view.displayName}
      >
        <form onSubmit={handleSubmitOutreach} className="space-y-4 text-start">
          {view.isMinor && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#D97706]/30 bg-[#D97706]/10 p-3 text-xs text-[#0F172A]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#B45309] mt-0.5" />
              <span>{t.athleteProfilePage.outreachMinorNotice}</span>
            </div>
          )}
          <Select
            label={t.athleteProfilePage.outreachTypeLabel}
            value={outreachType}
            onChange={(e) =>
              setOutreachType(e.target.value as 'trial_invite' | 'guardian_contact')
            }
          >
            <option value="trial_invite">{t.athleteProfilePage.outreachTypeInvite}</option>
            <option value="guardian_contact">{t.athleteProfilePage.outreachTypeContact}</option>
          </Select>
          <Textarea
            label={t.athleteProfilePage.outreachMsgLabel}
            placeholder={t.athleteProfilePage.outreachMsgPlaceholder}
            value={outreachMessage}
            onChange={(e) => setOutreachMessage(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOutreachOpen(false)}>
              {t.showcase.close}
            </Button>
            <Button type="submit" variant="primary">
              {t.athleteProfilePage.outreachSubmit}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Interactive Simulated Highlight Clip Modal */}
      <Modal
        open={!!activeClip}
        onClose={closeClipModal}
        title={activeClip ? pick(activeClip.title) : ''}
        description={activeClip ? `${pick(activeClip.category)} • ${activeClip.duration}` : undefined}
      >
        {activeClip && (
          <div className="space-y-4 text-start">
            <div className="relative flex h-52 flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1F35] to-[#1D4ED8] text-white">
              <button
                type="button"
                onClick={() => setClipPlaying((p) => !p)}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-[#047857] text-white shadow-lg transition-transform hover:scale-105 cursor-pointer"
                aria-label={clipPlaying ? 'Pause' : 'Play'}
              >
                {clipPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
              </button>
              <p className="text-xs text-white/80">{t.athleteProfilePage.clipModalNote}</p>
              <div className="absolute inset-x-4 bottom-3 space-y-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-[#34D399] transition-all duration-300"
                    style={{ width: `${clipProgress}%` }}
                  />
                </div>
              </div>
            </div>
            <p className="text-sm text-[#475569]">{pick(activeClip.description)}</p>
            <div className="flex justify-end">
              <Button variant="outline" onClick={closeClipModal}>
                {t.showcase.close}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
