'use client';

import { createContext, useContext, useMemo, useEffect } from 'react';
import type { Language, TranslationContent } from '@/lib/translations';
import { defaultLanguage, translations } from '@/lib/translations';
import useLocalStorage from '@/lib/localStorage';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const isValidLanguage = (value: string): value is Language =>
  Object.prototype.hasOwnProperty.call(translations, value);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useLocalStorage<Language>('language', defaultLanguage);
  const resolvedLanguage = isValidLanguage(language as string) ? language : defaultLanguage;

  useEffect(() => {
    if (!isValidLanguage(language as string)) {
      setLanguage(defaultLanguage);
    }
  }, [language, setLanguage]);

  useEffect(() => {
    document.documentElement.lang = resolvedLanguage;
  }, [resolvedLanguage]);

  const value = useMemo(
    () => ({ language: resolvedLanguage, setLanguage }),
    [resolvedLanguage, setLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

export function useTranslations(): TranslationContent {
  const context = useContext(LanguageContext);
  // Fallback to default language if context is not yet initialized
  const language = context?.language ?? defaultLanguage;
  return translations[language];
}
