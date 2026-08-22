import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import { INDIA_LANG_CODES, isRtlLang } from "./indiaLanguages";

export const STORAGE_KEY = "sunshine_lang";

function savedLang(): string {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v && INDIA_LANG_CODES.includes(v)) return v;
  } catch {
    /* ignore */
  }
  return "en";
}

const initial = savedLang();

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
  },
  lng: initial,
  fallbackLng: "en",
  supportedLngs: INDIA_LANG_CODES,
  nonExplicitSupportedLngs: true,
  interpolation: {
    escapeValue: false,
  },
});

function applyDocumentLang(lng: string) {
  const code = (lng || "en").split("-")[0];
  document.documentElement.lang = code;
  document.documentElement.dir = isRtlLang(code) ? "rtl" : "ltr";
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    /* ignore */
  }
}

i18n.on("languageChanged", applyDocumentLang);
applyDocumentLang(i18n.language || initial);

export default i18n;
