import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { rateLimitRequest, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

const SPIN_COST = 50; // points

const REWARDS = [
  { label: "50 แต้ม", points: 50, weight: 30 },
  { label: "100 แต้ม", points: 100, weight: 25 },
  { label: "200 แต้ม", points: 200, weight: 15 },
  { label: "500 แต้ม", points: 500, weight: 10 },
  { label: "1,000 แต้ม", points: 1000, weight: 5 },
  { label: "โค้ดส่วนลด 10%", points: 0, weight: 8 },
  { label: "XP x2 (1 วัน)", points: 0, weight: 5 },
  { label: "ฟรีสปิน!", points: 0, weight: 2 },
];

function weightedRandom() {
  const total = REWARDS.reduce((sum, r) => sum + r.weight, 0);
  let rand = Math.random() * total;
  for (const reward of REWARDS) {
    rand -= reward.weight;
    if (rand <= 0) return reward;
  }
  return REWARDS[0];
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const isPremium = (session.user as any).subscriptionTier === "premium";
  const rl = rateLimitRequest(req, RATE_LIMITS.SPIN, userId);
  if (!rl.success) return rateLimitResponse(rl);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Premium gets 1 free spin/day; free users pay 50 points
  let cost = SPIN_COST;
  if (isPremium) {
    // Check if free spin already used today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const freeSpin = await prisma.spinHistory.findFirst({
      where: { userId, createdAt: { gte: todayStart } },
    });
    if (!freeSpin) cost = 0;
  }

  if (user.loyaltyPoints < cost) {
    return NextResponse.json({ error: `แต้มไม่พอ (ต้องการ ${cost} แต้ม)` }, { status: 400 });
  }

  const reward = weightedRandom();

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        loyaltyPoints: { increment: reward.points - cost },
      },
    }),
    prisma.spinHistory.create({
      data: { userId, reward: reward.label, points: reward.points },
    }),
  ]);

  return NextResponse.json({ reward: reward.label, points: reward.points, cost });
}
