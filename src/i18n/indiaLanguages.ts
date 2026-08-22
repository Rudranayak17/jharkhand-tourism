/** 22 scheduled languages of India + English. Codes match Google Translate. */
export type IndiaLanguage = {
  code: string;
  name: string;
  native: string;
  rtl?: boolean;
};

export const INDIA_LANGUAGES: IndiaLanguage[] = [
  { code: "en", name: "English", native: "English" },
  { code: "hi", name: "Hindi", native: "हिन्दी" },
  { code: "bn", name: "Bengali", native: "বাংলা" },
  { code: "te", name: "Telugu", native: "తెలుగు" },
  { code: "mr", name: "Marathi", native: "मराठी" },
  { code: "ta", name: "Tamil", native: "தமிழ்" },
  { code: "ur", name: "Urdu", native: "اردو", rtl: true },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ" },
  { code: "or", name: "Odia", native: "ଓଡ଼ିଆ" },
  { code: "ml", name: "Malayalam", native: "മലയാളം" },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ" },
  { code: "as", name: "Assamese", native: "অসমীয়া" },
  { code: "mai", name: "Maithili", native: "मैथिली" },
  { code: "sa", name: "Sanskrit", native: "संस्कृतम्" },
  { code: "ne", name: "Nepali", native: "नेपाली" },
  { code: "sat", name: "Santali", native: "ᱥᱟᱱᱛᱟᱲᱤ" },
  { code: "ks", name: "Kashmiri", native: "कॉशुर / كٲشُر" },
  { code: "sd", name: "Sindhi", native: "سنڌي", rtl: true },
  { code: "gom", name: "Konkani", native: "कोंकणी" },
  { code: "doi", name: "Dogri", native: "डोगरी" },
  { code: "mni", name: "Manipuri", native: "মৈতৈলোন্" },
  { code: "brx", name: "Bodo", native: "बर'" },
];

export const INDIA_LANG_CODES = INDIA_LANGUAGES.map((l) => l.code);

export const RTL_LANGS = new Set(
  INDIA_LANGUAGES.filter((l) => l.rtl).map((l) => l.code)
);

/** Script detectors — skip DOM nodes already in the target script */
export const LANG_SCRIPT_RE: Record<string, RegExp> = {
  hi: /[\u0900-\u097F]/,
  mr: /[\u0900-\u097F]/,
  ne: /[\u0900-\u097F]/,
  sa: /[\u0900-\u097F]/,
  mai: /[\u0900-\u097F]/,
  doi: /[\u0900-\u097F]/,
  brx: /[\u0900-\u097F]/,
  gom: /[\u0900-\u097F]/,
  bn: /[\u0980-\u09FF]/,
  as: /[\u0980-\u09FF]/,
  mni: /[\u0980-\u09FF\uABC0-\uABFF]/,
  pa: /[\u0A00-\u0A7F]/,
  gu: /[\u0A80-\u0AFF]/,
  or: /[\u0B00-\u0B7F]/,
  ta: /[\u0B80-\u0BFF]/,
  te: /[\u0C00-\u0C7F]/,
  kn: /[\u0C80-\u0CFF]/,
  ml: /[\u0D00-\u0D7F]/,
  sat: /[\u1C50-\u1C7F]/,
  ur: /[\u0600-\u06FF]/,
  sd: /[\u0600-\u06FF]/,
  ks: /[\u0600-\u06FF\u0900-\u097F]/,
};

export function getIndiaLanguage(code?: string): IndiaLanguage {
  const c = (code || "en").split("-")[0];
  return INDIA_LANGUAGES.find((l) => l.code === c) || INDIA_LANGUAGES[0];
}

export function isRtlLang(code?: string): boolean {
  return RTL_LANGS.has((code || "en").split("-")[0]);
}

export function textMatchesLang(text: string, code: string): boolean {
  const re = LANG_SCRIPT_RE[code.split("-")[0]];
  if (!re) return false;
  return re.test(text);
}
