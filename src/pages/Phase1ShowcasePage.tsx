import React, { useState } from 'react';
import {
  Award,
  Bell,
  Compass,
  Layers,
  MapPin,
  Palette,
  ShieldCheck,
  Sparkles,
  Type,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AthletePreviewCard } from '../components/domain/AthletePreviewCard';
import { DistributionBarChart } from '../components/domain/DistributionBarChart';
import { OpportunityPreviewCard } from '../components/domain/OpportunityPreviewCard';
import { SkillRadarChart } from '../components/domain/SkillRadarChart';
import { VerificationBadge } from '../components/domain/VerificationBadge';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Tabs, type TabOption } from '../components/ui/Tabs';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../context/I18nContext';
import { PHASE1_MINYA_DISTRIBUTION } from '../data/phase1ShowcaseData';
import { MINYA_LOCATIONS, SPORTS_CATALOG } from '../data/taxonomy';
import type { Athlete } from '../types/domain';

type ShowcaseTab = 'overview' | 'components' | 'privacy' | 'taxonomy';

const COLOR_TOKENS = [
  { name: 'Emerald Brand', varName: '--brand-primary', hex: '#047857', textLight: true },
  { name: 'Emerald Hover', varName: '--brand-primary-hover', hex: '#065F46', textLight: true },
  { name: 'Minya Amber', varName: '--brand-accent', hex: '#D97706', textLight: true },
  { name: 'Stadium Navy', varName: '--brand-navy', hex: '#0F2942', textLight: true },
  { name: 'Ink Primary', varName: '--text-primary', hex: '#0F172A', textLight: true },
  { name: 'Muted Slate', varName: '--text-secondary', hex: '#475569', textLight: true },
  { name: 'Subtle Surface', varName: '--bg-subtle', hex: '#EEF3F0', textLight: false },
  { name: 'Canvas Off-White', varName: '--bg-canvas', hex: '#F7F9F8', textLight: false },
];

