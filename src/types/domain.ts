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
  bio: BilingualText;
  verificationTier: VerificationTier;
  overallRating: number;
  skills: SkillMetrics;
  benchmarks: PhysicalBenchmarks;
  highlightsCount: number;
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
  bio: BilingualText;
  verificationTier: VerificationTier;
  overallRating: number;
  skills: SkillMetrics;
  benchmarks: PhysicalBenchmarks;
  highlightsCount: number;
  profileViews: number;
  contactVisibility: 'hidden_minor' | 'mediated_only' | 'visible';
  contactValue: string | null;
  guardianLabel: string | null;
  schoolVisible: boolean;
  addressVisibility: 'markaz_only' | 'full';
}

export type OpportunityStatus = 'open' | 'closing_soon' | 'closed';

export interface Opportunity {
  id: string;
  title: BilingualText;
  clubName: BilingualText;
  sportId: SportId;
  locationId: MinyaLocationId;
  venue: BilingualText;
  ageCategories: AgeCategory[];
  dateISO: string;
  capacity: number;
  applicantsCount: number;
  requiredVerification: VerificationTier;
  status: OpportunityStatus;
  description: BilingualText;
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
