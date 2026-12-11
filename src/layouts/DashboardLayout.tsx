import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  CheckCircle2,
  Compass,
  FileSpreadsheet,
  Heart,
  Home,
  LayoutDashboard,
  Menu,
  Send,
  ShieldAlert,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { NotificationDrawer } from '../components/domain/NotificationDrawer';
import { PrototypeRoleSwitcherBar } from '../components/domain/PrototypeRoleSwitcherBar';
import { ScoutyAssistant } from '../components/domain/ScoutyAssistant';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { PageTransition } from '../components/ui/Motion';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../context/I18nContext';
import { PROTOTYPE_PERSONAS } from '../data/taxonomy';
import type { UserRole } from '../types/domain';

interface DashboardNavItem {
  id: string;
  labelKey: keyof ReturnType<typeof useI18n>['t']['dashboardShell'];
  icon: React.ReactNode;
}

const ROLE_NAV_ITEMS: Record<Exclude<UserRole, 'visitor'>, DashboardNavItem[]> = {
  athlete: [
    { id: 'overview', labelKey: 'overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'profile', labelKey: 'profile', icon: <UserCircle className="h-4 w-4" /> },
    { id: 'evaluations', labelKey: 'evaluations', icon: <Award className="h-4 w-4" /> },
    { id: 'applications', labelKey: 'applications', icon: <FileSpreadsheet className="h-4 w-4" /> },
  ],
  scout: [
    { id: 'overview', labelKey: 'overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'discover', labelKey: 'discover', icon: <Compass className="h-4 w-4" /> },
    { id: 'shortlists', labelKey: 'shortlists', icon: <Heart className="h-4 w-4" /> },
    { id: 'outreach', labelKey: 'outreach', icon: <Send className="h-4 w-4" /> },
  ],
  coach: [
    { id: 'overview', labelKey: 'overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'roster', labelKey: 'roster', icon: <Users className="h-4 w-4" /> },
    { id: 'evaluate', labelKey: 'evaluate', icon: <Award className="h-4 w-4" /> },
    { id: 'reports', labelKey: 'reports', icon: <BarChart3 className="h-4 w-4" /> },
  ],
  club: [
    { id: 'overview', labelKey: 'overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'profile', labelKey: 'clubProfile', icon: <Building2 className="h-4 w-4" /> },
    { id: 'trials', labelKey: 'trials', icon: <FileSpreadsheet className="h-4 w-4" /> },
    { id: 'applicants', labelKey: 'applicants', icon: <Users className="h-4 w-4" /> },
    { id: 'watchlist', labelKey: 'watchlist', icon: <Heart className="h-4 w-4" /> },
  ],
  admin: [
    { id: 'overview', labelKey: 'overview', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'verification', labelKey: 'verification', icon: <CheckCircle2 className="h-4 w-4" /> },
    { id: 'moderation', labelKey: 'moderation', icon: <ShieldAlert className="h-4 w-4" /> },
    { id: 'users', labelKey: 'users', icon: <Users className="h-4 w-4" /> },
    { id: 'opportunities', labelKey: 'opportunities', icon: <FileSpreadsheet className="h-4 w-4" /> },
  ],
};

export const DashboardLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { t, pick, isRTL } = useI18n();
  const { activeRole, setActiveRole } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();
  const { role: routeRole, '*': splat } = useParams<{ role: string; '*': string }>();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const validRoles: Exclude<UserRole, 'visitor'>[] = ['athlete', 'scout', 'coach', 'club', 'admin'];
  const resolvedRole: Exclude<UserRole, 'visitor'> = validRoles.includes(
    routeRole as Exclude<UserRole, 'visitor'>
  )
    ? (routeRole as Exclude<UserRole, 'visitor'>)
    : activeRole === 'visitor'
    ? 'athlete'
    : activeRole;

  const navItems = ROLE_NAV_ITEMS[resolvedRole];
  const persona = PROTOTYPE_PERSONAS.find((p) => p.role === resolvedRole)!;
  const activeNavId = (splat ?? '').split('/')[0] || 'overview';

  const handleNavSelect = (item: DashboardNavItem) => {
    setSidebarOpen(false);
    if (activeRole !== resolvedRole) {
      setActiveRole(resolvedRole);
    }
    const target =
      item.id === 'overview'
        ? `/dashboard/${resolvedRole}`
        : `/dashboard/${resolvedRole}/${item.id}`;
    navigate(target);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] pb-20 lg:pb-0">
      <PrototypeRoleSwitcherBar onOpenNotifications={() => setNotifOpen(true)} />

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6">
        {/* Desktop Sidebar (inline-start) */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs self-start sticky top-6">
          <div className="space-y-5">
            <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2942] to-[#047857] text-white shadow-xs">
                <Award className="h-5 w-5" />
              </div>
              <div className="min-w-0 text-start">
                <p className="font-heading text-sm font-bold text-[#0F172A] truncate">
                  {pick(persona.name)}
                </p>
                <Badge tone="emerald" className="mt-0.5 text-[10px]">
                  {t.roles[resolvedRole]}
                </Badge>
              </div>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = activeNavId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavSelect(item)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#047857] text-white shadow-xs'
                        : 'text-[#475569] hover:bg-[#EEF3F0] hover:text-[#0F172A]'
                    }`}
                  >
                    {item.icon}
                    <span>{t.dashboardShell[item.labelKey]}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-8 border-t border-[#E2E8F0] pt-4">
            <Link to="/">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                leadingIcon={isRTL ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
              >
                {t.dashboardShell.backToShowcase}
              </Button>
            </Link>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-50 flex bg-[#0F172A]/45 backdrop-blur-[2px] lg:hidden animate-fade-in"
            onClick={() => setSidebarOpen(false)}
          >
            <div
              className={`h-full w-72 bg-white p-5 shadow-2xl flex flex-col justify-between ${
                isRTL ? 'animate-drawer-rtl' : 'animate-drawer-ltr'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                  <span className="font-heading font-bold text-[#0F172A]">
                    {t.roles[resolvedRole]}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="rounded-lg p-1 text-[#475569] cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavSelect(item)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                        activeNavId === item.id
                          ? 'bg-[#047857] text-white'
                          : 'text-[#475569] hover:bg-[#EEF3F0]'
                      }`}
                    >
                      {item.icon}
                      <span>{t.dashboardShell[item.labelKey]}</span>
                    </button>
                  ))}
                </nav>
              </div>
              <Link to="/" onClick={() => setSidebarOpen(false)}>
                <Button variant="outline" className="w-full">
                  {t.dashboardShell.backToShowcase}
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Main Workspace Area */}
        <div className="flex-1 min-w-0 space-y-5">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-[#E2E8F0] p-2 text-[#0F172A] lg:hidden cursor-pointer shrink-0"
                aria-label="Open Dashboard Menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="text-start min-w-0">
                <p className="text-xs text-[#475569] truncate">
                  {t.brand.name} / {t.roles[resolvedRole]}
                </p>
                <h1 className="font-heading text-base sm:text-lg font-bold text-[#0F172A] truncate">
                  {pick(persona.name)}
                </h1>
              </div>
            </div>
            <Link to="/" className="shrink-0">
              <Button size="sm" variant="ghost" leadingIcon={<Home className="h-4 w-4" />}>
                {t.prototypeBar.viewPublic}
              </Button>
            </Link>
          </div>

          <PageTransition routeKey={location.pathname}>{children}</PageTransition>
        </div>
      </div>

      {/* Mobile Sticky Bottom Navigation (adapts smoothly to 4 or 5 items) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md py-1.5 px-1 lg:hidden">
        {navItems.slice(0, 5).map((item) => {
          const active = activeNavId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavSelect(item)}
              className={`flex flex-1 min-w-0 flex-col items-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-medium transition-colors cursor-pointer ${
                active ? 'text-[#047857]' : 'text-[#475569]'
              }`}
            >
              {item.icon}
              <span className="truncate w-full text-center">{t.dashboardShell[item.labelKey]}</span>
            </button>
          );
        })}
      </nav>

      <ScoutyAssistant />
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
};
