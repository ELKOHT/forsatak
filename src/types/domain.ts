export type Language = 'ar' | 'en';
export type Direction = 'rtl' | 'ltr';

export interface BilingualText {
  ar: string;
  en: string;
}

export type UserRole = 'visitor' | 'athlete' | 'scout' | 'coach' | 'club' | 'admin';

export type MinyaLocationType = 'city' | 'new_city' | 'markaz';

export type MinyaLocationId =
  | 'minya-city'
  | 'new-minya'
  | 'minya-center'
  | 'samalut'
  | 'matay'
  | 'bani-mazar'
  | 'maghagha'
  | 'el-edwa'
  | 'abu-qurqas'
  | 'mallawi'
  | 'deir-mawas';

export interface MinyaLocation {
  id: MinyaLocationId;
  type: MinyaLocationType;
  name: BilingualText;
}

export type SportId =
  | 'football'
  | 'athletics'
  | 'basketball'
  | 'volleyball'
  | 'handball'
  | 'swimming'
  | 'taekwondo';

export interface SportDefinition {
  id: SportId;
  name: BilingualText;
  positions: {
    id: string;
    name: BilingualText;
  }[];
}

export type AgeCategory = 'U13' | 'U15' | 'U17' | 'U19' | 'U21';

export type VerificationTier = 'unverified' | 'coach_verified' | 'field_verified';

export interface SkillMetrics {
  speed: number;
  stamina: number;
  technique: number;
  tactics: number;
  teamwork: number;
  discipline: number;
}

export interface PhysicalBenchmarks {
  heightCm: number;
  weightKg: number;
  sprint30mSec?: number;
  verticalJumpCm?: number;
  enduranceScore?: number;
}

export interface HighlightClip {
  id: string;
  title: BilingualText;
  duration: string;
  dateISO: string;
  category: BilingualText;
  description: BilingualText;
}

export interface Athlete {
  id: string;
  fullName: BilingualText;
  birthYear: number;
  age: number;
  ageCategory: AgeCategory;
  gender: 'male' | 'female';
  locationId: MinyaLocationId;
  sportId: SportId;
  position: BilingualText;
  dominantSide: 'right' | 'left' | 'both';
  clubOrCenter: BilingualText;
  clubId?: string;
  bio: BilingualText;
  verificationTier: VerificationTier;
  overallRating: number;
  skills: SkillMetrics;
  benchmarks: PhysicalBenchmarks;
  highlightsCount: number;
  highlights: HighlightClip[];
  profileViews: number;
  /** Sensitive fields strictly protected for minors (<18) */
  privateContactPhone: string;
  guardianName?: BilingualText;
  guardianPhone?: string;
  schoolName?: BilingualText;
  streetAddress?: BilingualText;
}

export interface VisibleAthleteView {
  id: string;
  displayName: string;
  isMinor: boolean;
  ageLabel: string;
  birthYearVisible: number | null;
  locationId: MinyaLocationId;
  sportId: SportId;
  position: BilingualText;
  dominantSide: 'right' | 'left' | 'both';
  clubOrCenter: BilingualText;
  clubId?: string;
  bio: BilingualText;
  verificationTier: VerificationTier;
  overallRating: number;
  skills: SkillMetrics;
  benchmarks: PhysicalBenchmarks;
  highlightsCount: number;
  highlights: HighlightClip[];
  profileViews: number;
  contactVisibility: 'hidden_minor' | 'mediated_only' | 'visible';
  contactValue: string | null;
  guardianLabel: string | null;
  schoolVisible: boolean;
  addressVisibility: 'markaz_only' | 'full';
}

export interface Club {
  id: string;
  name: BilingualText;
  type: 'club' | 'academy' | 'youth_center';
  locationId: MinyaLocationId;
  verified: boolean;
  foundedYear: number;
  sports: SportId[];
  description: BilingualText;
  facilities: BilingualText[];
  coachesCount: number;
  coaches: {
    name: BilingualText;
    role: BilingualText;
    verified: boolean;
  }[];
  address: BilingualText;
}

export type OpportunityStatus = 'open' | 'closing_soon' | 'closed';

export interface Opportunity {
  id: string;
  clubId: string;
  title: BilingualText;
  clubName: BilingualText;
  sportId: SportId;
  locationId: MinyaLocationId;
  venue: BilingualText;
  ageCategories: AgeCategory[];
  targetPositions: BilingualText;
  dateISO: string;
  timeLabel: BilingualText;
  capacity: number;
  applicantsCount: number;
  requiredVerification: VerificationTier;
  status: OpportunityStatus;
  description: BilingualText;
  requirements: BilingualText[];
}

