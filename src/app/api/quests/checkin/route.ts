import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const isPremium = (session.user as any).subscriptionTier === "premium";

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const now = new Date();
  const lastCheckin = user.lastCheckin;

  // Check if already checked in today
  if (lastCheckin) {
    const lastDate = new Date(lastCheckin);
    if (
      lastDate.getFullYear() === now.getFullYear() &&
      lastDate.getMonth() === now.getMonth() &&
      lastDate.getDate() === now.getDate()
    ) {
      return NextResponse.json({ error: "เช็คอินแล้ววันนี้" }, { status: 400 });
    }
  }

  // Calculate streak
  let newStreak = 1;
  if (lastCheckin) {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const lastDate = new Date(lastCheckin);
    if (
      lastDate.getFullYear() === yesterday.getFullYear() &&
      lastDate.getMonth() === yesterday.getMonth() &&
      lastDate.getDate() === yesterday.getDate()
    ) {
      newStreak = user.streak + 1;
    }
  }

  // Base points + streak bonus
  const basePoints = 50;
  const streakBonus = Math.min(newStreak * 10, 200);
  const multiplier = isPremium ? 2 : 1;
  const totalPoints = (basePoints + streakBonus) * multiplier;

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      lastCheckin: now,
      streak: newStreak,
      loyaltyPoints: { increment: totalPoints },
      xp: { increment: 20 },
    },
  });

  return NextResponse.json({
    streak: newStreak,
    pointsEarned: totalPoints,
    totalPoints: updated.loyaltyPoints,
  });
}
