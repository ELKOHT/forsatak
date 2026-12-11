import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Edit3,
  FileSpreadsheet,
  Heart,
  IdCard,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Plus,
  Save,
  ShieldCheck,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { LocationSelectOptions } from '../../components/domain/LocationSelectOptions';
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
  AGE_CATEGORIES,
  MINYA_LOCATION_MAP,
  SPORTS_CATALOG,
  SPORTS_MAP,
  VERIFICATION_TIERS,
} from '../../data/taxonomy';
import type {
  AgeCategory,
  ApplicationStatus,
  Club,
  MinyaLocationId,
  Opportunity,
  OpportunityStatus,
  SportId,
  VerificationTier,
} from '../../types/domain';
import { getVisibleAthleteData } from '../../utils/privacy';

export type ClubSection = 'overview' | 'profile' | 'trials' | 'applicants' | 'watchlist';

interface ClubDashboardProps {
  section: ClubSection;
}

export const ClubDashboard: React.FC<ClubDashboardProps> = ({ section }) => {
  const { lang, t, pick } = useI18n();
  const navigate = useNavigate();
  const {
    clubs,
    athletes,
    opportunities,
    applications,
    favoriteIds,
    toggleFavorite,
    updateClubProfile,
    createOpportunity,
    updateOpportunity,
    updateApplicationStatus,
    activeRole,
    activeUserId,
    pushToast,
  } = useAppState();

  const cd = t.dashboardPhase4.clubDash;

  const [selectedClubId, setSelectedClubId] = useState<string>(clubs[0]?.id ?? 'club-minya');
  const activeClub = clubs.find((c) => c.id === selectedClubId) ?? clubs[0];

  const clubTrials = useMemo(
    () => opportunities.filter((o) => o.clubId === activeClub.id),
    [opportunities, activeClub.id]
  );

  const clubApplications = useMemo(
    () =>
      applications.filter((app) =>
        clubTrials.some((trial) => trial.id === app.opportunityId)
      ),
    [applications, clubTrials]
  );

  const pendingCount = useMemo(
    () =>
      clubApplications.filter(
        (a) => a.status === 'pending' || a.status === 'info_requested'
      ).length,
    [clubApplications]
  );

  const watchlistAthletes = useMemo(
    () => athletes.filter((a) => favoriteIds.includes(a.id)),
    [athletes, favoriteIds]
  );

  // Club Profile Editor State (synced on club switch)
  const [clubName, setClubName] = useState(pick(activeClub.name));
  const [clubType, setClubType] = useState<Club['type']>(activeClub.type);
  const [clubLoc, setClubLoc] = useState<MinyaLocationId>(activeClub.locationId);
  const [clubAddress, setClubAddress] = useState(pick(activeClub.address));
  const [clubCoaches, setClubCoaches] = useState(activeClub.coachesCount);
  const [clubDesc, setClubDesc] = useState(pick(activeClub.description));
  const [clubSports, setClubSports] = useState<SportId[]>(activeClub.sports);
  const [clubFacilitiesText, setClubFacilitiesText] = useState(
    activeClub.facilities.map((f) => pick(f)).join('\n')
  );

  const handleClubSwitch = (nextId: string) => {
    setSelectedClubId(nextId);
    const nextClub = clubs.find((c) => c.id === nextId);
    if (nextClub) {
      setClubName(pick(nextClub.name));
      setClubType(nextClub.type);
      setClubLoc(nextClub.locationId);
      setClubAddress(pick(nextClub.address));
      setClubCoaches(nextClub.coachesCount);
      setClubDesc(pick(nextClub.description));
      setClubSports(nextClub.sports);
      setClubFacilitiesText(nextClub.facilities.map((f) => pick(f)).join('\n'));
    }
  };

  const toggleClubSport = (sp: SportId) => {
    setClubSports((prev) =>
      prev.includes(sp)
        ? prev.length > 1
          ? prev.filter((s) => s !== sp)
          : prev
        : [...prev, sp]
    );
  };

  const handleSaveClubProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = clubFacilitiesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const nameChanged = clubName.trim() !== pick(activeClub.name);
    const addressChanged = clubAddress.trim() !== pick(activeClub.address);
    const descChanged = clubDesc.trim() !== pick(activeClub.description);
    const facChanged =
      clubFacilitiesText.trim() !== activeClub.facilities.map((f) => pick(f)).join('\n').trim();

    updateClubProfile(activeClub.id, {
      name: nameChanged
        ? { ...activeClub.name, [lang]: clubName.trim() || activeClub.name[lang] }
        : activeClub.name,
      type: clubType,
      locationId: clubLoc,
      address: addressChanged
        ? { ...activeClub.address, [lang]: clubAddress.trim() || activeClub.address[lang] }
        : activeClub.address,
      coachesCount: Math.max(1, Number(clubCoaches) || activeClub.coachesCount),
      description: descChanged
        ? { ...activeClub.description, [lang]: clubDesc.trim() || activeClub.description[lang] }
        : activeClub.description,
      sports: clubSports,
      facilities:
        facChanged && lines.length
          ? lines.map((line) => ({ ar: line, en: line }))
          : activeClub.facilities,
    });
    pushToast({
      tone: 'success',
      title: cd.clubSavedToast,
      description: clubName.trim() || pick(activeClub.name),
    });
  };

  // Trial Create / Edit Modal State
  const [trialModalOpen, setTrialModalOpen] = useState(false);
  const [editingTrial, setEditingTrial] = useState<Opportunity | null>(null);
  const [trialTitle, setTrialTitle] = useState('');
  const [trialSport, setTrialSport] = useState<SportId>('football');
  const [trialVenue, setTrialVenue] = useState('');
  const [trialDate, setTrialDate] = useState('2026-12-28');
  const [trialTime, setTrialTime] = useState('04:00 PM');
  const [trialCapacity, setTrialCapacity] = useState(40);
  const [trialPositions, setTrialPositions] = useState('All Positions');
  const [trialStatus, setTrialStatus] = useState<OpportunityStatus>('open');
  const [trialVerify, setTrialVerify] = useState<VerificationTier>('unverified');
  const [trialAges, setTrialAges] = useState<AgeCategory[]>(['U15', 'U17']);
  const [trialDesc, setTrialDesc] = useState('');
  const [trialError, setTrialError] = useState('');

  const openNewTrialModal = () => {
    setEditingTrial(null);
    setTrialTitle('');
    setTrialSport(activeClub.sports[0] ?? 'football');
    setTrialVenue(pick(activeClub.address));
    setTrialDate('2026-12-28');
    setTrialTime(lang === 'ar' ? '04:00 عصراً' : '4:00 PM');
    setTrialCapacity(40);
    setTrialPositions(lang === 'ar' ? 'جميع المراكز' : 'All Positions');
    setTrialStatus('open');
    setTrialVerify('unverified');
    setTrialAges(['U15', 'U17']);
    setTrialDesc('');
    setTrialError('');
    setTrialModalOpen(true);
  };

  const openEditTrialModal = (opp: Opportunity) => {
    setEditingTrial(opp);
    setTrialTitle(pick(opp.title));
    setTrialSport(opp.sportId);
    setTrialVenue(pick(opp.venue));
    setTrialDate(opp.dateISO);
    setTrialTime(pick(opp.timeLabel));
    setTrialCapacity(opp.capacity);
    setTrialPositions(pick(opp.targetPositions));
    setTrialStatus(opp.status);
    setTrialVerify(opp.requiredVerification);
    setTrialAges(opp.ageCategories);
    setTrialDesc(pick(opp.description));
    setTrialError('');
    setTrialModalOpen(true);
  };

  const toggleTrialAge = (age: AgeCategory) => {
    setTrialAges((prev) =>
      prev.includes(age) ? prev.filter((a) => a !== age) : [...prev, age]
    );
  };

  const handleSaveTrial = (e: React.FormEvent) => {
    e.preventDefault();
    if (trialTitle.trim().length < 3 || trialVenue.trim().length < 3 || trialAges.length === 0) {
      setTrialError(cd.trialValidationErr);
      return;
    }
    setTrialError('');

    if (editingTrial) {
      updateOpportunity(editingTrial.id, {
        title: { ar: trialTitle.trim(), en: trialTitle.trim() },
        sportId: trialSport,
        venue: { ar: trialVenue.trim(), en: trialVenue.trim() },
        dateISO: trialDate,
        timeLabel: { ar: trialTime.trim(), en: trialTime.trim() },
        capacity: Math.max(5, Number(trialCapacity) || 30),
        targetPositions: { ar: trialPositions.trim(), en: trialPositions.trim() },
        status: trialStatus,
        requiredVerification: trialVerify,
        ageCategories: trialAges,
        description: { ar: trialDesc.trim() || editingTrial.description.ar, en: trialDesc.trim() || editingTrial.description.en },
      });
      pushToast({ tone: 'success', title: cd.trialUpdatedToast, description: trialTitle.trim() });
    } else {
      createOpportunity({
        clubId: activeClub.id,
        title: { ar: trialTitle.trim(), en: trialTitle.trim() },
        sportId: trialSport,
        locationId: activeClub.locationId,
        venue: { ar: trialVenue.trim(), en: trialVenue.trim() },
        ageCategories: trialAges,
        targetPositions: { ar: trialPositions.trim(), en: trialPositions.trim() },
        dateISO: trialDate,
        timeLabel: { ar: trialTime.trim(), en: trialTime.trim() },
        capacity: Math.max(5, Number(trialCapacity) || 30),
        requiredVerification: trialVerify,
        status: trialStatus,
        description: {
          ar: trialDesc.trim() || 'اختبار انتقاء رسمي معلن عبر لوحة تحكم النادي.',
          en: trialDesc.trim() || 'Official selection trial published via Club Dashboard.',
        },
        requirements: [
          {
            ar: 'موافقة ولي الأمر لمن هم دون 18 عاماً والالتزام بالزي الرياضي.',
            en: 'Guardian consent for athletes under 18 and standard athletic gear.',
          },
        ],
      });
      pushToast({ tone: 'success', title: cd.trialCreatedToast, description: trialTitle.trim() });
    }
    setTrialModalOpen(false);
  };

  // Applicant Screening Filters & Confirmation Modal
  const [appTrialFilter, setAppTrialFilter] = useState('all');
  const [appStatusFilter, setAppStatusFilter] = useState('all');
  const [decisionModal, setDecisionModal] = useState<{
    applicationId: string;
    athleteName: string;
    nextStatus: ApplicationStatus;
  } | null>(null);
  const [decisionNote, setDecisionNote] = useState('');

  const filteredApplications = useMemo(() => {
    return clubApplications.filter((app) => {
      if (appTrialFilter !== 'all' && app.opportunityId !== appTrialFilter) return false;
      if (appStatusFilter !== 'all' && app.status !== appStatusFilter) return false;
      return true;
    });
  }, [clubApplications, appTrialFilter, appStatusFilter]);

  const handleConfirmDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decisionModal) return;
    updateApplicationStatus(
      decisionModal.applicationId,
      decisionModal.nextStatus,
      decisionNote.trim() || undefined
    );
    pushToast({
      tone: decisionModal.nextStatus === 'rejected' ? 'warning' : 'success',
      title: cd.decisionSuccessToast,
      description: `${decisionModal.athleteName} — ${cd.statusLabels[decisionModal.nextStatus]}`,
    });
    setDecisionModal(null);
    setDecisionNote('');
  };

  const tabLinks: { id: ClubSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t.dashboardShell.overview, icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'profile', label: t.dashboardShell.clubProfile, icon: <Building2 className="h-4 w-4" /> },
    { id: 'trials', label: t.dashboardShell.trials, icon: <FileSpreadsheet className="h-4 w-4" /> },
    { id: 'applicants', label: t.dashboardShell.applicants, icon: <Users className="h-4 w-4" /> },
    { id: 'watchlist', label: t.dashboardShell.watchlist, icon: <Heart className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Club Workspace Banner + Sub-Navigation */}
      <Card elevated className="overflow-hidden">
        <div className="bg-gradient-to-r from-[#0B1F35] via-[#0F2942] to-[#1D4ED8] p-5 text-white sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3.5 text-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 border border-white/25">
                <Building2 className="h-6 w-6 text-[#34D399]" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-lg font-extrabold sm:text-xl">
                    {pick(activeClub.name)}
                  </h2>
                  <Badge
                    tone={activeClub.verified ? 'emerald' : 'amber'}
                    icon={<ShieldCheck className="h-3 w-3" />}
                  >
                    {activeClub.verified ? t.clubsPage.verifiedClub : t.clubsPage.pendingClub}
                  </Badge>
                </div>
                <p className="text-xs text-white/80">
                  {t.clubsPage.types[activeClub.type]} • {pick(MINYA_LOCATION_MAP[activeClub.locationId].name)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={cd.activeClubSelect}
                value={activeClub.id}
                onChange={(e) => handleClubSwitch(e.target.value)}
                className="h-9 rounded-xl border border-white/25 bg-white/10 px-3 text-xs font-medium text-white focus:outline-none [&>option]:text-[#0F172A]"
              >
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {pick(c.name)}
                  </option>
                ))}
              </select>
              <Link to={`/clubs/${activeClub.id}`}>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  {t.clubsPage.viewProfile}
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E2E8F0] bg-[#F8FAF9] px-4 py-3">
          {tabLinks.map((tab) => {
            const active = section === tab.id;
            const target = tab.id === 'overview' ? '/dashboard/club' : `/dashboard/club/${tab.id}`;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(target)}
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
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: cd.kpiTrials, val: clubTrials.length, tone: 'text-[#047857]' },
              { label: cd.kpiApplicants, val: clubApplications.length, tone: 'text-[#1D4ED8]' },
              { label: cd.kpiPendingReview, val: pendingCount, tone: 'text-[#D97706]' },
              { label: cd.kpiWatchlist, val: watchlistAthletes.length, tone: 'text-[#0F2942]' },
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

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card elevated className="lg:col-span-6">
              <CardHeader className="flex items-center justify-between gap-2 text-start">
                <h3 className="font-heading text-base font-bold text-[#0F172A]">
                  {cd.trialsOverviewTitle}
                </h3>
                <Button size="sm" variant="primary" leadingIcon={<Plus className="h-3.5 w-3.5" />} onClick={openNewTrialModal}>
                  {cd.newTrialBtn}
                </Button>
              </CardHeader>
              <CardContent className="space-y-3 text-start">
                {clubTrials.map((opp, idx) => {
                  const pct = Math.min(100, Math.round((opp.applicantsCount / opp.capacity) * 100));
                  return (
                    <div key={opp.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#0F172A]">{pick(opp.title)}</span>
                        <Badge tone={opp.status === 'open' ? 'success' : opp.status === 'closing_soon' ? 'warning' : 'slate'}>
                          {t.opportunityCard[opp.status]}
                        </Badge>
                      </div>
                      <div className="flex justify-between text-[11px] text-[#475569] tabular-nums">
                        <span>{opp.dateISO}</span>
                        <span>
                          {opp.applicantsCount} / {opp.capacity} ({pct}%)
                        </span>
                      </div>
                      <AnimatedProgressBar value={pct} delayMs={idx * 60} />
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card elevated className="lg:col-span-6">
              <CardHeader className="flex items-center justify-between gap-2 text-start">
                <h3 className="font-heading text-base font-bold text-[#0F172A]">
                  {cd.recentActivityTitle}
                </h3>
                <Button size="sm" variant="outline" onClick={() => navigate('/dashboard/club/applicants')}>
                  {t.dashboardShell.applicants}
                </Button>
              </CardHeader>
              <CardContent className="space-y-3 text-start">
                {clubApplications.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#475569]">{cd.noApplicants}</p>
                ) : (
                  clubApplications.slice(0, 4).map((app) => (
                    <div
                      key={app.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0F172A] truncate">
                          {pick(app.athleteName)}
                        </p>
                        <p className="text-xs text-[#475569] tabular-nums">
                          {app.position} • {app.submittedAtISO}
                        </p>
                      </div>
                      <Badge
                        tone={
                          app.status === 'accepted' || app.status === 'invited'
                            ? 'success'
                            : app.status === 'rejected'
                            ? 'danger'
                            : 'amber'
                        }
                      >
                        {cd.statusLabels[app.status]}
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* SECTION 2: CLUB PROFILE EDITOR */}
      {section === 'profile' && (
        <Card elevated>
          <CardHeader className="text-start">
            <h2 className="font-heading text-lg font-bold text-[#0F172A]">{cd.clubProfileTitle}</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveClubProfile} className="space-y-4 text-start">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Input
                  label={cd.clubNameLabel}
                  value={clubName}
                  onChange={(e) => setClubName(e.target.value)}
                  required
                />
                <Select
                  label={cd.clubTypeLabel}
                  value={clubType}
                  onChange={(e) => setClubType(e.target.value as Club['type'])}
                >
                  <option value="club">{t.clubsPage.types.club}</option>
                  <option value="academy">{t.clubsPage.types.academy}</option>
                  <option value="youth_center">{t.clubsPage.types.youth_center}</option>
                </Select>
                <Select
                  label={cd.clubLocationLabel}
                  value={clubLoc}
                  onChange={(e) => setClubLoc(e.target.value as MinyaLocationId)}
                >
                  <LocationSelectOptions includeAll={false} />
                </Select>
                <Input
                  label={cd.clubAddressLabel}
                  value={clubAddress}
                  onChange={(e) => setClubAddress(e.target.value)}
                />
                <Input
                  type="number"
                  min={1}
                  max={100}
                  label={cd.clubCoachesLabel}
                  value={clubCoaches}
                  onChange={(e) => setClubCoaches(Number(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-[#0F172A]">{cd.clubSportsLabel}</p>
                <div className="flex flex-wrap gap-2">
                  {SPORTS_CATALOG.map((sp) => {
                    const selected = clubSports.includes(sp.id);
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => toggleClubSport(sp.id)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#047857] bg-[#047857] text-white'
                            : 'border-[#E2E8F0] bg-[#F8FAF9] text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {pick(sp.name)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Textarea
                  label={cd.clubDescLabel}
                  value={clubDesc}
                  onChange={(e) => setClubDesc(e.target.value)}
                />
                <Textarea
                  label={cd.clubFacilitiesLabel}
                  value={clubFacilitiesText}
                  onChange={(e) => setClubFacilitiesText(e.target.value)}
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" leadingIcon={<Save className="h-4 w-4" />}>
                  {cd.saveClubBtn}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* SECTION 3: TRIAL MANAGEMENT */}
      {section === 'trials' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
              {cd.trialMgmtTitle}
            </h2>
            <Button variant="primary" leadingIcon={<Plus className="h-4 w-4" />} onClick={openNewTrialModal}>
              {cd.newTrialBtn}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {clubTrials.map((opp, idx) => {
              const pct = Math.min(100, Math.round((opp.applicantsCount / opp.capacity) * 100));
              return (
                <ScrollReveal key={opp.id} delayMs={idx * 50}>
                  <Card elevated interactive className="h-full text-start">
                    <CardContent className="space-y-3.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap gap-1.5">
                            <Badge tone="emerald">{pick(SPORTS_MAP[opp.sportId].name)}</Badge>
                            <Badge
                              tone={
                                opp.status === 'open'
                                  ? 'success'
                                  : opp.status === 'closing_soon'
                                  ? 'warning'
                                  : 'slate'
                              }
                            >
                              {t.opportunityCard[opp.status]}
                            </Badge>
                          </div>
                          <h3 className="font-heading text-base font-bold text-[#0F172A] pt-1">
                            {pick(opp.title)}
                          </h3>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          leadingIcon={<Edit3 className="h-3.5 w-3.5" />}
                          onClick={() => openEditTrialModal(opp)}
                        >
                          {cd.editTrialBtn}
                        </Button>
                      </div>

                      <p className="text-xs text-[#475569] line-clamp-2">{pick(opp.description)}</p>

                      <div className="flex flex-wrap gap-3 text-xs text-[#475569] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#047857]" />
                          {opp.dateISO}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#047857]" />
                          {pick(opp.venue)}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold tabular-nums">
                          <span>{t.opportunityCard.capacity}</span>
                          <span>
                            {opp.applicantsCount} / {opp.capacity}
                          </span>
                        </div>
                        <AnimatedProgressBar value={pct} />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                        <div className="flex flex-wrap gap-1">
                          {opp.ageCategories.map((a) => (
                            <Badge key={a} tone="navy">
                              {a}
                            </Badge>
                          ))}
                        </div>
                        <Link to={`/opportunities/${opp.id}`}>
                          <Button size="sm" variant="ghost">
                            {t.opportunityCard.previewAction}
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
      )}

      {/* SECTION 4: APPLICANT SCREENING & WORKFLOW */}
      {section === 'applicants' && (
        <div className="space-y-5">
          <Card elevated>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-start">
              <Select
                label={cd.filterByTrial}
                value={appTrialFilter}
                onChange={(e) => setAppTrialFilter(e.target.value)}
              >
                <option value="all">{cd.allTrials}</option>
                {clubTrials.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {pick(tr.title)}
                  </option>
                ))}
              </Select>
              <Select
                label={cd.filterByStatus}
                value={appStatusFilter}
                onChange={(e) => setAppStatusFilter(e.target.value)}
              >
                <option value="all">{cd.allStatuses}</option>
                {(
                  ['pending', 'shortlisted', 'invited', 'info_requested', 'accepted', 'rejected'] as ApplicationStatus[]
                ).map((st) => (
                  <option key={st} value={st}>
                    {cd.statusLabels[st]}
                  </option>
                ))}
              </Select>
            </CardContent>
          </Card>

          {filteredApplications.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#475569]">
                {cd.noApplicants}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredApplications.map((app, idx) => {
                const opp = opportunities.find((o) => o.id === app.opportunityId);
                const ath = athletes.find((a) => a.id === app.athleteId);
                const visible = ath
                  ? getVisibleAthleteData(ath, activeRole, activeUserId, lang)
                  : null;

                return (
                  <ScrollReveal key={app.id} delayMs={idx * 45}>
                    <Card elevated interactive className="text-start">
                      <CardContent className="space-y-4">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-heading text-base font-bold text-[#0F172A]">
                                {visible ? visible.displayName : pick(app.athleteName)}
                              </h3>
                              {ath && <VerificationBadge tier={ath.verificationTier} />}
                              <Badge
                                tone={
                                  app.status === 'accepted' || app.status === 'invited'
                                    ? 'success'
                                    : app.status === 'rejected'
                                    ? 'danger'
                                    : app.status === 'shortlisted'
                                    ? 'emerald'
                                    : 'amber'
                                }
                              >
                                {cd.statusLabels[app.status]}
                              </Badge>
                            </div>
                            <p className="text-xs text-[#475569] tabular-nums">
                              {opp ? pick(opp.title) : app.opportunityId} • {app.position} • {app.submittedAtISO}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2 shrink-0">
                            <Link to={`/talents/${app.athleteId}`}>
                              <Button size="sm" variant="outline">
                                {cd.viewProfileBtn}
                              </Button>
                            </Link>
                            <Link to={`/talents/${app.athleteId}/passport`}>
                              <Button size="sm" variant="secondary" leadingIcon={<IdCard className="h-3.5 w-3.5" />}>
                                {cd.viewPassportBtn}
                              </Button>
                            </Link>
                          </div>
                        </div>

                        {app.note && (
                          <p className="rounded-xl bg-[#F8FAF9] border border-[#E2E8F0] px-3.5 py-2.5 text-xs text-[#0F172A]">
                            {app.note}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                          <Button
                            size="sm"
                            variant="primary"
                            leadingIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setDecisionModal({
                                applicationId: app.id,
                                athleteName: visible ? visible.displayName : pick(app.athleteName),
                                nextStatus: 'accepted',
                              })
                            }
                          >
                            {cd.actionAccept}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setDecisionModal({
                                applicationId: app.id,
                                athleteName: visible ? visible.displayName : pick(app.athleteName),
                                nextStatus: 'shortlisted',
                              })
                            }
                          >
                            {cd.actionShortlist}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            leadingIcon={<MessageSquare className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setDecisionModal({
                                applicationId: app.id,
                                athleteName: visible ? visible.displayName : pick(app.athleteName),
                                nextStatus: 'info_requested',
                              })
                            }
                          >
                            {cd.actionRequestInfo}
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            leadingIcon={<XCircle className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setDecisionModal({
                                applicationId: app.id,
                                athleteName: visible ? visible.displayName : pick(app.athleteName),
                                nextStatus: 'rejected',
                              })
                            }
                          >
                            {cd.actionReject}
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
      )}

      {/* SECTION 5: CLUB WATCHLIST */}
      {section === 'watchlist' && (
        <div className="space-y-6">
          <div className="space-y-4">
            <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
              {cd.watchlistTitle} ({watchlistAthletes.length})
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {watchlistAthletes.map((ath) => {
                const loc = MINYA_LOCATION_MAP[ath.locationId];
                const visible = getVisibleAthleteData(ath, activeRole, activeUserId, lang);
                return (
                  <Card key={ath.id} elevated interactive className="text-start">
                    <CardContent className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-heading text-base font-bold text-[#0F172A]">
                            {visible.displayName}
                          </h3>
                          <p className="text-xs text-[#475569]">
                            {pick(SPORTS_MAP[ath.sportId].name)} • {pick(ath.position)} • {pick(loc.name)}
                          </p>
                        </div>
                        <Badge tone="navy" className="tabular-nums">
                          {ath.overallRating}
                        </Badge>
                      </div>
                      <VerificationBadge tier={ath.verificationTier} />
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                        <Link to={`/talents/${ath.id}/passport`}>
                          <Button size="sm" variant="outline" leadingIcon={<IdCard className="h-3.5 w-3.5" />}>
                            {cd.viewPassportBtn}
                          </Button>
                        </Link>
                        <Button size="sm" variant="ghost" onClick={() => toggleFavorite(ath.id)}>
                          {cd.removeFromWatchlist}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          <Card elevated>
            <CardHeader className="text-start">
              <h3 className="font-heading text-base font-bold text-[#0F172A]">
                {cd.watchlistAddTitle}
              </h3>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {athletes
                .filter((a) => !favoriteIds.includes(a.id))
                .slice(0, 6)
                .map((ath) => {
                  const visible = getVisibleAthleteData(ath, activeRole, activeUserId, lang);
                  return (
                    <div
                      key={ath.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-3.5 py-2.5 text-start"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0F172A] truncate">
                          {visible.displayName}
                        </p>
                        <p className="text-xs text-[#475569]">
                          {pick(SPORTS_MAP[ath.sportId].name)} • {ath.overallRating}/100
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        leadingIcon={<UserPlus className="h-3.5 w-3.5" />}
                        onClick={() => toggleFavorite(ath.id)}
                      >
                        {cd.addToWatchlist}
                      </Button>
                    </div>
                  );
                })}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Create / Edit Trial Modal */}
      <Modal
        open={trialModalOpen}
        onClose={() => setTrialModalOpen(false)}
        title={editingTrial ? cd.editTrialBtn : cd.newTrialBtn}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveTrial} className="space-y-4 text-start max-h-[75vh] overflow-y-auto px-0.5">
          {trialError && (
            <p className="rounded-xl bg-[#DC2626]/10 px-3 py-2 text-xs font-semibold text-[#DC2626]">
              {trialError}
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label={cd.trialTitleLabel}
              placeholder={cd.trialTitlePlaceholder}
              value={trialTitle}
              onChange={(e) => setTrialTitle(e.target.value)}
            />
            <Select
              label={cd.trialSportLabel}
              value={trialSport}
              onChange={(e) => setTrialSport(e.target.value as SportId)}
            >
              {SPORTS_CATALOG.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {pick(sp.name)}
                </option>
              ))}
            </Select>
            <Input
              label={cd.trialVenueLabel}
              value={trialVenue}
              onChange={(e) => setTrialVenue(e.target.value)}
            />
            <Input
              type="date"
              label={cd.trialDateLabel}
              value={trialDate}
              onChange={(e) => setTrialDate(e.target.value)}
            />
            <Input
              label={cd.trialTimeLabel}
              value={trialTime}
              onChange={(e) => setTrialTime(e.target.value)}
            />
            <Input
              type="number"
              min={5}
              max={300}
              label={cd.trialCapacityLabel}
              value={trialCapacity}
              onChange={(e) => setTrialCapacity(Number(e.target.value))}
            />
            <Input
              label={cd.trialPositionsLabel}
              value={trialPositions}
              onChange={(e) => setTrialPositions(e.target.value)}
            />
            <Select
              label={cd.trialStatusLabel}
              value={trialStatus}
              onChange={(e) => setTrialStatus(e.target.value as OpportunityStatus)}
            >
              <option value="open">{t.opportunityCard.open}</option>
              <option value="closing_soon">{t.opportunityCard.closing_soon}</option>
              <option value="closed">{t.opportunityCard.closed}</option>
            </Select>
            <Select
              label={cd.trialVerifyLabel}
              value={trialVerify}
              onChange={(e) => setTrialVerify(e.target.value as VerificationTier)}
            >
              {VERIFICATION_TIERS.map((tier) => (
                <option key={tier.id} value={tier.id}>
                  {pick(tier.label)}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#0F172A]">{cd.trialAgesLabel}</p>
            <div className="flex flex-wrap gap-2">
              {AGE_CATEGORIES.map((age) => {
                const active = trialAges.includes(age);
                return (
                  <button
                    key={age}
                    type="button"
                    onClick={() => toggleTrialAge(age)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer ${
                      active
                        ? 'border-[#047857] bg-[#047857] text-white'
                        : 'border-[#E2E8F0] bg-[#F8FAF9] text-[#475569]'
                    }`}
                  >
                    {age}
                  </button>
                );
              })}
            </div>
          </div>

          <Textarea
            label={cd.trialDescLabel}
            value={trialDesc}
            onChange={(e) => setTrialDesc(e.target.value)}
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setTrialModalOpen(false)}>
              {t.showcase.close}
            </Button>
            <Button type="submit" variant="primary">
              {cd.saveTrialBtn}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Screening Decision Modal */}
      <Modal
        open={!!decisionModal}
        onClose={() => setDecisionModal(null)}
        title={cd.confirmDecisionTitle}
        description={
          decisionModal
            ? `${decisionModal.athleteName} → ${cd.statusLabels[decisionModal.nextStatus]}`
            : undefined
        }
      >
        <form onSubmit={handleConfirmDecision} className="space-y-4 text-start">
          <Textarea
            label={cd.decisionNoteLabel}
            placeholder={cd.decisionNotePlaceholder}
            value={decisionNote}
            onChange={(e) => setDecisionNote(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDecisionModal(null)}>
              {t.showcase.close}
            </Button>
            <Button
              type="submit"
              variant={decisionModal?.nextStatus === 'rejected' ? 'danger' : 'primary'}
            >
              {cd.confirmDecisionBtn}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
