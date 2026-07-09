# Clutch Mochi — Presentation Master Notes

Reference document to carry into the pitch. Deck: `Clutch_Mochi_Investor_Pitch.pptx` (11 slides, 5-10 min).

---

## 1. Elevator pitch (use if cut off, or to open)

"Clutch Mochi is a gamer hub. Instead of gamers using five separate apps for tournaments, item prices, match predictions, and streamers, we put it all behind one account. Global esports is a $5.3B market with 640M viewers in 2025 — we're building the layer that keeps that audience in one place, one login, one daily habit loop."

---

## 2. Slide-by-slide talking points

| # | Slide | Say this |
|---|-------|----------|
| 1 | Title | "Clutch Mochi — the all-in-one gamer hub. Tournaments, marketplace, predictions, streamers, one account." |
| 2 | Problem | "Gamers juggle 5+ apps just to follow their scene — tournament sites, price trackers, Twitch, Discord, patch notes. Zero unified hubs exist today." |
| 3 | Solution | "We link a gamer's Riot ID once via OAuth — no game passwords stored — and unify every activity behind it. The gamification loop (XP, streaks, badges) crosses every feature, so users come back daily." |
| 4 | Market | "$5.3B global esports market in 2026, 640.8M viewers in 2025, CS2 alone drew 770M Twitch hours last year, up 33%. This audience already exists — we're not creating demand, we're capturing it." |
| 5 | Product | Name the 6 modules fast, one line each. Don't read the sub-bullets. |
| 6 | Competitive landscape | "Everyone else does one thing — Liquipedia is data-only, Toornament is hosting-only, price trackers are price-only, Twitch is streaming-only. We're the only one that closes the loop." |
| 7 | Business model | "Freemium core, ฿199/month premium for 2x points, real-time alerts, priority queue. Plus creator-code affiliate and sponsored tournament revenue." |
| 8 | Traction | If numbers aren't ready: "We're pre-launch/early beta — real numbers land in [X weeks]." Never invent numbers. |
| 9 | The Ask | State the real amount (see Section 4 below) and the 3 uses of funds. |
| 10 | Team | "I built the entire product solo — auth, database, live API integrations with Riot, Steam, and PandaScore. That's capital efficiency: the product exists before a single salary was paid. This raise's first hires are already scoped — a backend engineer and a growth lead." |
| 11 | Closing | "We're raising [amount] to [primary milestone]. Let's talk." |

**Timing rule:** ~40-50 sec/slide for a 8-9 min pitch. Read numbers, not bullets.

---

## 3. Q&A prep (things they will ask)

- **"Is this scalable?"** → "Honestly, not yet at the current SQLite/in-memory rate-limit setup — that's exactly what this raise fixes: Postgres migration and distributed rate limiting are in the roadmap, not a surprise to us."
- **"Does payment actually work?"** → "Not yet — I disabled the free-upgrade path myself once I found it, and Stripe/Omise integration is scoped for month 1 post-raise."
- **"Why are you solo?"** → "Haven't found the right co-founder yet, and didn't want a placeholder name on a slide. I'd rather show I can build and ask for the right hires with real money behind the ask."
- **"What's your moat?"** → "The cross-feature gamification loop — XP, streaks and badges spanning tournaments, marketplace, and predictions. A single-purpose competitor would need to rebuild all five modules to match the retention loop, not just one."
- **"What are the biggest risks?"** → Be ready to say, unprompted if needed: reliance on third-party APIs (Riot/Steam/PandaScore ToS can change), and a regulatory question around prediction/reward mechanics in Thailand (see Section 5). Naming this before they ask lands better than looking blindsided.

---

## 4. Rough cost estimate (12-month runway)

**Framing for the room:** these are planning-level estimates, not vendor quotes — use them to justify the ask, then get real quotes before signing anything.

