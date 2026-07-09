import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id;

  const alerts = await prisma.priceAlert.findMany({
    where: { userId, triggered: false },
    include: { item: true },
  });

  return NextResponse.json(alerts);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const isPremium = (session.user as any).subscriptionTier === "premium";

  // Free users: max 1 alert
  if (!isPremium) {
    const count = await prisma.priceAlert.count({ where: { userId, triggered: false } });
    if (count >= 1) {
      return NextResponse.json(
        { error: "สมาชิกฟรีตั้งเตือนได้ 1 รายการ อัปเกรด Premium เพื่อตั้งเตือนไม่จำกัด" },
        { status: 403 }
      );
    }
  }

  const { itemId, targetPrice, direction } = await req.json();
  const alert = await prisma.priceAlert.create({
    data: { userId, itemId, targetPrice, direction },
  });

  return NextResponse.json(alert, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await prisma.priceAlert.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
