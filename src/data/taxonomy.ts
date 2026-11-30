import type {
  AgeCategory,
  MinyaLocation,
  MinyaLocationId,
  PrototypePersonaInfo,
  SportDefinition,
  SportId,
  VerificationTier,
} from '../types/domain';

/**
 * Minya Governorate Geographic Taxonomy
 * Clearly separates Cities (Minya City & New Minya) from the 9 Administrative Centers (المراكز الإدارية).
 */
export const MINYA_LOCATIONS: MinyaLocation[] = [
  {
    id: 'minya-city',
    type: 'city',
    name: { ar: 'مدينة المنيا', en: 'Minya City' },
  },
  {
    id: 'new-minya',
    type: 'new_city',
    name: { ar: 'المنيا الجديدة', en: 'New Minya' },
  },
  {
    id: 'minya-center',
    type: 'markaz',
    name: { ar: 'مركز المنيا', en: 'Minya Center (Markaz)' },
  },
  {
    id: 'samalut',
    type: 'markaz',
    name: { ar: 'مركز سمالوط', en: 'Samalut Center' },
  },
  {
    id: 'matay',
    type: 'markaz',
    name: { ar: 'مركز مطاي', en: 'Matay Center' },
  },
  {
    id: 'bani-mazar',
    type: 'markaz',
    name: { ar: 'مركز بني مزار', en: 'Bani Mazar Center' },
  },
  {
    id: 'maghagha',
    type: 'markaz',
    name: { ar: 'مركز مغاغة', en: 'Maghagha Center' },
  },
  {
    id: 'el-edwa',
    type: 'markaz',
    name: { ar: 'مركز العدوة', en: 'El Edwa Center' },
  },
  {
    id: 'abu-qurqas',
    type: 'markaz',
    name: { ar: 'مركز أبو قرقاص', en: 'Abu Qurqas Center' },
  },
  {
    id: 'mallawi',
    type: 'markaz',
    name: { ar: 'مركز ملوي', en: 'Mallawi Center' },
  },
  {
    id: 'deir-mawas',
    type: 'markaz',
    name: { ar: 'مركز ديرمواس', en: 'Deir Mawas Center' },
  },
];

export const MINYA_LOCATION_MAP: Record<MinyaLocationId, MinyaLocation> = MINYA_LOCATIONS.reduce(
  (acc, loc) => {
    acc[loc.id] = loc;
    return acc;
  },
  {} as Record<MinyaLocationId, MinyaLocation>
);

export const SPORTS_CATALOG: SportDefinition[] = [
  {
    id: 'football',
    name: { ar: 'كرة القدم', en: 'Football' },
    positions: [
      { id: 'gk', name: { ar: 'حارس مرمى', en: 'Goalkeeper' } },
      { id: 'cb', name: { ar: 'مدافع', en: 'Defender' } },
      { id: 'cm', name: { ar: 'خط وسط', en: 'Midfielder' } },
      { id: 'rw', name: { ar: 'جناح أيمن', en: 'Right Winger' } },
      { id: 'st', name: { ar: 'مهاجم صريح', en: 'Striker' } },
    ],
  },
  {
    id: 'athletics',
    name: { ar: 'ألعاب القوى', en: 'Athletics' },
    positions: [
      { id: 'sprint', name: { ar: 'عدو قصير (100م / 200م)', en: 'Sprints (100m / 200m)' } },
      { id: 'middle', name: { ar: 'جري مسافات متوسطة', en: 'Middle Distance' } },
      { id: 'jump', name: { ar: 'وثب طويل / عالي', en: 'Long / High Jump' } },
    ],
  },
  {
    id: 'basketball',
    name: { ar: 'كرة السلة', en: 'Basketball' },
    positions: [
      { id: 'pg', name: { ar: 'صانع ألعاب', en: 'Point Guard' } },
      { id: 'sf', name: { ar: 'جناح', en: 'Forward' } },
      { id: 'c', name: { ar: 'لاعب ارتكاز', en: 'Center' } },
    ],
  },
  {
    id: 'volleyball',
    name: { ar: 'الكرة الطائرة', en: 'Volleyball' },
    positions: [
      { id: 'setter', name: { ar: 'معد', en: 'Setter' } },
      { id: 'oh', name: { ar: 'ضارب خارجي', en: 'Outside Hitter' } },
      { id: 'libero', name: { ar: 'ليبرو', en: 'Libero' } },
    ],
  },
  {
    id: 'handball',
    name: { ar: 'كرة اليد', en: 'Handball' },
    positions: [
      { id: 'back', name: { ar: 'ظهير', en: 'Backcourt' } },
      { id: 'wing', name: { ar: 'جناح', en: 'Wing' } },
      { id: 'pivot', name: { ar: 'دائرة', en: 'Pivot' } },
    ],
  },
  {
    id: 'swimming',
    name: { ar: 'السباحة', en: 'Swimming' },
    positions: [
      { id: 'free', name: { ar: 'سباحة حرة', en: 'Freestyle' } },
      { id: 'butterfly', name: { ar: 'فراشة', en: 'Butterfly' } },
      { id: 'medley', name: { ar: 'متنوع', en: 'Individual Medley' } },
    ],
  },
  {
    id: 'taekwondo',
    name: { ar: 'التايكوندو والفنون القتالية', en: 'Taekwondo & Martial Arts' },
    positions: [
      { id: 'kyorugi', name: { ar: 'مباراة (كيروجي)', en: 'Sparring (Kyorugi)' } },
      { id: 'poomsae', name: { ar: 'بومسي', en: 'Poomsae' } },
    ],
  },
];

