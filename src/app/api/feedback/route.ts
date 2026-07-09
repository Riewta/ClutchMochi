import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimitRequest, rateLimitResponse } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");       // bug | feature
  const status = searchParams.get("status");
  const game = searchParams.get("game");
  const sort = searchParams.get("sort") ?? "upvotes"; // upvotes | newest
  const limit = parseInt(searchParams.get("limit") ?? "20");

  const where: Record<string, unknown> = {};
  if (type) where.type = type;
  if (status) where.status = status;
  if (game) where.gameSlug = game;

  const feedbacks = await prisma.feedback.findMany({
    where,
    orderBy: sort === "newest" ? { createdAt: "desc" } : { upvotes: "desc" },
    take: limit,
    include: {
      _count: { select: { upvotedBy: true } },
    },
  });

  return NextResponse.json(feedbacks);
}

export async function POST(req: NextRequest) {
  const rl = rateLimitRequest(req, { limit: 5, windowMs: 60_000, keyPrefix: "feedback" });
  if (!rl.success) return rateLimitResponse(rl);

  const session = await getServerSession(authOptions);
  const body = await req.json();

  const { type, title, description, pageUrl, gameSlug } = body;

  if (!type || !title || !description) {
    return NextResponse.json({ error: "กรุณากรอกข้อมูลให้ครบ" }, { status: 400 });
  }
  if (!["bug", "feature"].includes(type)) {
    return NextResponse.json({ error: "type ต้องเป็น bug หรือ feature" }, { status: 400 });
  }
  if (title.length > 120) {
    return NextResponse.json({ error: "หัวข้อยาวเกินไป (สูงสุด 120 ตัวอักษร)" }, { status: 400 });
  }

  const feedback = await prisma.feedback.create({
    data: {
      type,
      title: title.trim(),
      description: description.trim(),
      pageUrl: pageUrl ?? null,
      gameSlug: gameSlug ?? null,
      userId: session ? (session.user as any).id : null,
      userEmail: session?.user?.email ?? null,
    },
  });

  return NextResponse.json(feedback, { status: 201 });
}
