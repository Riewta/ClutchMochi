/**
 * SSE Endpoint — Tournament Live Updates
 * ส่งอัปเดต bracket, match status, vote % แบบ real-time
 *
 * Usage: const es = new EventSource('/api/sse/tournament/[id]')
 * es.addEventListener('match_update', e => ...)
 * es.addEventListener('bracket_update', e => ...)
 */

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const tournamentId = params.id;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
        controller.enqueue(encoder.encode(msg));
      };

      // ส่ง initial state
      const tournament = await prisma.tournament.findUnique({
        where: { id: tournamentId },
        include: {
          matches: {
            orderBy: [{ round: "asc" }, { matchNumber: "asc" }],
            include: {
              _count: { select: { predictions: true } },
              predictions: { select: { teamId: true } },
            },
          },
        },
      });

      if (!tournament) {
        send("error", { message: "Tournament not found" });
        controller.close();
        return;
      }

      // แปลง matches พร้อม vote stats
      const enrichMatches = (matches: typeof tournament.matches) =>
        matches.map((m) => {
          const total = m.predictions.length;
          const t1 = m.predictions.filter((p) => p.teamId === m.team1Id).length;
          return {
            id: m.id,
            round: m.round,
            matchNumber: m.matchNumber,
            team1Id: m.team1Id,
            team2Id: m.team2Id,
            winnerId: m.winnerId,
            status: m.status,
            team1Score: m.team1Score,
            team2Score: m.team2Score,
            scheduledAt: m.scheduledAt,
            votes: {
              total,
              team1: t1,
              team2: total - t1,
              team1Pct: total ? Math.round((t1 / total) * 100) : 50,
              team2Pct: total ? Math.round(((total - t1) / total) * 100) : 50,
            },
          };
        });

      send("initial", {
        tournament: {
          id: tournament.id,
          name: tournament.name,
          status: tournament.status,
          format: tournament.format,
        },
        matches: enrichMatches(tournament.matches),
      });

      // heartbeat ทุก 25 วินาที (ป้องกัน connection timeout)
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": heartbeat\n\n"));
        } catch {
          clearInterval(heartbeat);
          clearInterval(poll);
        }
      }, 25_000);

      // poll DB ทุก 5 วินาที แล้วส่ง diff
      let lastMatchData = JSON.stringify(enrichMatches(tournament.matches));

      const poll = setInterval(async () => {
        try {
          const fresh = await prisma.match.findMany({
            where: { tournamentId },
            orderBy: [{ round: "asc" }, { matchNumber: "asc" }],
            include: {
              predictions: { select: { teamId: true } },
            },
          });

          const freshData = enrichMatches(fresh as any);
          const freshStr = JSON.stringify(freshData);

          if (freshStr !== lastMatchData) {
            lastMatchData = freshStr;
            send("bracket_update", { matches: freshData });
          }

          // ตรวจสอบ tournament status
          const t = await prisma.tournament.findUnique({
            where: { id: tournamentId },
            select: { status: true, champion: true },
          });
          if (t?.status === "completed") {
            send("tournament_completed", { champion: t.champion });
            clearInterval(heartbeat);
            clearInterval(poll);
            controller.close();
          }
        } catch {
          clearInterval(heartbeat);
          clearInterval(poll);
        }
      }, 5_000);

      // cleanup เมื่อ client disconnect
      req.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        clearInterval(poll);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no", // Nginx buffering off
    },
  });
}
