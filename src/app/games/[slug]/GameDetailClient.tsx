"use client";

import Link from "next/link";
import { GameConfig } from "@/lib/games";
import {
  Trophy,
  TrendingUp,
  Target,
  ClipboardList,
  Package,
  Radio,
  Monitor,
  Smartphone,
  Calendar,
  Users,
  Crosshair,
  Bomb,
  Compass,
  Sparkles,
  DoorOpen,
  Swords,
  Shield,
  Grid3x3,
  Zap,
  Radar,
  Waves,
  type LucideIcon,
} from "lucide-react";

const GAME_ICON_MAP: Record<string, LucideIcon> = {
  valorant: Crosshair,
  cs2: Bomb,
  apex: Compass,
  overwatch2: Sparkles,
  r6: DoorOpen,
  lol: Swords,
  dota2: Shield,
  tft: Grid3x3,
  rov: Smartphone,
  mlbb: Zap,
  "pubg-mobile": Radar,
  genshin: Waves,
  hsr: Sparkles,
};
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface MockTournament {
  id: number;
  name: string;
  prizePool: string;
  teams: number;
  status: "live" | "upcoming" | "ended";
  date: string;
}

function StatusBadge({ status }: { status: MockTournament["status"] }) {
  if (status === "live") return <span className="live-badge">LIVE</span>;
  if (status === "upcoming")
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-violet-900/60 text-violet-300 border border-violet-700/40">
        Upcoming
      </span>
    );
  return (
    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-500">
      Ended
    </span>
  );
}

interface Props {
  game: Omit<GameConfig, "icon">;
  stats: {
    activeTournaments: number;
    itemsInMarket: number;
    activePredictions: number;
    streamers: number;
  };
  tournaments: MockTournament[];
}

