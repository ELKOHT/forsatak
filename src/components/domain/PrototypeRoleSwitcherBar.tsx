import React from 'react';
import { Bell, FlaskConical, Globe, LayoutDashboard, RotateCcw, ShieldAlert } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import { PROTOTYPE_PERSONAS } from '../../data/taxonomy';
import type { UserRole } from '../../types/domain';
import { Button } from '../ui/Button';

interface PrototypeRoleSwitcherBarProps {
  onOpenNotifications: () => void;
}

export const PrototypeRoleSwitcherBar: React.FC<PrototypeRoleSwitcherBarProps> = ({
  onOpenNotifications,
}) => {
  const { lang, toggleLang, t, pick } = useI18n();
  const { activeRole, setActiveRole, unreadCount, resetDemoData, pushToast } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();

  const isInDashboard = location.pathname.startsWith('/dashboard');

  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role);
    const persona = PROTOTYPE_PERSONAS.find((p) => p.role === role);
    pushToast({
      tone: 'info',
      title: `${t.prototypeBar.activeRole} ${t.roles[role]}`,
      description: persona ? pick(persona.subtitle) : undefined,
    });
    if (role === 'visitor' && isInDashboard) {
      navigate('/');
    } else if (role !== 'visitor' && isInDashboard) {
      navigate(`/dashboard/${role}`);
    }
  };

  const handleReset = () => {
    resetDemoData();
    pushToast({
      tone: 'success',
      title: t.prototypeBar.resetDone,
    });
  };

  const handleShellSwitch = () => {
    if (isInDashboard) {
      navigate('/');
    } else if (activeRole === 'visitor') {
      setActiveRole('athlete');
      navigate('/dashboard/athlete');
    } else {
      navigate(`/dashboard/${activeRole}`);
    }
  };

  return (
    <div className="border-b border-[#1E3A5F] bg-[#0F2942] text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-2 text-xs">
        {/* Left: Prototype Label + Disclaimer */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D97706] px-2.5 py-0.5 font-semibold text-white">
            <FlaskConical className="h-3.5 w-3.5" />
            <span>{t.prototypeBar.badge}</span>
          </span>
          <span className="hidden xl:inline-flex items-center gap-1 text-white/75">
            <ShieldAlert className="h-3.5 w-3.5 text-[#FBBF24]" />
            <span>{t.prototypeBar.disclaimer}</span>
          </span>
        </div>

        {/* Center: 6-Role Switcher */}
        <div className="flex flex-wrap items-center gap-1">
          <span className="me-1 hidden sm:inline text-white/70">{t.prototypeBar.switchRole}</span>
          {PROTOTYPE_PERSONAS.map((persona) => {
            const active = activeRole === persona.role;
            return (
              <button
                key={persona.role}
                type="button"
                onClick={() => handleRoleChange(persona.role)}
                title={pick(persona.subtitle)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#047857] text-white shadow-xs ring-1 ring-white/30'
                    : 'bg-white/10 text-white/85 hover:bg-white/20'
                }`}
              >
                {t.roles[persona.role]}
              </button>
            );
          })}
        </div>

        {/* Right: Shell Toggle, Notifications, Language, Reset */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleShellSwitch}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 font-medium text-white hover:bg-white/20 cursor-pointer"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>
              {isInDashboard ? t.prototypeBar.viewPublic : t.prototypeBar.viewDashboard}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 font-medium text-white hover:bg-white/20 cursor-pointer"
          >
            <Bell className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.prototypeBar.notifications}</span>
            {unreadCount > 0 && (
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D97706] px-1 text-[10px] font-bold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          <Button
            size="sm"
            variant="ghost"
            onClick={toggleLang}
            className="h-7 bg-white/10 px-2.5 text-xs text-white hover:bg-white/20 hover:text-white"
            leadingIcon={<Globe className="h-3.5 w-3.5" />}
          >
            {lang === 'ar' ? 'EN' : 'عربي'}
          </Button>

          <button
            type="button"
            onClick={handleReset}
            title={t.prototypeBar.resetData}
            className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-2.5 py-1 text-white/90 hover:bg-white/15 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t.prototypeBar.resetData}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