export const Phase1ShowcasePage: React.FC = () => {
  const { lang, t, pick } = useI18n();
  const { athletes, opportunities, activeRole, pushToast } = useAppState();

  const [activeTab, setActiveTab] = useState<ShowcaseTab>('overview');
  const [compareOverlay, setCompareOverlay] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [inspectedAthlete, setInspectedAthlete] = useState<Athlete | null>(null);
  const [sampleName, setSampleName] = useState('');
  const [sampleSport, setSampleSport] = useState('football');
  const [sampleNotes, setSampleNotes] = useState('');

  const tabItems: TabOption<ShowcaseTab>[] = [
    { id: 'overview', label: t.showcase.tabs.overview, icon: <Palette className="h-4 w-4" /> },
    { id: 'components', label: t.showcase.tabs.components, icon: <Layers className="h-4 w-4" /> },
    { id: 'privacy', label: t.showcase.tabs.privacy, icon: <ShieldCheck className="h-4 w-4" /> },
    { id: 'taxonomy', label: t.showcase.tabs.taxonomy, icon: <MapPin className="h-4 w-4" /> },
  ];

  const primaryAthlete = athletes[0];
  const secondaryAthlete = athletes[1];

  const cities = MINYA_LOCATIONS.filter((l) => l.type === 'city' || l.type === 'new_city');
  const markazes = MINYA_LOCATIONS.filter((l) => l.type === 'markaz');

  const handleTestToast = () => {
    pushToast({
      tone: 'success',
      title: t.showcase.toastSuccessTitle,
      description: t.showcase.toastSuccessDesc,
    });
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModalOpen(false);
    pushToast({
      tone: 'success',
      title: t.showcase.toastSuccessTitle,
      description: sampleName || pick(primaryAthlete.fullName),
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Phase 1 Gate Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0F2942] p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-3xl space-y-3 text-start">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#FBBF24]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.showcase.heroEyebrow}</span>
            </div>
            <h1 className="font-heading text-2xl font-extrabold leading-tight sm:text-4xl">
              {t.showcase.heroTitle}
            </h1>
            <p className="text-sm leading-relaxed text-white/85 sm:text-base">
              {t.showcase.heroSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link to={activeRole === 'visitor' ? '/dashboard/athlete' : `/dashboard/${activeRole}`}>
              <Button variant="amber" leadingIcon={<Compass className="h-4 w-4" />}>
                {t.showcase.ctaInspectDashboard}
              </Button>
            </Link>
            <Button
              variant="outline"
              className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              onClick={handleTestToast}
              leadingIcon={<Bell className="h-4 w-4" />}
            >
              {t.showcase.ctaTestToast}
            </Button>
            <Button
              variant="outline"
              className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              onClick={() => setModalOpen(true)}
            >
              {t.showcase.ctaOpenModal}
            </Button>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <Tabs items={tabItems} activeId={activeTab} onChange={setActiveTab} />

      {/* TAB 1: IDENTITY, TYPOGRAPHY & COLOR TOKENS */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Typography Specimen */}
          <Card elevated className="lg:col-span-7">
            <CardHeader className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Type className="h-5 w-5 text-[#047857]" />
                <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                  {t.showcase.typographySectionTitle}
                </h2>
              </div>
              <Badge tone="emerald">{lang.toUpperCase()} / {lang === 'ar' ? 'RTL' : 'LTR'}</Badge>
            </CardHeader>
            <CardContent className="space-y-5 text-start">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4 space-y-2">
                <p className="text-xs font-semibold text-[#047857]">{t.showcase.typographyCairoDesc}</p>
                <p
                  className="text-2xl font-extrabold text-[#0F172A] sm:text-3xl"
                  style={{ fontFamily: '"Cairo", sans-serif' }}
                >
                  فرصتك لاكتشاف مواهب المنيا الرياضية
                </p>
                <p
                  className="text-lg font-bold text-[#475569]"
                  style={{ fontFamily: '"Cairo", sans-serif' }}
                >
                  تقييم موضوعي • حماية كاملة للقاصرين • فرص حقيقية
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2">
                <p className="text-xs font-semibold text-[#047857]">{t.showcase.typographyIbmArDesc}</p>
                <p
                  className="text-sm leading-relaxed text-[#0F172A]"
                  style={{ fontFamily: '"IBM Plex Sans Arabic", sans-serif' }}
                >
                  تُعرض كافة الجداول والنماذج ولوحات التحكم وبطاقات الأداء بخط IBM Plex Sans Arabic لوضوح القراءة والأرقام الجدولية (86 / 100 — 3.92 ثانية).
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2">
                <p className="text-xs font-semibold text-[#0F2942]">{t.showcase.typographyIbmEnDesc}</p>
                <p
                  dir="ltr"
                  className="text-sm leading-relaxed text-[#0F172A] text-left"
                  style={{ fontFamily: '"IBM Plex Sans", sans-serif' }}
                >
                  <strong>ForSaktak Minya Ecosystem:</strong> Verified scouting dossiers, physical benchmarks, and structured youth trials across all 11 Minya locations.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Semantic Color Tokens */}
          <Card elevated className="lg:col-span-5">
            <CardHeader className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-[#047857]" />
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {t.showcase.colorsSectionTitle}
              </h2>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              {COLOR_TOKENS.map((token) => (
                <div
                  key={token.varName}
                  className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
                >
                  <div
                    className="flex h-14 items-end px-3 py-2 text-xs font-semibold tabular-nums"
                    style={{
                      backgroundColor: token.hex,
                      color: token.textLight ? '#FFFFFF' : '#0F172A',
                    }}
                  >
                    {token.hex}
                  </div>
                  <div className="p-2.5 text-start">
                    <p className="text-xs font-bold text-[#0F172A]">{token.name}</p>
                    <p className="text-[11px] text-[#64748B] font-mono">{token.varName}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 2: REUSABLE UI PRIMITIVES & CUSTOM SVG CHARTS */}
      {activeTab === 'components' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Buttons, Badges & Form Controls */}
          <Card elevated className="lg:col-span-6">
            <CardHeader>
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {t.showcase.uiPrimitivesTitle}
              </h2>
            </CardHeader>
            <CardContent className="space-y-6 text-start">
              <div className="flex flex-wrap gap-2">
                <Button variant="primary">{lang === 'ar' ? 'زر أساسي' : 'Primary'}</Button>
                <Button variant="secondary">{lang === 'ar' ? 'زر ثانوي' : 'Secondary'}</Button>
                <Button variant="amber">{lang === 'ar' ? 'تمييز' : 'Accent'}</Button>
                <Button variant="outline">{lang === 'ar' ? 'محدد' : 'Outline'}</Button>
                <Button variant="ghost">{lang === 'ar' ? 'شفاف' : 'Ghost'}</Button>
                <Button variant="danger">{lang === 'ar' ? 'تحذير' : 'Danger'}</Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <VerificationBadge tier="field_verified" />
                <VerificationBadge tier="coach_verified" />
                <VerificationBadge tier="unverified" />
                <Badge tone="navy">U17</Badge>
                <Badge tone="warning">{t.opportunityCard.closing_soon}</Badge>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label={t.showcase.sampleInputLabel}
                  placeholder={t.showcase.sampleInputPlaceholder}
                />
                <Select label={t.showcase.sampleSelectLabel} defaultValue="football">
                  {SPORTS_CATALOG.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {pick(sp.name)}
                    </option>
                  ))}
                </Select>
              </div>
              <Textarea
                label={t.showcase.sampleNotesLabel}
                placeholder={t.showcase.sampleNotesPlaceholder}
              />
            </CardContent>
          </Card>

          {/* Custom SVG Skill Radar Chart */}
          <Card elevated className="lg:col-span-6">
            <CardHeader className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#047857]" />
                <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                  {t.showcase.radarTitle}
                </h2>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#475569] cursor-pointer">
                <input
                  type="checkbox"
                  checked={compareOverlay}
                  onChange={(e) => setCompareOverlay(e.target.checked)}
                  className="h-4 w-4 accent-[#047857]"
                />
                <span>{t.showcase.radarCompareToggle}</span>
              </label>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-6">
              <SkillRadarChart
                skills={primaryAthlete.skills}
                primaryLabel={pick(primaryAthlete.fullName)}
                compareSkills={compareOverlay ? secondaryAthlete.skills : undefined}
                compareLabel={compareOverlay ? pick(secondaryAthlete.fullName) : undefined}
              />
            </CardContent>
          </Card>

          {/* Opportunity Preview Cards */}
          <div className="lg:col-span-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {opportunities.map((opp) => (
              <OpportunityPreviewCard
                key={opp.id}
                opportunity={opp}
                onAction={(selected) =>
                  pushToast({
                    tone: 'info',
                    title: pick(selected.title),
                    description: t.nav.phase1Notice,
                  })
                }
              />
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PRIVACY ENGINE & LIVE CARDS */}
      {activeTab === 'privacy' && (
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D97706]/30 bg-[#D97706]/10 p-4 sm:flex-row sm:items-center">
            <div className="text-start">
              <h2 className="font-heading text-base font-bold text-[#0F172A]">
                {t.showcase.privacyTestTitle}
              </h2>
              <p className="mt-0.5 text-sm text-[#475569]">{t.showcase.privacyTestHint}</p>
            </div>
            <Badge tone="amber" icon={<ShieldCheck className="h-4 w-4" />}>
              {t.prototypeBar.activeRole} {t.roles[activeRole]}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {athletes.map((athlete) => (
              <AthletePreviewCard
                key={athlete.id}
                athlete={athlete}
                showPrivacyAudit
                onInspect={(a) => setInspectedAthlete(a)}
              />
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: GEOGRAPHIC TAXONOMY & 7 SPORTS */}
      {activeTab === 'taxonomy' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card elevated className="lg:col-span-6">
            <CardHeader>
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                {t.showcase.distributionTitle}
              </h2>
            </CardHeader>
            <CardContent>
              <DistributionBarChart rows={PHASE1_MINYA_DISTRIBUTION} />
            </CardContent>
          </Card>

          <div className="lg:col-span-6 space-y-6">
            {/* Cities vs Markazes */}
            <Card elevated>
              <CardHeader>
                <h2 className="font-heading text-base font-bold text-[#0F172A]">
                  {t.locationTypes.citiesGroup} & {t.locationTypes.markazesGroup}
                </h2>
              </CardHeader>
              <CardContent className="space-y-4 text-start">
                <div>
                  <p className="mb-2 text-xs font-semibold text-[#475569]">
                    {t.locationTypes.citiesGroup} (2)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {cities.map((loc) => (
                      <Badge key={loc.id} tone={loc.type === 'new_city' ? 'amber' : 'navy'}>
                        {pick(loc.name)} • {t.locationTypes[loc.type]}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold text-[#475569]">
                    {t.locationTypes.markazesGroup} (9)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {markazes.map((loc) => (
                      <Badge key={loc.id} tone="emerald">
                        {pick(loc.name)}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 7 Sports */}
            <Card elevated>
              <CardHeader className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-base font-bold text-[#0F172A]">
                  {t.sports.all}
                </h2>
                <Badge tone="slate">{t.sports.footballNote}</Badge>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {SPORTS_CATALOG.map((sport) => (
                  <div
                    key={sport.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3 text-start"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-sm font-bold text-[#0F172A]">
                        {pick(sport.name)}
                      </span>
                      {sport.id === 'football' && (
                        <Badge tone="emerald" className="text-[10px]">
                          ~50%
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#475569]">
                      {sport.positions.map((pos) => pick(pos.name)).join(' · ')}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Demo Interactive Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.showcase.modalDemoTitle}
        description={t.showcase.modalDemoDesc}
      >
        <form onSubmit={handleDemoSubmit} className="space-y-4">
          <Input
            label={t.showcase.sampleInputLabel}
            placeholder={t.showcase.sampleInputPlaceholder}
            value={sampleName}
            onChange={(e) => setSampleName(e.target.value)}
          />
          <Select
            label={t.showcase.sampleSelectLabel}
            value={sampleSport}
            onChange={(e) => setSampleSport(e.target.value)}
          >
            {SPORTS_CATALOG.map((s) => (
              <option key={s.id} value={s.id}>
                {pick(s.name)}
              </option>
            ))}
          </Select>
          <Textarea
            label={t.showcase.sampleNotesLabel}
            placeholder={t.showcase.sampleNotesPlaceholder}
            value={sampleNotes}
            onChange={(e) => setSampleNotes(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {t.showcase.close}
            </Button>
            <Button type="submit" variant="primary">
              {t.showcase.sampleSubmit}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Inspected Athlete Quick Radar Modal */}
      <Modal
        open={!!inspectedAthlete}
        onClose={() => setInspectedAthlete(null)}
        title={inspectedAthlete ? pick(inspectedAthlete.fullName) : ''}
        description={
          inspectedAthlete
            ? `${pick(inspectedAthlete.clubOrCenter)} • ${inspectedAthlete.ageCategory}`
            : undefined
        }
      >
        {inspectedAthlete && (
          <div className="space-y-4">
            <SkillRadarChart
              skills={inspectedAthlete.skills}
              primaryLabel={pick(inspectedAthlete.position)}
            />
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setInspectedAthlete(null)}>
                {t.showcase.close}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
