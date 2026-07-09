"use client";

import { useState } from "react";
import {
  Trophy,
  Users,
  Clock,
  Crown,
  Zap,
  ChevronRight,
  Shield,
  Award,
  Swords,
  Target,
  Bomb,
  Wand2,
  Medal,
  type LucideIcon,
} from "lucide-react";
import GameFilterBar from "@/components/GameFilterBar";
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// ─── Types ────────────────────────────────────────────────────────────────────

type TournamentStatus = "รับสมัคร" | "กำลังแข่ง" | "จบแล้ว";
type FilterTab = "ทั้งหมด" | TournamentStatus;

interface Tournament {
  id: number;
  game: string;
  name: string;
  format: "Single Elimination" | "Double Elimination";
  prizePool: string;
  slotsUsed: number;
  slotsTotal: number;
  startDate: string;
  status: TournamentStatus;
  isPremium: boolean;
  gameIcon: LucideIcon;
}

interface Champion {
  rank: number;
  team: string;
  game: string;
  prize: string;
  date: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const TOURNAMENTS: Tournament[] = [
  {
    id: 1,
    game: "VALORANT",
    name: "Clutch Mochi Open #12",
    format: "Single Elimination",
    prizePool: "฿5,000",
    slotsUsed: 14,
    slotsTotal: 16,
    startDate: "2026-06-07",
    status: "รับสมัคร",
    isPremium: false,
    gameIcon: Target,
  },
  {
    id: 2,
    game: "League of Legends",
    name: "LoL Summer Clash",
    format: "Double Elimination",
    prizePool: "฿12,000",
    slotsUsed: 8,
    slotsTotal: 16,
    startDate: "2026-06-10",
    status: "รับสมัคร",
    isPremium: true,
    gameIcon: Swords,
  },
  {
    id: 3,
    game: "VALORANT",
    name: "Friday Night Frag",
    format: "Single Elimination",
    prizePool: "฿2,500",
    slotsUsed: 16,
    slotsTotal: 16,
    startDate: "2026-06-04",
    status: "กำลังแข่ง",
    isPremium: false,
    gameIcon: Target,
  },
  {
    id: 4,
    game: "CS2",
    name: "CS2 Invitational",
    format: "Double Elimination",
    prizePool: "฿8,000",
    slotsUsed: 12,
    slotsTotal: 16,
    startDate: "2026-06-05",
    status: "กำลังแข่ง",
    isPremium: true,
    gameIcon: Bomb,
  },
  {
    id: 5,
    game: "Dota 2",
    name: "Dota 2 Weekend War",
    format: "Single Elimination",
    prizePool: "฿3,000",
    slotsUsed: 16,
    slotsTotal: 16,
    startDate: "2026-05-28",
    status: "จบแล้ว",
    isPremium: false,
    gameIcon: Wand2,
  },
  {
    id: 6,
    game: "VALORANT",
    name: "Mochi Cup Season 3",
    format: "Double Elimination",
    prizePool: "฿20,000",
    slotsUsed: 16,
    slotsTotal: 16,
    startDate: "2026-05-15",
    status: "จบแล้ว",
    isPremium: true,
    gameIcon: Target,
  },
];

const HALL_OF_FAME: Champion[] = [
  { rank: 1, team: "NightOwl Esports", game: "VALORANT", prize: "฿20,000", date: "พ.ค. 2026" },
  { rank: 2, team: "Phantom Raiders", game: "CS2", prize: "฿8,000", date: "เม.ย. 2026" },
  { rank: 3, team: "GG Warriors", game: "LoL", prize: "฿12,000", date: "มี.ค. 2026" },
];

// Bracket mock data (ongoing tournament #3 "Friday Night Frag")
const BRACKET_QF = [
  { team1: "NightOwl", team2: "ShadowClan", winner: "NightOwl" },
  { team1: "Phantom5", team2: "CritZone", winner: "Phantom5" },
  { team1: "GG Squad", team2: "AimGods", winner: "GG Squad" },
  { team1: "FragKings", team2: "TurboGG", winner: null },
];
const BRACKET_SF = [
  { team1: "NightOwl", team2: "Phantom5", winner: null },
  { team1: "GG Squad", team2: "TBD", winner: null },
];

// ─── Helper Components ────────────────────────────────────────────────────────

// Canonical Thai status values stay as internal keys; only the displayed label is translated.
const STATUS_LABEL_KEY: Record<TournamentStatus, string> = {
  รับสมัคร: "filterRegistering",
  กำลังแข่ง: "filterOngoing",
  จบแล้ว: "filterEnded",
};

function StatusBadge({ status }: { status: TournamentStatus }) {
  const { t } = useLanguage();
  const styles: Record<TournamentStatus, string> = {
    รับสมัคร: "bg-green-900/60 text-green-400 border border-green-700",
    กำลังแข่ง: "bg-violet-900/60 text-violet-300 border border-violet-700 animate-pulse",
    จบแล้ว: "bg-gray-800 text-gray-400 border border-gray-700",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${styles[status]}`}>
      {t(`tournament.${STATUS_LABEL_KEY[status]}`)}
    </span>
  );
}

function TournamentCard({ tournament }: { tournament: Tournament }) {
  const { t } = useLanguage();
  const fillPct = Math.round((tournament.slotsUsed / tournament.slotsTotal) * 100);

  return (
    <div className="card flex flex-col gap-3 hover:border-violet-700 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <tournament.gameIcon className="w-6 h-6 text-gray-300" />
          <div>
            <p className="text-xs text-gray-400">{tournament.game}</p>
            <p className="font-semibold text-white text-sm leading-tight">{tournament.name}</p>
          </div>
        </div>
        {tournament.isPremium && (
          <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-900/60 text-amber-400 border border-amber-700 flex-shrink-0">
            <Crown size={11} /> Premium
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-gray-400">
        <span className="flex items-center gap-1">
          <Shield size={11} /> {tournament.format}
        </span>
        <span className="flex items-center gap-1">
          <Trophy size={11} className="text-amber-400" /> {tournament.prizePool}
        </span>
        <span className="flex items-center gap-1">
          <Clock size={11} /> {tournament.startDate}
        </span>
      </div>

      {/* Slot bar */}
      <div>
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span className="flex items-center gap-1"><Users size={11} /> {t("tournament.teamsUnit")}</span>
          <span>{tournament.slotsUsed}/{tournament.slotsTotal}</span>
        </div>
        <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-violet-500 rounded-full transition-all"
            style={{ width: `${fillPct}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between mt-auto pt-1">
        <StatusBadge status={tournament.status} />
        {tournament.status === "รับสมัคร" && (
          <button className="btn-primary text-xs px-3 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white transition-colors">
            {t("tournament.registerNow")}
          </button>
        )}
        {tournament.status === "กำลังแข่ง" && (
          <button className="text-xs px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-violet-300 border border-gray-700 transition-colors flex items-center gap-1">
            {t("tournament.bracket")} <ChevronRight size={12} />
          </button>
        )}
        {tournament.status === "จบแล้ว" && (
          <button className="text-xs px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 border border-gray-700 transition-colors">
            {t("tournament.results")}
          </button>
        )}
      </div>
    </div>
  );
}

function BracketMatch({
  team1,
  team2,
  winner,
}: {
  team1: string;
  team2: string;
  winner: string | null;
}) {
  return (
    <div className="flex flex-col gap-1 w-36">
      <div
        className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
          winner === team1
            ? "bg-violet-900/50 border-violet-600 text-violet-200 font-semibold"
            : "bg-gray-800 border-gray-700 text-gray-300"
        }`}
      >
        {team1}
      </div>
      <div
        className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
          winner === team2
            ? "bg-violet-900/50 border-violet-600 text-violet-200 font-semibold"
            : winner !== null
            ? "bg-gray-800/40 border-gray-700/40 text-gray-500"
            : "bg-gray-800 border-gray-700 text-gray-300"
        }`}
      >
        {team2}
      </div>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

const FILTER_TABS: FilterTab[] = ["ทั้งหมด", "รับสมัคร", "กำลังแข่ง", "จบแล้ว"];

const TAB_LABEL_KEY: Record<FilterTab, string> = {
  ทั้งหมด: "filterAll",
  รับสมัคร: "filterRegistering",
  กำลังแข่ง: "filterOngoing",
  จบแล้ว: "filterEnded",
};

// Map game slug → display name ที่ใช้ใน mock data
const SLUG_TO_NAME: Record<string, string> = {
  valorant: "VALORANT", cs2: "CS2", lol: "League of Legends",
  dota2: "Dota 2", rov: "RoV", apex: "Apex Legends",
};

export default function TournamentPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<FilterTab>("ทั้งหมด");
  const [selectedGame, setSelectedGame] = useState<string | null>(null);

