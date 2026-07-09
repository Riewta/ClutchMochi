/**
 * Riot Sign On (RSO) — OAuth 2.0
 * Source: https://developer.riotgames.com/docs/portal (Riot Sign On)
 *
 * ⚠️ ตาม spec: ห้ามเก็บรหัสผ่านเกมจริง
 * ใช้ OAuth Token เท่านั้นเพื่อเข้าถึง Daily Shop และข้อมูลผู้เล่น
 *
 * Flow:
 * 1. ผู้ใช้กด "ผูกบัญชี VALORANT"
 * 2. Redirect ไป Riot OAuth authorization page
 * 3. Riot redirect กลับมาพร้อม code
 * 4. แลก code → access_token + refresh_token
 * 5. เก็บ token ใน LinkedGameAccount (ไม่เก็บ password)
 */

const RIOT_AUTH_BASE = "https://auth.riotgames.com";
const CLIENT_ID = process.env.RIOT_CLIENT_ID ?? "";
const CLIENT_SECRET = process.env.RIOT_CLIENT_SECRET ?? "";
const REDIRECT_URI = process.env.RIOT_REDIRECT_URI ?? "http://localhost:3000/api/auth/riot/callback";

export interface RiotTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
  id_token: string;
}

export interface RiotUserInfo {
  sub: string;       // PUUID
  acct: {
    game_name: string;
    tag_line: string;
  };
  country: string;
  email?: string;
}

/**
 * สร้าง URL สำหรับ redirect ไป Riot OAuth
 */
export function getRiotAuthUrl(state: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: "openid offline_access",
    state,
  });
  return `${RIOT_AUTH_BASE}/authorize?${params}`;
}

/**
 * แลก authorization code → tokens
 */
export async function exchangeRiotCode(code: string): Promise<RiotTokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: REDIRECT_URI,
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
  });

  const res = await fetch(`${RIOT_AUTH_BASE}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Riot token exchange failed: ${JSON.stringify(err)}`);
  }

  return res.json();
}

/**
 * รีเฟรช token ที่หมดอายุ
 */
export async function refreshRiotToken(refreshToken: string): Promise<RiotTokenResponse> {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
  });

  const res = await fetch(`${RIOT_AUTH_BASE}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!res.ok) throw new Error(`Riot token refresh failed: ${res.status}`);
  return res.json();
}

/**
 * ดึงข้อมูลผู้ใช้จาก Riot (PUUID, game_name, tag_line)
 */
export async function getRiotUserInfo(accessToken: string): Promise<RiotUserInfo> {
  const res = await fetch("https://auth.riotgames.com/userinfo", {
    headers: { "Authorization": `Bearer ${accessToken}` },
  });

  if (!res.ok) throw new Error(`Riot userinfo failed: ${res.status}`);
  return res.json();
}
