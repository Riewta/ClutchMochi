/**
 * SSE Endpoint — Live Vote % สำหรับ Pick'em
 * อัปเดตเปอร์เซ็นต์ประชามติแบบ real-time
 */

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const matchIds = searchParams.get("matchIds")?.split(",") ?? [];

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        } catch { /* closed */ }
      };

      const getVoteStats = async (ids: string[]) => {
        const matches = await prisma.esportsMatch.findMany({
          where: { id: { in: ids } },
          include: {
            predictions: { select: { predictedTeam: true } },
          },
        });

        return matches.map((m) => {
          const total = m.predictions.length;
          const t1 = m.predictions.filter((p) => p.predictedTeam === "team1").length;
          return {
            matchId: m.id,
            team1Name: m.team1Name,
            team2Name: m.team2Name,
            status: m.status,
            votes: {
              total,
              team1Pct: total ? Math.round((t1 / total) * 100) : 50,
              team2Pct: total ? Math.round(((total - t1) / total) * 100) : 50,
            },
          };
        });
      };

      // Initial send
      const initial = await getVoteStats(matchIds);
      send("vote_update", initial);

      const heartbeat = setInterval(() => {
        try { controller.enqueue(encoder.encode(": heartbeat\n\n")); }
        catch { clearInterval(heartbeat); clearInterval(poll); }
      }, 25_000);

      let lastData = JSON.stringify(initial);

      // Poll ทุก 3 วินาที
      const poll = setInterval(async () => {
        try {
          const fresh = await getVoteStats(matchIds);
          const freshStr = JSON.stringify(fresh);
          if (freshStr !== lastData) {
            lastData = freshStr;
            send("vote_update", fresh);
          }
        } catch {
          clearInterval(heartbeat);
          clearInterval(poll);
        }
      }, 3_000);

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
      "X-Accel-Buffering": "no",
    },
  });
}
