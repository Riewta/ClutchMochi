"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import {
  Sword, Bell, Search, ChevronDown, Star,
  LogOut, User, Settings, Menu, X, Zap,
  LayoutDashboard, Trophy, TrendingUp, ShoppingBag,
  Target, Radio, FileText, Crown, Gamepad2,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import LanguageToggle from "@/components/LanguageToggle";

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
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
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-gray-950/95 backdrop-blur border-b border-gray-800">
        <div className="flex items-center justify-between h-full px-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
              <Sword className="w-4 h-4 text-white" />
            </div>
            <span className="gradient-text hidden sm:block">Clutch Mochi</span>
          </Link>

          {/* Search (desktop) */}
          <div className="hidden md:flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2 w-72">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={t("nav.searchPlaceholder")}
              className="bg-transparent text-sm text-gray-300 placeholder-gray-500 outline-none w-full"
            />
          </div>

          {/* Right section */}
          <div className="flex items-center gap-2">
            <LanguageToggle className="hidden sm:flex" />
            {session ? (
              <>
                {/* Points */}
                <div className="hidden sm:flex items-center gap-1 bg-gray-800 rounded-lg px-3 py-1.5 text-sm">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span className="text-amber-400 font-bold">
                    {(session.user as any)?.loyaltyPoints ?? 0}
                  </span>
                </div>

                {/* Notifications */}
                <button className="relative p-2 rounded-lg hover:bg-gray-800 transition-colors">
                  <Bell className="w-5 h-5 text-gray-400" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                </button>

                {/* Premium badge */}
                {(session.user as any)?.subscriptionTier === "premium" && (
                  <span className="badge-premium hidden sm:flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    Premium
                  </span>
                )}

                {/* Avatar dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setDropOpen(!dropOpen)}
                    className="flex items-center gap-2 bg-gray-800 rounded-lg px-2 py-1.5 hover:bg-gray-700 transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-xs font-bold">
                      {session.user?.name?.[0]?.toUpperCase() ?? "U"}
                    </div>
                    <span className="hidden sm:block text-sm font-medium max-w-24 truncate">
                      {session.user?.name}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </button>

                  {dropOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl overflow-hidden">
                      <Link
                        href="/profile"
                        onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2 px-4 py-3 hover:bg-gray-800 transition-colors text-sm"
                      >
                        <User className="w-4 h-4" /> {t("common.profile")}
                      </Link>
                      <Link
                        href="/settings"
                        onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2 px-4 py-3 hover:bg-gray-800 transition-colors text-sm"
                      >
                        <Settings className="w-4 h-4" /> {t("common.settings")}
                      </Link>
                      <hr className="border-gray-700" />
                      <button
                        onClick={() => signOut()}
                        className="w-full flex items-center gap-2 px-4 py-3 hover:bg-red-900/30 text-red-400 transition-colors text-sm"
                      >
                        <LogOut className="w-4 h-4" /> {t("common.logout")}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link href="/auth/login" className="btn-secondary text-sm py-1.5 px-3">
                  {t("common.login")}
                </Link>
                <Link href="/auth/register" className="btn-primary text-sm py-1.5 px-3">
                  {t("common.register")}
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-gray-800 transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="fixed inset-0 top-16 z-40 lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMenuOpen(false)}
          />
          {/* Drawer */}
          <div className="relative w-72 h-full bg-gray-950 border-r border-gray-800 flex flex-col overflow-y-auto">
            <div className="p-3">
              <LanguageToggle />
            </div>
            <nav className="flex-1 p-3 pt-0 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                      active
                        ? "bg-violet-600/20 text-violet-400 border border-violet-500/30"
                        : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 flex-shrink-0 ${
                        active ? "text-violet-400" : "text-gray-500"
                      }`}
                    />
                    <span className="text-sm font-medium flex-1">{item.label}</span>
                    {"badge" in item && item.badge && (
                      <span className="live-badge">{item.badge}</span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Premium CTA */}
            <div className="p-3">
              <Link
                href="/subscription"
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl overflow-hidden"
              >
                <div className="p-4 bg-gradient-to-br from-violet-900/50 to-cyan-900/30 border border-violet-500/30 rounded-xl hover:border-violet-400/50 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    <Crown className="w-5 h-5 text-amber-400" />
                    <span className="font-bold text-sm text-amber-400">{t("common.premiumPass")}</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">
                    {t("common.premiumUnlock")}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-violet-400 font-semibold">
                    <Star className="w-3 h-3" />
                    {t("common.upgradeNow")}
                  </div>
                </div>
              </Link>
            </div>

            {/* Auth buttons for unauthenticated users */}
            {!session && (
              <div className="p-3 border-t border-gray-800 flex flex-col gap-2">
                <Link
                  href="/auth/login"
                  onClick={() => setMenuOpen(false)}
                  className="btn-secondary text-sm py-2 text-center"
                >
                  {t("common.login")}
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setMenuOpen(false)}
                  className="btn-primary text-sm py-2 text-center"
                >
                  {t("common.register")}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
