import type {
  AdminActivityLog,
  SafetyModerationReport,
  TrialApplication,
  VerificationRequest,
} from '../types/domain';

export const SEED_PHASE4_APPLICATIONS: TrialApplication[] = [
  {
    id: 'app-2',
    opportunityId: 'opp-minya-u19',
    athleteId: 'ath-youssef',
    athleteName: { ar: 'يوسف مصطفى حسانين', en: 'Youssef Mostafa Hassanein' },
    position: 'خط وسط / Midfielder',
    guardianConsentConfirmed: true,
    note: 'جاهز للمشاركة في القياسات البدنية والتكتيكية لنادي المنيا.',
    status: 'shortlisted',
    submittedAtISO: '2026-12-02',
  },
  {
    id: 'app-3',
    opportunityId: 'opp-minya-swim',
    athleteId: 'ath-mariam',
    athleteName: { ar: 'مريم عادل فوزي', en: 'Mariam Adel Fawzy' },
    position: 'سباحة حرة / Freestyle',
    guardianConsentConfirmed: true,
    note: 'أرغب في خوض تصفية الزمن الإلكتروني بمدينة المنيا.',
    status: 'pending',
    submittedAtISO: '2026-12-05',
  },
  {
    id: 'app-4',
    opportunityId: 'opp-minya-u19',
    athleteId: 'ath-ziad',
    athleteName: { ar: 'زياد أحمد محمود', en: 'Ziad Ahmed Mahmoud' },
    position: 'مهاجم صريح / Striker',
    guardianConsentConfirmed: true,
    note: 'أرغب في تجربة الأداء مع قطاع الناشئين بنادي المنيا.',
    status: 'pending',
    submittedAtISO: '2026-12-07',
  },
];

export const SEED_VERIFICATION_REQUESTS: VerificationRequest[] = [
  {
    id: 'vreq-1',
    entityType: 'club',
    entityId: 'club-bani-mazar',
    entityName: {
      ar: 'مركز شباب بني مزار المطور',
      en: 'Bani Mazar Upgraded Youth Center',
    },
    orgName: {
      ar: 'مديرية الشباب والرياضة — بني مزار',
      en: 'Directorate of Youth & Sports — Bani Mazar',
    },
    locationId: 'bani-mazar',
    submittedAtISO: '2026-12-04',
    documentsSummary: {
      ar: 'خطاب اعتماد إداري محاكاة + قائمة الملاعب والمدربين',
      en: 'Simulated administrative accreditation letter + venue & coach roster',
    },
    status: 'pending',
  },
  {
    id: 'vreq-2',
    entityType: 'coach',
    entityId: 'club-bani-mazar',
    entityName: {
      ar: 'كابتن حسام عبد الجواد',
      en: 'Coach Hossam Abdelgawad',
    },
    orgName: {
      ar: 'مركز شباب بني مزار المطور',
      en: 'Bani Mazar Upgraded Youth Center',
    },
    locationId: 'bani-mazar',
    submittedAtISO: '2026-12-06',
    documentsSummary: {
      ar: 'شهادة تدريب معتمدة (4 دان) + سجل إشراف ناشئين (محاكاة)',
      en: 'Certified coaching license (4th Dan) + youth supervision log (simulated)',
    },
    status: 'pending',
  },
  {
    id: 'vreq-3',
    entityType: 'club',
    entityId: 'club-minya',
    entityName: {
      ar: 'نادي المنيا الرياضي',
      en: 'Minya Sporting Club',
    },
    orgName: {
      ar: 'مجلس إدارة نادي المنيا',
      en: 'Minya Sporting Club Board',
    },
    locationId: 'minya-city',
    submittedAtISO: '2026-11-12',
    documentsSummary: {
      ar: 'ترخيص النادي الرسمي وقائمة قطاع الناشئين المعتمدة',
      en: 'Official club registration & certified youth academy roster',
    },
    status: 'approved',
    reviewerNote: 'Verified baseline Minya partner institution.',
  },
];

export const SEED_SAFETY_REPORTS: SafetyModerationReport[] = [
  {
    id: 'rep-1',
    category: 'minor_privacy',
    targetType: 'athlete',
    targetId: 'ath-omar',
    targetLabel: {
      ar: 'ملف قاصر (U17) — سمالوط',
      en: 'Minor Profile (U17) — Samalut',
    },
    reporterRole: { ar: 'فحص الخصوصية التلقائي', en: 'Automated Privacy Audit' },
    reason: {
      ar: 'التحقق الدوري من إخفاء رقم الهاتف والمدرسة والعنوان التفصيلي وتأكيد موافقة ولي الأمر.',
      en: 'Routine audit confirming phone, school, and street address remain masked with active guardian consent.',
    },
    guardianConsentStatus: 'verified',
    createdAtISO: '2026-12-08',
    status: 'open',
  },
  {
    id: 'rep-2',
    category: 'content_video',
    targetType: 'clip',
    targetId: 'ath-ziad',
    targetLabel: {
      ar: 'مقطع مهارات: ثلاثية في بطولة قطاع جنوب الصعيد',
      en: 'Skill Clip: Hat-trick in South Upper Egypt Cup',
    },
    reporterRole: { ar: 'مراجعة جودة المحتوى', en: 'Content Quality Review' },
    reason: {
      ar: 'طلب التأكد من خلو المقطع من أي لافتات تتضمن أرقام هواتف شخصية في الخلفية (بيانات محاكاة).',
      en: 'Verification check ensuring clip contains no personal phone numbers on banners (simulated check).',
    },
    guardianConsentStatus: 'verified',
    createdAtISO: '2026-12-07',
    status: 'open',
  },
  {
    id: 'rep-3',
    category: 'content_profile',
    targetType: 'athlete',
    targetId: 'ath-karim',
    targetLabel: {
      ar: 'ملف قاصر (U17) — بني مزار',
      en: 'Minor Profile (U17) — Bani Mazar',
    },
    reporterRole: { ar: 'بلاغ مراجعة ولي أمر (محاكاة)', en: 'Guardian Review Check (Simulated)' },
    reason: {
      ar: 'مراجعة تحديث موافقة ولي الأمر للمشاركة في اختبارات شهر ديسمبر.',
      en: 'Confirming guardian consent renewal for December club trial participation.',
    },
    guardianConsentStatus: 'pending',
    createdAtISO: '2026-12-05',
    status: 'open',
  },
];

export const SEED_ADMIN_LOGS: AdminActivityLog[] = [
  {
    id: 'log-1',
    actorName: { ar: 'أ. سلمى نبيل', en: 'Salma Nabil' },
    actionTitle: {
      ar: 'تفعيل قاعدة حجب بيانات القاصرين (<18)',
      en: 'Enforced <18 Minor Data Masking Policy',
    },
    targetLabel: { ar: 'كل ملفات الناشئين بالمنيا', en: 'All Minya Youth Profiles' },
    createdAtISO: '2026-12-08',
    tone: 'emerald',
  },
  {
    id: 'log-2',
    actorName: { ar: 'أ. سلمى نبيل', en: 'Salma Nabil' },
    actionTitle: {
      ar: 'اعتماد توثيق نادي المنيا الرياضي',
      en: 'Approved Minya Sporting Club Verification',
    },
    targetLabel: { ar: 'نادي المنيا الرياضي', en: 'Minya Sporting Club' },
    createdAtISO: '2026-11-12',
    tone: 'navy',
  },
];
