import React, { lazy, Suspense } from 'react';
import { useParams } from 'react-router-dom';
import { RouteLoadingFallback } from '../../components/ui/Motion';
import type { AdminSection } from './AdminDashboard';
import type { AthleteSection } from './AthleteDashboard';
import type { ClubSection } from './ClubDashboard';
import type { CoachSection } from './CoachDashboard';
import type { ScoutSection } from './ScoutDashboard';

const AthleteDashboard = lazy(() =>
  import('./AthleteDashboard').then((m) => ({ default: m.AthleteDashboard }))
);
const ScoutDashboard = lazy(() =>
  import('./ScoutDashboard').then((m) => ({ default: m.ScoutDashboard }))
);
const CoachDashboard = lazy(() =>
  import('./CoachDashboard').then((m) => ({ default: m.CoachDashboard }))
);
const ClubDashboard = lazy(() =>
  import('./ClubDashboard').then((m) => ({ default: m.ClubDashboard }))
);
const AdminDashboard = lazy(() =>
  import('./AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const DashboardShellPreviewPage = lazy(() =>
  import('../DashboardShellPreviewPage').then((m) => ({ default: m.DashboardShellPreviewPage }))
);

const ATHLETE_SECTIONS: AthleteSection[] = ['overview', 'profile', 'evaluations', 'applications'];
const SCOUT_SECTIONS: ScoutSection[] = ['overview', 'discover', 'shortlists', 'outreach'];
const COACH_SECTIONS: CoachSection[] = ['overview', 'roster', 'evaluate', 'reports'];
const CLUB_SECTIONS: ClubSection[] = ['overview', 'profile', 'trials', 'applicants', 'watchlist'];
const ADMIN_SECTIONS: AdminSection[] = [
  'overview',
  'verification',
  'moderation',
  'users',
  'opportunities',
];

export const DashboardRouterPage: React.FC = () => {
  const { role, '*': splat } = useParams<{ role: string; '*': string }>();
  const rawSection = (splat ?? '').split('/')[0] || 'overview';

  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      {role === 'athlete' ? (
        <AthleteDashboard
          section={
            ATHLETE_SECTIONS.includes(rawSection as AthleteSection)
              ? (rawSection as AthleteSection)
              : 'overview'
          }
        />
      ) : role === 'scout' ? (
        <ScoutDashboard
          section={
            SCOUT_SECTIONS.includes(rawSection as ScoutSection)
              ? (rawSection as ScoutSection)
              : 'overview'
          }
        />
      ) : role === 'coach' ? (
        <CoachDashboard
          section={
            COACH_SECTIONS.includes(rawSection as CoachSection)
              ? (rawSection as CoachSection)
              : 'overview'
          }
        />
      ) : role === 'club' ? (
        <ClubDashboard
          section={
            CLUB_SECTIONS.includes(rawSection as ClubSection)
              ? (rawSection as ClubSection)
              : 'overview'
          }
        />
      ) : role === 'admin' ? (
        <AdminDashboard
          section={
            ADMIN_SECTIONS.includes(rawSection as AdminSection)
              ? (rawSection as AdminSection)
              : 'overview'
          }
        />
      ) : (
        <DashboardShellPreviewPage />
      )}
    </Suspense>
  );
};
