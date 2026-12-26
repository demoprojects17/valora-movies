import { isAdminUser } from "./admin.js";

// Flip to true once launched on a custom domain with approved ad networks.
export const ADS_ENABLED = false;

export const PREMIUM_PLANS = [
  {
    id: "monthly",
    price: "$2.99",
    periodEn: "/ month",
    periodKa: "/ თვე",
    titleEn: "Monthly",
    titleKa: "თვიური",
    noteEn: "Flexible billing, cancel anytime",
    noteKa: "თავისუფალი გეგმა, გაუქმება ნებისმიერ დროს",
  },
  {
    id: "yearly",
    price: "$24.99",
    periodEn: "/ year",
    periodKa: "/ წელი",
    titleEn: "Yearly",
    titleKa: "წლიური",
    badgeEn: "Save 30%",
    badgeKa: "დაზოგე 30%",
    noteEn: "Best value · $2.08 / month",
    noteKa: "საუკეთესო ფასი · $2.08 / თვე",
    featured: true,
  },
];

const PREMIUM_EMAILS = new Set(["baskogiorgi@gmail.com"]);

export function isPremiumUser(user) {
  if (!user || typeof user !== "object") return false;
  if (isAdminUser(user)) return true;
  const email =
    typeof user.email === "string" ? user.email.trim().toLowerCase() : "";
  if (email && PREMIUM_EMAILS.has(email)) return true;
  const appMeta = user.app_metadata;
  if (!appMeta || typeof appMeta !== "object") return false;
  return appMeta.premium === true || appMeta.plan === "premium";
}

export function shouldShowAds(user) {
  return Boolean(ADS_ENABLED && !isPremiumUser(user));
}

export function normalizeTitleKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/['’`":.,!?()[\]\-_/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildTasteProfile(items = [], filterKind = "all") {
  const safeItems = Array.isArray(items)
    ? items.filter((item) => item && typeof item === "object" && item.title)
    : [];

  const excludeTmdbIds = new Set();
  const excludeTitles = new Set();
  const kindCounts = { Film: 0, Anime: 0, Series: 0 };

  for (const item of safeItems) {
    if (item.tmdbId) excludeTmdbIds.add(Number(item.tmdbId));
    const key = normalizeTitleKey(item.title);
    if (key) excludeTitles.add(key);
    const kind =
      item.kind === "Anime" || item.kind === "Series" ? item.kind : "Film";
    kindCounts[kind]++;
  }

  const scoreItem = (item) => {
    const rating = Number(item.rating) || 0;
    const statusBonus =
      item.status === "done"
        ? 3.5
        : item.status === "watching"
          ? 3
          : item.status === "want"
            ? 1.5
            : 0;
    const tmdbBonus = item.tmdbId ? 0.5 : 0;
    const matchesKind =
      filterKind !== "all" && item.kind === filterKind ? 4 : 0;
    return rating * 2 + statusBonus + tmdbBonus + matchesKind;
  };

  const ranked = [...safeItems].sort((a, b) => scoreItem(b) - scoreItem(a));
  const kindFiltered =
    filterKind === "all"
      ? ranked
      : ranked.filter((item) => item.kind === filterKind);
  const seedPool = kindFiltered.length ? kindFiltered : ranked;
  const seeds = seedPool.slice(0, 6);

  const favoriteKind = Object.entries(kindCounts).sort(
    (a, b) => b[1] - a[1],
  )[0]?.[0] || "Film";

  const ratedCount = safeItems.filter((i) => Number(i.rating) > 0).length;

  return {
    totalAnalyzed: safeItems.length,
    ratedCount,
    kindCounts,
    favoriteKind,
    seeds,
    excludeTmdbIds,
    excludeTitles,
  };
}
