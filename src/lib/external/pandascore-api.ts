/**
 * PandaScore Esports API
 * Source: https://developers.pandascore.co
 *
 * ใช้สำหรับ:
 * - ดึงตารางแข่ง VALORANT, LoL, CS2, Dota 2
 * - ดึงผลการแข่งแบบ Live Score
 * - ดึงสถิติทีมย้อนหลัง (Win Rate, Head-to-Head)
 *
 * API Key: ขอฟรีที่ https://pandascore.co (มี free tier)
 */

const BASE_URL = "https://api.pandascore.co";
const API_TOKEN = process.env.PANDASCORE_API_KEY ?? "";

async function pandaFetch(path: string, params: Record<string, string> = {}) {
  const qs = new URLSearchParams({ token: API_TOKEN, ...params }).toString();
  const res = await fetch(`${BASE_URL}${path}?${qs}`, {
    headers: { "Accept": "application/json" },
  });

  if (!res.ok) throw new Error(`PandaScore API ${res.status}: ${path}`);
  return res.json();
}

export interface PandaMatch {
  id: number;
  name: string;
  status: "not_started" | "running" | "finished" | "canceled";
  begin_at: string | null;
  end_at: string | null;
  game: { name: string; slug: string };
  tournament: { name: string; id: number };
  opponents: Array<{
    opponent: {
      id: number;
      name: string;
      image_url: string | null;
      slug: string;
    };
    type: "Team";
  }>;
  results: Array<{ score: number; team_id: number }>;
  winner_id: number | null;
  live?: {
    opens_at: string;
    supported: boolean;
    url: string | null;
  };
  streams_list: Array<{
    language: string;
    raw_url: string;
    main: boolean;
  }>;
}

export interface PandaTeamStats {
  team: { id: number; name: string; image_url: string | null };
  wins: number;
  losses: number;
  matches_count: number;
  win_rate: number;
}

/**
 * ดึงแมตช์ที่กำลังจะมาถึง (upcoming) ของเกมที่ระบุ
 */
export async function getUpcomingMatches(
  game: "valorant" | "league-of-legends" | "cs-go" | "dota-2",
  limit = 10
): Promise<PandaMatch[]> {
  return pandaFetch(`/${game}/matches/upcoming`, {
    per_page: String(limit),
    sort: "begin_at",
    "filter[status]": "not_started",
  });
}

/**
 * ดึงแมตช์ที่กำลังแข่งอยู่ (live)
 */
export async function getLiveMatches(
  game: "valorant" | "league-of-legends" | "cs-go" | "dota-2"
): Promise<PandaMatch[]> {
  return pandaFetch(`/${game}/matches/running`);
}

/**
 * ดึงผลแมตช์ล่าสุด
 */
export async function getRecentMatches(
  game: "valorant" | "league-of-legends" | "cs-go" | "dota-2",
  limit = 10
): Promise<PandaMatch[]> {
  return pandaFetch(`/${game}/matches/past`, {
    per_page: String(limit),
    sort: "-end_at",
  });
}

/**
 * ดึงสถิติของทีม
 */
export async function getTeamStats(teamId: number): Promise<PandaTeamStats> {
  return pandaFetch(`/teams/${teamId}/stats`);
}

/**
 * ดึงข้อมูลแมตช์เดียวพร้อมรายละเอียด
 */
export async function getMatch(matchId: number): Promise<PandaMatch> {
  return pandaFetch(`/matches/${matchId}`);
}

/**
 * Sync แมตช์จาก PandaScore เข้า DB (เรียกจาก cron job)
 */
export async function syncUpcomingMatchesToDB(
  games: Array<"valorant" | "league-of-legends" | "cs-go" | "dota-2">
) {
  const { prisma } = await import("../prisma");

  for (const game of games) {
    try {
      const matches = await getUpcomingMatches(game, 20);

      for (const m of matches) {
        const team1 = m.opponents[0]?.opponent;
        const team2 = m.opponents[1]?.opponent;
        if (!team1 || !team2) continue;

        const streamUrl = m.streams_list.find((s) => s.main)?.raw_url
          ?? m.streams_list[0]?.raw_url
          ?? null;

        await prisma.esportsMatch.upsert({
          where: { externalId: String(m.id) },
          update: {
            status: m.status === "running" ? "live"
              : m.status === "finished" ? "finished"
              : "scheduled",
            team1Score: m.results.find((r) => r.team_id === team1.id)?.score ?? null,
            team2Score: m.results.find((r) => r.team_id === team2.id)?.score ?? null,
            winnerId: m.winner_id ? String(m.winner_id) : null,
            winnerName: m.winner_id === team1.id ? team1.name
              : m.winner_id === team2.id ? team2.name
              : null,
            completedAt: m.end_at ? new Date(m.end_at) : null,
            streamUrl,
          },
          create: {
            externalId: String(m.id),
            game: m.game.name,
            tournament: m.tournament.name,
            team1Name: team1.name,
            team1Logo: team1.image_url,
            team2Name: team2.name,
            team2Logo: team2.image_url,
            status: "scheduled",
            scheduledAt: m.begin_at ? new Date(m.begin_at) : null,
            streamUrl,
          },
        });
      }
    } catch (err) {
      console.error(`PandaScore sync error (${game}):`, err);
    }
  }
}
