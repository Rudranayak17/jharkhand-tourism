const SERVER = (
  import.meta.env.DEV
    ? ""
    : String(import.meta.env.VITE_API_SERVER || "")
).replace(/\/$/, "");

const mem = new Map<string, string>();
const LS_PREFIX = "sunshine_gt_v1:";

function ck(text: string, target: string, format: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return `${target}|${format}|${h}|${text.length}`;
}

function readCache(key: string): string | null {
  if (mem.has(key)) return mem.get(key)!;
  try {
    const v = localStorage.getItem(LS_PREFIX + key);
    if (v) {
      mem.set(key, v);
      return v;
    }
  } catch {
    /* ignore */
  }
  return null;
}

function writeCache(key: string, value: string) {
  mem.set(key, value);
  try {
    localStorage.setItem(LS_PREFIX + key, value);
  } catch {
    /* quota */
  }
}

export async function translateTexts(
  texts: string[],
  target: string,
  options?: { source?: string; format?: "text" | "html" }
): Promise<string[]> {
  const src = options?.source || "en";
  const format = options?.format || "text";
  const lang = (target || "en").split("-")[0];
  if (!texts.length || !lang || lang === src || lang === "en") {
    return texts.slice();
  }

  const out = new Array<string>(texts.length);
  const missing: { i: number; text: string; key: string }[] = [];

  texts.forEach((raw, i) => {
    const text = String(raw ?? "");
    if (!text.trim()) {
      out[i] = text;
      return;
    }
    const key = ck(text, lang, format);
    const hit = readCache(key);
    if (hit != null) {
      out[i] = hit;
      return;
    }
    missing.push({ i, text, key });
  });

  const CHUNK = 80;
  for (let offset = 0; offset < missing.length; offset += CHUNK) {
    const slice = missing.slice(offset, offset + CHUNK);
    const res = await fetch(`${SERVER}/api/v1/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        texts: slice.map((s) => s.text),
        target: lang,
        source: src,
        format,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.message || `Translate failed (${res.status})`);
    }
    const translations: string[] = Array.isArray(data.translations)
      ? data.translations
      : slice.map((s) => s.text);
    slice.forEach((item, idx) => {
      const value = translations[idx] ?? item.text;
      writeCache(item.key, value);
      out[item.i] = value;
    });
  }

  return out;
}

export async function translateText(
  text: string,
  target: string,
  options?: { source?: string; format?: "text" | "html" }
): Promise<string> {
  if (!text?.trim()) return text;
  const [one] = await translateTexts([text], target, options);
  return one ?? text;
}
