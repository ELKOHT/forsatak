import React from 'react';
import { Award, CheckCircle2, Dumbbell, FlaskConical, Sparkles, TrendingUp } from 'lucide-react';
import { useI18n } from '../../context/I18nContext';
import { getNormalizedEvaluationDetails } from '../../data/athleteEnrichment';
import type { Athlete, Evaluation } from '../../types/domain';
import { Badge } from '../ui/Badge';
import { AnimatedProgressBar } from '../ui/Motion';

interface EvaluationBreakdownCardProps {
  evaluation: Evaluation;
  athlete?: Athlete;
  compact?: boolean;
}

export const EvaluationBreakdownCard: React.FC<EvaluationBreakdownCardProps> = ({
  evaluation,
  athlete,
  compact = false,
}) => {
  const { t, pick } = useI18n();
  const details = getNormalizedEvaluationDetails(evaluation, athlete);
  const evText = t.dashboardPhase3.evalSystem;

  const domainRows = [
    { key: 'technical', label: evText.technical, val: details.categories.technical },
    { key: 'physical', label: evText.physical, val: details.categories.physical },
    { key: 'tactical', label: evText.tactical, val: details.categories.tactical },
    { key: 'mental', label: evText.mental, val: details.categories.mental },
    { key: 'sportSpecific', label: evText.sportSpecific, val: details.categories.sportSpecific },
  ];

  const levelTone =
    details.performanceLevel === 'elite'
      ? 'emerald'
      : details.performanceLevel === 'competitive'
      ? 'navy'
      : 'amber';

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4 text-start transition-all duration-200 hover:border-[#047857]/35">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-base font-bold text-[#0F172A]">
              {pick(evaluation.evaluatorName)}
            </span>
            <Badge tone={evaluation.evaluatorRole === 'coach' ? 'emerald' : 'navy'}>
              {evaluation.evaluatorRole === 'coach'
                ? t.athleteProfilePage.coachRole
                : t.athleteProfilePage.scoutRole}
            </Badge>
            {evaluation.verifiedBadgeIssued && (
              <Badge tone="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                {t.athleteProfilePage.badgeIssued}
              </Badge>
            )}
          </div>
          <p className="text-xs text-[#475569] tabular-nums">
            {pick(evaluation.evaluatorOrg)} • {evaluation.dateISO}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge tone={levelTone}>{evText.levels[details.performanceLevel]}</Badge>
          <div className="flex h-11 w-14 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2942] to-[#1D4ED8] text-white tabular-nums">
            <span className="text-base font-extrabold leading-none">{evaluation.overallScore}</span>
            <span className="text-[9px] text-white/75">/ 100</span>
          </div>
        </div>
      </div>

      {/* Written Summary */}
      <p className="text-sm leading-relaxed text-[#0F172A]">{pick(evaluation.summary)}</p>

      {/* 5-Domain Breakdown */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {domainRows.map((row, idx) => (
          <div key={row.key} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-[#475569] truncate">{row.label}</span>
              <span className="text-[#0F172A] tabular-nums">{row.val}</span>
            </div>
            <AnimatedProgressBar
              value={row.val}
              delayMs={idx * 45}
              barClassName={
                row.val >= 85
                  ? 'bg-gradient-to-r from-[#047857] to-[#10B981]'
                  : 'bg-gradient-to-r from-[#0F2942] to-[#1D4ED8]'
              }
            />
          </div>
        ))}
      </div>

      {!compact && (
        <div className="grid grid-cols-1 gap-4 pt-1 lg:grid-cols-3">
          {/* Strengths */}
          <div className="rounded-xl border border-[#047857]/20 bg-[#047857]/[0.04] p-3.5 space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857]">
              <Award className="h-3.5 w-3.5" />
              <span>{evText.strengths}</span>
            </p>
            <ul className="space-y-1 text-xs text-[#0F172A]">
              {details.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-[#047857] font-bold">•</span>
                  <span>{pick(s)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Improvements */}
          <div className="rounded-xl border border-[#D97706]/25 bg-[#D97706]/[0.05] p-3.5 space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>{evText.improvements}</span>
            </p>
            <ul className="space-y-1 text-xs text-[#0F172A]">
              {details.improvementAreas.map((im, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-[#D97706] font-bold">•</span>
                  <span>{pick(im)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Simulated Training Recommendations */}
          <div className="rounded-xl border border-[#1D4ED8]/20 bg-[#1D4ED8]/[0.04] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                <Dumbbell className="h-3.5 w-3.5" />
                <span>{evText.recommendations}</span>
              </p>
              <FlaskConical className="h-3.5 w-3.5 text-[#1D4ED8]" />
            </div>
            <ul className="space-y-1 text-xs text-[#0F172A]">
              {details.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <Sparkles className="h-3 w-3 shrink-0 mt-0.5 text-[#1D4ED8]" />
                  <span>{pick(rec)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
