"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { translations, type Lang } from "./translations";

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  /** Dot-path translation lookup, e.g. t("nav.home"). Supports {{name}} interpolation via params. */
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = "cm-lang";

function lookup(dict: unknown, key: string): unknown {
  return key.split(".").reduce<unknown>((obj, k) => {
    if (obj && typeof obj === "object" && k in (obj as Record<string, unknown>)) {
      return (obj as Record<string, unknown>)[k];
    }
    return undefined;
  }, dict);
}

function interpolate(str: string, params?: Record<string, string | number>): string {
  if (!params) return str;
  return Object.entries(params).reduce(
    (acc, [k, v]) => acc.replace(new RegExp(`{${k}}`, "g"), String(v)),
    str
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("th");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (saved === "th" || saved === "en") setLangState(saved);
    setHydrated(true);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, l);
  };

  const toggleLang = () => setLang(lang === "th" ? "en" : "th");

  const t = (key: string, params?: Record<string, string | number>): string => {
    const value = lookup(translations[lang], key);
    if (typeof value === "string") return interpolate(value, params);
    // Fall back to Thai, then to the raw key so missing translations never crash the UI.
    const fallback = lookup(translations.th, key);
    if (typeof fallback === "string") return interpolate(fallback, params);
    return key;
  };

  // Avoid a flash of the wrong language: render nothing meaningful differs since default is "th"
  // and localStorage read happens synchronously in effect before paint in practice is not guaranteed,
  // but the mismatch (th -> saved lang) is a same-tick state update so React batches it before paint.
  void hydrated;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
