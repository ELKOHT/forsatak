import React, { useMemo, useState } from 'react';
import { Bot, FlaskConical, Send, Sparkles, X } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { deriveStrengthsAndImprovements } from '../../data/athleteEnrichment';
import { MINYA_LOCATION_MAP, SPORTS_MAP } from '../../data/taxonomy';
import type { Athlete, Evaluation, UserRole } from '../../types/domain';
import { Badge } from '../ui/Badge';

interface ChatMessage {
  id: string;
  sender: 'scouty' | 'user';
  text: string;
}

function buildScoutyReply(params: {
  question: string;
  role: UserRole;
  lang: 'ar' | 'en';
  athletes: Athlete[];
  evaluations: Evaluation[];
  favoriteIds: string[];
  activeUserId: string;
  applicationsCount: number;
  pendingAppsCount: number;
  pendingVerifyCount: number;
  openSafetyCount: number;
  verifiedClubsCount: number;
  activeTrialsCount: number;
}): string {
  const {
    question,
    role,
    lang,
    athletes,
    evaluations,
    favoriteIds,
    activeUserId,
    applicationsCount,
    pendingAppsCount,
    pendingVerifyCount,
    openSafetyCount,
    verifiedClubsCount,
    activeTrialsCount,
  } = params;
  const q = question.toLowerCase();

  if (role === 'athlete') {
    const me = athletes.find((a) => a.id === activeUserId) ?? athletes[0];
    const myEvals = evaluations.filter((e) => e.athleteId === me.id);
    const latest = myEvals[0];
    const skills = latest?.skills ?? me.skills;
    const derived = deriveStrengthsAndImprovements(skills, me);

    if (q.includes('توثيق') || q.includes('verify') || q.includes('verification') || q.includes('boost')) {
      return lang === 'ar'
        ? `مستوى توثيقك الحالي هو «${me.verificationTier === 'coach_verified' ? 'موثق من مدرب' : me.verificationTier === 'field_verified' ? 'تقييم ميداني معتمد' : 'ملف ذاتي'}». لرفع موثوقية ملفك (محاكاة): أضف مقطع مهارات حديث في تبويب الملف الرياضي واطلب من مدربك اعتماد قياساتك.`
        : `Your current verification tier is "${me.verificationTier}". To raise credibility (simulated): upload a recent skill clip in your Profile tab and request an endorsement from a certified coach.`;
    }

    if (q.includes('تمرين') || q.includes('تدريب') || q.includes('drill') || q.includes('focus')) {
      return lang === 'ar'
        ? `توصية تدريبية محاكاة بناءً على أحدث تقييم لك (${me.overallRating}/100):\n• ${derived.recommendations[0].ar}\n• ${derived.recommendations[1].ar}`
        : `Simulated training focus based on your latest score (${me.overallRating}/100):\n• ${derived.recommendations[0].en}\n• ${derived.recommendations[1].en}`;
    }

    return lang === 'ar'
      ? `ملخص سكاوتي لملف ${me.fullName.ar} (${me.overallRating}/100):\n• أبرز قوة: ${derived.strengths[0].ar}\n• مجال التطوير: ${derived.improvementAreas[0].ar}\n• عدد التقييمات المسجلة: ${myEvals.length}`
      : `Scouty summary for ${me.fullName.en} (${me.overallRating}/100):\n• Top strength: ${derived.strengths[0].en}\n• Growth area: ${derived.improvementAreas[0].en}\n• Logged evaluations: ${myEvals.length}`;
  }

  if (role === 'scout') {
    const top3 = [...athletes].sort((a, b) => b.overallRating - a.overallRating).slice(0, 3);
    const shortlisted = athletes.filter((a) => favoriteIds.includes(a.id));

    if (q.includes('قارن') || q.includes('compare')) {
      const pair = shortlisted.length >= 2 ? shortlisted.slice(0, 2) : top3.slice(0, 2);
      const a = pair[0];
      const b = pair[1];
      return lang === 'ar'
        ? `مقارنة محاكاة سريعة:\n• ${a.fullName.ar} (${SPORTS_MAP[a.sportId].name.ar} — ${a.overallRating}/100، سرعة ${a.skills.speed})\n• ${b.fullName.ar} (${SPORTS_MAP[b.sportId].name.ar} — ${b.overallRating}/100، سرعة ${b.skills.speed})\nيمكنك عرض الرادار المتراكب في تبويب «بحث متقدم ومقارنة».`
        : `Quick simulated comparison:\n• ${a.fullName.en} (${SPORTS_MAP[a.sportId].name.en} — ${a.overallRating}/100, Speed ${a.skills.speed})\n• ${b.fullName.en} (${SPORTS_MAP[b.sportId].name.en} — ${b.overallRating}/100, Speed ${b.skills.speed})\nInspect their full overlay radar in the Discovery & Compare tab.`;
    }

    if (q.includes('قدم') || q.includes('football')) {
      const fb = athletes
        .filter((a) => a.sportId === 'football' && a.verificationTier !== 'unverified')
        .sort((a, b) => b.overallRating - a.overallRating)
        .slice(0, 3);
      return lang === 'ar'
        ? `أبرز مواهب كرة القدم الموثقة:\n${fb
            .map((a) => `• ${a.fullName.ar} — ${a.position.ar} (${MINYA_LOCATION_MAP[a.locationId].name.ar}) • ${a.overallRating}`)
            .join('\n')}`
        : `Top verified football prospects:\n${fb
            .map((a) => `• ${a.fullName.en} — ${a.position.en} (${MINYA_LOCATION_MAP[a.locationId].name.en}) • ${a.overallRating}`)
            .join('\n')}`;
    }

    return lang === 'ar'
      ? `أعلى 3 مواهب تقييماً في المنيا حالياً:\n${top3
          .map((a) => `• ${a.fullName.ar} (${SPORTS_MAP[a.sportId].name.ar}) — ${a.overallRating}/100`)
          .join('\n')}\nلديك ${shortlisted.length} مواهب في القائمة المختصرة.`
      : `Top 3 rated Minya prospects right now:\n${top3
          .map((a) => `• ${a.fullName.en} (${SPORTS_MAP[a.sportId].name.en}) — ${a.overallRating}/100`)
          .join('\n')}\nYou have ${shortlisted.length} athletes in your shortlist.`;
  }

  if (role === 'coach') {
    const unverified = athletes.filter((a) => a.verificationTier === 'unverified');
    const avg = Math.round(
      athletes.reduce((sum, a) => sum + a.overallRating, 0) / Math.max(1, athletes.length)
    );
    const youngest = [...athletes].sort((a, b) => a.age - b.age).slice(0, 2);

    if (q.includes('توثيق') || q.includes('need') || q.includes('verification')) {
      return lang === 'ar'
        ? unverified.length > 0
          ? `يوجد ${unverified.length} لاعبين بملف ذاتي بانتظار توثيق المدرب، أبرزهم: ${unverified
              .slice(0, 3)
              .map((a) => a.fullName.ar)
              .join('، ')}.`
          : 'جميع اللاعبين في القائمة الحالية موثقون بالفعل.'
        : unverified.length > 0
        ? `${unverified.length} athletes currently have self-reported profiles awaiting coach verification, including: ${unverified
            .slice(0, 3)
            .map((a) => a.fullName.en)
            .join(', ')}.`
        : 'All athletes on the current roster are already verified.';
    }

    if (q.includes('أصغر') || q.includes('young')) {
      return lang === 'ar'
        ? `أصغر المواهب في القائمة (${youngest
            .map((a) => `${a.fullName.ar} (${a.age} سنة)`)
            .join(' و')}): الأولوية التدريبية المقترحة (محاكاة) هي المهارة الأساسية والوعي التكتيكي وحماية الحمل البدني.`
        : `For the youngest prospects (${youngest
            .map((a) => `${a.fullName.en} (${a.age} yrs)`)
            .join(' & ')}), simulated priority focuses on technical fundamentals, tactical spacing, and age-safe workload.`;
    }

    return lang === 'ar'
      ? `ملخص القائمة الفنية: إجمالي ${athletes.length} موهبة بمتوسط تقييم ${avg}/100، مع ${evaluations.length} تقييمات مسجلة حتى الآن.`
      : `Squad snapshot: ${athletes.length} total athletes with an average rating of ${avg}/100 and ${evaluations.length} logged evaluations.`;
  }

  if (role === 'club') {
    if (q.includes('متابع') || q.includes('prospect') || q.includes('watchlist')) {
      const top = [...athletes].sort((a, b) => b.overallRating - a.overallRating).slice(0, 3);
      return lang === 'ar'
        ? `مقترح قائمة متابعة النادي:\n${top
            .map((a) => `• ${a.fullName.ar} (${SPORTS_MAP[a.sportId].name.ar}) — ${a.overallRating}/100`)
            .join('\n')}`
        : `Suggested Club Watchlist additions:\n${top
            .map((a) => `• ${a.fullName.en} (${SPORTS_MAP[a.sportId].name.en}) — ${a.overallRating}/100`)
            .join('\n')}`;
    }
    if (q.includes('اختبار') || q.includes('trial') || q.includes('capacity')) {
      return lang === 'ar'
        ? `يوجد حالياً ${activeTrialsCount} اختبارات نشطة على المنصة مع ${applicationsCount} طلبات تقديم مسجلة. يمكنك نشر أو تعديل أي اختبار من تبويب «إدارة الاختبارات».`
        : `There are currently ${activeTrialsCount} active trials across the platform with ${applicationsCount} logged applications. Manage or publish new trials in Trials Manager.`;
    }
    return lang === 'ar'
      ? `ملخص النادي (محاكاة): يوجد ${pendingAppsCount} طلبات بانتظار الفرز من إجمالي ${applicationsCount} متقدمين، ولديكم ${favoriteIds.length} مواهب في قائمة المتابعة.`
      : `Club snapshot (simulated): ${pendingAppsCount} applications awaiting screening out of ${applicationsCount} total, and ${favoriteIds.length} athletes saved in your watchlist.`;
  }

  if (role === 'admin') {
    if (q.includes('توثيق') || q.includes('verif')) {
      return lang === 'ar'
        ? `يوجد حالياً ${pendingVerifyCount} طلبات توثيق (أندية/مدربون) بانتظار المراجعة في مركز التوثيق.`
        : `There are currently ${pendingVerifyCount} pending club/coach verification requests in the Verification Center.`;
    }
    if (q.includes('قاصر') || q.includes('أمان') || q.includes('safety') || q.includes('minor')) {
      return lang === 'ar'
        ? `يوجد ${openSafetyCount} بلاغات أمان ومراجعة محتوى مفتوحة؛ وجميع بيانات القاصرين (<18) محجوبة تلقائياً عن العرض العام.`
        : `There are ${openSafetyCount} open minor-protection & moderation checks; all <18 private contact fields remain masked automatically.`;
    }
    return lang === 'ar'
      ? `ملخص الإدارة (محاكاة): ${verifiedClubsCount} أندية موثقة، ${activeTrialsCount} اختبارات نشطة، ${pendingVerifyCount} طلبات توثيق معلقة، و${openSafetyCount} بلاغات مفتوحة.`
      : `Admin overview (simulated): ${verifiedClubsCount} verified clubs, ${activeTrialsCount} active trials, ${pendingVerifyCount} pending verifications, and ${openSafetyCount} open safety reports.`;
  }

  return lang === 'ar'
    ? 'استخدم مبدل الأدوار للانتقال إلى لوحة اللاعب أو الكشاف أو المدرب أو النادي أو الإدارة لتفعيل إرشادات سكاوتي.'
    : 'Switch to Athlete, Scout, Coach, Club, or Admin to unlock role-aware Scouty insights.';
}