export default function GameDetailClient({ game, stats, tournaments }: Props) {
  const { t } = useLanguage();
  const FallbackIcon = GAME_ICON_MAP[game.slug];

  const quickLinks: { icon: LucideIcon; label: string; description: string; href: string }[] = [
    {
      icon: Trophy,
      label: t("gameDetail.qlTournamentLabel"),
      description: t("gameDetail.qlTournamentDesc"),
      href: `/tournament?game=${game.slug}`,
    },
    {
      icon: TrendingUp,
      label: t("gameDetail.qlMarketLabel"),
      description: t("gameDetail.qlMarketDesc"),
      href: `/marketplace?game=${game.slug}`,
    },
    {
      icon: Target,
      label: t("gameDetail.qlPredictLabel"),
      description: t("gameDetail.qlPredictDesc"),
      href: `/predictions?game=${game.slug}`,
    },
    {
      icon: ClipboardList,
      label: t("gameDetail.qlPatchLabel"),
      description: t("gameDetail.qlPatchDesc"),
      href: `/patch-notes?game=${game.slug}`,
    },
  ];

  const statItems: { label: string; value: string | number; icon: LucideIcon }[] = [
    { label: t("gameDetail.statActiveTournaments"), value: stats.activeTournaments, icon: Trophy },
    { label: t("gameDetail.statItemsInMarket"), value: stats.itemsInMarket.toLocaleString(), icon: Package },
    { label: t("gameDetail.statActivePredictions"), value: stats.activePredictions, icon: Target },
    { label: t("gameDetail.statStreamersOnline"), value: stats.streamers.toLocaleString(), icon: Radio },
  ];

  return (
    <main className="min-h-screen bg-gray-950">
      {/* Hero section */}
      <div style={{ position: "relative", overflow: "hidden", borderBottom: "1px solid #1f2937" }}>
        {game.bannerUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={game.bannerUrl}
            alt=""
            style={{
              position: "absolute", inset: 0,
              width: "100%", height: "100%",
              objectFit: "cover", opacity: 0.2,
            }}
          />
        )}
        <div className={`absolute inset-0 bg-gradient-to-b ${game.bgColor}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 py-12">
          {/* Back link */}
          <Link
            href="/games"
            className="inline-flex items-center gap-1.5 text-gray-400 hover:text-gray-200 text-sm mb-6 transition-colors"
          >
            ← {t("gameDetail.backToHub")}
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Icon / Emoji */}
            {game.iconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={game.iconUrl}
                alt={`${game.name} icon`}
                style={{
                  width: 80, height: 80,
                  borderRadius: 16, objectFit: "cover",
                  border: "2px solid rgba(75,85,99,0.5)",
                  boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
                  flexShrink: 0,
                }}
              />
            ) : FallbackIcon ? (
              <span className="drop-shadow-lg flex-shrink-0 text-white">
                <FallbackIcon size={72} strokeWidth={1.5} />
              </span>
            ) : null}

            {/* Title block */}
            <div className="flex flex-col gap-2">
              <h1 className={`text-4xl font-extrabold ${game.color}`}>{game.name}</h1>
              <div className="flex flex-wrap gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-full border font-semibold ${game.color} ${game.borderColor} bg-gray-900/60`}>
                  {game.shortName}
                </span>
                {game.platforms.includes("pc") && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-gray-800 text-gray-400 border border-gray-700 inline-flex items-center gap-1">
                    <Monitor className="w-3 h-3" /> {t("gameDetail.platformPC")}
                  </span>
                )}
                {game.platforms.includes("mobile") && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-gray-800 text-gray-400 border border-gray-700 inline-flex items-center gap-1">
                    <Smartphone className="w-3 h-3" /> {t("gameDetail.platformMobile")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col gap-10">
        {/* Quick Links */}
        <section>
          <h2 className="text-base font-bold text-gray-200 mb-4">{t("gameDetail.quickLinks")}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {quickLinks.map((link, i) => (
              <Reveal key={link.href} delay={i * 60}>
                <Link
                  href={link.href}
                  className={`card group flex flex-col gap-2 transition-all duration-200 hover:scale-[1.03] hover:border-opacity-80 ${game.borderColor}`}
                >
                  <link.icon className={`w-6 h-6 ${game.color}`} />
                  <span className={`font-bold text-sm ${game.color}`}>{link.label}</span>
                  <span className="text-xs text-gray-500 leading-snug">{link.description}</span>
                  <span className="text-gray-600 group-hover:text-gray-400 text-xs transition-colors mt-auto">
                    {t("gameDetail.viewEntry")} →
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Stats */}
        <section>
          <h2 className="text-base font-bold text-gray-200 mb-4">{t("gameDetail.overview")}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {statItems.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 60} className="card flex flex-col gap-1">
                <stat.icon className={`w-5 h-5 ${game.color}`} />
                <span className={`text-2xl font-extrabold ${game.color}`}>{stat.value}</span>
                <span className="text-xs text-gray-500">{stat.label}</span>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Recent Tournaments */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-200">{t("gameDetail.recentTournaments")}</h2>
            <Link
              href={`/tournament?game=${game.slug}`}
              className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
            >
              {t("common.viewAll")} →
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {tournaments.map((tourney, i) => (
              <Reveal
                key={tourney.id}
                delay={i * 70}
                className={`card flex flex-col sm:flex-row sm:items-center gap-3 border ${game.borderColor}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-sm text-gray-100 truncate">{tourney.name}</span>
                    <StatusBadge status={tourney.status} />
                  </div>
                  <div className="flex gap-3 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1"><Calendar className="w-3 h-3" /> {tourney.date}</span>
                    <span className="inline-flex items-center gap-1"><Users className="w-3 h-3" /> {tourney.teams} {t("gameDetail.teamsUnit")}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="badge-premium">{tourney.prizePool}</span>
                  <Link
                    href={`/tournament?game=${game.slug}`}
                    className="btn-primary text-xs py-1.5 px-3"
                  >
                    {t("gameDetail.viewDetail")}
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
