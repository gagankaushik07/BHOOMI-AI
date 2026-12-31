import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const languages = [
  'en', 'as', 'bn', 'brx', 'doi', 'gu', 'hi', 'kn',
  'ks', 'kok', 'mai', 'ml', 'mni', 'mr', 'ne', 'or',
  'pa', 'sa', 'sat', 'sd', 'ta', 'te', 'ur',
];

const resources = {
  en: {
    translation: {
      app: {
        name: 'BHOOMI AI',
        tagline: 'Intelligent Agriculture Platform',
      },
      navigation: {
        diagnosis: 'Plant Diagnosis',
        crops: 'Crop Advisory',
        fertilizer: 'Fertilizer Advisory',
        assistant: 'AI Assistant',
        about: 'About',
        settings: 'Settings',
      },
      common: {
        save: 'Save Changes',
        cancel: 'Cancel',
        edit: 'Edit',
        loading: 'Loading...',
        language: 'Preferred Language',
      },
      settings: {
        title: 'App Settings',
        description: 'Customize your BHOOMI experience and manage your account preferences.',
        profile: 'Profile Information',
        appearance: 'Appearance',
        localization: 'Localization',
        notifications: 'Notifications',
      },
    },
  },
};

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    supportedLngs: languages,
    nonExplicitSupportedLngs: true,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'bhoomi_language',
      caches: ['localStorage'],
    },
    react: {
      useSuspense: false,
    },
  });

export const supportedLanguages = languages;
export default i18n;
