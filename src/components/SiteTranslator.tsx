import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { translateTexts } from "@/utils/googleTranslateClient";
import { textMatchesLang } from "@/i18n/indiaLanguages";
import { ensureUiTranslations } from "@/i18n/ensureUiTranslations";

const SKIP_SELECTOR =
  "script,style,noscript,code,pre,textarea,svg,kbd,[data-no-translate],[translate='no']";

function skipText(raw: string): boolean {
  const t = raw.trim();
  if (t.length < 2) return true;
  if (/^https?:\/\//i.test(t)) return true;
  if (/^[\w.+-]+@[\w.-]+\.\w+$/.test(t)) return true;
  if (/^[\d₹$€£¥.,+\-\s()/:%]+$/.test(t)) return true;
  if (/^\+?\d[\d\s-]{6,}$/.test(t)) return true;
  return false;
}

function collectTextNodes(root: HTMLElement): Text[] {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
      if (parent.isContentEditable) return NodeFilter.FILTER_REJECT;
      const text = node.textContent || "";
      if (!text.trim() || skipText(text)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let current: Node | null;
  while ((current = walker.nextNode())) {
    nodes.push(current as Text);
  }
  return nodes;
}

/**
 * Auto-translates every visible text node on the public site into the
 * selected Indian language (Google Translate via the backend).
 */
export default function SiteTranslator() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const lang = (i18n.language || "en").split("-")[0];
  const originals = useRef(new WeakMap<Text, string>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    void ensureUiTranslations(lang).catch(() => undefined);
  }, [lang]);

  useEffect(() => {
    if (location.pathname.startsWith("/admin")) return;
    const root = document.getElementById("root");
    if (!root) return;

    const run = async () => {
      if (inFlight.current) return;
      const nodes = collectTextNodes(root);
      if (lang === "en") return;

      const groups = new Map<string, Text[]>();
      for (const node of nodes) {
        const live = node.textContent || "";
        if (!originals.current.has(node)) {
          originals.current.set(node, live);
        } else {
          const stored = originals.current.get(node) || "";
          if (/[A-Za-z]/.test(live) && live !== stored && !textMatchesLang(live, lang)) {
            originals.current.set(node, live);
          }
        }
        const source = originals.current.get(node) || live;
        if (skipText(source) || textMatchesLang(source, lang)) continue;
        if (!/[A-Za-z]/.test(source)) continue;
        const list = groups.get(source) || [];
        list.push(node);
        groups.set(source, list);
      }

      const unique = [...groups.keys()];
      if (!unique.length) return;

      inFlight.current = true;
      document.documentElement.dataset.translating = "1";
      try {
        const translated = await translateTexts(unique, lang);
        unique.forEach((src, i) => {
          const next = translated[i] ?? src;
          for (const node of groups.get(src) || []) {
            if (node.textContent !== next) node.textContent = next;
          }
        });
      } catch (err) {
        console.warn("Site translate failed", err);
      } finally {
        inFlight.current = false;
        delete document.documentElement.dataset.translating;
      }
    };

    const schedule = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        void run();
      }, 140);
    };

    schedule();
    const obs = new MutationObserver(schedule);
    obs.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const onLang = () => schedule();
    window.addEventListener("sunshine-lang", onLang);

    return () => {
      obs.disconnect();
      window.removeEventListener("sunshine-lang", onLang);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [lang, location.pathname, location.key]);

  return null;
}
