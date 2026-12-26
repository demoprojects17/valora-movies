import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_COMMENT_LENGTH,
  buildCommentTree,
  buildTitleCommentKey,
  canDeleteComment,
  countSubtreeReplies,
  formatCommentTime,
  getCommentAuthorName,
  sanitizeCommentBody,
} from "../lib/comments.js";

test("buildTitleCommentKey creates canonical keys for TMDB and fallback titles", () => {
  assert.equal(
    buildTitleCommentKey({ title: "Demon Slayer", tmdbId: 85937, media: "tv" }),
    "tmdb:tv:85937",
  );
  assert.equal(
    buildTitleCommentKey({ title: "Inception", tmdbId: 27205, media: "movie" }),
    "tmdb:movie:27205",
  );
  assert.equal(
    buildTitleCommentKey({ title: "Demon Slayer", category: "anime", tmdbId: 85937 }),
    "tmdb:tv:85937",
  );
  assert.equal(
    buildTitleCommentKey({ title: "The Dark Knight", year: 2008 }),
    "title:the dark knight:2008",
  );
});

test("sanitizeCommentBody trims, normalizes newlines, and caps length", () => {
  assert.equal(sanitizeCommentBody("   \n  "), "");
  assert.equal(sanitizeCommentBody("  Great anime!\r\nLoved it.  "), "Great anime!\nLoved it.");
  assert.equal(
    sanitizeCommentBody("a".repeat(MAX_COMMENT_LENGTH + 50)).length,
    MAX_COMMENT_LENGTH,
  );
});

test("canDeleteComment allows only comment owners and configured admin", () => {
  const comment = { id: "c1", user_id: "u1" };
  assert.equal(canDeleteComment(comment, { id: "u1", email: "user@example.com" }), true);
  assert.equal(canDeleteComment(comment, { id: "u2", email: "other@example.com" }), false);
  assert.equal(
    canDeleteComment(comment, { id: "u9", email: "demurigegia0@gmail.com" }),
    true,
  );
  assert.equal(canDeleteComment(comment, null), false);
});

test("getCommentAuthorName prefers display_name/nickname then falls back to email handle", () => {
  assert.equal(
    getCommentAuthorName({
      email: "user@example.com",
      user_metadata: { display_name: "Demuri" },
    }),
    "Demuri",
  );
  assert.equal(getCommentAuthorName({ email: "baskogiorgi@gmail.com" }), "baskogiorgi");
});

test("formatCommentTime renders compact thread labels cleanly", () => {
  const now = Date.parse("2026-12-26T12:00:00Z");
  assert.equal(formatCommentTime("2026-12-26T11:59:40Z", now), "Just now");
  assert.equal(formatCommentTime("2026-12-26T11:45:00Z", now), "15m");
  assert.equal(formatCommentTime("2026-12-26T09:00:00Z", now), "3h");
  assert.equal(formatCommentTime("2026-12-24T12:00:00Z", now), "2d");
  assert.equal(formatCommentTime("2026-04-26T12:00:00Z", now), "8mo");
});

test("buildCommentTree nests replies and respects Best / Newest / Oldest sorting", () => {
  const flat = [
    { id: "c1", parent_id: null, likes_count: 5, created_at: "2026-01-01T10:00:00Z" },
    { id: "c2", parent_id: null, likes_count: 56, created_at: "2026-01-02T10:00:00Z" },
    { id: "c3", parent_id: "c2", likes_count: 53, created_at: "2026-01-03T10:00:00Z" },
    { id: "c4", parent_id: "c3", likes_count: 19, created_at: "2026-01-04T10:00:00Z" },
  ];
  const best = buildCommentTree(flat, "best");
  assert.equal(best[0].id, "c2");
  assert.equal(best[0].replies[0].id, "c3");
  assert.equal(best[0].replies[0].replies[0].id, "c4");
  assert.equal(countSubtreeReplies(best[0]), 2);

  const oldest = buildCommentTree(flat, "oldest");
  assert.equal(oldest[0].id, "c1");
  const newest = buildCommentTree(flat, "newest");
  assert.equal(newest[0].id, "c2");
});