export const ScoutyAssistant: React.FC = () => {
  const { lang, t } = useI18n();
  const {
    activeRole,
    activeUserId,
    athletes,
    evaluations,
    favoriteIds,
    applications,
    verificationRequests,
    safetyReports,
    clubs,
    opportunities,
  } = useAppState();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messagesByRole, setMessagesByRole] = useState<Record<string, ChatMessage[]>>({});

  const sc = t.dashboardPhase3.scouty;
  const roleKey = `${activeRole}:${lang}`;

  const greetingText =
    activeRole === 'athlete'
      ? sc.roleGreeting.athlete
      : activeRole === 'scout'
      ? sc.roleGreeting.scout
      : activeRole === 'coach'
      ? sc.roleGreeting.coach
      : activeRole === 'club'
      ? sc.roleGreeting.club
      : activeRole === 'admin'
      ? sc.roleGreeting.admin
      : sc.roleGreeting.other;

  const suggestions = useMemo(() => {
    if (activeRole === 'athlete') return sc.suggestions.athlete;
    if (activeRole === 'scout') return sc.suggestions.scout;
    if (activeRole === 'coach') return sc.suggestions.coach;
    if (activeRole === 'club') return sc.suggestions.club;
    if (activeRole === 'admin') return sc.suggestions.admin;
    return sc.suggestions.athlete;
  }, [activeRole, sc]);

  const thread: ChatMessage[] = useMemo(() => {
    const custom = messagesByRole[roleKey] ?? [];
    return [{ id: 'greeting', sender: 'scouty', text: greetingText }, ...custom];
  }, [messagesByRole, roleKey, greetingText]);

  const handleAsk = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const reply = buildScoutyReply({
      question: clean,
      role: activeRole,
      lang,
      athletes,
      evaluations,
      favoriteIds,
      activeUserId,
      applicationsCount: applications.length,
      pendingAppsCount: applications.filter((a) => a.status === 'pending' || a.status === 'info_requested').length,
      pendingVerifyCount: verificationRequests.filter((r) => r.status === 'pending').length,
      openSafetyCount: safetyReports.filter((r) => r.status === 'open').length,
      verifiedClubsCount: clubs.filter((c) => c.verified).length,
      activeTrialsCount: opportunities.filter((o) => o.status !== 'closed').length,
    });
    const stamp = Date.now();
    setMessagesByRole((prev) => ({
      ...prev,
      [roleKey]: [
        ...(prev[roleKey] ?? []),
        { id: `u-${stamp}`, sender: 'user', text: clean },
        { id: `s-${stamp + 1}`, sender: 'scouty', text: reply },
      ],
    }));
    setInput('');
  };

  return (
    <div className="fixed bottom-16 end-4 z-40 lg:bottom-5">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#0F2942] via-[#1D4ED8] to-[#047857] px-4 py-3 text-sm font-bold text-white shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl cursor-pointer"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
            <Bot className="h-4 w-4 text-[#34D399]" />
          </span>
          <span>{sc.openBtn}</span>
          <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
        </button>
      ) : (
        <div className="w-[calc(100vw-2rem)] sm:w-[380px] overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-2xl animate-scale-in">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#0F2942] to-[#1D4ED8] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5 text-start">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-5 w-5 text-[#34D399]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-heading text-sm font-bold">{sc.name}</span>
                  <Badge tone="emerald" className="text-[10px] px-1.5 py-0">
                    {t.roles[activeRole]}
                  </Badge>
                </div>
                <p className="text-[10px] text-white/75">{sc.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-white/80 hover:bg-white/15 cursor-pointer"
              aria-label="Close Scouty"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Disclaimer */}
          <div className="flex items-center gap-1.5 border-b border-[#E2E8F0] bg-[#EEF3F0]/70 px-3.5 py-2 text-[10px] font-medium text-[#475569] text-start">
            <FlaskConical className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
            <span>{sc.disclaimer}</span>
          </div>

          {/* Messages */}
          <div className="max-h-72 overflow-y-auto p-3.5 space-y-2.5 bg-[#F8FAF9]">
            {thread.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed text-start ${
                    msg.sender === 'user'
                      ? 'bg-[#047857] text-white'
                      : 'border border-[#E2E8F0] bg-white text-[#0F172A] shadow-2xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Suggested Prompts */}
          <div className="flex flex-wrap gap-1.5 border-t border-[#E2E8F0] bg-white px-3.5 py-2.5">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleAsk(s)}
                className="rounded-full border border-[#E2E8F0] bg-[#F8FAF9] px-2.5 py-1 text-[11px] font-medium text-[#0F2942] transition-colors hover:border-[#047857] hover:bg-[#047857]/10 cursor-pointer text-start"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(input);
            }}
            className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={sc.placeholder}
              className="h-9 flex-1 rounded-xl border border-[#E2E8F0] bg-[#EEF3F0]/60 px-3 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:border-[#047857] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label={sc.send}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#047857] text-white hover:bg-[#065F46] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
