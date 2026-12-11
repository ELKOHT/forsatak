import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  IdCard,
  LayoutDashboard,
  MapPin,
  Search,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EvaluationBreakdownCard } from '../../components/domain/EvaluationBreakdownCard';
import { EvaluationForm } from '../../components/domain/EvaluationForm';
import { PerformanceTrendChart } from '../../components/domain/PerformanceTrendChart';
import { VerificationBadge } from '../../components/domain/VerificationBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { AnimatedCounter, AnimatedProgressBar, ScrollReveal } from '../../components/ui/Motion';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { getAthleteProgressHistory } from '../../data/athleteEnrichment';
import { MINYA_LOCATION_MAP, SPORTS_CATALOG, SPORTS_MAP } from '../../data/taxonomy';

export type CoachSection = 'overview' | 'roster' | 'evaluate' | 'reports';

interface CoachDashboardProps {
  section: CoachSection;
}

export const CoachDashboard: React.FC<CoachDashboardProps> = ({ section }) => {
  const { t, pick } = useI18n();
  const navigate = useNavigate();
  const {
    athletes,
    evaluations,
    setAthleteVerificationTier,
    pushToast,
  } = useAppState();

  const coachText = t.dashboardPhase3.coachDash;

  const [selectedAthleteId, setSelectedAthleteId] = useState<string>(athletes[0]?.id ?? 'ath-omar');
  const [searchQuery, setSearchQuery] = useState('');
  const [sportFilter, setSportFilter] = useState('all');

  const verifiedCount = useMemo(
    () => athletes.filter((a) => a.verificationTier !== 'unverified').length,
    [athletes]
  );

  const avgRating = useMemo(
    () =>
      Math.round(
        athletes.reduce((sum, a) => sum + a.overallRating, 0) / Math.max(1, athletes.length)
      ),
    [athletes]
  );

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return athletes.filter((a) => {
      if (sportFilter !== 'all' && a.sportId !== sportFilter) return false;
      if (!q) return true;
      return `${a.fullName.ar} ${a.fullName.en} ${a.position.ar} ${a.position.en}`
        .toLowerCase()
        .includes(q);
    });
  }, [athletes, searchQuery, sportFilter]);

  const selectedAthlete = athletes.find((a) => a.id === selectedAthleteId) ?? athletes[0];
  const selectedProgress = getAthleteProgressHistory(selectedAthlete);

  const tabLinks: { id: CoachSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t.dashboardShell.overview, icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'roster', label: t.dashboardShell.roster, icon: <Users className="h-4 w-4" /> },
    { id: 'evaluate', label: t.dashboardShell.evaluate, icon: <Award className="h-4 w-4" /> },
    { id: 'reports', label: t.dashboardShell.reports, icon: <BarChart3 className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabLinks.map((tab) => {
            const active = section === tab.id;
            const path = tab.id === 'overview' ? '/dashboard/coach' : `/dashboard/coach/${tab.id}`;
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
        <Button
          size="sm"
          variant="primary"
          leadingIcon={<Award className="h-3.5 w-3.5" />}
          onClick={() => navigate('/dashboard/coach/evaluate')}
        >
          {t.dashboardShell.evaluate}
        </Button>
      </div>

      {/* SECTION 1: COACH OVERVIEW */}
      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: coachText.kpiSquad, val: athletes.length, tone: 'text-[#0F2942]' },
              { label: coachText.kpiVerified, val: verifiedCount, tone: 'text-[#047857]' },
              { label: coachText.kpiEvals, val: evaluations.length, tone: 'text-[#1D4ED8]' },
              { label: coachText.kpiAvgRating, val: avgRating, tone: 'text-[#D97706]' },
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
            {/* Squad Readiness List */}
            <Card elevated className="lg:col-span-6">
              <CardHeader className="text-start">
                <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                  {coachText.squadProgressTitle}
                </h2>
              </CardHeader>
              <CardContent className="space-y-3 text-start">
                {athletes.slice(0, 6).map((ath, idx) => (
                  <div
                    key={ath.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#0F172A]">{pick(ath.fullName)}</span>
                      <div className="flex items-center gap-2">
                        <VerificationBadge tier={ath.verificationTier} />
                        <span className="font-bold text-[#047857] tabular-nums">
                          {ath.overallRating}/100
                        </span>
                      </div>
                    </div>
                    <AnimatedProgressBar value={ath.overallRating} delayMs={idx * 50} />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Selected Athlete Trajectory */}
            <Card elevated className="lg:col-span-6">
              <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-start">
                <h2 className="font-heading text-base font-bold text-[#0F172A]">
                  {coachText.playerProgressTitle}
                </h2>
                <Select
                  value={selectedAthleteId}
                  onChange={(e) => setSelectedAthleteId(e.target.value)}
                  className="h-9 text-xs"
                >
                  {athletes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {pick(a.fullName)}
                    </option>
                  ))}
                </Select>
              </CardHeader>
              <CardContent>
                <PerformanceTrendChart milestones={selectedProgress} />
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* SECTION 2: ROSTER & ENDORSEMENTS */}
      {section === 'roster' && (
        <div className="space-y-5">
          <Card elevated>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredRoster.map((ath) => {
              const loc = MINYA_LOCATION_MAP[ath.locationId];
              const isEndorsed = ath.verificationTier !== 'unverified';
              return (
                <Card key={ath.id} elevated interactive className="text-start">
                  <CardContent className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-heading text-base font-bold text-[#0F172A]">
                            {pick(ath.fullName)}
                          </h3>
                          <VerificationBadge tier={ath.verificationTier} />
                        </div>
                        <p className="text-xs text-[#475569]">
                          {pick(SPORTS_MAP[ath.sportId].name)} • {pick(ath.position)} • {ath.ageCategory} •{' '}
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-[#047857]" />
                            {pick(loc.name)}
                          </span>
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#0F2942] px-2.5 py-1 text-xs font-bold text-white tabular-nums">
                        {ath.overallRating}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                      <div className="flex flex-wrap gap-2">
                        {isEndorsed ? (
                          <Badge tone="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                            {coachText.endorsedBadge}
                          </Badge>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            leadingIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                            onClick={() => {
                              setAthleteVerificationTier(ath.id, 'coach_verified');
                              pushToast({
                                tone: 'success',
                                title: coachText.endorsedBadge,
                                description: pick(ath.fullName),
                              });
                            }}
                          >
                            {coachText.endorseBtn}
                          </Button>
                        )}
                        <Link to={`/talents/${ath.id}/passport`}>
                          <Button size="sm" variant="ghost" leadingIcon={<IdCard className="h-3.5 w-3.5" />}>
                            {t.talentsEnhanced.viewPassport}
                          </Button>
                        </Link>
                      </div>

                      <Button
                        size="sm"
                        variant="primary"
                        leadingIcon={<TrendingUp className="h-3.5 w-3.5" />}
                        onClick={() => {
                          setSelectedAthleteId(ath.id);
                          navigate('/dashboard/coach/evaluate');
                        }}
                      >
                        {coachText.evaluatePlayerBtn}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3: EVALUATION STUDIO */}
      {section === 'evaluate' && (
        <EvaluationForm
          evaluatorRole="coach"
          selectedAthleteId={selectedAthleteId}
          onAthleteChange={setSelectedAthleteId}
          onSubmitted={() => navigate('/dashboard/coach/reports')}
        />
      )}

      {/* SECTION 4: EVALUATION HISTORY & TRAINING RECOMMENDATIONS */}
      {section === 'reports' && (
        <div className="space-y-5">
          <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
            {coachText.historyTitle}
          </h2>
          {evaluations.map((ev, idx) => (
            <ScrollReveal key={ev.id} delayMs={idx * 50}>
              <EvaluationBreakdownCard
                evaluation={ev}
                athlete={athletes.find((a) => a.id === ev.athleteId)}
              />
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
};
