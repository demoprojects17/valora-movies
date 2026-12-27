import { recommendForCollection } from "../../../lib/aiRecommend.js";
import {
  checkRateLimit,
  isPayloadTooLarge,
  isSameOrigin,
} from "../../../lib/security.js";

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "forbidden_origin" }, { status: 403 });
  }
  if (isPayloadTooLarge(request, 96_000)) {
    return Response.json({ error: "payload_too_large" }, { status: 413 });
  }
  const rate = checkRateLimit(request, { key: "ai-recommend", limit: 12, windowMs: 60_000 });
  if (!rate.allowed) {
    return Response.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } },
    );
  }

  const tmdbKey = process.env.TMDB_ACCESS_TOKEN || process.env.TMDB_API_KEY;
  if (!tmdbKey) {
    return Response.json({ error: "catalog_unavailable" }, { status: 503 });
  }
  const geminiKey = process.env.GEMINI_API_KEY || "";

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  const rawItems = Array.isArray(body?.items) ? body.items.slice(0, 300) : [];
  const items = rawItems
    .filter((i) => i && typeof i === "object" && typeof i.title === "string")
    .map((i) => ({
      id: String(i.id || ""),
      title: String(i.title).slice(0, 140),
      kind: ["Film", "Anime", "Series"].includes(i.kind) ? i.kind : "Film",
      year: i.year ? Number(i.year) || null : null,
      rating: i.rating ? Number(i.rating) || 0 : 0,
      status: String(i.status || ""),
      tmdbId: i.tmdbId ? Number(i.tmdbId) || null : null,
      mediaType: i.mediaType === "tv" || i.mediaType === "movie" ? i.mediaType : undefined,
    }));

  const excludeTitles = Array.isArray(body?.excludeTitles)
    ? body.excludeTitles
        .filter((t) => typeof t === "string")
        .slice(0, 40)
        .map((t) => t.slice(0, 140))
    : [];

  try {
    const result = await recommendForCollection({
      items,
      excludeTitles,
      kind: typeof body?.kind === "string" ? body.kind : "all",
      mood: typeof body?.mood === "string" ? body.mood : "",
      lang: body?.lang === "ka" ? "ka" : "en",
      tmdbKey,
      geminiKey,
    });
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "recommendation_failed" }, { status: 503 });
  }
}
