import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Building2,
  Calendar,
  ChevronDown,
  Compass,
  Globe,
  HelpCircle,
  IdCard,
  Info,
  LogIn,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { NotificationDrawer } from '../components/domain/NotificationDrawer';
import { PrototypeRoleSwitcherBar } from '../components/domain/PrototypeRoleSwitcherBar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { PageTransition } from '../components/ui/Motion';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../context/I18nContext';

type OpenMenu = 'discover' | 'platform' | null;

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, toggleLang, t } = useI18n();
  const { activeRole } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const navRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const routeKey = `${location.pathname}${location.search}`;
  const [menuRoute, setMenuRoute] = useState<string>('');
  const [mobileRoute, setMobileRoute] = useState<string>('');

  const isMenuOpen = (menu: Exclude<OpenMenu, null>) => openMenu === menu && menuRoute === routeKey;
  const isMobileMenuOpen = mobileOpen && mobileRoute === routeKey;

  const toggleMenu = (menu: Exclude<OpenMenu, null>) => {
    setMenuRoute(routeKey);
    setOpenMenu((prev) => (prev === menu && menuRoute === routeKey ? null : menu));
  };

  const closeMenus = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  // Scroll to top on navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [routeKey]);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!openMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [openMenu]);

  const discoverItems = [
    { to: '/talents', label: t.nav.talents, icon: <Compass className="h-4 w-4 text-[#047857]" /> },
    { to: '/passport', label: t.nav.passport, icon: <IdCard className="h-4 w-4 text-[#1D4ED8]" /> },
    { to: '/opportunities', label: t.nav.opportunities, icon: <Calendar className="h-4 w-4 text-[#D97706]" /> },
    { to: '/clubs', label: t.nav.clubs, icon: <Building2 className="h-4 w-4 text-[#0F2942]" /> },
  ];

  const platformItems = [
    { to: '/about', label: t.nav.about, icon: <HelpCircle className="h-4 w-4 text-[#1D4ED8]" /> },
    { to: '/safety', label: t.nav.safety, icon: <ShieldCheck className="h-4 w-4 text-[#047857]" /> },
    { to: '/design-system', label: t.prototypeBar.designSystem, icon: <Sparkles className="h-4 w-4 text-[#D97706]" /> },
  ];

  const isNavActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const isDiscoverActive = ['/talents', '/passport', '/opportunities', '/clubs'].some((p) =>
    location.pathname.startsWith(p)
  );
  const isPlatformActive = ['/about', '/safety', '/design-system'].some((p) =>
    location.pathname.startsWith(p)
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8]">
      {/* Persistent Prototype Bar */}
      <PrototypeRoleSwitcherBar onOpenNotifications={() => setNotifOpen(true)} />

      {/* Public Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/92 backdrop-blur-md shadow-[0_1px_12px_rgba(15,23,42,0.04)]">
        <div
          ref={navRef}
          className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6"
        >
          {/* Brand */}
          <Link to="/" className="group flex items-center gap-3 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2942] via-[#1D4ED8] to-[#047857] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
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

          {/* Desktop Links with Interactive Dropdowns */}
          <nav className="hidden lg:flex items-center gap-1">
            <Link
              to="/"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                isNavActive('/')
                  ? 'bg-[#047857]/10 text-[#047857]'
                  : 'text-[#475569] hover:bg-[#EEF3F0] hover:text-[#0F172A]'
              }`}
            >
              {t.nav.home}
            </Link>

            <Link
              to="/talents"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                isNavActive('/talents')
                  ? 'bg-[#047857]/10 text-[#047857]'
                  : 'text-[#475569] hover:bg-[#EEF3F0] hover:text-[#0F172A]'
              }`}
            >
              {t.nav.talents}
            </Link>

            {/* Discover Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={isMenuOpen('discover')}
                onClick={() => toggleMenu('discover')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  isDiscoverActive && !isNavActive('/talents')
                    ? 'bg-[#047857]/10 text-[#047857]'
                    : 'text-[#475569] hover:bg-[#EEF3F0] hover:text-[#0F172A]'
                }`}
              >
                <span>{t.nav.discoverMenu}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isMenuOpen('discover') ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isMenuOpen('discover') && (
                <div className="absolute start-0 top-full mt-2 w-64 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xl animate-slide-down">
                  {discoverItems.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeMenus}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        isNavActive(item.to)
                          ? 'bg-[#047857]/10 text-[#047857]'
                          : 'text-[#0F172A] hover:bg-[#EEF3F0]'
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8FAF9] border border-[#E2E8F0]">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/about"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                isNavActive('/about')
                  ? 'bg-[#047857]/10 text-[#047857]'
                  : 'text-[#475569] hover:bg-[#EEF3F0] hover:text-[#0F172A]'
              }`}
            >
              {t.nav.about}
            </Link>

            {/* Platform & Safety Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={isMenuOpen('platform')}
                onClick={() => toggleMenu('platform')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  isPlatformActive && !isNavActive('/about')
                    ? 'bg-[#047857]/10 text-[#047857]'
                    : 'text-[#475569] hover:bg-[#EEF3F0] hover:text-[#0F172A]'
                }`}
              >
                <span>{t.nav.platformMenu}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isMenuOpen('platform') ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isMenuOpen('platform') && (
                <div className="absolute start-0 top-full mt-2 w-64 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xl animate-slide-down">
                  {platformItems.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeMenus}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        isNavActive(item.to)
                          ? 'bg-[#047857]/10 text-[#047857]'
                          : 'text-[#0F172A] hover:bg-[#EEF3F0]'
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8FAF9] border border-[#E2E8F0]">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right CTA + Mobile Menu Button */}
          <div className="flex items-center gap-2">
            <Badge
              tone="emerald"
              icon={<ShieldCheck className="h-3.5 w-3.5" />}
              className="hidden sm:inline-flex"
            >
              {t.roles[activeRole]}
            </Badge>
            <Link to="/auth" className="hidden sm:inline-flex">
              <Button size="sm" variant="primary" leadingIcon={<LogIn className="h-3.5 w-3.5" />}>
                {t.nav.auth}
              </Button>
            </Link>
            <Link
              to={activeRole === 'visitor' ? '/dashboard/athlete' : `/dashboard/${activeRole}`}
              className="hidden md:inline-flex"
            >
              <Button size="sm" variant="outline">
                {t.nav.dashboardPreview}
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileRoute(routeKey);
                setMobileOpen((prev) => !(prev && mobileRoute === routeKey));
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#0F172A] hover:bg-[#EEF3F0] lg:hidden cursor-pointer"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {isMobileMenuOpen && (
          <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 lg:hidden animate-slide-down">
            <div className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={closeMenus}
                className={`rounded-xl px-3 py-2.5 text-sm font-medium ${
                  isNavActive('/') ? 'bg-[#047857]/10 text-[#047857]' : 'text-[#0F172A] hover:bg-[#EEF3F0]'
                }`}
              >
                {t.nav.home}
              </Link>
              {discoverItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeMenus}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium ${
                    isNavActive(item.to)
                      ? 'bg-[#047857]/10 text-[#047857]'
                      : 'text-[#0F172A] hover:bg-[#EEF3F0]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}
              {platformItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeMenus}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium ${
                    isNavActive(item.to)
                      ? 'bg-[#047857]/10 text-[#047857]'
                      : 'text-[#0F172A] hover:bg-[#EEF3F0]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to="/auth" onClick={closeMenus}>
                  <Button variant="primary" className="w-full" size="sm">
                    {t.nav.auth}
                  </Button>
                </Link>
                <Link
                  to={activeRole === 'visitor' ? '/dashboard/athlete' : `/dashboard/${activeRole}`}
                  onClick={closeMenus}
                >
                  <Button variant="outline" className="w-full" size="sm">
                    {t.nav.dashboardPreview}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content with Smooth Page Transition */}
      <main className="flex-1">
        <PageTransition routeKey={location.pathname}>{children}</PageTransition>
      </main>

      {/* Professional Multi-Column Sports-Tech Footer */}
      <footer className="border-t border-[#1E3A5F] bg-[#0F2942] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12 text-start">
            {/* Brand & Mission */}
            <div className="space-y-4 lg:col-span-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#047857] text-white shadow-sm">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-lg font-extrabold">{t.brand.name}</span>
                    <span className="text-xs font-semibold text-[#34D399]">{t.brand.enName}</span>
                  </div>
                  <p className="text-xs text-white/70">{t.brand.regionTag}</p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-white/80">{t.footer.mission}</p>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#34D399]/30 bg-[#047857]/20 px-3 py-1 text-[11px] font-medium text-[#34D399]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>{t.footer.privacyGuarantee}</span>
              </div>
            </div>

            {/* Discover Links */}
            <div className="space-y-3 lg:col-span-3">
              <h3 className="font-heading text-sm font-bold text-white">{t.footer.discoverTitle}</h3>
              <ul className="space-y-2 text-xs text-white/80">
                <li>
                  <Link to="/talents" className="hover:text-[#34D399] transition-colors">
                    {t.nav.talents}
                  </Link>
                </li>
                <li>
                  <Link to="/passport" className="hover:text-[#34D399] transition-colors">
                    {t.nav.passport}
                  </Link>
                </li>
                <li>
                  <Link to="/opportunities" className="hover:text-[#34D399] transition-colors">
                    {t.nav.opportunities}
                  </Link>
                </li>
                <li>
                  <Link to="/clubs" className="hover:text-[#34D399] transition-colors">
                    {t.nav.clubs}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Platform Links */}
            <div className="space-y-3 lg:col-span-2">
              <h3 className="font-heading text-sm font-bold text-white">{t.footer.platformTitle}</h3>
              <ul className="space-y-2 text-xs text-white/80">
                <li>
                  <Link to="/about" className="hover:text-[#34D399] transition-colors">
                    {t.nav.about}
                  </Link>
                </li>
                <li>
                  <Link to="/safety" className="hover:text-[#34D399] transition-colors">
                    {t.nav.safety}
                  </Link>
                </li>
                <li>
                  <Link to="/auth" className="hover:text-[#34D399] transition-colors">
                    {t.nav.auth}
                  </Link>
                </li>
                <li>
                  <Link to="/design-system" className="hover:text-[#34D399] transition-colors">
                    {t.prototypeBar.designSystem}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Minya Coverage & Language Toggle */}
            <div className="space-y-3 lg:col-span-3">
              <h3 className="font-heading text-sm font-bold text-white">{t.footer.ecosystemTitle}</h3>
              <p className="text-xs leading-relaxed text-white/80">{t.footer.coverageSummary}</p>
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5 text-[#34D399]" />
                <span>{lang === 'ar' ? 'Switch to English (LTR)' : 'التبديل للعربية (RTL)'}</span>
              </button>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/15 pt-6 text-[11px] text-white/70 sm:flex-row sm:items-center text-start">
            <p className="inline-flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
              <span>{t.footer.disclaimer}</span>
            </p>
            <p className="shrink-0 font-medium text-white/85">{t.footer.copyright}</p>
          </div>
        </div>
      </footer>

      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
};
