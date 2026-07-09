"use client";

import { useState, useEffect } from "react";
import { X, Bug, Lightbulb, Send, CheckCircle, ChevronDown } from "lucide-react";
import { GAMES } from "@/lib/games";

type FeedbackType = "bug" | "feature";

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: FeedbackType;
  pageUrl?: string;
}

export default function FeedbackModal({
  isOpen,
  onClose,
  defaultType = "bug",
  pageUrl,
}: FeedbackModalProps) {
  const [type, setType] = useState<FeedbackType>(defaultType);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [gameSlug, setGameSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  // รีเซ็ตเมื่อเปิดใหม่
  useEffect(() => {
    if (isOpen) {
      setType(defaultType);
      setTitle("");
      setDescription("");
      setGameSlug("");
      setDone(false);
      setError("");
    }
  }, [isOpen, defaultType]);

  // ปิดด้วย Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        title,
        description,
        gameSlug: gameSlug || null,
        pageUrl: pageUrl ?? (typeof window !== "undefined" ? window.location.pathname : null),
      }),
    });

    if (res.ok) {
      setDone(true);
      setTimeout(onClose, 2500);
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "เกิดข้อผิดพลาด กรุณาลองใหม่");
    }
    setLoading(false);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <h2 className="font-bold text-lg">ส่ง Feedback</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-800 transition-colors text-gray-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {done ? (
          /* Success state */
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-green-900/40 border border-green-700 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
            <h3 className="font-bold text-lg">ขอบคุณสำหรับ Feedback!</h3>
            <p className="text-sm text-gray-400">
              {type === "bug"
                ? "รับทราบแล้วครับ ทีมงานจะตรวจสอบปัญหาโดยเร็วที่สุด"
                : "ข้อเสนอแนะของคุณจะช่วยพัฒนาเว็บให้ดีขึ้นครับ"}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Type Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType("bug")}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-semibold transition-all ${
                  type === "bug"
                    ? "bg-red-900/40 border-red-600 text-red-400"
                    : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600"
                }`}
              >
                <Bug className="w-4 h-4" />
                รายงานปัญหา
              </button>
              <button
                type="button"
                onClick={() => setType("feature")}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-semibold transition-all ${
                  type === "feature"
                    ? "bg-violet-900/40 border-violet-600 text-violet-400"
                    : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600"
                }`}
              >
                <Lightbulb className="w-4 h-4" />
                สิ่งที่อยากให้มี
              </button>
            </div>

            {/* Context hint */}
            <p className="text-xs text-gray-500 flex items-start gap-1.5">
              {type === "bug" ? (
                <Bug className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              ) : (
                <Lightbulb className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              )}
              <span>
                {type === "bug"
                  ? "อธิบายปัญหาที่พบ ขั้นตอนที่ทำให้เกิดปัญหา และผลที่คาดว่าจะได้"
                  : "อธิบายฟีเจอร์หรือสิ่งที่อยากให้เพิ่ม พร้อมเหตุผลว่าจะเป็นประโยชน์อย่างไร"}
              </span>
            </p>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">
                หัวข้อ <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  type === "bug"
                    ? "เช่น หน้า Daily Shop โหลดไม่ขึ้น"
                    : "เช่น อยากให้มีระบบ LFG หาเพื่อนร่วมทีม"
                }
                maxLength={120}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-violet-500 transition-colors"
              />
              <div className="text-right text-xs text-gray-600 mt-1">{title.length}/120</div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">
                รายละเอียด <span className="text-red-400">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  type === "bug"
                    ? "1. เข้าหน้า Daily Shop\n2. กด refresh\n3. หน้าจอค้าง ไม่โหลดข้อมูล\n\nOS: Windows 11 / Browser: Chrome 124"
                    : "อยากให้มีฟีเจอร์... เพราะ...\nจะช่วยให้..."
                }
                rows={5}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-violet-500 transition-colors resize-none"
              />
            </div>

            {/* Game (optional) */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">
                เกมที่เกี่ยวข้อง
                <span className="text-gray-600 text-xs ml-1">(ถ้ามี)</span>
              </label>
              <div className="relative">
                <select
                  value={gameSlug}
                  onChange={(e) => setGameSlug(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-violet-500 transition-colors appearance-none"
                >
                  <option value="">ไม่ระบุ / ทั่วไป</option>
                  {GAMES.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              </div>
            </div>

            {error && (
              <div className="bg-red-900/30 border border-red-700 rounded-lg px-3 py-2 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !title || !description}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  ส่ง{type === "bug" ? "รายงานปัญหา" : "ข้อเสนอแนะ"}
                </>
              )}
            </button>

            <p className="text-xs text-center text-gray-600">
              Feedback ของคุณจะถูกส่งถึงทีมงานโดยตรง
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
