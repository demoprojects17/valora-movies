import test from "node:test";
import assert from "node:assert/strict";
import { recommendForCollection } from "../lib/aiRecommend.js";

test("recommendForCollection uses TMDB taste engine, excludes saved titles, and explains matches", async () => {
  const mockFetch = async (url) => {
    const str = String(url);
    if (str.includes("/tv/85937/recommendations")) {
      return {
        ok: true,
        json: async () => ({
          results: [
            {
              id: 85937,
              name: "Demon Slayer",
              media_type: "tv",
              genre_ids: [16, 10759],
              original_language: "ja",
              first_air_date: "2019-04-06",
              vote_average: 8.7,
              vote_count: 6000,
              poster_path: "/already.jpg",
              overview: "Already in library",
            },
            {
              id: 95479,
              name: "Jujutsu Kaisen",
              media_type: "tv",
              genre_ids: [16, 10759],
              original_language: "ja",
              first_air_date: "2020-10-03",
              vote_average: 8.6,
              vote_count: 3400,
              poster_path: "/jjk.jpg",
              backdrop_path: "/jjk-bg.jpg",
              overview: "Cursed energy battles.",
            },
          ],
        }),
      };
    }
    return { ok: true, json: async () => ({ results: [] }) };
  };

  const result = await recommendForCollection({
    items: [
      {
        id: "a1",
        title: "Demon Slayer",
        kind: "Anime",
        rating: 10,
        status: "done",
        tmdbId: 85937,
        mediaType: "tv",
      },
    ],
    kind: "Anime",
    lang: "ka",
    tmdbKey: "test-key",
    fetchImpl: mockFetch,
  });

  assert.equal(result.engine, "taste-engine");
  assert.equal(result.recommendations.length, 1);
  assert.equal(result.recommendations[0].title, "Jujutsu Kaisen");
  assert.equal(result.recommendations[0].kind, "Anime");
  assert.match(result.recommendations[0].reason, /Demon Slayer/);
  assert.ok(result.recommendations[0].matchScore >= 82);
});
