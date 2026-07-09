/**
 * Patch Notes API
 * ตาม spec: ดึงจาก Official RSS Feeds / Steam News API
 * และ Manual Admin Input
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { cachedFetch, CACHE_TTL } from "@/lib/cache";

// Steam News API สำหรับ CS2 (App ID 730) และ Dota 2 (App ID 570)
async function fetchSteamPatchNotes(appId: string) {
  const url = `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${appId}&count=5&maxlength=300&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Steam News API error: ${res.status}`);
  const data = await res.json();
  return data.appnews?.newsitems ?? [];
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const game = searchParams.get("game"); // valorant | cs2 | dota2 | lol
  const limit = parseInt(searchParams.get("limit") ?? "10");

  // ดึงจาก DB (Manual Admin Input)
  const dbNotes = await prisma.patchNote.findMany({
    where: game ? { game: { contains: game } } : {},
    orderBy: { publishedAt: "desc" },
    take: limit,
  });

  // ดึงจาก Steam News API (cached 24 ชั่วโมง)
  const steamNotes = [];
  if (!game || game === "cs2") {
    try {
      const cs2News = await cachedFetch(
        "steam:news:730",
        () => fetchSteamPatchNotes("730"),
        CACHE_TTL.PATCH_NOTES
      );
      // Filter เฉพาะ patch notes
      const patches = cs2News.filter((n: any) =>
        n.title?.toLowerCase().includes("update") ||
        n.title?.toLowerCase().includes("patch") ||
        n.title?.toLowerCase().includes("release notes")
      );
      steamNotes.push(...patches.slice(0, 3).map((n: any) => ({
        id: `steam_${n.gid}`,
        game: "CS2",
        version: n.date ? new Date(n.date * 1000).toLocaleDateString("th-TH") : "",
        title: n.title,
        summary: n.contents?.slice(0, 200) + "...",
        publishedAt: new Date(n.date * 1000).toISOString(),
        source: "steam",
        url: n.url,
      })));
    } catch (e) {
      console.error("Steam news fetch error:", e);
    }
  }

  return NextResponse.json([
    ...dbNotes.map((n) => ({ ...n, source: "admin" })),
    ...steamNotes,
  ].slice(0, limit));
}

// Admin: เพิ่ม patch note ด้วยตนเอง
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const data = await req.json();
  const note = await prisma.patchNote.create({
    data: {
      game: data.game,
      version: data.version,
      title: data.title,
      summary: data.summary,
      changes: JSON.stringify(data.changes ?? []),
      publishedAt: data.publishedAt ? new Date(data.publishedAt) : new Date(),
    },
  });

  return NextResponse.json(note, { status: 201 });
}
