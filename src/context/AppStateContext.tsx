import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_APPLICATIONS,
  SEED_ATHLETES,
  SEED_CLUBS,
  SEED_EVALUATIONS,
  SEED_NOTIFICATIONS,
  SEED_OPPORTUNITIES,
} from '../data/seedData';
import {
  SEED_ADMIN_LOGS,
  SEED_PHASE4_APPLICATIONS,
  SEED_SAFETY_REPORTS,
  SEED_VERIFICATION_REQUESTS,
} from '../data/phase4SeedData';
import {
  deriveEvaluationCategories,
  deriveStrengthsAndImprovements,
  getPerformanceLevel,
} from '../data/athleteEnrichment';
import { PROTOTYPE_PERSONAS } from '../data/taxonomy';
import type {
  AdminActivityLog,
  AgeCategory,
  ApplicationStatus,
  Athlete,
  AthleteAccountSettings,
  BilingualText,
  Club,
  Evaluation,
  EvaluationCategories,
  HighlightClip,
  ManagedUserStatus,
  MinyaLocationId,
  NotificationItem,
  Opportunity,
  OpportunityStatus,
  OutreachRequest,
  RegisteredDemoAccount,
  SafetyModerationReport,
  SavedFilterPreset,
  ScoutNoteEntry,
  SkillMetrics,
  SportId,
  ToastMessage,
  TrialApplication,
  UserRole,
  VerificationRequest,
  VerificationTier,
} from '../types/domain';

const STATE_STORAGE_KEY = 'forsaktak_proto_v2';

const DEFAULT_ACCOUNT_SETTINGS: AthleteAccountSettings = {
  evaluationAlerts: true,
  trialAlerts: true,
  publicPassportEnabled: true,
  guardianApprovalRequired: true,
};

const SEED_OUTREACH_REQUESTS: OutreachRequest[] = [
  {
    id: 'out-seed-1',
    athleteId: 'ath-omar',
    senderRole: 'scout',
    senderName: 'كابتن طارق عبد الرحمن / Capt. Tarek Abdelrahman',
    requestType: 'trial_invite',
    message:
      'دعوة رسمية لحضور معسكر الانتقاء الإقليمي لقطاع شمال الصعيد في سمالوط (بإشراف ولي الأمر).',
    mediatedViaGuardian: true,
    createdAtISO: '2026-12-08',
    status: 'awaiting_guardian',
  },
];

