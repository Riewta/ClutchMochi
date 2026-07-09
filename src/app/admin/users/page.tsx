import { prisma } from "@/lib/prisma";
import { Crown, Shield } from "lucide-react";

export default async function AdminUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      name: true,
      email: true,
      username: true,
      role: true,
      level: true,
      loyaltyPoints: true,
      subscriptionTier: true,
      createdAt: true,
      _count: { select: { tournamentRegistrations: true, predictions: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black mb-1">ผู้ใช้งาน</h1>
        <p className="text-gray-500 text-sm">แสดง {users.length} รายการล่าสุด</p>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800">
              {["ผู้ใช้", "Username", "Level", "แต้ม", "Subscription", "Tournaments", "สมัครเมื่อ"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs text-gray-500 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {u.name?.[0]?.toUpperCase() ?? "?"}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{u.name}</div>
                      <div className="text-xs text-gray-500">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-400">@{u.username ?? "-"}</td>
                <td className="px-4 py-3">
                  <span className="text-sm font-bold text-violet-400">Lv.{u.level}</span>
                </td>
                <td className="px-4 py-3 text-sm font-medium text-amber-400">
                  {u.loyaltyPoints.toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  {u.subscriptionTier === "premium" ? (
                    <span className="badge-premium flex items-center gap-1 w-fit">
                      <Crown className="w-3 h-3" /> Premium
                    </span>
                  ) : (
                    <span className="text-xs text-gray-500">Free</span>
                  )}
                  {u.role === "admin" && (
                    <span className="ml-1 text-xs bg-violet-900/40 text-violet-400 px-1.5 py-0.5 rounded flex items-center gap-0.5 w-fit">
                      <Shield className="w-3 h-3" /> Admin
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-gray-400">
                  {u._count.tournamentRegistrations}
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">
                  {new Date(u.createdAt).toLocaleDateString("th-TH")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
