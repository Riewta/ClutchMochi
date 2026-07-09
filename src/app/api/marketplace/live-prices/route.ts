/**
 * Live Price API
 *
 * ตาม spec:
 * - Free: ดึงราคาจาก cache (อัปเดตทุก 15 นาที)
 * - Premium: ดึงสดจาก API ทันที
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cachedFetch, CACHE_TTL } from "@/lib/cache";
import { getSteamItemPrice, parseSteamPrice, STEAM_APP_IDS } from "@/lib/external/steam-api";

interface PriceResult {
  itemId: string;
  name: string;
  game: string;
  currentPrice: number;
  source: "cache" | "live";
  cachedAt?: string;
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const isPremium = (session?.user as any)?.subscriptionTier === "premium";

  const { searchParams } = new URL(req.url);
  const itemIds = searchParams.get("ids")?.split(",") ?? [];

  if (!itemIds.length) {
    return NextResponse.json({ error: "ids required" }, { status: 400 });
  }

  const items = await prisma.marketItem.findMany({
    where: { id: { in: itemIds } },
  });

  const results: PriceResult[] = await Promise.all(
    items.map(async (item) => {
      const cacheKey = `price:${item.game}:${item.id}`;
      const ttl = isPremium ? CACHE_TTL.MARKET_PREMIUM : CACHE_TTL.MARKET_FREE;

      try {
        // Map game → Steam App ID
        const steamAppId =
          item.game === "CS2" ? STEAM_APP_IDS.CS2
          : item.game === "Dota 2" ? STEAM_APP_IDS.DOTA2
          : null;

        if (steamAppId && process.env.STEAM_API_KEY) {
          const priceData = await cachedFetch(
            cacheKey,
            () => getSteamItemPrice(steamAppId, item.name),
            ttl
          );

          const price = parseSteamPrice(priceData.lowest_price ?? priceData.median_price);
          if (price > 0) {
            // Update DB price
            await prisma.marketItem.update({
              where: { id: item.id },
              data: { currentPrice: price },
            }).catch(() => null);

            return {
              itemId: item.id,
              name: item.name,
              game: item.game,
              currentPrice: price,
              source: isPremium ? "live" as const : "cache" as const,
            };
          }
        }
      } catch (err) {
        console.error(`Price fetch error for ${item.name}:`, err);
      }

      // Fallback: ราคาจาก DB
      return {
        itemId: item.id,
        name: item.name,
        game: item.game,
        currentPrice: item.currentPrice,
        source: "cache" as const,
      };
    })
  );

  return NextResponse.json({
    results,
    isPremium,
    refreshInterval: isPremium ? 0 : 15 * 60, // seconds
  });
}
