import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  CheckCircle2,
  ClipboardList,
  Copy,
  Dumbbell,
  FileSpreadsheet,
  FlaskConical,
  IdCard,
  Pause,
  Play,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
  UserCircle,
  Video,
  XCircle,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EvaluationBreakdownCard } from '../../components/domain/EvaluationBreakdownCard';
import { LocationSelectOptions } from '../../components/domain/LocationSelectOptions';
import { PerformanceTrendChart } from '../../components/domain/PerformanceTrendChart';
import { SkillRadarChart } from '../../components/domain/SkillRadarChart';
import { VerificationBadge } from '../../components/domain/VerificationBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { AnimatedCounter, AnimatedProgressBar, ScrollReveal } from '../../components/ui/Motion';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import {
  deriveStrengthsAndImprovements,
  getAthletePassportId,
  getAthleteProgressHistory,
} from '../../data/athleteEnrichment';
import { MINYA_LOCATION_MAP, SPORTS_MAP } from '../../data/taxonomy';
import type { HighlightClip, MinyaLocationId } from '../../types/domain';

export type AthleteSection = 'overview' | 'profile' | 'evaluations' | 'applications';

interface AthleteDashboardProps {
  section: AthleteSection;
}

export const AthleteDashboard: React.FC<AthleteDashboardProps> = ({ section }) => {
  const { lang, t, pick } = useI18n();
  const navigate = useNavigate();
  const {
    athletes,
    activeUserId,
    evaluations,
    applications,
    opportunities,
    outreachRequests,
    respondToOutreachRequest,
    updateAthleteProfile,
    addAthleteHighlight,
    accountSettings,
    updateAccountSettings,
    pushToast,
  } = useAppState();

  const athlete = useMemo(
    () => athletes.find((a) => a.id === activeUserId) ?? athletes[0],
    [athletes, activeUserId]
  );

  const dashText = t.dashboardPhase3.athleteDash;
  const sport = SPORTS_MAP[athlete.sportId];
  const location = MINYA_LOCATION_MAP[athlete.locationId];
  const passportId = getAthletePassportId(athlete);
  const progressHistory = getAthleteProgressHistory(athlete);

  const myEvaluations = useMemo(
    () => evaluations.filter((ev) => ev.athleteId === athlete.id),
    [evaluations, athlete.id]
  );
  const myApplications = useMemo(
    () => applications.filter((app) => app.athleteId === athlete.id),
    [applications, athlete.id]
  );
  const myInvites = useMemo(
    () => outreachRequests.filter((req) => req.athleteId === athlete.id),
    [outreachRequests, athlete.id]
  );
  const derivedInsights = useMemo(
    () => deriveStrengthsAndImprovements(athlete.skills, athlete),
    [athlete]
  );

  // Profile Editor Form State
  const [posText, setPosText] = useState(pick(athlete.position));
  const [dominantSide, setDominantSide] = useState(athlete.dominantSide);
  const [locationId, setLocationId] = useState<MinyaLocationId>(athlete.locationId);
  const [clubText, setClubText] = useState(pick(athlete.clubOrCenter));
  const [bioText, setBioText] = useState(pick(athlete.bio));
  const [heightCm, setHeightCm] = useState(athlete.benchmarks.heightCm);
  const [weightKg, setWeightKg] = useState(athlete.benchmarks.weightKg);
  const [sprintSec, setSprintSec] = useState(athlete.benchmarks.sprint30mSec ?? 4.0);
  const [jumpCm, setJumpCm] = useState(athlete.benchmarks.verticalJumpCm ?? 50);

  // Video Upload Simulation State
  const [clipTitle, setClipTitle] = useState('');
  const [clipCategory, setClipCategory] = useState(lang === 'ar' ? 'مباراة رسمية' : 'Official Match');
  const [clipFileName, setClipFileName] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [clipError, setClipError] = useState('');
  const [previewClip, setPreviewClip] = useState<HighlightClip | null>(null);
  const [clipPlaying, setClipPlaying] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const posChanged = posText.trim() !== pick(athlete.position);
    const clubChanged = clubText.trim() !== pick(athlete.clubOrCenter);
    const bioChanged = bioText.trim() !== pick(athlete.bio);
    updateAthleteProfile(athlete.id, {
      position: posChanged
        ? { ...athlete.position, [lang]: posText.trim() || athlete.position[lang] }
        : athlete.position,
      dominantSide,
      locationId,
      clubOrCenter: clubChanged
        ? { ...athlete.clubOrCenter, [lang]: clubText.trim() || athlete.clubOrCenter[lang] }
        : athlete.clubOrCenter,
      bio: bioChanged
        ? { ...athlete.bio, [lang]: bioText.trim() || athlete.bio[lang] }
        : athlete.bio,
      benchmarks: {
        ...athlete.benchmarks,
        heightCm: Number(heightCm) || athlete.benchmarks.heightCm,
        weightKg: Number(weightKg) || athlete.benchmarks.weightKg,
        sprint30mSec: Number(sprintSec) || athlete.benchmarks.sprint30mSec,
        verticalJumpCm: Number(jumpCm) || athlete.benchmarks.verticalJumpCm,
      },
    });
    pushToast({
      tone: 'success',
      title: dashText.profileSavedToast,
      description: pick(athlete.fullName),
    });
  };

  const handleSimulateUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (clipTitle.trim().length < 3) {
      setClipError(dashText.videoErrorTitle);
      return;
    }
    setClipError('');
    setUploadProgress(15);

    let step = 15;
    const timer = window.setInterval(() => {
      step += 25;
      if (step >= 100) {
        window.clearInterval(timer);
        setUploadProgress(null);
        const newClip: HighlightClip = {
          id: `clip-${Date.now()}`,
          title: { ar: clipTitle.trim(), en: clipTitle.trim() },
          duration: '01:12',
          dateISO: new Date().toISOString().slice(0, 10),
          category: { ar: clipCategory, en: clipCategory },
          description: {
            ar: clipFileName
              ? `مقطع مهارات مرفوع تجريبياً (${clipFileName}).`
              : 'مقطع مهارات مضاف عبر محاكاة الرفع في لوحة اللاعب.',
            en: clipFileName
              ? `Simulated skill highlight uploaded from (${clipFileName}).`
              : 'Skill highlight clip added via Athlete Dashboard upload simulation.',
          },
        };
        addAthleteHighlight(athlete.id, newClip);
        setClipTitle('');
        setClipFileName('');
        pushToast({
          tone: 'success',
          title: dashText.videoUploadedToast,
          description: pick(newClip.title),
        });
      } else {
        setUploadProgress(step);
      }
    }, 180);
  };

  const handleCopyPassport = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/talents/${athlete.id}/passport`);
    } catch {
      // Ignore clipboard failure
    }
    pushToast({
      tone: 'success',
      title: t.passportPage.shareCopied,
      description: passportId,
    });
  };

  const sectionTabLinks: { id: AthleteSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t.dashboardShell.overview, icon: <Sparkles className="h-4 w-4" /> },
    { id: 'profile', label: t.dashboardShell.profile, icon: <UserCircle className="h-4 w-4" /> },
    { id: 'evaluations', label: t.dashboardShell.evaluations, icon: <Award className="h-4 w-4" /> },
    { id: 'applications', label: t.dashboardShell.applications, icon: <FileSpreadsheet className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Athlete Header Strip + Quick Tab Pills */}
      <Card elevated className="overflow-hidden">
        <div className="bg-gradient-to-r from-[#0F2942] via-[#133861] to-[#047857] p-5 text-white sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-center gap-4 text-start">
              <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white/15 border border-white/25">
                <span className="font-heading text-2xl font-extrabold leading-none">
                  <AnimatedCounter value={athlete.overallRating} durationMs={700} />
                </span>
                <span className="text-[9px] text-white/80">OVR</span>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#34D399] font-semibold">
                  {dashText.welcomePrefix} {pick(athlete.fullName)}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-heading text-lg font-bold">
                    {pick(sport.name)} • {pick(athlete.position)}
                  </span>
                  <VerificationBadge tier={athlete.verificationTier} />
                </div>
                <p className="text-xs text-white/80">
                  {pick(location.name)} • {pick(athlete.clubOrCenter)} • {passportId}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link to={`/talents/${athlete.id}/passport`}>
                <Button
                  size="sm"
                  variant="amber"
                  leadingIcon={<IdCard className="h-4 w-4" />}
                >
                  {dashText.openPassportBtn}
                </Button>
              </Link>
              <Link to="/opportunities">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  {dashText.browseTrialsBtn}
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Sub-Navigation Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#F8FAF9] px-4 py-3 border-t border-[#E2E8F0]">
          {sectionTabLinks.map((tab) => {
            const active = section === tab.id;
            const path = tab.id === 'overview' ? '/dashboard/athlete' : `/dashboard/athlete/${tab.id}`;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(path)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#047857] text-white shadow-xs'
                    : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* SECTION 1: OVERVIEW */}
      {section === 'overview' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: dashText.kpiRating, val: athlete.overallRating, tone: 'text-[#047857]' },
              { label: dashText.kpiEvaluations, val: myEvaluations.length, tone: 'text-[#1D4ED8]' },
              { label: dashText.kpiApplications, val: myApplications.length, tone: 'text-[#0F2942]' },
              { label: dashText.kpiInvites, val: myInvites.length, tone: 'text-[#D97706]' },
            ].map((kpi, idx) => (
              <ScrollReveal key={kpi.label} delayMs={idx * 60}>
                <Card elevated interactive>
                  <CardContent className="text-start space-y-1">
                    <p className="text-xs font-medium text-[#475569]">{kpi.label}</p>
                    <p className={`font-heading text-3xl font-extrabold ${kpi.tone}`}>
                      <AnimatedCounter value={kpi.val} durationMs={800} />
                    </p>
                  </CardContent>
                </Card>
              </ScrollReveal>
            ))}
          </div>

          {/* Radar + Progress Trajectory */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <ScrollReveal className="lg:col-span-5">
              <Card elevated className="h-full">
                <CardHeader className="text-start">
                  <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                    {t.athleteProfilePage.radarTitle}
                  </h2>
                </CardHeader>
                <CardContent className="flex justify-center">
                  <SkillRadarChart skills={athlete.skills} primaryLabel={pick(athlete.fullName)} size={290} />
                </CardContent>
              </Card>
            </ScrollReveal>

            <ScrollReveal delayMs={80} className="lg:col-span-7">
              <Card elevated className="h-full">
                <CardHeader className="text-start">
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

          {/* Strengths, Improvements & Simulated Training Recommendations */}
          <ScrollReveal>
            <Card elevated>
              <CardHeader className="flex flex-wrap items-center justify-between gap-2 text-start">
                <div className="flex items-center gap-2">
                  <Dumbbell className="h-5 w-5 text-[#047857]" />
                  <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                    {dashText.trainingRecsTitle}
                  </h2>
                </div>
                <Badge tone="navy" icon={<FlaskConical className="h-3 w-3" />}>
                  {t.dashboardPhase3.simulatedBadge}
                </Badge>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3 text-start">
                <div className="rounded-2xl border border-[#047857]/20 bg-[#047857]/[0.04] p-4 space-y-2">
                  <p className="text-xs font-bold text-[#047857]">
                    {t.dashboardPhase3.evalSystem.strengths}
                  </p>
                  {derivedInsights.strengths.map((s, i) => (
                    <p key={i} className="text-xs leading-relaxed text-[#0F172A]">
                      • {pick(s)}
                    </p>
                  ))}
                </div>
                <div className="rounded-2xl border border-[#D97706]/25 bg-[#D97706]/[0.05] p-4 space-y-2">
                  <p className="text-xs font-bold text-[#B45309]">
                    {t.dashboardPhase3.evalSystem.improvements}
                  </p>
                  {derivedInsights.improvementAreas.map((im, i) => (
                    <p key={i} className="text-xs leading-relaxed text-[#0F172A]">
                      • {pick(im)}
                    </p>
                  ))}
                </div>
                <div className="rounded-2xl border border-[#1D4ED8]/20 bg-[#1D4ED8]/[0.04] p-4 space-y-2">
                  <p className="text-xs font-bold text-[#1D4ED8]">
                    {t.dashboardPhase3.evalSystem.recommendations}
                  </p>
                  {derivedInsights.recommendations.map((rec, i) => (
                    <p key={i} className="text-xs leading-relaxed text-[#0F172A]">
                      • {pick(rec)}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>
      )}

      {/* SECTION 2: PROFILE EDITOR, DIGITAL PASSPORT MGMT & VIDEO UPLOAD SIMULATION */}
      {section === 'profile' && (
        <div className="space-y-6">
          {/* Profile Editor */}
          <Card elevated>
            <CardHeader className="text-start">
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {dashText.profileEditorTitle}
              </h2>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4 text-start">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Input
                    label={dashText.positionLabel}
                    value={posText}
                    onChange={(e) => setPosText(e.target.value)}
                    required
                  />
                  <Select
                    label={dashText.dominantSideLabel}
                    value={dominantSide}
                    onChange={(e) => setDominantSide(e.target.value as 'right' | 'left' | 'both')}
                  >
                    <option value="right">{t.athleteCard.right}</option>
                    <option value="left">{t.athleteCard.left}</option>
                    <option value="both">{t.athleteCard.both}</option>
                  </Select>
                  <Select
                    label={dashText.locationLabel}
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value as MinyaLocationId)}
                  >
                    <LocationSelectOptions includeAll={false} />
                  </Select>
                  <Input
                    label={dashText.clubLabel}
                    value={clubText}
                    onChange={(e) => setClubText(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <Input
                    type="number"
                    min={130}
                    max={220}
                    label={dashText.heightLabel}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                  />
                  <Input
                    type="number"
                    min={35}
                    max={120}
                    label={dashText.weightLabel}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                  />
                  <Input
                    type="number"
                    step="0.01"
                    min={3.4}
                    max={7}
                    label={dashText.sprintLabel}
                    value={sprintSec}
                    onChange={(e) => setSprintSec(Number(e.target.value))}
                  />
                  <Input
                    type="number"
                    min={20}
                    max={95}
                    label={dashText.jumpLabel}
                    value={jumpCm}
                    onChange={(e) => setJumpCm(Number(e.target.value))}
                  />
                </div>

                <Textarea
                  label={dashText.bioLabel}
                  value={bioText}
                  onChange={(e) => setBioText(e.target.value)}
                />

                <div className="flex justify-end">
                  <Button type="submit" variant="primary" leadingIcon={<Save className="h-4 w-4" />}>
                    {dashText.saveProfileBtn}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Digital Sports Passport Management */}
            <Card elevated className="lg:col-span-5">
              <CardHeader className="text-start">
                <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                  {dashText.passportMgmtTitle}
                </h2>
              </CardHeader>
              <CardContent className="space-y-4 text-start">
                <div className="rounded-2xl bg-gradient-to-br from-[#0F2942] to-[#1D4ED8] p-4 text-white space-y-2">
                  <p className="text-[11px] uppercase tracking-wider text-[#34D399] font-mono">
                    {passportId}
                  </p>
                  <p className="font-heading text-base font-bold">{pick(athlete.fullName)}</p>
                  <p className="text-xs text-white/80">
                    {accountSettings.publicPassportEnabled
                      ? dashText.passportStatusActive
                      : dashText.passportStatusPaused}
                  </p>
                </div>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] cursor-pointer">
                  <span>{dashText.settingPublicPassport}</span>
                  <input
                    type="checkbox"
                    checked={accountSettings.publicPassportEnabled}
                    onChange={(e) => {
                      updateAccountSettings({ publicPassportEnabled: e.target.checked });
                      pushToast({ tone: 'info', title: dashText.settingsSavedToast });
                    }}
                    className="h-4 w-4 accent-[#047857]"
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  <Link to={`/talents/${athlete.id}/passport`}>
                    <Button size="sm" variant="primary" leadingIcon={<IdCard className="h-4 w-4" />}>
                      {dashText.openPassportBtn}
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCopyPassport}
                    leadingIcon={<Copy className="h-4 w-4" />}
                  >
                    {dashText.copyPassportBtn}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Video Upload Simulation */}
            <Card elevated className="lg:col-span-7">
              <CardHeader className="flex items-center gap-2 text-start">
                <Video className="h-5 w-5 text-[#047857]" />
                <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                  {dashText.videoSimTitle}
                </h2>
              </CardHeader>
              <CardContent className="space-y-4 text-start">
                <form onSubmit={handleSimulateUpload} className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input
                      label={dashText.videoTitleLabel}
                      placeholder={dashText.videoTitlePlaceholder}
                      value={clipTitle}
                      onChange={(e) => {
                        setClipTitle(e.target.value);
                        if (clipError) setClipError('');
                      }}
                      error={clipError}
                    />
                    <Input
                      label={dashText.videoCategoryLabel}
                      value={clipCategory}
                      onChange={(e) => setClipCategory(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-[#475569]">
                      {dashText.videoFileLabel}
                    </label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) =>
                        setClipFileName(e.target.files?.[0]?.name ?? '')
                      }
                      className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAF9] px-3 py-2 text-xs text-[#475569] cursor-pointer"
                    />
                  </div>

                  {uploadProgress !== null && (
                    <div className="space-y-1.5 rounded-xl bg-[#EEF3F0] p-3">
                      <div className="flex justify-between text-xs font-semibold text-[#0F172A]">
                        <span>{dashText.videoUploading}</span>
                        <span className="tabular-nums">{uploadProgress}%</span>
                      </div>
                      <AnimatedProgressBar value={uploadProgress} />
                    </div>
                  )}

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      variant="secondary"
                      disabled={uploadProgress !== null}
                      leadingIcon={<Upload className="h-4 w-4" />}
                    >
                      {dashText.videoUploadBtn}
                    </Button>
                  </div>
                </form>

                {/* Current Highlight Clips */}
                <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
                  {athlete.highlights.map((clip) => (
                    <div
                      key={clip.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0F172A] truncate">
                          {pick(clip.title)}
                        </p>
                        <p className="text-xs text-[#475569] tabular-nums">
                          {pick(clip.category)} • {clip.duration} • {clip.dateISO}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setClipPlaying(false);
                          setPreviewClip(clip);
                        }}
                        leadingIcon={<Play className="h-3.5 w-3.5" />}
                      >
                        {t.athleteProfilePage.watchClip}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* SECTION 3: EVALUATIONS & TRAINING */}
      {section === 'evaluations' && (
        <div className="space-y-5">
          {myEvaluations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#475569]">
                {t.dashboardPhase3.evalSystem.noHistory}
              </CardContent>
            </Card>
          ) : (
            myEvaluations.map((ev, idx) => (
              <ScrollReveal key={ev.id} delayMs={idx * 60}>
                <EvaluationBreakdownCard evaluation={ev} athlete={athlete} />
              </ScrollReveal>
            ))
          )}
        </div>
      )}

      {/* SECTION 4: APPLICATIONS, INCOMING INVITES & ACCOUNT SETTINGS */}
      {section === 'applications' && (
        <div className="space-y-6">
          {/* Incoming Scout Invitations */}
          <Card elevated>
            <CardHeader className="flex items-center gap-2 text-start">
              <Send className="h-5 w-5 text-[#D97706]" />
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {dashText.incomingInvitesTitle}
              </h2>
            </CardHeader>
            <CardContent className="space-y-3 text-start">
              {myInvites.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#475569]">
                  {dashText.noIncomingInvites}
                </p>
              ) : (
                myInvites.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading text-sm font-bold text-[#0F172A]">
                          {inv.senderName}
                        </span>
                        <Badge
                          tone={
                            inv.status === 'accepted'
                              ? 'success'
                              : inv.status === 'declined'
                              ? 'danger'
                              : 'amber'
                          }
                        >
                          {dashText.inviteStatus[inv.status]}
                        </Badge>
                      </div>
                      <p className="text-xs leading-relaxed text-[#475569]">{inv.message}</p>
                      <p className="text-[11px] text-[#64748B] tabular-nums">{inv.createdAtISO}</p>
                    </div>

                    {(inv.status === 'awaiting_guardian' || inv.status === 'delivered') && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="primary"
                          leadingIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          onClick={() => {
                            respondToOutreachRequest(inv.id, 'accepted');
                            pushToast({ tone: 'success', title: dashText.inviteAcceptedToast });
                          }}
                        >
                          {dashText.acceptInvite}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          leadingIcon={<XCircle className="h-3.5 w-3.5" />}
                          onClick={() => {
                            respondToOutreachRequest(inv.id, 'declined');
                            pushToast({ tone: 'info', title: dashText.inviteDeclinedToast });
                          }}
                        >
                          {dashText.declineInvite}
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* My Trial Applications */}
          <Card elevated>
            <CardHeader className="flex items-center justify-between gap-2 text-start">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-[#047857]" />
                <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                  {dashText.myAppsTitle}
                </h2>
              </div>
              <Link to="/opportunities">
                <Button size="sm" variant="outline">
                  {dashText.browseTrialsBtn}
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3 text-start">
              {myApplications.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#475569]">{dashText.noApps}</p>
              ) : (
                myApplications.map((app) => {
                  const opp = opportunities.find((o) => o.id === app.opportunityId);
                  return (
                    <div
                      key={app.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <p className="font-heading text-sm font-bold text-[#0F172A]">
                          {opp ? pick(opp.title) : app.opportunityId}
                        </p>
                        <p className="text-xs text-[#475569] tabular-nums">
                          {app.position} • {app.submittedAtISO}
                        </p>
                        {app.clubFeedback && (
                          <p className="text-xs font-medium text-[#047857]">
                            {app.clubFeedback}
                          </p>
                        )}
                      </div>
                      <Badge
                        tone={
                          app.status === 'invited' || app.status === 'accepted'
                            ? 'success'
                            : app.status === 'rejected'
                            ? 'danger'
                            : app.status === 'shortlisted'
                            ? 'emerald'
                            : 'navy'
                        }
                      >
                        {t.dashboardPhase4.clubDash.statusLabels[app.status]}
                      </Badge>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Account & Notification Settings */}
          <Card elevated>
            <CardHeader className="flex items-center gap-2 text-start">
              <Bell className="h-5 w-5 text-[#1D4ED8]" />
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {dashText.settingsTitle}
              </h2>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2 text-start">
              {[
                { key: 'evaluationAlerts' as const, label: dashText.settingEvalAlerts },
                { key: 'trialAlerts' as const, label: dashText.settingTrialAlerts },
                { key: 'publicPassportEnabled' as const, label: dashText.settingPublicPassport },
                { key: 'guardianApprovalRequired' as const, label: dashText.settingGuardianLock },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-4 py-3 text-xs font-medium text-[#0F172A] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#047857] shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={accountSettings[item.key]}
                    onChange={(e) => {
                      updateAccountSettings({ [item.key]: e.target.checked });
                      pushToast({ tone: 'success', title: dashText.settingsSavedToast });
                    }}
                    className="h-4 w-4 accent-[#047857]"
                  />
                </label>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Video Clip Preview Modal */}
      <Modal
        open={!!previewClip}
        onClose={() => {
          setClipPlaying(false);
          setPreviewClip(null);
        }}
        title={previewClip ? pick(previewClip.title) : ''}
        description={previewClip ? `${pick(previewClip.category)} • ${previewClip.duration}` : undefined}
      >
        {previewClip && (
          <div className="space-y-4 text-start">
            <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-[#0F2942] to-[#1D4ED8] text-white">
              <button
                type="button"
                onClick={() => setClipPlaying((p) => !p)}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-[#047857] text-white cursor-pointer"
              >
                {clipPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <p className="text-xs text-white/80">{t.athleteProfilePage.clipModalNote}</p>
            </div>
            <p className="text-sm text-[#475569]">{pick(previewClip.description)}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};
