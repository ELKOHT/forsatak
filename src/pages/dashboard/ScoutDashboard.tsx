import React, { useMemo, useState } from 'react';
import {
  Award,
  Compass,
  Heart,
  IdCard,
  LayoutDashboard,
  MapPin,
  NotebookPen,
  Save,
  Search,
  Send,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AthletePreviewCard } from '../../components/domain/AthletePreviewCard';
import { EvaluationBreakdownCard } from '../../components/domain/EvaluationBreakdownCard';
import { EvaluationForm } from '../../components/domain/EvaluationForm';
import { SkillRadarChart } from '../../components/domain/SkillRadarChart';
import { VerificationBadge } from '../../components/domain/VerificationBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { AnimatedCounter, ScrollReveal } from '../../components/ui/Motion';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { MINYA_LOCATION_MAP, SPORTS_CATALOG, SPORTS_MAP } from '../../data/taxonomy';
import { getVisibleAthleteData } from '../../utils/privacy';

export type ScoutSection = 'overview' | 'discover' | 'shortlists' | 'outreach';

interface ScoutDashboardProps {
  section: ScoutSection;
}

export const ScoutDashboard: React.FC<ScoutDashboardProps> = ({ section }) => {
  const { lang, t, pick } = useI18n();
  const navigate = useNavigate();
  const {
    athletes,
    evaluations,
    favoriteIds,
    toggleFavorite,
    outreachRequests,
    sendOutreachRequest,
    scoutNotes,
    saveScoutNote,
    activeRole,
    activeUserId,
    pushToast,
  } = useAppState();

  const scText = t.dashboardPhase3.scoutDash;

  const shortlistedAthletes = useMemo(
    () => athletes.filter((a) => favoriteIds.includes(a.id)),
    [athletes, favoriteIds]
  );

  const scoutReports = useMemo(
    () => evaluations.filter((e) => e.evaluatorRole === 'scout'),
    [evaluations]
  );

  const verifiedCount = useMemo(
    () => athletes.filter((a) => a.verificationTier !== 'unverified').length,
    [athletes]
  );

  const topProspects = useMemo(
    () => [...athletes].sort((a, b) => b.overallRating - a.overallRating).slice(0, 3),
    [athletes]
  );

  // Comparison state
  const [compareAId, setCompareAId] = useState<string>(athletes[0]?.id ?? 'ath-omar');
  const [compareBId, setCompareBId] = useState<string>(athletes[1]?.id ?? 'ath-youssef');
  const [searchQuery, setSearchQuery] = useState('');
  const [sportFilter, setSportFilter] = useState('all');

  const compareA = athletes.find((a) => a.id === compareAId) ?? athletes[0];
  const compareB = athletes.find((a) => a.id === compareBId) ?? athletes[1];

  const filteredQuickList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return athletes.filter((a) => {
      if (sportFilter !== 'all' && a.sportId !== sportFilter) return false;
      if (!q) return true;
      return `${a.fullName.ar} ${a.fullName.en} ${a.position.ar} ${a.position.en}`
        .toLowerCase()
        .includes(q);
    });
  }, [athletes, searchQuery, sportFilter]);

  // Private Notes draft state
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Invite Modal State
  const [inviteTargetId, setInviteTargetId] = useState<string | null>(null);
  const [inviteMessage, setInviteMessage] = useState('');
  const inviteAthlete = athletes.find((a) => a.id === inviteTargetId);

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteAthlete || !inviteMessage.trim()) return;
    sendOutreachRequest({
      athleteId: inviteAthlete.id,
      requestType: 'trial_invite',
      message: inviteMessage.trim(),
      mediatedViaGuardian: inviteAthlete.age < 18,
    });
    pushToast({
      tone: 'success',
      title: scText.inviteSentToast,
      description: pick(inviteAthlete.fullName),
    });
    setInviteMessage('');
    setInviteTargetId(null);
  };

  const tabLinks: { id: ScoutSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t.dashboardShell.overview, icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'discover', label: t.dashboardShell.discover, icon: <Compass className="h-4 w-4" /> },
    { id: 'shortlists', label: t.dashboardShell.shortlists, icon: <Heart className="h-4 w-4" /> },
    { id: 'outreach', label: t.dashboardShell.outreach, icon: <Send className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Top Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabLinks.map((tab) => {
            const active = section === tab.id;
            const path = tab.id === 'overview' ? '/dashboard/scout' : `/dashboard/scout/${tab.id}`;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(path)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#047857] text-white shadow-xs'
                    : 'bg-[#F8FAF9] border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        <Link to="/talents">
          <Button size="sm" variant="outline" leadingIcon={<Search className="h-3.5 w-3.5" />}>
            {t.nav.talents}
          </Button>
        </Link>
      </div>

      {/* SECTION 1: SCOUT OVERVIEW */}
      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: scText.kpiShortlisted, val: shortlistedAthletes.length, tone: 'text-[#DC2626]' },
              { label: scText.kpiInvitesSent, val: outreachRequests.length, tone: 'text-[#D97706]' },
              { label: scText.kpiReportsSubmitted, val: scoutReports.length, tone: 'text-[#1D4ED8]' },
              { label: scText.kpiVerifiedPool, val: verifiedCount, tone: 'text-[#047857]' },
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

          {/* Quick Discovery Shortcuts */}
          <Card elevated>
            <CardHeader className="text-start">
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {scText.quickShortcutsTitle}
              </h2>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {SPORTS_CATALOG.slice(0, 4).map((sp) => (
                <Link
                  key={sp.id}
                  to={`/talents?sport=${sp.id}`}
                  className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5 text-start transition-all hover:border-[#047857] hover:bg-white"
                >
                  <div>
                    <p className="font-heading text-sm font-bold text-[#0F172A]">{pick(sp.name)}</p>
                    <p className="text-xs text-[#475569] tabular-nums">
                      {athletes.filter((a) => a.sportId === sp.id).length} {t.talentsPage.resultsCount}
                    </p>
                  </div>
                  <Trophy className="h-5 w-5 text-[#047857]" />
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Top Prospects */}
          <div className="space-y-4">
            <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
              {scText.topProspectsTitle}
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {topProspects.map((ath, idx) => (
                <ScrollReveal key={ath.id} delayMs={idx * 80}>
                  <AthletePreviewCard
                    athlete={ath}
                    onInspect={(a) => navigate(`/talents/${a.id}`)}
                  />
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: DISCOVERY & SIDE-BY-SIDE COMPARISON */}
      {section === 'discover' && (
        <div className="space-y-6">
          <Card elevated>
            <CardHeader className="text-start">
              <h2 className="font-heading text-xl font-bold text-[#0F172A]">
                {scText.compareTitle}
              </h2>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-start">
                <Select
                  label={scText.compareSlotA}
                  value={compareA.id}
                  onChange={(e) => setCompareAId(e.target.value)}
                >
                  {athletes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {pick(a.fullName)} — {pick(SPORTS_MAP[a.sportId].name)} ({a.overallRating})
                    </option>
                  ))}
                </Select>
                <Select
                  label={scText.compareSlotB}
                  value={compareB.id}
                  onChange={(e) => setCompareBId(e.target.value)}
                >
                  {athletes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {pick(a.fullName)} — {pick(SPORTS_MAP[a.sportId].name)} ({a.overallRating})
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
                <div className="flex flex-col items-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4 lg:col-span-6">
                  <p className="mb-2 text-xs font-bold text-[#475569]">{scText.compareOverlapTitle}</p>
                  <SkillRadarChart
                    skills={compareA.skills}
                    primaryLabel={pick(compareA.fullName)}
                    compareSkills={compareB.skills}
                    compareLabel={pick(compareB.fullName)}
                    size={300}
                  />
                </div>

                <div className="space-y-3 lg:col-span-6 text-start">
                  <p className="text-xs font-bold text-[#475569]">{scText.compareMetricsTitle}</p>
                  <div className="overflow-hidden rounded-2xl border border-[#E2E8F0]">
                    <table className="w-full text-xs sm:text-sm">
                      <thead className="bg-[#EEF3F0]/80 text-[#0F172A]">
                        <tr>
                          <th className="px-3.5 py-2.5 text-start font-bold">-</th>
                          <th className="px-3.5 py-2.5 text-start font-bold text-[#047857]">
                            {pick(compareA.fullName)}
                          </th>
                          <th className="px-3.5 py-2.5 text-start font-bold text-[#D97706]">
                            {pick(compareB.fullName)}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0] bg-white tabular-nums">
                        <tr>
                          <td className="px-3.5 py-2.5 font-semibold">{t.athleteCard.rating}</td>
                          <td className="px-3.5 py-2.5 font-bold">{compareA.overallRating}</td>
                          <td className="px-3.5 py-2.5 font-bold">{compareB.overallRating}</td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-semibold">{t.talentsPage.ageLabel}</td>
                          <td className="px-3.5 py-2.5">{compareA.ageCategory}</td>
                          <td className="px-3.5 py-2.5">{compareB.ageCategory}</td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-semibold">{t.athleteCard.height}</td>
                          <td className="px-3.5 py-2.5">{compareA.benchmarks.heightCm} {t.athleteCard.cm}</td>
                          <td className="px-3.5 py-2.5">{compareB.benchmarks.heightCm} {t.athleteCard.cm}</td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-semibold">{t.skills.speed}</td>
                          <td className="px-3.5 py-2.5">{compareA.skills.speed}</td>
                          <td className="px-3.5 py-2.5">{compareB.skills.speed}</td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-semibold">{t.skills.technique}</td>
                          <td className="px-3.5 py-2.5">{compareA.skills.technique}</td>
                          <td className="px-3.5 py-2.5">{compareB.skills.technique}</td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-semibold">{t.skills.tactics}</td>
                          <td className="px-3.5 py-2.5">{compareA.skills.tactics}</td>
                          <td className="px-3.5 py-2.5">{compareB.skills.tactics}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Roster Search */}
          <Card elevated>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-3 start-3.5 h-4 w-4 text-[#64748B]" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.talentsPage.searchPlaceholder}
                    className="ps-9"
                  />
                </div>
                <Select value={sportFilter} onChange={(e) => setSportFilter(e.target.value)}>
                  <option value="all">{t.sports.all}</option>
                  {SPORTS_CATALOG.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {pick(sp.name)}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredQuickList.slice(0, 6).map((ath) => (
                  <AthletePreviewCard
                    key={ath.id}
                    athlete={ath}
                    onInspect={(a) => navigate(`/talents/${a.id}`)}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* SECTION 3: SHORTLISTS & PRIVATE SCOUTING NOTES */}
      {section === 'shortlists' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
              {scText.shortlistTitle}
            </h2>
            <Badge tone="emerald" className="tabular-nums">
              {shortlistedAthletes.length}
            </Badge>
          </div>

          {shortlistedAthletes.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center space-y-3">
                <p className="text-sm text-[#475569]">{scText.shortlistEmpty}</p>
                <Link to="/talents">
                  <Button variant="primary">{t.nav.talents}</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {shortlistedAthletes.map((ath) => {
                const view = getVisibleAthleteData(ath, activeRole, activeUserId, lang);
                const loc = MINYA_LOCATION_MAP[ath.locationId];
                const savedNote = scoutNotes[ath.id]?.note ?? '';
                const draft = noteDrafts[ath.id] ?? savedNote;

                return (
                  <Card key={ath.id} elevated className="text-start">
                    <CardContent className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-heading text-base font-bold text-[#0F172A]">
                              {view.displayName}
                            </h3>
                            <VerificationBadge tier={ath.verificationTier} />
                          </div>
                          <p className="text-xs text-[#475569]">
                            {pick(SPORTS_MAP[ath.sportId].name)} • {pick(ath.position)} •{' '}
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-[#047857]" />
                              {pick(loc.name)}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="rounded-xl bg-[#0F2942] px-2.5 py-1 text-xs font-bold text-white tabular-nums">
                            {ath.overallRating}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(ath.id)}
                            className="rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/10 p-2 text-[#DC2626] cursor-pointer"
                            aria-label="Remove from shortlist"
                          >
                            <Heart className="h-4 w-4 fill-current" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Textarea
                          label={scText.privateNoteLabel}
                          placeholder={scText.privateNotePlaceholder}
                          value={draft}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [ath.id]: e.target.value }))
                          }
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              variant="amber"
                              leadingIcon={<Send className="h-3.5 w-3.5" />}
                              onClick={() => setInviteTargetId(ath.id)}
                            >
                              {scText.sendInviteBtn}
                            </Button>
                            <Link to={`/talents/${ath.id}/passport`}>
                              <Button size="sm" variant="outline" leadingIcon={<IdCard className="h-3.5 w-3.5" />}>
                                {t.talentsEnhanced.viewPassport}
                              </Button>
                            </Link>
                          </div>
                          <Button
                            size="sm"
                            variant="primary"
                            leadingIcon={<Save className="h-3.5 w-3.5" />}
                            onClick={() => {
                              saveScoutNote(ath.id, draft);
                              pushToast({
                                tone: 'success',
                                title: scText.noteSavedToast,
                                description: view.displayName,
                              });
                            }}
                          >
                            {scText.saveNoteBtn}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: INVITATIONS & SCOUT EVALUATION SUBMISSION */}
      {section === 'outreach' && (
        <div className="space-y-6">
          {/* Outreach Log */}
          <Card elevated>
            <CardHeader className="flex flex-wrap items-center justify-between gap-2 text-start">
              <div className="flex items-center gap-2">
                <NotebookPen className="h-5 w-5 text-[#047857]" />
                <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                  {scText.outreachLogTitle}
                </h2>
              </div>
              <Button
                size="sm"
                variant="amber"
                leadingIcon={<Send className="h-3.5 w-3.5" />}
                onClick={() => setInviteTargetId(athletes[0].id)}
              >
                {scText.newInviteTitle}
              </Button>
            </CardHeader>
            <CardContent className="space-y-3 text-start">
              {outreachRequests.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#475569]">{scText.noOutreachYet}</p>
              ) : (
                outreachRequests.map((req) => {
                  const target = athletes.find((a) => a.id === req.athleteId);
                  return (
                    <div
                      key={req.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-heading text-sm font-bold text-[#0F172A]">
                            {target ? pick(target.fullName) : req.athleteId}
                          </span>
                          <Badge
                            tone={
                              req.status === 'accepted'
                                ? 'success'
                                : req.status === 'declined'
                                ? 'danger'
                                : 'amber'
                            }
                          >
                            {t.dashboardPhase3.athleteDash.inviteStatus[req.status]}
                          </Badge>
                        </div>
                        <p className="text-xs text-[#475569]">{req.message}</p>
                        <p className="text-[11px] text-[#64748B] tabular-nums">{req.createdAtISO}</p>
                      </div>
                      {target && (
                        <Link to={`/talents/${target.id}`}>
                          <Button size="sm" variant="outline">
                            {t.athleteCard.inspectPrivacy}
                          </Button>
                        </Link>
                      )}
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Scout Evaluation Submission */}
          <EvaluationForm evaluatorRole="scout" />

          {/* Recent Scout Reports */}
          {scoutReports.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-heading text-lg font-bold text-[#0F172A] text-start">
                {t.athleteProfilePage.scoutRole}
              </h3>
              {scoutReports.map((ev) => (
                <EvaluationBreakdownCard
                  key={ev.id}
                  evaluation={ev}
                  athlete={athletes.find((a) => a.id === ev.athleteId)}
                  compact
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Safe Trial Invite Modal */}
      <Modal
        open={!!inviteTargetId}
        onClose={() => setInviteTargetId(null)}
        title={scText.newInviteTitle}
        description={inviteAthlete ? pick(inviteAthlete.fullName) : undefined}
      >
        <form onSubmit={handleSendInvite} className="space-y-4 text-start">
          <Select
            label={t.dashboardPhase3.evalSystem.selectAthlete}
            value={inviteTargetId ?? athletes[0].id}
            onChange={(e) => setInviteTargetId(e.target.value)}
          >
            {athletes.map((a) => (
              <option key={a.id} value={a.id}>
                {pick(a.fullName)} — {pick(SPORTS_MAP[a.sportId].name)}
              </option>
            ))}
          </Select>

          {inviteAthlete && inviteAthlete.age < 18 && (
            <div className="flex items-start gap-2 rounded-xl border border-[#D97706]/30 bg-[#D97706]/10 p-3 text-xs text-[#0F172A]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#B45309] mt-0.5" />
              <span>{scText.inviteMinorNote}</span>
            </div>
          )}

          <Textarea
            label={scText.inviteMsgLabel}
            placeholder={scText.inviteMsgPlaceholder}
            value={inviteMessage}
            onChange={(e) => setInviteMessage(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setInviteTargetId(null)}>
              {t.showcase.close}
            </Button>
            <Button type="submit" variant="primary" leadingIcon={<Award className="h-4 w-4" />}>
              {scText.sendInviteBtn}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
