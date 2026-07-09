/**
 * Riot Sign On — เริ่มต้น OAuth flow
 * ⚠️ ตาม spec: ใช้ Riot Sign On เท่านั้น ห้ามเก็บรหัสผ่านเกม
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getRiotAuthUrl } from "@/lib/external/riot-oauth";
import crypto from "crypto";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  // สร้าง state เพื่อป้องกัน CSRF
  const state = crypto.randomBytes(16).toString("hex");

  // เก็บ state ไว้ใน cookie (httpOnly)
  const authUrl = getRiotAuthUrl(state);

  const response = NextResponse.redirect(authUrl);
  response.cookies.set("riot_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 600, // 10 นาที
    path: "/",
  });

  return response;
}
