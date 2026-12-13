"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import ProfileAvatar from "./ProfileAvatar";
import { upgradeTmdbImage } from "../lib/media";
import {
  buildMonthlyWrapped,
  getMonthWithYear,
  listWrappedMonths,
} from "../lib/wrapped";

const DISMISS_PREFIX = "rateio_wrapped_dismissed_";

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function downloadWrappedPng(wrapped, userName, lang) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Deep emerald background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#081710");
  bg.addColorStop(0.5, "#0b1f15");
  bg.addColorStop(1, "#050d09");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Ambient emerald glow blobs
  const glow1 = ctx.createRadialGradient(220, 210, 20, 220, 210, 420);
  glow1.addColorStop(0, "rgba(62, 226, 126, 0.24)");
  glow1.addColorStop(1, "rgba(62, 226, 126, 0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(880, 1120, 20, 880, 1120, 460);
  glow2.addColorStop(0, "rgba(52, 211, 153, 0.2)");
  glow2.addColorStop(1, "rgba(52, 211, 153, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Outer frame border
  drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 40);
  ctx.strokeStyle = "rgba(110, 240, 158, 0.24)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Header brand + month tag
  ctx.fillStyle = "#4be889";
  ctx.font = "700 30px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillText("RATEIO · MONTHLY WRAPPED", 96, 130);

  ctx.fillStyle = "#f4fcf7";
  ctx.font = "800 68px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  const headline =
    lang === "ka"
      ? `${wrapped.monthName}, შეჯამებული`
      : `${wrapped.monthName}, graphed`;
  ctx.fillText(headline, 96, 224);

  ctx.fillStyle = "rgba(196, 222, 206, 0.78)";
  ctx.font = "500 28px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillText(`${userName} · ${wrapped.monthWithYear}`, 96, 276);

  // 3 Stat boxes
  const statBoxes = [
    [String(wrapped.total), lang === "ka" ? "სათაური" : "Titles"],
    [String(wrapped.ratedCount), lang === "ka" ? "შეფასებული" : "Rated"],
    [
      wrapped.avgRating !== null ? String(wrapped.avgRating) : "—",
      lang === "ka" ? "საშუალო ქულა" : "Avg score",
    ],
  ];
  const boxW = 280;
  const boxGap = 24;
  statBoxes.forEach(([val, label], i) => {
    const bx = 96 + i * (boxW + boxGap);
    const by = 330;
    drawRoundedRect(ctx, bx, by, boxW, 146, 24);
    ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
    ctx.fill();
    ctx.strokeStyle = "rgba(110, 240, 158, 0.18)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 54px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.fillText(val, bx + 28, by + 76);

    ctx.fillStyle = "rgba(186, 212, 196, 0.72)";
    ctx.font = "500 24px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.fillText(label, bx + 28, by + 118);
  });

  // Rating histogram card
  drawRoundedRect(ctx, 96, 514, W - 192, 336, 28);
  ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
  ctx.fill();
  ctx.strokeStyle = "rgba(110, 240, 158, 0.16)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#e8f8ee";
  ctx.font = "700 28px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillText(
    lang === "ka" ? "შეფასებების გრაფიკი (1–10)" : "Rating curve (1–10)",
    132,
    570,
  );

  const chartX = 136;
  const chartBottom = 792;
  const chartMaxH = 165;
  const barW = 60;
  const barGap = 22;
  wrapped.ratingHistogram.forEach((b, idx) => {
    const x = chartX + idx * (barW + barGap);
    const h = b.count > 0 ? Math.max(18, Math.round((b.pct / 100) * chartMaxH)) : 8;
    const y = chartBottom - h;

    drawRoundedRect(ctx, x, y, barW, h, 10);
    if (b.isPeak) {
      const grad = ctx.createLinearGradient(x, y, x, chartBottom);
      grad.addColorStop(0, "#6ef5a4");
      grad.addColorStop(1, "#16a34a");
      ctx.fillStyle = grad;
    } else if (b.count > 0) {
      ctx.fillStyle = "rgba(74, 222, 128, 0.45)";
    } else {
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    }
    ctx.fill();

    if (b.count > 0) {
      ctx.fillStyle = b.isPeak ? "#8bf7b5" : "rgba(220, 242, 228, 0.78)";
      ctx.font = "700 22px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(b.count), x + barW / 2, y - 10);
    }

    ctx.fillStyle = "rgba(180, 206, 190, 0.72)";
    ctx.font = "600 22px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(b.score), x + barW / 2, chartBottom + 32);
  });
  ctx.textAlign = "left";

  // Top picks + Persona card
  drawRoundedRect(ctx, 96, 886, W - 192, 286, 28);
  ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
  ctx.fill();
  ctx.strokeStyle = "rgba(110, 240, 158, 0.16)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#5bf097";
  ctx.font = "700 24px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillText(
    lang === "ka" ? "თვის რჩეულები" : "TOP RATED PICKS",
    132,
    938,
  );

  const picks = wrapped.topRated.slice(0, 3);
  if (picks.length) {
    picks.forEach((item, idx) => {
      const py = 992 + idx * 54;
      ctx.fillStyle = "#f4fcf7";
      ctx.font = "600 28px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
      const label = `${idx + 1}. ${item.title}`.slice(0, 36);
      ctx.fillText(label, 132, py);

      if (item.rating) {
        ctx.fillStyle = "#6ef5a4";
        ctx.font = "700 28px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(`★ ${item.rating}`, W - 132, py);
        ctx.textAlign = "left";
      }
    });
  } else {
    ctx.fillStyle = "rgba(186, 212, 196, 0.72)";
    ctx.font = "500 26px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.fillText(
      lang === "ka" ? "დაამატე შეფასებები ამ თვეში" : "Rate titles this month to highlight favorites",
      132,
      1006,
    );
  }

  // Footer persona pill + domain
  ctx.fillStyle = "#8bf7b5";
  ctx.font = "700 28px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillText(`✦ ${wrapped.persona.title}`, 96, 1244);

  ctx.fillStyle = "rgba(186, 212, 196, 0.62)";
  ctx.font = "600 24px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("rateio.demurigegia0.workers.dev", W - 96, 1244);
  ctx.textAlign = "left";

  const link = document.createElement("a");
  link.download = `rateio-wrapped-${wrapped.monthKey}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function MonthlyWrappedModal({
  open,
  onClose,
  items,
  lang,
  userName,
  user,
  activeFrameMeta,
  avatarFrame,
  initialMonthKey,
}) {
  const w = (en, ka) => (lang === "ka" ? ka : en);
  const dialogRef = useRef(null);
  const { months, defaultKey } = useMemo(() => listWrappedMonths(items), [items]);
  const [selectedMonth, setSelectedMonth] = useState(initialMonthKey || defaultKey);
  const [slide, setSlide] = useState(0);
  const [copied, setCopied] = useState(false);
  const [failedFrameSrc, setFailedFrameSrc] = useState("");

  useEffect(() => {
    if (open) {
      setSelectedMonth(initialMonthKey || defaultKey);
      setSlide(0);
      setCopied(false);
    }
  }, [open, initialMonthKey, defaultKey]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (open && dlg && !dlg.open) {
      dlg.showModal();
      dlg.querySelector(".mw-card")?.focus({ preventScroll: true });
    } else if (!open && dlg?.open) {
      dlg.close();
    }
  }, [open]);

  const wrapped = useMemo(
    () => buildMonthlyWrapped(items, selectedMonth, lang),
    [items, selectedMonth, lang],
  );

  const monthOptions = useMemo(() => {
    const list = months.map((m) => ({
      key: m.key,
      label: getMonthWithYear(m.key, lang, true),
      count: m.count,
    }));
    if (items.length > 0) {
      list.push({
        key: "all",
        label: w("All time", "ყველა დრო"),
        count: items.length,
      });
    }
    return list;
  }, [months, items.length, lang]);

  const totalSlides = 4;

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setSlide((s) => Math.min(totalSlides - 1, s + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSlide((s) => Math.max(0, s - 1));
    }
  };

  const handleCopySummary = async () => {
    const topList = wrapped.topRated
      .slice(0, 3)
      .map((item, i) => `${i + 1}. ${item.title}${item.rating ? ` (${item.rating}/10)` : ""}`)
      .join("\n");
    const text =
      lang === "ka"
        ? `RateIO · ${wrapped.monthWithYear} შეჯამება\nსათაურები: ${wrapped.total} | შეფასებული: ${wrapped.ratedCount}${wrapped.avgRating !== null ? ` | საშუალო: ${wrapped.avgRating}/10` : ""}\nპერსონა: ${wrapped.persona.title}${topList ? `\n\nრჩეულები:\n${topList}` : ""}`
        : `RateIO · ${wrapped.monthWithYear} Wrapped\nTitles: ${wrapped.total} | Rated: ${wrapped.ratedCount}${wrapped.avgRating !== null ? ` | Avg: ${wrapped.avgRating}/10` : ""}\nPersona: ${wrapped.persona.title}${topList ? `\n\nTop Picks:\n${topList}` : ""}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      className="mw-dlg"
      aria-labelledby="mwTitle"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="mw-card" tabIndex={-1}>
        <div className="mw-progress" role="tablist" aria-label={w("Wrapped slides", "შეჯამების სლაიდები")}>
          {[0, 1, 2, 3].map((idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={slide === idx}
              aria-label={`${w("Slide", "სლაიდი")} ${idx + 1}`}
              className={`mw-prog-seg${idx <= slide ? " filled" : ""}${idx === slide ? " active" : ""}`}
              onClick={() => setSlide(idx)}
            />
          ))}
        </div>

        <div className="mw-top">
          <div className="mw-month-strip" role="group" aria-label={w("Select month", "აირჩიე თვე")}>
            {monthOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className={`mw-month-pill${selectedMonth === opt.key ? " active" : ""}`}
                onClick={() => setSelectedMonth(opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="p-custom-icon-btn"
            aria-label={w("Close", "დახურვა")}
            onClick={onClose}
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="mw-stage">
          {slide === 0 && (
            <div className="mw-slide">
              <div className="mw-slide-head">
                <span className="mw-eyebrow">
                  <Icon name="spark" size={13} />
                  {w("Monthly Wrapped", "თვის შეჯამება")} · {wrapped.monthWithYear}
                </span>
                <h3 id="mwTitle">
                  {selectedMonth === "all"
                    ? w("Your entire story, graphed", "შენი სრული ისტორია")
                    : lang === "ka"
                      ? `შენი ${wrapped.monthName}, შეჯამებული`
                      : `Your ${wrapped.monthName}, graphed`}
                </h3>
                <p>
                  {selectedMonth === "all"
                    ? w(
                        "Every movie, anime, and series across your entire RateIO journey.",
                        "ყველა ფილმი, ანიმე და სერიალი შენი RateIO-ს სრული ისტორიიდან.",
                      )
                    : wrapped.isFallbackAll
                    ? w(
                        "Showing your collection story while new monthly ratings accumulate.",
                        "ნაჩვენებია შენი კოლექციის სრული სურათი, სანამ ახალი თვის შეფასებები დაგროვდება.",
                      )
                    : w(
                        "Every movie, anime, and series you logged or rated this month.",
                        "ყველა ფილმი, ანიმე და სერიალი, რაც ამ თვეში შეაფასე ან მონიშნე.",
                      )}
                </p>
              </div>

              <div className="mw-kpi-row">
                <div className="mw-kpi">
                  <b>{wrapped.total}</b>
                  <span>{w("Titles logged", "სათაური")}</span>
                </div>
                <div className="mw-kpi">
                  <b>{wrapped.ratedCount}</b>
                  <span>{w("Rated", "შეფასებული")}</span>
                </div>
                <div className="mw-kpi accent">
                  <b>{wrapped.avgRating !== null ? wrapped.avgRating : "—"}</b>
                  <span>{w("Avg rating", "საშუალო ქულა")}</span>
                </div>
              </div>

              <div className="mw-graph-box">
                <div className="mw-graph-head">
                  <span>{w("Rating distribution (1–10)", "შეფასებების გრაფიკი (1–10)")}</span>
                  {wrapped.peakScore && (
                    <strong>
                      {w("Most given:", "ყველაზე ხშირი:")} {wrapped.peakScore}/10
                    </strong>
                  )}
                </div>
                <div className="mw-bars" key={selectedMonth} role="img" aria-label={w("Monthly rating bar chart", "თვის შეფასებების გრაფიკი")}>
                  {wrapped.ratingHistogram.map((b) => (
                    <div className={`mw-bar-col${b.isPeak ? " peak" : ""}`} key={b.score}>
                      <span className="mw-bar-count">{b.count > 0 ? b.count : ""}</span>
                      <div className="mw-bar-track">
                        <div
                          className="mw-bar-fill"
                          style={{
                            height: b.count > 0 ? `${Math.max(14, b.pct)}%` : "6%",
                            opacity: b.count > 0 ? 1 : 0.18,
                          }}
                        />
                      </div>
                      <span className="mw-bar-label">{b.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {slide === 1 && (
            <div className="mw-slide">
              <div className="mw-slide-head">
                <span className="mw-eyebrow">
                  <Icon name="crownFill" size={13} />
                  {w("Standout Favorites", "თვის რჩეულები")} · {wrapped.monthWithYear}
                </span>
                <h3 id="mwTitle">
                  {selectedMonth === "all"
                    ? w("All-time top picks", "ყველა დროის რჩეულები")
                    : w(`Top picks of ${wrapped.monthName}`, `${wrapped.monthName} — საუკეთესოები`)}
                </h3>
                <p>
                  {w(
                    "The titles that defined your screen time this month.",
                    "სათაურები, რომლებმაც ამ თვეში ყველაზე დიდი შთაბეჭდილება დატოვა.",
                  )}
                </p>
              </div>

              {wrapped.topRated.length > 0 ? (
                <div className="mw-picks-layout">
                  {wrapped.heroTitle && (
                    <div className="mw-hero-pick">
                      <div className="mw-hero-poster">
                        {wrapped.heroTitle.poster ? (
                          <img
                            src={upgradeTmdbImage(wrapped.heroTitle.poster, "w500")}
                            alt=""
                          />
                        ) : (
                          <div className="mw-poster-empty">
                            <Icon name="film" size={32} />
                          </div>
                        )}
                        <span className="mw-rank-badge">#1</span>
                      </div>
                      <div className="mw-hero-meta">
                        <span className="mw-kind-chip">
                          {wrapped.heroTitle.kind === "Anime"
                            ? w("Anime", "ანიმე")
                            : wrapped.heroTitle.kind === "Series"
                              ? w("Series", "სერიალი")
                              : w("Movie", "ფილმი")}
                          {wrapped.heroTitle.year ? ` · ${wrapped.heroTitle.year}` : ""}
                        </span>
                        <h4>{wrapped.heroTitle.title}</h4>
                        {wrapped.heroTitle.rating ? (
                          <div className="mw-hero-score">
                            ★ {wrapped.heroTitle.rating} <span>/ 10</span>
                          </div>
                        ) : (
                          <div className="mw-hero-score muted">
                            {w("Logged this month", "დაემატა ამ თვეში")}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {wrapped.topRated.length > 1 && (
                    <div className="mw-runners">
                      {wrapped.topRated.slice(1).map((item, idx) => (
                        <div className="mw-runner" key={item.id || item.title}>
                          <span className="mw-runner-rank">#{idx + 2}</span>
                          {item.poster ? (
                            <img
                              src={upgradeTmdbImage(item.poster, "w185")}
                              alt=""
                              className="mw-runner-poster"
                            />
                          ) : (
                            <span className="mw-runner-poster empty">
                              <Icon name="film" size={16} />
                            </span>
                          )}
                          <div className="mw-runner-info">
                            <strong>{item.title}</strong>
                            <span>
                              {item.kind === "Anime"
                                ? w("Anime", "ანიმე")
                                : item.kind === "Series"
                                  ? w("Series", "სერიალი")
                                  : w("Movie", "ფილმი")}
                              {item.year ? ` · ${item.year}` : ""}
                            </span>
                          </div>
                          {item.rating && (
                            <span className="mw-runner-score">★ {item.rating}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mw-empty-box">
                  <Icon name="spark" size={28} />
                  <p>
                    {w(
                      "Rate or mark titles as watched this month to see your podium here.",
                      "შეაფასე ან მონიშნე ფილმები ამ თვეში და აქ შენი ტოპ სია გამოჩნდება.",
                    )}
                  </p>
                </div>
              )}
            </div>
          )}

          {slide === 2 && (
            <div className="mw-slide">
              <div className="mw-slide-head">
                <span className="mw-eyebrow">
                  <Icon name="spark" size={13} />
                  {w("Taste & Persona", "გემოვნება და სტილი")} · {wrapped.monthWithYear}
                </span>
                <h3 id="mwTitle">{wrapped.persona.title}</h3>
                <p>{wrapped.persona.subtitle}</p>
              </div>

              <div className="mw-taste-grid">
                <div className="mw-taste-card">
                  <h4>{w("Format breakdown", "ფორმატების განაწილება")}</h4>
                  <div className="mw-kind-bars">
                    {wrapped.byKind.map((k) => (
                      <div className="mw-kind-row" key={k.kind}>
                        <div className="mw-kind-top">
                          <span>{k.label}</span>
                          <strong>
                            {k.count} · {k.pct}%
                          </strong>
                        </div>
                        <div className="mw-kind-track">
                          <span style={{ width: `${k.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mw-taste-card">
                  <h4>{w("Monthly rhythm", "თვის რიტმი")}</h4>
                  <div className="mw-week-bars" key={selectedMonth}>
                    {wrapped.weeks.map((wk) => (
                      <div className="mw-week-col" key={wk.label}>
                        <span className="mw-week-val">{wk.count || ""}</span>
                        <div className="mw-week-track">
                          <span
                            style={{
                              height: wk.count > 0 ? `${Math.max(16, wk.pct)}%` : "8%",
                              opacity: wk.count > 0 ? 1 : 0.2,
                            }}
                          />
                        </div>
                        <span className="mw-week-lbl">{wk.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mw-rhythm-foot">
                    <span>{w("Watched", "ნანახი")}: <b>{wrapped.watchedCount}</b></span>
                    {wrapped.episodesLogged > 0 && (
                      <span>{w("Episodes", "სერია")}: <b>{wrapped.episodesLogged}</b></span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {slide === 3 && (
            <div className="mw-slide">
              <div className="mw-slide-head">
                <span className="mw-eyebrow">
                  <Icon name="spark" size={13} />
                  {w("Ready to share", "გასაზიარებელი ბარათი")}
                </span>
                <h3 id="mwTitle">
                  {w("Share your monthly story", "გააზიარე შენი თვის ისტორია")}
                </h3>
                <p>
                  {w(
                    "Download a clean PNG card or copy your monthly stats.",
                    "ჩამოტვირთე გამზადებული PNG ბარათი ან დააკოპირე ტექსტური შეჯამება.",
                  )}
                </p>
              </div>

              <div className="mw-share-card">
                <div className="mw-share-head">
                  <div className="mw-share-user">
                    <span
                      className={`mw-share-avatar${activeFrameMeta?.image && failedFrameSrc !== activeFrameMeta.image ? " is-art-frame" : avatarFrame !== "none" && !activeFrameMeta?.image ? ` avatar-frame-${avatarFrame}` : ""}`}
                    >
                      <span className="p-avatar-inner">
                        <ProfileAvatar
                          user={user}
                          fallback={user ? userName.charAt(0).toUpperCase() : "R"}
                        />
                      </span>
                      {activeFrameMeta?.image && failedFrameSrc !== activeFrameMeta.image && (
                        <img
                          className="avatar-art-frame"
                          src={activeFrameMeta.image}
                          alt=""
                          aria-hidden="true"
                          onError={() => setFailedFrameSrc(activeFrameMeta.image)}
                        />
                      )}
                    </span>
                    <div>
                      <strong>{userName}</strong>
                      <span>{wrapped.monthWithYear}</span>
                    </div>
                  </div>
                  <span className="mw-share-badge">RateIO Wrapped</span>
                </div>

                <div className="mw-share-metrics">
                  <div>
                    <b>{wrapped.total}</b>
                    <span>{w("Titles", "სათაური")}</span>
                  </div>
                  <div>
                    <b>{wrapped.ratedCount}</b>
                    <span>{w("Rated", "შეფასებული")}</span>
                  </div>
                  <div>
                    <b>{wrapped.avgRating !== null ? wrapped.avgRating : "—"}</b>
                    <span>{w("Avg", "საშუალო")}</span>
                  </div>
                </div>

                <div className="mw-mini-bars" key={selectedMonth} aria-hidden="true">
                  {wrapped.ratingHistogram.map((b) => (
                    <span
                      key={b.score}
                      className={b.isPeak ? "peak" : ""}
                      style={{
                        height: b.count > 0 ? `${Math.max(18, b.pct)}%` : "8%",
                        opacity: b.count > 0 ? 1 : 0.2,
                      }}
                    />
                  ))}
                </div>

                <div className="mw-share-foot">
                  <span>✦ {wrapped.persona.title}</span>
                  {wrapped.heroTitle && (
                    <strong>
                      #1 {wrapped.heroTitle.title}
                    </strong>
                  )}
                </div>
              </div>

              <div className="mw-share-actions">
                <button
                  type="button"
                  className="mw-btn-primary"
                  onClick={() => downloadWrappedPng(wrapped, userName, lang)}
                >
                  <Icon name="download" size={16} />
                  {w("Download PNG card", "PNG ბარათის გადმოწერა")}
                </button>
                <button
                  type="button"
                  className="mw-btn-secondary"
                  onClick={handleCopySummary}
                >
                  <Icon name={copied ? "check" : "copy"} size={15} />
                  {copied
                    ? w("Copied!", "დაკოპირდა!")
                    : w("Copy summary", "შეჯამების კოპირება")}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mw-nav">
          <button
            type="button"
            className="mw-nav-btn"
            disabled={slide === 0}
            onClick={() => setSlide((s) => Math.max(0, s - 1))}
          >
            <Icon name="chevronLeft" size={16} />
            {w("Previous", "წინა")}
          </button>
          <span className="mw-slide-count">
            {slide + 1} / {totalSlides}
          </span>
          {slide < totalSlides - 1 ? (
            <button
              type="button"
              className="mw-nav-btn mw-nav-primary"
              onClick={() => setSlide((s) => Math.min(totalSlides - 1, s + 1))}
            >
              {w("Next", "შემდეგი")}
              <Icon name="arrow" size={15} />
            </button>
          ) : (
            <button
              type="button"
              className="mw-nav-btn mw-nav-primary"
              onClick={onClose}
            >
              {w("Done", "დასრულება")}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default function MonthlyWrappedBanner({
  items,
  lang,
  userName,
  user,
  activeFrameMeta,
  avatarFrame,
}) {
  const w = (en, ka) => (lang === "ka" ? ka : en);
  const { defaultKey } = useMemo(() => listWrappedMonths(items), [items]);
  const wrapped = useMemo(
    () => buildMonthlyWrapped(items, defaultKey, lang),
    [items, defaultKey, lang],
  );
  const [dismissed, setDismissed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      setDismissed(
        window.localStorage.getItem(`${DISMISS_PREFIX}${defaultKey}`) === "1",
      );
    } catch {
      setDismissed(false);
    }
  }, [defaultKey]);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(`${DISMISS_PREFIX}${defaultKey}`, "1");
    } catch {}
  };

  return (
    <>
      {!dismissed && (
        <section
          className="mw-banner"
          aria-label={w("Monthly wrapped", "თვის შეჯამება")}
        >
          <div className="mw-banner-copy">
            <h3>
              {lang === "ka"
                ? `შენი ${wrapped.monthName}, შეჯამებული`
                : `Your ${wrapped.monthName}, graphed`}
            </h3>
            <p>
              {w(
                "Every title you rated this month, in one story you can share",
                "ყველა ფილმი, სერიალი და ანიმე, რაც ამ თვეში შეაფასე — ერთ გასაზიარებელ ისტორიაში",
              )}
            </p>
          </div>
          <div className="mw-banner-actions">
            <button
              type="button"
              className="mw-open-btn"
              onClick={() => setOpen(true)}
            >
              {w("Open wrapped", "შეჯამების ნახვა")}
            </button>
            <button
              type="button"
              className="mw-dismiss-btn"
              aria-label={w("Dismiss", "დამალვა")}
              onClick={handleDismiss}
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        </section>
      )}
      <MonthlyWrappedModal
        open={open}
        onClose={() => setOpen(false)}
        items={items}
        lang={lang}
        userName={userName}
        user={user}
        activeFrameMeta={activeFrameMeta}
        avatarFrame={avatarFrame}
        initialMonthKey={defaultKey}
      />
    </>
  );
}
