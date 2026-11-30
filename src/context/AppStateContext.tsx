import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  PHASE1_INITIAL_NOTIFICATIONS,
  PHASE1_SHOWCASE_ATHLETES,
  PHASE1_SHOWCASE_OPPORTUNITIES,
} from '../data/phase1ShowcaseData';
import { PROTOTYPE_PERSONAS } from '../data/taxonomy';
import type { Athlete, NotificationItem, Opportunity, ToastMessage, UserRole } from '../types/domain';

const STATE_STORAGE_KEY = 'forsaktak_proto_v1';

interface PersistedState {
  activeRole: UserRole;
  favoriteIds: string[];
  notifications: NotificationItem[];
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  activeRole: 'visitor',
  favoriteIds: ['ath-omar'],
  notifications: PHASE1_INITIAL_NOTIFICATIONS,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      activeRole: parsed.activeRole ?? DEFAULT_PERSISTED_STATE.activeRole,
      favoriteIds: Array.isArray(parsed.favoriteIds)
        ? parsed.favoriteIds
        : DEFAULT_PERSISTED_STATE.favoriteIds,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : DEFAULT_PERSISTED_STATE.notifications,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

interface AppStateContextValue {
  activeRole: UserRole;
  activeUserId: string;
  setActiveRole: (role: UserRole) => void;
  athletes: Athlete[];
  opportunities: Opportunity[];
  favoriteIds: string[];
  toggleFavorite: (athleteId: string) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

const AppStateContext = createContext<AppStateContextValue | undefined>(undefined);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activePersona = useMemo(
    () => PROTOTYPE_PERSONAS.find((p) => p.role === state.activeRole) ?? PROTOTYPE_PERSONAS[0],
    [state.activeRole]
  );

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const setActiveRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const toggleFavorite = useCallback((athleteId: string) => {
    setState((prev) => {
      const exists = prev.favoriteIds.includes(athleteId);
      return {
        ...prev,
        favoriteIds: exists
          ? prev.favoriteIds.filter((id) => id !== athleteId)
          : [...prev.favoriteIds, athleteId],
      };
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(DEFAULT_PERSISTED_STATE);
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(DEFAULT_PERSISTED_STATE));
    } catch {
      // Ignore storage error
    }
  }, []);

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const value = useMemo<AppStateContextValue>(
    () => ({
      activeRole: state.activeRole,
      activeUserId: activePersona.userId,
      setActiveRole,
      athletes: PHASE1_SHOWCASE_ATHLETES,
      opportunities: PHASE1_SHOWCASE_OPPORTUNITIES,
      favoriteIds: state.favoriteIds,
      toggleFavorite,
      notifications: state.notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      toasts,
      pushToast,
      dismissToast,
      resetDemoData,
    }),
    [
      state,
      activePersona.userId,
      setActiveRole,
      toggleFavorite,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      toasts,
      pushToast,
      dismissToast,
      resetDemoData,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return ctx;
}
