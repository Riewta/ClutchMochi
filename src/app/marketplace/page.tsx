"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  Bell,
  Heart,
  Filter,
  Search,
  Lock,
  Star,
} from "lucide-react";
import GameFilterBar from "@/components/GameFilterBar";
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// ─── Types ────────────────────────────────────────────────────────────────────

type Rarity = "common" | "rare" | "epic" | "legendary";
type RarityFilter = "all" | Rarity;

interface MarketItem {
  id: number;
  name: string;
  game: string;
  rarity: Rarity;
  type: string;
  price: number;
  change24h: number;
  iconUrl: string;
  priceHistory: number[];
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const ITEMS: MarketItem[] = [
  {
    id: 1,
    name: "Phantom // Oni",
    game: "VALORANT",
    rarity: "legendary",
    type: "Weapon Skin",
    price: 7100,
    change24h: 3.2,
    iconUrl: "/icons/items/phantom-oni.jpg",
    priceHistory: [6800, 6900, 7000, 6950, 7100, 7050, 7100],
  },
  {
    id: 2,
    name: "Karambit | Fade",
    game: "CS2",
    rarity: "legendary",
    type: "Knife",
    price: 45200,
    change24h: -1.4,
    iconUrl: "/icons/items/karambit-fade.png",
    priceHistory: [44000, 45000, 46000, 45500, 45200, 45300, 45200],
  },
  {
    id: 3,
    name: "Vandal // Prime",
    game: "VALORANT",
    rarity: "epic",
    type: "Weapon Skin",
    price: 2675,
    change24h: 0.8,
    iconUrl: "/icons/items/vandal-prime.jpeg",
    priceHistory: [2600, 2620, 2650, 2640, 2670, 2660, 2675],
  },
  {
    id: 4,
    name: "AK-47 | Asiimov",
    game: "CS2",
    rarity: "rare",
    type: "Rifle Skin",
    price: 1850,
    change24h: -0.5,
    iconUrl: "/icons/items/ak47-asiimov.png",
    priceHistory: [1900, 1880, 1870, 1865, 1860, 1855, 1850],
  },
  {
    id: 5,
    name: "Operator // Glitchpop",
    game: "VALORANT",
    rarity: "epic",
    type: "Weapon Skin",
    price: 5350,
    change24h: 5.1,
    iconUrl: "/icons/items/operator-glitchpop.jpeg",
    priceHistory: [5000, 5050, 5100, 5200, 5250, 5300, 5350],
  },
  {
    id: 6,
    name: "M4A4 | Neo-Noir",
    game: "CS2",
    rarity: "rare",
    type: "Rifle Skin",
    price: 980,
    change24h: 1.2,
    iconUrl: "/icons/items/m4a4-neonoir.jpeg",
    priceHistory: [950, 960, 970, 965, 975, 978, 980],
  },
  {
    id: 7,
    name: "Classic // Reaver",
    game: "VALORANT",
    rarity: "rare",
    type: "Weapon Skin",
    price: 875,
    change24h: -2.1,
    iconUrl: "/icons/items/classic-reaver.jpeg",
    priceHistory: [900, 895, 890, 885, 880, 878, 875],
  },
  {
    id: 8,
    name: "P250 | Sand Dune",
    game: "CS2",
    rarity: "common",
    type: "Pistol Skin",
    price: 45,
    change24h: 0.0,
    iconUrl: "/icons/items/p250-sanddune.png",
    priceHistory: [44, 45, 45, 45, 45, 45, 45],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const RARITY_STYLES: Record<Rarity, string> = {
  common: "bg-gray-700 text-gray-300 border-gray-600",
  rare: "bg-blue-900/60 text-blue-300 border-blue-700",
  epic: "bg-purple-900/60 text-purple-300 border-purple-700",
  legendary: "bg-amber-900/60 text-amber-400 border-amber-700",
};

const RARITY_LABEL: Record<Rarity, string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

function RarityBadge({ rarity }: { rarity: Rarity }) {
  return (
    <span
      className={`text-xs px-2 py-0.5 rounded-full border font-medium ${RARITY_STYLES[rarity]}`}
    >
      {RARITY_LABEL[rarity]}
    </span>
  );
}

function MiniBarChart({ data, positive }: { data: number[]; positive: boolean }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  return (
    <div className="flex items-end gap-0.5 h-8">
      {data.map((v, i) => (
        <div
          key={i}
          className={`w-2 rounded-sm ${positive ? "bg-green-500/70" : "bg-red-500/70"}`}
          style={{ height: `${((v - min) / range) * 100}%`, minHeight: "4px" }}
        />
      ))}
    </div>
  );
}

function PriceHistoryChart({ item }: { item: MarketItem }) {
  const max = Math.max(...item.priceHistory);
  const min = Math.min(...item.priceHistory);
  const range = max - min || 1;
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-white">{item.name}</h3>
          <p className="text-xs text-gray-400">{item.game} · {RARITY_LABEL[item.rarity]}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-white">฿{item.price.toLocaleString()}</p>
          <p
            className={`text-sm font-medium ${
              item.change24h >= 0 ? "text-green-400" : "text-red-400"
            }`}
          >
            {item.change24h >= 0 ? "+" : ""}
            {item.change24h}% (24h)
          </p>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="flex items-end gap-2 h-32 mb-2">
        {item.priceHistory.map((v, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full rounded-t-sm bg-violet-600/70 hover:bg-violet-500 transition-colors"
              style={{ height: `${((v - min) / range) * 100}%`, minHeight: "8px" }}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        {labels.map((l, i) => (
          <div key={i} className="flex-1 text-center text-xs text-gray-500">
            {l}
          </div>
        ))}
      </div>

      {/* Premium notice */}
      <div className="mt-4 flex items-center gap-2 p-3 bg-amber-900/20 border border-amber-800/40 rounded-lg text-sm">
        <Lock size={14} className="text-amber-400 shrink-0" />
        <span className="text-gray-300">
          <span className="text-gray-400">Free users:</span> 3-day history &nbsp;|&nbsp;
          <span className="text-amber-400 font-medium">Premium</span>: 1-year history
        </span>
        <Star size={13} className="text-amber-400 ml-auto shrink-0" />
      </div>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function MarketplacePage() {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>("all");
  const [typeFilter, setTypeFilter] = useState("ทุกประเภท");
  const [maxPrice, setMaxPrice] = useState("");
  const [wishlisted, setWishlisted] = useState<Set<number>>(new Set([1, 3]));
  const [selectedItem, setSelectedItem] = useState<MarketItem>(ITEMS[0]);
  const [chartVisible, setChartVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setChartVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  const SLUG_TO_NAME: Record<string, string> = {
    valorant: "VALORANT", cs2: "CS2", lol: "LoL",
    dota2: "Dota 2", rov: "RoV", apex: "Apex Legends",
  };

  const toggleWishlist = (id: number) => {
    setWishlisted((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const allTypes = ["ทุกประเภท", ...Array.from(new Set(ITEMS.map((i) => i.type)))];

  const filtered = ITEMS.filter((item) => {
    if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (selectedGame && item.game !== (SLUG_TO_NAME[selectedGame] ?? selectedGame)) return false;
    if (rarityFilter !== "all" && item.rarity !== rarityFilter) return false;
    if (typeFilter !== "ทุกประเภท" && item.type !== typeFilter) return false;
    if (maxPrice && item.price > Number(maxPrice)) return false;
    return true;
  });

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
            <TrendingUp className="text-violet-400" size={30} />
            {t("marketplace.title")}
          </h1>
          <p className="text-gray-400 mt-1">{t("marketplace.subtitle")}</p>
        </div>
      </div>

      {/* ── Price Chart Overview ── */}
      <div className="card bg-gradient-to-br from-gray-900 to-gray-800/50">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <TrendingUp size={16} className="text-violet-400" />
            {t("marketplace.marketOverview")}
          </h2>
          <span className="text-xs text-gray-500">{t("marketplace.mockData")}</span>
        </div>
        <div className="flex items-end gap-1 h-16">
          {[40, 55, 45, 70, 60, 80, 75, 90, 85, 95, 88, 100].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-violet-600/50 hover:bg-violet-500/70 transition-[height,background-color] duration-700 ease-out"
              style={{
                height: chartVisible ? `${h}%` : "0%",
                transitionDelay: chartVisible ? `${i * 50}ms` : "0ms",
              }}
            />
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-600 mt-1">
          <span>{t("marketplace.daysAgo7")}</span>
          <span>{t("marketplace.today")}</span>
        </div>
      </div>

      {/* ── Game Filter ── */}
      <GameFilterBar
        selectedGame={selectedGame}
        onSelect={setSelectedGame}
        showAll
      />

      {/* ── Filters ── */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3 text-sm font-medium text-gray-300">
          <Filter size={15} /> {t("marketplace.filters")}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              type="text"
              placeholder={t("marketplace.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-600"
            />
          </div>
          {/* Rarity */}
          <select
            value={rarityFilter}
            onChange={(e) => setRarityFilter(e.target.value as RarityFilter)}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:border-violet-600"
          >
            <option value="all">{t("marketplace.allRarity")}</option>
            <option value="common">Common</option>
            <option value="rare">Rare</option>
            <option value="epic">Epic</option>
            <option value="legendary">Legendary</option>
          </select>
          {/* Type */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:border-violet-600"
          >
            {allTypes.map((tp) => (
              <option key={tp} value={tp}>{tp === "ทุกประเภท" ? t("marketplace.allTypes") : tp}</option>
            ))}
          </select>
          {/* Max Price */}
          <input
            type="number"
            placeholder={t("marketplace.maxPricePlaceholder")}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-600"
          />
        </div>
      </div>

      {/* ── Item Grid ── */}
      <div>
        <p className="text-sm text-gray-500 mb-3">
          {filtered.length} {t("marketplace.itemsCount")}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((item, i) => (
            <Reveal
              key={item.id}
              delay={(i % 4) * 60}
              as="div"
              distance={12}
              className=""
            >
            <div
              onClick={() => setSelectedItem(item)}
              className={`card cursor-pointer transition-all hover:border-violet-600 ${
                selectedItem.id === item.id ? "border-violet-600 bg-violet-950/20" : ""
              }`}
            >
              {/* Item Image */}
              <div className="w-full h-24 bg-gray-800 rounded-lg overflow-hidden mb-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.iconUrl} alt={item.name} className="w-full h-full object-cover" />
              </div>

              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white text-sm leading-tight">{item.name}</p>
                    <p className="text-xs text-gray-400">{item.game}</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(item.id);
                    }}
                    className={`shrink-0 transition-colors ${
                      wishlisted.has(item.id) ? "text-red-400" : "text-gray-600 hover:text-red-400"
                    }`}
                  >
                    <Heart size={16} fill={wishlisted.has(item.id) ? "currentColor" : "none"} />
                  </button>
                </div>

                <RarityBadge rarity={item.rarity} />

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-bold">฿{item.price.toLocaleString()}</p>
                    <p
                      className={`text-xs font-medium flex items-center gap-0.5 ${
                        item.change24h >= 0 ? "text-green-400" : "text-red-400"
                      }`}
                    >
                      <TrendingUp size={10} />
                      {item.change24h >= 0 ? "+" : ""}
                      {item.change24h}%
                    </p>
                  </div>
                  <MiniBarChart data={item.priceHistory} positive={item.change24h >= 0} />
                </div>

                <button
                  onClick={(e) => e.stopPropagation()}
                  className="w-full flex items-center justify-center gap-1 py-1.5 text-xs rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-violet-300 transition-colors"
                >
                  <Bell size={12} /> {t("marketplace.setAlert")}
                </button>
              </div>
            </div>
            </Reveal>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-4 text-center py-12 text-gray-500">
              {t("marketplace.noItemsFound")}
            </div>
          )}
        </div>
      </div>

      {/* ── Price History for Selected Item ── */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-violet-400" />
          {t("marketplace.priceHistory")}
        </h2>
        <PriceHistoryChart item={selectedItem} />
      </section>
    </div>
  );
}
