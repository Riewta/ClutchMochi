import type { LucideIcon } from "lucide-react";
import {
  Crosshair,
  Bomb,
  Compass,
  Sparkles,
  DoorOpen,
  Swords,
  Shield,
  Grid3x3,
  Smartphone,
  Zap,
  Radar,
  Waves,
} from "lucide-react";

/**
 * Game Config — แหล่งความจริงเดียวสำหรับทุกเกมที่รองรับ
 * เพิ่มเกมใหม่ที่นี่ที่เดียว ทุกหน้าจะรับโดยอัตโนมัติ
 */

export interface GameConfig {
  slug: string;            // URL slug: valorant, cs2, lol
  name: string;            // ชื่อแสดงผล
  shortName: string;       // ชื่อย่อสำหรับ badge
  icon: LucideIcon;        // icon fallback
  color: string;           // Tailwind accent color (text-*)
  bgColor: string;         // bg gradient class
  borderColor: string;     // border color class
  category: "fps" | "moba" | "mobile" | "other";
  platforms: ("pc" | "mobile")[];
  // ─── Image Sources ───────────────────────────────────────────────────────────
  iconUrl?: string;        // Square icon (64×64+) — valorant-api.com, Google Play, etc.
  bannerUrl?: string;      // Landscape banner (460×215) — Steam CDN header.jpg
  // ─── API Identifiers ─────────────────────────────────────────────────────────
  steamAppId?: string;     // Steam App ID → ราคาตลาด + Steam CDN images
  riotGame?: string;       // "val" | "lol" | "tft" → Riot API / Data Dragon
  pandaScoreSlug?: string; // PandaScore esports match data
}

/** Steam header banner URL (460×215) — ใช้ steamAppId ดึงอัตโนมัติ */
export function steamBannerUrl(steamAppId: string): string {
  return `https://cdn.cloudflare.steamstatic.com/steam/apps/${steamAppId}/header.jpg`;
}

