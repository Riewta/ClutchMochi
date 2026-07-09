import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import dynamic from "next/dynamic";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import SessionProvider from "@/components/SessionProvider";
import PWARegister from "@/components/PWARegister";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";

// Dynamic import ป้องกัน SSR crash — FeedbackButton ใช้ window/navigator APIs
const FeedbackButton = dynamic(() => import("@/components/FeedbackButton"), {
  ssr: false,
});

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Clutch Mochi — Gamer Hub",
  description: "Platform สำหรับเกมเมอร์ครบวงจร: ทัวร์นาเมนต์, ตลาดไอเทม, ทายผล, สตรีมเมอร์",
  keywords: ["gaming", "esports", "tournament", "valorant", "marketplace", "clutch mochi"],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Clutch Mochi",
  },
  icons: {
    icon: "/icons/icon-192x192.png",
    apple: "/icons/icon-192x192.png",
  },
  openGraph: {
    title: "Clutch Mochi — Gamer Hub",
    description: "Platform สำหรับเกมเมอร์ครบวงจร",
    type: "website",
    locale: "th_TH",
  },
};

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="h-full">
      <body className={`${inter.className} bg-[#0a0b0f] text-gray-100 min-h-full`}>
        <LanguageProvider>
          <SessionProvider>
            <PWARegister />
            <Navbar />
            <div className="flex pt-16">
              <Sidebar />
              <main className="flex-1 ml-0 lg:ml-64 min-h-screen">
                {children}
              </main>
            </div>
            <FeedbackButton />
          </SessionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
