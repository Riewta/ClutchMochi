/**
 * Esports Matches API
 * ดึงแมตช์จาก PandaScore (ผ่าน DB ที่ sync มาแล้ว)
 * สำหรับระบบทายผล (Pick'em)
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") ?? "scheduled"; // scheduled | live | finished
  const game = searchParams.get("game");
  const limit = parseInt(searchParams.get("limit") ?? "10");

  const where: Record<string, unknown> = { status };
  if (game) where.game = { contains: game };

  const matches = await prisma.esportsMatch.findMany({
    where,
    orderBy: { scheduledAt: "asc" },
    take: limit,
    include: {
      _count: { select: { predictions: true } },
      predictions: {
        select: { predictedTeam: true },
      },
    },
  });

  // คำนวณเปอร์เซ็นต์ประชามติ (Community Vote %)
  const enriched = matches.map((match) => {
    const totalVotes = match.predictions.length;
    const team1Votes = match.predictions.filter((p) => p.predictedTeam === "team1").length;
    const team2Votes = totalVotes - team1Votes;

    return {
      id: match.id,
      externalId: match.externalId,
      game: match.game,
      tournament: match.tournament,
      team1Name: match.team1Name,
      team1Logo: match.team1Logo,
      team2Name: match.team2Name,
      team2Logo: match.team2Logo,
      team1Score: match.team1Score,
      team2Score: match.team2Score,
      winnerId: match.winnerId,
      winnerName: match.winnerName,
      status: match.status,
      scheduledAt: match.scheduledAt,
      completedAt: match.completedAt,
      streamUrl: match.streamUrl,
      voteStats: {
        totalVotes,
        team1Votes,
        team2Votes,
        team1Percent: totalVotes ? Math.round((team1Votes / totalVotes) * 100) : 50,
        team2Percent: totalVotes ? Math.round((team2Votes / totalVotes) * 100) : 50,
      },
    };
  });

  return NextResponse.json(enriched);
}
