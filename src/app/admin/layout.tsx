import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Trophy, Users, FileText,
  Settings, ShieldCheck, Flag, MessageSquarePlus
} from "lucide-react";

const adminNav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/tournaments", label: "ทัวร์นาเมนต์", icon: Trophy },
  { href: "/admin/matches", label: "Match Results", icon: Flag },
  { href: "/admin/users", label: "ผู้ใช้", icon: Users },
  { href: "/admin/patch-notes", label: "Patch Notes", icon: FileText },
  { href: "/admin/feedback", label: "Feedback", icon: MessageSquarePlus },
  { href: "/admin/settings", label: "ตั้งค่า", icon: Settings },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  // Role guard — admin only
  if (!session || (session.user as any)?.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Admin Sidebar */}
      <aside className="w-56 bg-gray-900 border-r border-gray-800 flex flex-col min-h-screen fixed left-0 top-0 pt-16">
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-violet-400" />
            <span className="font-bold text-sm text-violet-400">Admin Panel</span>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-gray-200 transition-colors text-sm"
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-gray-800">
          <Link href="/" className="text-xs text-gray-500 hover:text-gray-400">
            ← กลับหน้าเว็บ
          </Link>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 ml-56 p-6">
        {children}
      </main>
    </div>
  );
}
