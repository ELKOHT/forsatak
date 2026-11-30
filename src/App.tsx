import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from './components/ui/ToastContainer';
import { AppStateProvider } from './context/AppStateContext';
import { I18nProvider } from './context/I18nContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardShellPreviewPage } from './pages/DashboardShellPreviewPage';
import { Phase1ShowcasePage } from './pages/Phase1ShowcasePage';

export function App() {
  return (
    <I18nProvider>
      <AppStateProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                <PublicLayout>
                  <Phase1ShowcasePage />
                </PublicLayout>
              }
            />
            <Route
              path="/dashboard/:role/*"
              element={
                <DashboardLayout>
                  <DashboardShellPreviewPage />
                </DashboardLayout>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </AppStateProvider>
    </I18nProvider>
  );
}

export default App;
