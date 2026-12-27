import test from "node:test";
import assert from "node:assert/strict";
import {
  SECURITY_HEADERS,
  checkRateLimit,
  isPayloadTooLarge,
  isSameOrigin,
  resetRateLimitsForTest,
  safeExternalUrl,
} from "../lib/security.js";

test("checkRateLimit enforces per-IP limits and returns Retry-After", () => {
  resetRateLimitsForTest();
  const makeReq = (ip) =>
    new Request("https://rateio.demurigegia0.workers.dev/api/chat", {
      headers: { "cf-connecting-ip": ip },
    });

  const r1 = checkRateLimit(makeReq("203.0.113.10"), { key: "chat", limit: 2, windowMs: 60_000 });
  const r2 = checkRateLimit(makeReq("203.0.113.10"), { key: "chat", limit: 2, windowMs: 60_000 });
  const r3 = checkRateLimit(makeReq("203.0.113.10"), { key: "chat", limit: 2, windowMs: 60_000 });
  const otherIp = checkRateLimit(makeReq("203.0.113.11"), { key: "chat", limit: 2, windowMs: 60_000 });

  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, true);
  assert.equal(r3.allowed, false);
  assert.ok(r3.retryAfterSec >= 1);
  assert.equal(otherIp.allowed, true);
});

test("isSameOrigin accepts same-origin and blocks cross-origin POST requests", () => {
  const same = new Request("https://rateio.demurigegia0.workers.dev/api/chat", {
    method: "POST",
    headers: { origin: "https://rateio.demurigegia0.workers.dev" },
  });
  const cross = new Request("https://rateio.demurigegia0.workers.dev/api/chat", {
    method: "POST",
    headers: { origin: "https://evil.example.com" },
  });
  const noOrigin = new Request("https://rateio.demurigegia0.workers.dev/api/chat", {
    method: "POST",
  });

  assert.equal(isSameOrigin(same), true);
  assert.equal(isSameOrigin(cross), false);
  assert.equal(isSameOrigin(noOrigin), true);
});

test("isPayloadTooLarge rejects oversized content-length headers", () => {
  const ok = new Request("https://rateio.demurigegia0.workers.dev/api/chat", {
    method: "POST",
    headers: { "content-length": "1024" },
  });
  const big = new Request("https://rateio.demurigegia0.workers.dev/api/chat", {
    method: "POST",
    headers: { "content-length": "250000" },
  });

  assert.equal(isPayloadTooLarge(ok, 16_384), false);
  assert.equal(isPayloadTooLarge(big, 16_384), true);
});

test("safeExternalUrl allows http/https and rejects javascript/data URIs", () => {
  assert.equal(safeExternalUrl("https://www.themoviedb.org/movie/123"), "https://www.themoviedb.org/movie/123");
  assert.equal(safeExternalUrl("javascript:alert(1)"), "");
  assert.equal(safeExternalUrl("data:text/html,<script>alert(1)</script>"), "");
  assert.equal(safeExternalUrl("not a url"), "");
});

test("SECURITY_HEADERS includes core browser defenses", () => {
  const names = new Set(SECURITY_HEADERS.map((h) => h.key));
  assert.ok(names.has("Content-Security-Policy"));
  assert.ok(names.has("X-Frame-Options"));
  assert.ok(names.has("X-Content-Type-Options"));
  assert.ok(names.has("Strict-Transport-Security"));
  assert.ok(names.has("Referrer-Policy"));
  assert.ok(names.has("Permissions-Policy"));
});
