/**
 * Steam Web API / SteamWebAPI Community
 * Source: https://steamwebapi.com + Steam Market API
 *
 * ใช้สำหรับ:
 * - ดึงราคาไอเทม CS2 และ Dota 2 จาก Steam Community Market
 * - ดึงสถิติราคาย้อนหลัง
 *
 * API Keys:
 * - STEAM_API_KEY: จาก https://steamcommunity.com/dev/apikey
 * - STEAMWEB_API_KEY: จาก https://steamwebapi.com
 */

const STEAM_MARKET_BASE = "https://steamcommunity.com/market";
const STEAMWEB_BASE = "https://api.steamwebapi.com";

// App IDs สำหรับเกมต่างๆ บน Steam
export const STEAM_APP_IDS = {
  CS2: "730",
  DOTA2: "570",
  TF2: "440",
} as const;

export interface SteamMarketPrice {
  success: boolean;
  lowest_price?: string;
  median_price?: string;
  volume?: string;
}

export interface SteamPriceHistoryEntry {
  date: string;
  price: number;
  volume: string;
}

/**
 * ดึงราคาปัจจุบันจาก Steam Community Market
 * (ข้อมูลล่าช้า ~15-20 นาที สำหรับ Free tier)
 */
export async function getSteamItemPrice(
  appId: string,
  marketHashName: string,
  currency: number = 1 // 1=USD, 24=THB
): Promise<SteamMarketPrice> {
  const url = `${STEAM_MARKET_BASE}/priceoverview?appid=${appId}&currency=${currency}&market_hash_name=${encodeURIComponent(marketHashName)}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "ClutchMochi/1.0" },
  });
  if (!res.ok) throw new Error(`Steam Market API error: ${res.status}`);
  return res.json();
}

/**
 * ดึงประวัติราคาย้อนหลัง (ต้องมี Steam login session หรือใช้ third-party API)
 * ใช้ SteamWebAPI.com สำหรับข้อมูลย้อนหลัง
 */
export async function getSteamPriceHistory(
  appId: string,
  marketHashName: string
): Promise<SteamPriceHistoryEntry[]> {
  const key = process.env.STEAMWEB_API_KEY;
  if (!key) throw new Error("STEAMWEB_API_KEY not configured");

  const url = `${STEAMWEB_BASE}/api/items?key=${key}&appid=${appId}&market_hash_name=${encodeURIComponent(marketHashName)}&currency=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`SteamWebAPI error: ${res.status}`);
  const data = await res.json();
  return data.pricehistory ?? [];
}

/**
 * ดึงรายการไอเทมยอดนิยมใน CS2
 */
export async function getCS2PopularItems(limit = 20) {
  const key = process.env.STEAMWEB_API_KEY;
  if (!key) throw new Error("STEAMWEB_API_KEY not configured");

  const url = `${STEAMWEB_BASE}/api/items?key=${key}&appid=${STEAM_APP_IDS.CS2}&currency=1&sort=popular&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`SteamWebAPI error: ${res.status}`);
  return res.json();
}

/**
 * แปลงราคา Steam string → number (เช่น "$12.34" → 12.34)
 */
export function parseSteamPrice(priceStr: string | undefined): number {
  if (!priceStr) return 0;
  return parseFloat(priceStr.replace(/[^0-9.]/g, "")) || 0;
}
