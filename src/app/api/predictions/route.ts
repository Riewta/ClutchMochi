import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const predictions = await prisma.prediction.findMany({
    where: { userId },
    include: { match: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(predictions);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const { matchId, teamId } = await req.json();

  const existing = await prisma.prediction.findUnique({
    where: { userId_matchId: { userId, matchId } },
  });

  if (existing) {
    // Update prediction
    const updated = await prisma.prediction.update({
      where: { id: existing.id },
      data: { teamId },
    });
    return NextResponse.json(updated);
  }

  const prediction = await prisma.prediction.create({
    data: { userId, matchId, teamId },
  });

  // Award quest progress
  await prisma.questProgress.upsert({
    where: { userId_questId: { userId, questId: "predict_quest" } },
    update: { progress: { increment: 1 } },
    create: { userId, questId: "predict_quest", progress: 1 },
  }).catch(() => null); // Ignore if quest doesn't exist

  return NextResponse.json(prediction, { status: 201 });
}