interface PersistedState {
  activeRole: UserRole;
  favoriteIds: string[];
  notifications: NotificationItem[];
  applications: TrialApplication[];
  outreachRequests: OutreachRequest[];
  opportunityApplicantAdjustments: Record<string, number>;
  savedFilterPresets: SavedFilterPreset[];
  registeredAccount: RegisteredDemoAccount | null;
  athleteOverrides: Record<string, Partial<Athlete>>;
  evaluations: Evaluation[];
  scoutNotes: Record<string, ScoutNoteEntry>;
  accountSettings: AthleteAccountSettings;
  clubOverrides: Record<string, Partial<Club>>;
  customOpportunities: Opportunity[];
  opportunityOverrides: Record<string, Partial<Opportunity>>;
  verificationRequests: VerificationRequest[];
  safetyReports: SafetyModerationReport[];
  userStatusOverrides: Record<string, ManagedUserStatus>;
  adminLogs: AdminActivityLog[];
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  activeRole: 'visitor',
  favoriteIds: ['ath-omar', 'ath-mariam'],
  notifications: SEED_NOTIFICATIONS,
  applications: [...SEED_APPLICATIONS, ...SEED_PHASE4_APPLICATIONS],
  outreachRequests: SEED_OUTREACH_REQUESTS,
  opportunityApplicantAdjustments: {},
  savedFilterPresets: [],
  registeredAccount: null,
  athleteOverrides: {},
  evaluations: SEED_EVALUATIONS,
  scoutNotes: {
    'ath-omar': {
      note: 'High burst speed over 30m (3.92s). Track decision-making in U17 regional showcase.',
      updatedAtISO: '2026-12-06',
    },
  },
  accountSettings: DEFAULT_ACCOUNT_SETTINGS,
  clubOverrides: {},
  customOpportunities: [],
  opportunityOverrides: {},
  verificationRequests: SEED_VERIFICATION_REQUESTS,
  safetyReports: SEED_SAFETY_REPORTS,
  userStatusOverrides: {},
  adminLogs: SEED_ADMIN_LOGS,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      activeRole: parsed.activeRole ?? DEFAULT_PERSISTED_STATE.activeRole,
      favoriteIds: Array.isArray(parsed.favoriteIds)
        ? parsed.favoriteIds
        : DEFAULT_PERSISTED_STATE.favoriteIds,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : DEFAULT_PERSISTED_STATE.notifications,
      applications:
        Array.isArray(parsed.applications) && parsed.applications.length > 0
          ? parsed.applications
          : DEFAULT_PERSISTED_STATE.applications,
      outreachRequests:
        Array.isArray(parsed.outreachRequests) && parsed.outreachRequests.length > 0
          ? parsed.outreachRequests
          : DEFAULT_PERSISTED_STATE.outreachRequests,
      opportunityApplicantAdjustments:
        parsed.opportunityApplicantAdjustments &&
        typeof parsed.opportunityApplicantAdjustments === 'object'
          ? parsed.opportunityApplicantAdjustments
          : DEFAULT_PERSISTED_STATE.opportunityApplicantAdjustments,
      savedFilterPresets: Array.isArray(parsed.savedFilterPresets)
        ? parsed.savedFilterPresets
        : DEFAULT_PERSISTED_STATE.savedFilterPresets,
      registeredAccount: parsed.registeredAccount ?? null,
      athleteOverrides:
        parsed.athleteOverrides && typeof parsed.athleteOverrides === 'object'
          ? parsed.athleteOverrides
          : {},
      evaluations:
        Array.isArray(parsed.evaluations) && parsed.evaluations.length > 0
          ? parsed.evaluations
          : DEFAULT_PERSISTED_STATE.evaluations,
      scoutNotes:
        parsed.scoutNotes && typeof parsed.scoutNotes === 'object'
          ? parsed.scoutNotes
          : DEFAULT_PERSISTED_STATE.scoutNotes,
      accountSettings:
        parsed.accountSettings && typeof parsed.accountSettings === 'object'
          ? { ...DEFAULT_ACCOUNT_SETTINGS, ...parsed.accountSettings }
          : DEFAULT_ACCOUNT_SETTINGS,
      clubOverrides:
        parsed.clubOverrides && typeof parsed.clubOverrides === 'object'
          ? parsed.clubOverrides
          : {},
      customOpportunities: Array.isArray(parsed.customOpportunities)
        ? parsed.customOpportunities
        : [],
      opportunityOverrides:
        parsed.opportunityOverrides && typeof parsed.opportunityOverrides === 'object'
          ? parsed.opportunityOverrides
          : {},
      verificationRequests:
        Array.isArray(parsed.verificationRequests) && parsed.verificationRequests.length > 0
          ? parsed.verificationRequests
          : DEFAULT_PERSISTED_STATE.verificationRequests,
      safetyReports:
        Array.isArray(parsed.safetyReports) && parsed.safetyReports.length > 0
          ? parsed.safetyReports
          : DEFAULT_PERSISTED_STATE.safetyReports,
      userStatusOverrides:
        parsed.userStatusOverrides && typeof parsed.userStatusOverrides === 'object'
          ? parsed.userStatusOverrides
          : {},
      adminLogs:
        Array.isArray(parsed.adminLogs) && parsed.adminLogs.length > 0
          ? parsed.adminLogs
          : DEFAULT_PERSISTED_STATE.adminLogs,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

interface ApplyPayload {
  opportunityId: string;
  position: string;
  guardianConsentConfirmed: boolean;
  note: string;
}

interface OutreachPayload {
  athleteId: string;
  requestType: 'trial_invite' | 'guardian_contact';
  message: string;
  mediatedViaGuardian: boolean;
}

export interface SubmitEvaluationPayload {
  athleteId: string;
  evaluatorRole: 'coach' | 'scout';
  skills: SkillMetrics;
  categories?: EvaluationCategories;
  overallScore: number;
  summary: BilingualText;
  strengths?: BilingualText[];
  improvementAreas?: BilingualText[];
  recommendations?: BilingualText[];
  issueVerifiedBadge: boolean;
}

export interface CreateOpportunityPayload {
  clubId: string;
  title: BilingualText;
  sportId: SportId;
  locationId: MinyaLocationId;
  venue: BilingualText;
  ageCategories: AgeCategory[];
  targetPositions: BilingualText;
  dateISO: string;
  timeLabel: BilingualText;
  capacity: number;
  requiredVerification: VerificationTier;
  status: OpportunityStatus;
  description: BilingualText;
  requirements: BilingualText[];
}

interface AppStateContextValue {
  activeRole: UserRole;
  activeUserId: string;
  setActiveRole: (role: UserRole) => void;
  athletes: Athlete[];
  clubs: Club[];
  opportunities: Opportunity[];
  evaluations: Evaluation[];
  applications: TrialApplication[];
  outreachRequests: OutreachRequest[];
  favoriteIds: string[];
  toggleFavorite: (athleteId: string) => void;
  applyToOpportunity: (payload: ApplyPayload) => void;
  sendOutreachRequest: (payload: OutreachPayload) => void;
  respondToOutreachRequest: (requestId: string, status: 'accepted' | 'declined') => void;
  updateAthleteProfile: (athleteId: string, patch: Partial<Athlete>) => void;
  addAthleteHighlight: (athleteId: string, clip: HighlightClip) => void;
  setAthleteVerificationTier: (athleteId: string, tier: VerificationTier) => void;
  submitEvaluation: (payload: SubmitEvaluationPayload) => void;
  scoutNotes: Record<string, ScoutNoteEntry>;
  saveScoutNote: (athleteId: string, note: string) => void;
  accountSettings: AthleteAccountSettings;
  updateAccountSettings: (patch: Partial<AthleteAccountSettings>) => void;
  // Phase 4 Club & Admin APIs
  updateClubProfile: (clubId: string, patch: Partial<Club>) => void;
  createOpportunity: (payload: CreateOpportunityPayload) => void;
  updateOpportunity: (opportunityId: string, patch: Partial<Opportunity>) => void;
  updateApplicationStatus: (
    applicationId: string,
    status: ApplicationStatus,
    clubFeedback?: string
  ) => void;
  verificationRequests: VerificationRequest[];
  reviewVerificationRequest: (
    requestId: string,
    decision: 'approved' | 'rejected',
    reviewerNote?: string
  ) => void;
  safetyReports: SafetyModerationReport[];
  resolveSafetyReport: (
    reportId: string,
    status: 'resolved' | 'dismissed',
    actionTaken: BilingualText
  ) => void;
  userStatusOverrides: Record<string, ManagedUserStatus>;
  setManagedUserStatus: (
    userId: string,
    targetLabel: BilingualText,
    status: ManagedUserStatus
  ) => void;
  adminLogs: AdminActivityLog[];
  notifications: NotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  savedFilterPresets: SavedFilterPreset[];
  saveFilterPreset: (label: string, queryString: string) => void;
  removeFilterPreset: (id: string) => void;
  registeredAccount: RegisteredDemoAccount | null;
  setRegisteredAccount: (account: RegisteredDemoAccount | null) => void;
  resetDemoData: () => void;
}

const AppStateContext = createContext<AppStateContextValue | undefined>(undefined);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activePersona = useMemo(
    () => PROTOTYPE_PERSONAS.find((p) => p.role === state.activeRole) ?? PROTOTYPE_PERSONAS[0],
    [state.activeRole]
  );

