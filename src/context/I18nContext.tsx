import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from '../i18n/translations';
import type { BilingualText, Direction, Language } from '../types/domain';

const LANG_STORAGE_KEY = 'forsaktak_lang_v1';

interface I18nContextValue {
  lang: Language;
  dir: Direction;
  isRTL: boolean;
  t: typeof translations.ar | typeof translations.en;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  pick: (text: BilingualText) => string;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ar' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage read issues
  }
  return 'ar';
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(getInitialLanguage);

  const dir: Direction = lang === 'ar' ? 'rtl' : 'ltr';
  const isRTL = dir === 'rtl';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write issues
    }
  }, [lang, dir]);

  const setLang = useCallback((next: Language) => setLangState(next), []);
  const toggleLang = useCallback(() => setLangState((prev) => (prev === 'ar' ? 'en' : 'ar')), []);
  const pick = useCallback((text: BilingualText) => text[lang], [lang]);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      dir,
      isRTL,
      t: translations[lang],
      setLang,
      toggleLang,
      pick,
    }),
    [lang, dir, isRTL, setLang, toggleLang, pick]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
