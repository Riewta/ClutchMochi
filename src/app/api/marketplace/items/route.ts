import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const game = searchParams.get("game");
  const rarity = searchParams.get("rarity");
  const type = searchParams.get("type");
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const limit = parseInt(searchParams.get("limit") ?? "20");

  const where: Record<string, unknown> = {};
  if (game) where.game = game;
  if (rarity) where.rarity = rarity;
  if (type) where.type = type;
  if (minPrice || maxPrice) {
    where.currentPrice = {
      ...(minPrice ? { gte: parseFloat(minPrice) } : {}),
      ...(maxPrice ? { lte: parseFloat(maxPrice) } : {}),
    };
  }

  const items = await prisma.marketItem.findMany({
    where,
    take: limit,
    orderBy: { currentPrice: "desc" },
  });

  return NextResponse.json(items);
}