  const athletes = useMemo<Athlete[]>(
    () =>
      SEED_ATHLETES.map((base) => {
        const override = state.athleteOverrides[base.id];
        if (!override) return base;
        return {
          ...base,
          ...override,
          skills: override.skills ? { ...base.skills, ...override.skills } : base.skills,
          benchmarks: override.benchmarks
            ? { ...base.benchmarks, ...override.benchmarks }
            : base.benchmarks,
          highlights: override.highlights ?? base.highlights,
        };
      }),
    [state.athleteOverrides]
  );

  const clubs = useMemo<Club[]>(
    () =>
      SEED_CLUBS.map((base) => {
        const override = state.clubOverrides[base.id];
        return override ? { ...base, ...override } : base;
      }),
    [state.clubOverrides]
  );

  const opportunities = useMemo<Opportunity[]>(() => {
    const merged = [...state.customOpportunities, ...SEED_OPPORTUNITIES];
    return merged.map((opp) => {
      const override = state.opportunityOverrides[opp.id];
      const baseOpp = override ? { ...opp, ...override } : opp;
      return {
        ...baseOpp,
        applicantsCount:
          baseOpp.applicantsCount + (state.opportunityApplicantAdjustments[opp.id] ?? 0),
      };
    });
  }, [state.customOpportunities, state.opportunityOverrides, state.opportunityApplicantAdjustments]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const setActiveRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const toggleFavorite = useCallback((athleteId: string) => {
    setState((prev) => {
      const exists = prev.favoriteIds.includes(athleteId);
      return {
        ...prev,
        favoriteIds: exists
          ? prev.favoriteIds.filter((id) => id !== athleteId)
          : [...prev.favoriteIds, athleteId],
      };
    });
  }, []);

  const applyToOpportunity = useCallback(
    (payload: ApplyPayload) => {
      const opp = opportunities.find((o) => o.id === payload.opportunityId);
      const applicant =
        athletes.find((a) => a.id === activePersona.userId) ?? athletes[0];

      const newApp: TrialApplication = {
        id: `app-${Date.now()}`,
        opportunityId: payload.opportunityId,
        athleteId: applicant.id,
        athleteName: applicant.fullName,
        position: payload.position,
        guardianConsentConfirmed: payload.guardianConsentConfirmed,
        note: payload.note,
        status: 'pending',
        submittedAtISO: new Date().toISOString().slice(0, 10),
      };

      const newNotif: NotificationItem = {
        id: `notif-${Date.now()}`,
        category: 'trial',
        title: {
          ar: 'تم إرسال طلب التقديم للاختبار بنجاح',
          en: 'Trial Application Submitted',
        },
        message: {
          ar: `تم تسجيل طلب ${applicant.fullName.ar} في "${opp?.title.ar ?? ''}" للمراجعة من النادي.`,
          en: `${applicant.fullName.en}'s application for "${opp?.title.en ?? ''}" has been logged for club review.`,
        },
        createdAtLabel: { ar: 'الآن', en: 'Just now' },
        read: false,
        targetPath: '/dashboard/club/applicants',
      };

      setState((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
        opportunityApplicantAdjustments: {
          ...prev.opportunityApplicantAdjustments,
          [payload.opportunityId]:
            (prev.opportunityApplicantAdjustments[payload.opportunityId] ?? 0) + 1,
        },
        notifications: [newNotif, ...prev.notifications],
      }));
    },
    [activePersona.userId, athletes, opportunities]
  );

