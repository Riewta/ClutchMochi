import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const game = searchParams.get("game");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (game) where.game = game;

  const tournaments = await prisma.tournament.findMany({
    where,
    orderBy: { startDate: "asc" },
    include: {
      _count: { select: { teams: true } },
    },
  });

  return NextResponse.json(tournaments);
}

const VALID_FORMATS = ["single_elimination", "double_elimination"];

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if ((session.user as any)?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden — admin only" }, { status: 403 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { name, game, format, maxTeams, teamSize, prizePool, startDate, endDate, isPremium } = body ?? {};

  if (typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  if (typeof game !== "string" || !game.trim()) {
    return NextResponse.json({ error: "game is required" }, { status: 400 });
  }
  if (!VALID_FORMATS.includes(format)) {
    return NextResponse.json({ error: `format must be one of ${VALID_FORMATS.join(", ")}` }, { status: 400 });
  }
  const parsedStart = new Date(startDate);
  if (isNaN(parsedStart.getTime())) {
    return NextResponse.json({ error: "startDate must be a valid date" }, { status: 400 });
  }
  let parsedEnd: Date | undefined;
  if (endDate !== undefined && endDate !== null) {
    parsedEnd = new Date(endDate);
    if (isNaN(parsedEnd.getTime())) {
      return NextResponse.json({ error: "endDate must be a valid date" }, { status: 400 });
    }
  }
  const parsedMaxTeams = maxTeams !== undefined ? Number(maxTeams) : 16;
  const parsedTeamSize = teamSize !== undefined ? Number(teamSize) : 5;
  if (!Number.isInteger(parsedMaxTeams) || parsedMaxTeams < 2 || parsedMaxTeams > 256) {
    return NextResponse.json({ error: "maxTeams must be an integer between 2 and 256" }, { status: 400 });
  }
  if (!Number.isInteger(parsedTeamSize) || parsedTeamSize < 1 || parsedTeamSize > 20) {
    return NextResponse.json({ error: "teamSize must be an integer between 1 and 20" }, { status: 400 });
  }

  // Whitelist fields explicitly — never spread raw request body into prisma.create
  const tournament = await prisma.tournament.create({
    data: {
      name: name.trim(),
      game: game.trim(),
      format,
      maxTeams: parsedMaxTeams,
      teamSize: parsedTeamSize,
      prizePool: typeof prizePool === "string" ? prizePool : null,
      startDate: parsedStart,
      endDate: parsedEnd ?? null,
      isPremium: Boolean(isPremium),
    },
  });
  return NextResponse.json(tournament, { status: 201 });
}
