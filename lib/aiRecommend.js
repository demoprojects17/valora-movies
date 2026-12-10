import { buildTasteProfile, normalizeTitleKey } from "./premium.js";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_POSTER = "https://image.tmdb.org/t/p/w780";
const TMDB_BACKDROP = "https://image.tmdb.org/t/p/original";

const MOOD_GENRE_HINTS = [
  {
    keywords: [
      "dark",
      "thriller",
      "mystery",
      "psychological",
      "mind",
      "crime",
      "detective",
      "ბნელი",
      "თრილერ",
      "დეტექტივ",
      "ფსიქოლოგ",
      "კრიმინალ",
    ],
    movieGenres: [53, 9648, 80],
    tvGenres: [9648, 80, 18],
  },
  {
    keywords: [
      "action",
      "fight",
      "battle",
      "shonen",
      "war",
      "hero",
      "მძაფრ",
      "ბრძოლ",
      "ომი",
      "ექშენ",
    ],
    movieGenres: [28, 12],
    tvGenres: [10759],
  },
  {
    keywords: [
      "sci-fi",
      "scifi",
      "space",
      "future",
      "cyber",
      "time",
      "ფანტასტ",
      "კოსმოს",
      "დრო",
    ],
    movieGenres: [878],
    tvGenres: [10765],
  },
  {
    keywords: [
      "comedy",
      "funny",
      "light",
      "chill",
      "fun",
      "კომედი",
      "სასაცილ",
      "მსუბუქ",
    ],
    movieGenres: [35],
    tvGenres: [35],
  },
  {
    keywords: [
      "romance",
      "love",
      "emotional",
      "drama",
      "sad",
      "რომანტ",
      "სიყვარულ",
      "დრამა",
      "ემოცი",
    ],
    movieGenres: [10749, 18],
    tvGenres: [18],
  },
  {
    keywords: [
      "horror",
      "scary",
      "creepy",
      "zombie",
      "საშინელ",
      "ზომბ",
      "ჰორორ",
    ],
    movieGenres: [27, 53],
    tvGenres: [9648, 10765],
  },
  {
    keywords: [
      "fantasy",
      "magic",
      "dragon",
      "isekai",
      "ფენტეზ",
      "მაგი",
      "დრაკონ",
    ],
    movieGenres: [14, 12],
    tvGenres: [10765],
  },
];

function inferKindFromTmdb(entry, fallbackMediaType = "movie") {
  const mediaType =
    entry.media_type ||
    (entry.first_air_date || entry.name ? "tv" : fallbackMediaType);
  const genreIds = Array.isArray(entry.genre_ids) ? entry.genre_ids : [];
  const isJapanese =
    entry.original_language === "ja" ||
    (Array.isArray(entry.origin_country) && entry.origin_country.includes("JP"));
  if (genreIds.includes(16) && isJapanese) return "Anime";
  return mediaType === "tv" ? "Series" : "Film";
}

function mapTmdbCandidate(entry, fallbackMediaType = "movie") {
  const mediaType =
    entry.media_type ||
    (entry.first_air_date || entry.name ? "tv" : fallbackMediaType);
  const title = entry.title || entry.name || "";
  if (!title) return null;
  const date = entry.release_date || entry.first_air_date || "";
  const year = date ? Number(date.slice(0, 4)) || null : null;
  const kind = inferKindFromTmdb(entry, mediaType);
  return {
    id: `ai-${mediaType}-${entry.id}`,
    tmdbId: Number(entry.id),
    mediaType,
    kind,
    category: kind === "Anime" ? "anime" : kind === "Series" ? "series" : "movies",
    title,
    year,
    date: year ? String(year) : "",
    rating: entry.vote_average ? Number(entry.vote_average.toFixed(1)) : null,
    tmdbRating: entry.vote_average ? Number(entry.vote_average.toFixed(1)) : null,
    voteCount: Number(entry.vote_count) || 0,
    poster: entry.poster_path ? `${TMDB_POSTER}${entry.poster_path}` : "",
    backdrop: entry.backdrop_path
      ? `${TMDB_BACKDROP}${entry.backdrop_path}`
      : entry.poster_path
        ? `${TMDB_POSTER}${entry.poster_path}`
        : "",
    description: entry.overview || "",
    genreIds: Array.isArray(entry.genre_ids) ? entry.genre_ids : [],
  };
}

