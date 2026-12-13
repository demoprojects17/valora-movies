const MIN_EPOCH_MS = Date.UTC(2020, 0, 1);

export const MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const MONTHS_SHORT_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const MONTHS_KA = [
  "იანვარი",
  "თებერვალი",
  "მარტი",
  "აპრილი",
  "მაისი",
  "ივნისი",
  "ივლისი",
  "აგვისტო",
  "სექტემბერი",
  "ოქტომბერი",
  "ნოემბერი",
  "დეკემბერი",
];

export const MONTHS_SHORT_KA = [
  "იან",
  "თებ",
  "მარ",
  "აპრ",
  "მაი",
  "ივნ",
  "ივლ",
  "აგვ",
  "სექ",
  "ოქტ",
  "ნოე",
  "დეკ",
];

export function formatMonthKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function parseMonthKey(key) {
  if (!key || key === "all") return null;
  const match = /^(\d{4})-(\d{2})$/.exec(String(key));
  if (!match) return null;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  if (monthIndex < 0 || monthIndex > 11) return null;
  return { year, monthIndex };
}

export function getMonthLabel(key, lang = "en", short = false) {
  if (key === "all") {
    return lang === "ka" ? "ყველა დრო" : "All time";
  }
  const parsed = parseMonthKey(key);
  if (!parsed) return "";
  const names =
    lang === "ka"
      ? short
        ? MONTHS_SHORT_KA
        : MONTHS_KA
      : short
        ? MONTHS_SHORT_EN
        : MONTHS_EN;
  return names[parsed.monthIndex];
}

export function getMonthWithYear(key, lang = "en", short = false) {
  if (key === "all") return getMonthLabel("all", lang, short);
  const parsed = parseMonthKey(key);
  if (!parsed) return "";
  return `${getMonthLabel(key, lang, short)} ${parsed.year}`;
}

/**
 * Extracts a reliable epoch timestamp (ms) for an item.
 * Prefers explicit ratedAt / watchedAt / updatedAt / addedAt,
 * then falls back to item.id when it was generated via Date.now().
 */
export function getItemTimestamp(item, maxMs = Date.now() + 86400000 * 365) {
  if (!item || typeof item !== "object") return null;
  const candidates = [
    item.ratedAt,
    item.watchedAt,
    item.updatedAt,
    item.addedAt,
    item.createdAt,
    typeof item.id === "number" ? Math.floor(item.id) : null,
  ];
  for (const raw of candidates) {
    const ts =
      typeof raw === "number"
        ? raw
        : typeof raw === "string" && raw
          ? Date.parse(raw)
          : NaN;
    if (Number.isFinite(ts) && ts >= MIN_EPOCH_MS && ts <= maxMs) {
      return ts;
    }
  }
  return null;
}

/**
 * Returns available monthly wrapped entries sorted newest-first,
 * plus the best default month key to highlight in the banner.
 */
