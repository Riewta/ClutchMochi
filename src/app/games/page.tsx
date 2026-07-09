"use client";

import Link from "next/link";
import { GAMES_BY_CATEGORY, GameConfig } from "@/lib/games";
import { Crosshair, Swords, Smartphone, Palette, Monitor, type LucideIcon } from "lucide-react";
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// ─── Game Card ───────────────────────────────────────────────────────────────

function GameCard({ game }: { game: GameConfig }) {
  return (
    <Link
      href={`/games/${game.slug}`}
      className={`card group overflow-hidden flex flex-col transition-all duration-200 hover:scale-[1.02] ${game.borderColor} hover:shadow-lg`}
      style={{ padding: 0 }}
    >
      {/* Banner — ใช้ inline style เพื่อ guarantee ขนาด */}
      <div
        style={{ position: "relative", height: "96px", overflow: "hidden", flexShrink: 0 }}
        className={`bg-gradient-to-br ${game.bgColor}`}
      >
        {/* Banner image (ใช้ <img> ธรรมดา — reliable กว่า next/image fill) */}
        {game.bannerUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={game.bannerUrl}
            alt={game.name}
            style={{
              position: "absolute", inset: 0,
              width: "100%", height: "100%",
              objectFit: "cover", opacity: 0.75,
            }}
            loading="lazy"
          />
        )}

        {/* Gradient overlay */}
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to top, rgba(17,24,39,0.85) 0%, transparent 60%)",
        }} />

        {/* Icon (top-left) */}
        {game.iconUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={game.iconUrl}
            alt=""
            style={{
              position: "absolute", top: 8, left: 8,
              width: 36, height: 36,
              borderRadius: 8, objectFit: "cover",
              border: "1px solid rgba(75,85,99,0.5)",
              background: "rgba(17,24,39,0.6)",
            }}
            loading="lazy"
          />
        ) : (
          <span style={{ position: "absolute", top: 8, left: 8, color: "white" }}>
            <game.icon size={22} />
          </span>
        )}

        {/* Arrow */}
        <span style={{ position: "absolute", top: 8, right: 8, fontSize: 14 }}
              className="text-gray-500 group-hover:text-gray-300 transition-colors">
          →
        </span>
      </div>

      {/* Info */}
      <div style={{ padding: "12px", display: "flex", flexDirection: "column", gap: 8 }}>
        <div>
          <span className="font-bold text-sm leading-tight text-white truncate block">
            {game.name}
          </span>
          <span className="badge-free text-xs mt-0.5 inline-block">{game.shortName}</span>
        </div>

        {/* Platform badges */}
        <div className="flex gap-1.5 flex-wrap">
          {game.platforms.includes("pc") && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700 inline-flex items-center gap-1">
              <Monitor className="w-3 h-3" /> PC
            </span>
          )}
          {game.platforms.includes("mobile") && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700 inline-flex items-center gap-1">
              <Smartphone className="w-3 h-3" /> Mobile
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

// ─── Section Header ──────────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <Icon className="w-6 h-6 text-violet-400" />
      <h2 className="text-lg font-bold text-gray-100">{title}</h2>
      <div className="flex-1 h-px bg-gray-800" />
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function GamesPage() {
  const { fps, moba, mobile, other } = GAMES_BY_CATEGORY;
  const { t } = useLanguage();

  const sections = [
    {
      icon: Crosshair,
      title: t("games.sectionFps"),
      games: fps,
    },
    {
      icon: Swords,
      title: t("games.sectionMoba"),
      games: moba,
    },
    {
      icon: Smartphone,
      title: t("games.sectionMobile"),
      games: mobile,
    },
    {
      icon: Palette,
      title: t("games.sectionGacha"),
      games: other,
    },
  ];

  return (
    <main className="min-h-screen bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Header */}
        <Reveal className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold gradient-text mb-2">{t("games.title")}</h1>
          <p className="text-gray-400 text-base">{t("games.subtitle")}</p>
        </Reveal>

        {/* Sections */}
        <div className="flex flex-col gap-10">
          {sections.map((section) => (
            <section key={section.title}>
              <SectionHeader icon={section.icon} title={section.title} />
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {section.games.map((game, i) => (
                  <Reveal key={game.slug} delay={(i % 5) * 60}>
                    <GameCard game={game} />
                  </Reveal>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
