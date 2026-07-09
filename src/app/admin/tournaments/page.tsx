import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Trophy, Users, Clock, Plus, Crown } from "lucide-react";

export default async function AdminTournaments() {
  const tournaments = await prisma.tournament.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { teams: true, matches: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">ทัวร์นาเมนต์</h1>
          <p className="text-gray-500 text-sm">{tournaments.length} รายการทั้งหมด</p>
        </div>
        <Link
          href="/admin/tournaments/new"
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          สร้างทัวร์นาเมนต์
        </Link>
      </div>

      <div className="space-y-3">
        {tournaments.map((t) => (
          <Link
            key={t.id}
            href={`/admin/tournaments/${t.id}`}
            className="card flex items-center gap-4 hover:border-gray-600 transition-colors"
          >
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-violet-700 to-cyan-700 flex items-center justify-center flex-shrink-0">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold truncate">{t.name}</span>
                {t.isPremium && <span className="badge-premium"><Crown className="w-3 h-3" /> Premium</span>}
              </div>
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span>{t.game}</span>
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {t._count.teams}/{t.maxTeams} ทีม
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(t.startDate).toLocaleDateString("th-TH")}
                </span>
                <span>{t.format === "single_elimination" ? "Single Elim" : "Double Elim"}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                t.status === "ongoing" ? "bg-green-900/40 text-green-400"
                : t.status === "registration" ? "bg-blue-900/40 text-blue-400"
                : "bg-gray-800 text-gray-400"
              }`}>
                {t.status === "ongoing" ? "กำลังแข่ง"
                  : t.status === "registration" ? "รับสมัคร"
                  : "จบแล้ว"}
              </span>
              <span className="text-xs text-amber-400 font-bold">{t.prizePool}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
