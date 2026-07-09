/**
 * Valorant-API.com Integration
 * Source: valorant-api.com (ฟรี ไม่ต้องใช้ API Key)
 *
 * ใช้สำหรับ:
 * - ดึงรายการสกินทั้งหมดพร้อมรูปภาพ
 * - ดึงรายละเอียดสกิน (ชื่อ, ราคา, ระดับความหายาก, วิดีโอ preview)
 */

const BASE_URL = "https://valorant-api.com/v1";

export interface ValorantSkin {
  uuid: string;
  displayName: string;
  themeUuid: string | null;
  contentTierUuid: string | null;
  displayIcon: string | null;
  wallpaper: string | null;
  assetPath: string;
  chromas: ValorantChroma[];
  levels: ValorantLevel[];
}

export interface ValorantChroma {
  uuid: string;
  displayName: string;
  displayIcon: string | null;
  fullRender: string | null;
  swatch: string | null;
  streamedVideo: string | null;
}

export interface ValorantLevel {
  uuid: string;
  displayName: string;
  levelItem: string | null;
  displayIcon: string | null;
  streamedVideo: string | null;
}

export interface ValorantBundle {
  uuid: string;
  displayName: string;
  displayNameSubText: string | null;
  description: string;
  extraDescription: string | null;
  promoDescription: string | null;
  useAdditionalContext: boolean;
  displayIcon: string;
  displayIcon2: string;
  logoIcon: string | null;
  verticalPromoImage: string | null;
  assetPath: string;
}

export interface ValorantContentTier {
  uuid: string;
  displayName: string;
  devName: string;
  rank: number;
  juiceValue: number;
  juiceCost: number;
  highlightColor: string;
  displayIcon: string;
}

/**
 * ดึงสกินทั้งหมดจาก Valorant-API (ไม่ต้อง API key)
 */
export async function getAllWeaponSkins(): Promise<ValorantSkin[]> {
  const res = await fetch(`${BASE_URL}/weapons/skins?language=th-TH`, {
    next: { revalidate: 86400 }, // cache 24 ชั่วโมง (ข้อมูลเปลี่ยนตามแพตช์เท่านั้น)
  });

  if (!res.ok) throw new Error(`Valorant API error: ${res.status}`);
  const json = await res.json();
  return json.data as ValorantSkin[];
}

/**
 * ดึงข้อมูล content tiers (ระดับความหายาก: Select, Deluxe, Premium, Ultra, Exclusive)
 */
export async function getContentTiers(): Promise<ValorantContentTier[]> {
  const res = await fetch(`${BASE_URL}/contenttiers`, {
    next: { revalidate: 86400 },
  });

  if (!res.ok) throw new Error(`Valorant API error: ${res.status}`);
  const json = await res.json();
  return json.data as ValorantContentTier[];
}

/**
 * ดึง bundles ทั้งหมด
 */
export async function getAllBundles(): Promise<ValorantBundle[]> {
  const res = await fetch(`${BASE_URL}/bundles?language=th-TH`, {
    next: { revalidate: 86400 },
  });

  if (!res.ok) throw new Error(`Valorant API error: ${res.status}`);
  const json = await res.json();
  return json.data as ValorantBundle[];
}

/**
 * Map content tier UUID → rarity name
 */
export const CONTENT_TIER_NAMES: Record<string, string> = {
  "12683d76-48d7-84a3-4e09-6985794f0445": "Select Edition",
  "0cebb14c-f137-6080-5f41-bde8de9d0ee7": "Deluxe Edition",
  "60bca009-4182-7998-dee7-b8a2558dc369": "Premium Edition",
  "411e4a55-4e59-7757-41f0-86a53f101bb5": "Ultra Edition",
  "e046854e-406c-37f4-6607-19a9ba8426fc": "Exclusive Edition",
};
