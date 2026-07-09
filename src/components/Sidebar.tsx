"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Trophy, TrendingUp, ShoppingBag,
  Zap, Target, Radio, FileText, Crown, Star, ChevronRight, Gamepad2, MessageSquarePlus
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function Sidebar() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems = [
    { label: t("nav.home"), href: "/", icon: LayoutDashboard },
    { label: t("nav.tournament"), href: "/tournament", icon: Trophy, badge: "LIVE" },
    { label: t("nav.marketplace"), href: "/marketplace", icon: TrendingUp },
    { label: t("nav.dailyShop"), href: "/daily-shop", icon: ShoppingBag },
    { label: t("nav.quests"), href: "/quests", icon: Zap },
    { label: t("nav.predictions"), href: "/predictions", icon: Target },
    { label: t("nav.streamers"), href: "/streamers", icon: Radio },
    { label: t("nav.gameHub"), href: "/games", icon: Gamepad2 },
    { label: t("nav.patchNotes"), href: "/patch-notes", icon: FileText },
    { label: t("nav.feedback"), href: "/feedback", icon: MessageSquarePlus },
  ];

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-gray-950 border-r border-gray-800 hidden lg:flex flex-col">
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                active
                  ? "bg-violet-600/20 text-violet-400 border border-violet-500/30"
                  : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
              }`}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${active ? "text-violet-400" : "text-gray-500 group-hover:text-gray-300"}`} />
              <span className="text-sm font-medium flex-1">{item.label}</span>
              {item.badge && (
                <span className="live-badge">{item.badge}</span>
              )}
              {active && <ChevronRight className="w-4 h-4 text-violet-400" />}
            </Link>
          );
        })}
      </nav>

      {/* Premium CTA */}
      <div className="p-3">
        <Link
          href="/subscription"
          className="block w-full rounded-xl overflow-hidden"
        >
          <div className="relative p-4 bg-gradient-to-br from-violet-900/50 to-cyan-900/30 border border-violet-500/30 rounded-xl hover:border-violet-400/50 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <Crown className="w-5 h-5 text-amber-400" />
              <span className="font-bold text-sm text-amber-400">{t("common.premiumPass")}</span>
            </div>
            <p className="text-xs text-gray-400 mb-3">
              {t("common.premiumUnlock")}
            </p>
            <div className="flex items-center gap-1 text-xs text-violet-400 font-semibold">
              <Star className="w-3 h-3" />
              {t("common.upgradeNow")}
            </div>
          </div>
        </Link>
      </div>
    </aside>
  );
}
