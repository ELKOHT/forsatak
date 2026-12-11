import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  IdCard,
  Info,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { VerificationBadge } from '../../components/domain/VerificationBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { ScrollReveal } from '../../components/ui/Motion';
import { Tabs, type TabOption } from '../../components/ui/Tabs';
import { useI18n } from '../../context/I18nContext';
import { VERIFICATION_TIERS } from '../../data/taxonomy';

type RoleJourneyTab = 'athlete' | 'scout' | 'coach';

export const AboutHowItWorksPage: React.FC = () => {
  const { t, pick, isRTL } = useI18n();
  const [roleTab, setRoleTab] = useState<RoleJourneyTab>('athlete');
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const roleTabs: TabOption<RoleJourneyTab>[] = [
    { id: 'athlete', label: t.safetyPage.howTabs.athlete, icon: <Users className="h-4 w-4" /> },
    { id: 'scout', label: t.safetyPage.howTabs.scout, icon: <Compass className="h-4 w-4" /> },
    { id: 'coach', label: t.safetyPage.howTabs.coach, icon: <Award className="h-4 w-4" /> },
  ];

  const activeJourney = t.aboutPage.rolesFlow[roleTab];

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1F35] via-[#0F2942] to-[#1D4ED8] p-6 text-white shadow-xl sm:p-10 text-start">
        <div className="pointer-events-none absolute -top-20 end-10 h-60 w-60 rounded-full bg-[#047857]/25 blur-3xl animate-pulse-glow" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#34D399]">
            <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
            <span>{t.aboutPage.badge}</span>
          </div>
          <h1 className="font-heading text-2xl font-extrabold leading-tight sm:text-4xl">
            {t.aboutPage.title}
          </h1>
          <p className="text-sm leading-relaxed text-white/85 sm:text-base">
            {t.aboutPage.subtitle}
          </p>
        </div>
      </section>

      {/* Strategic Mission Pillars */}
      <section className="space-y-5">
        <ScrollReveal>
          <h2 className="font-heading text-2xl font-bold text-[#0F172A] text-start">
            {t.aboutPage.missionTitle}
          </h2>
        </ScrollReveal>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {t.aboutPage.missionCards.map((card, idx) => (
            <ScrollReveal key={idx} delayMs={idx * 90}>
              <Card elevated interactive className="h-full">
                <CardContent className="space-y-3 text-start">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2942] to-[#047857] text-white">
                    {idx === 0 ? (
                      <Compass className="h-5 w-5" />
                    ) : idx === 1 ? (
                      <IdCard className="h-5 w-5" />
                    ) : (
                      <ShieldCheck className="h-5 w-5" />
                    )}
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#0F172A]">{card.title}</h3>
                  <p className="text-sm leading-relaxed text-[#475569]">{card.desc}</p>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Interactive Role Workflow */}
      <ScrollReveal>
        <Card elevated>
          <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between text-start">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#0F172A]">
                {t.aboutPage.workflowTitle}
              </h2>
              <p className="mt-1 text-sm text-[#475569]">{t.aboutPage.workflowSubtitle}</p>
            </div>
            <Tabs items={roleTabs} activeId={roleTab} onChange={setRoleTab} />
          </CardHeader>
          <CardContent className="space-y-5 text-start">
            <div className="flex items-center gap-2">
              <Badge tone="emerald">{activeJourney.title}</Badge>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {activeJourney.steps.map((step, idx) => (
                <div
                  key={`${roleTab}-${idx}`}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4 space-y-2.5 animate-scale-in"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F2942] text-xs font-bold text-white tabular-nums">
                      0{idx + 1}
                    </span>
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                  </div>
                  <p className="text-sm leading-relaxed text-[#0F172A]">{step}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Verification Pipeline */}
      <section className="space-y-4">
        <ScrollReveal>
          <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
            {t.safetyPage.tiersTitle}
          </h2>
        </ScrollReveal>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {VERIFICATION_TIERS.map((tier, idx) => (
            <ScrollReveal key={tier.id} delayMs={idx * 90}>
              <Card elevated interactive className="h-full">
                <CardContent className="space-y-3 text-start">
                  <VerificationBadge tier={tier.id} />
                  <p className="text-sm leading-relaxed text-[#475569]">{pick(tier.description)}</p>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Prototype Data Transparency */}
      <ScrollReveal>
        <div className="flex items-start gap-3 rounded-2xl border border-[#1D4ED8]/25 bg-[#1D4ED8]/[0.05] p-5 text-start">
          <Info className="h-5 w-5 shrink-0 text-[#1D4ED8] mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-heading text-base font-bold text-[#0F172A]">
              {t.aboutPage.trustTitle}
            </h3>
            <p className="text-sm leading-relaxed text-[#475569]">{t.aboutPage.trustNote}</p>
          </div>
        </div>
      </ScrollReveal>

      {/* Action Footer Card */}
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
          <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
            {t.aboutPage.ctaTitle}
          </h2>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/talents">
              <Button variant="primary" trailingIcon={<ArrowIcon className="h-4 w-4" />}>
                {t.aboutPage.ctaTalents}
              </Button>
            </Link>
            <Link to="/passport">
              <Button variant="secondary" leadingIcon={<IdCard className="h-4 w-4" />}>
                {t.aboutPage.ctaPassport}
              </Button>
            </Link>
            <Link to="/safety">
              <Button variant="outline">{t.aboutPage.ctaSafety}</Button>
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};
