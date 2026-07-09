import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { subscriptionTier: true, subscriptionEnd: true },
  });

  return NextResponse.json(user);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // No payment gateway wired up yet (Stripe / PromptPay / Omise TBD).
  // Without this gate, any authenticated user could grant themselves premium for free.
  // ALLOW_DEV_FREE_UPGRADE=true is for local dev/demo only — never set it in production.
  if (process.env.ALLOW_DEV_FREE_UPGRADE !== "true") {
    return NextResponse.json(
      { error: "Payment gateway not yet configured — premium upgrade is disabled" },
      { status: 501 }
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const { plan } = body ?? {}; // "monthly" | "yearly"
  if (plan !== "monthly" && plan !== "yearly") {
    return NextResponse.json({ error: 'plan must be "monthly" or "yearly"' }, { status: 400 });
  }

  const userId = (session.user as any).id;

  // TODO: replace this block with real payment gateway integration (Stripe / PromptPay / Omise).
  // Activation must happen from a verified payment webhook, not directly from client input.
  const months = plan === "yearly" ? 12 : 1;
  const end = new Date();
  end.setMonth(end.getMonth() + months);

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionTier: "premium",
      subscriptionEnd: end,
    },
  });

  return NextResponse.json({
    tier: updated.subscriptionTier,
    expiresAt: updated.subscriptionEnd,
  });
}

export async function DELETE() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  await prisma.user.update({
    where: { id: userId },
    data: { subscriptionTier: "free", subscriptionEnd: null },
  });

  return NextResponse.json({ success: true });
}
