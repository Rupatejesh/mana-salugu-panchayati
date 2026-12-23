import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import te from './locales/te.json';

const STORAGE_KEY = 'salugu360_lang';
const DEFAULT_LANG = import.meta.env.VITE_DEFAULT_LANG === 'en' ? 'en' : 'te';

function getInitialLanguage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'te') return saved;
  } catch {
    // Ignore storage access errors in restricted browsers.
  }
  return DEFAULT_LANG;
}

const initialLng = getInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    te: { translation: te },
  },
  lng: initialLng,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

function syncHtmlLang(lng) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }
}

syncHtmlLang(initialLng);

i18n.on('languageChanged', (lng) => {
  syncHtmlLang(lng);
  try {
    window.localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    // Ignore storage errors.
  }
});

export default i18n;
