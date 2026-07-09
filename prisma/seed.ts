import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const USD_TO_THB = 35;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// ─── Steam Community Market ───────────────────────────────────────────────────

async function steamPrice(appId: number, marketHashName: string, fallback: number): Promise<number> {
  try {
    const url = `https://steamcommunity.com/market/priceoverview/?country=US&currency=1&appid=${appId}&market_hash_name=${encodeURIComponent(marketHashName)}`;
    const res = await fetch(url);
    if (!res.ok) {
      console.warn(`  ⚠ Steam returned ${res.status} for "${marketHashName}" — using fallback`);
      return fallback;
    }
    const data = await res.json() as { success: boolean; median_price?: string; lowest_price?: string };
    const raw = data.median_price ?? data.lowest_price;
    if (data.success && raw) {
      const usd = parseFloat(raw.replace(/[^0-9.]/g, ""));
      return Math.round(usd * USD_TO_THB);
    }
  } catch (e) {
    console.warn(`  ⚠ Steam price fetch failed for "${marketHashName}":`, (e as Error).message);
  }
  return fallback;
}

// ─── VALORANT API (valorant-api.com) ─────────────────────────────────────────

interface ValSkin {
  uuid: string;
  displayName: string;
  displayIcon: string | null;
  wallpaper: string | null;
  chromas: Array<{ fullRender: string | null; displayIcon: string | null }>;
  levels: Array<{ displayIcon: string | null }>;
}

async function fetchValSkins(): Promise<ValSkin[]> {
  try {
    console.log("  → valorant-api.com/v1/weapons/skins ...");
    const res = await fetch("https://valorant-api.com/v1/weapons/skins?language=en-US");
    const json = await res.json() as { status: number; data: ValSkin[] };
    console.log(`  ✓ ${json.data.length} VALORANT skins loaded`);
    return json.data;
  } catch (e) {
    console.warn("  ⚠ valorant-api.com failed:", (e as Error).message);
    return [];
  }
}

function findValSkin(skins: ValSkin[], exact: string): ValSkin | undefined {
  return (
    skins.find((s) => s.displayName.toLowerCase() === exact.toLowerCase()) ??
    skins.find((s) => s.displayName.toLowerCase().includes(exact.toLowerCase()))
  );
}

function valSkinImage(skin: ValSkin | undefined): string | null {
  if (!skin) return null;
  return skin.chromas?.[0]?.fullRender ?? skin.levels?.[0]?.displayIcon ?? skin.displayIcon ?? null;
}

// ─── CSGO/CS2 Skins API (bymykel/CSGO-API) ────────────────────────────────────

interface CS2Skin {
  id: string;
  name: string;
  image: string;
  rarity?: { id: string; name: string; color: string };
}

async function fetchCS2Skins(): Promise<CS2Skin[]> {
  try {
    console.log("  → bymykel CSGO-API skins ...");
    const res = await fetch("https://bymykel.github.io/CSGO-API/api/en/skins.json");
    const data = await res.json() as CS2Skin[];
    console.log(`  ✓ ${data.length} CS2 skins loaded`);
    return data;
  } catch (e) {
    console.warn("  ⚠ CSGO-API failed:", (e as Error).message);
    return [];
  }
}

