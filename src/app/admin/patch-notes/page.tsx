"use client";

import { useState } from "react";
import { Plus, Send, CheckCircle, X } from "lucide-react";

const GAMES = ["VALORANT", "CS2", "League of Legends", "Dota 2", "RoV", "Honkai: Star Rail"];

interface ChangeEntry {
  character: string;
  type: "buff" | "nerf" | "rework";
  description: string;
}

export default function AdminPatchNotes() {
  const [form, setForm] = useState({
    game: "VALORANT",
    version: "",
    title: "",
    summary: "",
  });
  const [changes, setChanges] = useState<ChangeEntry[]>([
    { character: "", type: "buff", description: "" },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  function updateChange(idx: number, key: keyof ChangeEntry, value: string) {
    setChanges((prev) => prev.map((c, i) => i === idx ? { ...c, [key]: value } : c));
  }

  function addChange() {
    setChanges((prev) => [...prev, { character: "", type: "buff", description: "" }]);
  }

  function removeChange(idx: number) {
    setChanges((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch("/api/patch-notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, changes }),
    });
    if (res.ok) {
      setSuccess(true);
      setForm({ game: "VALORANT", version: "", title: "", summary: "" });
      setChanges([{ character: "", type: "buff", description: "" }]);
      setTimeout(() => setSuccess(false), 3000);
    }
    setSubmitting(false);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-black mb-1">Patch Notes</h1>
        <p className="text-gray-500 text-sm">อัปโหลด patch notes สำหรับแสดงเป็น Visual Infographic</p>
      </div>

      {success && (
        <div className="bg-green-900/30 border border-green-700 rounded-lg px-4 py-3 text-green-400 text-sm flex items-center gap-2">
          <CheckCircle className="w-4 h-4" /> เพิ่ม Patch Note สำเร็จ!
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">เกม</label>
            <select
              value={form.game}
              onChange={(e) => setForm((f) => ({ ...f, game: e.target.value }))}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-violet-500"
            >
              {GAMES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Version</label>
            <input
              type="text"
              value={form.version}
              onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))}
              placeholder="เช่น 10.10"
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1.5">หัวข้อ</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="เช่น VALORANT Patch 10.10 — Jett & Sage Buffs"
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1.5">สรุปโดยรวม</label>
          <textarea
            value={form.summary}
            onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
            rows={3}
            placeholder="สรุปการเปลี่ยนแปลงหลักของ patch นี้..."
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-violet-500 resize-none"
          />
        </div>

        {/* Changes */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm text-gray-400">การเปลี่ยนแปลง (บัฟ/เนิร์ฟ)</label>
            <button
              type="button"
              onClick={addChange}
              className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> เพิ่ม
            </button>
          </div>
          <div className="space-y-2">
            {changes.map((c, idx) => (
              <div key={idx} className="flex gap-2 items-start p-3 bg-gray-800/50 rounded-lg">
                <div className="flex-1 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={c.character}
                      onChange={(e) => updateChange(idx, "character", e.target.value)}
                      placeholder="ชื่อตัวละคร/ไอเทม"
                      className="flex-1 bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-violet-500"
                    />
                    <select
                      value={c.type}
                      onChange={(e) => updateChange(idx, "type", e.target.value)}
                      className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-violet-500"
                    >
                      <option value="buff">บัฟ</option>
                      <option value="nerf">เนิร์ฟ</option>
                      <option value="rework">Rework</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={c.description}
                    onChange={(e) => updateChange(idx, "description", e.target.value)}
                    placeholder="อธิบายการเปลี่ยนแปลง..."
                    className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-violet-500"
                  />
                </div>
                {changes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeChange(idx)}
                    className="text-gray-600 hover:text-red-400 text-xs mt-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full btn-primary flex items-center justify-center gap-2"
        >
          {submitting ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Send className="w-4 h-4" />
              เผยแพร่ Patch Note
            </>
          )}
        </button>
      </form>
    </div>
  );
}
