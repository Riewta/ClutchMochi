# 🎮 Clutch Mochi — Gamer Hub

Platform สำหรับเกมเมอร์ครบวงจร สร้างด้วย Next.js 14, Prisma, NextAuth, Tailwind CSS

> อ้างอิง: เอกสาร "Feature Specifications & Data Requirements" (แผนโครงสร้างระบบ Gaming Hub)

---

## 🚀 วิธีเริ่มใช้งาน

### 1. ติดตั้ง dependencies
```bash
npm install
```

### 2. สร้างฐานข้อมูล
```bash
npx prisma db push
```

### 3. ใส่ข้อมูลตัวอย่าง
```bash
npm run db:seed
```

### 4. รัน dev server
```bash
npm run dev
```

เปิด http://localhost:3000

---

## 🔐 บัญชีตัวอย่าง

| Role  | Email                    | Password    |
|-------|--------------------------|-------------|
| Admin | admin@clutchmochi.gg     | admin1234   |
| User  | demo@example.com         | user1234    |

---

## 📁 โครงสร้างโปรเจกต์

```
src/
├── app/
│   ├── page.tsx                  # หน้าแรก (Dashboard)
│   ├── layout.tsx                # Root layout + Navbar + Sidebar
│   ├── tournament/page.tsx       # Mini-Tournament System
│   ├── marketplace/page.tsx      # ตลาดไอเทม + Price Alerts
│   ├── daily-shop/page.tsx       # ร้านค้าประจำวัน + Wishlist
│   ├── quests/page.tsx           # Quests, Lucky Draw, Streak
│   ├── predictions/page.tsx      # Pick'em / ทายผล
│   ├── streamers/page.tsx        # Streamer Directory
│   ├── patch-notes/page.tsx      # Visual Patch Notes
│   ├── subscription/page.tsx     # Premium Pass
│   ├── auth/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── api/
│       ├── auth/[...nextauth]/   # NextAuth
│       ├── auth/register/        # สมัครสมาชิก
│       ├── tournaments/          # CRUD Tournament
│       ├── marketplace/
│       │   ├── items/            # รายการไอเทม
│       │   ├── price-history/    # กราฟราคา
│       │   └── alerts/           # ตั้งเตือนราคา
│       ├── quests/
│       │   ├── checkin/          # เช็คอินรายวัน
│       │   └── spin/             # Lucky Draw
│       ├── predictions/          # ทายผล
│       └── subscription/         # Premium management
├── components/
│   ├── Navbar.tsx
│   ├── Sidebar.tsx
│   └── SessionProvider.tsx
└── lib/
    ├── prisma.ts                 # Prisma client
    └── auth.ts                   # NextAuth config
prisma/
├── schema.prisma                 # Database schema
└── seed.ts                       # Seed data
```

---

## ✨ Features

### 1. Mini-Tournament System
- สร้าง/จัดการทีม, Solo Queue
- Auto Bracket (Single/Double Elimination)
- ส่งผลการแข่งขัน, Call Admin
- Hall of Fame

### 2. Marketplace & Economy
- ตรวจสอบราคาไอเทม + กราฟแนวโน้ม
- ตั้งเตือนราคา (Free: 1 ชิ้น, Premium: ไม่จำกัด)
- ร้านค้าประจำวัน + Countdown Timer
- Wishlist + แจ้งเตือนเมื่อไอเทมเข้าร้าน

### 3. Gamification
- Daily/Weekly Quests + XP/Points
- Daily Streak Check-in
- Lucky Draw (Wheel of Fortune)
- Badges & Achievements
- Level System

### 4. Predictions (Pick'em)
- ทายผลการแข่งขัน
- Community Vote %
- Premium Analytics (สถิติเชิงลึก)
- ประวัติและความแม่นยำ

### 5. Streamer & Creator
- Live Stream Directory (Twitch/YouTube)
- Content Hub
- Creator Code System
- Auto-Boost (Premium)

### 6. Subscription (Free vs Premium)
- ฟรี: ฟีเจอร์พื้นฐาน
- Premium (199 บาท/เดือน): 2x แต้ม, Real-time alerts, Priority slot, Auto-boost

---

## 🔧 Environment Variables (.env)

กรอก API Keys ในไฟล์ `.env` — ทุกตัวที่มี `""` ต้องกรอกเพื่อเปิดฟีเจอร์นั้น:

| Variable | ใช้สำหรับ | ขอที่ไหน |
|---|---|---|
| `RIOT_CLIENT_ID` / `RIOT_CLIENT_SECRET` | Riot Sign On (ผูกบัญชีเกม) | developer.riotgames.com |
| `HENRIK_API_KEY` | Daily Shop VALORANT | dash.henrikdev.xyz (ฟรี) |
| `STEAM_API_KEY` | ราคาตลาด CS2/Dota2 | steamcommunity.com/dev/apikey |
| `STEAMWEB_API_KEY` | กราฟราคาย้อนหลัง | steamwebapi.com |
| `TWITCH_CLIENT_ID` / `TWITCH_CLIENT_SECRET` | Live Stream status | dev.twitch.tv/console |
| `YOUTUBE_API_KEY` | Live Stream status | console.cloud.google.com |
| `PANDASCORE_API_KEY` | ตารางแข่ง Esports | pandascore.co (free tier) |
| `DISCORD_WEBHOOK_URL` | แจ้งเตือนราคา Real-time | Discord → Integrations → Webhooks |

> **หมายเหตุความปลอดภัย**: ระบบใช้ **Riot Sign On (OAuth)** เท่านั้นสำหรับผูกบัญชีเกม  
> **ไม่เก็บรหัสผ่านเกม** — ตาม spec ในเอกสาร Developer Architecture Tips

---

## 🛠 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: SQLite (via Prisma)
- **Auth**: NextAuth.js v4
- **Styling**: Tailwind CSS v3
- **Icons**: Lucide React
- **Charts**: Recharts
- **Language**: TypeScript
