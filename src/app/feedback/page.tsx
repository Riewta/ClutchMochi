"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Bug, Lightbulb, ThumbsUp, Clock, CheckCircle,
  CircleDot, Flame, Search, MessageSquarePlus
} from "lucide-react";
import FeedbackModal from "@/components/FeedbackModal";
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n/LanguageContext";

type FeedbackType = "all" | "bug" | "feature";
type SortMode = "upvotes" | "newest";

interface FeedbackItem {
  id: string;
  type: "bug" | "feature";
  title: string;
  description: string;
  status: string;
  upvotes: number;
  gameSlug: string | null;
  createdAt: string;
  _count: { upvotedBy: number };
}

const STATUS_CONFIG: Record<string, { labelKey: string; color: string; icon: typeof CheckCircle }> = {
  open:       { labelKey: "statusOpen",     color: "text-blue-400 bg-blue-900/30 border-blue-700/40",    icon: CircleDot },
  in_review:  { labelKey: "statusInReview", color: "text-amber-400 bg-amber-900/30 border-amber-700/40", icon: Clock },
  planned:    { labelKey: "statusPlanned",  color: "text-violet-400 bg-violet-900/30 border-violet-700/40", icon: Flame },
  completed:  { labelKey: "statusCompleted", color: "text-green-400 bg-green-900/30 border-green-700/40",  icon: CheckCircle },
  closed:     { labelKey: "statusClosed",   color: "text-gray-400 bg-gray-800 border-gray-700",           icon: CheckCircle },
};