export function listWrappedMonths(items = [], now = new Date()) {
  const counts = new Map();
  const maxMs = now.getTime() + 86400000 * 365;
  for (const item of items) {
    const ts = getItemTimestamp(item, maxMs);
    if (!ts) continue;
    const key = formatMonthKey(new Date(ts));
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const currentKey = formatMonthKey(now);
  if (!counts.has(currentKey)) {
    counts.set(currentKey, 0);
  }

  const months = Array.from(counts.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([key, count]) => ({ key, count }));

  // Default to current month if it has activity, else most recent active month, else current month
  const active = months.find((m) => m.count > 0);
  const current = months.find((m) => m.key === currentKey);
  const defaultKey =
    current && current.count > 0 ? current.key : active ? active.key : currentKey;

  return {
    months,
    defaultKey,
    currentKey,
  };
}

function resolvePersona(stats, lang) {
  const { total, avgRating, byKind, episodesLogged } = stats;
  const topKind = byKind.slice().sort((a, b) => b.count - a.count)[0];

  if (total === 0) {
    return lang === "ka"
      ? {
          title: "ახალი თავის დასაწყისი",
          subtitle: "შეაფასე ან მონიშნე პირველი სათაურები ამ თვის ისტორიისთვის",
          tag: "Fresh slate",
        }
      : {
          title: "Fresh Story Slate",
          subtitle: "Rate or log your first titles this month to unlock your cinema persona",
          tag: "Ready to roll",
        };
  }

  if (topKind?.kind === "Anime" && topKind.pct >= 45) {
    return lang === "ka"
      ? {
          title: "ანიმე მარათონელი",
          subtitle: `${topKind.pct}% შენი თვის არჩევანი ანიმე იყო — ნამდვილი ოტაკუ რიტმი`,
          tag: "Anime Ace",
        }
      : {
          title: "Anime Marathoner",
          subtitle: `${topKind.pct}% of your month belonged to anime — unstoppable episode momentum`,
          tag: "Anime Ace",
        };
  }

  if (topKind?.kind === "Series" && (topKind.pct >= 40 || episodesLogged >= 20)) {
    return lang === "ka"
      ? {
          title: "სერიალების არქიტექტორი",
          subtitle: "სეზონებს ერთი ამოსუნთქვით ხურავ — კიდევ ერთი სერია ყოველთვის დროულია",
          tag: "Binge Architect",
        }
      : {
          title: "Binge Architect",
          subtitle: "You tore through seasons at full pace — one more episode is always the right call",
          tag: "Binge Architect",
        };
  }

  if (avgRating !== null && avgRating >= 8.4) {
    return lang === "ka"
      ? {
          title: "ოქროს შემფასებელი",
          subtitle: `საშუალო ${avgRating} შეფასება — ზუსტად იცი, როგორ აარჩიო შედევრები`,
          tag: "Gold Picker",
        }
      : {
          title: "Golden Curator",
          subtitle: `A ${avgRating} average score — you have a sharp instinct for picking masterpieces`,
          tag: "Gold Picker",
        };
  }

  if (avgRating !== null && avgRating <= 6.5) {
    return lang === "ka"
      ? {
          title: "მკაცრი კრიტიკოსი",
          subtitle: `საშუალო ${avgRating} შეფასება — შენი მაღალი ქულა მხოლოდ რჩეულებს ერგება`,
          tag: "Tough Critic",
        }
      : {
          title: "Sharp Critic",
          subtitle: `A ${avgRating} average score — earning a 9 or 10 from you truly means something`,
          tag: "Sharp Critic",
        };
  }

  if (topKind?.kind === "Film" && topKind.pct >= 45) {
    return lang === "ka"
      ? {
          title: "კინოს ესთეტი",
          subtitle: `დიდი ეკრანის მოყვარული — ${topKind.pct}% სრულმეტრაჟიანი ფილმები`,
          tag: "Cinema Purist",
        }
      : {
          title: "Cinema Connoisseur",
          subtitle: `Big-screen devotion — ${topKind.pct}% of your month was feature films`,
          tag: "Cinema Purist",
        };
  }

  return lang === "ka"
    ? {
        title: "ისტორიების მკვლევარი",
        subtitle: "ფილმები, სერიალები და ანიმე იდეალურ ბალანსში — ყველა ჟანრს უხსნი კარს",
        tag: "Story Explorer",
      }
    : {
        title: "Story Explorer",
        subtitle: "Movies, series, and anime in crisp balance — you follow great storytelling everywhere",
        tag: "Story Explorer",
      };
}

/**
 * Builds the complete Monthly Wrapped dataset for a given monthKey ("YYYY-MM" or "all").
 */
export function buildMonthlyWrapped(items = [], monthKey, lang = "en", now = new Date()) {
  const maxMs = now.getTime() + 86400000 * 365;
  const parsed = parseMonthKey(monthKey);

  let scoped = [];
  let isFallbackAll = false;

  if (monthKey === "all" || !parsed) {
    scoped = items.slice();
  } else {
    scoped = items.filter((item) => {
      const ts = getItemTimestamp(item, maxMs);
      if (!ts) return false;
      return formatMonthKey(new Date(ts)) === monthKey;
    });
    // If no items in the entire library have valid timestamps, fall back gracefully
    if (scoped.length === 0 && items.length > 0) {
      const anyDated = items.some((item) => getItemTimestamp(item, maxMs) !== null);
      if (!anyDated) {
        scoped = items.slice();
        isFallbackAll = true;
      }
    }
  }

  const total = scoped.length;
  const watched = scoped.filter((i) => i.status === "seen");
  const watching = scoped.filter((i) => i.status === "watching");
  const rated = scoped.filter((i) => Number(i.rating) > 0);
  const avgRating = rated.length
    ? Number(
        (
          rated.reduce((sum, i) => sum + Number(i.rating), 0) / rated.length
        ).toFixed(1),
      )
    : null;

  // 1..10 Rating histogram (rounds half-scores cleanly into nearest integer bucket 1..10)
  const rawBuckets = Array.from({ length: 10 }, (_, idx) => ({
    score: idx + 1,
    count: 0,
  }));
  for (const item of rated) {
    const rounded = Math.max(1, Math.min(10, Math.round(Number(item.rating))));
    rawBuckets[rounded - 1].count += 1;
  }
  const maxBucket = Math.max(1, ...rawBuckets.map((b) => b.count));
  const peakScore = rated.length
    ? rawBuckets.reduce((best, b) => (b.count >= best.count ? b : best), rawBuckets[0]).score
    : null;
  const ratingHistogram = rawBuckets.map((b) => ({
    ...b,
    pct: Math.round((b.count / maxBucket) * 100),
    isPeak: rated.length > 0 && b.score === peakScore && b.count > 0,
  }));

  // 4-week rhythm across the month
  const weeklyPulse = [0, 0, 0, 0];
  for (const item of scoped) {
    const ts = getItemTimestamp(item, maxMs);
    if (!ts) continue;
    const day = new Date(ts).getDate();
    const weekIdx = Math.min(3, Math.floor((day - 1) / 8));
    weeklyPulse[weekIdx] += 1;
  }
  const maxWeek = Math.max(1, ...weeklyPulse);
  const weeks = weeklyPulse.map((count, i) => ({
    label: lang === "ka" ? `კვ ${i + 1}` : `W${i + 1}`,
    count,
    pct: Math.round((count / maxWeek) * 100),
  }));

  // Kind breakdown
  const kindDefs = [
    ["Film", lang === "ka" ? "ფილმები" : "Movies"],
    ["Anime", lang === "ka" ? "ანიმე" : "Anime"],
    ["Series", lang === "ka" ? "სერიალები" : "Series"],
  ];
  const byKind = kindDefs.map(([kind, label]) => {
    const count = scoped.filter((i) => (i.kind || "Film") === kind).length;
    return {
      kind,
      label,
      count,
      pct: total ? Math.round((count / total) * 100) : 0,
    };
  });

  // Top rated titles of the month
  const topRated = scoped
    .slice()
    .sort((a, b) => {
      const rDiff = (Number(b.rating) || 0) - (Number(a.rating) || 0);
      if (rDiff !== 0) return rDiff;
      const seenDiff = (b.status === "seen" ? 1 : 0) - (a.status === "seen" ? 1 : 0);
      if (seenDiff !== 0) return seenDiff;
      return (getItemTimestamp(b, maxMs) || 0) - (getItemTimestamp(a, maxMs) || 0);
    })
    .slice(0, 4);

  const episodesLogged = scoped.reduce((sum, item) => {
    if (item.kind === "Film") return sum;
    const ep = Number(item.episode);
    return sum + (Number.isFinite(ep) && ep > 0 ? ep : 0);
  }, 0);

  const stats = {
    monthKey,
    monthName: getMonthLabel(monthKey, lang, false),
    monthWithYear: getMonthWithYear(monthKey, lang, false),
    isFallbackAll,
    total,
    watchedCount: watched.length,
    watchingCount: watching.length,
    ratedCount: rated.length,
    avgRating,
    peakScore,
    ratingHistogram,
    weeks,
    byKind,
    topRated,
    heroTitle: topRated[0] || null,
    episodesLogged,
  };

  stats.persona = resolvePersona(stats, lang);
  return stats;
}
