import { recommendForCollection } from "../../../lib/aiRecommend.js";

export async function POST(request) {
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
    return Response.json(result);
  } catch {
    return Response.json({ error: "recommendation_failed" }, { status: 503 });
  }
}