/** Riot Data Dragon champion splash (LoL/TFT) */
export function dataDragonUrl(version: string, championName: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${championName}.png`;
}

export const GAMES: GameConfig[] = [
  // ─── FPS / Tactical ─────────────────────────────────────────────────────────
  // ─── FPS ─────────────────────────────────────────────────────────────────────
  {
    slug: "valorant",
    name: "VALORANT",
    shortName: "VAL",
    icon: Crosshair,
    color: "text-red-400",
    bgColor: "from-red-900/40 to-red-950/20",
    borderColor: "border-red-800/40",
    category: "fps",
    platforms: ["pc"],
    iconUrl: "/icons/games/valorant.svg",
    // Ascent map splash (landscape ✅)
    bannerUrl: "https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png",
    riotGame: "val",
    pandaScoreSlug: "valorant",
  },
  {
    slug: "cs2",
    name: "Counter-Strike 2",
    shortName: "CS2",
    icon: Bomb,
    color: "text-yellow-400",
    bgColor: "from-yellow-900/40 to-yellow-950/20",
    borderColor: "border-yellow-800/40",
    category: "fps",
    platforms: ["pc"],
    steamAppId: "730",
    iconUrl: "/icons/games/cs2.svg",
    bannerUrl: "https://cdn.cloudflare.steamstatic.com/steam/apps/730/header.jpg",
    pandaScoreSlug: "cs-go",
  },
  {
    slug: "apex",
    name: "Apex Legends",
    shortName: "APEX",
    icon: Compass,
    color: "text-orange-400",
    bgColor: "from-orange-900/40 to-orange-950/20",
    borderColor: "border-orange-800/40",
    category: "fps",
    platforms: ["pc"],
    steamAppId: "1172470",
    iconUrl: "https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/header.jpg",
    bannerUrl: "https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/header.jpg",
  },
  {
    slug: "overwatch2",
    name: "Overwatch 2",
    shortName: "OW2",
    icon: Sparkles,
    color: "text-orange-300",
    bgColor: "from-orange-800/40 to-orange-950/20",
    borderColor: "border-orange-700/40",
    category: "fps",
    platforms: ["pc"],
    steamAppId: "2357570",
    iconUrl: "https://cdn.cloudflare.steamstatic.com/steam/apps/2357570/header.jpg",
    bannerUrl: "https://cdn.cloudflare.steamstatic.com/steam/apps/2357570/header.jpg",
  },
  {
    slug: "r6",
    name: "Rainbow Six Siege",
    shortName: "R6",
    icon: DoorOpen,
    color: "text-blue-300",
    bgColor: "from-blue-900/40 to-blue-950/20",
    borderColor: "border-blue-800/40",
    category: "fps",
    platforms: ["pc"],
    steamAppId: "359550",
    iconUrl: "https://cdn.cloudflare.steamstatic.com/steam/apps/359550/header.jpg",
    bannerUrl: "https://cdn.cloudflare.steamstatic.com/steam/apps/359550/header.jpg",
    pandaScoreSlug: "r6siege",
  },
  // ─── MOBA ────────────────────────────────────────────────────────────────────
  {
    slug: "lol",
    name: "League of Legends",
    shortName: "LoL",
    icon: Swords,
    color: "text-blue-400",
    bgColor: "from-blue-900/40 to-blue-950/20",
    borderColor: "border-blue-800/40",
    category: "moba",
    platforms: ["pc"],
    // Riot Data Dragon — champion square icon (79×79) เป็น fallback ที่ดี
    iconUrl: "https://ddragon.leagueoflegends.com/cdn/14.24.1/img/champion/Jinx.png",
    // champion/splash เป็น 1215×717 landscape
    bannerUrl: "https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Jinx_0.jpg",
    riotGame: "lol",
    pandaScoreSlug: "league-of-legends",
  },
  {
    slug: "dota2",
    name: "Dota 2",
    shortName: "DOTA",
    icon: Shield,
    color: "text-red-300",
    bgColor: "from-red-900/30 to-red-950/20",
    borderColor: "border-red-800/30",
    category: "moba",
    platforms: ["pc"],
    steamAppId: "570",
    iconUrl: "https://cdn.cloudflare.steamstatic.com/steam/apps/570/header.jpg",
    bannerUrl: "https://cdn.cloudflare.steamstatic.com/steam/apps/570/header.jpg",
    pandaScoreSlug: "dota-2",
  },
  {
    slug: "tft",
    name: "Teamfight Tactics",
    shortName: "TFT",
    icon: Grid3x3,
    color: "text-cyan-400",
    bgColor: "from-cyan-900/40 to-cyan-950/20",
    borderColor: "border-cyan-800/40",
    category: "moba",
    platforms: ["pc", "mobile"],
    iconUrl: "/icons/games/tft.webp",
    riotGame: "tft",
  },
  // ─── Mobile ──────────────────────────────────────────────────────────────────
  {
    slug: "rov",
    name: "RoV (Arena of Valor)",
    shortName: "RoV",
    icon: Smartphone,
    color: "text-green-400",
    bgColor: "from-green-900/40 to-green-950/20",
    borderColor: "border-green-800/40",
    category: "mobile",
    platforms: ["mobile"],
    iconUrl: "/icons/games/rov.jpeg",
  },
  {
    slug: "mlbb",
    name: "Mobile Legends: Bang Bang",
    shortName: "MLBB",
    icon: Zap,
    color: "text-yellow-300",
    bgColor: "from-yellow-900/30 to-yellow-950/20",
    borderColor: "border-yellow-800/30",
    category: "mobile",
    platforms: ["mobile"],
    iconUrl: "/icons/games/mlbb.png",
  },
  {
    slug: "pubg-mobile",
    name: "PUBG Mobile",
    shortName: "PUBGM",
    icon: Radar,
    color: "text-amber-400",
    bgColor: "from-amber-900/40 to-amber-950/20",
    borderColor: "border-amber-800/40",
    category: "mobile",
    platforms: ["mobile"],
    iconUrl: "/icons/games/pubg-mobile.png",
  },
  // ─── Gacha / RPG ─────────────────────────────────────────────────────────────
  {
    slug: "genshin",
    name: "Genshin Impact",
    shortName: "GI",
    icon: Waves,
    color: "text-sky-400",
    bgColor: "from-sky-900/40 to-sky-950/20",
    borderColor: "border-sky-800/40",
    category: "other",
    platforms: ["pc", "mobile"],
    iconUrl: "/icons/games/genshin.png",
  },
  {
    slug: "hsr",
    name: "Honkai: Star Rail",
    shortName: "HSR",
    icon: Sparkles,
    color: "text-purple-400",
    bgColor: "from-purple-900/40 to-purple-950/20",
    borderColor: "border-purple-800/40",
    category: "other",
    platforms: ["pc", "mobile"],
    iconUrl: "/icons/games/hsr.jpg",
  },
];

export const GAME_MAP = new Map(GAMES.map((g) => [g.slug, g]));
export const GAME_BY_NAME = new Map(GAMES.map((g) => [g.name.toLowerCase(), g]));

/** ดึง GameConfig จาก slug */
export function getGame(slug: string): GameConfig | undefined {
  return GAME_MAP.get(slug);
}

/** ดึง GameConfig จาก ชื่อเกม (เช่น "VALORANT") */
export function getGameByName(name: string): GameConfig | undefined {
  return GAME_BY_NAME.get(name.toLowerCase())
    ?? GAMES.find((g) => g.name.toLowerCase().includes(name.toLowerCase()));
}

/** แบ่งตาม category */
export const GAMES_BY_CATEGORY = {
  fps: GAMES.filter((g) => g.category === "fps"),
  moba: GAMES.filter((g) => g.category === "moba"),
  mobile: GAMES.filter((g) => g.category === "mobile"),
  other: GAMES.filter((g) => g.category === "other"),
};
