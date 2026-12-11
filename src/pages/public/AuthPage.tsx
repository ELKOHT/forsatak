import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FlaskConical,
  LogIn,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LocationSelectOptions } from '../../components/domain/LocationSelectOptions';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { Tabs, type TabOption } from '../../components/ui/Tabs';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { PROTOTYPE_PERSONAS, SPORTS_CATALOG } from '../../data/taxonomy';
import type { MinyaLocationId, SportId, UserRole } from '../../types/domain';

type AuthTab = 'login' | 'register' | 'quick';

function isValidEmailOrPhone(input: string): boolean {
  const val = input.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const egyptPhoneRegex = /^01[0125][0-9]{8}$/;
  return emailRegex.test(val) || egyptPhoneRegex.test(val);
}

export const AuthPage: React.FC = () => {
  const { t, pick } = useI18n();
  const {
    activeRole,
    setActiveRole,
    registeredAccount,
    setRegisteredAccount,
    pushToast,
  } = useAppState();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AuthTab>('login');

  // Login State
  const [loginIdentity, setLoginIdentity] = useState(registeredAccount?.emailOrPhone ?? '');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [rememberDemo, setRememberDemo] = useState(true);
  const [loginErrors, setLoginErrors] = useState<{ identity?: string; password?: string }>({});

  // Registration State
  const [regRole, setRegRole] = useState<Exclude<UserRole, 'visitor'>>('athlete');
  const [regName, setRegName] = useState('');
  const [regContact, setRegContact] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [regLocation, setRegLocation] = useState<MinyaLocationId>('samalut');
  const [regSport, setRegSport] = useState<SportId>('football');
  const [birthYear, setBirthYear] = useState(2010);
  const [guardianAccepted, setGuardianAccepted] = useState(false);
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});

  const age = 2026 - birthYear;
  const isMinor = regRole === 'athlete' && age < 18;

  const passwordStrength = useMemo(() => {
    if (!regPassword) return null;
    const hasDigit = /\d/.test(regPassword);
    const hasLetter = /[a-zA-Z\u0600-\u06FF]/.test(regPassword);
    if (regPassword.length >= 8 && hasDigit && hasLetter) {
      return { label: t.authEnhanced.passwordStrengthStrong, tone: 'bg-[#16A34A]', width: '100%' };
    }
    if (regPassword.length >= 6) {
      return { label: t.authEnhanced.passwordStrengthMedium, tone: 'bg-[#D97706]', width: '65%' };
    }
    return { label: t.authEnhanced.passwordStrengthWeak, tone: 'bg-[#DC2626]', width: '32%' };
  }, [regPassword, t]);

  const tabs: TabOption<AuthTab>[] = [
    { id: 'login', label: t.authEnhanced.tabLogin, icon: <LogIn className="h-4 w-4" /> },
    { id: 'register', label: t.authEnhanced.tabRegister, icon: <UserPlus className="h-4 w-4" /> },
    { id: 'quick', label: t.authEnhanced.tabQuick, icon: <UserCheck className="h-4 w-4" /> },
  ];

  const getPostAuthRoute = (role: UserRole) => {
    if (role !== 'visitor') {
      return `/dashboard/${role}`;
    }
    return '/';
  };

  const handleEnterRole = (role: UserRole) => {
    setActiveRole(role);
    pushToast({
      tone: 'success',
      title: t.authPage.registerSuccessTitle,
      description: t.roles[role],
    });
    navigate(getPostAuthRoute(role));
  };

  const handleFillDemoCreds = () => {
    setLoginIdentity('omar.khaled@forsaktak.eg');
    setLoginPassword('Minya2026');
    setLoginErrors({});
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { identity?: string; password?: string } = {};
    if (!isValidEmailOrPhone(loginIdentity)) {
      errs.identity = t.authEnhanced.loginErrorRequired;
    }
    if (loginPassword.trim().length < 6) {
      errs.password = t.authEnhanced.loginErrorPassword;
    }
    setLoginErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const targetRole = registeredAccount?.role ?? 'athlete';
    setActiveRole(targetRole);
    pushToast({
      tone: 'success',
      title: t.authPage.registerSuccessTitle,
      description: `${loginIdentity} — ${t.roles[targetRole]}`,
    });
    navigate(getPostAuthRoute(targetRole));
  };

  const handleSimulatedRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (regName.trim().length < 3) {
      errs.name = t.authEnhanced.errName;
    }
    if (!isValidEmailOrPhone(regContact)) {
      errs.contact = t.authEnhanced.errContact;
    }
    if (regPassword.trim().length < 6) {
      errs.password = t.authEnhanced.errPassword;
    }
    if (isMinor && !guardianAccepted) {
      errs.guardian = t.authEnhanced.errGuardian;
    }
    setRegErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setRegisteredAccount({
      role: regRole,
      fullName: regName.trim(),
      emailOrPhone: regContact.trim(),
      locationId: regLocation,
      sportId: regSport,
      birthYear: regRole === 'athlete' ? birthYear : undefined,
      createdAtISO: new Date().toISOString().slice(0, 10),
    });
    setActiveRole(regRole);
    pushToast({
      tone: 'success',
      title: t.authPage.registerSuccessTitle,
      description: `${regName.trim()} — ${t.roles[regRole]}`,
    });
    navigate(getPostAuthRoute(regRole));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex items-center gap-3 rounded-2xl border border-[#D97706]/30 bg-[#D97706]/10 px-4 py-3 text-start">
        <FlaskConical className="h-5 w-5 shrink-0 text-[#B45309]" />
        <p className="text-sm font-medium text-[#0F172A]">{t.authPage.prototypeBanner}</p>
      </div>

      {registeredAccount && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#047857]/25 bg-[#047857]/[0.05] px-4 py-3 text-start">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#0F172A]">
            <CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" />
            <span>
              <strong>{t.authEnhanced.savedAccountBanner}</strong> {registeredAccount.fullName} (
              {t.roles[registeredAccount.role]})
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleEnterRole(registeredAccount.role)}
          >
            {t.authPage.enterAsRole}
          </Button>
        </div>
      )}

      <Tabs items={tabs} activeId={tab} onChange={setTab} />

      {/* TAB 1: SIGN IN */}
      {tab === 'login' && (
        <Card elevated className="animate-scale-in overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="bg-gradient-to-br from-[#0F2942] to-[#1D4ED8] p-6 text-white sm:p-8 text-start lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <Badge tone="emerald" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
                  {t.brand.regionTag}
                </Badge>
                <h1 className="font-heading text-2xl font-extrabold">{t.authEnhanced.loginTitle}</h1>
                <p className="text-sm leading-relaxed text-white/85">{t.authEnhanced.loginSubtitle}</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-white/90 space-y-2">
                <p className="font-semibold inline-flex items-center gap-1.5 text-[#34D399]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t.authEnhanced.fillDemoCreds}</span>
                </p>
                <p className="text-white/80">{t.authPage.prototypeBanner}</p>
                <Button
                  size="sm"
                  variant="amber"
                  onClick={handleFillDemoCreds}
                  className="mt-1"
                >
                  {t.authEnhanced.fillDemoCreds}
                </Button>
              </div>
            </div>

            <CardContent className="p-6 sm:p-8 lg:col-span-7">
              <form onSubmit={handleLoginSubmit} className="space-y-4 text-start" noValidate>
                <Input
                  label={t.authEnhanced.emailOrPhoneLabel}
                  placeholder={t.authEnhanced.emailOrPhonePlaceholder}
                  value={loginIdentity}
                  onChange={(e) => {
                    setLoginIdentity(e.target.value);
                    if (loginErrors.identity) setLoginErrors((p) => ({ ...p, identity: undefined }));
                  }}
                  error={loginErrors.identity}
                />

                <div className="relative">
                  <Input
                    type={showLoginPass ? 'text' : 'password'}
                    label={t.authEnhanced.passwordLabel}
                    placeholder={t.authEnhanced.passwordPlaceholder}
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (loginErrors.password) setLoginErrors((p) => ({ ...p, password: undefined }));
                    }}
                    error={loginErrors.password}
                    className="pe-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPass((v) => !v)}
                    aria-label="Toggle password"
                    className="absolute top-[34px] end-3 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                  >
                    {showLoginPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-[#475569] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberDemo}
                    onChange={(e) => setRememberDemo(e.target.checked)}
                    className="h-4 w-4 accent-[#047857]"
                  />
                  <span>{t.authEnhanced.rememberMe}</span>
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setTab('register')}
                    className="text-xs font-semibold text-[#047857] hover:underline cursor-pointer"
                  >
                    {t.authEnhanced.tabRegister}
                  </button>
                  <Button type="submit" variant="primary" leadingIcon={<LogIn className="h-4 w-4" />}>
                    {t.authEnhanced.loginSubmit}
                  </Button>
                </div>
              </form>
            </CardContent>
          </div>
        </Card>
      )}

      {/* TAB 2: CREATE ACCOUNT WITH FULL VALIDATION */}
      {tab === 'register' && (
        <Card elevated className="animate-scale-in">
          <CardHeader className="text-start">
            <h1 className="font-heading text-xl font-bold text-[#0F172A]">
              {t.authPage.tabRegister}
            </h1>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSimulatedRegister} className="space-y-4 text-start" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label={t.authPage.registerRoleLabel}
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as Exclude<UserRole, 'visitor'>)}
                >
                  <option value="athlete">{t.roles.athlete}</option>
                  <option value="scout">{t.roles.scout}</option>
                  <option value="coach">{t.roles.coach}</option>
                  <option value="club">{t.roles.club}</option>
                </Select>
                <Input
                  label={t.authPage.registerNameLabel}
                  placeholder={t.authPage.registerNamePlaceholder}
                  value={regName}
                  onChange={(e) => {
                    setRegName(e.target.value);
                    if (regErrors.name) setRegErrors((p) => ({ ...p, name: '' }));
                  }}
                  error={regErrors.name}
                />
                <Input
                  label={t.authEnhanced.registerEmailLabel}
                  placeholder={t.authEnhanced.emailOrPhonePlaceholder}
                  value={regContact}
                  onChange={(e) => {
                    setRegContact(e.target.value);
                    if (regErrors.contact) setRegErrors((p) => ({ ...p, contact: '' }));
                  }}
                  error={regErrors.contact}
                />
                <div className="space-y-1.5">
                  <div className="relative">
                    <Input
                      type={showRegPass ? 'text' : 'password'}
                      label={t.authEnhanced.registerPasswordLabel}
                      placeholder={t.authEnhanced.passwordPlaceholder}
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        if (regErrors.password) setRegErrors((p) => ({ ...p, password: '' }));
                      }}
                      error={regErrors.password}
                      className="pe-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPass((v) => !v)}
                      aria-label="Toggle password"
                      className="absolute top-[34px] end-3 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                    >
                      {showRegPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {passwordStrength && (
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E2E8F0]">
                        <div
                          className={`h-full transition-all duration-300 ${passwordStrength.tone}`}
                          style={{ width: passwordStrength.width }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-[#475569]">
                        {passwordStrength.label}
                      </span>
                    </div>
                  )}
                </div>
                <Select
                  label={t.authPage.registerLocationLabel}
                  value={regLocation}
                  onChange={(e) => setRegLocation(e.target.value as MinyaLocationId)}
                >
                  <LocationSelectOptions includeAll={false} />
                </Select>
                <Select
                  label={t.authPage.registerSportLabel}
                  value={regSport}
                  onChange={(e) => setRegSport(e.target.value as SportId)}
                >
                  {SPORTS_CATALOG.map((s) => (
                    <option key={s.id} value={s.id}>
                      {pick(s.name)}
                    </option>
                  ))}
                </Select>
              </div>

              {regRole === 'athlete' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
                    <Input
                      type="number"
                      min={2004}
                      max={2016}
                      label={t.authPage.registerBirthYearLabel}
                      value={birthYear}
                      onChange={(e) => setBirthYear(Number(e.target.value) || 2010)}
                    />
                    {isMinor && (
                      <div className="flex items-start gap-2 rounded-xl border border-[#D97706]/30 bg-[#D97706]/10 p-3 text-xs text-[#0F172A]">
                        <ShieldAlert className="h-4 w-4 shrink-0 text-[#B45309] mt-0.5" />
                        <span>{t.authPage.minorWarningText}</span>
                      </div>
                    )}
                  </div>

                  {isMinor && (
                    <div className="rounded-xl border border-[#047857]/25 bg-[#047857]/[0.05] p-3.5 space-y-1">
                      <label className="flex items-start gap-2.5 text-xs font-medium text-[#0F172A] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={guardianAccepted}
                          onChange={(e) => {
                            setGuardianAccepted(e.target.checked);
                            if (e.target.checked) setRegErrors((p) => ({ ...p, guardian: '' }));
                          }}
                          className="mt-0.5 h-4 w-4 accent-[#047857]"
                        />
                        <span>{t.authEnhanced.guardianAcceptLabel}</span>
                      </label>
                      {regErrors.guardian && (
                        <p className="text-xs font-semibold text-[#DC2626]">{regErrors.guardian}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" leadingIcon={<UserPlus className="h-4 w-4" />}>
                  {t.authPage.registerSubmit}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: QUICK DEMO PERSONAS */}
      {tab === 'quick' && (
        <Card elevated className="animate-scale-in">
          <CardHeader className="text-start">
            <h1 className="font-heading text-xl font-bold text-[#0F172A]">
              {t.authPage.tabQuick}
            </h1>
            <p className="mt-1 text-sm text-[#475569]">{t.authPage.quickSubtitle}</p>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {PROTOTYPE_PERSONAS.map((persona) => {
              const isCurrent = activeRole === persona.role;
              return (
                <div
                  key={persona.role}
                  className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 text-start transition-all duration-200 hover:-translate-y-0.5 ${
                    isCurrent
                      ? 'border-[#047857] bg-[#047857]/[0.04] shadow-sm'
                      : 'border-[#E2E8F0] bg-white hover:border-[#047857]/40'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={isCurrent ? 'emerald' : 'navy'}>
                        {t.roles[persona.role]}
                      </Badge>
                      {isCurrent && <Badge tone="success">{t.prototypeBar.activeRole}</Badge>}
                    </div>
                    <h2 className="font-heading text-base font-bold text-[#0F172A]">
                      {pick(persona.name)}
                    </h2>
                    <p className="text-xs text-[#475569]">{pick(persona.subtitle)}</p>
                  </div>
                  <Button
                    variant={isCurrent ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => handleEnterRole(persona.role)}
                  >
                    {t.authPage.enterAsRole}
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
