import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const feedbackId = params.id;

  try {
    // ลอง upvote — ถ้ามีแล้ว delete (toggle)
    const existing = await prisma.feedbackUpvote.findUnique({
      where: { feedbackId_userId: { feedbackId, userId } },
    });

    if (existing) {
      await prisma.$transaction([
        prisma.feedbackUpvote.delete({ where: { id: existing.id } }),
        prisma.feedback.update({
          where: { id: feedbackId },
          data: { upvotes: { decrement: 1 } },
        }),
      ]);
      return NextResponse.json({ action: "removed" });
    }

    await prisma.$transaction([
      prisma.feedbackUpvote.create({ data: { feedbackId, userId } }),
      prisma.feedback.update({
        where: { id: feedbackId },
        data: { upvotes: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ action: "added" });
  } catch {
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 });
  }
}
