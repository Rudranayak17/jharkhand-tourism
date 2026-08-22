import { translateText } from "@/utils/googleTranslateClient";
import { textMatchesLang } from "@/i18n/indiaLanguages";

export type AppLang = string;

/**
 * Translate a string into any India language via the backend Google Translate API.
 */
export async function autoTranslate(
  text: string,
  target: AppLang
): Promise<string> {
  if (!text || !String(text).trim()) return text;
  const lang = (target || "en").split("-")[0];
  if (!lang || lang === "en") return String(text);
  if (textMatchesLang(text, lang)) return String(text);
  try {
    return await translateText(String(text), lang, { format: "text" });
  } catch (err) {
    console.warn("autoTranslate failed, using original:", err);
    return String(text);
  }
}

export async function autoTranslateHtml(
  html: string,
  target: AppLang
): Promise<string> {
  if (!html || !html.trim()) return html;
  const lang = (target || "en").split("-")[0];
  if (!lang || lang === "en") return html;
  try {
    return await translateText(html, lang, { format: "html" });
  } catch (err) {
    console.warn("autoTranslateHtml failed, using original:", err);
    return html;
  }
}

export function resolveAppLang(lng?: string): AppLang {
  return (lng || "en").split("-")[0] || "en";
}