export type PerformanceLevel = 'developing' | 'competitive' | 'elite';

export interface EvaluationCategories {
  technical: number;
  physical: number;
  tactical: number;
  mental: number;
  sportSpecific: number;
}

export interface Evaluation {
  id: string;
  athleteId: string;
  evaluatorName: BilingualText;
  evaluatorRole: 'coach' | 'scout';
  evaluatorOrg: BilingualText;
  dateISO: string;
  overallScore: number;
  skills: SkillMetrics;
  summary: BilingualText;
  verifiedBadgeIssued: boolean;
  categories?: EvaluationCategories;
  performanceLevel?: PerformanceLevel;
  strengths?: BilingualText[];
  improvementAreas?: BilingualText[];
  recommendations?: BilingualText[];
}

export type ApplicationStatus =
  | 'pending'
  | 'shortlisted'
  | 'invited'
  | 'info_requested'
  | 'accepted'
  | 'rejected';

export interface TrialApplication {
  id: string;
  opportunityId: string;
  athleteId: string;
  athleteName: BilingualText;
  position: string;
  guardianConsentConfirmed: boolean;
  note: string;
  clubFeedback?: string;
  status: ApplicationStatus;
  submittedAtISO: string;
}

export interface OutreachRequest {
  id: string;
  athleteId: string;
  senderRole: UserRole;
  senderName: string;
  requestType: 'trial_invite' | 'guardian_contact';
  message: string;
  mediatedViaGuardian: boolean;
  createdAtISO: string;
  status: 'awaiting_guardian' | 'delivered' | 'accepted' | 'declined';
}

export interface ScoutNoteEntry {
  note: string;
  updatedAtISO: string;
}

export interface AthleteAccountSettings {
  evaluationAlerts: boolean;
  trialAlerts: boolean;
  publicPassportEnabled: boolean;
  guardianApprovalRequired: boolean;
}

export type NotificationCategory = 'evaluation' | 'trial' | 'verification' | 'safety';

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: BilingualText;
  message: BilingualText;
  createdAtLabel: BilingualText;
  read: boolean;
  targetPath?: string;
}

export interface ToastMessage {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}

export interface PrototypePersonaInfo {
  role: UserRole;
  userId: string;
  name: BilingualText;
  subtitle: BilingualText;
}

export interface AthleteAchievement {
  id: string;
  title: BilingualText;
  competition: BilingualText;
  year: number;
  tier: 'gold' | 'silver' | 'badge';
}

export interface PerformanceMilestone {
  period: BilingualText;
  overall: number;
  physical: number;
  technical: number;
  note: BilingualText;
}

export interface SavedFilterPreset {
  id: string;
  label: string;
  queryString: string;
  createdAtISO: string;
}

export interface RegisteredDemoAccount {
  role: Exclude<UserRole, 'visitor'>;
  fullName: string;
  emailOrPhone: string;
  locationId: MinyaLocationId;
  sportId: SportId;
  birthYear?: number;
  createdAtISO: string;
}

export interface VerificationRequest {
  id: string;
  entityType: 'club' | 'coach';
  entityId: string;
  entityName: BilingualText;
  orgName: BilingualText;
  locationId: MinyaLocationId;
  submittedAtISO: string;
  documentsSummary: BilingualText;
  status: 'pending' | 'approved' | 'rejected';
  reviewerNote?: string;
}

export interface SafetyModerationReport {
  id: string;
  category: 'minor_privacy' | 'content_profile' | 'content_video';
  targetType: 'athlete' | 'clip';
  targetId: string;
  targetLabel: BilingualText;
  reporterRole: BilingualText;
  reason: BilingualText;
  guardianConsentStatus: 'verified' | 'pending' | 'flagged';
  createdAtISO: string;
  status: 'open' | 'resolved' | 'dismissed';
  actionTaken?: BilingualText;
}

export type ManagedUserStatus = 'active' | 'review' | 'suspended';

export interface AdminActivityLog {
  id: string;
  actorName: BilingualText;
  actionTitle: BilingualText;
  targetLabel: BilingualText;
  createdAtISO: string;
  tone: 'emerald' | 'amber' | 'navy' | 'danger';
}
