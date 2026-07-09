import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get("itemId");
  if (!itemId) return NextResponse.json({ error: "itemId required" }, { status: 400 });

  const isPremium = (session?.user as any)?.subscriptionTier === "premium";
  const daysBack = isPremium ? 365 : 3;
  const since = new Date();
  since.setDate(since.getDate() - daysBack);

  const history = await prisma.priceHistory.findMany({
    where: { itemId, date: { gte: since } },
    orderBy: { date: "asc" },
  });

  return NextResponse.json({ history, isPremium, daysBack });
}
