/**
 * Admin: ตัดสินผลแมตช์ที่ Disputed
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const { winnerId, result } = body ?? {};

  if (result !== "void" && result !== "win") {
    return NextResponse.json({ error: 'result must be "win" or "void"' }, { status: 400 });
  }

  const matchId = params.id;

  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: { tournament: true },
  });

  if (!match) return NextResponse.json({ error: "Match not found" }, { status: 404 });

  if (match.status === "completed") {
    return NextResponse.json({ error: "Match is already resolved — voiding it first is required to re-resolve" }, { status: 409 });
  }

  if (result === "void") {
    // ยกเลิกแมตช์ — รีเซ็ตเป็น scheduled
    await prisma.match.update({
      where: { id: matchId },
      data: { status: "scheduled", winnerId: null, screenshotUrl: null },
    });
    return NextResponse.json({ success: true, action: "voided" });
  }

  // result === "win" — winnerId must be one of the two teams actually in this match
  if (
    typeof winnerId !== "string" ||
    !winnerId ||
    (winnerId !== match.team1Id && winnerId !== match.team2Id)
  ) {
    return NextResponse.json(
      { error: "winnerId must match team1Id or team2Id of this match" },
      { status: 400 }
    );
  }

  // ตัดสินผล
  await prisma.$transaction(async (tx) => {
    // อัปเดต match
    await tx.match.update({
      where: { id: matchId },
      data: {
        status: "completed",
        winnerId,
        completedAt: new Date(),
      },
    });

    // ตรวจสอบ prediction outcomes
    const predictions = await tx.prediction.findMany({
      where: { matchId },
    });

    // อัปเดตผล prediction + แจกแต้ม
    for (const pred of predictions) {
      const isCorrect = pred.teamId === winnerId;
      const points = isCorrect ? 50 : 0;
      await tx.prediction.update({
        where: { id: pred.id },
        data: { result: isCorrect ? "correct" : "incorrect", pointsEarned: points },
      });
      if (isCorrect) {
        await tx.user.update({
          where: { id: pred.userId },
          data: { loyaltyPoints: { increment: points }, xp: { increment: 25 } },
        });
      }
    }

    // Advance winner ไปรอบถัดไปใน bracket
    const nextMatchNumber = Math.ceil(match.matchNumber / 2);
    const nextRound = match.round + 1;
    const isTeam1Slot = match.matchNumber % 2 !== 0;

    const nextMatch = await tx.match.findFirst({
      where: {
        tournamentId: match.tournamentId,
        round: nextRound,
        matchNumber: nextMatchNumber,
      },
    });

    if (nextMatch) {
      await tx.match.update({
        where: { id: nextMatch.id },
        data: isTeam1Slot
          ? { team1Id: winnerId }
          : { team2Id: winnerId },
      });
    } else {
      // ไม่มีรอบถัดไป = นี่คือ Final, ผู้ชนะเป็นแชมป์
      await tx.tournament.update({
        where: { id: match.tournamentId },
        data: { status: "completed", champion: winnerId },
      });
    }
  });

  return NextResponse.json({ success: true, action: "resolved", winnerId });
}
