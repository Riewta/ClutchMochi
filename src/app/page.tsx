"use client";

import Link from "next/link";
import {
  Trophy, TrendingUp, ShoppingBag, Zap, Target, Radio,
  Crown, Users, Star, ArrowRight, Flame, Clock, Gamepad2, Swords
} from "lucide-react";
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const featuredTournaments = [
  { name: "VALORANT Weekly Cup #12", game: "VALORANT", prize: "5,000 บาท", teams: "14/16", status: "registration", date: "7 มิ.ย. 2026" },
  { name: "CS2 Showdown", game: "CS2", prize: "3,000 บาท", teams: "8/16", status: "ongoing", date: "กำลังแข่ง" },
  { name: "LoL Premium League", game: "League of Legends", prize: "10,000 บาท", teams: "6/8", status: "registration", date: "10 มิ.ย. 2026", premium: true },
];

const hotItems = [
  { name: "Reaver Vandal", game: "VALORANT", price: 8750, change: 5.2, dir: "up", rarity: "legendary" },
  { name: "Dragon Lore AWP", game: "CS2", price: 245000, change: 2.1, dir: "down", rarity: "legendary" },
  { name: "K/TAC Vandal", game: "VALORANT", price: 2350, change: 1.8, dir: "up", rarity: "rare" },
  { name: "Shadow Demon Set", game: "Dota 2", price: 1200, change: 0.5, dir: "down", rarity: "epic" },
];

const rarityColors: Record<string, string> = {
  common: "text-gray-400",
  rare: "text-blue-400",
  epic: "text-purple-400",
  legendary: "text-amber-400",
};

export default function Home() {
  const { t } = useLanguage();

  const stats = [
    { label: t("home.statUsers"), value: "12,847", icon: Users },
    { label: t("home.statTournaments"), value: "234", icon: Trophy },
    { label: t("home.statItems"), value: "1,209", icon: TrendingUp },
    { label: t("home.statStreamers"), value: "86", icon: Radio },
  ];

  const featureCards = [
    { href: "/quests", icon: Zap, color: "from-amber-600 to-orange-600", title: t("home.featureQuestsTitle"), desc: t("home.featureQuestsDesc") },
    { href: "/predictions", icon: Target, color: "from-blue-600 to-cyan-600", title: t("home.featurePredictionsTitle"), desc: t("home.featurePredictionsDesc") },
    { href: "/daily-shop", icon: ShoppingBag, color: "from-pink-600 to-rose-600", title: t("home.featureDailyShopTitle"), desc: t("home.featureDailyShopDesc") },
    { href: "/streamers", icon: Radio, color: "from-red-600 to-pink-600", title: t("home.featureStreamersTitle"), desc: t("home.featureStreamersDesc") },
    { href: "/patch-notes", icon: Star, color: "from-violet-600 to-purple-600", title: t("home.featurePatchNotesTitle"), desc: t("home.featurePatchNotesDesc") },
    { href: "/subscription", icon: Crown, color: "from-yellow-600 to-amber-600", title: t("home.featureSubscriptionTitle"), desc: t("home.featureSubscriptionDesc") },
  ];

  return (
    <div className="p-4 md:p-8 space-y-8">
      {/* Hero Banner */}
      <Reveal as="section" className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-violet-900/40 via-gray-900 to-cyan-900/30 border border-violet-500/20 p-4 sm:p-8">
        <div
          className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #7c3aed 0%, transparent 60%), radial-gradient(circle at 80% 50%, #06b6d4 0%, transparent 60%)" }}
        />
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-3">
            <Flame className="w-5 h-5 text-orange-400" />
            <span className="text-sm text-orange-400 font-semibold">{t("home.heroTag")}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
            <span className="gradient-text">Clutch Mochi</span>
            <br />
            <span className="text-white">{t("home.heroTitle2")}</span>
          </h1>
          <p className="text-gray-400 mb-6 text-lg">
            {t("home.heroDesc")}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/tournament" className="btn-primary flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              {t("home.joinTournament")}
            </Link>
            <Link href="/subscription" className="btn-outline flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400" />
              {t("common.premiumPass")}
            </Link>
          </div>
        </div>
      </Reveal>

      {/* Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Reveal key={stat.label} delay={i * 60} className="card flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-violet-600/20 flex items-center justify-center">
                <Icon className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <div className="text-xl font-bold">{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.label}</div>
              </div>
            </Reveal>
          );
        })}
      </section>

      {/* Tournaments & Hot Items */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Tournaments */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              {t("home.openTournaments")}
            </h2>
            <Link href="/tournament" className="text-sm text-violet-400 hover:text-violet-300 flex items-center gap-1">
              {t("common.viewAll")} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {featuredTournaments.map((tourney, i) => (
              <Reveal key={tourney.name} delay={i * 70}>
                <Link
                  href="/tournament"
                  className="card flex items-center gap-4 hover:border-gray-600 transition-colors"
                >
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-violet-700 to-cyan-700 flex items-center justify-center flex-shrink-0">
                    <Gamepad2 className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-semibold text-sm truncate">{tourney.name}</span>
                      {tourney.premium && <span className="badge-premium">Premium</span>}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span>{tourney.game}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{tourney.teams}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{tourney.date}</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-bold text-amber-400">{tourney.prize}</div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      tourney.status === "ongoing"
                        ? "bg-green-900/40 text-green-400"
                        : "bg-blue-900/40 text-blue-400"
                    }`}>
                      {tourney.status === "ongoing" ? t("home.statusOngoing") : t("home.statusRegistration")}
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Hot Market Items */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              {t("home.hotItems")}
            </h2>
            <Link href="/marketplace" className="text-sm text-violet-400 hover:text-violet-300 flex items-center gap-1">
              {t("home.viewMarket")} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {hotItems.map((item, i) => (
              <Reveal key={item.name} delay={i * 70}>
                <Link
                  href="/marketplace"
                  className="card flex items-center gap-4 hover:border-gray-600 transition-colors"
                >
                  <div className="w-12 h-12 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0">
                    <Swords className="w-6 h-6 text-gray-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{item.name}</div>
                    <div className="flex items-center gap-2 text-xs mt-0.5">
                      <span className="text-gray-500">{item.game}</span>
                      <span className={`font-medium ${rarityColors[item.rarity]}`}>
                        {item.rarity}
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-bold">
                      {item.price.toLocaleString()} <span className="text-xs text-gray-400">{t("common.points")}</span>
                    </div>
                    <div className={`text-xs font-semibold ${item.dir === "up" ? "text-green-400" : "text-red-400"}`}>
                      {item.dir === "up" ? "▲" : "▼"} {item.change}%
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      </div>

      {/* Feature Cards */}
      <section>
        <h2 className="text-lg font-bold mb-4">{t("home.allFeatures")}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featureCards.map((f, i) => {
            const Icon = f.icon;
            return (
              <Reveal key={f.href} delay={i * 60}>
                <Link
                  href={f.href}
                  className="card block hover:border-gray-600 transition-all hover:-translate-y-0.5 group"
                >
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${f.color} flex items-center justify-center mb-3`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-bold mb-1 group-hover:text-violet-400 transition-colors">{f.title}</h3>
                  <p className="text-sm text-gray-500">{f.desc}</p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
