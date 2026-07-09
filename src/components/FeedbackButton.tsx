"use client";

import { useState } from "react";
import { MessageSquarePlus, Bug, Lightbulb } from "lucide-react";
import FeedbackModal from "./FeedbackModal";

type FeedbackType = "bug" | "feature";

export default function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<FeedbackType>("bug");
  const [menuOpen, setMenuOpen] = useState(false);

  function openWith(t: FeedbackType) {
    setType(t);
    setMenuOpen(false);
    setOpen(true);
  }

  return (
    <>
      {/* Floating button group */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        {/* Sub-menu */}
        {menuOpen && (
          <div className="flex flex-col gap-2 items-end">
            <button
              onClick={() => openWith("bug")}
              className="flex items-center gap-2 bg-gray-900 border border-red-700/60 text-red-400 hover:bg-red-900/30 px-4 py-2 rounded-full text-sm font-semibold shadow-lg transition-all"
            >
              <Bug className="w-4 h-4" />
              รายงานปัญหา
            </button>
            <button
              onClick={() => openWith("feature")}
              className="flex items-center gap-2 bg-gray-900 border border-violet-700/60 text-violet-400 hover:bg-violet-900/30 px-4 py-2 rounded-full text-sm font-semibold shadow-lg transition-all"
            >
              <Lightbulb className="w-4 h-4" />
              สิ่งที่อยากให้มี
            </button>
          </div>
        )}

        {/* Main toggle button */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className={`flex items-center gap-2 px-4 py-3 rounded-full shadow-2xl font-semibold text-sm transition-all ${
            menuOpen
              ? "bg-gray-700 text-gray-300"
              : "bg-violet-600 hover:bg-violet-500 text-white glow-purple"
          }`}
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span className="hidden sm:inline">Feedback</span>
        </button>
      </div>

      {/* Backdrop ปิด sub-menu */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <FeedbackModal
        isOpen={open}
        onClose={() => setOpen(false)}
        defaultType={type}
      />
    </>
  );
}
