// Translation utility for dynamic language support

import { useLanguageStore } from '../hooks/useLanguageStore';

export const t = (key: string): string => {
  const { translations, language } = useLanguageStore();
  type TranslationsType = { [lang: string]: { [key: string]: string } };
  const safeTranslations = translations as TranslationsType;
  return safeTranslations[language]?.[key] || key;
};