| Category | Monthly (฿) | 12-month (฿) | Notes |
|---|---|---|---|
| Founder salary | 50,000 | 600,000 | Modest, below-market — signals capital discipline |
| Backend/infra engineer (1 hire) | 70,000 | 840,000 | Mid-level Bangkok market rate |
| Growth/marketing lead (1 hire) | 45,000 | 540,000 | Junior-mid, can start part-time |
| Infrastructure (hosting, managed Postgres, Redis, misc SaaS) | ~8,000 | ~96,000 | Vercel/Railway/Supabase/Upstash tier, scales with usage |
| Third-party API costs (PandaScore paid tier, Twitch/YouTube quota overage) | ~3,000 | ~36,000 | Riot/Henrik free tier should hold initially |
| Marketing / user acquisition | 30,000 | 360,000 | Paid ads + creator/streamer partnerships |
| Legal & compliance (company setup, ToS/Privacy Policy, gambling-law consult) | — | ~150,000 | One-time; consult flagged below is not optional |
| **Subtotal** | | **~2,622,000** | |
| Contingency (~15%) | | ~393,000 | Buffer for the unexpected (always add this) |
| **Total ask (12-month runway)** | | **~฿3.0M (~US$85K)** | Sits inside typical Thai pre-seed range (฿1-5M) |

Fill Slide 8 (Traction) and Slide 9 (Ask) with this number once validated against real vendor quotes and your own salary expectations.

---

## 5. Problems that may come up (be upfront about these)

**Technical**
- SQLite + in-memory rate limiting won't survive real concurrent load or multi-instance deploys — already flagged, fix scoped into the raise.
- Heavy dependency on third-party APIs (Riot, Steam, PandaScore, Twitch, YouTube) you don't control — a ToS change, pricing change, or outage on their end breaks your product. No mitigation exists other than diversifying data sources over time.
- No automated tests yet — regression risk grows as you add the two new hires' code on top of solo-built code.
- Payment gateway not yet integrated — revenue can't actually be collected until this ships.

**Business**
- No validated CAC or retention numbers yet — the ฿199/month price point is a guess until tested against real users.
- Low switching cost for users — nothing stops a user from using Liquipedia + Twitch + a price tracker separately if Clutch Mochi's loop doesn't feel meaningfully better.
- Key-person risk — solo founder today; if the founder is unavailable, there is no continuity plan until the first hires land.

**Legal / regulatory (Thailand-specific — worth naming before they ask)**
- Thailand's Gambling Act B.E. 2478 (1935) still governs how "prediction" and "lucky draw" style mechanics are treated. In March 2026 regulators confirmed loot boxes are *not* gambling as long as rewards can't be exchanged for cash and represent usage rights, not property — but a pending Game Industry Act specifically targets gambling-*like* mechanics (lotteries, lucky draws, gacha) in games. Clutch Mochi's Predictions (Pick'em) and Lucky Draw (Wheel of Fortune) features sit close to that line.
- **Mitigation to state in the room:** points/rewards earned from predictions and the lucky draw must stay non-cashable and non-tradeable (XP, cosmetic badges, in-platform perks only) — never redeemable for money or transferable between users. Get this reviewed by a Thai gambling-law consultant before launch, and say so proactively; it shows the room you've already thought about it rather than being caught off guard.
- PDPA (Thailand's data protection law) applies to storing linked game account tokens (Riot OAuth) and user data — confirm data handling/consent flows are compliant before scaling user acquisition.

---

## Bottom line for the room

Lead with market size and the loop/moat story. Be first to name the SQLite/payment/solo-founder/regulatory risks yourself — it reads as competence, not weakness. Close with a specific number and a specific ask.

Sources: [Thailand Confirms In-Game Loot Boxes Do Not Constitute Gambling — Tilleke & Gibbins](https://www.tilleke.com/insights/thailand-confirms-in-game-loot-boxes-do-not-constitute-gambling/29/), [Thailand advances gaming bill to curb gambling-like mechanics — iGamingToday](https://www.igamingtoday.com/thailand-advances-gaming-bill-to-curb-gambling-like-mechanics/)
