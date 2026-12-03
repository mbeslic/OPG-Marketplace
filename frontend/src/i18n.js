import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import translationEN from './locales/en/translation.json';
import translationHR from './locales/hr/translation.json';

// Translation resources
const resources = {
  en: {
    translation: translationEN,
  },
  hr: {
    translation: translationHR,
  },
};

i18n
  // Detect user language
  .use(LanguageDetector)
  // Pass the i18n instance to react-i18next
  .use(initReactI18next)
  // Init i18next
  .init({
    resources,
    fallbackLng: 'hr', // Croatian as default language
    debug: false,

    interpolation: {
      escapeValue: false, // React already does escaping
    },

    detection: {
      // Order of language detection methods
      order: ['localStorage', 'navigator'],
      // Cache user language
      caches: ['localStorage'],
      // localStorage key
      lookupLocalStorage: 'i18nextLng',
    },
  });

export default i18n;
