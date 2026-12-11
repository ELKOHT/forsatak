import React, { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  Lock,
  MapPin,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DistributionBarChart } from '../../components/domain/DistributionBarChart';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { AnimatedCounter, ScrollReveal } from '../../components/ui/Motion';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { computeMinyaDistribution } from '../../data/seedData';
import { MINYA_LOCATION_MAP, PROTOTYPE_PERSONAS, SPORTS_MAP } from '../../data/taxonomy';
import type { BilingualText, ManagedUserStatus } from '../../types/domain';
import { getVisibleAthleteData } from '../../utils/privacy';

export type AdminSection = 'overview' | 'verification' | 'moderation' | 'users' | 'opportunities';

interface AdminDashboardProps {
  section: AdminSection;
}

interface UnifiedUserRow {
  id: string;
  name: BilingualText;
  role: 'athlete' | 'coach' | 'scout' | 'club';
  locationId: keyof typeof MINYA_LOCATION_MAP;
  meta: BilingualText;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ section }) => {
  const { lang, t, pick } = useI18n();
  const navigate = useNavigate();
  const {
    athletes,
    clubs,
    opportunities,
    verificationRequests,
    reviewVerificationRequest,
    safetyReports,
    resolveSafetyReport,
    userStatusOverrides,
    setManagedUserStatus,
    updateOpportunity,
    adminLogs,
    pushToast,
  } = useAppState();

  const ad = t.dashboardPhase4.adminDash;

  const distributionRows = useMemo(() => computeMinyaDistribution(athletes), [athletes]);
  const pendingVerifications = useMemo(
    () => verificationRequests.filter((r) => r.status === 'pending'),
    [verificationRequests]
  );
  const openSafetyReports = useMemo(
    () => safetyReports.filter((r) => r.status === 'open'),
    [safetyReports]
  );
  const verifiedClubsCount = useMemo(() => clubs.filter((c) => c.verified).length, [clubs]);
  const activeTrialsCount = useMemo(
    () => opportunities.filter((o) => o.status !== 'closed').length,
    [opportunities]
  );

  // Unified User Directory (always masks minor sensitive fields)
  const directoryUsers = useMemo<UnifiedUserRow[]>(() => {
    const athleteRows: UnifiedUserRow[] = athletes.map((ath) => {
      const masked = getVisibleAthleteData(ath, 'visitor', 'visitor-guest', lang);
      return {
        id: ath.id,
        name: { ar: masked.displayName, en: masked.displayName },
        role: 'athlete',
        locationId: ath.locationId,
        meta: {
          ar: `${SPORTS_MAP[ath.sportId].name.ar} • ${ath.ageCategory}`,
          en: `${SPORTS_MAP[ath.sportId].name.en} • ${ath.ageCategory}`,
        },
      };
    });

    const clubRows: UnifiedUserRow[] = clubs.map((c) => ({
      id: c.id,
      name: c.name,
      role: 'club',
      locationId: c.locationId,
      meta: {
        ar: `${t.clubsPage.types[c.type]} • ${c.coachesCount} مدرب`,
        en: `${t.clubsPage.types[c.type]} • ${c.coachesCount} coaches`,
      },
    }));

    const coachRows: UnifiedUserRow[] = clubs.flatMap((c, cIdx) =>
      c.coaches.map((coach, idx) => ({
        id: `coach-${cIdx}-${idx}`,
        name: coach.name,
        role: 'coach' as const,
        locationId: c.locationId,
        meta: coach.role,
      }))
    );

    const scoutPersona = PROTOTYPE_PERSONAS.find((p) => p.role === 'scout');
    const scoutRows: UnifiedUserRow[] = scoutPersona
      ? [
          {
            id: scoutPersona.userId,
            name: scoutPersona.name,
            role: 'scout',
            locationId: 'minya-city',
            meta: scoutPersona.subtitle,
          },
        ]
      : [];

    return [...athleteRows, ...coachRows, ...scoutRows, ...clubRows];
  }, [athletes, clubs, lang, t.clubsPage.types]);

  // Filters & Modals
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [verifyFilter, setVerifyFilter] = useState<'pending' | 'all'>('all');
  const [safetyTab, setSafetyTab] = useState<'all' | 'minor_privacy' | 'content'>('all');

  const [verifyModal, setVerifyModal] = useState<{
    requestId: string;
    decision: 'approved' | 'rejected';
    entityLabel: string;
  } | null>(null);
  const [verifyNote, setVerifyNote] = useState('');

  const [safetyModal, setSafetyModal] = useState<{
    reportId: string;
    status: 'resolved' | 'dismissed';
    targetLabel: string;
  } | null>(null);
  const [safetyNote, setSafetyNote] = useState('');

  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return directoryUsers.filter((u) => {
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      if (!q) return true;
      const loc = MINYA_LOCATION_MAP[u.locationId];
      const text = `${u.name.ar} ${u.name.en} ${loc.name.ar} ${loc.name.en} ${u.role}`.toLowerCase();
      return text.includes(q);
    });
  }, [directoryUsers, userSearch, userRoleFilter]);

  const filteredVerifications = useMemo(
    () =>
      verifyFilter === 'pending'
        ? verificationRequests.filter((r) => r.status === 'pending')
        : verificationRequests,
    [verificationRequests, verifyFilter]
  );

  const filteredReports = useMemo(() => {
    if (safetyTab === 'minor_privacy') {
      return safetyReports.filter((r) => r.category === 'minor_privacy');
    }
    if (safetyTab === 'content') {
      return safetyReports.filter((r) => r.category !== 'minor_privacy');
    }
    return safetyReports;
  }, [safetyReports, safetyTab]);

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyModal) return;
    reviewVerificationRequest(verifyModal.requestId, verifyModal.decision, verifyNote.trim() || undefined);
    pushToast({
      tone: verifyModal.decision === 'approved' ? 'success' : 'warning',
      title: ad.verifyProcessedToast,
      description: verifyModal.entityLabel,
    });
    setVerifyModal(null);
    setVerifyNote('');
  };

  const handleSafetySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!safetyModal) return;
    const actionLabel: BilingualText = safetyNote.trim()
      ? { ar: safetyNote.trim(), en: safetyNote.trim() }
      : safetyModal.status === 'resolved'
      ? { ar: 'تمت مراجعة الامتثال وتوثيق الإجراء', en: 'Compliance verified & action logged' }
      : { ar: 'تم إغلاق البلاغ بعد المراجعة', en: 'Report dismissed after review' };

    resolveSafetyReport(safetyModal.reportId, safetyModal.status, actionLabel);
    pushToast({
      tone: 'success',
      title: ad.reportProcessedToast,
      description: safetyModal.targetLabel,
    });
    setSafetyModal(null);
    setSafetyNote('');
  };

  const tabLinks: { id: AdminSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t.dashboardShell.overview, icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'verification', label: t.dashboardShell.verification, icon: <CheckCircle2 className="h-4 w-4" /> },
    { id: 'moderation', label: t.dashboardShell.moderation, icon: <ShieldAlert className="h-4 w-4" /> },
    { id: 'users', label: t.dashboardShell.users, icon: <Users className="h-4 w-4" /> },
    { id: 'opportunities', label: t.dashboardShell.opportunities, icon: <FileSpreadsheet className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Admin Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabLinks.map((tab) => {
            const active = section === tab.id;
            const path = tab.id === 'overview' ? '/dashboard/admin' : `/dashboard/admin/${tab.id}`;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(path)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0F2942] text-white shadow-xs'
                    : 'bg-[#F8FAF9] border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        <Badge tone="amber" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
          {t.roles.admin}
        </Badge>
      </div>

      {/* SECTION 1: ADMIN OVERVIEW */}
      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { label: ad.kpiUsers, val: directoryUsers.length, tone: 'text-[#0F2942]' },
              { label: ad.kpiVerifiedClubs, val: verifiedClubsCount, tone: 'text-[#047857]' },
              { label: ad.kpiPendingVerify, val: pendingVerifications.length, tone: 'text-[#D97706]' },
              { label: ad.kpiOpenSafety, val: openSafetyReports.length, tone: 'text-[#DC2626]' },
              { label: ad.kpiActiveTrials, val: activeTrialsCount, tone: 'text-[#1D4ED8]' },
            ].map((kpi, idx) => (
              <ScrollReveal key={kpi.label} delayMs={idx * 55}>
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
            <Card elevated className="lg:col-span-6">
              <CardHeader className="flex items-center gap-2 text-start">
                <MapPin className="h-5 w-5 text-[#047857]" />
                <h2 className="font-heading text-base font-bold text-[#0F172A]">
                  {t.landing.coverageTitle}
                </h2>
              </CardHeader>
              <CardContent>
                <DistributionBarChart rows={distributionRows} />
              </CardContent>
            </Card>

            <Card elevated className="lg:col-span-6">
              <CardHeader className="flex items-center justify-between gap-2 text-start">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-[#1D4ED8]" />
                  <h2 className="font-heading text-base font-bold text-[#0F172A]">
                    {ad.logsTitle}
                  </h2>
                </div>
                <Badge tone="navy" className="tabular-nums">
                  {adminLogs.length}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-2.5 text-start max-h-[380px] overflow-y-auto">
                {adminLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-xs font-bold text-[#0F172A]">{pick(log.actionTitle)}</p>
                      <p className="text-xs text-[#475569] truncate">
                        {pick(log.targetLabel)} • {pick(log.actorName)}
                      </p>
                    </div>
                    <Badge tone={log.tone} className="shrink-0 tabular-nums text-[10px]">
                      {log.createdAtISO}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* SECTION 2: VERIFICATION CENTER */}
      {section === 'verification' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
              {ad.verifyTitle}
            </h2>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={verifyFilter === 'all' ? 'primary' : 'outline'}
                onClick={() => setVerifyFilter('all')}
              >
                {ad.verifyFilterAll}
              </Button>
              <Button
                size="sm"
                variant={verifyFilter === 'pending' ? 'primary' : 'outline'}
                onClick={() => setVerifyFilter('pending')}
              >
                {ad.verifyFilterPending} ({pendingVerifications.length})
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredVerifications.map((req, idx) => (
              <ScrollReveal key={req.id} delayMs={idx * 55}>
                <Card elevated interactive className="h-full text-start">
                  <CardContent className="space-y-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={req.entityType === 'club' ? 'navy' : 'emerald'}>
                            {req.entityType === 'club' ? t.roles.club : t.roles.coach}
                          </Badge>
                          <Badge
                            tone={
                              req.status === 'approved'
                                ? 'success'
                                : req.status === 'rejected'
                                ? 'danger'
                                : 'amber'
                            }
                          >
                            {ad.verifyStatusLabels[req.status]}
                          </Badge>
                        </div>
                        <h3 className="font-heading text-base font-bold text-[#0F172A] pt-1">
                          {pick(req.entityName)}
                        </h3>
                        <p className="text-xs text-[#475569]">
                          {pick(req.orgName)} • {pick(MINYA_LOCATION_MAP[req.locationId].name)}
                        </p>
                      </div>
                      <span className="text-xs text-[#64748B] tabular-nums">{req.submittedAtISO}</span>
                    </div>

                    <p className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-3 py-2 text-xs text-[#0F172A]">
                      {pick(req.documentsSummary)}
                    </p>
                    {req.reviewerNote && (
                      <p className="rounded-xl bg-[#047857]/8 px-3 py-2 text-xs font-medium text-[#047857]">
                        {req.reviewerNote}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                      <Button
                        size="sm"
                        variant="primary"
                        leadingIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                        onClick={() =>
                          setVerifyModal({
                            requestId: req.id,
                            decision: 'approved',
                            entityLabel: pick(req.entityName),
                          })
                        }
                      >
                        {ad.approveBtn}
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        leadingIcon={<XCircle className="h-3.5 w-3.5" />}
                        onClick={() =>
                          setVerifyModal({
                            requestId: req.id,
                            decision: 'rejected',
                            entityLabel: pick(req.entityName),
                          })
                        }
                      >
                        {ad.rejectBtn}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: MINOR PROTECTION & CONTENT MODERATION */}
      {section === 'moderation' && (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-2xl border border-[#047857]/25 bg-[#047857]/[0.06] px-4 py-3 text-start">
            <Lock className="h-5 w-5 shrink-0 text-[#047857] mt-0.5" />
            <p className="text-xs sm:text-sm font-medium text-[#0F172A]">
              {ad.moderateMaskNotice}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
              {ad.moderationTitle}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all' as const, label: ad.verifyFilterAll },
                { id: 'minor_privacy' as const, label: ad.minorPrivacyTab },
                { id: 'content' as const, label: ad.contentReportsTab },
              ].map((tItem) => (
                <Button
                  key={tItem.id}
                  size="sm"
                  variant={safetyTab === tItem.id ? 'secondary' : 'outline'}
                  onClick={() => setSafetyTab(tItem.id)}
                >
                  {tItem.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredReports.map((rep, idx) => (
              <ScrollReveal key={rep.id} delayMs={idx * 50}>
                <Card elevated interactive className="text-start">
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={rep.category === 'minor_privacy' ? 'amber' : 'navy'}>
                            {pick(rep.reporterRole)}
                          </Badge>
                          <Badge
                            tone={
                              rep.guardianConsentStatus === 'verified'
                                ? 'success'
                                : rep.guardianConsentStatus === 'pending'
                                ? 'warning'
                                : 'danger'
                            }
                          >
                            {ad.consentStatusLabels[rep.guardianConsentStatus]}
                          </Badge>
                          <Badge tone={rep.status === 'open' ? 'danger' : 'emerald'}>
                            {ad.reportStatusLabels[rep.status]}
                          </Badge>
                        </div>
                        <h3 className="font-heading text-base font-bold text-[#0F172A] pt-1">
                          {pick(rep.targetLabel)}
                        </h3>
                      </div>
                      <span className="text-xs text-[#64748B] tabular-nums">{rep.createdAtISO}</span>
                    </div>

                    <p className="text-sm text-[#475569]">{pick(rep.reason)}</p>

                    {rep.actionTaken && (
                      <p className="rounded-xl bg-[#047857]/8 px-3 py-2 text-xs font-semibold text-[#047857]">
                        {pick(rep.actionTaken)}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() =>
                          setSafetyModal({
                            reportId: rep.id,
                            status: 'resolved',
                            targetLabel: pick(rep.targetLabel),
                          })
                        }
                      >
                        {ad.resolveBtn}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setSafetyModal({
                            reportId: rep.id,
                            status: 'dismissed',
                            targetLabel: pick(rep.targetLabel),
                          })
                        }
                      >
                        {ad.dismissBtn}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: USER MANAGEMENT (RESPONSIVE CARDS + TABLE) */}
      {section === 'users' && (
        <div className="space-y-5">
          <Card elevated>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-start">
              <div className="relative">
                <Search className="pointer-events-none absolute top-3 start-3.5 h-4 w-4 text-[#64748B]" />
                <Input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder={ad.searchUsersPlaceholder}
                  className="ps-9"
                />
              </div>
              <Select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                aria-label={ad.filterRoleLabel}
              >
                <option value="all">{ad.allRoles}</option>
                <option value="athlete">{t.roles.athlete}</option>
                <option value="coach">{t.roles.coach}</option>
                <option value="scout">{t.roles.scout}</option>
                <option value="club">{t.roles.club}</option>
              </Select>
            </CardContent>
          </Card>

          {/* Desktop/Tablet Table */}
          <Card elevated className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start">
                <thead className="border-b border-[#E2E8F0] bg-[#EEF3F0]/80 text-[#0F172A]">
                  <tr>
                    <th className="px-4 py-3 font-heading font-bold">{t.authPage.registerNameLabel}</th>
                    <th className="px-4 py-3 font-heading font-bold">{ad.filterRoleLabel}</th>
                    <th className="px-4 py-3 font-heading font-bold">{t.talentsPage.locationLabel}</th>
                    <th className="px-4 py-3 font-heading font-bold">{t.opportunitiesPage.statusLabel}</th>
                    <th className="px-4 py-3 font-heading font-bold text-end">-</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] bg-white">
                  {filteredUsers.map((u) => {
                    const status: ManagedUserStatus = userStatusOverrides[u.id] ?? 'active';
                    return (
                      <tr key={u.id} className="transition-colors hover:bg-[#F8FAF9]">
                        <td className="px-4 py-3">
                          <p className="font-bold text-[#0F172A]">{pick(u.name)}</p>
                          <p className="text-xs text-[#475569]">{pick(u.meta)}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone="navy">{t.roles[u.role]}</Badge>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#475569]">
                          {pick(MINYA_LOCATION_MAP[u.locationId].name)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            tone={
                              status === 'active'
                                ? 'success'
                                : status === 'review'
                                ? 'warning'
                                : 'danger'
                            }
                          >
                            {ad.userStatusLabels[status]}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1.5">
                            {status !== 'active' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setManagedUserStatus(u.id, u.name, 'active');
                                  pushToast({ tone: 'success', title: ad.userStatusUpdated });
                                }}
                              >
                                {ad.setActive}
                              </Button>
                            )}
                            {status !== 'review' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setManagedUserStatus(u.id, u.name, 'review');
                                  pushToast({ tone: 'info', title: ad.userStatusUpdated });
                                }}
                              >
                                {ad.setReview}
                              </Button>
                            )}
                            {status !== 'suspended' && (
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() =>
                                  setConfirmAction({
                                    title: ad.confirmActionTitle,
                                    description: `${pick(u.name)} → ${ad.userStatusLabels.suspended}`,
                                    onConfirm: () => {
                                      setManagedUserStatus(u.id, u.name, 'suspended');
                                      pushToast({ tone: 'warning', title: ad.userStatusUpdated });
                                    },
                                  })
                                }
                              >
                                {ad.setSuspend}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Responsive Cards (360px–767px) */}
          <div className="space-y-3 md:hidden">
            {filteredUsers.map((u) => {
              const status: ManagedUserStatus = userStatusOverrides[u.id] ?? 'active';
              return (
                <Card key={u.id} elevated className="text-start">
                  <CardContent className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-heading text-sm font-bold text-[#0F172A]">
                          {pick(u.name)}
                        </p>
                        <p className="text-xs text-[#475569]">{pick(u.meta)}</p>
                      </div>
                      <Badge
                        tone={
                          status === 'active'
                            ? 'success'
                            : status === 'review'
                            ? 'warning'
                            : 'danger'
                        }
                      >
                        {ad.userStatusLabels[status]}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <Badge tone="navy">{t.roles[u.role]}</Badge>
                      <Badge tone="slate">{pick(MINYA_LOCATION_MAP[u.locationId].name)}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-2.5">
                      {status !== 'active' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setManagedUserStatus(u.id, u.name, 'active');
                            pushToast({ tone: 'success', title: ad.userStatusUpdated });
                          }}
                        >
                          {ad.setActive}
                        </Button>
                      )}
                      {status !== 'review' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setManagedUserStatus(u.id, u.name, 'review');
                            pushToast({ tone: 'info', title: ad.userStatusUpdated });
                          }}
                        >
                          {ad.setReview}
                        </Button>
                      )}
                      {status !== 'suspended' && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() =>
                            setConfirmAction({
                              title: ad.confirmActionTitle,
                              description: `${pick(u.name)} → ${ad.userStatusLabels.suspended}`,
                              onConfirm: () => {
                                setManagedUserStatus(u.id, u.name, 'suspended');
                                pushToast({ tone: 'warning', title: ad.userStatusUpdated });
                              },
                            })
                          }
                        >
                          {ad.setSuspend}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 5: OPPORTUNITY OVERSIGHT & ACTIVITY LOGS */}
      {section === 'opportunities' && (
        <div className="space-y-6">
          <div className="space-y-4">
            <h2 className="font-heading text-xl font-bold text-[#0F172A] text-start">
              {ad.oversightTitle}
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {opportunities.map((opp) => (
                <Card key={opp.id} elevated className="text-start">
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge tone="emerald">{pick(SPORTS_MAP[opp.sportId].name)}</Badge>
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
                        </div>
                        <h3 className="font-heading text-base font-bold text-[#0F172A] pt-1">
                          {pick(opp.title)}
                        </h3>
                        <p className="text-xs text-[#475569]">
                          {pick(opp.clubName)} • {opp.dateISO}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#0F2942] tabular-nums">
                        {opp.applicantsCount}/{opp.capacity}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                      <Link to={`/opportunities/${opp.id}`}>
                        <Button size="sm" variant="outline">
                          {t.opportunityCard.previewAction}
                        </Button>
                      </Link>
                      {opp.status !== 'closed' ? (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() =>
                            setConfirmAction({
                              title: ad.confirmActionTitle,
                              description: `${pick(opp.title)} → ${t.opportunityCard.closed}`,
                              onConfirm: () => {
                                updateOpportunity(opp.id, { status: 'closed' });
                                pushToast({ tone: 'warning', title: t.opportunityCard.closed });
                              },
                            })
                          }
                        >
                          {ad.closeTrialBtn}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            updateOpportunity(opp.id, { status: 'open' });
                            pushToast({ tone: 'success', title: t.opportunityCard.open });
                          }}
                        >
                          {ad.reopenTrialBtn}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Full Admin Activity Logs */}
          <Card elevated>
            <CardHeader className="flex items-center gap-2 text-start">
              <Activity className="h-5 w-5 text-[#1D4ED8]" />
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">{ad.logsTitle}</h2>
            </CardHeader>
            <CardContent className="space-y-2.5 text-start">
              {adminLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">{pick(log.actionTitle)}</p>
                    <p className="text-xs text-[#475569]">
                      {pick(log.targetLabel)} • {pick(log.actorName)}
                    </p>
                  </div>
                  <Badge tone={log.tone} className="tabular-nums">
                    {log.createdAtISO}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Verification Review Modal */}
      <Modal
        open={!!verifyModal}
        onClose={() => setVerifyModal(null)}
        title={ad.verifyModalTitle}
        description={verifyModal?.entityLabel}
      >
        <form onSubmit={handleVerifySubmit} className="space-y-4 text-start">
          <Textarea
            label={ad.verifyNoteLabel}
            placeholder={ad.verifyNotePlaceholder}
            value={verifyNote}
            onChange={(e) => setVerifyNote(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setVerifyModal(null)}>
              {ad.cancelBtn}
            </Button>
            <Button
              type="submit"
              variant={verifyModal?.decision === 'approved' ? 'primary' : 'danger'}
            >
              {verifyModal?.decision === 'approved' ? ad.approveBtn : ad.rejectBtn}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Safety / Moderation Resolution Modal */}
      <Modal
        open={!!safetyModal}
        onClose={() => setSafetyModal(null)}
        title={ad.moderationTitle}
        description={safetyModal?.targetLabel}
      >
        <form onSubmit={handleSafetySubmit} className="space-y-4 text-start">
          <Textarea
            label={ad.verifyNoteLabel}
            placeholder={ad.verifyNotePlaceholder}
            value={safetyNote}
            onChange={(e) => setSafetyNote(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSafetyModal(null)}>
              {ad.cancelBtn}
            </Button>
            <Button type="submit" variant="primary">
              {ad.confirmActionBtn}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Generic Confirmation Modal */}
      <Modal
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        title={confirmAction?.title ?? ad.confirmActionTitle}
        description={confirmAction?.description}
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmAction(null)}>
            {ad.cancelBtn}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              confirmAction?.onConfirm();
              setConfirmAction(null);
            }}
          >
            {ad.confirmActionBtn}
          </Button>
        </div>
      </Modal>
    </div>
  );
};
