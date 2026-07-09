"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className={`flex items-center bg-gray-800 border border-gray-700 rounded-lg p-0.5 text-xs font-bold ${className}`}
      role="group"
      aria-label="Language switch"
    >
      <button
        onClick={() => setLang("th")}
        className={`px-2 py-1 rounded-md transition-colors ${
          lang === "th" ? "bg-violet-600 text-white" : "text-gray-400 hover:text-gray-200"
        }`}
      >
        TH
      </button>
      <button
        onClick={() => setLang("en")}
        className={`px-2 py-1 rounded-md transition-colors ${
          lang === "en" ? "bg-violet-600 text-white" : "text-gray-400 hover:text-gray-200"
        }`}
      >
        EN
      </button>
    </div>
  );
}
