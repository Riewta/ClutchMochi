"use client";

import { useState, useEffect } from "react";
import { Flag, CheckCircle, XCircle, Shield, Clock } from "lucide-react";

interface AdminMatch {
  id: string;
  round: number;
  matchNumber: number;
  team1Id: string | null;
  team2Id: string | null;
  winnerId: string | null;
  status: string;
  screenshotUrl: string | null;
  tournament: { name: string };
}

export default function AdminMatches() {
  const [matches, setMatches] = useState<AdminMatch[]>([]);
  const [filter, setFilter] = useState<"disputed" | "all">("disputed");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/admin/matches?status=${filter === "disputed" ? "disputed" : ""}`)
      .then((r) => r.json())
      .then((data) => { setMatches(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [filter]);

  async function handleResolve(matchId: string, winnerId: string, result: "team1" | "team2" | "void") {
    const res = await fetch(`/api/admin/matches/${matchId}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ winnerId, result }),
    });
    if (res.ok) {
      setMatches((prev) => prev.filter((m) => m.id !== matchId));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black mb-1">Match Results</h1>
        <p className="text-gray-500 text-sm">ตรวจสอบและตัดสินผลการแข่งขัน</p>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {[
          { key: "disputed", label: "Disputed", color: "text-red-400" },
          { key: "all", label: "ทั้งหมด", color: "text-gray-400" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key as typeof filter)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f.key
                ? "bg-violet-600/20 border border-violet-500/30 text-violet-400"
                : "bg-gray-800 text-gray-400 hover:text-gray-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">กำลังโหลด...</div>
      ) : matches.length === 0 ? (
        <div className="text-center py-12">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <p className="text-gray-400">ไม่มีแมตช์ที่รอตรวจสอบ</p>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((match) => (
            <div
              key={match.id}
              className={`card ${match.status === "disputed" ? "border-red-800/40" : ""}`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  match.status === "disputed" ? "bg-red-900/40" : "bg-gray-800"
                }`}>
                  {match.status === "disputed" ? (
                    <Flag className="w-5 h-5 text-red-400" />
                  ) : (
                    <Clock className="w-5 h-5 text-gray-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">{match.tournament.name}</span>
                    <span className="text-xs text-gray-500">
                      รอบ {match.round} · Match #{match.matchNumber}
                    </span>
                    {match.status === "disputed" && (
                      <span className="text-xs bg-red-900/40 text-red-400 px-2 py-0.5 rounded-full">
                        Disputed
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-sm mb-3">
                    <span className="font-medium">{match.team1Id ?? "TBD"}</span>
                    <span className="text-gray-500">vs</span>
                    <span className="font-medium">{match.team2Id ?? "TBD"}</span>
                  </div>

                  {match.screenshotUrl && (
                    <a
                      href={match.screenshotUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-violet-400 hover:underline flex items-center gap-1 mb-3"
                    >
                      <Shield className="w-3 h-3" />
                      ดูหลักฐาน Screenshot
                    </a>
                  )}

                  {/* Admin actions */}
                  {match.status === "disputed" && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleResolve(match.id, match.team1Id!, "team1")}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-900/30 border border-green-700/50 text-green-400 rounded-lg text-xs hover:bg-green-900/50 transition-colors"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        ทีม 1 ชนะ
                      </button>
                      <button
                        onClick={() => handleResolve(match.id, match.team2Id!, "team2")}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-900/30 border border-green-700/50 text-green-400 rounded-lg text-xs hover:bg-green-900/50 transition-colors"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        ทีม 2 ชนะ
                      </button>
                      <button
                        onClick={() => handleResolve(match.id, "", "void")}
                        className="flex items-center gap-1 px-3 py-1.5 bg-gray-800 border border-gray-700 text-gray-400 rounded-lg text-xs hover:bg-gray-700 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        ยกเลิกแมตช์
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
