/**
 * Twitch Helix API + YouTube Data API v3
 * Sources:
 * - Twitch: https://dev.twitch.tv/docs/api/
 * - YouTube: https://developers.google.com/youtube/v3
 *
 * ใช้สำหรับ:
 * - ตรวจสอบว่าครีเอเตอร์กำลัง LIVE อยู่หรือไม่
 * - ดึงข้อมูลสตรีม (viewer count, game name, thumbnail)
 */

// ─── Twitch ───────────────────────────────────────────────────────────────────

let twitchAccessToken: string | null = null;
let twitchTokenExpiry: Date | null = null;

async function getTwitchToken(): Promise<string> {
  if (twitchAccessToken && twitchTokenExpiry && twitchTokenExpiry > new Date()) {
    return twitchAccessToken;
  }

  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("Twitch credentials not configured");

  const res = await fetch(
    `https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`,
    { method: "POST" }
  );

  if (!res.ok) throw new Error(`Twitch OAuth error: ${res.status}`);
  const data = await res.json();

  twitchAccessToken = data.access_token;
  twitchTokenExpiry = new Date(Date.now() + data.expires_in * 1000);
  return twitchAccessToken!;
}

export interface TwitchStream {
  id: string;
  user_id: string;
  user_login: string;
  user_name: string;
  game_id: string;
  game_name: string;
  type: "live" | "";
  title: string;
  viewer_count: number;
  started_at: string;
  language: string;
  thumbnail_url: string;
  is_mature: boolean;
}

export interface TwitchUser {
  id: string;
  login: string;
  display_name: string;
  profile_image_url: string;
  view_count: number;
  description: string;
}

/**
 * ตรวจสอบสถานะ LIVE ของหลาย Twitch channels พร้อมกัน
 * @param logins - รายการ Twitch login names เช่น ["shroud", "pokimane"]
 */
export async function getTwitchLiveStatus(logins: string[]): Promise<TwitchStream[]> {
  if (!logins.length) return [];

  const clientId = process.env.TWITCH_CLIENT_ID;
  const token = await getTwitchToken();

  const query = logins.map((l) => `user_login=${encodeURIComponent(l)}`).join("&");
  const res = await fetch(`https://api.twitch.tv/helix/streams?${query}`, {
    headers: {
      "Client-ID": clientId!,
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error(`Twitch API error: ${res.status}`);
  const data = await res.json();
  return data.data as TwitchStream[];
}

/**
 * ดึงข้อมูล profile ของ Twitch users
 */
export async function getTwitchUsers(logins: string[]): Promise<TwitchUser[]> {
  if (!logins.length) return [];

  const clientId = process.env.TWITCH_CLIENT_ID;
  const token = await getTwitchToken();

  const query = logins.map((l) => `login=${encodeURIComponent(l)}`).join("&");
  const res = await fetch(`https://api.twitch.tv/helix/users?${query}`, {
    headers: {
      "Client-ID": clientId!,
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error(`Twitch API error: ${res.status}`);
  const data = await res.json();
  return data.data as TwitchUser[];
}

// ─── YouTube ──────────────────────────────────────────────────────────────────

export interface YouTubeLiveStream {
  id: string;
  snippet: {
    channelId: string;
    title: string;
    description: string;
    thumbnails: { high: { url: string } };
    channelTitle: string;
    liveBroadcastContent: "live" | "none" | "upcoming";
  };
  liveStreamingDetails?: {
    concurrentViewers?: string;
    actualStartTime?: string;
  };
}

/**
 * ตรวจสอบว่า YouTube channel กำลัง LIVE อยู่หรือไม่
 * @param channelId - YouTube Channel ID (เช่น UC...)
 */
export async function getYouTubeLiveStatus(channelId: string): Promise<YouTubeLiveStream | null> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("YOUTUBE_API_KEY not configured");

  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&type=video&eventType=live&key=${key}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`YouTube API error: ${res.status}`);

  const data = await res.json();
  return data.items?.[0] ?? null;
}
