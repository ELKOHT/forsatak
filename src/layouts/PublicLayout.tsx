import React, { useState } from 'react';
import { Award, Menu, ShieldCheck, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../context/I18nContext';
import { NotificationDrawer } from '../components/domain/NotificationDrawer';
import { PrototypeRoleSwitcherBar } from '../components/domain/PrototypeRoleSwitcherBar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useI18n();
  const { activeRole, pushToast } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: '/', label: t.nav.home, ready: true },
    { to: '/talents', label: t.nav.talents, ready: false },
    { to: '/opportunities', label: t.nav.opportunities, ready: false },
    { to: '/clubs', label: t.nav.clubs, ready: false },
    { to: '/safety', label: t.nav.safety, ready: false },
  ];

  const handlePlannedClick = (e: React.MouseEvent, label: string, ready: boolean) => {
    if (!ready) {
      e.preventDefault();
      pushToast({
        tone: 'info',
        title: label,
        description: t.nav.phase1Notice,
      });
      setMobileOpen(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8]">
      {/* Persistent Prototype Bar */}
      <PrototypeRoleSwitcherBar onOpenNotifications={() => setNotifOpen(true)} />

      {/* Public Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#047857] text-white shadow-xs">
              <Award className="h-5 w-5" />
            </div>
            <div className="text-start">
              <div className="flex items-center gap-2">
                <span className="font-heading text-lg font-extrabold text-[#0F172A]">
                  {t.brand.name}
                </span>
                <span className="text-xs font-semibold text-[#047857]">{t.brand.enName}</span>
              </div>
              <p className="text-[11px] font-medium text-[#475569]">{t.brand.regionTag}</p>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={(e) => handlePlannedClick(e, item.label, item.ready)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#047857]/10 text-[#047857]'
                      : 'text-[#475569] hover:bg-[#EEF3F0] hover:text-[#0F172A]'
                  }`}
                >
                  <span>{item.label}</span>
                  {!item.ready && (
                    <span className="rounded-md bg-[#EEF3F0] px-1.5 py-0.5 text-[10px] text-[#64748B]">
                      P2
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right CTA + Mobile Menu Button */}
          <div className="flex items-center gap-2">
            <Badge tone="emerald" icon={<ShieldCheck className="h-3.5 w-3.5" />} className="hidden sm:inline-flex">
              {t.roles[activeRole]}
            </Badge>
            <Link to={activeRole === 'visitor' ? '/dashboard/athlete' : `/dashboard/${activeRole}`}>
              <Button size="sm" variant="secondary" className="hidden sm:inline-flex">
                {t.nav.dashboardPreview}
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#0F172A] lg:hidden cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#E2E8F0] bg-white px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={(e) => handlePlannedClick(e, item.label, item.ready)}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#EEF3F0]"
                >
                  <span>{item.label}</span>
                  {!item.ready && (
                    <span className="text-[11px] text-[#64748B]">{t.nav.phase1Notice}</span>
                  )}
                </Link>
              ))}
              <Link
                to={activeRole === 'visitor' ? '/dashboard/athlete' : `/dashboard/${activeRole}`}
                onClick={() => setMobileOpen(false)}
                className="mt-2"
              >
                <Button variant="secondary" className="w-full">
                  {t.nav.dashboardPreview}
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-[#E2E8F0] bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-[#475569] sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-heading font-bold text-[#0F172A]">
              {t.brand.name} ({t.brand.enName})
            </span>
            <span>•</span>
            <span>{t.brand.tagline}</span>
          </div>
          <p>{t.showcase.footerNote}</p>
        </div>
      </footer>

      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
};
