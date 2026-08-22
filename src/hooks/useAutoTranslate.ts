import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  autoTranslate,
  autoTranslateHtml,
  resolveAppLang,
  type AppLang,
} from "@/utils/autoTranslate";
import { textMatchesLang } from "@/i18n/indiaLanguages";

export function useAutoTranslate(
  text: string | undefined | null,
  options?: { html?: boolean }
): { text: string; loading: boolean } {
  const { i18n } = useTranslation();
  const target = resolveAppLang(i18n.language);
  const source = text ?? "";
  const html = options?.html ?? false;

  const [out, setOut] = useState(source);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (!source.trim() || target === "en") {
      setOut(source);
      setLoading(false);
      return;
    }

    if (!html && textMatchesLang(source, target)) {
      setOut(source);
      setLoading(false);
      return;
    }

    setLoading(true);
    const run = html ? autoTranslateHtml : autoTranslate;
    run(source, target)
      .then((r) => {
        if (!cancelled) setOut(r);
      })
      .catch(() => {
        if (!cancelled) setOut(source);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [source, target, html]);

  return { text: out, loading };
}

export function useAutoTranslateList(
  items: string[] | undefined | null
): { items: string[]; loading: boolean } {
  const { i18n } = useTranslation();
  const target = resolveAppLang(i18n.language);
  const input = items ?? [];
  const [out, setOut] = useState(input);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (input.length === 0 || target === "en") {
      setOut(input);
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all(input.map((s) => autoTranslate(s, target)))
      .then((r) => {
        if (!cancelled) setOut(r);
      })
      .catch(() => {
        if (!cancelled) setOut(input);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [JSON.stringify(input), target]);

  return { items: out, loading };
}

export type { AppLang };
