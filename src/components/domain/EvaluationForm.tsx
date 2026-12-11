import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, FlaskConical, Send } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import {
  deriveEvaluationCategories,
  deriveStrengthsAndImprovements,
  getPerformanceLevel,
} from '../../data/athleteEnrichment';
import { SPORTS_MAP } from '../../data/taxonomy';
import type { Athlete, SkillMetrics } from '../../types/domain';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Select, Textarea } from '../ui/Input';
import { SkillRadarChart } from './SkillRadarChart';

interface EvaluationFormProps {
  evaluatorRole: 'coach' | 'scout';
  selectedAthleteId?: string;
  onAthleteChange?: (athleteId: string) => void;
  onSubmitted?: (athleteId: string) => void;
}

const SKILL_KEYS: (keyof SkillMetrics)[] = [
  'speed',
  'stamina',
  'technique',
  'tactics',
  'teamwork',
  'discipline',
];

export const EvaluationForm: React.FC<EvaluationFormProps> = ({
  evaluatorRole,
  selectedAthleteId,
  onAthleteChange,
  onSubmitted,
}) => {
  const { lang, t, pick } = useI18n();
  const { athletes, submitEvaluation, pushToast } = useAppState();
  const evText = t.dashboardPhase3.evalSystem;

  const [internalAthleteId, setInternalAthleteId] = useState<string>(
    selectedAthleteId ?? athletes[0]?.id ?? 'ath-omar'
  );
  const activeId = selectedAthleteId ?? internalAthleteId;
  const targetAthlete: Athlete = athletes.find((a) => a.id === activeId) ?? athletes[0];

  const [skills, setSkills] = useState<SkillMetrics>({ ...targetAthlete.skills });
  const [summaryText, setSummaryText] = useState('');
  const [issueBadge, setIssueBadge] = useState(evaluatorRole === 'coach');
  const [summaryError, setSummaryError] = useState('');

  const handleSelectAthlete = (nextId: string) => {
    const found = athletes.find((a) => a.id === nextId);
    if (found) {
      setSkills({ ...found.skills });
    }
    setInternalAthleteId(nextId);
    onAthleteChange?.(nextId);
  };

  const overallScore = useMemo(() => {
    const total = SKILL_KEYS.reduce((sum, key) => sum + skills[key], 0);
    return Math.round(total / SKILL_KEYS.length);
  }, [skills]);

  const categories = useMemo(
    () => deriveEvaluationCategories(skills, overallScore),
    [skills, overallScore]
  );
  const performanceLevel = getPerformanceLevel(overallScore);
  const previewInsights = useMemo(
    () => deriveStrengthsAndImprovements(skills, targetAthlete),
    [skills, targetAthlete]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (summaryText.trim().length < 10) {
      setSummaryError(evText.summaryError);
      return;
    }
    setSummaryError('');

    submitEvaluation({
      athleteId: targetAthlete.id,
      evaluatorRole,
      skills,
      categories,
      overallScore,
      summary: {
        ar: summaryText.trim(),
        en: summaryText.trim(),
      },
      strengths: previewInsights.strengths,
      improvementAreas: previewInsights.improvementAreas,
      recommendations: previewInsights.recommendations,
      issueVerifiedBadge: evaluatorRole === 'coach' ? issueBadge : false,
    });

    pushToast({
      tone: 'success',
      title: evText.submittedToast,
      description: `${pick(targetAthlete.fullName)} — ${overallScore}/100`,
    });
    setSummaryText('');
    onSubmitted?.(targetAthlete.id);
  };

  return (
    <Card elevated>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3 text-start">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#047857]" />
            <h2 className="font-heading text-lg font-bold text-[#0F172A]">{evText.title}</h2>
          </div>
          <Badge tone="navy" icon={<FlaskConical className="h-3 w-3" />}>
            {t.dashboardPhase3.simulatedBadge}
          </Badge>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge tone={performanceLevel === 'elite' ? 'emerald' : 'amber'}>
            {evText.levels[performanceLevel]}
          </Badge>
          <div className="rounded-xl bg-gradient-to-br from-[#0F2942] to-[#1D4ED8] px-3.5 py-1.5 text-white text-center tabular-nums">
            <span className="text-lg font-extrabold">{overallScore}</span>
            <span className="text-[11px] text-white/80 ms-1">/ 100</span>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12 text-start">
          {/* Left: Athlete Picker + 6-Axis Sliders */}
          <div className="space-y-5 lg:col-span-7">
            <Select
              label={evText.selectAthlete}
              value={targetAthlete.id}
              onChange={(e) => handleSelectAthlete(e.target.value)}
            >
              {athletes.map((ath) => (
                <option key={ath.id} value={ath.id}>
                  {pick(ath.fullName)} — {pick(SPORTS_MAP[ath.sportId].name)} ({ath.overallRating})
                </option>
              ))}
            </Select>

            <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#475569]">
                {evText.skills6Axis}
              </p>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {SKILL_KEYS.map((key) => (
                  <label key={key} className="space-y-1 block">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#0F172A]">{t.skills[key]}</span>
                      <span className="text-[#047857] tabular-nums">{skills[key]} / 100</span>
                    </div>
                    <input
                      type="range"
                      min={45}
                      max={99}
                      value={skills[key]}
                      onChange={(e) =>
                        setSkills((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                      }
                      className="w-full accent-[#047857] cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Auto-Computed 5 Domains */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {[
                { label: evText.technical, val: categories.technical },
                { label: evText.physical, val: categories.physical },
                { label: evText.tactical, val: categories.tactical },
                { label: evText.mental, val: categories.mental },
                { label: evText.sportSpecific, val: categories.sportSpecific },
              ].map((d) => (
                <div
                  key={d.label}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-2.5 text-center"
                >
                  <p className="text-[11px] text-[#475569] truncate">{d.label}</p>
                  <p className="mt-1 font-heading text-base font-bold text-[#0F2942] tabular-nums">
                    {d.val}
                  </p>
                </div>
              ))}
            </div>

            <Textarea
              label={evText.summaryLabel}
              placeholder={evText.summaryPlaceholder}
              value={summaryText}
              onChange={(e) => {
                setSummaryText(e.target.value);
                if (summaryError) setSummaryError('');
              }}
              error={summaryError}
            />

            {evaluatorRole === 'coach' && (
              <label className="flex items-center gap-2.5 rounded-xl border border-[#047857]/25 bg-[#047857]/[0.05] px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={issueBadge}
                  onChange={(e) => setIssueBadge(e.target.checked)}
                  className="h-4 w-4 accent-[#047857]"
                />
                <span>{evText.issueBadgeLabel}</span>
              </label>
            )}

            <div className="flex justify-end">
              <Button type="submit" variant="primary" leadingIcon={<Send className="h-4 w-4" />}>
                {evText.submitBtn}
              </Button>
            </div>
          </div>

          {/* Right: Live Radar Overlay + Derived Strengths/Improvements */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4 flex flex-col items-center">
              <SkillRadarChart
                skills={skills}
                primaryLabel={lang === 'ar' ? 'التقييم الجديد' : 'New Score'}
                compareSkills={targetAthlete.skills}
                compareLabel={lang === 'ar' ? 'الملف الحالي' : 'Baseline'}
                size={270}
              />
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-3">
              <div>
                <p className="text-xs font-bold text-[#047857] inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{evText.strengths}</span>
                </p>
                <ul className="mt-1 space-y-1 text-xs text-[#0F172A]">
                  {previewInsights.strengths.map((s, idx) => (
                    <li key={idx}>• {pick(s)}</li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-[#E2E8F0] pt-2.5">
                <p className="text-xs font-bold text-[#B45309]">{evText.improvements}</p>
                <ul className="mt-1 space-y-1 text-xs text-[#475569]">
                  {previewInsights.improvementAreas.map((im, idx) => (
                    <li key={idx}>• {pick(im)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
