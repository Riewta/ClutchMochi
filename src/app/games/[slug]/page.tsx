import { notFound } from "next/navigation";
import { getGame, GAMES, GameConfig } from "@/lib/games";
import GameDetailClient from "./GameDetailClient";

// ─── Static params ───────────────────────────────────────────────────────────

export function generateStaticParams() {
  return GAMES.map((game) => ({ slug: game.slug }));
}

// ─── Mock data helpers ────────────────────────────────────────────────────────

interface MockTournament {
  id: number;
  name: string;
  prizePool: string;
  teams: number;
  status: "live" | "upcoming" | "ended";
  date: string;
}

function getMockStats(slug: string) {
  // Deterministic mock values based on slug length so each game looks unique
  const seed = slug.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return {
    activeTournaments: (seed % 8) + 2,
    itemsInMarket: ((seed * 7) % 900) + 100,
    activePredictions: (seed % 12) + 3,
    streamers: ((seed * 3) % 500) + 50,
  };
}

function getMockTournaments(game: GameConfig): MockTournament[] {
  return [
    {
      id: 1,
      name: `${game.shortName} Champions Cup 2025`,
      prizePool: "฿50,000",
      teams: 16,
      status: "live",
      date: "2025-06-10",
    },
    {
      id: 2,
      name: `${game.shortName} Open Series #3`,
      prizePool: "฿20,000",
      teams: 32,
      status: "upcoming",
      date: "2025-06-20",
    },
    {
      id: 3,
      name: `${game.shortName} Invitational`,
      prizePool: "฿10,000",
      teams: 8,
      status: "ended",
      date: "2025-05-28",
    },
  ];
}

// ─── Page ────────────────────────────────────────────────────────────────────

interface Props {
  params: { slug: string };
}

export default function GamePage({ params }: Props) {
  const game = getGame(params.slug);
  if (!game) notFound();

  const stats = getMockStats(game.slug);
  const tournaments = getMockTournaments(game);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { icon: _icon, ...gameData } = game;
  return <GameDetailClient game={gameData} stats={stats} tournaments={tournaments} />;
}
