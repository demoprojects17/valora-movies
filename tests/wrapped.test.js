import test from "node:test";
import assert from "node:assert/strict";
import {
  listWrappedMonths,
  buildMonthlyWrapped,
  getMonthLabel,
} from "../lib/wrapped.js";

test("listWrappedMonths groups items by YYYY-MM newest-first and picks active default", () => {
  const oct15 = Date.UTC(2026, 9, 15, 12, 0, 0);
  const nov04 = Date.UTC(2026, 10, 4, 18, 0, 0);
  const dec02 = Date.UTC(2026, 11, 2, 10, 0, 0);
  const items = [
    { id: oct15 + 0.1, title: "Oldboy", kind: "Film", status: "seen", rating: 9 },
    { id: nov04 + 0.2, title: "Attack on Titan", kind: "Anime", status: "seen", rating: 10 },
    { id: nov04 + 0.3, title: "Dark", kind: "Series", status: "seen", rating: 9 },
  ];

  const res = listWrappedMonths(items, new Date(dec02));
  assert.equal(res.currentKey, "2026-12");
  // Current month has 0 items, so default falls back to most recent active month (Nov 2026)
  assert.equal(res.defaultKey, "2026-11");
  assert.deepEqual(
    res.months.map((m) => [m.key, m.count]),
    [
      ["2026-12", 0],
      ["2026-11", 2],
      ["2026-10", 1],
    ],
  );
});

test("buildMonthlyWrapped computes rating histogram, average, top picks and persona", () => {
  const dec05 = Date.UTC(2026, 11, 5, 14, 0, 0);
  const dec10 = Date.UTC(2026, 11, 10, 19, 0, 0);
  const oct01 = Date.UTC(2026, 9, 1, 12, 0, 0);
  const items = [
    { id: dec05 + 0.1, title: "Demon Slayer", kind: "Anime", status: "seen", rating: 10, episode: 26 },
    { id: dec10 + 0.2, title: "Frieren", kind: "Anime", status: "seen", rating: 9, episode: 28 },
    { id: dec10 + 0.3, title: "The Prestige", kind: "Film", status: "seen", rating: 9 },
    { id: oct01 + 0.4, title: "Cube", kind: "Film", status: "seen", rating: 6 },
  ];

  const wrapped = buildMonthlyWrapped(items, "2026-12", "en", new Date(dec10));
  assert.equal(wrapped.monthName, "December");
  assert.equal(wrapped.total, 3);
  assert.equal(wrapped.watchedCount, 3);
  assert.equal(wrapped.ratedCount, 3);
  assert.equal(wrapped.avgRating, 9.3);
  assert.equal(wrapped.peakScore, 9);
  assert.equal(wrapped.ratingHistogram[8].count, 2); // score 9
  assert.equal(wrapped.ratingHistogram[9].count, 1); // score 10
  assert.equal(wrapped.heroTitle.title, "Demon Slayer");
  assert.equal(wrapped.episodesLogged, 54);
  assert.equal(wrapped.persona.title, "Anime Marathoner");
  assert.equal(getMonthLabel("2026-10", "ka"), "ოქტომბერი");
});

test("buildMonthlyWrapped gracefully handles legacy items without timestamps", () => {
  const items = [
    { id: 1, title: "Spirited Away", kind: "Anime", status: "seen", rating: 10 },
    { id: 2, title: "Inception", kind: "Film", status: "seen", rating: 9 },
  ];
  const wrapped = buildMonthlyWrapped(items, "2026-12", "ka", new Date(Date.UTC(2026, 11, 12)));
  assert.equal(wrapped.isFallbackAll, true);
  assert.equal(wrapped.total, 2);
  assert.equal(wrapped.avgRating, 9.5);
});