async function tmdbFetch(path, params, tmdbKey, fetchImpl) {
  if (!tmdbKey) return null;
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("include_adult", "false");
  for (const [k, v] of Object.entries(params || {})) {
    if (v !== undefined && v !== null && v !== "")
      url.searchParams.set(k, String(v));
  }
  const headers = {};
  if (tmdbKey.length > 40) headers.Authorization = `Bearer ${tmdbKey}`;
  else url.searchParams.set("api_key", tmdbKey);
  try {
    const res = await fetchImpl(url.toString(), {
      headers,
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function resolveSeedTmdb(seed, tmdbKey, fetchImpl) {
  const mediaType =
    seed.mediaType || (seed.kind === "Film" ? "movie" : "tv");
  if (seed.tmdbId) {
    return { ...seed, tmdbId: Number(seed.tmdbId), mediaType };
  }
  const search = await tmdbFetch(
    "/search/multi",
    { query: seed.title, page: 1 },
    tmdbKey,
    fetchImpl,
  );
  const results = (search?.results || []).filter(
    (r) => r.media_type === "movie" || r.media_type === "tv",
  );
  if (!results.length) return null;
  const wantedType = seed.kind === "Film" ? "movie" : "tv";
  const pick =
    results.find(
      (r) =>
        r.media_type === wantedType &&
        (!seed.year ||
          Number(String(r.release_date || r.first_air_date || "").slice(0, 4)) ===
            Number(seed.year)),
    ) ||
    results.find((r) => r.media_type === wantedType) ||
    results[0];
  return {
    ...seed,
    tmdbId: Number(pick.id),
    mediaType: pick.media_type || wantedType,
  };
}

function detectMoodHints(moodText) {
  const q = String(moodText || "").toLowerCase().trim();
  if (!q) return null;
  const movieGenres = new Set();
  const tvGenres = new Set();
  for (const hint of MOOD_GENRE_HINTS) {
    if (hint.keywords.some((kw) => q.includes(kw))) {
      hint.movieGenres.forEach((g) => movieGenres.add(g));
      hint.tvGenres.forEach((g) => tvGenres.add(g));
    }
  }
  if (!movieGenres.size && !tvGenres.size) return null;
  return {
    movieGenres: [...movieGenres],
    tvGenres: [...tvGenres],
  };
}

function formatSeedReason(sources, lang, moodText) {
  const unique = [...new Map(sources.map((s) => [s.title, s])).values()].slice(
    0,
    2,
  );
  const label = (s) =>
    Number(s.rating) > 0 ? `${s.title} (${s.rating}/10)` : s.title;

  if (unique.length >= 2) {
    return lang === "ka"
      ? `ემთხვევა შენს გემოვნებას — ${label(unique[0])} და ${label(unique[1])}`
      : `Matches your taste from ${label(unique[0])} & ${label(unique[1])}`;
  }
  if (unique.length === 1) {
    return lang === "ka"
      ? `რადგან მოგეწონა ${label(unique[0])}`
      : `Because you enjoyed ${label(unique[0])}`;
  }
  if (moodText) {
    return lang === "ka"
      ? `შერჩეულია შენი მოთხოვნით: „${moodText}“`
      : `Picked for your mood: "${moodText}"`;
  }
  return lang === "ka"
    ? "მაღალშეფასებული არჩევანი შენი კოლექციის სტილში"
    : "Top-rated pick tailored to your collection";
}

async function tryGeminiRecommendations({
  profile,
  topExamples,
  excludeTitles,
  kind,
  mood,
  lang,
  geminiKey,
  tmdbKey,
  fetchImpl,
}) {
  if (!geminiKey) return null;
  const seedLines = topExamples
    .map(
      (s) =>
        `- ${s.title} (${s.kind}${s.year ? `, ${s.year}` : ""}${Number(s.rating) > 0 ? `, rated ${s.rating}/10` : ""})`,
    )
    .join("\n");
  const excludeSample = [...excludeTitles].slice(0, 90).join(", ");
  const kindRule =
    kind === "all"
      ? "Mix of movies, series, and anime matching their taste"
      : `Strictly ${kind} only`;
  const langName = lang === "ka" ? "Georgian" : "English";

  const prompt = [
    "You are RateIO's cinema, series & anime AI curator.",
    "Analyze the user's library and recommend exactly 8 NEW, well-matched, real released titles they have NOT saved or seen in the excluded list.",
    `Category filter: ${kindRule}.`,
    mood ? `User mood/request: ${mood}` : "",
    seedLines
      ? `User's top favorites:\n${seedLines}`
      : "User's library is new; recommend acclaimed standout titles.",
    excludeSample ? `Do NOT recommend any of these: ${excludeSample}` : "",
    "Avoid IMAX specials, documentaries about shows, or unreleased titles without posters.",
    `Return ONLY valid JSON: {"summary":"1 short sentence in ${langName} summarizing their taste","picks":[{"title":"Original English or Romanized title","year":2020,"kind":"Film|Series|Anime","match":94,"reason":"1 short personalized sentence in ${langName} mentioning why they will love it based on their favorites"}]}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const res = await fetchImpl(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.7,
          },
        }),
        signal: AbortSignal.timeout(14000),
      },
    );
    if (!res.ok) return null;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText);
    const picks = Array.isArray(parsed?.picks) ? parsed.picks : [];
    if (!picks.length) return null;

    const enriched = await Promise.all(
      picks.slice(0, 10).map(async (pick) => {
        if (!pick?.title) return null;
        const norm = normalizeTitleKey(pick.title);
        if (excludeTitles.has(norm)) return null;
        const search = await tmdbFetch(
          "/search/multi",
          { query: pick.title, page: 1 },
          tmdbKey,
          fetchImpl,
        );
        const results = (search?.results || []).filter(
          (r) =>
            (r.media_type === "movie" || r.media_type === "tv") &&
            (r.poster_path || r.backdrop_path),
        );
        const wantedMedia = pick.kind === "Film" ? "movie" : "tv";
        const match =
          results.find(
            (r) =>
              r.media_type === wantedMedia &&
              (!pick.year ||
                Math.abs(
                  Number(
                    String(r.release_date || r.first_air_date || "").slice(
                      0,
                      4,
                    ),
                  ) - Number(pick.year),
                ) <= 1),
          ) ||
          results.find((r) => r.media_type === wantedMedia) ||
          results[0];
        if (!match) return null;
        const mapped = mapTmdbCandidate(match, wantedMedia);
        if (
          !mapped ||
          profile.excludeTmdbIds.has(mapped.tmdbId) ||
          excludeTitles.has(normalizeTitleKey(mapped.title))
        )
          return null;
        if (kind !== "all" && mapped.kind !== kind) return null;
        return {
          ...mapped,
          matchScore: Math.min(99, Math.max(82, Number(pick.match) || 92)),
          reason: String(pick.reason || "").trim(),
        };
      }),
    );

    const unique = [
      ...new Map(
        enriched.filter(Boolean).map((item) => [item.tmdbId, item]),
      ).values(),
    ].slice(0, 8);

    if (!unique.length) return null;
    return {
      engine: "gemini",
      summary: String(parsed.summary || "").trim(),
      recommendations: unique,
    };
  } catch {
    return null;
  }
}

export async function recommendForCollection({
  items = [],
  excludeTitles: extraExcludes = [],
  kind = "all",
  mood = "",
  lang = "en",
  tmdbKey = "",
  geminiKey = "",
  fetchImpl = fetch,
}) {
  const safeKind = ["all", "Film", "Anime", "Series"].includes(kind)
    ? kind
    : "all";
  const safeLang = lang === "ka" ? "ka" : "en";
  const safeMood = String(mood || "").trim().slice(0, 120);
  const profile = buildTasteProfile(items, safeKind);

  const excludeTitles = new Set(profile.excludeTitles);
  if (Array.isArray(extraExcludes)) {
    for (const t of extraExcludes.slice(0, 40)) {
      const k = normalizeTitleKey(t);
      if (k) excludeTitles.add(k);
    }
  }

  const topExamples = [...items]
    .filter((i) => i && i.title)
    .sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))
    .slice(0, 20);

  // 1. Try Gemini AI first when GEMINI_API_KEY is configured
  const aiResult = await tryGeminiRecommendations({
    profile,
    topExamples: topExamples.length ? topExamples : profile.seeds,
    excludeTitles,
    kind: safeKind,
    mood: safeMood,
    lang: safeLang,
    geminiKey,
    tmdbKey,
    fetchImpl,
  });

  if (aiResult) {
    return {
      engine: aiResult.engine,
      recommendations: aiResult.recommendations,
      tasteSummary: {
        totalAnalyzed: profile.totalAnalyzed,
        ratedCount: profile.ratedCount,
        favoriteKind: profile.favoriteKind,
        basedOn: profile.seeds.slice(0, 3).map((s) => s.title),
        headline: aiResult.summary,
      },
    };
  }

  // 2. Smart Taste Engine via TMDB recommendations/similar/discover
  const resolvedSeeds = (
    await Promise.all(
      profile.seeds
        .slice(0, 5)
        .map((seed) => resolveSeedTmdb(seed, tmdbKey, fetchImpl)),
    )
  ).filter(Boolean);

  const candidates = new Map();
  const moodHints = detectMoodHints(safeMood);

  const registerCandidate = (raw, mediaType, sourceSeed, weight) => {
    const mapped = mapTmdbCandidate(raw, mediaType);
    if (!mapped || !mapped.poster) return;
    if (
      profile.excludeTmdbIds.has(mapped.tmdbId) ||
      excludeTitles.has(normalizeTitleKey(mapped.title))
    )
      return;
    if (safeKind !== "all" && mapped.kind !== safeKind) return;
    if (mapped.voteCount > 0 && mapped.voteCount < 40) return;

    const existing = candidates.get(mapped.tmdbId);
    const qualityBoost = (mapped.tmdbRating || 6.5) * 1.15;
    const moodBonus =
      moodHints &&
      mapped.genreIds.some((g) =>
        (mediaType === "tv"
          ? moodHints.tvGenres
          : moodHints.movieGenres
        ).includes(g),
      )
        ? 5.5
        : 0;

    if (existing) {
      existing.score += weight + 3.5;
      if (sourceSeed) existing.sources.push(sourceSeed);
    } else {
      candidates.set(mapped.tmdbId, {
        item: mapped,
        score: weight + qualityBoost + moodBonus,
        sources: sourceSeed ? [sourceSeed] : [],
      });
    }
  };

  const jobs = [];
  for (const seed of resolvedSeeds) {
    const seedWeight = 6 + (Number(seed.rating) || 6) * 0.9;
    jobs.push(
      tmdbFetch(
        `/${seed.mediaType}/${seed.tmdbId}/recommendations`,
        { page: 1 },
        tmdbKey,
        fetchImpl,
      ).then((data) => {
        for (const r of (data?.results || []).slice(0, 12)) {
          registerCandidate(r, seed.mediaType, seed, seedWeight);
        }
      }),
    );
    jobs.push(
      tmdbFetch(
        `/${seed.mediaType}/${seed.tmdbId}/similar`,
        { page: 1 },
        tmdbKey,
        fetchImpl,
      ).then((data) => {
        for (const r of (data?.results || []).slice(0, 8)) {
          registerCandidate(r, seed.mediaType, seed, seedWeight * 0.72);
        }
      }),
    );
  }

  // If user typed a mood/keyword or has a small library, supplement with discover/search
  if (moodHints || !resolvedSeeds.length || safeMood) {
    if (safeMood && !moodHints) {
      jobs.push(
        tmdbFetch(
          "/search/multi",
          { query: safeMood, page: 1 },
          tmdbKey,
          fetchImpl,
        ).then((data) => {
          for (const r of (data?.results || []).slice(0, 10)) {
            if (r.media_type === "movie" || r.media_type === "tv") {
              registerCandidate(r, r.media_type, null, 11);
            }
          }
        }),
      );
    }
    const wantMovies = safeKind === "all" || safeKind === "Film";
    const wantSeries = safeKind === "all" || safeKind === "Series";
    const wantAnime = safeKind === "all" || safeKind === "Anime";

    if (wantMovies) {
      jobs.push(
        tmdbFetch(
          "/discover/movie",
          {
            sort_by: "vote_average.desc",
            "vote_count.gte": 800,
            with_genres: moodHints?.movieGenres.join("|") || undefined,
            page: 1,
          },
          tmdbKey,
          fetchImpl,
        ).then((data) => {
          for (const r of (data?.results || []).slice(0, 10)) {
            registerCandidate(r, "movie", null, moodHints ? 10 : 6);
          }
        }),
      );
    }
    if (wantSeries) {
      jobs.push(
        tmdbFetch(
          "/discover/tv",
          {
            sort_by: "vote_average.desc",
            "vote_count.gte": 400,
            with_genres: moodHints?.tvGenres.join("|") || undefined,
            page: 1,
          },
          tmdbKey,
          fetchImpl,
        ).then((data) => {
          for (const r of (data?.results || []).slice(0, 10)) {
            registerCandidate(r, "tv", null, moodHints ? 10 : 6);
          }
        }),
      );
    }
    if (wantAnime) {
      jobs.push(
        tmdbFetch(
          "/discover/tv",
          {
            sort_by: "vote_average.desc",
            "vote_count.gte": 300,
            with_genres: "16",
            with_original_language: "ja",
            page: 1,
          },
          tmdbKey,
          fetchImpl,
        ).then((data) => {
          for (const r of (data?.results || []).slice(0, 12)) {
            registerCandidate(r, "tv", null, 8);
          }
        }),
      );
    }
  }

  await Promise.all(jobs);

  const sorted = [...candidates.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  const topScore = sorted[0]?.score || 20;
  const recommendations = sorted.map((entry, idx) => {
    const ratio = entry.score / Math.max(topScore, 1);
    const matchScore = Math.min(
      98,
      Math.max(82, Math.round(84 + ratio * 13 - idx * 0.5)),
    );
    return {
      ...entry.item,
      matchScore,
      reason: formatSeedReason(entry.sources, safeLang, safeMood),
    };
  });

  const basedOn = profile.seeds.slice(0, 3).map((s) => s.title);
  const headline =
    basedOn.length > 0
      ? safeLang === "ka"
        ? `გაანალიზდა ${profile.totalAnalyzed} სათაური — შერჩეულია ${basedOn.join(", ")}-ის მიხედვით`
        : `Analyzed ${profile.totalAnalyzed} titles — tailored around ${basedOn.join(", ")}`
      : safeLang === "ka"
        ? "შერჩეულია მაღალშეფასებული ფილმები, სერიალები და ანიმეები"
        : "Curated standout movies, series, and anime to start your taste profile";

  return {
    engine: "taste-engine",
    recommendations,
    tasteSummary: {
      totalAnalyzed: profile.totalAnalyzed,
      ratedCount: profile.ratedCount,
      favoriteKind: profile.favoriteKind,
      basedOn,
      headline,
    },
  };
}
