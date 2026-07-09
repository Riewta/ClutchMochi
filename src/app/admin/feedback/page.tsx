"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Bug, Lightbulb, ThumbsUp, ChevronDown,
  AlertTriangle,
  Inbox, MapPin, Gamepad2
} from "lucide-react";

interface FeedbackItem {
  id: string;
  type: "bug" | "feature";
  title: string;
  description: string;
  status: string;
  priority: string;
  upvotes: number;
  userEmail: string | null;
  pageUrl: string | null;
  gameSlug: string | null;
  adminNote: string | null;
  createdAt: string;
}

const STATUSES = [
  { value: "open",      label: "รับเรื่องแล้ว",  color: "text-blue-400" },
  { value: "in_review", label: "กำลังตรวจสอบ", color: "text-amber-400" },
  { value: "planned",   label: "วางแผนแล้ว",    color: "text-violet-400" },
  { value: "completed", label: "ทำเสร็จแล้ว",  color: "text-green-400" },
  { value: "closed",    label: "ปิด",           color: "text-gray-400" },
];

const PRIORITIES = [
  { value: "low",      label: "ต่ำ",     color: "text-gray-400" },
  { value: "medium",   label: "กลาง",   color: "text-blue-400" },
  { value: "high",     label: "สูง",     color: "text-amber-400" },
  { value: "critical", label: "วิกฤต",  color: "text-red-400" },
];

export default function AdminFeedback() {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ sort: "newest", limit: "100" });
    if (typeFilter !== "all") params.set("type", typeFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);
    const res = await fetch(`/api/feedback?${params}`);
    if (res.ok) {
      const data = await res.json();
      setItems(data);
      const noteMap: Record<string, string> = {};
      data.forEach((i: FeedbackItem) => { if (i.adminNote) noteMap[i.id] = i.adminNote; });
      setNotes(noteMap);
    }
    setLoading(false);
  }, [typeFilter, statusFilter]);

  useEffect(() => { load(); }, [load]);

  async function updateStatus(id: string, status: string, priority?: string) {
    setSaving(id);
    await fetch(`/api/feedback/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, priority }),
    });
    setItems((prev) =>
      prev.map((i) => i.id === id ? { ...i, status, ...(priority ? { priority } : {}) } : i)
    );
    setSaving(null);
  }

  async function saveNote(id: string) {
    setSaving(id);
    await fetch(`/api/feedback/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminNote: notes[id] ?? "" }),
    });
    setSaving(null);
  }

  const bugCount = items.filter((i) => i.type === "bug").length;
  const openCount = items.filter((i) => i.status === "open").length;
  const criticalCount = items.filter((i) => i.priority === "critical").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">Feedback Management</h1>
          <div className="flex gap-4 mt-1 text-sm text-gray-400">
            <span className="flex items-center gap-1"><Bug className="w-3.5 h-3.5" /> {bugCount} bugs</span>
            <span className="flex items-center gap-1"><Inbox className="w-3.5 h-3.5" /> {openCount} open</span>
            {criticalCount > 0 && (
              <span className="text-red-400 font-semibold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> {criticalCount} critical
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg">
          {["all", "bug", "feature"].map((t) => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                typeFilter === t ? "bg-violet-600 text-white" : "text-gray-400 hover:text-gray-200"
              }`}>
              {t === "all" ? (
                "ทั้งหมด"
              ) : t === "bug" ? (
                <span className="inline-flex items-center gap-1"><Bug className="w-3.5 h-3.5" /> Bug</span>
              ) : (
                <span className="inline-flex items-center gap-1"><Lightbulb className="w-3.5 h-3.5" /> Feature</span>
              )}
            </button>
          ))}
        </div>
        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg">
          {["all", ...STATUSES.map((s) => s.value)].map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-md text-xs transition-colors ${
                statusFilter === s ? "bg-violet-600 text-white" : "text-gray-400 hover:text-gray-200"
              }`}>
              {s === "all" ? "ทุก status" : STATUSES.find((x) => x.value === s)?.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="card animate-pulse h-16 bg-gray-800" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 text-gray-500">ไม่มีรายการ</div>
      ) : (
        <div className="space-y-2">
          {items.map((item) => {
            const isExpanded = expanded === item.id;
            const priorityCfg = PRIORITIES.find((p) => p.value === item.priority) ?? PRIORITIES[1];
            const statusCfg = STATUSES.find((s) => s.value === item.status) ?? STATUSES[0];

            return (
              <div key={item.id} className={`card transition-all ${
                item.priority === "critical" ? "border-red-800/60" : ""
              }`}>
                {/* Row */}
                <div className="flex items-center gap-3">
                  {/* Type icon */}
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    item.type === "bug" ? "bg-red-900/40" : "bg-violet-900/40"
                  }`}>
                    {item.type === "bug"
                      ? <Bug className="w-4 h-4 text-red-400" />
                      : <Lightbulb className="w-4 h-4 text-violet-400" />}
                  </div>

                  {/* Title + meta */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{item.title}</span>
                      <span className={`text-xs font-bold ${priorityCfg.color}`}>
                        [{priorityCfg.label}]
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 flex gap-3 mt-0.5">
                      {item.userEmail && <span>{item.userEmail}</span>}
                      {item.pageUrl && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {item.pageUrl}</span>}
                      {item.gameSlug && <span className="flex items-center gap-1"><Gamepad2 className="w-3 h-3" /> {item.gameSlug}</span>}
                      <span>{new Date(item.createdAt).toLocaleDateString("th-TH")}</span>
                    </div>
                  </div>

                  {/* Upvotes */}
                  <div className="flex items-center gap-1 text-sm text-gray-400 flex-shrink-0">
                    <ThumbsUp className="w-4 h-4" />
                    {item.upvotes}
                  </div>

                  {/* Status dropdown */}
                  <div className="relative flex-shrink-0">
                    <select
                      value={item.status}
                      onChange={(e) => updateStatus(item.id, e.target.value)}
                      disabled={saving === item.id}
                      className={`appearance-none bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none cursor-pointer ${statusCfg.color}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Priority dropdown */}
                  <div className="relative flex-shrink-0">
                    <select
                      value={item.priority}
                      onChange={(e) => updateStatus(item.id, item.status, e.target.value)}
                      disabled={saving === item.id}
                      className={`appearance-none bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none cursor-pointer ${priorityCfg.color}`}
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Expand toggle */}
                  <button
                    onClick={() => setExpanded(isExpanded ? null : item.id)}
                    className="p-1.5 rounded-lg hover:bg-gray-700 text-gray-400 flex-shrink-0"
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                  </button>
                </div>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-gray-800 space-y-3">
                    <div>
                      <div className="text-xs text-gray-500 mb-1 font-medium">รายละเอียด</div>
                      <p className="text-sm text-gray-300 whitespace-pre-wrap bg-gray-800 rounded-lg p-3">
                        {item.description}
                      </p>
                    </div>

                    <div>
                      <div className="text-xs text-gray-500 mb-1 font-medium">โน้ตของ Admin</div>
                      <div className="flex gap-2">
                        <textarea
                          value={notes[item.id] ?? ""}
                          onChange={(e) => setNotes((p) => ({ ...p, [item.id]: e.target.value }))}
                          rows={2}
                          placeholder="ใส่โน้ตสำหรับ team (ไม่แสดงต่อผู้ใช้)"
                          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500 resize-none"
                        />
                        <button
                          onClick={() => saveNote(item.id)}
                          disabled={saving === item.id}
                          className="btn-primary text-xs px-3 py-2 self-end"
                        >
                          {saving === item.id ? "..." : "บันทึก"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
