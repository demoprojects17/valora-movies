import assert from "node:assert/strict";
import test from "node:test";
import {
  HERO_LAST_START_KEY,
  featuredReleases,
  localizeRelease,
  pickInitialFeatureIndex,
  pickNextStartIndex,
  releaseCatalog,
  rotateReleases,
  wrapSlideIndex,
} from "../lib/releases.js";

test("pickNextStartIndex never repeats the previous starting index", () => {
  for (let previous = 0; previous < 5; previous++) {
    for (const sample of [0, 0.25, 0.5, 0.75, 0.999999]) {
      const next = pickNextStartIndex(5, previous, () => sample);
      assert.notEqual(next, previous);
      assert.ok(next >= 0 && next < 5);
    }
  }
});

test("rotateReleases moves the chosen starting item to index 0 without losing items", () => {
  const rotated = rotateReleases(featuredReleases, 5);
  assert.equal(rotated.length, featuredReleases.length);
  assert.equal(rotated[0].id, featuredReleases[5].id);
  assert.equal(rotated[rotated.length - 1].id, featuredReleases[4].id);
  assert.deepEqual(
    new Set(rotated.map((item) => item.id)),
    new Set(featuredReleases.map((item) => item.id)),
  );
});

test("pickInitialFeatureIndex persists the chosen id and picks a different title on the next visit", () => {
  const store = new Map();
  const storage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
  };

  const first = pickInitialFeatureIndex(featuredReleases, storage, () => 0);
  assert.equal(store.get(HERO_LAST_START_KEY), featuredReleases[first].id);

  const second = pickInitialFeatureIndex(featuredReleases, storage, () => 0);
  assert.notEqual(second, first);
  assert.equal(store.get(HERO_LAST_START_KEY), featuredReleases[second].id);
});

test("pickInitialFeatureIndex stays safe when storage throws", () => {
  const brokenStorage = {
    getItem() {
      throw new Error("blocked");
    },
    setItem() {
      throw new Error("blocked");
    },
  };
  const index = pickInitialFeatureIndex(featuredReleases, brokenStorage, () => 0.4);
  assert.ok(index >= 0 && index < featuredReleases.length);
});

test("wrapSlideIndex loops cleanly past both ends", () => {
  assert.equal(wrapSlideIndex(0, 36), 0);
  assert.equal(wrapSlideIndex(36, 36), 0);
  assert.equal(wrapSlideIndex(37, 36), 1);
  assert.equal(wrapSlideIndex(-1, 36), 35);
  assert.equal(wrapSlideIndex(-37, 36), 35);
  assert.equal(wrapSlideIndex(5, 0), 0);
});

test("localizeRelease translates every catalog item cleanly between ka and en", () => {
  const georgianChars = /[\u10A0-\u10FF]/;
  for (const item of releaseCatalog) {
    const en = localizeRelease(item, "en");
    assert.ok(!georgianChars.test(en.label), `${item.id} label not translated`);
    assert.ok(!georgianChars.test(en.genre), `${item.id} genre not translated`);
    assert.ok(!georgianChars.test(en.date), `${item.id} date not translated`);
    assert.ok(
      !georgianChars.test(en.description),
      `${item.id} description not translated`,
    );
    const ka = localizeRelease(item, "ka");
    assert.equal(ka.label, item.label);
    assert.equal(ka.genre, item.genre);
  }
});
