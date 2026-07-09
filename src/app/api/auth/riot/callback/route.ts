/**
 * Riot Sign On — OAuth callback
 * แลก code → access_token แล้วเก็บใน LinkedGameAccount
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { exchangeRiotCode, getRiotUserInfo } from "@/lib/external/riot-oauth";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const storedState = req.cookies.get("riot_oauth_state")?.value;

  // ตรวจสอบ CSRF state
  if (!code || !state || state !== storedState) {
    return NextResponse.redirect(new URL("/settings?error=riot_auth_failed", req.url));
  }

  try {
    const tokens = await exchangeRiotCode(code);
    const userInfo = await getRiotUserInfo(tokens.access_token);

    const userId = (session.user as any).id;

    // ตรวจสอบว่าผู้ใช้มีบัญชีหลักอยู่แล้วหรือไม่
    const existingPrimary = await prisma.linkedGameAccount.findFirst({
      where: { userId, provider: "riot", isPrimary: true },
    });

    await prisma.linkedGameAccount.upsert({
      where: {
        userId_provider_providerAccountId: {
          userId,
          provider: "riot",
          providerAccountId: userInfo.sub,
        },
      },
      update: {
        displayName: `${userInfo.acct.game_name}#${userInfo.acct.tag_line}`,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        tokenExpiry: new Date(Date.now() + tokens.expires_in * 1000),
      },
      create: {
        userId,
        provider: "riot",
        providerAccountId: userInfo.sub,
        displayName: `${userInfo.acct.game_name}#${userInfo.acct.tag_line}`,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        tokenExpiry: new Date(Date.now() + tokens.expires_in * 1000),
        isPrimary: !existingPrimary, // บัญชีแรก = primary
      },
    });

    const response = NextResponse.redirect(
      new URL("/settings?success=riot_linked", req.url)
    );
    response.cookies.delete("riot_oauth_state");
    return response;
  } catch (err) {
    console.error("Riot OAuth callback error:", err);
    return NextResponse.redirect(
      new URL("/settings?error=riot_auth_failed", req.url)
    );
  }
}
