import React, { useState } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import { VerificationBadge } from '../../components/domain/VerificationBadge';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { ScrollReveal } from '../../components/ui/Motion';
import { Tabs, type TabOption } from '../../components/ui/Tabs';
import { useI18n } from '../../context/I18nContext';
import { VERIFICATION_TIERS } from '../../data/taxonomy';

type HowTab = 'athlete' | 'scout' | 'coach';

export const SafetyPage: React.FC = () => {
  const { t, pick } = useI18n();
  const [activeHowTab, setActiveHowTab] = useState<HowTab>('athlete');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const howTabs: TabOption<HowTab>[] = [
    { id: 'athlete', label: t.safetyPage.howTabs.athlete },
    { id: 'scout', label: t.safetyPage.howTabs.scout },
    { id: 'coach', label: t.safetyPage.howTabs.coach },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1F35] via-[#0F2942] to-[#1D4ED8] p-6 text-white sm:p-8 text-start">
        <div className="pointer-events-none absolute -top-20 end-10 h-56 w-56 rounded-full bg-[#047857]/25 blur-3xl animate-pulse-glow" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#34D399]">
            <ShieldCheck className="h-4 w-4" />
            <span>{t.privacy.minorShield}</span>
          </div>
          <h1 className="mt-3 font-heading text-2xl font-extrabold sm:text-4xl">
            {t.safetyPage.title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/85 sm:text-base">
            {t.safetyPage.subtitle}
          </p>
        </div>
      </div>

      {/* Golden Charter Rules */}
      <ScrollReveal>
        <Card elevated>
        <CardHeader className="text-start">
          <h2 className="font-heading text-xl font-bold text-[#0F172A]">
            {t.safetyPage.charterTitle}
          </h2>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {t.safetyPage.charterPoints.map((point, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4 text-start"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#047857] text-xs font-bold text-white tabular-nums">
                {idx + 1}
              </span>
              <p className="text-sm leading-relaxed text-[#0F172A]">{point}</p>
            </div>
          ))}
        </CardContent>
      </Card>
      </ScrollReveal>

      {/* Role-Based Visibility Matrix */}
      <ScrollReveal delayMs={60}>
      <Card elevated>
        <CardHeader className="text-start">
          <h2 className="font-heading text-xl font-bold text-[#0F172A]">
            {t.safetyPage.matrixTitle}
          </h2>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm text-start border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#EEF3F0]/70">
                {t.safetyPage.matrixHeaders.map((hdr, idx) => (
                  <th key={idx} className="px-4 py-3 font-heading font-bold text-[#0F172A]">
                    {hdr}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.safetyPage.matrixRows.map((row, rIdx) => (
                <tr key={rIdx} className="border-b border-[#E2E8F0] last:border-b-0">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-3 ${
                        cIdx === 0 ? 'font-semibold text-[#0F172A]' : 'text-[#475569]'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      </ScrollReveal>

      {/* Three Verification Tiers */}
      <div className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
          {t.safetyPage.tiersTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {VERIFICATION_TIERS.map((tier, idx) => (
            <ScrollReveal key={tier.id} delayMs={idx * 70}>
              <Card elevated interactive className="h-full">
                <CardContent className="space-y-3 text-start">
                  <VerificationBadge tier={tier.id} />
                  <p className="text-sm leading-relaxed text-[#475569]">
                    {pick(tier.description)}
                  </p>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <ScrollReveal>
      <Card elevated>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-start">
          <h2 className="font-heading text-xl font-bold text-[#0F172A]">
            {t.safetyPage.howItWorksTitle}
          </h2>
          <Tabs items={howTabs} activeId={activeHowTab} onChange={setActiveHowTab} />
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {t.safetyPage.howSteps[activeHowTab].map((step, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4 text-start space-y-2"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#047857]/10 text-xs font-bold text-[#047857] tabular-nums">
                0{idx + 1}
              </span>
              <p className="text-sm leading-relaxed text-[#0F172A]">{step}</p>
            </div>
          ))}
        </CardContent>
      </Card>
      </ScrollReveal>

      {/* FAQ Accordion */}
      <ScrollReveal>
      <Card elevated>
        <CardHeader className="text-start">
          <h2 className="font-heading text-xl font-bold text-[#0F172A]">
            {t.safetyPage.faqTitle}
          </h2>
        </CardHeader>
        <CardContent className="divide-y divide-[#E2E8F0] p-0">
          {t.safetyPage.faqs.map((faq, idx) => {
            const open = openFaqIdx === idx;
            return (
              <div key={idx} className="px-5 py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-start font-semibold text-[#0F172A] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#475569] transition-transform ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 text-sm leading-relaxed text-[#475569] text-start">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>
      </ScrollReveal>
    </div>
  );
};
