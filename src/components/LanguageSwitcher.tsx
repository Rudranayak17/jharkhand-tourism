import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, ChevronDown, Globe, Loader2, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { INDIA_LANGUAGES, getIndiaLanguage } from "@/i18n/indiaLanguages";
import { ensureUiTranslations } from "@/i18n/ensureUiTranslations";

type Props = {
  className?: string;
  variant?: "navbar" | "drawer" | "bar";
};

export default function LanguageSwitcher({
  className,
  variant = "navbar",
}: Props) {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = getIndiaLanguage(i18n.language);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDIA_LANGUAGES;
    return INDIA_LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.native.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [query]);

  const changeLanguage = async (code: string) => {
    if (code === current.code) {
      setOpen(false);
      return;
    }
    setBusy(true);
    try {
      await ensureUiTranslations(code);
      window.dispatchEvent(
        new CustomEvent("sunshine-lang", { detail: { lang: code } })
      );
    } catch (err) {
      console.warn("Language switch failed", err);
    } finally {
      setBusy(false);
      setOpen(false);
      setQuery("");
    }
  };

  const isBar = variant === "bar";

  return (
    <div
      ref={rootRef}
      className={cn("relative", className)}
      data-no-translate
      translate="no"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select language"
        disabled={busy}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full text-sm font-medium shadow-sm transition",
          isBar
            ? "border border-white/20 bg-white/10 px-3 py-1 text-cream hover:bg-white/20"
            : variant === "navbar"
              ? "border border-orange-200 bg-white px-3 py-1.5 text-slate-700 hover:border-orange-300 hover:bg-orange-50"
              : "w-full justify-between border border-orange-200 bg-white px-3 py-2.5 text-slate-700",
          busy && "opacity-80"
        )}
      >
        <span className="inline-flex items-center gap-1.5">
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Globe className="h-4 w-4" />
          )}
          <span className="font-semibold">{current.native}</span>
          <span
            className={cn(
              "hidden text-[11px] font-normal sm:inline",
              isBar ? "text-cream/70" : "text-slate-400"
            )}
          >
            {current.name}
          </span>
        </span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          className={cn(
            "absolute z-[80] mt-1.5 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl",
            variant === "drawer" ? "left-0 right-0 w-auto" : "right-0"
          )}
        >
          <div className="border-b border-slate-100 px-2 py-1.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search language"
                className="w-full rounded-md bg-slate-50 py-1.5 pl-7 pr-2 text-xs text-slate-800 outline-none focus:ring-1 focus:ring-orange-300"
              />
            </div>
          </div>
          <ul role="listbox" className="max-h-72 overflow-y-auto py-1">
            {filtered.map((lang) => {
              const active = current.code === lang.code;
              return (
                <li key={lang.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => void changeLanguage(lang.code)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition",
                      active
                        ? "bg-orange-50 font-semibold text-orange-700"
                        : "text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    <span>
                      <span className="block leading-tight">{lang.native}</span>
                      <span className="text-[11px] font-normal text-slate-400">
                        {lang.name}
                      </span>
                    </span>
                    {active && <Check className="h-4 w-4 text-orange-500" />}
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-3 py-3 text-xs text-slate-500">No match</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
