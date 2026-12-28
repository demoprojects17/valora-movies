const RATE_BUCKETS = new Map();
const MAX_BUCKETS = 2000;

export const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin-allow-popups",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' https://image.tmdb.org https://*.supabase.co https://lh3.googleusercontent.com https://i.ytimg.com data: blob:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.themoviedb.org https://cloudflareinsights.com",
      "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
];

export function getClientIp(request) {
  const cf = request?.headers?.get?.("cf-connecting-ip");
  if (cf) return cf.trim();
  const xff = request?.headers?.get?.("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const real = request?.headers?.get?.("x-real-ip");
  if (real) return real.trim();
  return "anonymous";
}

export function checkRateLimit(
  request,
  { key = "api", limit = 30, windowMs = 60_000 } = {},
) {
  const now = Date.now();
  const ip = getClientIp(request);
  const bucketKey = `${key}:${ip}`;

  if (RATE_BUCKETS.size > MAX_BUCKETS) {
    for (const [k, entry] of RATE_BUCKETS) {
      if (now >= entry.resetAt) RATE_BUCKETS.delete(k);
    }
    if (RATE_BUCKETS.size > MAX_BUCKETS) {
      const oldest = RATE_BUCKETS.keys().next().value;
      if (oldest) RATE_BUCKETS.delete(oldest);
    }
  }

  let entry = RATE_BUCKETS.get(bucketKey);
  if (!entry || now >= entry.resetAt) {
    entry = { count: 0, resetAt: now + windowMs };
    RATE_BUCKETS.set(bucketKey, entry);
  }

  entry.count += 1;
  const remaining = Math.max(0, limit - entry.count);
  const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

  return {
    allowed: entry.count <= limit,
    remaining,
    retryAfterSec,
  };
}

export function resetRateLimitsForTest() {
  RATE_BUCKETS.clear();
}

export function isSameOrigin(request) {
  const origin = request?.headers?.get?.("origin");
  if (!origin) return true;
  try {
    const reqUrl = new URL(request.url);
    const originUrl = new URL(origin);
    return originUrl.origin === reqUrl.origin;
  } catch {
    return false;
  }
}

export function isPayloadTooLarge(request, maxBytes) {
  const raw = request?.headers?.get?.("content-length");
  if (!raw) return false;
  const length = Number(raw);
  return Number.isFinite(length) && length > maxBytes;
}

export function safeExternalUrl(raw) {
  if (typeof raw !== "string" || !raw.trim()) return "";
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
    return "";
  } catch {
    return "";
  }
}
