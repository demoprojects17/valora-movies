"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import TitleDetails from "./TitleDetails";
import CabinetProfile from "./CabinetProfile";
import ReleaseHome from "./ReleaseHome";
import SiteFooter from "./SiteFooter";
import ProfileAvatar from "./ProfileAvatar";
import NeonSelect from "./NeonSelect";
import PremiumModal from "./PremiumModal";
import { MonthlyWrappedView } from "./MonthlyWrapped";
import AdSlot from "./AdSlot";
import { useRouter } from "next/navigation";
import { useVelora } from "../lib/useVelora.js";
import { isPremiumUser } from "../lib/premium.js";
import {
  getAvatarFrameMeta,
  readStoredAvatarFrame,
} from "../lib/avatarFrames.js";
import {
  searchTitlesPage,
  fetchTrailer,
  upgradeTmdbImage,
} from "../lib/media.js";
import { translate, translateAuthMessage } from "../lib/i18n.js";

const keyOf = (i) => `${i.title}|${i.year || ""}`.toLowerCase();
const closeStyle = {
  position: "static",
  opacity: 1,
  padding: "2px 8px",
  fontSize: 15,
};
const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 12,
};
function Dialog({ id, open, onClose, children, style, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      id={id}
      ref={ref}
      className={className}
      style={style}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onClose={() => {
        if (open) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
const statusIcons = {
  want: "playOutline",
  watching: "check",
  seen: "flag",
  dropped: "ban",
};
const kindIcons = {
  Film: "film",
  Anime: "spark",
  Series: "tv",
};
const toStatusOptions = (statuses) =>
  statuses.map((s) => ({
    value: s.id,
    label: s.label,
    icon: statusIcons[s.id] || "check",
  }));
const toKindOptions = (kinds) =>
  kinds.map((k) => ({
    value: k.id,
    label: k.label,
    icon: kindIcons[k.id] || "film",
  }));
function Rating({ first, value, onChange, id, className = "", plain }) {
  const scores = Array.from({ length: 19 }, (_, idx) => {
    const n = 10 - idx * 0.5;
    return { value: String(n), label: String(n), icon: "starFill" };
  });
  const options = value
    ? [...scores, { value: "", label: first, clear: true }]
    : scores;
  return (
    <NeonSelect
      id={id}
      variant="rating"
      className={className}
      ariaLabel="Rating"
      leadingIcon="starFill"
      placeholder={first}
      value={value ? String(value) : ""}
      options={options}
      onChange={(next) => onChange({ target: { value: next } })}
    />
  );
}
function Card({
  item: i,
  kinds,
  statuses,
  t,
  words,
  onTrailer,
  onDetails,
  onEpisode,
  update,
  remove,
  notify,
}) {
  const [failed, setFailed] = useState("");
  let h = 0;
  for (const c of i.title) h = (h * 31 + c.charCodeAt(0)) % 360;
  const season = i.season || 1,
    episode = i.episode ?? 1,
    status = statuses.find((s) => s.id === i.status) || statuses[0];
  const isEpisodic = i.kind === "Series" || i.kind === "Anime";
  const kindLabel = kinds.find((k) => k.id === i.kind)?.label || i.kind;
  const kindIcon =
    i.kind === "Series" ? "tv" : i.kind === "Anime" ? "clapper" : "film";
  const posterSrc = upgradeTmdbImage(i.poster, "w500");
  const hasPoster = Boolean(posterSrc && failed !== posterSrc);
  const badgeScore = i.tmdbRating
    ? Number(i.tmdbRating).toFixed(1)
    : i.rating
      ? Number(i.rating).toFixed(1)
      : null;
  const progressPct =
    i.status === "seen"
      ? 100
      : i.status === "dropped"
        ? 18
        : i.status === "watching"
          ? isEpisodic
            ? Math.min(92, Math.max(24, (episode % 12 || 12) * 8))
            : 48
          : 26;
  const step = (delta) => {
    const ep = Math.max(0, episode + delta);
    update(i.id, {
      season,
      episode: ep,
      ...(delta > 0 && i.status === "want" ? { status: "watching" } : {}),
    });
    notify(
      `${delta > 0 ? "🍿" : "⏪"} ${i.title} — ${t("seasonAbbr")} ${season}, ${t("episodeAbbr")} ${ep}`,
    );
  };
  return (
    <article
      className={`card cab-card${hasPoster ? " has-poster" : ""}`}
      data-status={status.id}
      style={{
        "--cab-fallback": `linear-gradient(165deg,hsl(${h} 48% 28%),hsl(${(h + 45) % 360} 52% 10%))`,
      }}
    >
      <div
        className="cab-surface"
        role="button"
        tabIndex={0}
        onClick={() => onDetails(i)}
        onKeyDown={(e) => {
          if (
            e.target === e.currentTarget &&
            (e.key === "Enter" || e.key === " ")
          ) {
            e.preventDefault();
            onDetails(i);
          }
        }}
      >
        {hasPoster ? (
          <img
            className="cab-poster"
            src={posterSrc}
            alt={i.title}
            loading="lazy"
            onError={() => setFailed(posterSrc)}
          />
        ) : (
          <div className="cab-poster-fallback" aria-hidden="true">
            <span>{i.title}</span>
          </div>
        )}
        <div className="cab-scrim" aria-hidden="true" />

        <div className="cab-top">
          <span className="cab-kind">
            <Icon name={kindIcon} size={13} />
            <span>{kindLabel}</span>
          </span>
          <div className="cab-top-right">
            {badgeScore && (
              <span className="cab-score" title={words("Rating", "შეფასება")}>
                <Icon name="starFill" size={12} />
                <span>{badgeScore}</span>
              </span>
            )}
            <button
              type="button"
              className="cab-remove"
              title={words("Remove", "წაშლა")}
              aria-label={`${words("Remove", "წაშლა")} ${i.title}`}
              onClick={(e) => {
                e.stopPropagation();
                remove(i.id);
              }}
            >
              <Icon name="close" size={13} />
            </button>
          </div>
        </div>

        <button
          type="button"
          className="cab-trailer"
          title={t("trailer")}
          aria-label={t("trailer")}
          onClick={(e) => {
            e.stopPropagation();
            onTrailer(i);
          }}
        >
          <Icon name="playFill" size={17} />
        </button>

        <div className="cab-body" onClick={(e) => e.stopPropagation()}>
          <div className="cab-head">
            <div className="cab-title-wrap" onClick={() => onDetails(i)}>
              <h3 className="cab-title" title={i.title}>
                {i.title}
              </h3>
              <div className="cab-year">{i.year || t("notRated")}</div>
            </div>
            {isEpisodic ? (
              <button
                type="button"
                className="cab-plus"
                title={words("Next episode (+1)", "შემდეგი სერია (+1)")}
                aria-label={words("Next episode (+1)", "შემდეგი სერია (+1)")}
                onClick={() => step(1)}
              >
                <Icon name="plus" size={18} />
              </button>
            ) : (
              <button
                type="button"
                className="cab-plus"
                title={t("trailer")}
                aria-label={t("trailer")}
                onClick={() => onTrailer(i)}
              >
                <Icon name="playFill" size={15} />
              </button>
            )}
          </div>

          <div className="cab-progress" aria-hidden="true">
            <span
              className="cab-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="cab-meta">
            {isEpisodic ? (
              <>
                <button
                  type="button"
                  className="cab-ep-edit"
                  title={words(
                    "Click to edit season/episode",
                    "სეზონის/სერიის შეცვლა",
                  )}
                  onClick={() => onEpisode(i)}
                >
                  <Icon name="calendar" size={13} />
                  <span>
                    {t("seasonAbbr")} {season} · {t("episodeAbbr")} {episode}
                  </span>
                </button>
                <button
                  type="button"
                  className="cab-ep-minus"
                  title={words("Previous episode (-1)", "წინა სერია (-1)")}
                  aria-label={words(
                    "Previous episode (-1)",
                    "წინა სერია (-1)",
                  )}
                  onClick={() => step(-1)}
                >
                  <Icon name="minus" size={11} />
                </button>
                <span className="cab-meta-sep" aria-hidden="true" />
                <span className="cab-meta-tag">
                  <Icon name="tag" size={12} />
                  <span>{kindLabel}</span>
                </span>
              </>
            ) : (
              <>
                <span className="cab-meta-tag">
                  <Icon name="calendar" size={13} />
                  <span>{i.year || "—"}</span>
                </span>
                <span className="cab-meta-sep" aria-hidden="true" />
                <span className="cab-meta-tag">
                  <Icon name="tag" size={12} />
                  <span>{kindLabel}</span>
                </span>
              </>
            )}
          </div>

          <div className="cab-controls">
            <NeonSelect
              variant="status"
              className="cab-select-status"
              ariaLabel="Status"
              leadingIcon="calendar"
              value={status.id}
              options={toStatusOptions(statuses)}
              onChange={(next) => update(i.id, { status: next })}
            />
            <Rating
              plain
              className="cab-select-rating"
              first="1–10"
              value={i.rating || ""}
              onChange={(e) =>
                update(i.id, {
                  rating: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
          </div>
        </div>
      </div>
    </article>
  );
}
function Result({ item, kinds, have, onAdd, words, onDetails }) {
  const [kind, setKind] = useState(item.kind);
  function handleRowClick(e) {
    if (
      e.target instanceof Element &&
      e.target.closest(
        "button:not(.td-open), select, input, a, .neon-trigger, .neon-menu",
      )
    ) {
      return;
    }
    onDetails(item);
  }
  return (
    <div className="res res-clickable" onClick={handleRowClick}>
      {item.poster ? (
        <img
          className="thumb"
          src={upgradeTmdbImage(item.poster, "w780")}
          alt=""
        />
      ) : (
        <div className="thumb" />
      )}
      <div className="res-meta">
        <button
          type="button"
          className="rt td-open"
          onClick={(e) => {
            e.stopPropagation();
            onDetails(item);
          }}
        >
          {item.title}
        </button>
        <div className="m">
          {[item.year, item.tmdbRating ? `TMDB ★ ${item.tmdbRating}` : ""]
            .filter(Boolean)
            .join(" · ")}
        </div>
      </div>
      <div className="res-actions" onClick={(e) => e.stopPropagation()}>
        <NeonSelect
          variant="status"
          className="neon-compact"
          ariaLabel="Type"
          value={kind}
          options={toKindOptions(kinds)}
          onChange={(next) => setKind(next)}
        />
        <button
          type="button"
          className={`res-add${have ? " is-saved" : " primary"}`}
          disabled={have}
          onClick={(e) => {
            e.stopPropagation();
            onAdd({ ...item, kind });
          }}
        >
          {have ? words("In your list", "უკვე სიაშია") : words("Add", "დამატება")}
        </button>
      </div>
    </div>
  );
}

function FlagIcon({ code }) {
  if (code === "ka") {
    return (
      <svg
        width="20"
        height="14"
        viewBox="0 0 30 20"
        fill="none"
        aria-hidden="true"
        className="lang-flag-svg"
      >
        <rect width="30" height="20" rx="2.5" fill="#FFFFFF" />
        <rect x="13" y="0" width="4" height="20" fill="#DA1F26" />
        <rect x="0" y="8" width="30" height="4" fill="#DA1F26" />
        <path
          d="M5.7 2.2h1.6v1.2h1.2V5H7.3v1.2H5.7V5H4.5V3.4h1.2V2.2zm17 0h1.6v1.2h1.2V5h-1.2v1.2h-1.6V5h-1.2V3.4h1.2V2.2zm-17 11.6h1.6V15h1.2v1.6H7.3v1.2H5.7v-1.2H4.5V15h1.2v-1.2zm17 0h1.6V15h1.2v1.6h-1.2v1.2h-1.6v-1.2h-1.2V15h1.2v-1.2z"
          fill="#DA1F26"
        />
      </svg>
    );
  }
  return (
    <svg
      width="20"
      height="14"
      viewBox="0 0 30 20"
      fill="none"
      aria-hidden="true"
      className="lang-flag-svg"
    >
      <clipPath id="rateio-uk-flag">
        <rect width="30" height="20" rx="2.5" />
      </clipPath>
      <g clipPath="url(#rateio-uk-flag)">
        <rect width="30" height="20" fill="#012169" />
        <path
          d="M0 0L30 20M30 0L0 20"
          stroke="#FFFFFF"
          strokeWidth="4"
        />
        <path
          d="M0 0L30 20M30 0L0 20"
          stroke="#C8102E"
          strokeWidth="1.8"
        />
        <rect x="12" y="0" width="6" height="20" fill="#FFFFFF" />
        <rect x="0" y="7" width="30" height="6" fill="#FFFFFF" />
        <rect x="13.2" y="0" width="3.6" height="20" fill="#C8102E" />
        <rect x="0" y="8.2" width="30" height="3.6" fill="#C8102E" />
      </g>
    </svg>
  );
}

export default function VeloraApp({ initialPage = "discover" }) {
  const router = useRouter();
  const discover = initialPage === "discover";
  const settings = initialPage === "settings";
  const isPrivacy = initialPage === "privacy";
  const isTerms = initialPage === "terms";
  const isWrapped = initialPage === "wrapped";
  const isLegal = isPrivacy || isTerms;
  const isCabinet = initialPage === "library";
  const [detailItem, setDetailItem] = useState(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);
  useEffect(() => {
    if (!profileMenuOpen) return;
    const onPointerDown = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setProfileMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [profileMenuOpen]);
  const [theme, setTheme] = useState("night");
  useEffect(() => {
    setTheme(
      document.documentElement.dataset.theme === "bright" ? "bright" : "night",
    );
  }, []);
  function toggleTheme() {
    const next = theme === "night" ? "bright" : "night";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("rateio.theme", next);
      localStorage.removeItem("velora.theme");
    } catch {}
  }
  const themeButton = (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={theme === "night" ? "Bright mode" : "Night mode"}
      title={theme === "night" ? "Bright mode" : "Night mode"}
      aria-pressed={theme === "bright"}
    >
      <Icon name={theme === "night" ? "sun" : "moon"} size={18} />
    </button>
  );
  const [releaseCategory, setReleaseCategory] = useState(null);
  const data = useVelora();
  const {
    items,
    ready,
    user,
    syncState,
    authMode,
    setAuthMode,
    authError,
    authMessage,
    authBusy,
    authenticate,
    authenticateOAuth,
    logout,
    sync,
    addItems,
    updateItem,
    removeItem,
    importBackup,
    importLetterboxd,
    exportBackup,
    findPosters,
    toast,
    setToast,
  } = data;
  const lang = "en";
  const [avatarFrame, setAvatarFrame] = useState("none"),
    [view, setView] = useState("library"),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("all"),
    [sort, setSort] = useState("new"),
    [modal, setModal] = useState(null),
    [showPassword, setShowPassword] = useState(false),
    [showConfirmPassword, setShowConfirmPassword] = useState(false),
    [acceptedTerms, setAcceptedTerms] = useState(false),
    [legalOpen, setLegalOpen] = useState(false),
    [localAuthError, setLocalAuthError] = useState("");
  const [search, setSearch] = useState(""),
    [results, setResults] = useState([]),
    [searchMessage, setSearchMessage] = useState(""),
    [searchKind, setSearchKind] = useState("all"),
    [searchMinRating, setSearchMinRating] = useState(""),
    [searchSort, setSearchSort] = useState("relevance");
  const [searchPage, setSearchPage] = useState(0),
    [searchPages, setSearchPages] = useState(0),
    [searchBusy, setSearchBusy] = useState(false);
  const searchRequest = useRef({ epoch: 0, busy: false });
  const [sStatus, setSStatus] = useState("want"),
    [sRating, setSRating] = useState(""),
    [title, setTitle] = useState(""),
    [kind, setKind] = useState("Film"),
    [year, setYear] = useState(""),
    [status, setStatus] = useState("want"),
    [rating, setRating] = useState("");
  const [bulk, setBulk] = useState(""),
    [bKind, setBKind] = useState("Film"),
    [bStatus, setBStatus] = useState("want"),
    [bulkMessage, setBulkMessage] = useState("");
  const [email, setEmail] = useState(""),
    [nickname, setNickname] = useState(""),
    [password, setPassword] = useState(""),
    [confirmPassword, setConfirmPassword] = useState(""),
    [edit, setEdit] = useState(null),
    [season, setSeason] = useState(1),
    [episode, setEpisode] = useState(1),
    [trailer, setTrailer] = useState(null),
    [searchOpen, setSearchOpen] = useState(false),
    [navScrolled, setNavScrolled] = useState(false),
    [detailScrolled, setDetailScrolled] = useState(false);
  const fileRef = useRef(null),
    lbRef = useRef(null),
    titleRef = useRef(null),
    searchRef = useRef(null),
    topSearchRef = useRef(null),
    trailerSeq = useRef(0);
  const t = (k) => translate(lang, k),
    w = (en, ka) => (lang === "ka" ? ka : en);
  const kinds = [
    { id: "Film", label: t("movies") },
    { id: "Anime", label: t("anime") },
    { id: "Series", label: t("series") },
  ];
  const statuses = [
    { id: "want", label: t("want"), color: "#e0b84a" },
    { id: "watching", label: t("watching"), color: "#5b9be0" },
    { id: "seen", label: t("seen"), color: "#1fd68a" },
    { id: "dropped", label: t("dropped"), color: "#e26d6d" },
  ];
  useEffect(() => {
    if (!discover) return;
    try {
      const cat = new URLSearchParams(window.location.search).get("category");
      if (cat === "movies" || cat === "anime" || cat === "series") {
        setReleaseCategory(cat);
      }
    } catch {}
  }, [discover]);
  useEffect(() => {
    const onScroll = () => {
      setNavScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => topSearchRef.current?.focus(), 20);
    }
  }, [searchOpen]);
  useEffect(() => {
    document.documentElement.lang = "en";
    try {
      localStorage.removeItem("velora.lang");
    } catch {}
  }, []);
  useEffect(() => {
    if (authMode === "update") {
      setPassword("");
      setModal("auth");
    }
  }, [authMode]);
  useEffect(() => {
    if (user && modal === "auth" && authMode === "signup") setModal(null);
  }, [user, modal, authMode]);
  useEffect(() => {
    if (modal !== "auth") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (legalOpen) setLegalOpen(false);
        else close();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modal, legalOpen]);
  async function loadSearchPage(page, epoch, append = false) {
    if (searchRequest.current.busy) return;
    searchRequest.current.busy = true;
    setSearchBusy(true);
    setSearchMessage("");
    try {
      const data = await searchTitlesPage(search.trim(), undefined, page);
      if (searchRequest.current.epoch !== epoch) return;
      setResults((previous) => {
        const combined = append ? [...previous, ...data.items] : data.items;
        return [
          ...new Map(
            combined.map((item) => [`${item.media}:${item.tmdbId}`, item]),
          ).values(),
        ];
      });
      setSearchPage(data.page);
      setSearchPages(data.totalPages);
      if (!append && !data.items.length)
        setSearchMessage(
          lang === "ka"
            ? "ამ გვერდზე სათაურები ვერ მოიძებნა."
            : "No titles found on this page.",
        );
    } catch (error) {
      if (searchRequest.current.epoch === epoch)
        setSearchMessage(
          error.message === "key"
            ? lang === "ka"
              ? "TMDB გასაღები არ მუშაობს."
              : "TMDB key problem."
            : lang === "ka"
              ? "შედეგების ჩატვირთვა ვერ მოხერხდა. სცადე ხელახლა."
              : "Could not load results. Please retry.",
        );
    } finally {
      if (searchRequest.current.epoch === epoch) {
        searchRequest.current.busy = false;
        setSearchBusy(false);
      }
    }
  }
  useEffect(() => {
    const epoch = ++searchRequest.current.epoch;
    searchRequest.current.busy = false;
    setResults([]);
    setSearchMessage("");
    setSearchPage(0);
    setSearchPages(0);
    setSearchBusy(false);
    if ((modal !== "add" && !discover) || search.trim().length < 2) return;
    const timer = setTimeout(() => loadSearchPage(1, epoch), 350);
    return () => {
      clearTimeout(timer);
      searchRequest.current.epoch++;
    };
  }, [search, modal, lang, discover]);
  const moreSearchResults =
    (searchPage < searchPages ||
      searchBusy ||
      (searchMessage && !searchPage)) &&
    search.trim().length >= 2 ? (
      <div className="search-pagination">
        <button
          type="button"
          disabled={searchBusy}
          onClick={() =>
            loadSearchPage(searchPage + 1, searchRequest.current.epoch, true)
          }
        >
          {searchBusy
            ? lang === "ka"
              ? "იტვირთება…"
              : "Loading…"
            : lang === "ka"
              ? "მეტის ჩატვირთვა"
              : "Load more"}
        </button>
      </div>
    ) : null;
  const close = () => {
    setModal(null);
    trailerSeq.current++;
    setTrailer(null);
  };
  useEffect(() => {
    const readHash = () => {
      const hash = window.location.hash.slice(1);
      if (discover) {
        if (["movies", "anime", "series"].includes(hash)) {
          setReleaseCategory(hash);
          setSearch("");
        }
      } else if (
        ["watchlist", "history", "library", "Film", "Anime", "Series"].includes(
          hash,
        )
      ) {
        setView(
          { watchlist: "want", history: "done", library: "library" }[hash] ||
            hash,
        );
        setFilter("all");
        setQuery("");
      }
    };
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [discover]);
  function openCabinet(next = "library") {
    const hash = { want: "watchlist", done: "history", library: "library" }[
      next
    ];
    if (discover || settings) router.push("/cabinet#" + hash);
    else {
      navigate(next);
      window.history.replaceState(window.history.state, "", "/cabinet#" + hash);
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }
  function openDiscover(next = null) {
    if (discover) {
      setReleaseCategory(next);
      setSearch("");
      window.scrollTo({ top: 0, behavior: "auto" });
    } else router.push("/" + (next ? "#" + next : ""));
  }
  const navigate = (next, f = "all") => {
    if (settings) {
      router.push(
        "/cabinet#" + ({ want: "watchlist", done: "history" }[next] || next),
      );
      return;
    }

    setView(next);
    setFilter(f);
    setQuery("");
  };
  const posters = async () => {
    if (!items.some((i) => !i.poster)) {
      setToast(
        w(
          "All your titles already have posters.",
          "ყველა სათაურს უკვე აქვს პოსტერი.",
        ),
      );
      return;
    }
    try {
      await findPosters();
    } catch (e) {
      setToast(e.message);
    }
  };
  const signOut = async () => {
    if (await logout()) close();
  };
  const playTrailer = async (item) => {
    const seq = ++trailerSeq.current;
    setTrailer({ item, loading: true });
    setModal("trailer");
    try {
      const video = await fetchTrailer(item, undefined, (patch) => {
        if (seq === trailerSeq.current) updateItem(item.id, patch);
      });
      if (seq === trailerSeq.current)
        setTrailer({ item, key: video?.key, error: video ? "" : "missing" });
    } catch (e) {
      if (seq === trailerSeq.current)
        setTrailer({ item, error: e.message === "key" ? "key" : "load" });
    }
  };
  const openEpisode = (i) => {
    setEdit(i);
    setSeason(i.season || 1);
    setEpisode(i.episode ?? 1);
    setModal("episode");
  };
  const saveEpisode = () => {
    const s = parseInt(season, 10),
      ep = parseInt(episode, 10);
    if (!edit || !Number.isFinite(s) || s < 1 || !Number.isFinite(ep) || ep < 0)
      return;
    updateItem(edit.id, {
      season: s,
      episode: ep,
      ...(edit.status === "want" ? { status: "watching" } : {}),
    });
    setToast(
      `🍿 ${edit.title} — ${t("seasonAbbr")} ${s}, ${t("episodeAbbr")} ${ep}`,
    );
    close();
  };
  const cards = (list, cls) => (
    <div className={cls}>
      {list.map((i) => (
        <Card
          key={i.id}
          item={i}
          kinds={kinds}
          statuses={statuses}
          t={t}
          words={w}
          onTrailer={playTrailer}
          onDetails={setDetailItem}
          onEpisode={openEpisode}
          update={updateItem}
          remove={removeItem}
          notify={setToast}
        />
      ))}
    </div>
  );
  const q = query.trim().toLowerCase();
  let filtered = items.filter((i) => i.title.toLowerCase().includes(q));
  if (!q) {
    if (kinds.some((k) => k.id === view))
      filtered = filtered.filter((i) => i.kind === view);
    else if (view === "want")
      filtered = filtered.filter((i) => i.status === "want");
    else if (view === "done")
      filtered = filtered.filter((i) => i.status === "seen");
  }
  if (filter !== "all") filtered = filtered.filter((i) => i.status === filter);
  if (sort === "new") filtered.reverse();
  else if (sort === "rating")
    filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  else filtered.sort((a, b) => a.title.localeCompare(b.title));
  const rated = items.filter((i) => i.rating),
    avg = rated.length
      ? (rated.reduce((sum, i) => sum + i.rating, 0) / rated.length).toFixed(1)
      : "–";
  const syncLabel =
    syncState === "synced"
      ? w("☁️ Synced", "☁️ სინქრონიზებულია")
      : syncState === "saving"
        ? w("☁️ Saving…", "☁️ ინახება…")
        : syncState === "err"
          ? w("⚠️ Sync error", "⚠️ სინქრონიზაციის შეცდომა")
          : w("Stored on this device", "შენახულია ამ მოწყობილობაზე");
  const handleFooterNavigate = (target) => {
    setModal(null);
    setDetailItem(null);
    if (target === "close-overlay") return;
    if (target === "home") {
      setReleaseCategory(null);
      setSearch("");
      setSearchOpen(false);
      if (!discover) router.push("/");
      else window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (target === "movies" || target === "anime" || target === "series") {
      if (discover) {
        setSearch("");
        setReleaseCategory(target);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (settings || isLegal || isWrapped) {
        router.push(`/?category=${target}`);
      } else {
        setView(
          target === "movies" ? "Film" : target === "anime" ? "Anime" : "Series",
        );
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    if (target === "cabinet") {
      if (!isCabinet) router.push("/cabinet");
      else window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (target === "premium") {
      if (isPremium) openAiFinder();
      else setModal("premium");
    }
  };
  const authTitle =
    authMode === "signup"
      ? w("Create your account", "შექმენი შენი ანგარიში")
      : authMode === "reset"
        ? w("Reset your password", "პაროლის აღდგენა")
        : authMode === "update"
          ? w("Set a new password", "ახალი პაროლის დაყენება")
          : w("Log in to your account", "შედი შენს ანგარიშში");
  const authSubmit =
    authMode === "reset"
      ? w("Send reset link", "აღდგენის ბმულის გაგზავნა")
      : authMode === "update"
        ? w("Save new password", "ახალი პაროლის შენახვა")
        : authMode === "signup"
          ? w("Create account", "ანგარიშის შექმნა")
          : w("Log in", "შესვლა");
  const navButton = (id, label) => (
    <button
      key={id}
      className={`nav${view === id ? " on" : ""}`}
      onClick={() => navigate(id)}
    >
      <Icon
        name={
          {
            home: "home",
            Film: "film",
            Series: "tv",
            Anime: "spark",
            want: "bookmark",
            done: "clock",
          }[id]
        }
      />
      {label}
    </button>
  );
  function changePersonalDetails(item, patch) {
    const existing =
      (item.id != null && items.find((entry) => entry.id === item.id)) ||
      items.find(
        (entry) =>
          (item.tmdbId &&
            entry.tmdbId === item.tmdbId &&
            entry.media === item.media) ||
          keyOf(entry) === keyOf(item) ||
          (item.category &&
            entry.title.toLowerCase() === item.title.toLowerCase()),
      );
    if (existing) updateItem(existing.id, patch);
    else
      addItems([
        {
          ...item,
          kind:
            item.kind ||
            (item.category === "anime"
              ? "Anime"
              : item.category === "series" || item.media === "tv"
                ? "Series"
                : "Film"),
          status: "want",
          rating: null,
          overview: item.overview || item.description || "",
          ...patch,
        },
      ]);
  }
  const isPremium = isPremiumUser(user);
  useEffect(() => {
    setAvatarFrame(readStoredAvatarFrame(user, isPremium));
    const onFrame = (ev) => {
      if (typeof ev?.detail === "string") setAvatarFrame(ev.detail);
    };
    window.addEventListener("rateio-frame-change", onFrame);
    return () => window.removeEventListener("rateio-frame-change", onFrame);
  }, [user?.id, user?.user_metadata?.avatar_frame, isPremium]);
  const headerFrameMeta = getAvatarFrameMeta(avatarFrame);
  useEffect(() => {
    if (!discover || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("view") === "ai") {
      setReleaseCategory("recommendations");
      params.delete("view");
      const nextUrl = params.toString()
        ? `${window.location.pathname}?${params.toString()}`
        : window.location.pathname;
      window.history.replaceState(null, "", nextUrl);
    }
  }, [discover]);
  function openAiFinder() {
    setSearch("");
    if (discover) {
      setReleaseCategory("recommendations");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/?view=ai");
    }
  }
  const accountPanel = (
    <CabinetProfile
      showSettings={settings}
      onUpdate={updateItem}
      user={user}
      isPremium={isPremium}
      onOpenPremium={() => setModal("premium")}
      onOpenAiFinder={openAiFinder}
      items={items}
      lang={lang}
      syncState={syncState}
      syncLabel={syncLabel}
      sync={sync}
      updateProfile={data.updateProfile}
      updateAvatarFrame={data.updateAvatarFrame}
      uploadAvatar={data.uploadAvatar}
      uploadCover={data.uploadCover}
      onLogout={signOut}
      exportBackup={exportBackup}
      onImport={() => fileRef.current?.click()}
      onLetterboxd={() => lbRef.current?.click()}
      onSignIn={() => {
        setAuthMode("signin");
        setModal("auth");
      }}
      onReset={() => {
        setAuthMode("reset");
        setEmail(user?.email || "");
        setModal("auth");
      }}
    />
  );
  return (
    <>
      <div className="app">
        <aside>
          <a
            className="logo"
            href="/"
            aria-label={w("RateIO — Home", "RateIO — მთავარი გვერდი")}
            style={{ color: "inherit", textDecoration: "none" }}
          >
            <i aria-hidden="true">
              <svg width="25" height="25" viewBox="0 0 28 28" fill="none">
                <path
                  d="M2.5 5.2C2.5 3.98 3.48 3 4.7 3h4.1c.9 0 1.71.55 2.05 1.38L14 12.1l3.15-7.72A2.22 2.22 0 0 1 19.2 3h4.1c1.22 0 2.2.98 2.2 2.2 0 .31-.07.62-.2.9L16.35 23.8a2.62 2.62 0 0 1-4.7 0L2.7 6.1a2.2 2.2 0 0 1-.2-.9Z"
                  fill="url(#rateioLogoGrad)"
                />
                <path
                  d="M14 12.1 17.15 4.38A2.22 2.22 0 0 1 19.2 3h4.1c1.22 0 2.2.98 2.2 2.2 0 .31-.07.62-.2.9L16.35 23.8a2.6 2.6 0 0 1-2.35 1.45V12.1Z"
                  fill="#29a95c"
                  fillOpacity="0.38"
                />
                <defs>
                  <linearGradient
                    id="rateioLogoGrad"
                    x1="3"
                    y1="3"
                    x2="22"
                    y2="25"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#7ef2a8" />
                    <stop offset="1" stopColor="#46d47a" />
                  </linearGradient>
                </defs>
              </svg>
            </i>
            RateIO
          </a>
          <div id="nav" style={{ display: "contents" }}>
            <Link
              className={discover && !releaseCategory ? "nav on" : "nav"}
              aria-current={discover && !releaseCategory ? "page" : undefined}
              href="/"
              onClick={() => {
                setReleaseCategory(null);
                setSearch("");
              }}
            >
              <Icon name="home" />
              {t("home")}
            </Link>
            {discover &&
              kinds.map((k) => (
                <button
                  key={k.id}
                  className={`nav${releaseCategory === { Film: "movies", Anime: "anime", Series: "series" }[k.id] ? " on" : ""}`}
                  onClick={() => {
                    setSearch("");
                    setReleaseCategory(
                      { Film: "movies", Anime: "anime", Series: "series" }[
                        k.id
                      ],
                    );
                  }}
                >
                  <Icon
                    name={
                      k.id === "Film"
                        ? "film"
                        : k.id === "Anime"
                          ? "spark"
                          : "tv"
                    }
                  />
                  {k.label}
                </button>
              ))}
            <Link
              className={!discover && !settings ? "nav on" : "nav"}
              aria-current={!discover && !settings ? "page" : undefined}
              href="/cabinet"
            >
              <Icon name="bookmark" />
              <span>{t("cabinet")}</span>
              <span className="nav-dot" aria-hidden="true" />
            </Link>
            {discover && (
              <>
                <div className="nav-divider" aria-hidden="true" />
                <div className="nav-group-title">
                  {w("Explore", "აღმოაჩინე")}
                </div>
                {[
                  {
                    id: "trending",
                    label: w("Trending", "ტრენდული"),
                    icon: "flame",
                  },
                  {
                    id: "top-rated",
                    label: w("Top Rated", "მაღალი რეიტინგი"),
                    icon: "trophy",
                  },
                  {
                    id: "new-releases",
                    label: w("New Releases", "ახალი რელიზები"),
                    icon: "sparkles",
                  },
                  {
                    id: "recommendations",
                    label: w("Recommendations", "რეკომენდაციები"),
                    icon: "wand",
                  },
                ].map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    className={`nav${releaseCategory === entry.id ? " on" : ""}`}
                    onClick={() => {
                      setSearch("");
                      setReleaseCategory(entry.id);
                    }}
                  >
                    <Icon name={entry.icon} />
                    {entry.label}
                  </button>
                ))}
              </>
            )}
            {!discover && navButton("library", t("library"))}
            {!discover && kinds.map((k) => navButton(k.id, k.label))}
            {!discover && <div className="grp">{t("yourStuff")}</div>}
            {!discover && navButton("want", t("watchlist"))}
            {!discover && navButton("done", t("history"))}
          </div>
          <div className="sp" />
          <div className={`side-promo${isPremium ? " is-premium" : ""}`}>
            <span className="side-promo-crown" aria-hidden="true">
              <Icon name="crownFill" size={26} />
            </span>
            <strong>
              {isPremium
                ? w("RateIO Premium", "RateIO პრემიუმი")
                : w("Go Premium", "გახდი პრემიუმი")}
            </strong>
            <p>
              {isPremium
                ? w(
                    "AI Finder & ad-free experience are active on your account.",
                    "AI მრჩეველი და რეკლამების გარეშე რეჟიმი აქტიურია.",
                  )
                : w(
                    "Unlock AI movie finder and enjoy an ad-free experience.",
                    "გახსენი AI ფილმების მრჩეველი და ისიამოვნე რეკლამების გარეშე.",
                  )}
            </p>
            <button
              type="button"
              className="side-promo-cta"
              onClick={() => {
                if (isPremium) openAiFinder();
                else setModal("premium");
              }}
            >
              <span>
                {isPremium
                  ? w("AI Finder", "AI მრჩეველი")
                  : w("Upgrade", "გააქტიურება")}
              </span>
              <span aria-hidden="true">→</span>
            </button>
            {isPremium && (
              <button
                type="button"
                className="side-promo-plans"
                onClick={() => setModal("premium")}
              >
                {w("View plans", "გეგმების ნახვა")}
              </button>
            )}
          </div>
          <>
            <input
              id="lbFile"
              ref={lbRef}
              type="file"
              multiple
              hidden
              onChange={async (e) => {
                const files = Array.from(e.target.files || []);
                e.target.value = "";
                if (!files.length) return;
                try {
                  const r = await importLetterboxd(files);
                  if (
                    confirm(
                      w(
                        `Letterboxd import done: ${r.added} added, ${r.updated} updated. Find posters now?`,
                        `Letterboxd: დაემატა ${r.added}, განახლდა ${r.updated}. მოვძებნოთ პოსტერები?`,
                      ),
                    )
                  )
                    await posters();
                } catch (err) {
                  setToast(err.message);
                }
              }}
            />
            <input
              id="file"
              ref={fileRef}
              type="file"
              accept=".json"
              hidden
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                try {
                  const count = await importBackup(file);
                  setToast(
                    w(
                      `${count} new titles added.`,
                      `დაემატა ${count} ახალი სათაური.`,
                    ),
                  );
                } catch {
                  setToast(
                    w(
                      "That file isn't a valid backup.",
                      "ფაილი არ არის სწორი სარეზერვო ასლი.",
                    ),
                  );
                }
              }}
            />
          </>
        </aside>
        <main
          className={
            !settings && discover && !releaseCategory && search.trim().length < 2
              ? "cinema-main is-hero-page"
              : "cinema-main"
          }
        >
          <header
            className={`top cinema-top${
              modal === "auth" || modal === "premium"
                ? " is-auth-open"
                : detailItem
                  ? detailScrolled
                    ? " is-solid"
                    : " is-hero-overlay"
                  : !settings &&
                      discover &&
                      !releaseCategory &&
                      search.trim().length < 2 &&
                      !navScrolled
                    ? " is-hero-overlay"
                    : " is-solid"
            }`}
          >
            <Link
              className="cinema-brand"
              href="/"
              aria-label={w("RateIO — Home", "RateIO — მთავარი გვერდი")}
              onClick={() => {
                setModal(null);
                setDetailItem(null);
                setReleaseCategory(null);
                setSearch("");
                setSearchOpen(false);
              }}
            >
              <span className="cinema-brand-pill">RATE</span>
              <span className="cinema-brand-rest">IO</span>
            </Link>

            <nav
              className="cinema-nav"
              aria-label={w("Primary navigation", "მთავარი ნავიგაცია")}
            >
              <Link
                href="/"
                className={`cinema-nav-link${
                  !detailItem &&
                  modal !== "auth" &&
                  modal !== "premium" &&
                  discover &&
                  !releaseCategory &&
                  search.trim().length < 2
                    ? " active"
                    : ""
                }`}
                onClick={() => {
                  setModal(null);
                  setDetailItem(null);
                  setReleaseCategory(null);
                  setSearch("");
                  setSearchOpen(false);
                }}
              >
                {t("home")}
              </Link>
              <button
                type="button"
                className={`cinema-nav-link${
                  !detailItem &&
                  modal !== "auth" &&
                  modal !== "premium" &&
                  ((discover && releaseCategory === "movies") ||
                    (isCabinet && view === "Film"))
                    ? " active"
                    : ""
                }`}
                onClick={() => {
                  setModal(null);
                  setDetailItem(null);
                  if (discover) {
                    setSearch("");
                    setReleaseCategory("movies");
                  } else if (settings || isLegal || isWrapped) {
                    router.push("/?category=movies");
                  } else {
                    setView("Film");
                  }
                }}
              >
                {t("movies")}
              </button>
              <button
                type="button"
                className={`cinema-nav-link${
                  !detailItem &&
                  modal !== "auth" &&
                  modal !== "premium" &&
                  ((discover && releaseCategory === "anime") ||
                    (isCabinet && view === "Anime"))
                    ? " active"
                    : ""
                }`}
                onClick={() => {
                  setModal(null);
                  setDetailItem(null);
                  if (discover) {
                    setSearch("");
                    setReleaseCategory("anime");
                  } else if (settings || isLegal || isWrapped) {
                    router.push("/?category=anime");
                  } else {
                    setView("Anime");
                  }
                }}
              >
                {t("anime")}
              </button>
              <button
                type="button"
                className={`cinema-nav-link${
                  !detailItem &&
                  modal !== "auth" &&
                  modal !== "premium" &&
                  ((discover && releaseCategory === "series") ||
                    (isCabinet && view === "Series"))
                    ? " active"
                    : ""
                }`}
                onClick={() => {
                  setModal(null);
                  setDetailItem(null);
                  if (discover) {
                    setSearch("");
                    setReleaseCategory("series");
                  } else if (settings || isLegal || isWrapped) {
                    router.push("/?category=series");
                  } else {
                    setView("Series");
                  }
                }}
              >
                {t("series")}
              </button>
              <button
                type="button"
                className={`cinema-nav-link cinema-nav-ai${
                  (!detailItem && modal === "premium") ||
                  (!detailItem &&
                    modal !== "auth" &&
                    modal !== "premium" &&
                    discover &&
                    releaseCategory === "recommendations")
                    ? " active"
                    : ""
                }`}
                onClick={() => {
                  setDetailItem(null);
                  if (isPremium) {
                    setModal(null);
                    openAiFinder();
                  } else setModal("premium");
                }}
              >
                <Icon name="crownFill" size={13} />
                <span>{isPremium ? w("AI Finder", "AI მრჩეველი") : "Premium"}</span>
              </button>
            </nav>

            <div className="cinema-tools">
              <span className="cinema-divider" aria-hidden="true" />
              <div
                className={`top-search cinema-search${
                  searchOpen || (discover ? search : query) ? " is-open" : ""
                }`}
              >
                <button
                  type="button"
                  className="cinema-search-toggle"
                  aria-label={w("Search", "ძებნა")}
                  onClick={() => {
                    if (modal === "auth" || modal === "premium") setModal(null);
                    if (detailItem) setDetailItem(null);
                    if (searchOpen && !(discover ? search : query)) {
                      setSearchOpen(false);
                    } else {
                      setSearchOpen(true);
                      setTimeout(() => topSearchRef.current?.focus(), 20);
                    }
                  }}
                >
                  <Icon name="search" size={18} />
                </button>
                {discover ? (
                  <input
                    ref={topSearchRef}
                    id="catalogSearch"
                    type="search"
                    aria-label="Search movies and series"
                    placeholder={t("catalogSearch")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onBlur={() => {
                      if (!search.trim()) setSearchOpen(false);
                    }}
                  />
                ) : (
                  <input
                    ref={topSearchRef}
                    id="q"
                    type="search"
                    aria-label="Search"
                    placeholder={t("searchPlaceholder")}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onBlur={() => {
                      if (!query.trim()) setSearchOpen(false);
                    }}
                  />
                )}
              </div>
              <div id="authArea" className="auth-area">
                <div className="cinema-profile-wrap" ref={profileMenuRef}>
                  {user ? (
                    <button
                      type="button"
                      className={`auth-user${isPremium ? " is-premium" : ""}${profileMenuOpen ? " is-open" : ""}`}
                      aria-label={w("Account menu", "ანგარიშის მენიუ")}
                      title={w("Account menu", "ანგარიშის მენიუ")}
                      aria-haspopup="menu"
                      aria-expanded={profileMenuOpen}
                      onClick={() => setProfileMenuOpen((v) => !v)}
                    >
                      {isPremium && !headerFrameMeta?.image && (
                        <span className="avatar-premium-crown" aria-hidden="true">
                          <Icon name="crownFill" size={16} />
                        </span>
                      )}
                      <span
                        className={`auth-avatar${headerFrameMeta?.image ? " is-art-frame" : avatarFrame !== "none" ? ` avatar-frame-${avatarFrame}` : ""}`}
                      >
                        <span className="auth-avatar-inner">
                          <ProfileAvatar
                            user={user}
                            fallback={(user.email || "U")[0]}
                          />
                        </span>
                        {headerFrameMeta?.image && (
                          <img
                            className="avatar-art-frame"
                            src={headerFrameMeta.image}
                            alt=""
                            aria-hidden="true"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        )}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={`theme-toggle auth-btn${profileMenuOpen || modal === "auth" ? " is-active" : ""}`}
                      aria-label={w("Account menu", "ანგარიშის მენიუ")}
                      title={w("Account menu", "ანგარიშის მენიუ")}
                      aria-haspopup="menu"
                      aria-expanded={profileMenuOpen}
                      onClick={() => setProfileMenuOpen((v) => !v)}
                    >
                      <Icon name="user" size={18} />
                    </button>
                  )}

                  {profileMenuOpen && (
                    <div
                      className="cinema-profile-menu"
                      role="menu"
                      aria-label={w("Account menu", "ანგარიშის მენიუ")}
                    >
                      <div className="cinema-pm-header">
                        <span className="cinema-pm-avatar" aria-hidden="true">
                          {user ? (
                            <ProfileAvatar
                              user={user}
                              fallback={(user.email || "U")[0]}
                            />
                          ) : (
                            <Icon name="user" size={18} />
                          )}
                        </span>
                        <div className="cinema-pm-user">
                          <div className="cinema-pm-name-row">
                            <strong>
                              {user
                                ? user.user_metadata?.display_name ||
                                  user.user_metadata?.full_name ||
                                  user.user_metadata?.name ||
                                  user.email?.split("@")[0]
                                : w("Guest account", "სტუმარი")}
                            </strong>
                            {user && isPremium && (
                              <span className="cinema-pm-pro">
                                <Icon name="crownFill" size={10} />
                                PRO
                              </span>
                            )}
                          </div>
                          <span>
                            {user
                              ? user.email
                              : w("Sign in to sync library", "შედი ბიბლიოთეკის სინქისთვის")}
                          </span>
                        </div>
                      </div>

                      <div className="cinema-pm-section">
                        <Link
                          href="/cabinet"
                          role="menuitem"
                          className={`cinema-pm-row${isCabinet ? " is-current" : ""}`}
                          onClick={() => {
                            setProfileMenuOpen(false);
                            setModal(null);
                            setDetailItem(null);
                          }}
                        >
                          <span className="cinema-pm-icon-well">
                            <Icon name="bookmark" size={16} />
                          </span>
                          <span className="cinema-pm-row-copy">
                            <strong>{t("cabinet")}</strong>
                            <small>{w("Saved titles, ratings & history", "შენახული ფილმები და ისტორია")}</small>
                          </span>
                          <Icon name="arrow" size={14} className="cinema-pm-trail" />
                        </Link>
                        <Link
                          href="/settings"
                          role="menuitem"
                          className={`cinema-pm-row${settings ? " is-current" : ""}`}
                          onClick={() => {
                            setProfileMenuOpen(false);
                            setModal(null);
                            setDetailItem(null);
                          }}
                        >
                          <span className="cinema-pm-icon-well">
                            <Icon name="settings" size={16} />
                          </span>
                          <span className="cinema-pm-row-copy">
                            <strong>{w("Settings", "პარამეტრები")}</strong>
                            <small>{w("Profile, stats & wrapped", "პროფილი და პარამეტრები")}</small>
                          </span>
                          <Icon name="arrow" size={14} className="cinema-pm-trail" />
                        </Link>
                      </div>

                      <div className="cinema-pm-theme-block">
                        <span className="cinema-pm-label">
                          {w("Appearance", "თემა")}
                        </span>
                        <div className="cinema-pm-segment" role="group" aria-label={w("Theme", "თემა")}>
                          <button
                            type="button"
                            className={`cinema-pm-seg-btn${theme === "night" ? " active" : ""}`}
                            aria-pressed={theme === "night"}
                            onClick={() => {
                              if (theme !== "night") toggleTheme();
                            }}
                          >
                            <Icon name="moon" size={14} />
                            <span>{w("Dark", "ბნელი")}</span>
                          </button>
                          <button
                            type="button"
                            className={`cinema-pm-seg-btn${theme === "bright" ? " active" : ""}`}
                            aria-pressed={theme === "bright"}
                            onClick={() => {
                              if (theme !== "bright") toggleTheme();
                            }}
                          >
                            <Icon name="sun" size={14} />
                            <span>{w("Light", "ნათელი")}</span>
                          </button>
                        </div>
                      </div>

                      <div className="cinema-pm-foot">
                        {user ? (
                          <button
                            type="button"
                            role="menuitem"
                            className="cinema-pm-logout-btn"
                            onClick={() => {
                              setProfileMenuOpen(false);
                              signOut();
                            }}
                          >
                            <span>{w("Log out", "გამოსვლა")}</span>
                            <Icon name="arrow" size={14} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            role="menuitem"
                            className="cinema-pm-login-btn"
                            onClick={() => {
                              setProfileMenuOpen(false);
                              setDetailItem(null);
                              setAuthMode("signin");
                              setEmail("");
                              setPassword("");
                              setModal("auth");
                            }}
                          >
                            <Icon name="user" size={15} />
                            <span>{w("Log in", "შესვლა")}</span>
                            <Icon name="arrow" size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>
          {isCabinet && (
            <div className="cinema-cabinet-tabs" role="tablist" aria-label={t("cabinet")}>
              {[
                ["library", t("library")],
                ["Film", t("movies")],
                ["Anime", t("anime")],
                ["Series", t("series")],
                ["want", t("watchlist")],
                ["done", t("history")],
              ].map(([tabId, tabLabel]) => (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={view === tabId}
                  className={`cinema-cab-tab${view === tabId ? " active" : ""}`}
                  onClick={() => setView(tabId)}
                >
                  {tabLabel}
                </button>
              ))}
            </div>
          )}
          {!isLegal && !isWrapped && !(!settings && discover && search.trim().length < 2) && (
            <div className="page-heading">
              <div>
                <h1>
                  {settings
                    ? w("Settings", "პარამეტრები")
                    : discover
                      ? t("discoverTitle")
                      : q
                        ? w("Search results", "ძიების შედეგები")
                        : view === "library"
                          ? t("cabinet")
                          : view === "want"
                            ? t("watchlist")
                            : view === "done"
                              ? t("history")
                              : kinds.find((k) => k.id === view)?.label}
                </h1>
                <p>
                  {w(
                    discover
                      ? "New movies, anime and series — in one place."
                      : "Every story that stays with you.",
                    discover
                      ? "ახალი ფილმები, ანიმეები და სერიალები — ერთ სივრცეში."
                      : "ყველა ისტორია, რომელიც შენთან რჩება.",
                  )}
                </p>
              </div>
              <span className="m">
                {discover
                  ? w("Movie catalog", "ფილმების კატალოგი")
                  : w("Personal library", "პირადი ბიბლიოთეკა")}
              </span>
            </div>
          )}
          {((isCabinet && view === "library" && !q) || settings) && accountPanel}
          <div id="view" aria-busy={!ready}>
            {isWrapped ? (
              <MonthlyWrappedView
                items={items}
                lang={lang}
                userName={
                  user?.user_metadata?.display_name ||
                  user?.user_metadata?.full_name ||
                  user?.user_metadata?.name ||
                  user?.email?.split("@")[0] ||
                  w("Local collection", "ადგილობრივი კოლექცია")
                }
                user={user}
                activeFrameMeta={headerFrameMeta}
                avatarFrame={avatarFrame}
              />
            ) : isPrivacy ? (
              <article className="cinema-legal-main">
                <h1>Privacy Policy</h1>
                <p className="cinema-legal-updated">Last updated: December 2026</p>
                <p>
                  RateIO stores your movie, series, and anime watchlist, personal
                  ratings, watch progress, and basic profile details (display name,
                  email address, and optional avatar or cover image) so you can sync
                  your library across devices.
                </p>
                <h2>Information We Use</h2>
                <p>
                  When you sign in with Email or Google, we receive your account email
                  and basic profile name/avatar strictly to authenticate your session
                  and associate your personal library with your account via Supabase.
                </p>
                <h2>Data Sharing &amp; Deletion</h2>
                <p>
                  We do not sell or share your personal data with third parties. You may
                  export or remove your titles at any time from your RateIO cabinet or
                  contact us at demurigegia0@gmail.com to delete your account data.
                </p>
              </article>
            ) : isTerms ? (
              <article className="cinema-legal-main">
                <h1>Terms of Service</h1>
                <p className="cinema-legal-updated">Last updated: December 2026</p>
                <p>
                  RateIO is a personal tracking application for movies, series, and
                  anime. By creating an account or using RateIO, you agree to use the
                  service responsibly and keep your account credentials secure.
                </p>
                <h2>Content &amp; Catalog Metadata</h2>
                <p>
                  Film, series, and anime metadata and artwork are provided for
                  informational and personal tracking purposes. RateIO does not host or
                  stream copyrighted video files.
                </p>
                <h2>Contact</h2>
                <p>
                  For questions or account requests, contact demurigegia0@gmail.com.
                </p>
              </article>
            ) : settings ? null : discover ? (
              <section className="catalog-view">
                {search.trim().length < 2 && (
                  <ReleaseHome
                    onTrailer={playTrailer}
                    onPersonalChange={changePersonalDetails}
                    onRemove={removeItem}
                    onCollection={() => openCabinet("library")}
                    onUpdate={(id, patch) => {
                      updateItem(id, patch);
                      setToast(w("Episode marked", "სერია მოინიშნა"));
                    }}
                    category={releaseCategory}
                    setCategory={setReleaseCategory}
                    items={items}
                    lang={lang}
                    isPremium={isPremium}
                    onOpenPremium={() => setModal("premium")}
                    onOpenDetails={setDetailItem}
                    detailOpen={Boolean(detailItem)}
                    onSave={(item) => {
                      addItems([item]);
                      setToast(
                        w("Added to your watchlist", "დაემატა სანახავ სიას"),
                      );
                    }}
                  />
                )}
                {(() => {
                  const hasSearchFilters =
                    searchKind !== "all" ||
                    Boolean(searchMinRating) ||
                    searchSort !== "relevance";
                  const filteredResults = results
                    .filter((m) =>
                      searchKind === "all" ? true : m.kind === searchKind,
                    )
                    .filter((m) =>
                      searchMinRating
                        ? Number(m.tmdbRating || 0) >= Number(searchMinRating)
                        : true,
                    );
                  const orderedResults =
                    searchSort === "rating"
                      ? [...filteredResults].sort(
                          (a, b) =>
                            Number(b.tmdbRating || 0) -
                            Number(a.tmdbRating || 0),
                        )
                      : searchSort === "newest"
                        ? [...filteredResults].sort(
                            (a, b) =>
                              Number(b.year || 0) - Number(a.year || 0),
                          )
                        : filteredResults;
                  const resetSearchFilters = () => {
                    setSearchKind("all");
                    setSearchMinRating("");
                    setSearchSort("relevance");
                  };
                  const searchKindOptions = [
                    {
                      value: "all",
                      label: w("All types", "ყველა ტიპი"),
                      icon: "grid",
                    },
                    ...toKindOptions(kinds),
                  ];
                  const searchRatingOptions = [
                    {
                      value: "",
                      label: w("Any rating", "ყველა რეიტინგი"),
                      clear: Boolean(searchMinRating),
                    },
                    { value: "9", label: "9+", icon: "starFill" },
                    { value: "8", label: "8+", icon: "starFill" },
                    { value: "7", label: "7+", icon: "starFill" },
                    { value: "6", label: "6+", icon: "starFill" },
                    { value: "5", label: "5+", icon: "starFill" },
                  ];
                  const searchSortOptions = [
                    {
                      value: "relevance",
                      label: w("Relevance", "რელევანტური"),
                      icon: "search",
                    },
                    {
                      value: "rating",
                      label: w("Highest rated", "მაღალი რეიტინგი"),
                      icon: "starFill",
                    },
                    {
                      value: "newest",
                      label: w("Newest first", "უახლესი"),
                      icon: "spark",
                    },
                  ];
                  return (
                    <>
                      <div
                        className="f2 search-filters"
                        hidden={search.trim().length < 2}
                      >
                        <NeonSelect
                          variant="status"
                          ariaLabel={w("Filter by type", "ტიპის ფილტრი")}
                          value={searchKind}
                          options={searchKindOptions}
                          onChange={(next) => setSearchKind(next)}
                        />
                        <NeonSelect
                          variant="rating"
                          ariaLabel={w(
                            "Minimum rating",
                            "მინიმალური რეიტინგი",
                          )}
                          leadingIcon="starFill"
                          placeholder={w("Any rating", "ყველა რეიტინგი")}
                          value={searchMinRating}
                          options={searchRatingOptions}
                          onChange={(next) => setSearchMinRating(next)}
                        />
                        <NeonSelect
                          variant="status"
                          ariaLabel={w("Sort results", "სორტირება")}
                          value={searchSort}
                          options={searchSortOptions}
                          onChange={(next) => setSearchSort(next)}
                        />
                        {hasSearchFilters && (
                          <button
                            type="button"
                            className="search-filter-reset"
                            onClick={resetSearchFilters}
                          >
                            <span>{w("Reset", "გასუფთავება")}</span>
                            {results.length > 0 && (
                              <em>
                                {orderedResults.length}/{results.length}
                              </em>
                            )}
                          </button>
                        )}
                      </div>
                      <div
                        className="catalog-results"
                        aria-live="polite"
                        hidden={search.trim().length < 2}
                      >
                        {searchMessage && <p className="m">{searchMessage}</p>}
                        {orderedResults.map((m) => (
                          <Result
                            key={`${m.media}:${m.tmdbId}`}
                            item={m}
                            onDetails={setDetailItem}
                            kinds={kinds}
                            words={w}
                            have={items.some((i) => keyOf(i) === keyOf(m))}
                            onAdd={(m) => {
                              addItems([
                                {
                                  ...m,
                                  status: "want",
                                  rating: null,
                                },
                              ]);
                              setToast(
                                w(
                                  "Added to your watchlist",
                                  "დაემატა სანახავ სიას",
                                ),
                              );
                            }}
                          />
                        ))}
                        {!searchBusy &&
                          results.length > 0 &&
                          orderedResults.length === 0 && (
                            <div className="search-filter-empty">
                              <p>
                                {w(
                                  "No titles match your active filters on this page.",
                                  "ამ ფილტრებით შედეგები ვერ მოიძებნა.",
                                )}
                              </p>
                              <button
                                type="button"
                                className="search-filter-reset"
                                onClick={resetSearchFilters}
                              >
                                {w("Clear filters", "ფილტრების გასუფთავება")}
                              </button>
                            </div>
                          )}
                        {moreSearchResults}
                        {!search.trim() && (
                          <p className="empty">{t("catalogEmpty")}</p>
                        )}
                      </div>
                    </>
                  );
                })()}
              </section>
            ) : (
              <>
                {view === "library" && !q && filter === "all" ? (
                  <>
                    {!items.length ? (
                      <div className="empty">{t("emptyLib")}</div>
                    ) : (
                      [
                        ["watching", "secWatching", "library", "watching"],
                        ["want", "secWant", "want", "all"],
                      ].map(([status, key, next, f]) => {
                        const list = items.filter((i) => i.status === status);
                        return list.length ? (
                          <div className="sec" key={key}>
                            <div className="sechead">
                              <h2>{t(key)}</h2>
                              <button
                                className="link"
                                onClick={() => navigate(next, f)}
                              >
                                {t("seeAll")}
                              </button>
                            </div>
                            {cards(list.slice().reverse().slice(0, 12), "row")}
                          </div>
                        ) : null;
                      })
                    )}
                  </>
                ) : (
                  <>
                    <div className="bar cinema-cab-bar">
                      <div className="cinema-cab-bar-row">
                        <h2>
                          {q
                            ? w("Search results", "ძიების შედეგები")
                            : view === "library"
                              ? statuses.find((s) => s.id === filter)?.label
                              : view === "want"
                                ? t("watchlist")
                                : view === "done"
                                  ? t("history")
                                  : kinds.find((k) => k.id === view)?.label}
                        </h2>
                        <NeonSelect
                          variant="status"
                          className="neon-compact cinema-cab-sort"
                          ariaLabel="Sort"
                          value={sort}
                          options={[
                            { id: "new", value: "new", label: t("sortRecent"), icon: "clock" },
                            { id: "rating", value: "rating", label: t("sortRating"), icon: "starFill" },
                            { id: "title", value: "title", label: t("sortTitle"), icon: "grid" },
                          ]}
                          onChange={(next) => setSort(next)}
                        />
                      </div>
                      {!q && view !== "want" && (
                        <div className="cinema-cab-status-strip">
                          {[{ id: "all", label: t("all") }, ...statuses].map(
                            (s) => (
                              <button
                                key={s.id}
                                type="button"
                                className={`tab${filter === s.id ? " on" : ""}`}
                                onClick={() => setFilter(s.id)}
                              >
                                {s.label}
                              </button>
                            ),
                          )}
                        </div>
                      )}
                    </div>
                    {filtered.length ? (
                      cards(filtered, "grid")
                    ) : (
                      <div className="empty">{t("emptyFilter")}</div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
          <AdSlot user={user} slot="main-bottom" lang={lang} />
          <SiteFooter onNavigate={handleFooterNavigate} />
        </main>
      </div>
      <PremiumModal
        open={modal === "premium"}
        onClose={close}
        lang={lang}
        user={user}
        isPremium={isPremium}
        onSignIn={() => {
          setAuthMode("signin");
          setEmail("");
          setPassword("");
          setModal("auth");
        }}
        onOpenAiFinder={openAiFinder}
        onNavigate={handleFooterNavigate}
      />
      <Dialog id="dlg" open={modal === "add"} onClose={close}>
        <h3>{w("Add a title", "სათაურის დამატება")}</h3>
        <div className="f2" style={{ margin: "0 0 8px" }}>
          <NeonSelect
            id="sStatus"
            variant="status"
            ariaLabel="Status"
            value={sStatus}
            options={toStatusOptions(statuses)}
            onChange={(next) => setSStatus(next)}
          />
          <Rating
            id="sRating"
            first={t("notRated")}
            value={sRating}
            onChange={(e) => setSRating(e.target.value)}
          />
          <span className="m">
            {w(
              "Applied to what you add below",
              "გამოიყენება ქვემოთ დამატებულ სათაურებზე",
            )}
          </span>
        </div>
        <input
          id="sq"
          ref={searchRef}
          placeholder={w(
            "Type a film, series or anime name",
            "ჩაწერეთ ფილმის, სერიალის ან ანიმეს სახელი",
          )}
          style={{ width: "100%" }}
          aria-label="Search titles"
          autoComplete="off"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div id="results">
          {searchMessage && <div className="m">{searchMessage}</div>}
          {results.map((m) => (
            <Result
              key={`${m.media}:${m.tmdbId}`}
              item={m}
              onDetails={setDetailItem}
              kinds={kinds}
              words={w}
              have={items.some((i) => keyOf(i) === keyOf(m))}
              onAdd={(m) =>
                addItems([
                  {
                    ...m,
                    status: sStatus,
                    rating: sRating ? Number(sRating) : null,
                  },
                ])
              }
            />
          ))}
          {moreSearchResults}
        </div>
        <details>
          <summary>{w("Add by hand", "ხელით დამატება")}</summary>
          <form
            id="add"
            style={{ marginTop: 8 }}
            onSubmit={async (e) => {
              e.preventDefault();
              if (!title.trim()) return;
              await addItems([
                {
                  title: title.trim(),
                  kind,
                  year: year.trim(),
                  status,
                  rating: rating ? Number(rating) : null,
                },
              ]);
              setTitle("");
              setYear("");
              setRating("");
              titleRef.current?.focus();
            }}
          >
            <div className="f">
              <input
                id="title"
                ref={titleRef}
                placeholder={w("Title", "სათაური")}
                required
                aria-label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <NeonSelect
                id="kind"
                variant="status"
                ariaLabel="Type"
                value={kind}
                options={toKindOptions(kinds)}
                onChange={(next) => setKind(next)}
              />
              <input
                id="year"
                placeholder={w("Year", "წელი")}
                inputMode="numeric"
                maxLength={4}
                aria-label="Year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </div>
            <div className="f2">
              <NeonSelect
                id="status"
                variant="status"
                ariaLabel="Status"
                value={status}
                options={toStatusOptions(statuses)}
                onChange={(next) => setStatus(next)}
              />
              <Rating
                id="rating"
                first={t("notRated")}
                value={rating}
                onChange={(e) => setRating(e.target.value)}
              />
              <button className="primary">{w("Add", "დამატება")}</button>
            </div>
          </form>
        </details>
        <details>
          <summary>
            {w("Add many at once", "რამდენიმეს ერთად დამატება")}
          </summary>
          <p className="m">
            {w(
              "One title per line. Add a rating after a comma:",
              "თითო სათაური თითო ხაზზე. მძიმის შემდეგ მიუთითეთ შეფასება:",
            )}{" "}
            <b>Breaking Bad, 10</b>.{" "}
            {w(
              "A year in brackets is optional:",
              "სურვილისამებრ, წელი ფრჩხილებში:",
            )}{" "}
            <b>Dune (2021), 8</b>.
          </p>
          <textarea
            id="bulkText"
            rows={6}
            placeholder={"Breaking Bad, 10\nAttack on Titan, 9\nDune (2021), 8"}
            aria-label="List of titles"
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
          />
          <div className="f2">
            <NeonSelect
              id="bKind"
              variant="status"
              ariaLabel="Type for all"
              value={bKind}
              options={toKindOptions(kinds)}
              onChange={(next) => setBKind(next)}
            />
            <NeonSelect
              id="bStatus"
              variant="status"
              ariaLabel="Status for all"
              value={bStatus}
              options={toStatusOptions(statuses)}
              onChange={(next) => setBStatus(next)}
            />
            <button
              className="primary"
              id="bAdd"
              type="button"
              onClick={async () => {
                const list = [];
                for (let line of bulk.split("\n")) {
                  line = line.trim();
                  if (!line) continue;
                  const m = line.match(
                    /^(.*?)(?:\s*\((\d{4})\))?(?:\s*(?:[|,;]|\s[-\u2013\u2014]\s)\s*(\d{1,2}))?\s*$/,
                  );
                  let title = m ? m[1].trim() : line,
                    year = m?.[2] || "",
                    rating = m?.[3] ? Number(m[3]) : null;
                  if (rating !== null && (rating < 1 || rating > 10)) {
                    title = line;
                    rating = null;
                  }
                  if (title)
                    list.push({
                      title,
                      year,
                      rating,
                      kind: bKind,
                      status: bStatus,
                    });
                }
                const n = await addItems(list);
                setBulkMessage(
                  w(
                    `${n} added${list.length - n ? `, ${list.length - n} already in your list` : ""}`,
                    `დაემატა ${n}${list.length - n ? `, უკვე სიაშია ${list.length - n}` : ""}`,
                  ),
                );
                if (n) setBulk("");
              }}
            >
              {w("Add all", "ყველას დამატება")}
            </button>
            <span className="m" id="bMsg">
              {bulkMessage}
            </span>
          </div>
        </details>
        <div className="f2" style={{ justifyContent: "flex-end" }}>
          <button id="close" type="button" onClick={close}>
            {w("Close", "დახურვა")}
          </button>
        </div>
      </Dialog>
      {detailItem && (() => {
        const personalMatch =
          items.find((entry) => entry.id === detailItem.id) ||
          items.find(
            (entry) =>
              detailItem.tmdbId &&
              entry.tmdbId === detailItem.tmdbId &&
              entry.media === detailItem.media,
          ) ||
          items.find((entry) => keyOf(entry) === keyOf(detailItem)) ||
          items.find(
            (entry) =>
              entry.title.toLowerCase() ===
              String(detailItem.title || "").toLowerCase(),
          );
        const alreadySaved = Boolean(personalMatch);
        return (
          <TitleDetails
            item={detailItem}
            personalItem={personalMatch}
            onPersonalChange={changePersonalDetails}
            onRemove={removeItem}
            user={user}
            isPremium={isPremium}
            onScrollChange={setDetailScrolled}
            onFooterNavigate={handleFooterNavigate}
            onSignIn={() => {
              setDetailItem(null);
              setAuthMode("signin");
              setEmail("");
              setPassword("");
              setModal("auth");
            }}
            lang={lang}
            onClose={() => setDetailItem(null)}
            actions={
              <>
                <button
                  type="button"
                  className="td-btn-primary"
                  onClick={() => {
                    void playTrailer({
                      ...detailItem,
                      kind:
                        detailItem.kind ||
                        (detailItem.category === "movies"
                          ? "Film"
                          : detailItem.category === "series"
                            ? "Series"
                            : "Anime"),
                      year:
                        detailItem.year ||
                        String(detailItem.date || "").match(/\b\d{4}\b/)?.[0],
                    });
                  }}
                >
                  <Icon name="playFill" size={14} />
                  <span>{w("Watch trailer", "თრეილერის ნახვა")}</span>
                </button>
                <button
                  type="button"
                  className={`td-btn-ghost${alreadySaved ? " saved" : ""}`}
                  disabled={alreadySaved}
                  onClick={() => {
                    if (alreadySaved) return;
                    addItems([
                      {
                        title: detailItem.title,
                        year:
                          detailItem.year ||
                          String(detailItem.date || "").match(/\b\d{4}\b/)?.[0] ||
                          "2026",
                        tmdbId: detailItem.tmdbId,
                        media: detailItem.media,
                        kind:
                          detailItem.kind ||
                          (detailItem.category === "movies"
                            ? "Film"
                            : detailItem.category === "anime"
                              ? "Anime"
                              : "Series"),
                        poster: detailItem.poster,
                        overview: detailItem.overview || detailItem.description,
                        link: detailItem.link || detailItem.source,
                        status: "want",
                        rating: null,
                      },
                    ]);
                    setToast(
                      w("Added to your watchlist", "დაემატა სანახავ სიას"),
                    );
                  }}
                >
                  <Icon name={alreadySaved ? "check" : "plus"} size={15} />
                  <span>
                    {alreadySaved
                      ? w("In your collection", "შენახულია სანახავ სიაში")
                      : w("Add to watchlist", "სანახავ სიაში დამატება")}
                  </span>
                </button>
              </>
            }
          />
        );
      })()}
      {modal === "auth" && (
        <dialog
          id="authDlg"
          open
          className="cinema-auth-inline"
          aria-label={authTitle}
        >
          <div className="auth-stage">
          <div className="auth-stage-main">
          <div className="auth-card">
            <div className="auth-head">
              <h3 id="authTitle">{authTitle}</h3>
              <p id="authSub">
                {authMode === "reset"
                  ? w(
                      "Enter your email to receive a password reset link.",
                      "ჩაწერე ელფოსტა პაროლის აღდგენის ბმულის მისაღებად.",
                    )
                  : authMode === "update"
                    ? w(
                        "Enter and confirm your new password below.",
                        "შეიყვანე და გაიმეორე ახალი პაროლი ქვემოთ.",
                      )
                    : authMode === "signup"
                      ? w(
                          "Track every movie, series and anime in one place.",
                          "შეინახე ყველა ფილმი, სერიალი და ანიმე ერთ სივრცეში.",
                        )
                      : w(
                          "Welcome back. Pick up right where you left off.",
                          "კეთილი იყოს შენი დაბრუნება. გააგრძელე ყურება.",
                        )}
              </p>
            </div>
            {["signin", "signup"].includes(authMode) && (
              <>
                <button
                  type="button"
                  className="auth-social-btn"
                  disabled={authBusy}
                  onClick={() => {
                    setLocalAuthError("");
                    void authenticateOAuth("google");
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12Z"
                    />
                    <path
                      fill="#34A853"
                      d="M3.5 7.3 6.7 9.7c.9-2.1 2.9-3.6 5.3-3.6 1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 8.3 2.4 5.1 4.5 3.5 7.3Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M12 21.6c2.6 0 4.8-.9 6.4-2.3l-3-2.4c-.8.6-1.9 1-3.4 1-2.5 0-4.6-1.7-5.4-4l-3.2 2.5c1.6 3.1 4.8 5.2 8.6 5.2Z"
                    />
                    <path
                      fill="#4285F4"
                      d="M21.2 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.2-1 2.2-2.1 2.9l3 2.4c1.8-1.6 2.8-4.1 2.8-7.6Z"
                    />
                  </svg>
                  <span>
                    {w("Continue with Google", "გაგრძელება Google-ით")}
                  </span>
                </button>
                <div className="auth-or">
                  <span>{w("or", "ან")}</span>
                </div>
              </>
            )}
            <form
              id="authForm"
              className="auth-form"
              onSubmit={async (e) => {
                e.preventDefault();
                setLocalAuthError("");
                const mode = authMode;
                if (mode === "signup" && nickname.trim().length < 2) {
                  setLocalAuthError(
                    w(
                      "Please enter a nickname (at least 2 characters).",
                      "მიუთითე ნიქნეიმი (მინიმუმ 2 სიმბოლო).",
                    ),
                  );
                  return;
                }
                if (
                  (mode === "signup" || mode === "update") &&
                  password !== confirmPassword
                ) {
                  setLocalAuthError(
                    w("Passwords do not match.", "პაროლები არ ემთხვევა."),
                  );
                  return;
                }
                if (mode === "signup" && !acceptedTerms) {
                  setLocalAuthError(
                    w(
                      "Please agree to the Terms of Service and Privacy Policy.",
                      "გთხოვ დაეთანხმო სამომხმარებლო შეთანხმებასა და კონფიდენციალურობის პოლიტიკას.",
                    ),
                  );
                  return;
                }
                const result = await authenticate(
                  mode,
                  email.trim(),
                  password,
                  nickname.trim(),
                );
                if (result && (mode === "signin" || mode === "signup" || mode === "update")) {
                  setConfirmPassword("");
                  if (mode === "signup") {
                    setNickname("");
                    setAcceptedTerms(false);
                  }
                  if (mode !== "signup") close();
                  if (mode === "update") setAuthMode("signin");
                }
              }}
            >
              {authMode === "signup" && (
                <div id="authNicknameWrap" className="auth-field">
                  <label htmlFor="authNickname" className="auth-label">
                    {w("Nickname", "ნიქნეიმი")}
                  </label>
                  <input
                    type="text"
                    id="authNickname"
                    className="auth-input"
                    required
                    minLength={2}
                    maxLength={40}
                    placeholder={w("Your nickname", "შენი ნიქნეიმი")}
                    autoComplete="nickname"
                    value={nickname}
                    onChange={(e) => {
                      setLocalAuthError("");
                      setNickname(e.target.value);
                    }}
                  />
                </div>
              )}
              <div
                id="authEmailWrap"
                className="auth-field"
                style={{ display: authMode === "update" ? "none" : "flex" }}
              >
                <label htmlFor="authEmail" className="auth-label">
                  {w("Email", "ელფოსტა")}
                </label>
                <input
                  type="email"
                  id="authEmail"
                  className="auth-input"
                  required={authMode !== "update"}
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div
                id="authPasswordWrap"
                className="auth-field"
                style={{ display: authMode === "reset" ? "none" : "flex" }}
              >
                <div className="auth-label-row">
                  <label
                    htmlFor="authPassword"
                    id="authPassLabel"
                    className="auth-label"
                  >
                    {authMode === "update"
                      ? w("New password", "ახალი პაროლი")
                      : w("Password", "პაროლი")}
                  </label>
                  {authMode === "signin" && (
                    <button
                      type="button"
                      id="authForgotBtn"
                      className="auth-forgot"
                      onClick={() => {
                        setLocalAuthError("");
                        setAuthMode("reset");
                      }}
                    >
                      {w("Forgot password?", "დაგავიწყდა პაროლი?")}
                    </button>
                  )}
                </div>
                <div className="auth-input-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="authPassword"
                    className="auth-input auth-input-pass"
                    required={authMode !== "reset"}
                    minLength={authMode === "signup" ? 8 : 6}
                    placeholder="••••••••"
                    autoComplete={
                      authMode === "signin"
                        ? "current-password"
                        : "new-password"
                    }
                    value={password}
                    onChange={(e) => {
                      setLocalAuthError("");
                      setPassword(e.target.value);
                    }}
                  />
                  <button
                    type="button"
                    className="auth-eye"
                    aria-label={
                      showPassword
                        ? w("Hide password", "პაროლის დამალვა")
                        : w("Show password", "პაროლის ჩვენება")
                    }
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    <Icon name={showPassword ? "eyeOff" : "eye"} size={18} />
                  </button>
                </div>
                {authMode === "signup" && (
                  <span className="auth-hint">
                    {w("At least 8 characters.", "მინიმუმ 8 სიმბოლო.")}
                  </span>
                )}
              </div>
              {(authMode === "signup" || authMode === "update") && (
                <div id="authConfirmWrap" className="auth-field">
                  <label htmlFor="authConfirmPassword" className="auth-label">
                    {w("Confirm password", "გაიმეორე პაროლი")}
                  </label>
                  <div className="auth-input-wrap">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="authConfirmPassword"
                      className="auth-input auth-input-pass"
                      required
                      minLength={authMode === "signup" ? 8 : 6}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setLocalAuthError("");
                        setConfirmPassword(e.target.value);
                      }}
                    />
                    <button
                      type="button"
                      className="auth-eye"
                      aria-label={
                        showConfirmPassword
                          ? w("Hide password", "პაროლის დამალვა")
                          : w("Show password", "პაროლის ჩვენება")
                      }
                      aria-pressed={showConfirmPassword}
                      onClick={() => setShowConfirmPassword((v) => !v)}
                    >
                      <Icon
                        name={showConfirmPassword ? "eyeOff" : "eye"}
                        size={18}
                      />
                    </button>
                  </div>
                </div>
              )}
              {authMode === "signup" && (
                <label className="auth-consent" htmlFor="authTermsCheck">
                  <input
                    type="checkbox"
                    id="authTermsCheck"
                    className="auth-consent-input"
                    checked={acceptedTerms}
                    aria-required="true"
                    onChange={(e) => {
                      setLocalAuthError("");
                      setAcceptedTerms(e.target.checked);
                    }}
                  />
                  <span className="auth-consent-box" aria-hidden="true">
                    <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M2.6 7.3 5.5 10.2 11.4 3.8"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="auth-consent-text">
                    {w("I agree to the ", "ვეთანხმები ")}
                    <a
                      href="#terms"
                      className="auth-consent-link"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setLegalOpen(true);
                      }}
                    >
                      {w(
                        "Terms of Service and Privacy Policy",
                        "სამომხმარებლო შეთანხმებასა და კონფიდენციალურობის პოლიტიკას",
                      )}
                    </a>
                  </span>
                </label>
              )}
              <div
                id="authAlert"
                role="status"
                className={`auth-alert${localAuthError || authError ? " error" : authMessage ? " success" : ""}`}
              >
                {translateAuthMessage(
                  lang,
                  localAuthError || authError || authMessage,
                )}
              </div>
              <button
                type="submit"
                className="auth-submit"
                id="authSubmit"
                disabled={authBusy}
              >
                {authBusy ? w("Processing…", "მუშავდება…") : authSubmit}
              </button>
            </form>
            <div className="auth-footer">
              <span id="authToggleHint">
                {authMode === "signin"
                  ? w("Don't have an account?", "არ გაქვს ანგარიში?")
                  : authMode === "signup"
                    ? w("Already have an account?", "უკვე გაქვს ანგარიში?")
                    : ""}
              </span>
              <button
                type="button"
                id="authToggleBtn"
                className="auth-toggle-link"
                onClick={() => {
                  setLocalAuthError("");
                  setAcceptedTerms(false);
                  setLegalOpen(false);
                  setAuthMode(authMode === "signin" ? "signup" : "signin");
                }}
              >
                {authMode === "signin"
                  ? w("Create account", "ანგარიშის შექმნა")
                  : w("Log in", "შესვლა")}
              </button>
            </div>
          </div>
          {legalOpen && (
            <div
              className="auth-legal-overlay"
              role="dialog"
              aria-modal="true"
              aria-labelledby="authLegalTitle"
              onClick={() => setLegalOpen(false)}
            >
              <div
                className="auth-legal-sheet"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="auth-legal-head">
                  <h4 id="authLegalTitle">
                    {w(
                      "Terms of Service & Privacy Policy",
                      "სამომხმარებლო შეთანხმება და კონფიდენციალურობის პოლიტიკა",
                    )}
                  </h4>
                  <button
                    type="button"
                    className="auth-legal-close"
                    aria-label={w("Close", "დახურვა")}
                    onClick={() => setLegalOpen(false)}
                  >
                    <Icon name="close" size={16} />
                  </button>
                </div>
                <div className="auth-legal-body">
                  <h5>
                    {w("1. Terms of Service", "1. სამომხმარებლო შეთანხმება")}
                  </h5>
                  <p>
                    {w(
                      "RateIO lets you track, rate and organize movies, series and anime in your personal library. You are responsible for keeping your account credentials secure and using the platform respectfully.",
                      "RateIO გაძლევს საშუალებას შეინახო, შეაფასო და დაალაგო ფილმები, სერიალები და ანიმეები შენს პირად კაბინეტში. შენ პასუხისმგებელი ხარ შენი ანგარიშის უსაფრთხოებაზე და პლატფორმის კეთილსინდისიერ გამოყენებაზე.",
                    )}
                  </p>
                  <h5>
                    {w("2. Privacy Policy", "2. კონფიდენციალურობის პოლიტიკა")}
                  </h5>
                  <p>
                    {w(
                      "We store only the information needed to sync your account and watchlist (email, nickname, ratings and saved titles). We never sell your personal data to third parties, and you can update or delete your profile data at any time.",
                      "ჩვენ ვინახავთ მხოლოდ იმ მონაცემებს, რაც საჭიროა შენი ანგარიშისა და კოლექციის სინქრონიზაციისთვის (ელფოსტა, ნიქნეიმი, შეფასებები და შენახული ფილმები). შენი პირადი მონაცემები არასოდეს იყიდება მესამე პირებზე და ნებისმიერ დროს შეგიძლია მათი შეცვლა ან წაშლა.",
                    )}
                  </p>
                </div>
                <div className="auth-legal-actions">
                  <button
                    type="button"
                    className="auth-submit"
                    onClick={() => {
                      setLocalAuthError("");
                      setAcceptedTerms(true);
                      setLegalOpen(false);
                    }}
                  >
                    {w("Agree & Close", "ვეთანხმები და დახურვა")}
                  </button>
                </div>
              </div>
            </div>
          )}
          </div>
          <SiteFooter onNavigate={handleFooterNavigate} />
        </div>
        </dialog>
      )}
      <Dialog
        id="trailerDlg"
        className="cinema-trailer-dlg"
        open={modal === "trailer"}
        onClose={close}
      >
        <div className="cinema-trailer-bar">
          <div className="cinema-trailer-left">
            <span className="cinema-trailer-brand" aria-hidden="true">
              <span className="cinema-brand-pill">RATE</span>
              <span className="cinema-brand-rest">IO</span>
            </span>
            <span className="cinema-trailer-sep" aria-hidden="true" />
            <div className="cinema-trailer-meta">
              <b id="trailerTitle">
                {trailer?.item.title}
                {trailer?.item.year ? ` (${trailer.item.year})` : ""}
              </b>
              <span className="cinema-trailer-sub">
                {trailer?.loading
                  ? w("Loading trailer…", "თრეილერი იტვირთება…")
                  : trailer?.error
                    ? trailer.error === "missing"
                      ? w("Trailer not found", "თრეილერი ვერ მოიძებნა")
                      : trailer.error === "key"
                        ? w("TMDB key problem", "TMDB გასაღები არ მუშაობს")
                        : w("Couldn't load trailer", "თრეილერის ჩატვირთვა ვერ მოხერხდა")
                    : w("Official Trailer · RateIO", "ოფიციალური თრეილერი · RateIO")}
              </span>
            </div>
          </div>
          <div className="cinema-trailer-actions">
            <a
              id="trailerYT"
              className="cinema-trailer-yt"
              href={
                trailer?.key
                  ? `https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}`
                  : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${trailer?.item.title || ""} ${trailer?.item.year || ""} trailer`)}`
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              {trailer?.key
                ? w("YouTube ↗", "YouTube ↗")
                : w("Search on YouTube ↗", "YouTube-ზე ძებნა ↗")}
            </a>
            <button
              id="closeTrailer"
              type="button"
              className="cinema-trailer-close"
              aria-label={w("Close trailer", "თრეილერის დახურვა")}
              onClick={close}
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        </div>
        <div className="cinema-trailer-stage">
          <a id="trailerThumb" style={{ display: "none" }}>
            <span id="trailerThumbText" />
            <span id="trailerThumbNote" />
          </a>
          {trailer?.loading && (
            <div className="cinema-trailer-state">
              <span>{w("Loading trailer…", "თრეილერი იტვირთება…")}</span>
            </div>
          )}
          {!trailer?.loading && !trailer?.key && trailer?.error && (
            <div className="cinema-trailer-state">
              <p>
                {trailer.error === "missing"
                  ? w("No official embeddable trailer found for this title.", "ამ სათაურისთვის ოფიციალური თრეილერი ვერ მოიძებნა.")
                  : w("Couldn't load the trailer right now.", "თრეილერის ჩატვირთვა ამჟამად ვერ მოხერხდა.")}
              </p>
              <a
                className="cinema-trailer-fallback-btn"
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${trailer?.item.title || ""} ${trailer?.item.year || ""} trailer`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {w("Watch on YouTube ↗", "ნახვა YouTube-ზე ↗")}
              </a>
            </div>
          )}
          <iframe
            id="trailerFrame"
            title={t("trailer")}
            src={
              modal === "trailer" && trailer?.key
                ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailer.key)}?autoplay=1&rel=0`
                : "about:blank"
            }
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              border: 0,
              opacity: modal === "trailer" && trailer?.key ? 1 : 0,
              pointerEvents: modal === "trailer" && trailer?.key ? "auto" : "none",
            }}
            allowFullScreen
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </Dialog>
      <Dialog
        id="epDlg"
        open={modal === "episode"}
        onClose={close}
        style={{ width: "min(380px,92vw)", padding: 20, borderRadius: 18 }}
      >
        <div style={headerStyle}>
          <h3 id="epDlgTitle" style={{ margin: 0, fontSize: 16 }}>
            {edit?.title}
          </h3>
          <button
            id="closeEpDlg"
            className="x"
            style={closeStyle}
            onClick={close}
          >
            ×
          </button>
        </div>
        <p
          className="m"
          id="epDlgSub"
          style={{ margin: "0 0 16px", fontSize: 13 }}
        >
          {w(
            "Set your current season and episode:",
            "მიუთითეთ რომელ სეზონსა და სერიაზე ხართ:",
          )}
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            marginBottom: 18,
          }}
        >
          {[
            [
              "epSeasonInput",
              "epSeasonLabel",
              w("Season", "სეზონი"),
              season,
              setSeason,
              1,
            ],
            [
              "epNumberInput",
              "epNumberLabel",
              w("Episode", "სერია"),
              episode,
              setEpisode,
              0,
            ],
          ].map(([id, labelId, label, value, setValue, min]) => (
            <div
              key={id}
              style={{
                background: "var(--panel)",
                border: "1px solid var(--line)",
                borderRadius: 12,
                padding: 12,
                textAlign: "center",
              }}
            >
              <label
                htmlFor={id}
                className="m"
                id={labelId}
                style={{ display: "block", fontSize: 12, marginBottom: 6 }}
              >
                {label}
              </label>
              <input
                type="number"
                id={id}
                min={min}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                style={{
                  width: "100%",
                  fontSize: 22,
                  fontWeight: 700,
                  textAlign: "center",
                  padding: 6,
                }}
              />
            </div>
          ))}
        </div>
        <div className="f2" style={{ justifyContent: "flex-end" }}>
          <button id="epCancelBtn" onClick={close}>
            {w("Cancel", "გაუქმება")}
          </button>
          <button className="primary" id="epSaveBtn" onClick={saveEpisode}>
            {w("Save", "შენახვა")}
          </button>
        </div>
      </Dialog>
      <nav
        className="mobile-nav"
        aria-label={w("Mobile navigation", "ტელეფონის ნავიგაცია")}
      >
        {[
          { id: "home", label: t("home"), icon: "home" },
          { id: "movies", label: t("movies"), icon: "film" },
          { id: "anime", label: t("anime"), icon: "spark" },
          { id: "series", label: t("series"), icon: "tv" },
          { id: "cabinet", label: w("Cabinet", "კაბინეტი"), icon: "bookmark" },
        ].map((n) => {
          const active =
            n.id === "cabinet"
              ? !discover
              : discover &&
                (n.id === "home" ? !releaseCategory : releaseCategory === n.id);
          return (
            <button
              key={n.id}
              type="button"
              className={active ? "active" : ""}
              aria-current={active ? "page" : undefined}
              onClick={() =>
                n.id === "cabinet"
                  ? openCabinet()
                  : openDiscover(n.id === "home" ? null : n.id)
              }
            >
              <Icon name={n.icon} size={21} />
              <span>{n.label}</span>
            </button>
          );
        })}
      </nav>
      <div id="toast" role="status" className={`toast${toast ? " show" : ""}`}>
        {toast || ""}
      </div>
    </>
  );
}
