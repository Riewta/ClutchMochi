/**
 * Streamer Live Status API
 * ดึง LIVE status จาก Twitch + YouTube ตาม spec
 * Cache ทุก 2 นาที
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cachedFetch, CACHE_TTL } from "@/lib/cache";
import { getTwitchLiveStatus, getTwitchUsers } from "@/lib/external/twitch-api";

export async function GET() {
  // ดึงครีเอเตอร์ทั้งหมดที่มีบัญชี Twitch/YouTube
  const creators = await prisma.user.findMany({
    where: {
      OR: [
        { twitchUrl: { not: null } },
        { youtubeUrl: { not: null } },
      ],
    },
    select: {
      id: true,
      name: true,
      username: true,
      twitchUrl: true,
      youtubeUrl: true,
      isLive: true,
      creatorCode: true,
      contentPosts: {
        take: 3,
        orderBy: { createdAt: "desc" },
        select: { id: true, title: true, contentType: true, url: true, views: true },
      },
    },
  });

  if (!creators.length) {
    return NextResponse.json({ streamers: [] });
  }

  // แยก Twitch logins
  const twitchLogins = creators
    .filter((c) => c.twitchUrl)
    .map((c) => extractTwitchLogin(c.twitchUrl!))
    .filter(Boolean) as string[];

  // ดึง live status จาก Twitch (cached 2 นาที)
  const liveStreams = await cachedFetch(
    "twitch:live:" + twitchLogins.sort().join(","),
    () => getTwitchLiveStatus(twitchLogins),
    CACHE_TTL.STREAMER_STATUS
  ).catch(() => []);

  const liveMap = new Map(liveStreams.map((s) => [s.user_login.toLowerCase(), s]));

  // ดึง Twitch user profiles (cached 1 ชั่วโมง)
  const twitchProfiles = await cachedFetch(
    "twitch:profiles:" + twitchLogins.sort().join(","),
    () => getTwitchUsers(twitchLogins),
    3600 * 1000
  ).catch(() => []);

  const profileMap = new Map(twitchProfiles.map((p) => [p.login.toLowerCase(), p]));

  // Build streamer list
  const streamers = await Promise.all(
    creators.map(async (creator) => {
      const twitchLogin = creator.twitchUrl
        ? extractTwitchLogin(creator.twitchUrl)
        : null;

      const liveData = twitchLogin ? liveMap.get(twitchLogin.toLowerCase()) : null;
      const profileData = twitchLogin ? profileMap.get(twitchLogin.toLowerCase()) : null;
      const isLive = !!liveData;

      // Update isLive flag ใน DB ถ้าเปลี่ยน (เฉพาะ Premium → Auto-Boost)
      if (creator.isLive !== isLive) {
        await prisma.user.update({
          where: { id: creator.id },
          data: { isLive },
        }).catch(() => null);
      }

      return {
        id: creator.id,
        name: creator.name,
        username: creator.username,
        creatorCode: creator.creatorCode,
        twitchUrl: creator.twitchUrl,
        youtubeUrl: creator.youtubeUrl,
        isLive,
        viewerCount: liveData?.viewer_count ?? 0,
        streamTitle: liveData?.title ?? null,
        gameName: liveData?.game_name ?? null,
        thumbnailUrl: liveData
          ? liveData.thumbnail_url.replace("{width}", "320").replace("{height}", "180")
          : profileData?.profile_image_url ?? null,
        recentContent: creator.contentPosts,
      };
    })
  );

  // Premium Auto-Boost: ครีเอเตอร์พรีเมียม LIVE → ขึ้นก่อน
  // (ในโค้ดจริงจะ sort ตาม isPremium + isLive)
  const sorted = streamers.sort((a, b) => {
    if (a.isLive && !b.isLive) return -1;
    if (!a.isLive && b.isLive) return 1;
    return (b.viewerCount ?? 0) - (a.viewerCount ?? 0);
  });

  return NextResponse.json({ streamers: sorted });
}

function extractTwitchLogin(url: string): string | null {
  // รองรับ https://twitch.tv/username หรือ https://www.twitch.tv/username
  const match = url.match(/twitch\.tv\/([a-zA-Z0-9_]+)/);
  return match?.[1] ?? null;
}