export const SPORTS_MAP: Record<SportId, SportDefinition> = SPORTS_CATALOG.reduce(
  (acc, sport) => {
    acc[sport.id] = sport;
    return acc;
  },
  {} as Record<SportId, SportDefinition>
);

export const AGE_CATEGORIES: AgeCategory[] = ['U13', 'U15', 'U17', 'U19', 'U21'];

export const VERIFICATION_TIERS: {
  id: VerificationTier;
  label: { ar: string; en: string };
  description: { ar: string; en: string };
}[] = [
  {
    id: 'field_verified',
    label: { ar: 'تقييم ميداني معتمد', en: 'Field Verified' },
    description: {
      ar: 'تم قياس الأداء ميدانياً في اختبارات فرصتك المعتمدة بالمنيا.',
      en: 'Physically tested at an official ForSaktak Minya assessment.',
    },
  },
  {
    id: 'coach_verified',
    label: { ar: 'موثق من مدرب', en: 'Coach Verified' },
    description: {
      ar: 'تمت مراجعة وتوثيق البيانات بواسطة مدرب معتمد.',
      en: 'Performance and identity endorsed by a certified coach.',
    },
  },
  {
    id: 'unverified',
    label: { ar: 'ملف ذاتي', en: 'Self-Reported' },
    description: {
      ar: 'بيانات مسجلة بواسطة اللاعب وبانتظار توثيق مدرب.',
      en: 'Submitted by the athlete, awaiting coach verification.',
    },
  },
];

export const PROTOTYPE_PERSONAS: PrototypePersonaInfo[] = [
  {
    role: 'visitor',
    userId: 'visitor-guest',
    name: { ar: 'زائر عام', en: 'Public Visitor' },
    subtitle: { ar: 'تصفح عام مع حماية كاملة لبيانات القاصرين', en: 'Public view with full minor privacy masking' },
  },
  {
    role: 'athlete',
    userId: 'ath-omar',
    name: { ar: 'عمر خالد', en: 'Omar Khaled' },
    subtitle: { ar: 'لاعب كرة قدم (16 سنة) • سمالوط', en: 'Football Player (16 yrs) • Samalut' },
  },
  {
    role: 'scout',
    userId: 'scout-tarek',
    name: { ar: 'كابتن طارق عبد الرحمن', en: 'Capt. Tarek Abdelrahman' },
    subtitle: { ar: 'كشاف مواهب موثق • الصعيد', en: 'Verified Talent Scout • Upper Egypt' },
  },
  {
    role: 'coach',
    userId: 'coach-mahmoud',
    name: { ar: 'كابتن محمود حسن', en: 'Coach Mahmoud Hassan' },
    subtitle: { ar: 'مدرب معتمد • مدينة المنيا', en: 'Certified Coach • Minya City' },
  },
  {
    role: 'club',
    userId: 'club-minya',
    name: { ar: 'أكاديمية وادي النيل / نادي المنيا', en: 'Nile Valley Academy / Minya Club' },
    subtitle: { ar: 'نادي / أكاديمية موثقة', en: 'Verified Club / Academy' },
  },
  {
    role: 'admin',
    userId: 'admin-salma',
    name: { ar: 'أ. سلمى نبيل', en: 'Salma Nabil' },
    subtitle: { ar: 'مدير المنصة وحماية القاصرين', en: 'Platform & Safety Admin' },
  },
];
