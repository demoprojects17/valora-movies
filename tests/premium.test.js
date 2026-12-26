import test from "node:test";
import assert from "node:assert/strict";
import {
  ADS_ENABLED,
  PREMIUM_PLANS,
  buildTasteProfile,
  isPremiumUser,
  shouldShowAds,
} from "../lib/premium.js";

import { isAdminUser } from "../lib/admin.js";

test("isPremiumUser grants access to admin, allowlisted premium emails, and server-assigned premium users only", () => {
  assert.equal(isPremiumUser({ email: "demurigegia0@gmail.com" }), true);
  assert.equal(isPremiumUser({ email: "baskogiorgi@gmail.com" }), true);
  assert.equal(isPremiumUser({ email: "  BASKOGIORGI@GMAIL.COM " }), true);
  assert.equal(isAdminUser({ email: "baskogiorgi@gmail.com" }), false);
  assert.equal(
    isPremiumUser({
      email: "member@example.com",
      app_metadata: { plan: "premium" },
    }),
    true,
  );
  assert.equal(
    isPremiumUser({
      email: "member@example.com",
      app_metadata: { premium: true },
    }),
    true,
  );
  assert.equal(isPremiumUser(null), false);
  assert.equal(isPremiumUser({ email: "free@example.com" }), false);
  assert.equal(
    isPremiumUser({
      email: "free@example.com",
      user_metadata: { plan: "premium", premium: true },
    }),
    false,
  );
});

test("PREMIUM_PLANS exposes monthly and yearly pricing and ads stay disabled pre-launch", () => {
  assert.equal(PREMIUM_PLANS.length, 2);
  assert.equal(PREMIUM_PLANS[0].price, "$2.99");
  assert.equal(PREMIUM_PLANS[1].price, "$24.99");
  assert.equal(ADS_ENABLED, false);
  assert.equal(shouldShowAds(null), false);
  assert.equal(shouldShowAds({ email: "demurigegia0@gmail.com" }), false);
});

test("buildTasteProfile ranks top-rated matching items first and collects exclusions", () => {
  const items = [
    { id: "1", title: "Random Film", kind: "Film", rating: 5, status: "want", tmdbId: 10 },
    { id: "2", title: "Demon Slayer", kind: "Anime", rating: 10, status: "done", tmdbId: 85937 },
    { id: "3", title: "Dark", kind: "Series", rating: 9.5, status: "done", tmdbId: 70523 },
  ];
  const profile = buildTasteProfile(items, "Anime");
  assert.equal(profile.totalAnalyzed, 3);
  assert.equal(profile.seeds[0].title, "Demon Slayer");
  assert.equal(profile.excludeTmdbIds.has(85937), true);
  assert.equal(profile.excludeTitles.has("dark"), true);
});
