/**
 * Daily Shop API
 *
 * ดึง Daily Shop ของผู้เล่นผ่าน HenrikDev API
 * ใช้ Riot OAuth Token ที่เก็บไว้ใน LinkedGameAccount
 *
 * - Free: ดูได้ 1 บัญชี
 * - Premium: Multi-Account Link ดูได้ไม่จำกัด
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cachedFetch, CACHE_TTL } from "@/lib/cache";
import { getPlayerDailyShop } from "@/lib/external/henrik-api";
import { refreshRiotToken } from "@/lib/external/riot-oauth";
import { getAllWeaponSkins } from "@/lib/external/valorant-api";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const isPremium = (session.user as any).subscriptionTier === "premium";

  const { searchParams } = new URL(req.url);
  const accountId = searchParams.get("accountId"); // ถ้าระบุ → ดูบัญชีนั้น, ถ้าไม่ระบุ → ดูบัญชีหลัก

  // ดึง linked Riot accounts ของผู้ใช้
  const linkedAccounts = await prisma.linkedGameAccount.findMany({
    where: {
      userId,
      provider: "riot",
      ...(isPremium ? {} : { isPrimary: true }), // Free = primary only
    },
  });

  if (!linkedAccounts.length) {
    return NextResponse.json({
      error: "ยังไม่ได้ผูกบัญชี VALORANT",
      linkUrl: "/api/auth/riot/authorize",
    }, { status: 400 });
  }

  // กรองเฉพาะบัญชีที่ขอ (ถ้าระบุ)
  const accounts = accountId
    ? linkedAccounts.filter((a) => a.id === accountId)
    : linkedAccounts;

  if (!accounts.length) {
    return NextResponse.json({ error: "ไม่พบบัญชีที่ระบุ" }, { status: 404 });
  }

  // ดึง skin metadata จาก Valorant-API.com (cache 24 ชั่วโมง)
  const allSkins = await cachedFetch(
    "valorant:skins:all",
    getAllWeaponSkins,
    CACHE_TTL.PATCH_NOTES
  ).catch(() => []);

  const skinMap = new Map(allSkins.map((s) => [s.uuid, s]));

  const shopResults = await Promise.all(
    accounts.map(async (account) => {
      const cacheKey = `shop:riot:${account.providerAccountId}`;

      try {
        // ตรวจสอบ token expiry
        let token = account.accessToken;
        if (account.tokenExpiry && new Date(account.tokenExpiry) < new Date()) {
          if (!account.refreshToken) throw new Error("Token expired, please re-link");
          const refreshed = await refreshRiotToken(account.refreshToken);
          token = refreshed.access_token;
          await prisma.linkedGameAccount.update({
            where: { id: account.id },
            data: {
              accessToken: refreshed.access_token,
              refreshToken: refreshed.refresh_token,
              tokenExpiry: new Date(Date.now() + refreshed.expires_in * 1000),
            },
          });
        }

        const shopData = await cachedFetch(
          cacheKey,
          () => getPlayerDailyShop("ap", account.providerAccountId, token!),
          CACHE_TTL.DAILY_SHOP
        );

        // Enrich shop items กับข้อมูลสกินจาก Valorant-API
        const enrichedItems = shopData.SingleItemStoreOffers.map((offer) => {
          const itemId = offer.item.itemID;
          const skin = skinMap.get(itemId);
          const cost = Object.values(offer.cost)[0] ?? 0;

          return {
            offerId: offer.offerID,
            itemId,
            displayName: skin?.displayName ?? "Unknown Skin",
            displayIcon: skin?.levels[0]?.displayIcon ?? null,
            streamedVideo: skin?.levels[0]?.streamedVideo ?? null,
            cost,
            currency: Object.keys(offer.cost)[0] ?? "vp",
          };
        });

        const secondsLeft = shopData.SingleItemOffersRemainingDurationInSeconds;

        return {
          accountId: account.id,
          displayName: account.displayName,
          isPrimary: account.isPrimary,
          items: enrichedItems,
          refreshesAt: new Date(Date.now() + secondsLeft * 1000).toISOString(),
          secondsLeft,
        };
      } catch (err) {
        return {
          accountId: account.id,
          displayName: account.displayName,
          isPrimary: account.isPrimary,
          error: err instanceof Error ? err.message : "Failed to fetch shop",
          items: [],
        };
      }
    })
  );

  return NextResponse.json({
    shops: shopResults,
    isPremium,
    accountCount: accounts.length,
  });
}
