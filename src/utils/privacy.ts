import type { Athlete, Language, UserRole, VisibleAthleteView } from '../types/domain';

/**
 * Formats a full name into First Name + Initial (e.g., "عمر خ." / "Omar K.")
 * when protecting minor identities in public or unverified contexts.
 */
function maskMinorName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return parts[0] || '';
  return `${parts[0]} ${parts[1].charAt(0)}.`;
}

/**
 * Declarative Minor-Protection Privacy Engine.
 * Centralizes field-level masking rules for athletes under 18.
 */
export function getVisibleAthleteData(
  athlete: Athlete,
  viewerRole: UserRole,
  viewerUserId: string,
  lang: Language
): VisibleAthleteView {
  const isMinor = athlete.age < 18;
  const isSelf = viewerRole === 'athlete' && viewerUserId === athlete.id;
  const isAdmin = viewerRole === 'admin';
  const isAssignedCoach = viewerRole === 'coach';
  const isVerifiedRecruiter = viewerRole === 'scout' || viewerRole === 'club';

  const canSeeFullName = !isMinor || isSelf || isAdmin || isAssignedCoach || isVerifiedRecruiter;
  const displayName = canSeeFullName
    ? athlete.fullName[lang]
    : maskMinorName(athlete.fullName[lang]);

  const canSeeBirthYear = !isMinor || isSelf || isAdmin || isAssignedCoach || isVerifiedRecruiter;
  const ageLabel =
    !isMinor || isSelf || isAdmin || isAssignedCoach || isVerifiedRecruiter
      ? `${athlete.age} ${lang === 'ar' ? 'سنة' : 'yrs'} (${athlete.ageCategory})`
      : athlete.ageCategory;

  let contactVisibility: VisibleAthleteView['contactVisibility'] = 'hidden_minor';
  let contactValue: string | null = null;

  if (isSelf || isAdmin || isAssignedCoach) {
    contactVisibility = 'visible';
    contactValue =
      isMinor && athlete.guardianPhone
        ? `${athlete.guardianPhone} (${lang === 'ar' ? 'ولي الأمر' : 'Guardian'})`
        : athlete.privateContactPhone;
  } else if (isVerifiedRecruiter) {
    contactVisibility = isMinor ? 'mediated_only' : 'visible';
    contactValue = isMinor ? null : athlete.privateContactPhone;
  } else {
    contactVisibility = 'hidden_minor';
    contactValue = null;
  }

  return {
    id: athlete.id,
    displayName,
    isMinor,
    ageLabel,
    birthYearVisible: canSeeBirthYear ? athlete.birthYear : null,
    locationId: athlete.locationId,
    sportId: athlete.sportId,
    position: athlete.position,
    dominantSide: athlete.dominantSide,
    clubOrCenter: athlete.clubOrCenter,
    bio: athlete.bio,
    verificationTier: athlete.verificationTier,
    overallRating: athlete.overallRating,
    skills: athlete.skills,
    benchmarks: athlete.benchmarks,
    highlightsCount: athlete.highlightsCount,
    profileViews: athlete.profileViews,
    contactVisibility,
    contactValue,
    guardianLabel:
      isMinor && athlete.guardianName && (isSelf || isAdmin || isAssignedCoach)
        ? athlete.guardianName[lang]
        : null,
    schoolVisible: isSelf || isAdmin,
    addressVisibility: isSelf || isAdmin ? 'full' : 'markaz_only',
  };
}
