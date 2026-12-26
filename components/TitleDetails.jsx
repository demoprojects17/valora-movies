"use client";
import { useEffect, useRef, useState } from "react";
import { fetchTitleDetails, upgradeTmdbImage } from "../lib/media";
import Icon from "./Icon";
import NeonSelect from "./NeonSelect";
import TitleComments from "./TitleComments";

export default function TitleDetails({
  item,
  lang,
  onClose,
  actions,
  personalItem,
  onPersonalChange,
  onRemove,
  user = null,
  isPremium = false,
  onSignIn,
  onScrollChange,
}) {
  const pageRef = useRef(null);
  const [data, setData] = useState(null);
  const [state, setState] = useState("loading");
  const [retry, setRetry] = useState(0);
  const [hoverScore, setHoverScore] = useState(null);
  const lastPointerType = useRef("mouse");
  const w = (en, ka) => (lang === "ka" ? ka : en);
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);
  useEffect(() => {
    if (pageRef.current) pageRef.current.scrollTop = 0;
    onScrollChange?.(false);
    return () => onScrollChange?.(false);
  }, [item, onScrollChange]);
  useEffect(() => {
    let active = true;
    setData(null);
    setState("loading");
    fetchTitleDetails(item)
      .then((result) => {
        if (active) {
          setData(result);
          setState("ready");
        }
      })
      .catch(() => {
        if (active) setState("error");
      });
    return () => {
      active = false;
    };
  }, [item, retry]);
  const info = data || item;
  const coverSource =
    item.backdrop || data?.backdrop || data?.poster || item.poster;
  const coverImage = upgradeTmdbImage(coverSource, "original");
  const rating = info.tmdbRating || item.rating || null;
  const isAnime = item.category === "anime" || item.kind === "Anime";
  const isSeries = item.category === "series" || item.kind === "Series";
  const categoryLabel = isAnime
    ? w("Anime", "ანიმე")
    : isSeries
      ? w("Series", "სერიალი")
      : w("Movie", "ფილმი");
  const rateHeading = isAnime
    ? w("Rate this anime", "შეაფასე ანიმე")
    : isSeries
      ? w("Rate this series", "შეაფასე სერიალი")
      : w("Rate this movie", "შეაფასე ფილმი");
  const releaseYear =
    info.year ||
    item.year ||
    String(item.date || "").match(/\b\d{4}\b/)?.[0] ||
    "";
  const genreList = data?.genres?.length
    ? data.genres.slice(0, 3)
    : item.genre
      ? String(item.genre)
          .split("·")
          .map((g) => g.trim())
          .filter(Boolean)
      : [];
  const tmdbHref =
    data?.tmdbId && data?.media
      ? `https://www.themoviedb.org/${data.media}/${data.tmdbId}`
      : item.tmdbId && item.media
        ? `https://www.themoviedb.org/${item.media}/${item.tmdbId}`
        : `https://www.themoviedb.org/search?query=${encodeURIComponent(item.title)}`;
  return (
    <section
      ref={pageRef}
      className="title-details title-details-page"
      aria-label={item.title}
      onScroll={(e) => onScrollChange?.(e.currentTarget.scrollTop > 28)}
    >
      <div className="td-page-hero">
        {coverImage && (
          <img
            className="td-cover-image"
            src={coverImage}
            onError={(event) => {
              const fallback = upgradeTmdbImage(item.poster, "w780");
              if (fallback && event.currentTarget.getAttribute("src") !== fallback)
                event.currentTarget.src = fallback;
            }}
            alt=""
          />
        )}
        <div className="td-cover-shade" />
        <div className="td-page-hero-inner">
          <div className="td-page-topbar">
            <button
              type="button"
              className="td-back"
              onClick={onClose}
            >
              <Icon name="chevronLeft" size={16} />
              <span>{w("Back", "უკან")}</span>
            </button>
            <span className="td-category">
              {categoryLabel}
              {releaseYear ? ` / ${releaseYear}` : ""}
            </span>
          </div>
          <div className="td-heading">
            <div className="td-title">
              <span className="td-kicker">
                <span className="td-kicker-dot" aria-hidden="true" />
                <span>{w("Your next story", "შენი შემდეგი ისტორია")}</span>
              </span>
              <h1>{item.title}</h1>
              <div className="td-genres">
                {genreList.map((g, idx) => (
                  <span key={g}>
                    <Icon
                      name={idx === 0 ? "clapper" : idx === 1 ? "starFill" : "spark"}
                      size={12}
                    />
                    {g}
                  </span>
                ))}
                {releaseYear && (
                  <span>
                    <Icon name="calendar" size={12} />
                    {releaseYear}
                  </span>
                )}
              </div>
            </div>
            <a
              className="td-rating"
              href={tmdbHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${item.title} — ${w("Open on TMDB", "გახსნა TMDB-ზე")}`}
              title={w("Open on TMDB", "გახსნა TMDB-ზე")}
            >
              <div className="td-rating-score">
                <Icon name="starFill" size={20} />
                <strong>{rating ? Number(rating).toFixed(1) : "—"}</strong>
                <small>/ 10</small>
              </div>
              <span className="td-rating-src">
                <span>
                  TMDB
                  {data?.votes ? ` · ${data.votes.toLocaleString()}` : ""}
                </span>
                <Icon name="external" size={12} />
              </span>
            </a>
          </div>
          {actions && <div className="td-actions">{actions}</div>}
        </div>
      </div>
      <div className="td-content">
        <div className="td-columns">
          <section className="td-about">
            <div className="td-card-head">
              <span className="td-card-bar" aria-hidden="true" />
              <h3>{w("About the story", "ისტორიის შესახებ")}</h3>
            </div>
            <p className="td-overview">
              {(lang === "ka" && item.description) ||
                info.overview ||
                item.description ||
                w(
                  "A description is not available yet.",
                  "აღწერა ჯერ არ არის ხელმისაწვდომი.",
                )}
            </p>
            <div className="td-info-list">
              {[
                [w("Release", "გამოშვება"), info.year || item.date || item.year],
                [
                  w("Runtime", "ხანგრძლივობა"),
                  info.runtime ? `${info.runtime} ${w("min", "წთ")}` : null,
                ],
                [w("Seasons", "სეზონები"), info.seasons],
                [w("Episodes", "ეპიზოდები"), info.episodes],
              ]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div className="td-info-row" key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
            </div>
            {(state === "loading" || state === "error") && (
              <div role="status" className="td-status">
                {state === "loading" &&
                  w("Loading details…", "ინფორმაცია იტვირთება…")}
                {state === "error" && (
                  <>
                    <span>
                      {w(
                        "Couldn't load additional details.",
                        "დამატებითი ინფორმაციის ჩატვირთვა ვერ მოხერხდა.",
                      )}
                    </span>
                    <button
                      type="button"
                      className="td-retry"
                      onClick={() => setRetry((n) => n + 1)}
                    >
                      <Icon name="refresh" size={13} />
                      <span>{w("Retry", "ხელახლა ცდა")}</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </section>
          {onPersonalChange && (
            <section className="td-personal">
              <div className="td-card-head">
                <span className="td-card-bar" aria-hidden="true" />
                <h3>{rateHeading}</h3>
              </div>
              {(() => {
                const currentRating = Number(personalItem?.rating) || 0;
                const displayScore = hoverScore ?? currentRating;
                const toggleRatingFor = (starIdx) => {
                  const prevFull = (starIdx - 1) * 2;
                  const half = starIdx * 2 - 0.5;
                  const full = starIdx * 2;
                  const isCurrentHalf =
                    currentRating > prevFull && currentRating < full;
                  return isCurrentHalf ? full : half;
                };
                const scoreFromPointer = (e, starIdx) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const isLeftHalf = e.clientX < rect.left + rect.width / 2;
                  return isLeftHalf ? starIdx * 2 - 0.5 : starIdx * 2;
                };
                return (
                  <>
                    <p className="td-personal-sub">
                      {displayScore
                        ? `${w("Your rating", "შენი შეფასება")}: ${displayScore} / 10`
                        : w("Your rating", "შენი შეფასება")}
                    </p>
                    <div
                      className={`td-stars${hoverScore !== null ? " hovering" : ""}`}
                      role="group"
                      aria-label={w("Your rating", "შენი შეფასება")}
                      onMouseLeave={() => setHoverScore(null)}
                      onPointerLeave={() => setHoverScore(null)}
                    >
                      {[1, 2, 3, 4, 5].map((starIdx) => {
                        const prevFull = (starIdx - 1) * 2;
                        const half = starIdx * 2 - 0.5;
                        const full = starIdx * 2;
                        const fillState =
                          displayScore >= full
                            ? "full"
                            : displayScore > prevFull
                              ? "half"
                              : "empty";
                        const toggleScore = toggleRatingFor(starIdx);
                        return (
                          <button
                            type="button"
                            key={starIdx}
                            data-fill={fillState}
                            aria-label={`${half} / ${full} / 10`}
                            title={`${half} / 10 · ${full} / 10`}
                            aria-pressed={
                              currentRating > prevFull && currentRating <= full
                            }
                            onPointerDown={(e) => {
                              lastPointerType.current =
                                e.pointerType || "mouse";
                            }}
                            onPointerMove={(e) => {
                              if (e.pointerType === "touch") return;
                              lastPointerType.current =
                                e.pointerType || "mouse";
                              setHoverScore(scoreFromPointer(e, starIdx));
                            }}
                            onMouseMove={(e) => {
                              if (lastPointerType.current === "touch") return;
                              setHoverScore(scoreFromPointer(e, starIdx));
                            }}
                            onFocus={() => {
                              if (lastPointerType.current === "touch") return;
                              setHoverScore(toggleScore);
                            }}
                            onBlur={() => setHoverScore(null)}
                            onClick={(e) => {
                              const isTouch =
                                lastPointerType.current === "touch" ||
                                (typeof window !== "undefined" &&
                                  window.matchMedia?.(
                                    "(hover: none) and (pointer: coarse)",
                                  )?.matches &&
                                  e.clientX === 0 &&
                                  e.clientY === 0);
                              const hasPointerCoords =
                                e.clientX !== 0 || e.clientY !== 0;
                              const chosenScore =
                                isTouch || !hasPointerCoords
                                  ? toggleScore
                                  : scoreFromPointer(e, starIdx);
                              setHoverScore(null);
                              onPersonalChange(
                                {
                                  ...data,
                                  ...item,
                                  ...(personalItem?.id != null
                                    ? { id: personalItem.id }
                                    : {}),
                                },
                                { rating: chosenScore },
                              );
                            }}
                            className={fillState !== "empty" ? "selected" : ""}
                          >
                            <span className="td-star-wrap" aria-hidden="true">
                              <span className="td-star-base">
                                <Icon name="starFill" size={26} />
                              </span>
                              <span className="td-star-fill">
                                <span className="td-star-clip">
                                  <Icon name="starFill" size={26} />
                                </span>
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
              <NeonSelect
                variant="status"
                className="td-status-select"
                ariaLabel={w("Watch status", "ყურების სტატუსი")}
                value={personalItem?.status || "want"}
                options={[
                  {
                    value: "want",
                    label: w("Want to watch", "მინდა ვუყურო"),
                    icon: "playOutline",
                  },
                  {
                    value: "watching",
                    label: w("Watching", "ვუყურებ"),
                    icon: "check",
                  },
                  {
                    value: "seen",
                    label: w("Watched", "ნანახი"),
                    icon: "flag",
                  },
                  {
                    value: "dropped",
                    label: w("Dropped", "მიტოვებული"),
                    icon: "ban",
                  },
                ]}
                onChange={(next) =>
                  onPersonalChange(
                    {
                      ...data,
                      ...item,
                      ...(personalItem?.id != null
                        ? { id: personalItem.id }
                        : {}),
                    },
                    { status: next },
                  )
                }
              />
              <span className="td-note">
                <Icon name="check" size={14} />
                <span>
                  {w(
                    "Your rating and watch status are saved to your collection.",
                    "შეფასება და სტატუსი შენს კოლექციაში ინახება.",
                  )}
                </span>
              </span>
              {personalItem && onRemove && (
                <button
                  type="button"
                  className="td-remove"
                  onClick={() => {
                    onRemove(personalItem.id);
                    onClose();
                  }}
                >
                  {w("Remove from collection", "კოლექციიდან წაშლა")}
                </button>
              )}
            </section>
          )}
        </div>
        <TitleComments
          item={{ ...item, ...(data || {}) }}
          user={user}
          isPremium={isPremium}
          personalRating={personalItem?.rating ?? null}
          onSignIn={onSignIn}
        />
        <div className="td-foot">
          <Icon name="moon" size={15} />
          <span>
            {w(
              "Save it for your next movie night.",
              "შეინახე შენი შემდეგი კინოსაღამოსთვის.",
            )}
          </span>
        </div>
      </div>
    </section>
  );
}
