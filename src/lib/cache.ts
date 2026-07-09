/**
 * API Cache Layer
 *
 * ตาม spec:
 * - Free users: ราคาตลาดอัปเดตทุก 15-30 นาที (cached in DB)
 * - Premium users: ดึงข้อมูลสดตรงจาก API แบบ real-time
 */

import { prisma } from "./prisma";

export const CACHE_TTL = {
  MARKET_FREE: 15 * 60 * 1000,       // 15 นาที (free tier)
  MARKET_PREMIUM: 0,                  // real-time (no cache)
  DAILY_SHOP: 5 * 60 * 1000,         // 5 นาที
  ESPORTS_SCHEDULE: 60 * 60 * 1000,  // 1 ชั่วโมง
  STREAMER_STATUS: 2 * 60 * 1000,    // 2 นาที
  PATCH_NOTES: 24 * 60 * 60 * 1000,  // 24 ชั่วโมง
} as const;

/**
 * ดึงข้อมูลจาก cache หรือ fetch ใหม่ถ้า expired
 */
export async function cachedFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs: number
): Promise<T> {
  // ถ้า TTL = 0 = real-time, ข้ามแคช
  if (ttlMs === 0) {
    return fetcher();
  }

  // ลอง query จาก DB cache
  const cached = await prisma.apiCache.findUnique({ where: { key } });

  if (cached && new Date(cached.expiresAt) > new Date()) {
    return JSON.parse(cached.data) as T;
  }

  // Cache miss หรือ expired: fetch ใหม่
  const fresh = await fetcher();

  const expiresAt = new Date(Date.now() + ttlMs);
  await prisma.apiCache.upsert({
    where: { key },
    update: { data: JSON.stringify(fresh), expiresAt },
    create: { key, data: JSON.stringify(fresh), expiresAt },
  });

  return fresh;
}

/**
 * ลบ cache ทั้งหมดที่ expired (เรียกจาก cron job)
 */
export async function cleanExpiredCache() {
  await prisma.apiCache.deleteMany({
    where: { expiresAt: { lt: new Date() } },
  });
}
