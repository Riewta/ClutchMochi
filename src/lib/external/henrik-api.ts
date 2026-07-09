/**
 * HenrikDev Unofficial VALORANT API
 * Source: https://docs.henrikdev.xyz/valorant
 *
 * ใช้สำหรับ:
 * - ดึง Daily Shop ของผู้ใช้ (ต้องใช้ Auth Token ที่ผูกผ่าน Riot Sign On)
 * - ดึงประวัติแมตช์
 * - ดึงคลังสกินของผู้เล่น
 *
 * ⚠️ ต้องใช้ HENRIK_API_KEY (ขอฟรีที่ dash.henrikdev.xyz)
 * ⚠️ ห้ามเก็บรหัสผ่านเกม — ใช้ Riot OAuth Token เท่านั้น (ตาม spec)
 */

const BASE_URL = "https://api.henrikdev.xyz/valorant";
const API_KEY = process.env.HENRIK_API_KEY ?? "";

async function henrikFetch(path: string, authToken?: string) {
  const headers: Record<string, string> = {
    "Authorization": API_KEY,
  };
  if (authToken) {
    headers["X-Riot-Token"] = authToken; // Riot OAuth Token ของผู้ใช้
  }

  const res = await fetch(`${BASE_URL}${path}`, { headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`HenrikDev API ${res.status}: ${JSON.stringify(err)}`);
  }
  return res.json();
}

export interface DailyShopOffer {
  offerID: string;
  cost: Record<string, number>; // { "85ca954a-41f2-ce94-9b45-8ca3dd59cd1e": 1775 }
  startDate: string;
  item: {
    itemTypeID: string;
    itemID: string;
    amount: number;
  };
}

export interface DailyShopData {
  SingleItemOffers: string[];           // Item UUIDs
  SingleItemStoreOffers: DailyShopOffer[];
  SingleItemOffersRemainingDurationInSeconds: number;
  BonusStore?: {
    BonusStoreOffers: Array<{
      BonusOfferID: string;
      Offer: DailyShopOffer;
      DiscountPercent: number;
      DiscountCosts: Record<string, number>;
      IsSeen: boolean;
    }>;
    BonusStoreRemainingDurationInSeconds: number;
  };
}

/**
 * ดึง Daily Shop ของผู้เล่น
 * @param region - na | eu | ap | kr
 * @param puuid - Riot PUUID ของผู้เล่น
 * @param riotAuthToken - OAuth access token จาก Riot Sign On
 */
export async function getPlayerDailyShop(
  region: string,
  puuid: string,
  riotAuthToken: string
): Promise<DailyShopData> {
  const data = await henrikFetch(`/v2/store/${region}/${puuid}`, riotAuthToken);
  return data.data as DailyShopData;
}

/**
 * ดึงคลังสกินของผู้เล่น
 */
export async function getPlayerInventory(
  region: string,
  _puuid: string,
  riotAuthToken: string
) {
  const data = await henrikFetch(`/v1/store/offers/${region}`, riotAuthToken);
  return data;
}

/**
 * ดึง match history
 */
export async function getMatchHistory(
  region: string,
  name: string,
  tag: string,
  size: number = 5
) {
  const data = await henrikFetch(
    `/v3/matches/${region}/${encodeURIComponent(name)}/${encodeURIComponent(tag)}?size=${size}`
  );
  return data.data;
}

/**
 * ดึงสถิติผู้เล่น
 */
export async function getPlayerStats(region: string, name: string, tag: string) {
  const data = await henrikFetch(
    `/v2/mmr/${region}/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`
  );
  return data.data;
}