export default function FeedbackPage() {
  const { t } = useLanguage();
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<FeedbackType>("all");
  const [sort, setSort] = useState<SortMode>("upvotes");
  const [search, setSearch] = useState("");
  const [upvoted, setUpvoted] = useState<Set<string>>(new Set());
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"bug" | "feature">("bug");

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ sort, limit: "50" });
    if (typeFilter !== "all") params.set("type", typeFilter);
    const res = await fetch(`/api/feedback?${params}`);
    if (res.ok) setItems(await res.json());
    setLoading(false);
  }, [typeFilter, sort]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const filtered = items.filter((i) =>
    !search || i.title.toLowerCase().includes(search.toLowerCase()) ||
    i.description.toLowerCase().includes(search.toLowerCase())
  );

  async function handleUpvote(id: string) {
    const res = await fetch(`/api/feedback/${id}/upvote`, { method: "POST" });
    if (res.ok) {
      const { action } = await res.json();
      setUpvoted((prev) => {
        const next = new Set(prev);
        action === "added" ? next.add(id) : next.delete(id);
        return next;
      });
      setItems((prev) =>
        prev.map((i) =>
          i.id === id
            ? { ...i, upvotes: i.upvotes + (action === "added" ? 1 : -1) }
            : i
        )
      );
    }
  }

  function openModal(type: "bug" | "feature") {
    setModalType(type);
    setModalOpen(true);
  }

  const bugCount = items.filter((i) => i.type === "bug").length;
  const featureCount = items.filter((i) => i.type === "feature").length;
  const plannedCount = items.filter((i) => i.status === "planned" || i.status === "completed").length;

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <MessageSquarePlus className="w-6 h-6 text-violet-400" />
            {t('feedback.title')}
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {t('feedback.subtitle')}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => openModal("bug")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-900/30 border border-red-700/50 text-red-400 hover:bg-red-900/50 text-sm font-medium transition-colors"
          >
            <Bug className="w-4 h-4" /> {t('feedback.reportBug')}
          </button>
          <button
            onClick={() => openModal("feature")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-violet-900/30 border border-violet-700/50 text-violet-400 hover:bg-violet-900/50 text-sm font-medium transition-colors"
          >
            <Lightbulb className="w-4 h-4" /> {t('feedback.requestFeature')}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: t('feedback.bugReports'), value: bugCount, color: "text-red-400", icon: Bug },
          { label: t('feedback.featureRequests'), value: featureCount, color: "text-violet-400", icon: Lightbulb },
          { label: t('feedback.plannedCompleted'), value: plannedCount, color: "text-green-400", icon: CheckCircle },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <Reveal key={s.label} delay={i * 60} className="card flex items-center gap-3">
              <Icon className={`w-5 h-5 ${s.color} flex-shrink-0`} />
              <div>
                <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-gray-500">{s.label}</div>
              </div>
            </Reveal>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        {/* Type */}
        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg">
          {(["all", "bug", "feature"] as const).map((typeTab) => (
            <button
              key={typeTab}
              onClick={() => setTypeFilter(typeTab)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                typeFilter === typeTab ? "bg-violet-600 text-white" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {typeTab === "all" ? (
                t('feedback.all')
              ) : typeTab === "bug" ? (
                <span className="inline-flex items-center gap-1"><Bug className="w-3.5 h-3.5" /> {t('feedback.bugLabel')}</span>
              ) : (
                <span className="inline-flex items-center gap-1"><Lightbulb className="w-3.5 h-3.5" /> {t('feedback.featureLabel')}</span>
              )}
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg">
          {(["upvotes", "newest"] as const).map((sortMode) => (
            <button
              key={sortMode}
              onClick={() => setSort(sortMode)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                sort === sortMode ? "bg-violet-600 text-white" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {sortMode === "upvotes" ? (
                <span className="inline-flex items-center gap-1"><Flame className="w-3.5 h-3.5" /> {t('feedback.sortPopular')}</span>
              ) : (
                <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {t('feedback.sortLatest')}</span>
              )}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('feedback.searchPlaceholder')}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-violet-500"
          />
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse h-24 bg-gray-800" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <MessageSquarePlus className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>{t('feedback.noFeedback')}</p>
          <p className="text-sm mt-1">{t('feedback.beFirst')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item, i) => {
            const StatusIcon = STATUS_CONFIG[item.status]?.icon ?? CircleDot;
            const statusCfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.open;
            const hasUpvoted = upvoted.has(item.id);

            return (
              <Reveal key={item.id} delay={(i % 10) * 40} className="card flex gap-4 hover:border-gray-600 transition-colors">
                {/* Upvote */}
                <button
                  onClick={() => handleUpvote(item.id)}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg border transition-all flex-shrink-0 ${
                    hasUpvoted
                      ? "bg-violet-900/40 border-violet-600 text-violet-400"
                      : "bg-gray-800 border-gray-700 text-gray-400 hover:border-violet-600 hover:text-violet-400"
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span className="text-xs font-bold">{item.upvotes}</span>
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 flex-wrap mb-1">
                    {/* Type badge */}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                      item.type === "bug"
                        ? "bg-red-900/40 text-red-400 border border-red-700/40"
                        : "bg-violet-900/40 text-violet-400 border border-violet-700/40"
                    }`}>
                      {item.type === "bug" ? (
                        <span className="inline-flex items-center gap-1"><Bug className="w-3 h-3" /> {t('feedback.bugLabel')}</span>
                      ) : (
                        <span className="inline-flex items-center gap-1"><Lightbulb className="w-3 h-3" /> {t('feedback.featureLabel')}</span>
                      )}
                    </span>

                    {/* Status */}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium border flex items-center gap-1 flex-shrink-0 ${statusCfg.color}`}>
                      <StatusIcon className="w-3 h-3" />
                      {t(`feedback.${statusCfg.labelKey}`)}
                    </span>

                    {/* Game */}
                    {item.gameSlug && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700 flex-shrink-0">
                        {item.gameSlug}
                      </span>
                    )}
                  </div>

                  <h3 className="font-semibold text-sm leading-snug mb-1">{item.title}</h3>
                  <p className="text-xs text-gray-400 line-clamp-2">{item.description}</p>

                  <div className="text-xs text-gray-600 mt-2">
                    {new Date(item.createdAt).toLocaleDateString("th-TH", {
                      day: "numeric", month: "short", year: "numeric"
                    })}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      )}

      <FeedbackModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); fetchItems(); }}
        defaultType={modalType}
      />
    </div>
  );
}

