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
  const [slide, setSlide] = useState(7),
    [startIndex, setStartIndex] = useState(0),
    [startReady, setStartReady] = useState(false),
    [stripPaused, setStripPaused] = useState(false),
    [detail, setDetail] = useState(null);
  const pickedStart = useRef(false);
  const stripCentered = useRef(false);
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

  const stripTrack = useRef(null),
    genreTrack = useRef(null);
  const stripDrag = useDragScroll(stripTrack);
  const genreDrag = useDragScroll(genreTrack);
  const heroItems = useMemo(() => features.slice(0, 14), [features]);

  useEffect(() => {
    if (!pickedStart.current) {
      pickedStart.current = true;
      setStartIndex(pickInitialFeatureIndex(featuredReleases));
    }
    setStartReady(true);
  }, []);

  useEffect(() => {
    if (!startReady || !heroItems.length) return;
    setSlide(Math.floor(heroItems.length / 2));
  }, [startIndex, startReady, heroItems.length]);

  // Preload 4K (original) hero backdrops starting from the centered slide outward
  useEffect(() => {
    if (!startReady || !heroItems.length || category) return;
    const mid = Math.floor(heroItems.length / 2);
    const ordered = [...heroItems].sort(
      (a, b) =>
        Math.abs(heroItems.indexOf(a) - mid) -
        Math.abs(heroItems.indexOf(b) - mid),
    );
    const urls = ordered.map((item) =>
      upgradeTmdbImage(item.backdrop || item.poster, "original"),
    );
    const loaders = urls.map((src) => {
      if (!src) return null;
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
      return img;
    });
    return () => {
      loaders.forEach((img) => {
        if (img) img.src = "";
      });
    };
  }, [heroItems, startReady, category]);

  useEffect(() => {
    if (category) {
      stripCentered.current = false;
      return;
    }
    if (!startReady) return;
    const track = stripTrack.current;
    if (!track) return;
    const card = track.querySelector(`[data-slide-idx="${slide}"]`);
    if (!card) return;
    const isInitial = !stripCentered.current;
    stripCentered.current = true;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const centerNow = () => {
      const targetLeft = Math.max(
        0,
        card.offsetLeft - track.clientWidth / 2 + card.offsetWidth / 2,
      );
      track.scrollTo({
        left: targetLeft,
        behavior: isInitial || reducedMotion ? "auto" : "smooth",
      });
    };
    centerNow();
    if (isInitial) {
      const raf = window.requestAnimationFrame(centerNow);
      return () => window.cancelAnimationFrame(raf);
    }
  }, [slide, startReady, startIndex, category]);

  useEffect(() => {
    if (
      !startReady ||
      category ||
      detail ||
      stripPaused ||
      heroItems.length < 2
    )
      return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setSlide((current) => wrapSlideIndex(current + 1, heroItems.length));
    }, 6500);
    return () => window.clearInterval(timer);
  }, [startReady, category, detail, stripPaused, heroItems.length, slide]);

  function goToSlide(index) {
    if (!heroItems.length) return;
    setSlide(wrapSlideIndex(index, heroItems.length));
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

  const activeHero = heroItems[slide] || heroItems[0];
  const heroYear =
    activeHero?.year ||
    String(activeHero?.date || "").match(/\b\d{4}\b/)?.[0] ||
    "2026";
  const heroKindLabel =
    activeHero?.category === "anime"
      ? w("Anime", "ანიმე")
      : activeHero?.category === "series"
        ? w("TV Series", "სერიალი")
        : w("Movie", "ფილმი");

  return (
    <div className="r-home cinema-home">
      {!category && activeHero && (
        <section
          className="cinema-hero"
          data-ready={startReady}
          aria-label={w("Featured releases", "გამორჩეული ახალი რელიზები")}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              goToSlide(slide - 1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              goToSlide(slide + 1);
            }
          }}
        >
          <div className="cinema-backdrop-wrap" aria-hidden="true">
            <img
              className="cinema-backdrop-img"
              src={upgradeTmdbImage(
                activeHero.backdrop || activeHero.poster,
                "original",
              )}
              fetchPriority="high"
              decoding="async"
              alt=""
              onError={(e) => {
                if (
                  activeHero.poster &&
                  e.currentTarget.src !== activeHero.poster
                ) {
                  e.currentTarget.src = activeHero.poster;
                }
              }}
              style={{ objectPosition: activeHero.position || "62% 20%" }}
            />
            <div className="cinema-backdrop-vignette" />
          </div>

          <div className="cinema-hero-inner">
            <div className="cinema-hero-copy">
              <h1>{activeHero.title}</h1>

              <div className="cinema-meta-row">
                <span className="cinema-imdb-pill">IMDb</span>
                <strong className="cinema-imdb-score">
                  {activeHero.rating || "8.2"}
                </strong>
                <span className="cinema-meta-dot" aria-hidden="true">
                  •
                </span>
                <span>{heroYear}</span>
                <span className="cinema-meta-sep" aria-hidden="true">
                  |
                </span>
                <span>{heroKindLabel}</span>
                {activeHero.genre && (
                  <>
                    <span className="cinema-meta-sep" aria-hidden="true">
                      |
                    </span>
                    <span>{activeHero.genre}</span>
                  </>
                )}
              </div>

              <p className="cinema-synopsis">
                {activeHero.description}{" "}
                <button
                  type="button"
                  className="cinema-see-more"
                  onClick={() => setDetail(activeHero)}
                >
                  {w("See more", "ვრცლად")}
                </button>
              </p>

              <div className="cinema-hero-actions">
                <button
                  type="button"
                  className="cinema-btn-outline"
                  onClick={() => onTrailer(activeHero)}
                >
                  {w("Watch trailer", "თრეილერი")}
                </button>
                <button
                  type="button"
                  className="cinema-btn-gold"
                  onClick={() => setDetail(activeHero)}
                >
                  <Icon name="playFill" size={14} />
                  <span>{w("Watch now", "ნახვა")}</span>
                </button>
                <button
                  type="button"
                  className={`cinema-btn-save${isSaved(activeHero) ? " is-saved" : ""}`}
                  aria-label={
                    isSaved(activeHero)
                      ? w("In Watchlist", "შენახულია")
                      : w("Add to Watchlist", "სანახავ სიაში დამატება")
                  }
                  title={
                    isSaved(activeHero)
                      ? w("In Watchlist", "შენახულია")
                      : w("Add to Watchlist", "სანახავ სიაში დამატება")
                  }
                  disabled={isSaved(activeHero)}
                  onClick={() => save(activeHero)}
                >
                  <Icon
                    name={isSaved(activeHero) ? "check" : "plus"}
                    size={18}
                  />
                </button>
              </div>

              <div
                className="cinema-arrows"
                aria-label={w("Featured navigation", "ბანერის გადაფურცვლა")}
              >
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
            </div>
          </div>

          <div
            className="cinema-strip-wrap"
            onMouseEnter={() => setStripPaused(true)}
            onMouseLeave={() => setStripPaused(false)}
          >
            <div
              {...stripDrag}
              ref={stripTrack}
              className="cinema-strip"
              role="listbox"
              aria-label={w("Featured posters", "გამორჩეული პოსტერები")}
            >
              {heroItems.map((item, idx) => {
                const isActive = idx === slide;
                return (
                  <button
                    key={`${startIndex}-${item.id}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    data-slide-idx={idx}
                    data-active={isActive}
                    className={`cinema-poster-card${isActive ? " is-active" : ""}`}
                    onClick={() => setSlide(idx)}
                  >
                    <img
                      src={upgradeTmdbImage(
                        item.poster || item.backdrop,
                        "w780",
                      )}
                      alt={item.title}
                      loading={Math.abs(idx - slide) <= 5 ? "eager" : "lazy"}
                      draggable={false}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
      <div className="cinema-below">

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
    </div>
  );
}
