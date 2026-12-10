"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import TitleDetails from "./TitleDetails";
import ReleaseRow from "./ReleaseRow";
import AiRecommender from "./AiRecommender";
import { useDragScroll } from "../lib/useDragScroll";
import { discoverMoodPage, upgradeTmdbImage } from "../lib/media";
import {
  featuredReleases,
  localizeRelease,
  pickInitialFeatureIndex,
  releaseCatalog,
  rotateReleases,
  trendingReleases,
  wrapSlideIndex,
} from "../lib/releases";

export default function ReleaseHome({
  items,
  onSave,
  onUpdate,
  onCollection,
  onTrailer,
  onPersonalChange,
  onRemove,
  lang,
  category,
  setCategory,
  isPremium = false,
  onOpenPremium,
}) {
  const w = (en, ka) => (lang === "ka" ? ka : en);
  const [slide, setSlide] = useState(0),
    [startIndex, setStartIndex] = useState(0),
    [startReady, setStartReady] = useState(false),
    [detail, setDetail] = useState(null);
  const pickedStart = useRef(false);
  const features = useMemo(
    () =>
      rotateReleases(featuredReleases, startIndex).map((item) =>
        localizeRelease(item, lang),
      ),
    [startIndex, lang],
  );
  const localizedCatalog = useMemo(
    () => releaseCatalog.map((item) => localizeRelease(item, lang)),
    [lang],
  );
  const localizedTrending = useMemo(
    () => trendingReleases.map((item) => localizeRelease(item, lang)),
    [lang],
  );
  const [mood, setMood] = useState("all");
  useEffect(() => {
    setMood("all");
  }, [category]);

  const genres = [
    { id: "action", label: w("Action", "მძაფრსიუჟეტიანი"), icon: "clapper" },
    { id: "drama", label: w("Drama", "დრამა"), icon: "mask" },
    { id: "comedy", label: w("Comedy", "კომედია"), icon: "smile" },
    { id: "scifi", label: w("Sci-Fi", "ფანტასტიკა"), icon: "scifi" },
    { id: "thriller", label: w("Thriller", "თრილერი"), icon: "ghost" },
    { id: "romance", label: w("Romance", "რომანტიკა"), icon: "heart" },
    { id: "fantasy", label: w("Fantasy", "ფენტეზი"), icon: "sword" },
    { id: "anime", label: w("Anime", "ანიმე"), icon: "gamepad" },
  ];

  const [moodResults, setMoodResults] = useState([]),
    [moodPage, setMoodPage] = useState(0),
    [moodPages, setMoodPages] = useState({ movie: 500, tv: 500 }),
    [moodBusy, setMoodBusy] = useState(false),
    [moodError, setMoodError] = useState("");
  const moodRequest = useRef({ epoch: 0, busy: false });

  async function loadMood(page, epoch, limits = { movie: 500, tv: 500 }) {
    if (moodRequest.current.busy) return;
    moodRequest.current.busy = true;
    setMoodBusy(true);
    setMoodError("");
    try {
      const data = await discoverMoodPage(mood, undefined, page, limits);
      if (moodRequest.current.epoch !== epoch) return;
      setMoodResults((previous) => [
        ...new Map(
          [...previous, ...data.items].map((item) => [item.id, item]),
        ).values(),
      ]);
      setMoodPage(data.page);
      setMoodPages(data.pages);
    } catch (error) {
      if (moodRequest.current.epoch === epoch)
        setMoodError(
          error.message === "key"
            ? w(
                "TMDB key problem. Reconnect the catalog.",
                "TMDB გასაღები არ მუშაობს. ხელახლა დააკავშირე კატალოგი.",
              )
            : w(
                "Could not load titles. Please retry.",
                "სათაურების ჩატვირთვა ვერ მოხერხდა. სცადე ხელახლა.",
              ),
        );
    } finally {
      if (moodRequest.current.epoch === epoch) {
        moodRequest.current.busy = false;
        setMoodBusy(false);
      }
    }
  }

  useEffect(() => {
    const epoch = ++moodRequest.current.epoch;
    moodRequest.current.busy = false;
    setMoodResults([]);
    setMoodPage(0);
    setMoodPages({ movie: 500, tv: 500 });
    setMoodError("");
    setMoodBusy(false);
    if (mood !== "all") void loadMood(1, epoch);
    return () => {
      moodRequest.current.epoch++;
    };
  }, [mood, lang]);

  const visibleCatalog = useMemo(
    () =>
      mood === "all"
        ? localizedCatalog
        : moodResults.map((item) => localizeRelease(item, lang)),
    [mood, localizedCatalog, moodResults, lang],
  );
  const watching = items
    .filter(
      (i) => i.status === "watching" && ["Series", "Anime"].includes(i.kind),
    )
    .slice(0, 2);

  const heroTrack = useRef(null),
    genreTrack = useRef(null),
    wheelTime = useRef(-Infinity);
  const heroDrag = useDragScroll(heroTrack);
  const genreDrag = useDragScroll(genreTrack);
  const [autoplayPaused, setAutoplayPaused] = useState(false);

  useEffect(() => {
    if (!pickedStart.current) {
      pickedStart.current = true;
      setStartIndex(pickInitialFeatureIndex(featuredReleases));
    }
    setStartReady(true);
  }, []);

  useEffect(() => {
    if (!startReady) return;
    heroTrack.current?.scrollTo({ left: 0, behavior: "auto" });
    setSlide(0);
  }, [startIndex, startReady]);

  function goToSlide(index) {
    const track = heroTrack.current;
    if (!track || !features.length) return;
    const target = wrapSlideIndex(index, features.length);
    const isWrap = index < 0 || index >= features.length;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    track.scrollTo({
      left: target * track.clientWidth,
      behavior: reducedMotion || isWrap ? "auto" : "smooth",
    });
    if (reducedMotion || isWrap) setSlide(target);
  }

  function scrollGenresRight() {
    const el = genreTrack.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    el.scrollTo({
      left: atEnd ? 0 : el.scrollLeft + Math.max(220, el.clientWidth * 0.55),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  useEffect(() => {
    const track = heroTrack.current;
    const hero = track?.parentElement;
    if (!hero || detail || autoplayPaused || !startReady) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastActivity = Date.now();
    let delay = 2500;
    let holding = false;
    let visible = true;
    const activity = () => {
      delay = 10000;
      lastActivity = Date.now();
    };
    const down = () => {
      holding = true;
      activity();
    };
    const up = () => {
      holding = false;
      activity();
    };
    const events = [
      "pointermove",
      "pointerenter",
      "pointerleave",
      "keydown",
      "wheel",
      "click",
      "focusin",
      "focusout",
    ];
    events.forEach((event) =>
      hero.addEventListener(event, activity, { passive: true }),
    );
    hero.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    document.addEventListener("visibilitychange", activity);
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        lastActivity = Date.now();
      },
      { threshold: 0.25 },
    );
    observer.observe(hero);
    const timer = window.setInterval(() => {
      if (
        document.hidden ||
        !visible ||
        holding ||
        motion.matches ||
        hero.querySelector(":focus-visible") ||
        Date.now() - lastActivity < delay
      )
        return;
      const current = Math.round(track.scrollLeft / track.clientWidth);
      goToSlide(current + 1);
      delay = 2500;
      lastActivity = Date.now();
    }, 250);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      events.forEach((event) => hero.removeEventListener(event, activity));
      hero.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.removeEventListener("visibilitychange", activity);
    };
  }, [detail, autoplayPaused, startReady, features.length]);

  useEffect(() => {
    const track = heroTrack.current;
    const wheel = (e) => {
      if (
        !e.shiftKey ||
        e.ctrlKey ||
        Math.abs(e.deltaX) >= Math.abs(e.deltaY) ||
        !e.deltaY
      )
        return;
      const index = Math.round(track.scrollLeft / track.clientWidth),
        direction = e.deltaY > 0 ? 1 : -1;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelTime.current < 550) return;
      wheelTime.current = now;
      goToSlide(index + direction);
    };
    track.addEventListener("wheel", wheel, { passive: false });
    return () => track.removeEventListener("wheel", wheel);
  }, []);

  const sections = [
    {
      id: "movies",
      title: w("Movies", "ფილმები"),
      subtitle: w(
        "New stories from the big screen",
        "ახალი ისტორიები დიდი ეკრანიდან",
      ),
      icon: "film",
    },
    {
      id: "anime",
      title: w("Anime", "ანიმეები"),
      subtitle: w("Discover new worlds", "აღმოაჩინე ახალი სამყაროები"),
      icon: "spark",
    },
    {
      id: "series",
      title: w("Series", "სერიალები"),
      subtitle: w("Series to discover", "აღმოაჩინე სერიალები"),
      icon: "tv",
    },
  ];

  const isSaved = (item) =>
    items.some((i) => i.title.toLowerCase() === item.title.toLowerCase());
  const save = (item) => {
    if (!isSaved(item))
      onSave({
        title: item.title,
        year: item.tmdbId ? item.year || "" : item.year || "2026",
        tmdbId: item.tmdbId,
        media: item.media,
        kind:
          item.category === "movies"
            ? "Film"
            : item.category === "anime"
              ? "Anime"
              : "Series",
        poster: item.poster,
        overview: item.description,
        link: item.source,
        status: "want",
        rating: null,
      });
  };

  const indicatorCount = Math.min(3, features.length);
  const activeIndicator = indicatorCount ? slide % indicatorCount : 0;

  return (
    <div className="r-home">
      <section
        className="r-hero"
        data-ready={startReady}
        aria-label={w("Featured releases", "გამორჩეული ახალი რელიზები")}
      >
        <div
          {...heroDrag}
          className="r-hero-track"
          ref={heroTrack}
          tabIndex={0}
          aria-label={w(
            "Swipe between featured releases",
            "გადაფურცლე გამორჩეული რელიზები",
          )}
          onScroll={(e) => {
            const track = e.currentTarget;
            if (!startReady || !track.clientWidth) return;
            setSlide(Math.round(track.scrollLeft / track.clientWidth));
          }}
          onKeyDown={(e) => {
            if (
              e.target === e.currentTarget &&
              ["ArrowLeft", "ArrowRight"].includes(e.key)
            ) {
              e.preventDefault();
              goToSlide(slide + (e.key === "ArrowRight" ? 1 : -1));
            }
          }}
        >
          {features.map((featured, index) => {
            const heroYear =
              featured.year ||
              String(featured.date || "").match(/\b\d{4}\b/)?.[0] ||
              "2026";
            return (
              <article
                className="r-hero-panel"
                key={`${startIndex}-${featured.id}`}
                data-active={slide === index}
                aria-hidden={slide !== index}
                inert={slide !== index}
              >
                <img
                  className="r-hero-image"
                  src={featured.backdrop || featured.poster}
                  loading={
                    index === slide ||
                    index === wrapSlideIndex(slide + 1, features.length) ||
                    index === wrapSlideIndex(slide - 1, features.length)
                      ? "eager"
                      : "lazy"
                  }
                  fetchPriority={index === slide ? "high" : undefined}
                  decoding="async"
                  alt=""
                  onError={(e) => {
                    if (
                      featured.poster &&
                      e.currentTarget.src !== featured.poster
                    ) {
                      e.currentTarget.src = featured.poster;
                    }
                  }}
                  style={{ objectPosition: featured.position || "center 24%" }}
                />
                <div className="r-hero-shade" />
                <div className="r-hero-content">
                  <div className="r-kicker">
                    <span className="r-kicker-dot" />
                    <span>
                      {featured.genre} · {heroYear}
                    </span>
                  </div>
                  <h2>{featured.title}</h2>
                  <p className="r-description">{featured.description}</p>
                  <div className="r-hero-actions">
                    <button
                      type="button"
                      className="v-button primary"
                      onClick={() => setDetail(featured)}
                    >
                      <Icon name="playFill" size={14} />
                      {w("Watch Now", "ვრცლად")}
                    </button>
                    <button
                      type="button"
                      className="v-button ghost"
                      disabled={isSaved(featured)}
                      onClick={() => save(featured)}
                    >
                      <Icon
                        name={isSaved(featured) ? "check" : "plus"}
                        size={16}
                      />
                      {isSaved(featured)
                        ? w("In Watchlist", "შენახულია")
                        : w("Add to Watchlist", "სანახავ სიაში")}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {indicatorCount > 1 && (
          <div
            className="r-hero-indicators"
            role="group"
            aria-label={w("Slide progress", "სლაიდის ინდიკატორი")}
          >
            {Array.from({ length: indicatorCount }, (_, barIndex) => {
              const isBarActive = barIndex === activeIndicator;
              return (
                <button
                  key={barIndex}
                  type="button"
                  className={`r-hero-bar${isBarActive ? " active" : ""}`}
                  aria-label={
                    isBarActive
                      ? w("Current featured slide", "მიმდინარე სლაიდი")
                      : w("Switch featured slide", "სხვა სლაიდზე გადასვლა")
                  }
                  aria-pressed={isBarActive}
                  onClick={() => goToSlide(slide - activeIndicator + barIndex)}
                />
              );
            })}
          </div>
        )}
        <div
          className="r-hero-controls"
          aria-label={w("Featured navigation", "ბანერის გადაფურცვლა")}
        >
          <button
            type="button"
            className="r-hero-pause"
            aria-label={
              autoplayPaused
                ? w(
                    "Resume automatic slides",
                    "ავტომატური გადაფურცვლის გაგრძელება",
                  )
                : w(
                    "Pause automatic slides",
                    "ავტომატური გადაფურცვლის შეჩერება",
                  )
            }
            aria-pressed={autoplayPaused}
            onClick={() => setAutoplayPaused((value) => !value)}
          >
            <Icon name={autoplayPaused ? "playFill" : "pause"} size={14} />
          </button>
          <button
            type="button"
            aria-label={w("Previous title", "წინა სათაური")}
            onClick={() => goToSlide(slide - 1)}
          >
            <Icon name="chevronLeft" size={18} />
          </button>
          <button
            type="button"
            aria-label={w("Next title", "შემდეგი სათაური")}
            onClick={() => goToSlide(slide + 1)}
          >
            <Icon name="chevronRight" size={18} />
          </button>
        </div>
      </section>

      {!category && (
        <section
          className="r-trending"
          aria-label={w("Trending Now", "ტრენდული ახლა")}
        >
          <div className="r-section-head">
            <div className="r-bar-heading">
              <span className="r-accent-bar" aria-hidden="true" />
              <h2>{w("Trending Now", "ტრენდული ახლა")}</h2>
            </div>
            <button
              type="button"
              className="v-link"
              onClick={() => setCategory("trending")}
            >
              {w("See all", "ყველას ნახვა")}
              <Icon name="arrow" size={14} />
            </button>
          </div>
          <ReleaseRow
            title={w("Trending Now", "ტრენდული ახლა")}
            lang={lang}
            scroll
            className="r-trending-carousel"
          >
            {localizedTrending.map((item) => (
              <article className="r-trend-card" key={item.id}>
                <img
                  src={item.backdrop || item.poster}
                  alt={item.title}
                  loading="lazy"
                />
                <div className="r-trend-shade" aria-hidden="true" />
                <button
                  type="button"
                  className="r-card-open"
                  aria-label={`${item.title} — ${w("Details", "დეტალები")}`}
                  onClick={() => setDetail(item)}
                />
                {item.rating && (
                  <span
                    className="r-trend-rating"
                    aria-label={`${w("Rating", "რეიტინგი")} ${item.rating}`}
                  >
                    <Icon name="starFill" size={12} />
                    <span>{Number(item.rating).toFixed(1)}</span>
                  </span>
                )}
                <button
                  type="button"
                  className={`r-trend-save${isSaved(item) ? " saved" : ""}`}
                  disabled={isSaved(item)}
                  aria-label={`${item.title} — ${
                    isSaved(item)
                      ? w("In your collection", "უკვე კოლექციაშია")
                      : w("Save to watchlist", "სიაში შენახვა")
                  }`}
                  onClick={() => save(item)}
                >
                  <Icon name={isSaved(item) ? "check" : "plus"} size={15} />
                </button>
                <h3 className="r-trend-title">{item.title}</h3>
              </article>
            ))}
          </ReleaseRow>
        </section>
      )}

      {!category && (
        <section
          className="r-genres"
          aria-label={w("Popular Genres", "პოპულარული ჟანრები")}
        >
          <div className="r-section-head">
            <div className="r-bar-heading">
              <span className="r-accent-bar" aria-hidden="true" />
              <h2>{w("Popular Genres", "პოპულარული ჟანრები")}</h2>
            </div>
            {mood !== "all" && (
              <button
                type="button"
                className="r-genre-clear"
                onClick={() => setMood("all")}
              >
                <Icon name="close" size={13} />
                {w("Clear filter", "ფილტრის მოხსნა")}
              </button>
            )}
          </div>
          <div className="r-genres-bar">
            <div
              {...genreDrag}
              ref={genreTrack}
              className="r-genres-track"
              role="group"
              aria-label={w("Filter by genre", "ჟანრის მიხედვით გაფილტვრა")}
            >
              {genres.map((g) => {
                const active = mood === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`r-genre-pill${active ? " active" : ""}`}
                    aria-pressed={active}
                    onClick={() => setMood(active ? "all" : g.id)}
                  >
                    <Icon name={g.icon} size={17} />
                    <span>{g.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="r-genre-next"
              aria-label={w("Scroll genres", "ჟანრების გადაწევა")}
              onClick={scrollGenresRight}
            >
              <Icon name="arrow" size={16} />
            </button>
          </div>
        </section>
      )}

      {!category && mood === "all" && (
        <section className="ai-home-strip" aria-label={w("AI Taste Recommender", "AI მრჩეველი")}>
          <div className="ai-home-strip-copy">
            <span className="ai-home-strip-icon" aria-hidden="true">
              <Icon name="wand" size={20} />
            </span>
            <div>
              <div className="ai-home-strip-top">
                <strong>
                  {w("AI Movie & Anime Finder", "AI ფილმებისა და ანიმეების მრჩეველი")}
                </strong>
                <span className="ai-premium-pill">
                  <Icon name="crownFill" size={11} />
                  <span>Premium</span>
                </span>
              </div>
              <p>
                {w(
                  "Let AI analyze your movies, anime & series and recommend exact new titles you'll love.",
                  "AI გააანალიზებს შენს ფილმებს, ანიმეებს და სერიალებს და გირჩევს შენს გემოვნებაზე მორგებულს.",
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="ai-primary-btn ai-strip-cta"
            onClick={() => {
              if (isPremium) setCategory("recommendations");
              else onOpenPremium?.();
            }}
          >
            <Icon name={isPremium ? "wand" : "crownFill"} size={15} />
            <span>
              {isPremium
                ? w("Analyze my taste", "გააანალიზე ჩემი გემოვნება")
                : w("Go Premium · $2.99", "გახდი Premium · $2.99")}
            </span>
          </button>
        </section>
      )}

      {category && (
        <div className="r-category-back">
          <button
            type="button"
            className="r-genre-clear"
            onClick={() => setCategory(null)}
          >
            <Icon name="chevronLeft" size={15} />
            {w("Show all categories", "ყველა კატეგორიის ჩვენება")}
          </button>
        </div>
      )}

      {category === "recommendations" && (
        <AiRecommender
          items={items}
          lang={lang}
          isPremium={isPremium}
          isSaved={isSaved}
          onSave={save}
          onOpenDetail={(rec) => setDetail(rec)}
          onOpenPremium={onOpenPremium}
        />
      )}

      {(() => {
        const exploreViews = {
          trending: {
            id: "trending",
            title: w("Trending", "ტრენდული"),
            subtitle: w(
              "Most popular movies, anime and series right now",
              "ყველაზე პოპულარული ფილმები, ანიმეები და სერიალები ახლა",
            ),
            list: [
              ...new Map(
                [...localizedTrending, ...localizedCatalog].map((item) => [
                  item.id,
                  item,
                ]),
              ).values(),
            ],
          },
          "top-rated": {
            id: "top-rated",
            title: w("Top Rated", "მაღალი რეიტინგი"),
            subtitle: w(
              "Highest-rated picks across movies, anime and series",
              "ყველაზე მაღალშეფასებული ფილმები, ანიმეები და სერიალები",
            ),
            list: [...localizedCatalog].sort(
              (a, b) => (b.rating || 0) - (a.rating || 0),
            ),
          },
          "new-releases": {
            id: "new-releases",
            title: w("New Releases", "ახალი რელიზები"),
            subtitle: w(
              "Fresh premieres and upcoming 2026 seasons",
              "ახალი პრემიერები და 2026 წლის სეზონები",
            ),
            list: localizedCatalog.filter(
              (item) => !String(item.id).startsWith("catalog-"),
            ),
          },
          recommendations: {
            id: "recommendations",
            title: w("Recommendations", "რეკომენდაციები"),
            subtitle: w(
              "Handpicked titles tailored to your watchlist",
              "შენი კოლექციის მიხედვით შერჩეული სათაურები",
            ),
            list: (() => {
              const counts = { movies: 0, anime: 0, series: 0 };
              for (const entry of items) {
                if (entry.kind === "Anime") counts.anime++;
                else if (entry.kind === "Series") counts.series++;
                else counts.movies++;
              }
              const unseen = localizedCatalog.filter((item) => !isSaved(item));
              const pool = unseen.length ? unseen : localizedCatalog;
              return [...pool].sort(
                (a, b) =>
                  (counts[b.category] || 0) - (counts[a.category] || 0) ||
                  (b.rating || 0) - (a.rating || 0),
              );
            })(),
          },
        };
        const activeExplore = category ? exploreViews[category] : null;
        const activeSections = activeExplore
          ? [activeExplore]
          : sections
              .filter(
                (s) =>
                  (!category || s.id === category) &&
                  visibleCatalog.some((item) => item.category === s.id),
              )
              .map((s) => ({
                ...s,
                list: visibleCatalog.filter((item) => item.category === s.id),
              }));
        return activeSections.map((section) => (
          <section
            className="r-section"
            id={`new-${section.id}`}
            key={section.id}
          >
            <div className="r-section-head">
              <div>
                <div className="r-bar-heading">
                  <span className="r-accent-bar" aria-hidden="true" />
                  <h2>{section.title}</h2>
                </div>
                <p className="r-section-subtitle">{section.subtitle}</p>
              </div>
              {!category && (
                <button
                  type="button"
                  className="v-link"
                  onClick={() => setCategory(section.id)}
                >
                  {w("View category", "კატეგორიის ნახვა")}
                  <Icon name="arrow" size={14} />
                </button>
              )}
            </div>
            <ReleaseRow
              key={`${mood}-${section.id}`}
              title={section.title}
              lang={lang}
              scroll={!category}
            >
              {section.list.map((item) => {
                const score = item.rating || item.tmdbRating;
                const cardYear =
                  item.year ||
                  String(item.date || "").match(/\b\d{4}\b/)?.[0] ||
                  item.date ||
                  "2026";
                const kindIcon =
                  item.category === "anime"
                    ? "spark"
                    : item.category === "series"
                      ? "tv"
                      : "clapper";
                const kindLabel =
                  item.category === "anime"
                    ? w("Anime", "ანიმე")
                    : item.category === "series"
                      ? w("Series", "სერიალი")
                      : w("Movie", "ფილმი");
                return (
                  <article className="r-card" key={item.id}>
                    <div className="r-card-image">
                      <img
                        src={upgradeTmdbImage(item.poster, "original")}
                        alt={item.title}
                        loading="lazy"
                      />
                      <div className="r-card-scrim" aria-hidden="true" />
                      <button
                        type="button"
                        className="r-card-open"
                        aria-label={`${item.title} — ${w("Details", "დეტალები")}`}
                        onClick={() => setDetail(item)}
                      />
                      <span className="r-card-badge">
                        <Icon name={kindIcon} size={13} />
                        <span>{item.label}</span>
                      </span>
                      {score && (
                        <span className="r-card-rating">
                          <Icon name="starFill" size={12} />
                          <span>{Number(score).toFixed(1)}</span>
                        </span>
                      )}
                      <div className="r-card-body">
                        <div className="r-card-main">
                          <div className="r-card-copy">
                            <h3>{item.title}</h3>
                            <p>{item.genre}</p>
                          </div>
                          <button
                            type="button"
                            className={`r-card-save ${isSaved(item) ? "saved" : ""}`}
                            disabled={isSaved(item)}
                            aria-label={`${item.title} — ${
                              isSaved(item)
                                ? w("In your collection", "უკვე კოლექციაშია")
                                : w("Save to watchlist", "სიაში შენახვა")
                            }`}
                            onClick={() => save(item)}
                          >
                            <Icon
                              name={isSaved(item) ? "check" : "plus"}
                              size={18}
                            />
                          </button>
                        </div>
                        <div className="r-card-meta-bar">
                          <span className="r-card-meta-item">
                            <Icon name="calendar" size={12} />
                            <span>{cardYear}</span>
                          </span>
                          <span
                            className="r-card-meta-sep"
                            aria-hidden="true"
                          />
                          <span className="r-card-meta-item">
                            <Icon name={kindIcon} size={12} />
                            <span>{kindLabel}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </ReleaseRow>
          </section>
        ));
      })()}

      {mood !== "all" && (
        <div className="mood-pagination" aria-live="polite">
          {moodError && <p role="alert">{moodError}</p>}
          {!moodBusy &&
            !moodError &&
            moodPage > 0 &&
            !visibleCatalog.length && (
              <p>
                {w(
                  "No matching titles found.",
                  "შესაბამისი სათაურები ვერ მოიძებნა.",
                )}
              </p>
            )}
          {(moodBusy ||
            moodError ||
            moodPage < Math.max(moodPages.movie, moodPages.tv)) && (
            <button
              type="button"
              disabled={moodBusy}
              onClick={() =>
                loadMood(moodPage + 1, moodRequest.current.epoch, moodPages)
              }
            >
              {moodBusy
                ? w("Loading…", "იტვირთება…")
                : w("Load more", "მეტის ჩატვირთვა")}
            </button>
          )}
        </div>
      )}

      {!category && (
        <section
          className="j-continue"
          aria-label={w("Continue watching", "გააგრძელე ყურება")}
        >
          <div className="r-section-head">
            <div>
              <div className="r-bar-heading">
                <span className="r-accent-bar" aria-hidden="true" />
                <h2>{w("Continue watching", "გააგრძელე ყურება")}</h2>
              </div>
              <p className="r-section-subtitle">
                {w("Your cinema journal", "შენი კინოჟურნალი")}
              </p>
            </div>
            <button type="button" className="v-link" onClick={onCollection}>
              {w("My collection", "ჩემი კოლექცია")}
              <Icon name="arrow" size={14} />
            </button>
          </div>
          {watching.length ? (
            <div className="j-continue-grid">
              {watching.map((item) => {
                const episode = item.episode ?? 1,
                  total = Number(item.totalEpisodes) || 0;
                return (
                  <article className="j-continue-card" key={item.id}>
                    <div className="j-continue-art">
                      {item.poster ? (
                        <img
                          src={upgradeTmdbImage(item.poster, "original")}
                          alt=""
                        />
                      ) : (
                        <Icon name="tv" />
                      )}
                    </div>
                    <div className="j-continue-info">
                      <h3>{item.title}</h3>
                      <p>
                        {w("Season", "სეზონი")} {item.season || 1} ·{" "}
                        {w("Episode", "სერია")} {episode}
                        {total ? ` / ${total}` : ""}
                      </p>
                      <div className="j-track" aria-hidden="true">
                        <span
                          style={{
                            width: total
                              ? `${Math.min(100, (episode / total) * 100)}%`
                              : `${Math.min(92, Math.max(24, (episode % 12 || 12) * 8))}%`,
                          }}
                        />
                      </div>
                      <span className="j-progress-label">
                        {w("Your current progress", "შენი მიმდინარე პროგრესი")}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="j-next"
                      disabled={total > 0 && episode >= total}
                      aria-label={`${item.title} — ${w("Mark next episode", "შემდეგი სერიის მონიშვნა")}`}
                      onClick={() =>
                        onUpdate(item.id, {
                          season: item.season || 1,
                          episode: episode + 1,
                        })
                      }
                    >
                      <Icon name="check" size={18} />
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="j-empty">
              {w(
                "Mark a series or anime as Watching in your collection to see your progress here.",
                "კოლექციაში სერიალს ან ანიმეს მიუთითე „ვუყურებ“ და პროგრესი აქ გამოჩნდება.",
              )}
            </p>
          )}
        </section>
      )}

      <div className="r-source-note">
        <Icon name="clock" size={14} />
        <span>
          {w(
            "Selected releases and favorites. Availability varies by region.",
            "შერჩეული რელიზები და რჩეული ისტორიები. ხელმისაწვდომობა რეგიონზეა დამოკიდებული.",
          )}
        </span>
      </div>

      {detail && (
        <TitleDetails
          item={localizeRelease(detail, lang)}
          personalItem={
            items.find((entry) => entry.id === detail.id) ||
            items.find(
              (entry) =>
                detail.tmdbId &&
                entry.tmdbId === detail.tmdbId &&
                entry.media === detail.media,
            ) ||
            items.find(
              (entry) =>
                entry.title.toLowerCase() === detail.title.toLowerCase(),
            )
          }
          onPersonalChange={onPersonalChange}
          onRemove={onRemove}
          lang={lang}
          onClose={() => setDetail(null)}
          actions={
            <>
              <button
                type="button"
                className="td-btn-primary"
                onClick={() => {
                  const selected = detail;
                  setDetail(null);
                  onTrailer({
                    ...selected,
                    kind:
                      selected.category === "movies"
                        ? "Film"
                        : selected.category === "series"
                          ? "Series"
                          : "Anime",
                    year:
                      selected.year ||
                      String(selected.date || "").match(/\b\d{4}\b/)?.[0],
                  });
                }}
              >
                <Icon name="playFill" size={14} />
                <span>{w("Watch trailer", "თრეილერის ნახვა")}</span>
              </button>
              <button
                type="button"
                className={`td-btn-ghost${isSaved(detail) ? " saved" : ""}`}
                disabled={isSaved(detail)}
                onClick={() => save(detail)}
              >
                <Icon name={isSaved(detail) ? "check" : "plus"} size={15} />
                <span>
                  {isSaved(detail)
                    ? w("In your collection", "შენახულია სანახავ სიაში")
                    : w("Add to watchlist", "სანახავ სიაში დამატება")}
                </span>
              </button>
            </>
          }
        />
      )}
    </div>
  );
}
