import { useState } from 'react';

const supportedLanguages = ['en', 'fr', 'ar', 'de', 'it'];

const defaultTranslations = {
  en: { 'welcome': 'Welcome', 'login': 'Login', 'register': 'Register' },
  fr: { 'welcome': 'Bienvenue', 'login': 'Connexion', 'register': 'Inscription' },
  ar: { 'welcome': 'مرحبا', 'login': 'تسجيل الدخول', 'register': 'تسجيل' },
  de: { 'welcome': 'Willkommen', 'login': 'Anmelden', 'register': 'Registrieren' },
  it: { 'welcome': 'Benvenuto', 'login': 'Accedi', 'register': 'Registrati' },
};

export const useLanguageStore = () => {
  const [language, setLanguage] = useState('en');
  const [translations, setTranslations] = useState(defaultTranslations);

  const changeLanguage = (lang: string) => {
    if (supportedLanguages.includes(lang)) setLanguage(lang);
  };

  type TranslationsType = { [lang: string]: { [key: string]: string } };
  const safeTranslations = translations as TranslationsType;

  const translate = (key: string) => {
    return safeTranslations[language]?.[key] || key;
  };

  return { language, translations: safeTranslations, changeLanguage, translate };
};
