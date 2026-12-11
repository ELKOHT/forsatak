import { MINYA_LOCATION_MAP, SPORTS_MAP } from './taxonomy';
import type {
  Athlete,
  AthleteAchievement,
  BilingualText,
  Evaluation,
  EvaluationCategories,
  PerformanceLevel,
  PerformanceMilestone,
  SkillMetrics,
} from '../types/domain';

/**
 * Generates deterministic, realistic bilingual sports achievements & seasonal
 * progression milestones for each athlete's Public Profile and Digital Sports Passport.
 * All records represent simulated coach/field logs (never real AI inference).
 */
export function getAthleteAchievements(athlete: Athlete): AthleteAchievement[] {
  const loc = MINYA_LOCATION_MAP[athlete.locationId];
  const sport = SPORTS_MAP[athlete.sportId];

  const first: AthleteAchievement = {
    id: `${athlete.id}-ach-1`,
    title:
      athlete.overallRating >= 86
        ? {
            ar: `أفضل ${athlete.position.ar} في تصفيات ${loc.name.ar}`,
            en: `Top ${athlete.position.en} — ${loc.name.en} Qualifiers`,
          }
        : {
            ar: `المشاركة المميزة في دوري ${loc.name.ar}`,
            en: `Standout Performer — ${loc.name.en} Regional League`,
          },
    competition: {
      ar: `بطولة محافظة المنيا للناشئين — ${sport.name.ar}`,
      en: `Minya Governorate Youth Championship — ${sport.name.en}`,
    },
    year: 2026,
    tier: athlete.overallRating >= 86 ? 'gold' : 'silver',
  };

  const second: AthleteAchievement = {
    id: `${athlete.id}-ach-2`,
    title:
      athlete.verificationTier === 'field_verified'
        ? {
            ar: 'اجتياز يوم القياسات البدنية الميدانية بالمنيا',
            en: 'Passed Official Minya Field Combine Assessment',
          }
        : athlete.verificationTier === 'coach_verified'
        ? {
            ar: 'اعتماد الجاهزية البدنية والفنية من المدرب',
            en: 'Coach-Endorsed Physical & Technical Readiness',
          }
        : {
            ar: 'تسجيل البطاقة الرياضية الأساسية',
            en: 'Registered Baseline Sports Profile',
          },
    competition: athlete.clubOrCenter,
    year: 2025,
    tier: 'badge',
  };

  const third: AthleteAchievement = {
    id: `${athlete.id}-ach-3`,
    title: {
      ar: `انضباط تدريبي بنسبة ${athlete.skills.discipline}% خلال الموسم`,
      en: `${athlete.skills.discipline}% Season Training Attendance & Discipline`,
    },
    competition: {
      ar: `تقرير الجهاز الفني — ${athlete.clubOrCenter.ar}`,
      en: `Technical Staff Log — ${athlete.clubOrCenter.en}`,
    },
    year: 2025,
    tier: 'silver',
  };

  return [first, second, third];
}

export function getAthleteProgressHistory(athlete: Athlete): PerformanceMilestone[] {
  const base = Math.max(60, athlete.overallRating - 9);
  const mid1 = Math.min(96, base + 3);
  const mid2 = Math.min(97, base + 6);
  const current = athlete.overallRating;

  const avgPhysical = Math.round((athlete.skills.speed + athlete.skills.stamina) / 2);
  const avgTechnical = Math.round((athlete.skills.technique + athlete.skills.tactics) / 2);

  return [
    {
      period: { ar: 'الربع ١ • ٢٠٢٥', en: 'Q1 2025' },
      overall: base,
      physical: Math.max(58, avgPhysical - 8),
      technical: Math.max(58, avgTechnical - 7),
      note: {
        ar: 'تقييم القاعدة الأساسية مع بداية الموسم',
        en: 'Baseline preseason technical & physical log',
      },
    },
    {
      period: { ar: 'الربع ٣ • ٢٠٢٥', en: 'Q3 2025' },
      overall: mid1,
      physical: Math.max(62, avgPhysical - 5),
      technical: Math.max(62, avgTechnical - 4),
      note: {
        ar: 'تطور واضح في السرعة والالتزام التكتيكي',
        en: 'Measured improvement in pace & tactical spacing',
      },
    },
    {
      period: { ar: 'الربع ١ • ٢٠٢٦', en: 'Q1 2026' },
      overall: mid2,
      physical: Math.max(65, avgPhysical - 2),
      technical: Math.max(65, avgTechnical - 2),
      note: {
        ar: 'مشاركة منتظمة في المنافسات الإقليمية بالمنيا',
        en: 'Consistent competitive minutes across Minya events',
      },
    },
    {
      period: { ar: 'الربع ٤ • ٢٠٢٦', en: 'Q4 2026' },
      overall: current,
      physical: avgPhysical,
      technical: avgTechnical,
      note: {
        ar: 'أحدث قياس مسجل في جواز السفر الرياضي',
        en: 'Latest recorded Digital Sports Passport benchmark',
      },
    },
  ];
}

export function getAthletePassportId(athlete: Athlete): string {
  const sportCode = athlete.sportId.slice(0, 3).toUpperCase();
  const locCode = athlete.locationId.slice(0, 3).toUpperCase();
  const suffix = athlete.id.replace('ath-', '').slice(0, 4).toUpperCase();
  return `FSK-MNY-${sportCode}-${locCode}-${suffix}`;
}

export function getPerformanceLevel(score: number): PerformanceLevel {
  if (score >= 86) return 'elite';
  if (score >= 75) return 'competitive';
  return 'developing';
}

