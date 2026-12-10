"use client";
import { shouldShowAds } from "../lib/premium";

// Pre-wired ad container: stays completely hidden until ADS_ENABLED is enabled
// after public launch, and automatically hides for Premium members.
export default function AdSlot({ user, slot = "banner", lang = "en" }) {
  if (!shouldShowAds(user)) return null;
  return (
    <aside
      className={`ad-slot ad-slot-${slot}`}
      aria-label={lang === "ka" ? "რეკლამა" : "Advertisement"}
      data-ad-slot={slot}
    />
  );
}
