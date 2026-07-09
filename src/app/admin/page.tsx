import { prisma } from "@/lib/prisma";
import { Trophy, Users, TrendingUp, Flag, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";

export default async function AdminOverview() {
  const [
    userCount,
    premiumCount,
    tournamentCount,
    activeTournaments,
    pendingMatches,
    itemCount,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { subscriptionTier: "premium" } }),
    prisma.tournament.count(),
    prisma.tournament.count({ where: { status: { in: ["registration", "ongoing"] } } }),
    prisma.match.count({ where: { status: "disputed" } }),
    prisma.marketItem.count(),
  ]);

  const recentUsers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, name: true, email: true, subscriptionTier: true, createdAt: true },
  });

  const disputedMatches = await prisma.match.findMany({
    where: { status: "disputed" },
    include: { tournament: { select: { name: true } } },
    take: 5,
  });

  const stats = [
    { label: "ผู้ใช้ทั้งหมด", value: userCount, sub: `Premium: ${premiumCount}`, icon: Users, color: "text-violet-400" },
    { label: "ทัวร์นาเมนต์", value: tournamentCount, sub: `Active: ${activeTournaments}`, icon: Trophy, color: "text-amber-400" },
    { label: "Disputed Matches", value: pendingMatches, sub: "ต้องตรวจสอบ", icon: Flag, color: pendingMatches > 0 ? "text-red-400" : "text-green-400" },
    { label: "ไอเทมในตลาด", value: itemCount, sub: "รายการ", icon: TrendingUp, color: "text-cyan-400" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black mb-1">Admin Overview</h1>
        <p className="text-gray-500 text-sm">Clutch Mochi Dashboard</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">{s.label}</span>
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div className="text-2xl font-black">{s.value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Disputed Matches — ต้องตรวจสอบด่วน */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold flex items-center gap-2">
              <Flag className="w-4 h-4 text-red-400" />
              Disputed Matches
              {disputedMatches.length > 0 && (
                <span className="text-xs bg-red-900/50 text-red-400 px-2 py-0.5 rounded-full">
                  {disputedMatches.length} รายการ
                </span>
              )}
            </h2>
            <Link href="/admin/matches" className="text-xs text-violet-400 hover:text-violet-300">
              จัดการทั้งหมด →
            </Link>
          </div>
          {disputedMatches.length === 0 ? (
            <div className="text-center py-6 text-gray-500 text-sm flex items-center justify-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-green-500" /> ไม่มีการพิพาทที่รอตรวจสอบ
            </div>
          ) : (
            <div className="space-y-2">
              {disputedMatches.map((m) => (
                <Link
                  key={m.id}
                  href={`/admin/matches/${m.id}`}
                  className="flex items-center gap-3 p-3 bg-red-900/10 border border-red-800/30 rounded-lg hover:border-red-600/50 transition-colors"
                >
                  <Flag className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{m.tournament.name}</div>
                    <div className="text-xs text-gray-500">
                      รอบ {m.round} · Match #{m.matchNumber}
                    </div>
                  </div>
                  <span className="text-xs bg-red-900/50 text-red-400 px-2 py-0.5 rounded-full">
                    Disputed
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Users */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-400" />
              ผู้ใช้ใหม่ล่าสุด
            </h2>
            <Link href="/admin/users" className="text-xs text-violet-400 hover:text-violet-300">
              ดูทั้งหมด →
            </Link>
          </div>
          <div className="space-y-2">
            {recentUsers.map((u) => (
              <div key={u.id} className="flex items-center gap-3 py-2 border-b border-gray-800 last:border-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {u.name?.[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{u.name}</div>
                  <div className="text-xs text-gray-500 truncate">{u.email}</div>
                </div>
                {u.subscriptionTier === "premium" && (
                  <span className="badge-premium text-xs">Premium</span>
                )}
                <div className="text-xs text-gray-600 flex-shrink-0 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(u.createdAt).toLocaleDateString("th-TH")}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
