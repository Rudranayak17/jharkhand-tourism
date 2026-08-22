import i18n from "./index";
import en from "./locales/en.json";
import { translateTexts } from "@/utils/googleTranslateClient";

function flatten(
  obj: Record<string, unknown>,
  prefix = ""
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.assign(out, flatten(v as Record<string, unknown>, key));
    } else if (typeof v === "string") {
      out[key] = v;
    }
  }
  return out;
}

function unflatten(flat: Record<string, string>): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  for (const [path, value] of Object.entries(flat)) {
    const parts = path.split(".");
    let cur: Record<string, unknown> = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      if (typeof cur[p] !== "object" || cur[p] == null) cur[p] = {};
      cur = cur[p] as Record<string, unknown>;
    }
    cur[parts[parts.length - 1]] = value;
  }
  return root;
}

const LS_KEY = (lang: string) => `sunshine_i18n_bundle_${lang}`;

export async function ensureUiTranslations(lang: string): Promise<void> {
  const code = lang.split("-")[0];
  if (!code || code === "en") {
    await i18n.changeLanguage("en");
    return;
  }
  if (i18n.hasResourceBundle(code, "translation")) {
    await i18n.changeLanguage(code);
    return;
  }

  try {
    const cached = localStorage.getItem(LS_KEY(code));
    if (cached) {
      i18n.addResourceBundle(code, "translation", JSON.parse(cached), true, true);
      await i18n.changeLanguage(code);
      return;
    }
  } catch {
    /* ignore */
  }

  const flat = flatten(en as Record<string, unknown>);
  const keys = Object.keys(flat);
  const values = keys.map((k) => flat[k]);
  const unique: string[] = [];
  const indexOfUnique: number[] = [];
  const seen = new Map<string, number>();
  values.forEach((v) => {
    if (seen.has(v)) {
      indexOfUnique.push(seen.get(v)!);
    } else {
      seen.set(v, unique.length);
      indexOfUnique.push(unique.length);
      unique.push(v);
    }
  });

  const translatedUnique = await translateTexts(unique, code);
  const nextFlat: Record<string, string> = {};
  keys.forEach((k, i) => {
    nextFlat[k] = translatedUnique[indexOfUnique[i]] ?? flat[k];
  });
  const bundle = unflatten(nextFlat);
  i18n.addResourceBundle(code, "translation", bundle, true, true);
  try {
    localStorage.setItem(LS_KEY(code), JSON.stringify(bundle));
  } catch {
    /* quota */
  }
  await i18n.changeLanguage(code);
}
