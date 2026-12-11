import React, { useState } from 'react';
import { Award, Bell, Calendar, CheckCheck, ShieldCheck, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useI18n } from '../../context/I18nContext';
import type { NotificationCategory, NotificationItem } from '../../types/domain';
import { Button } from '../ui/Button';

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORY_ICON: Record<NotificationCategory, React.ReactNode> = {
  evaluation: <Award className="h-4 w-4 text-[#047857]" />,
  trial: <Calendar className="h-4 w-4 text-[#D97706]" />,
  verification: <ShieldCheck className="h-4 w-4 text-[#0F2942]" />,
  safety: <ShieldCheck className="h-4 w-4 text-[#EA580C]" />,
};

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ open, onClose }) => {
  const { t, pick, isRTL } = useI18n();
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } =
    useAppState();
  const [filter, setFilter] = useState<'all' | NotificationCategory>('all');
  const navigate = useNavigate();

  if (!open) return null;

  const filtered =
    filter === 'all' ? notifications : notifications.filter((n) => n.category === filter);

  const handleNotificationClick = (item: NotificationItem) => {
    markNotificationRead(item.id);
    if (item.targetPath) {
      navigate(item.targetPath);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/45 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <aside
        className={`flex h-full w-full max-w-md flex-col bg-white shadow-2xl ${
          isRTL
            ? 'border-e border-[#E2E8F0] animate-drawer-rtl'
            : 'border-s border-[#E2E8F0] animate-drawer-ltr'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-[#047857]" />
            <h2 className="font-heading text-lg font-bold text-[#0F172A]">
              {t.notifications.title}
            </h2>
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#047857]/10 px-2 py-0.5 text-xs font-semibold text-[#047857] tabular-nums">
                {unreadCount} {t.notifications.unread}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#475569] hover:bg-[#EEF3F0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E2E8F0] bg-[#F8FAF9] px-5 py-3">
          {(['all', 'evaluation', 'trial', 'safety'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                filter === cat
                  ? 'bg-[#047857] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t.notifications.categories[cat]}
            </button>
          ))}
        </div>

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#475569]">{t.notifications.empty}</p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNotificationClick(item)}
                className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-start transition-colors cursor-pointer hover:border-[#047857]/40 ${
                  item.read
                    ? 'border-[#E2E8F0] bg-white'
                    : 'border-[#047857]/25 bg-[#047857]/[0.04]'
                }`}
              >
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF3F0]">
                  {CATEGORY_ICON[item.category]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0F172A]">{pick(item.title)}</p>
                    {!item.read && <span className="h-2 w-2 shrink-0 rounded-full bg-[#047857]" />}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {pick(item.message)}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-[#64748B]">
                    {pick(item.createdAtLabel)}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="border-t border-[#E2E8F0] p-4">
          <Button
            variant="outline"
            className="w-full"
            onClick={markAllNotificationsRead}
            leadingIcon={<CheckCheck className="h-4 w-4" />}
          >
            {t.notifications.markAllRead}
          </Button>
        </div>
      </aside>
    </div>
  );
};