  const sendOutreachRequest = useCallback(
    (payload: OutreachPayload) => {
      const athlete = athletes.find((a) => a.id === payload.athleteId);
      const newReq: OutreachRequest = {
        id: `out-${Date.now()}`,
        athleteId: payload.athleteId,
        senderRole: state.activeRole,
        senderName: `${activePersona.name.ar} / ${activePersona.name.en}`,
        requestType: payload.requestType,
        message: payload.message,
        mediatedViaGuardian: payload.mediatedViaGuardian,
        createdAtISO: new Date().toISOString().slice(0, 10),
        status: payload.mediatedViaGuardian ? 'awaiting_guardian' : 'delivered',
      };

      const newNotif: NotificationItem = {
        id: `notif-${Date.now()}`,
        category: payload.mediatedViaGuardian ? 'safety' : 'trial',
        title: payload.mediatedViaGuardian
          ? {
              ar: 'تم إرسال طلب تواصل آمن بإشراف ولي الأمر',
              en: 'Guardian-Mediated Contact Request Sent',
            }
          : {
              ar: 'تم إرسال دعوة اختبار رسمية',
              en: 'Official Trial Invitation Sent',
            },
        message: {
          ar: `بخصوص الموهبة ${athlete?.fullName.ar ?? ''} — ${
            payload.mediatedViaGuardian
              ? 'بانتظار موافقة ولي الأمر / المدرب المعتمد.'
              : 'تم تسليم الدعوة بنجاح.'
          }`,
          en: `Regarding ${athlete?.fullName.en ?? ''} — ${
            payload.mediatedViaGuardian
              ? 'Routed for guardian / certified coach approval.'
              : 'Invitation delivered.'
          }`,
        },
        createdAtLabel: { ar: 'الآن', en: 'Just now' },
        read: false,
        targetPath: '/dashboard/athlete/applications',
      };

      setState((prev) => ({
        ...prev,
        outreachRequests: [newReq, ...prev.outreachRequests],
        notifications: [newNotif, ...prev.notifications],
      }));
    },
    [state.activeRole, activePersona.name.ar, activePersona.name.en, athletes]
  );

