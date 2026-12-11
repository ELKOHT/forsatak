import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { VerificationBadge } from '../../components/domain/VerificationBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Select, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { AnimatedProgressBar } from '../../components/ui/Motion';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { MINYA_LOCATION_MAP, SPORTS_MAP } from '../../data/taxonomy';

export const TrialDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, pick, isRTL } = useI18n();
  const {
    opportunities,
    applications,
    athletes,
    activeRole,
    activeUserId,
    applyToOpportunity,
    pushToast,
  } = useAppState();

  const opp = opportunities.find((o) => o.id === id) ?? opportunities[0];
  const location = MINYA_LOCATION_MAP[opp.locationId];
  const sport = SPORTS_MAP[opp.sportId];
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  const activeAthlete =
    athletes.find((a) => a.id === activeUserId) ?? athletes[0];
  const existingApp = applications.find(
    (app) => app.opportunityId === opp.id && app.athleteId === activeAthlete.id
  );

  const [applyOpen, setApplyOpen] = useState(false);
  const [selectedPos, setSelectedPos] = useState(
    sport.positions[0] ? pick(sport.positions[0].name) : ''
  );
  const [note, setNote] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [consentError, setConsentError] = useState('');

  const fillPct = Math.min(100, Math.round((opp.applicantsCount / opp.capacity) * 100));
  const isClosed = opp.status === 'closed';

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardianConsent) {
      setConsentError(t.trialDetailPage.guardianConsentRequired);
      return;
    }
    setConsentError('');
    applyToOpportunity({
      opportunityId: opp.id,
      position: selectedPos || pick(sport.positions[0].name),
      guardianConsentConfirmed: guardianConsent,
      note,
    });
    setApplyOpen(false);
    setNote('');
    setGuardianConsent(false);
    pushToast({
      tone: 'success',
      title: t.trialDetailPage.applicationSubmittedTitle,
      description: pick(opp.title),
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <Link to="/opportunities">
        <Button variant="ghost" size="sm" leadingIcon={<BackIcon className="h-4 w-4" />}>
          {t.trialDetailPage.backToTrials}
        </Button>
      </Link>

      {/* Main Trial Card */}
      <Card elevated className="overflow-hidden">
        <div className="bg-[#0F2942] p-6 text-white sm:p-8 text-start space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="emerald">{pick(sport.name)}</Badge>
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
            <VerificationBadge tier={opp.requiredVerification} />
          </div>

          <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">
            {pick(opp.title)}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-white/85">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-[#34D399]" />
              {pick(opp.clubName)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#FBBF24]" />
              {pick(location.name)} — {pick(opp.venue)}
            </span>
          </div>
        </div>

        <CardContent className="space-y-6 text-start">
          <p className="text-sm leading-relaxed text-[#0F172A]">{pick(opp.description)}</p>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5">
              <p className="text-xs text-[#475569]">{t.opportunityCard.dateLabel}</p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-bold text-[#0F172A] tabular-nums">
                <Calendar className="h-4 w-4 text-[#047857]" />
                {opp.dateISO}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5">
              <p className="text-xs text-[#475569]">{t.trialDetailPage.timeLabel}</p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
                <Clock className="h-4 w-4 text-[#047857]" />
                {pick(opp.timeLabel)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5">
              <p className="text-xs text-[#475569]">{t.trialDetailPage.targetPositionsLabel}</p>
              <p className="mt-1 text-sm font-bold text-[#0F172A]">{pick(opp.targetPositions)}</p>
            </div>
          </div>

          {/* Capacity & Age Brackets */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#EEF3F0]/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                <Users className="h-4 w-4 text-[#047857]" />
                {t.opportunityCard.capacity}
              </span>
              <span className="font-bold text-[#0F172A] tabular-nums">
                {opp.applicantsCount} / {opp.capacity} ({fillPct}%)
              </span>
            </div>
            <AnimatedProgressBar value={fillPct} trackClassName="h-2.5 w-full overflow-hidden rounded-full bg-white" />
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-medium text-[#475569]">{t.opportunityCard.ages}:</span>
              {opp.ageCategories.map((age) => (
                <Badge key={age} tone="navy">
                  {age}
                </Badge>
              ))}
            </div>
          </div>

          {/* Eligibility Banner */}
          <div className="flex items-start gap-3 rounded-2xl border border-[#047857]/25 bg-[#047857]/[0.05] p-4">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#047857] mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-bold text-[#0F172A]">{t.trialDetailPage.eligibilityTitle}</p>
              <p className="text-[#475569]">
                {activeRole === 'athlete'
                  ? opp.requiredVerification === 'coach_verified'
                    ? t.trialDetailPage.eligibleVerifyWarn
                    : t.trialDetailPage.eligibleOk
                  : t.trialDetailPage.eligibilityGeneral}
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
            <Link to={`/clubs/${opp.clubId}`}>
              <Button variant="outline" leadingIcon={<Building2 className="h-4 w-4" />}>
                {t.trialDetailPage.viewClubCta}
              </Button>
            </Link>

            {existingApp ? (
              <Badge tone="success" icon={<CheckCircle2 className="h-4 w-4" />} className="px-4 py-2 text-sm">
                {t.trialDetailPage.alreadyApplied}
              </Badge>
            ) : isClosed ? (
              <Button variant="outline" disabled>
                {t.trialDetailPage.closedBtn}
              </Button>
            ) : (
              <Button variant="primary" size="lg" onClick={() => setApplyOpen(true)}>
                {t.trialDetailPage.applyCta}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Requirements */}
      <Card elevated>
        <CardHeader className="text-start">
          <h2 className="font-heading text-lg font-bold text-[#0F172A]">
            {t.trialDetailPage.requirementsTitle}
          </h2>
        </CardHeader>
        <CardContent className="space-y-2.5 text-start">
          {opp.requirements.map((req, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#0F172A]"
            >
              <CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" />
              <span>{pick(req)}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Application Modal with Guardian Consent */}
      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title={t.trialDetailPage.applyModalTitle}
        description={pick(opp.title)}
      >
        <form onSubmit={handleApplySubmit} className="space-y-4 text-start">
          <p className="rounded-xl bg-[#EEF3F0] px-3 py-2 text-xs font-medium text-[#475569]">
            {t.trialDetailPage.switchAthleteHint} ({pick(activeAthlete.fullName)})
          </p>

          <Select
            label={t.trialDetailPage.positionInputLabel}
            value={selectedPos}
            onChange={(e) => setSelectedPos(e.target.value)}
          >
            {sport.positions.map((pos) => (
              <option key={pos.id} value={pick(pos.name)}>
                {pick(pos.name)}
              </option>
            ))}
          </Select>

          <Textarea
            label={t.trialDetailPage.noteInputLabel}
            placeholder={t.trialDetailPage.notePlaceholder}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="space-y-1.5 rounded-xl border border-[#D97706]/30 bg-[#D97706]/10 p-3">
            <label className="flex items-start gap-2.5 text-xs font-medium text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={guardianConsent}
                onChange={(e) => {
                  setGuardianConsent(e.target.checked);
                  if (e.target.checked) setConsentError('');
                }}
                className="mt-0.5 h-4 w-4 accent-[#047857]"
              />
              <span>{t.trialDetailPage.guardianConsentLabel}</span>
            </label>
            {consentError && <p className="text-xs font-semibold text-[#DC2626]">{consentError}</p>}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setApplyOpen(false)}>
              {t.showcase.close}
            </Button>
            <Button type="submit" variant="primary">
              {t.trialDetailPage.submitApplication}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
