"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

export default function PremiumModal({
  open,
  onClose,
  lang,
  user,
  isPremium,
  onSignIn,
  onOpenAiFinder,
}) {
  const w = (en, ka) => (lang === "ka" ? ka : en);
  const dialogRef = useRef(null);
  const [billing, setBilling] = useState("yearly");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  function closeModal() {
    setNotice("");
    onClose();
  }

  function handleSelect(planId) {
    if (planId === "free") {
      if (!user) {
        closeModal();
        onSignIn?.();
        return;
      }
      closeModal();
      return;
    }
    if (planId === "premium" && isPremium) {
      closeModal();
      onOpenAiFinder?.();
      return;
    }
    if (!user) {
      closeModal();
      onSignIn?.();
      return;
    }
    if (planId === "lifetime") {
      setNotice(
        w(
          "Lifetime VIP ($49 one-time) selected. Online checkout is launching soon!",
          "არჩეულია სამუდამო VIP ($49 ერთჯერადად). ონლაინ გადახდა მალე ჩაირთვება!",
        ),
      );
      return;
    }
    setNotice(
      billing === "yearly"
        ? w(
            "Premium Yearly ($24.99/year · $2.08/mo) selected. Online checkout is launching soon!",
            "არჩეულია წლიური Premium ($24.99/წელი · $2.08/თვე). ონლაინ გადახდა მალე ჩაირთვება!",
          )
        : w(
            "Premium Monthly ($2.99/month) selected. Online checkout is launching soon!",
            "არჩეულია თვიური Premium ($2.99/თვე). ონლაინ გადახდა მალე ჩაირთვება!",
          ),
    );
  }

  const isYearly = billing === "yearly";

  return (
    <dialog
      ref={dialogRef}
      id="premiumDlg"
      className="premium-modal"
      onCancel={(e) => {
        e.preventDefault();
        closeModal();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="pm-stage">
        <button
          type="button"
          className="pm-close"
          aria-label={w("Close", "დახურვა")}
          onClick={closeModal}
        >
          <Icon name="close" size={18} />
        </button>

        <header className="pm-header">
          <h2>{w("Choose a plan", "აირჩიე გეგმა")}</h2>
          <p>{w("Plans", "გეგმები")}</p>
        </header>

        <div className="pm-grid">
          {/* Card 1: Free */}
          <article className="pm-card">
            <div className="pm-card-top">
              <div>
                <h3>{w("Free", "უფასო")}</h3>
                <p className="pm-card-sub">
                  {w("For everyday movie tracking", "ყოველდღიური კოლექციისთვის")}
                </p>
              </div>
            </div>

            <div className="pm-price-line">
              <b>$0</b>
              <span>{w("per month", "თვეში")}</span>
            </div>

            <div className="pm-quota-box">
              <div className="pm-quota-row">
                <span className="pm-quota-left">
                  <Icon name="grid" size={15} />
                  <strong>{w("Unlimited", "ულიმიტო")}</strong>
                </span>
                <span className="pm-quota-right">
                  {w("saved titles", "შენახული სათაური")}
                </span>
              </div>
            </div>

            <ul className="pm-list">
              <li>
                <Icon name="check" size={15} />
                <span>
                  {w(
                    "Track movies, anime & series",
                    "ფილმების, ანიმეების და სერიალების აღრიცხვა",
                  )}
                </span>
              </li>
              <li>
                <Icon name="check" size={15} />
                <span>
                  {w(
                    "Half-star ratings & episode progress",
                    "ნახევარი ვარსკვლავის შეფასება და სერიების პროგრესი",
                  )}
                </span>
              </li>
              <li>
                <Icon name="check" size={15} />
                <span>
                  {w(
                    "Cloud sync across all devices",
                    "ღრუბლოვანი სინქრონიზაცია ყველა მოწყობილობაზე",
                  )}
                </span>
              </li>
            </ul>

            <button
              type="button"
              className="pm-btn pm-btn-muted"
              onClick={() => handleSelect("free")}
            >
              {!user
                ? w("Get Free", "დაიწყე უფასოდ")
                : !isPremium
                  ? w("Current plan", "მიმდინარე გეგმა")
                  : w("Included", "ჩართულია")}
            </button>
          </article>

          {/* Card 2: Featured Premium (Middle Highlighted Card) */}
          <article className="pm-card featured">
            <div className="pm-card-top">
              <div>
                <h3>{w("Premium", "პრემიუმი")}</h3>
                <p className="pm-card-sub">
                  {w(
                    "For AI recommendations & ad-free browsing",
                    "AI მრჩეველი და რეკლამების გარეშე რეჟიმი",
                  )}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isYearly}
                className={`pm-toggle${isYearly ? " on" : ""}`}
                onClick={() => {
                  setBilling(isYearly ? "monthly" : "yearly");
                  setNotice("");
                }}
              >
                <span>{w("Yearly", "წლიური")}</span>
                <i className="pm-switch-track" aria-hidden="true">
                  <em className="pm-switch-thumb" />
                </i>
              </button>
            </div>

            <div className="pm-price-line">
              <b>{isYearly ? "$2.08" : "$2.99"}</b>
              <span>{w("per month", "თვეში")}</span>
            </div>

            <div className="pm-quota-box dual">
              <button
                type="button"
                className={`pm-quota-row selectable${!isYearly ? " active" : ""}`}
                onClick={() => {
                  setBilling("monthly");
                  setNotice("");
                }}
              >
                <span className="pm-quota-left">
                  <Icon name="sparkles" size={15} />
                  <strong>$2.99</strong>
                </span>
                <span className="pm-quota-right">
                  {w("billed monthly", "თვიური გადახდა")}
                </span>
              </button>
              <button
                type="button"
                className={`pm-quota-row selectable${isYearly ? " active" : ""}`}
                onClick={() => {
                  setBilling("yearly");
                  setNotice("");
                }}
              >
                <span className="pm-quota-left">
                  <Icon name="crownFill" size={15} />
                  <strong>$24.99</strong>
                  <span className="pm-best-pill">
                    {w("Best value", "საუკეთესო")}
                  </span>
                </span>
                <span className="pm-quota-right">
                  {w("billed yearly", "წლიური · -30%")}
                </span>
              </button>
            </div>

            <p className="pm-plus-label">
              {w("Everything in Free, plus:", "ყველაფერი უფასოდან, პლუს:")}
            </p>
            <ul className="pm-list">
              <li>
                <Icon name="check" size={15} />
                <span>
                  {w(
                    "AI Taste Finder (analyzes your entire library)",
                    "AI ფილმებისა და ანიმეების მრჩეველი (სრული ანალიზი)",
                  )}
                </span>
              </li>
              <li>
                <Icon name="check" size={15} />
                <span>
                  {w(
                    "100% ad-free experience everywhere",
                    "სრულიად რეკლამების გარეშე გამოცდილება",
                  )}
                </span>
              </li>
              <li>
                <Icon name="check" size={15} />
                <span>
                  {w(
                    "Glowing emerald crown above your avatar",
                    "მწვანე მანათობელი გვირგვინი პროფილის თავზე",
                  )}
                </span>
              </li>
            </ul>

            <button
              type="button"
              className="pm-btn pm-btn-green"
              onClick={() => handleSelect("premium")}
            >
              {isPremium
                ? w("Open AI Finder", "გახსენი AI მრჩეველი")
                : w("Get Premium", "გახდი Premium")}
            </button>
          </article>

          {/* Card 3: Lifetime VIP */}
          <article className="pm-card">
            <div className="pm-card-top">
              <div>
                <h3>{w("Lifetime", "სამუდამო")}</h3>
                <p className="pm-card-sub">
                  {w(
                    "Master your cinema library forever with a single one-time payment",
                    "ერთჯერადი გადახდა — ყველა Premium და AI ფუნქცია სამუდამოდ",
                  )}
                </p>
              </div>
            </div>

            <div className="pm-price-line">
              <b>$49</b>
              <span>{w("one-time", "ერთჯერადად")}</span>
            </div>

            <div className="pm-spacer" />

            <ul className="pm-list">
              <li>
                <Icon name="check" size={15} />
                <span>
                  {w(
                    "All Premium & Gemini AI features forever",
                    "ყველა Premium და Gemini AI ფუნქცია სამუდამოდ",
                  )}
                </span>
              </li>
              <li>
                <Icon name="check" size={15} />
                <span>
                  {w(
                    "Zero recurring monthly subscriptions",
                    "ყოველთვიური გადასახადის გარეშე",
                  )}
                </span>
              </li>
              <li>
                <Icon name="check" size={15} />
                <span>
                  {w(
                    "Early access to upcoming custom themes",
                    "ადრეული წვდომა ახალ თემებსა და ფუნქციებზე",
                  )}
                </span>
              </li>
              <li>
                <Icon name="check" size={15} />
                <span>
                  {w(
                    "Priority founder support & crown badge",
                    "პრიორიტეტული მხარდაჭერა და გვირგვინის ბეჯი",
                  )}
                </span>
              </li>
            </ul>

            <button
              type="button"
              className="pm-btn pm-btn-muted"
              onClick={() => handleSelect("lifetime")}
            >
              {w("Get Lifetime", "სამუდამო წვდომა")}
            </button>
          </article>
        </div>

        {notice && (
          <p className="pm-notice" role="status">
            {notice}
          </p>
        )}
      </div>
    </dialog>
  );
}