  const filtered = TOURNAMENTS.filter((tourney) => {
    const statusOk = activeTab === "ทั้งหมด" || tourney.status === activeTab;
    const gameOk = !selectedGame || tourney.game === (SLUG_TO_NAME[selectedGame] ?? selectedGame);
    return statusOk && gameOk;
  });

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
            <Trophy className="text-amber-400" size={30} />
            {t("tournament.title")}
          </h1>
          <p className="text-gray-400 mt-1">{t("tournament.subtitle")}</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-sm text-white transition-colors">
            <Users size={15} /> {t("tournament.createTeam")}
          </button>
          <button className="btn-primary flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm text-white transition-colors">
            <Zap size={15} /> {t("tournament.soloQueue")}
          </button>
        </div>
      </div>

      {/* ── Game Filter ── */}
      <GameFilterBar
        selectedGame={selectedGame}
        onSelect={setSelectedGame}
        showAll
      />

      {/* ── Status Filter Tabs ── */}
      <div className="flex gap-2 flex-wrap">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab
                ? "bg-violet-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white border border-gray-700"
            }`}
          >
            {t(`tournament.${TAB_LABEL_KEY[tab]}`)}
            {tab !== "ทั้งหมด" && (
              <span className="ml-2 text-xs opacity-70">
                ({TOURNAMENTS.filter((x) => x.status === tab).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Tournament Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((tourney, i) => (
          <Reveal key={tourney.id} delay={(i % 3) * 60} distance={12}>
            <TournamentCard tournament={tourney} />
          </Reveal>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-12 text-gray-500">
            {t("tournament.noTournaments")}
          </div>
        )}
      </div>

      {/* ── Bracket Viewer ── */}
      <section>
        <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
          <Swords size={20} className="text-violet-400" />
          {t("tournament.bracketViewer")}{" "}
          <span className="text-violet-300">Friday Night Frag</span>
        </h2>
        <p className="text-gray-500 text-sm mb-4">VALORANT · Single Elimination · {t("tournament.filterOngoing")}</p>

        <div className="card overflow-x-auto">
          <div className="flex items-start gap-8 min-w-max">
            {/* Quarter-Finals */}
            <div className="flex flex-col gap-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Quarter-Finals
              </p>
              {BRACKET_QF.map((m, i) => (
                <BracketMatch key={i} team1={m.team1} team2={m.team2} winner={m.winner} />
              ))}
            </div>

            {/* Connector lines visual */}
            <div className="flex flex-col justify-around self-stretch py-8 gap-4 text-gray-700">
              {[0, 1, 2, 3].map((i) => (
                <ChevronRight key={i} size={20} />
              ))}
            </div>

            {/* Semi-Finals */}
            <div className="flex flex-col gap-16 justify-center self-stretch">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider -mb-12">
                Semi-Finals
              </p>
              {BRACKET_SF.map((m, i) => (
                <BracketMatch key={i} team1={m.team1} team2={m.team2} winner={m.winner} />
              ))}
            </div>

            <div className="flex flex-col justify-around self-stretch py-20 gap-4 text-gray-700">
              <ChevronRight size={20} />
            </div>

            {/* Final */}
            <div className="flex flex-col justify-center self-stretch">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
                Final
              </p>
              <BracketMatch team1="TBD" team2="TBD" winner={null} />
              <div className="flex items-center gap-1 mt-3 text-amber-400 text-xs font-medium">
                <Trophy size={13} /> {t("tournament.grandChampion")}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Hall of Fame ── */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Crown size={20} className="text-amber-400" />
          {t("tournament.hallOfFame")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {HALL_OF_FAME.map((c, i) => (
            <Reveal
              key={c.rank}
              delay={i * 70}
              className="card flex items-center gap-4 hover:border-amber-700 transition-colors"
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold shrink-0 ${
                  c.rank === 1
                    ? "bg-amber-900/60 text-amber-400"
                    : c.rank === 2
                    ? "bg-gray-700 text-gray-300"
                    : "bg-orange-900/40 text-orange-400"
                }`}
              >
                <Medal size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white truncate">{c.team}</p>
                <p className="text-xs text-gray-400">
                  {c.game} · {c.date}
                </p>
              </div>
              <div className="text-right">
                <p className="text-amber-400 font-bold text-sm">{c.prize}</p>
                <Award size={13} className="text-gray-500 ml-auto mt-1" />
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
