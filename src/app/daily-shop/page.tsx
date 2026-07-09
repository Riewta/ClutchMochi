"use client";

import { useState, useEffect } from "react";
import {
  ShoppingBag,
  Heart,
  Clock,
  Bell,
  Star,
  Lock,
  Ghost,
  Skull,
  Wind,
  Gem,
  Swords,
  Zap,
  Disc3,
  Target,
  Flame,
  Check,
  type LucideIcon,
} from "lucide-react";
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// ─── Types ────────────────────────────────────────────────────────────────────

type Rarity = "uncommon" | "rare" | "epic" | "legendary";

interface ShopItem {
  id: number;
  name: string;
  game: string;
  rarity: Rarity;
  price: number;
  currency: string;
  icon: LucideIcon;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const TODAY_SHOP: ShopItem[] = [
  {
    id: 1,
    name: "Phantom // Reaver",
    game: "VALORANT",
    rarity: "legendary",
    price: 2675,
    currency: "VP",
    icon: Ghost,
  },
  {
    id: 2,
    name: "Oni Phantom Bundle",
    game: "VALORANT",
    rarity: "epic",
    price: 7100,
    currency: "VP",
    icon: Skull,
  },
  {
    id: 3,
    name: "Celestial Fan",
    game: "VALORANT",
    rarity: "rare",
    price: 1775,
    currency: "VP",
    icon: Wind,
  },
  {
    id: 4,
    name: "Prism III Vandal",
    game: "VALORANT",
    rarity: "uncommon",
    price: 875,
    currency: "VP",
    icon: Gem,
  },
  {
    id: 5,
    name: "Night Market Knife",
    game: "VALORANT",
    rarity: "legendary",
    price: 4350,
    currency: "VP",
    icon: Swords,
  },
  {
    id: 6,
    name: "Glitchpop Dagger",
    game: "VALORANT",
    rarity: "epic",
    price: 3550,
    currency: "VP",
    icon: Zap,
  },
];

const WISHLIST_ITEMS: ShopItem[] = [
  {
    id: 1,
    name: "Phantom // Reaver",
    game: "VALORANT",
    rarity: "legendary",
    price: 2675,
    currency: "VP",
    icon: Ghost,
  },
  {
    id: 7,
    name: "Karambit | Doppler",
    game: "CS2",
    rarity: "legendary",
    price: 48000,
    currency: "฿",
    icon: Disc3,
  },
  {
    id: 8,
    name: "Operator // Prime",
    game: "VALORANT",
    rarity: "epic",
    price: 5350,
    currency: "VP",
    icon: Target,
  },
];

// IDs of wishlist items that are also in today's shop
const IN_SHOP_TODAY = new Set(
  WISHLIST_ITEMS.filter((w) => TODAY_SHOP.some((s) => s.id === w.id)).map((w) => w.id)
);

// ─── Helpers ─────────────────────────────────────────────────────────────────

const RARITY_STYLES: Record<Rarity, string> = {
  uncommon: "bg-green-900/50 text-green-400 border-green-700",
  rare: "bg-blue-900/50 text-blue-300 border-blue-700",
  epic: "bg-purple-900/50 text-purple-300 border-purple-700",
  legendary: "bg-amber-900/50 text-amber-400 border-amber-700",
};

const RARITY_LABEL: Record<Rarity, string> = {
  uncommon: "Uncommon",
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

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

// ─── Page ────────────────────────────────────────────────────────────────────

// Start: 14h 32m 10s
const INITIAL_SECONDS = 14 * 3600 + 32 * 60 + 10;

export default function DailyShopPage() {
  const { t } = useLanguage();
  const [seconds, setSeconds] = useState(INITIAL_SECONDS);
  const [wishlistedLocal, setWishlistedLocal] = useState<Set<number>>(
    new Set(WISHLIST_ITEMS.map((w) => w.id))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hh = Math.floor(seconds / 3600);
  const mm = Math.floor((seconds % 3600) / 60);
  const ss = seconds % 60;

  const toggleWishlist = (id: number) => {
    setWishlistedLocal((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto">
      {/* ── Header & Countdown ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
            <ShoppingBag className="text-violet-400" size={30} />
            {t("dailyShop.title")}
          </h1>
          <p className="text-gray-400 mt-1">{t("dailyShop.subtitle")}</p>
        </div>

        {/* Countdown */}
        <div className="card flex items-center gap-3 shrink-0">
          <Clock size={18} className="text-violet-400" />
          <div>
            <p className="text-xs text-gray-500 mb-0.5">{t("dailyShop.resetIn")}</p>
            <div className="flex items-center gap-1">
              {[pad(hh), pad(mm), pad(ss)].map((unit, i) => (
                <span key={i} className="flex items-center gap-1">
                  <span className="bg-gray-800 border border-gray-700 rounded-lg px-2.5 py-1 text-xl font-mono font-bold text-white tabular-nums">
                    {unit}
                  </span>
                  {i < 2 && <span className="text-violet-400 font-bold text-lg">:</span>}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Today's Shop ── */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Star size={18} className="text-amber-400" />
          {t("dailyShop.todayShop")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TODAY_SHOP.map((item, i) => {
            const inWishlist = wishlistedLocal.has(item.id);
            const isWishlistHit = IN_SHOP_TODAY.has(item.id);

            return (
              <Reveal
                key={item.id}
                delay={(i % 3) * 60}
                distance={12}
                className={`card relative flex flex-col gap-3 transition-all ${
                  isWishlistHit
                    ? "border-amber-600/60 bg-amber-950/10"
                    : "hover:border-violet-700"
                }`}
              >
                {/* Wishlist hit banner */}
                {isWishlistHit && (
                  <div className="flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-900/30 border border-amber-800/50 rounded-lg px-2 py-1">
                    <Flame size={12} className="shrink-0" /> {t("dailyShop.inWishlistBanner")}
                  </div>
                )}

                {/* Item Icon */}
                <div className="w-full h-28 bg-gray-800/60 rounded-xl flex items-center justify-center">
                  <item.icon size={40} className="text-gray-300" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white text-sm">{item.name}</p>
                      <p className="text-xs text-gray-400">{item.game}</p>
                    </div>
                    <button
                      onClick={() => toggleWishlist(item.id)}
                      className={`shrink-0 transition-colors ${
                        inWishlist ? "text-red-400" : "text-gray-600 hover:text-red-400"
                      }`}
                    >
                      <Heart size={17} fill={inWishlist ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <RarityBadge rarity={item.rarity} />

                  <div className="flex items-center justify-between">
                    <p className="text-white font-bold text-base">
                      {item.price.toLocaleString()}{" "}
                      <span className="text-violet-400 text-sm">{item.currency}</span>
                    </p>
                    {inWishlist ? (
                      <span className="text-xs text-green-400 font-medium flex items-center gap-1">
                        <Heart size={11} fill="currentColor" className="text-red-400" />
                        In Wishlist <Check size={11} />
                      </span>
                    ) : (
                      <button
                        onClick={() => toggleWishlist(item.id)}
                        className="text-xs px-2 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 transition-colors flex items-center gap-1"
                      >
                        <Heart size={11} /> {t("dailyShop.addToWishlist")}
                      </button>
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ── My Wishlist ── */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Heart size={18} className="text-red-400" fill="currentColor" />
          {t("dailyShop.myWishlist")}
        </h2>
        <div className="space-y-3">
          {WISHLIST_ITEMS.map((item, i) => {
            const inShopToday = IN_SHOP_TODAY.has(item.id);
            return (
              <Reveal
                key={item.id}
                delay={i * 60}
                className={`card flex items-center gap-4 transition-all ${
                  inShopToday
                    ? "border-amber-600/50 bg-amber-950/10"
                    : "hover:border-gray-700"
                }`}
              >
                <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center shrink-0">
                  <item.icon size={20} className="text-gray-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-white text-sm">{item.name}</p>
                    {inShopToday && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-900/40 text-amber-400 border border-amber-800/50 font-medium inline-flex items-center gap-1">
                        <Flame size={10} /> {t("dailyShop.onSaleToday")}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <RarityBadge rarity={item.rarity} />
                    <span className="text-xs text-gray-400">{item.game}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-white text-sm">
                    {item.price.toLocaleString()}{" "}
                    <span className="text-violet-400 text-xs">{item.currency}</span>
                  </p>
                  <button className="mt-1 flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-colors">
                    <Bell size={11} /> {t("dailyShop.notifyMe")}
                  </button>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ── Premium Feature Callout ── */}
      <section>
        <div className="card bg-gradient-to-r from-amber-950/40 to-violet-950/40 border-amber-800/40">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-amber-900/50 rounded-xl flex items-center justify-center shrink-0">
              <Lock size={18} className="text-amber-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold text-white">{t("dailyShop.premiumMultiAccount")}</h3>
                <span className="badge-premium text-xs px-2 py-0.5 rounded-full bg-amber-900/60 text-amber-400 border border-amber-700">
                  Premium
                </span>
              </div>
              <p className="text-sm text-gray-400">
                {t("dailyShop.premiumMultiDesc")}
              </p>
              <ul className="mt-2 space-y-1">
                {[
                  t("dailyShop.premiumFeature1"),
                  t("dailyShop.premiumFeature2"),
                  t("dailyShop.premiumFeature3"),
                ].map((f) => (
                  <li key={f} className="text-xs text-gray-400 flex items-center gap-2">
                    <Star size={10} className="text-amber-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <button className="btn-primary shrink-0 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium transition-colors">
              {t("dailyShop.upgrade")}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