export function deriveEvaluationCategories(
  skills: SkillMetrics,
  overallScore: number
): EvaluationCategories {
  return {
    technical: Math.round((skills.technique + overallScore) / 2),
    physical: Math.round((skills.speed + skills.stamina) / 2),
    tactical: skills.tactics,
    mental: Math.round((skills.discipline + skills.teamwork) / 2),
    sportSpecific: Math.min(99, Math.round((skills.technique * 0.6 + skills.tactics * 0.4))),
  };
}

export function deriveStrengthsAndImprovements(
  skills: SkillMetrics,
  athlete?: Athlete
): {
  strengths: BilingualText[];
  improvementAreas: BilingualText[];
  recommendations: BilingualText[];
} {
  const entries: { key: keyof SkillMetrics; val: number; ar: string; en: string; drillAr: string; drillEn: string }[] = [
    {
      key: 'speed',
      val: skills.speed,
      ar: 'السرعة والانطلاقة الحركية',
      en: 'Sprint speed & explosive acceleration',
      drillAr: 'تمارين الانطلاق لمسافة 20–30م مع تغيير الاتجاه مرتين أسبوعياً (محاكاة تدريبية).',
      drillEn: '20–30m acceleration & change-of-direction sprint intervals twice weekly (simulated plan).',
    },
    {
      key: 'stamina',
      val: skills.stamina,
      ar: 'القدرة البدنية والتحمل طوال المنافسة',
      en: 'Match stamina & aerobic recovery',
      drillAr: 'جري متقطع عالي الشدة (HIIT) لرفع كفاءة التحمل في الدقائق الأخيرة (محاكاة تدريبية).',
      drillEn: 'High-intensity interval conditioning to sustain late-game output (simulated plan).',
    },
    {
      key: 'technique',
      val: skills.technique,
      ar: 'التحكم الفني وجودة التنفيذ المهاري',
      en: 'Technical ball/skill execution under pressure',
      drillAr: 'تدريبات المهارة الفردية تحت ضغط زمني وتحسين اللمسة الأولى (محاكاة تدريبية).',
      drillEn: 'High-tempo technical drills focused on first-touch precision (simulated plan).',
    },
    {
      key: 'tactics',
      val: skills.tactics,
      ar: 'الوعي التكتيكي وقراءة اللعب',
      en: 'Tactical awareness & spatial positioning',
      drillAr: 'مراجعة مواقف اللعب المصورة وتدريبات التمركز في المساحات الضيقة (محاكاة تدريبية).',
      drillEn: 'Tactical positioning grids and decision-speed small-sided games (simulated plan).',
    },
    {
      key: 'teamwork',
      val: skills.teamwork,
      ar: 'التعاون والانسجام الجماعي',
      en: 'Team coordination & communication',
      drillAr: 'تمارين اللعب الجماعي والتواصل الصوتي أثناء التحولات الدفاعية والهجومية (محاكاة تدريبية).',
      drillEn: 'Unit communication drills during offensive and defensive transitions (simulated plan).',
    },
    {
      key: 'discipline',
      val: skills.discipline,
      ar: 'الالتزام والانضباط الذهني',
      en: 'Training discipline & mental composure',
      drillAr: 'الالتزام بروتين الإحماء والاستشفاء وتدوين أهداف كل أسبوع تدريبي (محاكاة تدريبية).',
      drillEn: 'Structured warm-up, recovery routine, and weekly training goal logging (simulated plan).',
    },
  ];

  const sortedDesc = [...entries].sort((a, b) => b.val - a.val);
  const sortedAsc = [...entries].sort((a, b) => a.val - b.val);

  const sportLabel = athlete ? SPORTS_MAP[athlete.sportId].name : { ar: 'الرياضة', en: 'Sport' };

  const strengths: BilingualText[] = sortedDesc.slice(0, 2).map((item) => ({
    ar: `${item.ar} (${item.val}/100)`,
    en: `${item.en} (${item.val}/100)`,
  }));

  const improvementAreas: BilingualText[] = sortedAsc.slice(0, 2).map((item) => ({
    ar: `رفع كفاءة ${item.ar} (${item.val}/100)`,
    en: `Develop ${item.en.toLowerCase()} (${item.val}/100)`,
  }));

  const recommendations: BilingualText[] = [
    { ar: sortedAsc[0].drillAr, en: sortedAsc[0].drillEn },
    { ar: sortedAsc[1].drillAr, en: sortedAsc[1].drillEn },
    {
      ar: `الحفاظ على ميزة ${sortedDesc[0].ar} ضمن تدريبات ${sportLabel.ar} الأسبوعية (توصية محاكاة).`,
      en: `Reinforce ${sortedDesc[0].en.toLowerCase()} during weekly ${sportLabel.en} sessions (simulated recommendation).`,
    },
  ];

  return { strengths, improvementAreas, recommendations };
}

export function getNormalizedEvaluationDetails(evaluation: Evaluation, athlete?: Athlete) {
  const categories =
    evaluation.categories ?? deriveEvaluationCategories(evaluation.skills, evaluation.overallScore);
  const performanceLevel =
    evaluation.performanceLevel ?? getPerformanceLevel(evaluation.overallScore);
  const derived = deriveStrengthsAndImprovements(evaluation.skills, athlete);

  return {
    categories,
    performanceLevel,
    strengths: evaluation.strengths?.length ? evaluation.strengths : derived.strengths,
    improvementAreas: evaluation.improvementAreas?.length
      ? evaluation.improvementAreas
      : derived.improvementAreas,
    recommendations: evaluation.recommendations?.length
      ? evaluation.recommendations
      : derived.recommendations,
  };
}