function findCS2Skin(skins: CS2Skin[], query: string): CS2Skin | undefined {
  return (
    skins.find((s) => s.name.toLowerCase() === query.toLowerCase()) ??
    skins.find((s) => s.name.toLowerCase().includes(query.toLowerCase()))
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Seeding database with real data...\n");

  // ── Users ──────────────────────────────────────────────────────────────────
  const adminPass = await bcrypt.hash("admin1234", 12);
  const userPass = await bcrypt.hash("user1234", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@clutchmochi.gg" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@clutchmochi.gg",
      username: "clutchadmin",
      password: adminPass,
      role: "admin",
      level: 50,
      xp: 99999,
      loyaltyPoints: 5000,
      subscriptionTier: "premium",
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      name: "GamerXX",
      email: "demo@example.com",
      username: "gamerxx",
      password: userPass,
      level: 12,
      xp: 3400,
      loyaltyPoints: 2340,
      streak: 7,
    },
  });

  console.log("✅ Users:", admin.email, demoUser.email, "\n");

  // ── Tournaments ────────────────────────────────────────────────────────────
  const t1 = await prisma.tournament.upsert({
    where: { id: "tour_val_weekly_01" },
    update: {},
    create: {
      id: "tour_val_weekly_01",
      name: "VALORANT Weekly Cup #12",
      game: "VALORANT",
      format: "single_elimination",
      status: "registration",
      maxTeams: 16,
      teamSize: 5,
      prizePool: "5,000 บาท",
      startDate: new Date("2026-06-07T18:00:00"),
    },
  });

  const t2 = await prisma.tournament.upsert({
    where: { id: "tour_lol_premium_01" },
    update: {},
    create: {
      id: "tour_lol_premium_01",
      name: "LoL Premium League S1",
      game: "League of Legends",
      format: "double_elimination",
      status: "registration",
      maxTeams: 8,
      teamSize: 5,
      prizePool: "10,000 บาท",
      startDate: new Date("2026-06-10T19:00:00"),
      isPremium: true,
    },
  });

  console.log("✅ Tournaments:", t1.name, t2.name, "\n");

  // ── Market Items — Real Data ────────────────────────────────────────────────
  console.log("📡 Fetching real market data...");

  const [valSkins, cs2Skins] = await Promise.all([
    fetchValSkins(),
    fetchCS2Skins(),
  ]);

  // VALORANT skins (prices are in VP — fixed by Riot, not a market)
  const reaverVandal    = findValSkin(valSkins, "Reaver Vandal");
  const primeVandal     = findValSkin(valSkins, "Prime Vandal");
  const elderflameVandal = findValSkin(valSkins, "Elderflame Vandal");
  const reaverKarambit  = findValSkin(valSkins, "Reaver Karambit");

  console.log(`  VALORANT skins found: ${[reaverVandal, primeVandal, elderflameVandal, reaverKarambit].filter(Boolean).map(s => s!.displayName).join(", ")}`);

  // CS2 skin images
  const dragonLoreSkin  = findCS2Skin(cs2Skins, "AWP | Dragon Lore");
  const karambFadeSkin  = findCS2Skin(cs2Skins, "Karambit | Fade");

  // CS2 real prices from Steam Market (rate limit: 1.5s between calls)
  console.log("\n  → Steam Market prices (CS2) ...");
  const dragonLorePrice = await steamPrice(730, "AWP | Dragon Lore (Factory New)", 245000);
  console.log(`  ✓ Dragon Lore FN: ฿${dragonLorePrice.toLocaleString()}`);
  await sleep(1500);

  const karambFadePrice = await steamPrice(730, "★ Karambit | Fade (Factory New)", 85000);
  console.log(`  ✓ Karambit Fade FN: ฿${karambFadePrice.toLocaleString()}`);
  await sleep(1500);

  const m4DragonKingPrice = await steamPrice(730, "M4A1-S | Dragon King (Field-Tested)", 4900);
  console.log(`  ✓ M4A1-S Dragon King: ฿${m4DragonKingPrice.toLocaleString()}`);

  // Riot Data Dragon — LoL splash art CDN (no API key needed)
  const lolVersion = await fetch("https://ddragon.leagueoflegends.com/api/versions.json")
    .then((r) => r.json() as Promise<string[]>)
    .then((v) => v[0])
    .catch(() => "14.24.1");

  const godStaffJaxImage = `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Jax_11.jpg`;
  const darkStarMorganaImage = `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Morgana_16.jpg`;

  console.log(`  ✓ LoL Data Dragon version: ${lolVersion}`);

  const items = [
    {
      id: "item_reaver_vandal",
      name: reaverVandal?.displayName ?? "Reaver Vandal",
      game: "VALORANT",
      type: "weapon",
      rarity: "legendary",
      currentPrice: 8750,
      imageUrl: valSkinImage(reaverVandal),
      description: "Reaver collection — Vandal ทรงพลังด้วยธีมความตายและความมืด",
    },
    {
      id: "item_prime_vandal",
      name: primeVandal?.displayName ?? "Prime Vandal",
      game: "VALORANT",
      type: "weapon",
      rarity: "legendary",
      currentPrice: 7500,
      imageUrl: valSkinImage(primeVandal),
      description: "Prime collection — Vandal คลาสสิคที่นิยมที่สุดใน VALORANT",
    },
    {
      id: "item_elderflame_vandal",
      name: elderflameVandal?.displayName ?? "Elderflame Vandal",
      game: "VALORANT",
      type: "weapon",
      rarity: "legendary",
      currentPrice: 9900,
      imageUrl: valSkinImage(elderflameVandal),
      description: "Elderflame collection — Vandal ที่มีมังกรไฟสุดอลังการ",
    },
    {
      id: "item_reaver_karambit",
      name: reaverKarambit?.displayName ?? "Reaver Karambit",
      game: "VALORANT",
      type: "melee",
      rarity: "epic",
      currentPrice: 5350,
      imageUrl: valSkinImage(reaverKarambit),
      description: "Reaver collection — มีดตะขอ Karambit ในธีม Reaver",
    },
    {
      id: "item_dragon_lore",
      name: "Dragon Lore AWP",
      game: "CS2",
      type: "weapon",
      rarity: "legendary",
      currentPrice: dragonLorePrice,
      imageUrl: dragonLoreSkin?.image ?? null,
      description: "AWP | Dragon Lore (Factory New) — สกิน Souvenir หายากสุดใน CS2",
    },
    {
      id: "item_karambit_fade",
      name: "Karambit Fade",
      game: "CS2",
      type: "knife",
      rarity: "legendary",
      currentPrice: karambFadePrice,
      imageUrl: karambFadeSkin?.image ?? null,
      description: "★ Karambit | Fade (Factory New) — มีดในฝันสีรุ้งพาสเทล",
    },
    {
      id: "item_m4a1s_dragon_king",
      name: "M4A1-S Dragon King",
      game: "CS2",
      type: "weapon",
      rarity: "epic",
      currentPrice: m4DragonKingPrice,
      imageUrl: findCS2Skin(cs2Skins, "M4A1-S | Dragon King")?.image ?? null,
      description: "M4A1-S | Dragon King (Field-Tested) — ไรเฟิลมังกรราคาจับต้องได้",
    },
    {
      id: "item_jax_skin",
      name: "God Staff Jax",
      game: "League of Legends",
      type: "skin",
      rarity: "epic",
      currentPrice: 1820,
      imageUrl: godStaffJaxImage,
      description: "God Staff Jax — Jax แปลงร่างเป็นเทพแห่งพลังในธีม Cosmic",
    },
    {
      id: "item_morgana_dark_star",
      name: "Dark Star Morgana",
      game: "League of Legends",
      type: "skin",
      rarity: "legendary",
      currentPrice: 3250,
      imageUrl: darkStarMorganaImage,
      description: "Dark Star Morgana — สกิน Legendary ที่มี VFX และ VO ใหม่ทั้งหมด",
    },
  ];

  for (const item of items) {
    await prisma.marketItem.upsert({
      where: { id: item.id },
      update: { currentPrice: item.currentPrice, imageUrl: item.imageUrl ?? undefined },
      create: item,
    });

    // Price history — 30 days of realistic noise (±8%)
    const histories = [];
    for (let d = 30; d >= 0; d--) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      const noise = (Math.random() - 0.5) * item.currentPrice * 0.08;
      histories.push({
        itemId: item.id,
        price: Math.max(1, Math.round(item.currentPrice + noise)),
        date,
      });
    }
    await prisma.priceHistory.createMany({ data: histories });
  }

  console.log(`\n✅ Market items seeded: ${items.length} items with real prices & images`);

  // ── Quests ─────────────────────────────────────────────────────────────────
  const quests = [
    { id: "q_checkin",      title: "เช็คอินรายวัน",         description: "เข้าเว็บและกดเช็คอิน",               type: "daily",   xpReward: 20,  pointReward: 50,  action: "checkin",      goal: 1 },
    { id: "q_check_market", title: "เช็คราคาตลาด",          description: "กดดูราคาไอเทมวันนี้",               type: "daily",   xpReward: 30,  pointReward: 75,  action: "check_market", goal: 1 },
    { id: "q_predict_3",    title: "ทายผล 3 แมตช์",         description: "ร่วมทายผลการแข่งขัน 3 แมตช์",       type: "daily",   xpReward: 50,  pointReward: 100, action: "predict",      goal: 3 },
    { id: "q_weekly_streak",title: "เข้าเว็บ 7 วันติดต่อกัน", description: "เช็คอินติดต่อกันครบ 7 วัน",         type: "weekly",  xpReward: 200, pointReward: 500, action: "streak",       goal: 7 },
    { id: "q_predict_5",    title: "ทายผลครบ 5 แมตช์",     description: "ร่วมทายผลการแข่งขัน 5 แมตช์ในสัปดาห์นี้", type: "weekly", xpReward: 150, pointReward: 300, action: "predict",  goal: 5 },
    { id: "q_premium_daily",title: "ภารกิจลับพรีเมียม",     description: "เช็คร้านค้าครบ 3 ไอดี",             type: "premium", xpReward: 300, pointReward: 750, action: "multi_shop",   goal: 3 },
  ];

  for (const q of quests) {
    await prisma.quest.upsert({ where: { id: q.id }, update: {}, create: q });
  }

  console.log("✅ Quests seeded");

  // ── Badges ─────────────────────────────────────────────────────────────────
  const badges = [
    { id: "badge_gold_predictor", name: "นักทายผลมือทอง",  description: "ทายผลถูกติดต่อกัน 10 ครั้ง",           icon: "🥇", condition: "prediction_streak_10", rarity: "epic"      },
    { id: "badge_shopaholic",     name: "นักช็อปหน้ามืด",  description: "กดดู Daily Shop ครบ 30 วันติดต่อกัน", icon: "🛍️", condition: "daily_shop_30",        rarity: "rare"      },
    { id: "badge_champion",       name: "แชมป์สัปดาห์",   description: "คว้าแชมป์ทัวร์นาเมนต์ประจำสัปดาห์",  icon: "🏆", condition: "tournament_win",       rarity: "legendary" },
    { id: "badge_streaker",       name: "ไฟไม่มอด",        description: "เช็คอินติดต่อกัน 30 วัน",             icon: "🔥", condition: "checkin_streak_30",    rarity: "rare"      },
    { id: "badge_analyst",        name: "นักวิเคราะห์",    description: "ทายผลถูก 50 แมตช์",                  icon: "📊", condition: "correct_predictions_50",rarity: "epic"      },
    { id: "badge_founder",        name: "Founder",          description: "สมัครสมาชิกในช่วงเปิดตัว",           icon: "⭐", condition: "early_adopter",        rarity: "legendary" },
  ];

  for (const b of badges) {
    await prisma.badge.upsert({ where: { id: b.id }, update: {}, create: b });
  }

  console.log("✅ Badges seeded");
  console.log("\n🎉 Seed complete!");
  console.log("📧 Demo login : demo@example.com / user1234");
  console.log("📧 Admin login: admin@clutchmochi.gg / admin1234");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
