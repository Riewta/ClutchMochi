/**
 * Rate Limiter — In-memory (ใช้สำหรับ single instance)
 * สำหรับ production บน multiple instances ให้เปลี่ยนเป็น Redis
 *
 * ใช้ Sliding Window algorithm
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// ล้าง entries เก่าทุก 5 นาที
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt < now) store.delete(key);
  }
}, 5 * 60_000);

export interface RateLimitConfig {
  limit: number;       // จำนวน requests สูงสุด
  windowMs: number;    // ช่วงเวลา (milliseconds)
  keyPrefix?: string;  // prefix สำหรับแยก namespace
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: number;
  retryAfter?: number; // วินาทีที่ต้องรอ
}

/**
 * ตรวจสอบ rate limit
 * @param identifier - IP หรือ userId
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const key = `${config.keyPrefix ?? "rl"}:${identifier}`;
  const now = Date.now();
  const resetAt = now + config.windowMs;

  const entry = store.get(key);

  if (!entry || entry.resetAt < now) {
    // Window ใหม่
    store.set(key, { count: 1, resetAt });
    return { success: true, remaining: config.limit - 1, resetAt };
  }

  if (entry.count >= config.limit) {
    return {
      success: false,
      remaining: 0,
      resetAt: entry.resetAt,
      retryAfter: Math.ceil((entry.resetAt - now) / 1000),
    };
  }

  entry.count += 1;
  return {
    success: true,
    remaining: config.limit - entry.count,
    resetAt: entry.resetAt,
  };
}

/**
 * ดึง IP จาก Request headers
 */
export function getClientIP(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

// ─── Preset configs ───────────────────────────────────────────────────────────

export const RATE_LIMITS = {
  // Auth endpoints — เข้มงวดมาก (ป้องกัน brute force)
  AUTH: { limit: 5, windowMs: 15 * 60_000, keyPrefix: "auth" },

  // Lucky Spin — 10 ครั้ง/นาที (ป้องกัน bot)
  SPIN: { limit: 10, windowMs: 60_000, keyPrefix: "spin" },

  // เช็คอิน — 3 ครั้ง/นาที
  CHECKIN: { limit: 3, windowMs: 60_000, keyPrefix: "checkin" },

  // Price Alert — 30 ครั้ง/นาที
  ALERTS: { limit: 30, windowMs: 60_000, keyPrefix: "alerts" },

  // Prediction — 20 ครั้ง/นาที
  PREDICT: { limit: 20, windowMs: 60_000, keyPrefix: "predict" },

  // General API — 60 ครั้ง/นาที
  GENERAL: { limit: 60, windowMs: 60_000, keyPrefix: "api" },
} as const;

/**
 * Next.js middleware helper
 * ใช้ใน route handler แบบนี้:
 *
 * const result = rateLimitRequest(req, RATE_LIMITS.SPIN, userId)
 * if (!result.success) return rateLimitResponse(result)
 */
export function rateLimitRequest(
  req: Request,
  config: RateLimitConfig,
  userId?: string
): RateLimitResult {
  // ใช้ userId ก่อน ถ้าไม่มีใช้ IP
  const identifier = userId ?? getClientIP(req);
  return checkRateLimit(identifier, config);
}

export function rateLimitResponse(result: RateLimitResult): Response {
  return new Response(
    JSON.stringify({
      error: "Too many requests",
      retryAfter: result.retryAfter,
      resetAt: new Date(result.resetAt).toISOString(),
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(result.retryAfter ?? 60),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
      },
    }
  );
}