  const respondToOutreachRequest = useCallback(
    (requestId: string, status: 'accepted' | 'declined') => {
      setState((prev) => {
        const target = prev.outreachRequests.find((r) => r.id === requestId);
        const athlete = SEED_ATHLETES.find((a) => a.id === target?.athleteId);
        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          category: 'trial',
          title:
            status === 'accepted'
              ? { ar: 'تمت الموافقة على دعوة الاختبار', en: 'Trial Invitation Accepted' }
              : { ar: 'تم الاعتذار عن دعوة الاختبار', en: 'Trial Invitation Declined' },
          message: {
            ar: `تم تحديث حالة الدعوة الخاصة باللاعب ${athlete?.fullName.ar ?? ''}.`,
            en: `Invitation status updated for ${athlete?.fullName.en ?? ''}.`,
          },
          createdAtLabel: { ar: 'الآن', en: 'Just now' },
          read: false,
          targetPath: '/dashboard/scout/outreach',
        };
        return {
          ...prev,
          outreachRequests: prev.outreachRequests.map((req) =>
            req.id === requestId ? { ...req, status } : req
          ),
          notifications: [newNotif, ...prev.notifications],
        };
      });
    },
    []
  );

  const updateAthleteProfile = useCallback(
    (athleteId: string, patch: Partial<Athlete>) => {
      setState((prev) => ({
        ...prev,
        athleteOverrides: {
          ...prev.athleteOverrides,
          [athleteId]: {
            ...(prev.athleteOverrides[athleteId] ?? {}),
            ...patch,
          },
        },
      }));
    },
    []
  );

  const addAthleteHighlight = useCallback(
    (athleteId: string, clip: HighlightClip) => {
      setState((prev) => {
        const base = SEED_ATHLETES.find((a) => a.id === athleteId);
        const currentOverride = prev.athleteOverrides[athleteId] ?? {};
        const currentClips = currentOverride.highlights ?? base?.highlights ?? [];
        const nextClips = [clip, ...currentClips];
        return {
          ...prev,
          athleteOverrides: {
            ...prev.athleteOverrides,
            [athleteId]: {
              ...currentOverride,
              highlights: nextClips,
              highlightsCount: nextClips.length,
            },
          },
        };
      });
    },
    []
  );

  const setAthleteVerificationTier = useCallback(
    (athleteId: string, tier: VerificationTier) => {
      setState((prev) => {
        const athlete = SEED_ATHLETES.find((a) => a.id === athleteId);
        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          category: 'verification',
          title: {
            ar: 'تم تحديث شارة التوثيق الرياضي',
            en: 'Verification Badge Updated',
          },
          message: {
            ar: `تم تحديث حالة توثيق ${athlete?.fullName.ar ?? ''} من قِبل المدرب المعتمد.`,
            en: `Verification status for ${athlete?.fullName.en ?? ''} was updated by a certified coach.`,
          },
          createdAtLabel: { ar: 'الآن', en: 'Just now' },
          read: false,
          targetPath: `/talents/${athleteId}`,
        };
        return {
          ...prev,
          athleteOverrides: {
            ...prev.athleteOverrides,
            [athleteId]: {
              ...(prev.athleteOverrides[athleteId] ?? {}),
              verificationTier: tier,
            },
          },
          notifications: [newNotif, ...prev.notifications],
        };
      });
    },
    []
  );

  const submitEvaluation = useCallback(
    (payload: SubmitEvaluationPayload) => {
      const targetAthlete =
        athletes.find((a) => a.id === payload.athleteId) ?? athletes[0];
      const categories =
        payload.categories ?? deriveEvaluationCategories(payload.skills, payload.overallScore);
      const derived = deriveStrengthsAndImprovements(payload.skills, targetAthlete);
      const performanceLevel = getPerformanceLevel(payload.overallScore);
      const evaluatorPersona =
        PROTOTYPE_PERSONAS.find((p) => p.role === payload.evaluatorRole) ?? activePersona;

      const newEvaluation: Evaluation = {
        id: `eval-${Date.now()}`,
        athleteId: payload.athleteId,
        evaluatorName: evaluatorPersona.name,
        evaluatorRole: payload.evaluatorRole,
        evaluatorOrg:
          payload.evaluatorRole === 'coach'
            ? { ar: 'الجهاز الفني المعتمد — المنيا', en: 'Certified Technical Staff — Minya' }
            : { ar: 'لجنة كشافي قطاع الصعيد', en: 'Upper Egypt Scouting Panel' },
        dateISO: new Date().toISOString().slice(0, 10),
        overallScore: payload.overallScore,
        skills: payload.skills,
        categories,
        performanceLevel,
        summary: payload.summary,
        strengths: payload.strengths?.length ? payload.strengths : derived.strengths,
        improvementAreas: payload.improvementAreas?.length
          ? payload.improvementAreas
          : derived.improvementAreas,
        recommendations: payload.recommendations?.length
          ? payload.recommendations
          : derived.recommendations,
        verifiedBadgeIssued: payload.issueVerifiedBadge,
      };

      const newNotif: NotificationItem = {
        id: `notif-${Date.now()}`,
        category: 'evaluation',
        title:
          payload.evaluatorRole === 'coach'
            ? { ar: 'تقييم مدرب جديد في لوحتك', en: 'New Coach Evaluation Submitted' }
            : { ar: 'تقرير كشاف جديد مسجل', en: 'New Scout Report Logged' },
        message: {
          ar: `سجّل ${evaluatorPersona.name.ar} تقييماً للاعب ${targetAthlete.fullName.ar} بنتيجة ${payload.overallScore}/100.`,
          en: `${evaluatorPersona.name.en} scored ${targetAthlete.fullName.en} at ${payload.overallScore}/100.`,
        },
        createdAtLabel: { ar: 'الآن', en: 'Just now' },
        read: false,
        targetPath: '/dashboard/athlete/evaluations',
      };

      setState((prev) => {
        const currentOverride = prev.athleteOverrides[payload.athleteId] ?? {};
        const nextTier: VerificationTier =
          payload.issueVerifiedBadge && targetAthlete.verificationTier === 'unverified'
            ? 'coach_verified'
            : currentOverride.verificationTier ?? targetAthlete.verificationTier;

        return {
          ...prev,
          evaluations: [newEvaluation, ...prev.evaluations],
          athleteOverrides: {
            ...prev.athleteOverrides,
            [payload.athleteId]: {
              ...currentOverride,
              overallRating: payload.overallScore,
              skills: payload.skills,
              verificationTier: nextTier,
            },
          },
          notifications: [newNotif, ...prev.notifications],
        };
      });
    },
    [athletes, activePersona]
  );

  const saveScoutNote = useCallback((athleteId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      scoutNotes: {
        ...prev.scoutNotes,
        [athleteId]: {
          note,
          updatedAtISO: new Date().toISOString().slice(0, 10),
        },
      },
    }));
  }, []);

  const updateAccountSettings = useCallback((patch: Partial<AthleteAccountSettings>) => {
    setState((prev) => ({
      ...prev,
      accountSettings: {
        ...prev.accountSettings,
        ...patch,
      },
    }));
  }, []);

  // PHASE 4 ACTIONS: CLUB & ADMIN
  const updateClubProfile = useCallback((clubId: string, patch: Partial<Club>) => {
    setState((prev) => ({
      ...prev,
      clubOverrides: {
        ...prev.clubOverrides,
        [clubId]: {
          ...(prev.clubOverrides[clubId] ?? {}),
          ...patch,
        },
      },
    }));
  }, []);

  const createOpportunity = useCallback(
    (payload: CreateOpportunityPayload) => {
      const hostClub = clubs.find((c) => c.id === payload.clubId) ?? clubs[0];
      const newOpp: Opportunity = {
        id: `opp-custom-${Date.now()}`,
        clubId: hostClub.id,
        clubName: hostClub.name,
        title: payload.title,
        sportId: payload.sportId,
        locationId: payload.locationId,
        venue: payload.venue,
        ageCategories: payload.ageCategories,
        targetPositions: payload.targetPositions,
        dateISO: payload.dateISO,
        timeLabel: payload.timeLabel,
        capacity: payload.capacity,
        applicantsCount: 0,
        requiredVerification: payload.requiredVerification,
        status: payload.status,
        description: payload.description,
        requirements: payload.requirements,
      };

      const newNotif: NotificationItem = {
        id: `notif-${Date.now()}`,
        category: 'trial',
        title: {
          ar: 'تم نشر اختبار رياضي جديد',
          en: 'New Club Trial Published',
        },
        message: {
          ar: `أعلن ${hostClub.name.ar} عن اختبار "${payload.title.ar}" وأصبح متاحاً للتقديم.`,
          en: `${hostClub.name.en} published "${payload.title.en}" — now open for athlete applications.`,
        },
        createdAtLabel: { ar: 'الآن', en: 'Just now' },
        read: false,
        targetPath: `/opportunities/${newOpp.id}`,
      };

      setState((prev) => ({
        ...prev,
        customOpportunities: [newOpp, ...prev.customOpportunities],
        notifications: [newNotif, ...prev.notifications],
      }));
    },
    [clubs]
  );

  const updateOpportunity = useCallback(
    (opportunityId: string, patch: Partial<Opportunity>) => {
      setState((prev) => {
        const isCustom = prev.customOpportunities.some((o) => o.id === opportunityId);
        const logEntry: AdminActivityLog | null =
          state.activeRole === 'admin'
            ? {
                id: `log-${Date.now()}`,
                actorName: activePersona.name,
                actionTitle: {
                  ar: 'تحديث حالة اختبار بواسطة الإدارة',
                  en: 'Admin Updated Trial Oversight Status',
                },
                targetLabel: {
                  ar: patch.title?.ar ?? opportunityId,
                  en: patch.title?.en ?? opportunityId,
                },
                createdAtISO: new Date().toISOString().slice(0, 10),
                tone: patch.status === 'closed' ? 'amber' : 'navy',
              }
            : null;

        return {
          ...prev,
          customOpportunities: isCustom
            ? prev.customOpportunities.map((o) =>
                o.id === opportunityId ? { ...o, ...patch } : o
              )
            : prev.customOpportunities,
          opportunityOverrides: {
            ...prev.opportunityOverrides,
            [opportunityId]: {
              ...(prev.opportunityOverrides[opportunityId] ?? {}),
              ...patch,
            },
          },
          adminLogs: logEntry ? [logEntry, ...prev.adminLogs] : prev.adminLogs,
        };
      });
    },
    [state.activeRole, activePersona.name]
  );

  const updateApplicationStatus = useCallback(
    (applicationId: string, status: ApplicationStatus, clubFeedback?: string) => {
      setState((prev) => {
        const app = prev.applications.find((a) => a.id === applicationId);
        const opp = [...prev.customOpportunities, ...SEED_OPPORTUNITIES].find(
          (o) => o.id === app?.opportunityId
        );

        const statusLabels: Record<ApplicationStatus, BilingualText> = {
          pending: { ar: 'قيد المراجعة', en: 'Pending Review' },
          shortlisted: { ar: 'مُدرج في القائمة المختصرة', en: 'Shortlisted' },
          invited: { ar: 'مدعو للاختبار الميداني', en: 'Invited to Field Trial' },
          info_requested: { ar: 'مطلوب استكمال بيانات', en: 'More Information Requested' },
          accepted: { ar: 'مقبول في الاختبار', en: 'Accepted' },
          rejected: { ar: 'مرفوض', en: 'Not Selected' },
        };

        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          category: 'trial',
          title: {
            ar: `تحديث حالة طلبك: ${statusLabels[status].ar}`,
            en: `Application Update: ${statusLabels[status].en}`,
          },
          message: {
            ar: `بخصوص "${opp?.title.ar ?? ''}" — ${clubFeedback || statusLabels[status].ar}`,
            en: `Regarding "${opp?.title.en ?? ''}" — ${clubFeedback || statusLabels[status].en}`,
          },
          createdAtLabel: { ar: 'الآن', en: 'Just now' },
          read: false,
          targetPath: '/dashboard/athlete/applications',
        };

        return {
          ...prev,
          applications: prev.applications.map((item) =>
            item.id === applicationId
              ? { ...item, status, clubFeedback: clubFeedback ?? item.clubFeedback }
              : item
          ),
          notifications: [newNotif, ...prev.notifications],
        };
      });
    },
    []
  );

  const reviewVerificationRequest = useCallback(
    (requestId: string, decision: 'approved' | 'rejected', reviewerNote?: string) => {
      setState((prev) => {
        const req = prev.verificationRequests.find((r) => r.id === requestId);
        if (!req) return prev;

        let nextClubOverrides = { ...prev.clubOverrides };
        if (req.entityType === 'club') {
          nextClubOverrides = {
            ...nextClubOverrides,
            [req.entityId]: {
              ...(nextClubOverrides[req.entityId] ?? {}),
              verified: decision === 'approved',
            },
          };
        } else if (req.entityType === 'coach') {
          const baseClub = SEED_CLUBS.find((c) => c.id === req.entityId);
          const currentCoaches = nextClubOverrides[req.entityId]?.coaches ?? baseClub?.coaches ?? [];
          nextClubOverrides = {
            ...nextClubOverrides,
            [req.entityId]: {
              ...(nextClubOverrides[req.entityId] ?? {}),
              coaches: currentCoaches.map((c) =>
                c.name.en === req.entityName.en || c.name.ar === req.entityName.ar
                  ? { ...c, verified: decision === 'approved' }
                  : c
              ),
            },
          };
        }

        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          category: 'verification',
          title:
            decision === 'approved'
              ? { ar: 'تم اعتماد طلب التوثيق', en: 'Verification Request Approved' }
              : { ar: 'تم رفض طلب التوثيق', en: 'Verification Request Declined' },
          message: {
            ar: `${req.entityName.ar} — ${reviewerNote || (decision === 'approved' ? 'تم منح شارة التوثيق الرسمية.' : 'يرجى استكمال المستندات.')}`,
            en: `${req.entityName.en} — ${reviewerNote || (decision === 'approved' ? 'Official verification badge granted.' : 'Please review required documents.')}`,
          },
          createdAtLabel: { ar: 'الآن', en: 'Just now' },
          read: false,
          targetPath: req.entityType === 'club' ? `/clubs/${req.entityId}` : '/dashboard/coach',
        };

        const newLog: AdminActivityLog = {
          id: `log-${Date.now()}`,
          actorName: activePersona.name,
          actionTitle:
            decision === 'approved'
              ? { ar: 'اعتماد توثيق جهة / مدرب', en: 'Approved Club / Coach Verification' }
              : { ar: 'رفض طلب توثيق', en: 'Declined Verification Request' },
          targetLabel: req.entityName,
          createdAtISO: new Date().toISOString().slice(0, 10),
          tone: decision === 'approved' ? 'emerald' : 'danger',
        };

        return {
          ...prev,
          verificationRequests: prev.verificationRequests.map((r) =>
            r.id === requestId ? { ...r, status: decision, reviewerNote } : r
          ),
          clubOverrides: nextClubOverrides,
          notifications: [newNotif, ...prev.notifications],
          adminLogs: [newLog, ...prev.adminLogs],
        };
      });
    },
    [activePersona.name]
  );

  const resolveSafetyReport = useCallback(
    (reportId: string, status: 'resolved' | 'dismissed', actionTaken: BilingualText) => {
      setState((prev) => {
        const rep = prev.safetyReports.find((r) => r.id === reportId);
        if (!rep) return prev;

        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          category: 'safety',
          title: {
            ar: 'تمت معالجة بلاغ حماية وأمان',
            en: 'Safety & Moderation Report Processed',
          },
          message: {
            ar: `${rep.targetLabel.ar} — ${actionTaken.ar}`,
            en: `${rep.targetLabel.en} — ${actionTaken.en}`,
          },
          createdAtLabel: { ar: 'الآن', en: 'Just now' },
          read: false,
          targetPath: '/dashboard/admin/moderation',
        };

        const newLog: AdminActivityLog = {
          id: `log-${Date.now()}`,
          actorName: activePersona.name,
          actionTitle: actionTaken,
          targetLabel: rep.targetLabel,
          createdAtISO: new Date().toISOString().slice(0, 10),
          tone: status === 'resolved' ? 'emerald' : 'amber',
        };

        return {
          ...prev,
          safetyReports: prev.safetyReports.map((r) =>
            r.id === reportId
              ? {
                  ...r,
                  status,
                  actionTaken,
                  guardianConsentStatus:
                    status === 'resolved' ? 'verified' : r.guardianConsentStatus,
                }
              : r
          ),
          notifications: [newNotif, ...prev.notifications],
          adminLogs: [newLog, ...prev.adminLogs],
        };
      });
    },
    [activePersona.name]
  );

  const setManagedUserStatus = useCallback(
    (userId: string, targetLabel: BilingualText, status: ManagedUserStatus) => {
      setState((prev) => {
        const newLog: AdminActivityLog = {
          id: `log-${Date.now()}`,
          actorName: activePersona.name,
          actionTitle: {
            ar:
              status === 'active'
                ? 'تفعيل حالة حساب مستخدم'
                : status === 'review'
                ? 'وضع الحساب قيد المراجعة'
                : 'تعليق مؤقت تجريبي للحساب',
            en:
              status === 'active'
                ? 'Restored User Account Active'
                : status === 'review'
                ? 'Flagged Account for Review'
                : 'Simulated Account Suspension',
          },
          targetLabel,
          createdAtISO: new Date().toISOString().slice(0, 10),
          tone: status === 'active' ? 'emerald' : status === 'review' ? 'amber' : 'danger',
        };
        return {
          ...prev,
          userStatusOverrides: {
            ...prev.userStatusOverrides,
            [userId]: status,
          },
          adminLogs: [newLog, ...prev.adminLogs],
        };
      });
    },
    [activePersona.name]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(DEFAULT_PERSISTED_STATE);
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(DEFAULT_PERSISTED_STATE));
    } catch {
      // Ignore storage error
    }
  }, []);

  const saveFilterPreset = useCallback((label: string, queryString: string) => {
    const newPreset: SavedFilterPreset = {
      id: `preset-${Date.now()}`,
      label,
      queryString,
      createdAtISO: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      savedFilterPresets: [newPreset, ...prev.savedFilterPresets].slice(0, 5),
    }));
  }, []);

  const removeFilterPreset = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      savedFilterPresets: prev.savedFilterPresets.filter((p) => p.id !== id),
    }));
  }, []);

  const setRegisteredAccount = useCallback((account: RegisteredDemoAccount | null) => {
    setState((prev) => ({
      ...prev,
      registeredAccount: account,
    }));
  }, []);

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const value = useMemo<AppStateContextValue>(
    () => ({
      activeRole: state.activeRole,
      activeUserId: activePersona.userId,
      setActiveRole,
      athletes,
      clubs,
      opportunities,
      evaluations: state.evaluations,
      applications: state.applications,
      outreachRequests: state.outreachRequests,
      favoriteIds: state.favoriteIds,
      toggleFavorite,
      applyToOpportunity,
      sendOutreachRequest,
      respondToOutreachRequest,
      updateAthleteProfile,
      addAthleteHighlight,
      setAthleteVerificationTier,
      submitEvaluation,
      scoutNotes: state.scoutNotes,
      saveScoutNote,
      accountSettings: state.accountSettings,
      updateAccountSettings,
      updateClubProfile,
      createOpportunity,
      updateOpportunity,
      updateApplicationStatus,
      verificationRequests: state.verificationRequests,
      reviewVerificationRequest,
      safetyReports: state.safetyReports,
      resolveSafetyReport,
      userStatusOverrides: state.userStatusOverrides,
      setManagedUserStatus,
      adminLogs: state.adminLogs,
      notifications: state.notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      toasts,
      pushToast,
      dismissToast,
      savedFilterPresets: state.savedFilterPresets,
      saveFilterPreset,
      removeFilterPreset,
      registeredAccount: state.registeredAccount,
      setRegisteredAccount,
      resetDemoData,
    }),
    [
      state,
      activePersona.userId,
      athletes,
      clubs,
      opportunities,
      setActiveRole,
      toggleFavorite,
      applyToOpportunity,
      sendOutreachRequest,
      respondToOutreachRequest,
      updateAthleteProfile,
      addAthleteHighlight,
      setAthleteVerificationTier,
      submitEvaluation,
      saveScoutNote,
      updateAccountSettings,
      updateClubProfile,
      createOpportunity,
      updateOpportunity,
      updateApplicationStatus,
      reviewVerificationRequest,
      resolveSafetyReport,
      setManagedUserStatus,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      toasts,
      pushToast,
      dismissToast,
      saveFilterPreset,
      removeFilterPreset,
      setRegisteredAccount,
      resetDemoData,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return ctx;
}
