/** @type {import('next').NextConfig} */
const nextConfig = {
  // next-auth v4 ต้อง transpile ด้วย SWC ใน Next.js 14 App Router
  // ไม่งั้น webpack bundle ผิดพลาดและ factory เป็น undefined
  transpilePackages: ["next-auth", "@auth/core"],

  experimental: {
    serverComponentsExternalPackages: ["bcryptjs", "@prisma/client", "prisma"],
  },

  images: {
    remotePatterns: [
      // Streaming
      { protocol: "https", hostname: "**.twitch.tv" },
      { protocol: "https", hostname: "**.youtube.com" },
      // Valorant-API.com (ฟรี ไม่ต้อง key)
      { protocol: "https", hostname: "media.valorant-api.com" },
      // Steam CDN — header images, icons
      { protocol: "https", hostname: "cdn.cloudflare.steamstatic.com" },
      { protocol: "https", hostname: "steamcommunity-a.akamaihd.net" },
      { protocol: "https", hostname: "raw.githubusercontent.com" },
      // Riot Data Dragon — LoL / TFT
      { protocol: "https", hostname: "ddragon.leagueoflegends.com" },
      { protocol: "https", hostname: "raw.communitydragon.org" },
      // SteamGridDB (ต้อง API key)
      { protocol: "https", hostname: "cdn2.steamgriddb.com" },
      // HoYoverse — Genshin / HSR
      { protocol: "https", hostname: "**.hoyolab.com" },
      { protocol: "https", hostname: "uploadstatic.mihoyo.com" },
      // Google Play icons
      { protocol: "https", hostname: "play-lh.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
