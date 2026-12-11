import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RouteLoadingFallback } from './components/ui/Motion';
import { ToastContainer } from './components/ui/ToastContainer';
import { AppStateProvider } from './context/AppStateContext';
import { I18nProvider } from './context/I18nContext';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/public/HomePage';

// Route-based code splitting for secondary public pages & workspaces
const TalentsPage = lazy(() =>
  import('./pages/public/TalentsPage').then((m) => ({ default: m.TalentsPage }))
);
const AthleteProfilePage = lazy(() =>
  import('./pages/public/AthleteProfilePage').then((m) => ({ default: m.AthleteProfilePage }))
);
const DigitalPassportPage = lazy(() =>
  import('./pages/public/DigitalPassportPage').then((m) => ({ default: m.DigitalPassportPage }))
);
const AboutHowItWorksPage = lazy(() =>
  import('./pages/public/AboutHowItWorksPage').then((m) => ({ default: m.AboutHowItWorksPage }))
);
const OpportunitiesPage = lazy(() =>
  import('./pages/public/OpportunitiesPage').then((m) => ({ default: m.OpportunitiesPage }))
);
const TrialDetailPage = lazy(() =>
  import('./pages/public/TrialDetailPage').then((m) => ({ default: m.TrialDetailPage }))
);
const ClubsPage = lazy(() =>
  import('./pages/public/ClubsPage').then((m) => ({ default: m.ClubsPage }))
);
const ClubDetailPage = lazy(() =>
  import('./pages/public/ClubDetailPage').then((m) => ({ default: m.ClubDetailPage }))
);
const SafetyPage = lazy(() =>
  import('./pages/public/SafetyPage').then((m) => ({ default: m.SafetyPage }))
);
const AuthPage = lazy(() =>
  import('./pages/public/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const Phase1ShowcasePage = lazy(() =>
  import('./pages/Phase1ShowcasePage').then((m) => ({ default: m.Phase1ShowcasePage }))
);
const DashboardLayout = lazy(() =>
  import('./layouts/DashboardLayout').then((m) => ({ default: m.DashboardLayout }))
);
const DashboardRouterPage = lazy(() =>
  import('./pages/dashboard/DashboardRouterPage').then((m) => ({ default: m.DashboardRouterPage }))
);

export function App() {
  return (
    <I18nProvider>
      <AppStateProvider>
        <HashRouter>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              {/* Public Website & Talent Discovery Routes */}
              <Route
                path="/"
                element={
                  <PublicLayout>
                    <HomePage />
                  </PublicLayout>
                }
              />
              <Route
                path="/talents"
                element={
                  <PublicLayout>
                    <TalentsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/talents/:id"
                element={
                  <PublicLayout>
                    <AthleteProfilePage />
                  </PublicLayout>
                }
              />
              <Route
                path="/talents/:id/passport"
                element={
                  <PublicLayout>
                    <DigitalPassportPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/passport"
                element={
                  <PublicLayout>
                    <DigitalPassportPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/about"
                element={
                  <PublicLayout>
                    <AboutHowItWorksPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/opportunities"
                element={
                  <PublicLayout>
                    <OpportunitiesPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/opportunities/:id"
                element={
                  <PublicLayout>
                    <TrialDetailPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/clubs"
                element={
                  <PublicLayout>
                    <ClubsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/clubs/:id"
                element={
                  <PublicLayout>
                    <ClubDetailPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/safety"
                element={
                  <PublicLayout>
                    <SafetyPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/auth"
                element={
                  <PublicLayout>
                    <AuthPage />
                  </PublicLayout>
                }
              />

              {/* Phase 1 Design System Reference */}
              <Route
                path="/design-system"
                element={
                  <PublicLayout>
                    <Phase1ShowcasePage />
                  </PublicLayout>
                }
              />

              {/* Role-Based Interactive Dashboards */}
              <Route
                path="/dashboard/:role/*"
                element={
                  <DashboardLayout>
                    <DashboardRouterPage />
                  </DashboardLayout>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          <ToastContainer />
        </HashRouter>
      </AppStateProvider>
    </I18nProvider>
  );
}

export default App;
