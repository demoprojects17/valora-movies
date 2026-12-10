"use client";
import { useState } from "react";
import Icon from "./Icon";

const KIND_FILTERS = [
  { id: "all", en: "All", ka: "ყველა", icon: "sparkles" },
  { id: "Film", en: "Movies", ka: "ფილმები", icon: "film" },
  { id: "Anime", en: "Anime", ka: "ანიმე", icon: "spark" },
  { id: "Series", en: "Series", ka: "სერიალები", icon: "tv" },
];

export default function AiRecommender({
  items = [],
  lang = "en",
  isPremium = false,
  isSaved,
  onSave,
  onOpenDetail,
  onOpenPremium,
}) {
  const w = (en, ka) => (lang === "ka" ? ka : en);
  const [kind, setKind] = useState("all");
  const [mood, setMood] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [shownTitles, setShownTitles] = useState([]);

  async function runAnalysis(e) {
    if (e) e.preventDefault();
    if (!isPremium) {
      onOpenPremium?.();
      return;
    }
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const compactItems = items.slice(0, 250).map((i) => ({
        id: i.id,
        title: i.title,
        kind: i.kind,
        year: i.year,
        rating: i.rating,
        status: i.status,
        tmdbId: i.tmdbId,
        mediaType: i.mediaType,
      }));
      const res = await fetch("/api/ai-recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: compactItems,
          excludeTitles: shownTitles.slice(-24),
          kind,
          mood: mood.trim(),
          lang,
        }),
      });
      if (!res.ok) throw new Error("request_failed");
      const data = await res.json();
      setResult(data);
      const nextTitles = (data?.recommendations || [])
        .map((r) => r.title)
        .filter(Boolean);
      if (nextTitles.length) {
        setShownTitles((prev) => [...new Set([...prev, ...nextTitles])].slice(-32));
      }
    } catch {
      setError(
        w(
          "Could not analyze your library right now. Please try again.",
          "კოლექციის ანალიზი ვერ მოხერხდა. სცადე ხელახლა.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }

  const kindLabel = (k) =>
    k === "Anime"
      ? w("Anime", "ანიმე")
      : k === "Series"
        ? w("Series", "სერიალი")
        : w("Movie", "ფილმი");

  return (
    <section className="ai-panel" aria-label={w("AI Taste Recommender", "AI მრჩეველი")}>
      <div className="ai-head">
        <div className="ai-head-copy">
          <div className="ai-badges">
            <span className="ai-premium-pill">
              <Icon name="crownFill" size={12} />
              <span>Premium</span>
            </span>
            <span className="ai-engine-pill">
              <Icon name="wand" size={12} />
              <span>
                {result?.engine === "gemini"
                  ? "Gemini AI"
                  : w("AI Taste Analysis", "AI გემოვნების ანალიზი")}
              </span>
            </span>
          </div>
          <h2>
            {w(
              "Find your next favorite with AI",
              "იპოვე შემდეგი საყვარელი ფილმი AI-ით",
            )}
          </h2>
          <p>
            {items.length > 0
              ? w(
                  `Ready to analyze ${items.length} saved movies, anime & series and recommend unseen titles that match your taste.`,
                  `მზადაა შენი ${items.length} ფილმის, ანიმეს და სერიალის გასაანალიზებლად — გირჩევს ახალს შენი გემოვნების მიხედვით.`,
                )
              : w(
                  "Add a few movies, anime or series to your library (or type a mood below) and let AI curate your next watch.",
                  "დაამატე რამდენიმე ფილმი, ანიმე ან სერიალი კოლექციაში (ან ჩაწერე განწყობა ქვემოთ) და AI შეგირჩევს საუკეთესოს.",
                )}
          </p>
        </div>
      </div>

      {!isPremium ? (
        <div className="ai-locked">
          <div className="ai-locked-preview" aria-hidden="true">
            {[97, 94, 91].map((pct) => (
              <div className="ai-ghost-card" key={pct}>
                <span className="ai-match-badge">{pct}% Match</span>
                <div className="ai-ghost-lines">
                  <span />
                  <span />
                </div>
              </div>
            ))}
          </div>
          <div className="ai-locked-overlay">
            <span className="ai-lock-icon" aria-hidden="true">
              <Icon name="lock" size={20} />
            </span>
            <strong>
              {w(
                "Unlock AI Recommendations with Premium",
                "გახსენი AI რეკომენდაციები Premium-ით",
              )}
            </strong>
            <p>
              {w(
                "One click analyzes your entire collection, ratings & watch history to surface exact matches.",
                "ერთი დაჭერით აანალიზებს მთელ შენს კოლექციასა და შეფასებებს და პოულობს შენზე მორგებულ ფილმებს.",
              )}
            </p>
            <button
              type="button"
              className="ai-primary-btn"
              onClick={onOpenPremium}
            >
              <Icon name="crownFill" size={16} />
              <span>{w("Upgrade to Premium · $2.99/mo", "გახდი Premium · $2.99/თვე")}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          <form className="ai-controls" onSubmit={runAnalysis}>
            <div className="ai-kinds" role="group" aria-label={w("Category", "კატეგორია")}>
              {KIND_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`ai-kind-pill${kind === f.id ? " active" : ""}`}
                  onClick={() => setKind(f.id)}
                >
                  <Icon name={f.icon} size={14} />
                  <span>{w(f.en, f.ka)}</span>
                </button>
              ))}
            </div>
            <div className="ai-search-row">
              <div className="ai-mood-wrap">
                <Icon name="search" size={16} />
                <input
                  type="text"
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  maxLength={120}
                  placeholder={w(
                    "Optional mood or vibe (e.g. dark psychological thriller, cozy anime)...",
                    "სურვილისამებრ განწყობა (მაგ. ბნელი თრილერი, ფსიქოლოგიური ანიმე)...",
                  )}
                  aria-label={w("Mood or preference", "განწყობა ან სურვილი")}
                />
              </div>
              <button
                type="submit"
                className="ai-primary-btn"
                disabled={busy}
              >
                <Icon name={busy ? "refresh" : "wand"} size={16} />
                <span>
                  {busy
                    ? w("Analyzing library...", "მიმდინარეობს ანალიზი...")
                    : result
                      ? w("Analyze again", "ხელახლა ანალიზი")
                      : w("Analyze & Recommend", "გააანალიზე და მირჩიე")}
                </span>
              </button>
            </div>
          </form>

          {error && (
            <p className="ai-error" role="alert">
              {error}
            </p>
          )}

          {busy && (
            <div className="ai-loading-grid" aria-live="polite">
              {[0, 1, 2, 3].map((n) => (
                <div className="ai-skeleton" key={n} />
              ))}
            </div>
          )}

          {!busy && result && (
            <div className="ai-results">
              {result.tasteSummary?.headline && (
                <div className="ai-summary-bar">
                  <Icon name="sparkles" size={16} />
                  <span>{result.tasteSummary.headline}</span>
                </div>
              )}

              {result.recommendations?.length ? (
                <div className="ai-grid">
                  {result.recommendations.map((rec) => {
                    const saved = isSaved?.(rec);
                    return (
                      <article className="ai-card" key={rec.id}>
                        <div
                          className="ai-card-poster"
                          role="button"
                          tabIndex={0}
                          onClick={() => onOpenDetail?.(rec)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              onOpenDetail?.(rec);
                            }
                          }}
                        >
                          {rec.poster ? (
                            <img src={rec.poster} alt={rec.title} loading="lazy" />
                          ) : (
                            <div className="ai-card-fallback">{rec.title}</div>
                          )}
                          <div className="ai-card-scrim" />
                          <span className="ai-match-badge">
                            {rec.matchScore}% {w("Match", "დამთხვევა")}
                          </span>
                          {rec.tmdbRating && (
                            <span className="ai-rating-badge">
                              <Icon name="starFill" size={11} />
                              <span>{rec.tmdbRating}</span>
                            </span>
                          )}
                          <div className="ai-card-bottom">
                            <div className="ai-card-title-row">
                              <div className="ai-card-titles">
                                <h3>{rec.title}</h3>
                                <span className="ai-card-meta">
                                  {rec.year || "—"} · {kindLabel(rec.kind)}
                                </span>
                              </div>
                              <button
                                type="button"
                                className={`ai-save-btn${saved ? " saved" : ""}`}
                                disabled={saved}
                                aria-label={
                                  saved
                                    ? w("Saved in library", "შენახულია")
                                    : w("Add to watchlist", "სანახავ სიაში დამატება")
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSave?.(rec);
                                }}
                              >
                                <Icon name={saved ? "check" : "plus"} size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                        {rec.reason && (
                          <p className="ai-card-reason">
                            <Icon name="wand" size={13} />
                            <span>{rec.reason}</span>
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="ai-empty">
                  {w(
                    "No new matches found for this filter. Try switching to All or clearing the mood.",
                    "ამ ფილტრით ახალი სათაური ვერ მოიძებნა. სცადე „ყველა“ ან შეცვალე განწყობა.",
                  )}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
