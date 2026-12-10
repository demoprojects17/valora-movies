"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { PREMIUM_PLANS } from "../lib/premium";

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
  const [selectedPlan, setSelectedPlan] = useState("yearly");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const perks = [
    {
      icon: "wand",
      title: w("AI Taste Recommender", "AI ფილმებისა და ანიმეების მრჩეველი"),
      desc: w(
        "Analyzes your saved movies, anime, series & ratings to recommend exact new matches.",
        "აანალიზებს შენს შენახულ ფილმებს, ანიმეებს, სერიალებსა და შეფასებებს და გირჩევს ზუსტ ახალ სათაურებს.",
      ),
    },
    {
      icon: "sparkles",
      title: w("100% Ad-Free Experience", "სრულიად რეკლამების გარეშე"),
      desc: w(
        "Browse, rate and track your collection with zero banners or interruptions.",
        "დაათვალიერე და შეაფასე კოლექცია ყოველგვარი რეკლამებისა და შეფერხების გარეშე.",
      ),
    },
    {
      icon: "crownFill",
      title: w("Premium Profile Badge", "პრემიუმ ბეჯი პროფილზე"),
      desc: w(
        "Stand out with an emerald Premium crown on your cabinet and settings profile.",
        "გამორჩეული ზურმუხტისფერი Premium გვირგვინი შენს კაბინეტსა და პროფილზე.",
      ),
    },
    {
      icon: "flame",
      title: w("Early Access to New Features", "ადრეული წვდომა ახალ ფუნქციებზე"),
      desc: w(
        "First access to upcoming smart lists, deeper taste stats, and custom themes.",
        "პირველი წვდომა ჭკვიან სიებზე, დეტალურ სტატისტიკასა და ახალ თემებზე.",
      ),
    },
  ];

  const activePlan =
    PREMIUM_PLANS.find((p) => p.id === selectedPlan) || PREMIUM_PLANS[1];

  function handleUpgrade() {
    if (isPremium) {
      onClose();
      onOpenAiFinder?.();
      return;
    }
    if (!user) {
      onClose();
      onSignIn?.();
      return;
    }
    setNotice(
      w(
        `You selected ${activePlan.titleEn} (${activePlan.price} ${activePlan.periodEn}). Online checkout is launching soon — stay tuned!`,
        `არჩეულია ${activePlan.titleKa} გეგმა (${activePlan.price} ${activePlan.periodKa}). ონლაინ გადახდა მალე ჩაირთვება!`,
      ),
    );
  }

  return (
    <dialog
      ref={dialogRef}
      id="premiumDlg"
      className="premium-modal"
      onCancel={(e) => {
        e.preventDefault();
        setNotice("");
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setNotice("");
          onClose();
        }
      }}
    >
      <div className="pm-shell">
        <button
          type="button"
          className="pm-close"
          aria-label={w("Close", "დახურვა")}
          onClick={() => {
            setNotice("");
            onClose();
          }}
        >
          <Icon name="close" size={18} />
        </button>

        <div className="pm-hero">
          <span className="pm-crown" aria-hidden="true">
            <Icon name="crownFill" size={26} />
          </span>
          <span className="pm-eyebrow">
            {isPremium
              ? w("ACTIVE MEMBERSHIP", "აქტიური გამოწერა")
              : w("RATEIO PREMIUM", "RATEIO პრემიუმი")}
          </span>
          <h2>
            {isPremium
              ? w("You have RateIO Premium", "შენ გაქვს RateIO Premium")
              : w("Unlock AI Discovery & Ad-Free", "გახსენი AI მრჩეველი და რეკლამების გარეშე რეჟიმი")}
          </h2>
          <p>
            {isPremium
              ? w(
                  "All Premium features — including AI Taste Recommender and ad-free browsing — are unlocked on your account.",
                  "ყველა Premium ფუნქცია — მათ შორის AI მრჩეველი და რეკლამების გარეშე რეჟიმი — აქტიურია შენს ანგარიშზე.",
                )
              : w(
                  "Let AI analyze your movie, anime & series taste and enjoy RateIO without ads.",
                  "მიეცი AI-ს საშუალება გააანალიზოს შენი ფილმების, ანიმეების და სერიალების გემოვნება და გამოიყენე RateIO რეკლამების გარეშე.",
                )}
          </p>
        </div>

        <div className="pm-plans" role="radiogroup" aria-label={w("Choose plan", "აირჩიე გეგმა")}>
          {PREMIUM_PLANS.map((plan) => {
            const active = selectedPlan === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`pm-plan${active ? " active" : ""}${plan.featured ? " featured" : ""}`}
                onClick={() => {
                  setSelectedPlan(plan.id);
                  setNotice("");
                }}
              >
                <div className="pm-plan-top">
                  <strong>{w(plan.titleEn, plan.titleKa)}</strong>
                  {plan.badgeEn && (
                    <span className="pm-plan-badge">
                      {w(plan.badgeEn, plan.badgeKa)}
                    </span>
                  )}
                </div>
                <div className="pm-plan-price">
                  <b>{plan.price}</b>
                  <span>{w(plan.periodEn, plan.periodKa)}</span>
                </div>
                <small>{w(plan.noteEn, plan.noteKa)}</small>
              </button>
            );
          })}
        </div>

        <ul className="pm-perks">
          {perks.map((perk) => (
            <li key={perk.title}>
              <span className="pm-perk-icon" aria-hidden="true">
                <Icon name={perk.icon} size={17} />
              </span>
              <div>
                <strong>{perk.title}</strong>
                <span>{perk.desc}</span>
              </div>
            </li>
          ))}
        </ul>

        {notice && (
          <p className="pm-notice" role="status">
            {notice}
          </p>
        )}

        <div className="pm-actions">
          <button type="button" className="pm-cta" onClick={handleUpgrade}>
            <Icon name={isPremium ? "wand" : "crownFill"} size={17} />
            <span>
              {isPremium
                ? w("Open AI Recommender", "გახსენი AI მრჩეველი")
                : !user
                  ? w("Sign in to Upgrade", "შედი გასააქტიურებლად")
                  : w(
                      `Continue with ${activePlan.titleEn} · ${activePlan.price}`,
                      `გაგრძელება · ${activePlan.price} ${activePlan.periodKa}`,
                    )}
            </span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
