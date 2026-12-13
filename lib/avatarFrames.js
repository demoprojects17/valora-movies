export const AVATAR_FRAME_KEY = "rateio_avatar_frame";

export const AVATAR_FRAMES = [
  {
    id: "none",
    en: "No frame",
    ka: "ჩარჩოს გარეშე",
    accent: "rgba(180, 200, 188, 0.32)",
  },
  {
    id: "emerald",
    en: "Emerald Glow",
    ka: "ზურმუხტი",
    accent: "#3ee27e",
  },
  {
    id: "gold",
    en: "Cinema Gold",
    ka: "ოქროს კინო",
    accent: "#f5c451",
  },
  {
    id: "cyber",
    en: "Cyber Neon",
    ka: "კიბერ ნეონი",
    accent: "#38bdf8",
  },
  {
    id: "crimson",
    en: "Royal Flame",
    ka: "სამეფო ცეცხლი",
    accent: "#fb7185",
  },
  {
    id: "sapphire",
    en: "Midnight Aura",
    ka: "საფირონი",
    accent: "#60a5fa",
  },
  {
    id: "prism",
    en: "Prism Holo",
    ka: "პრიზმა",
    accent: "#c084fc",
  },
  {
    id: "sunset",
    en: "Sunset Ember",
    ka: "მზის ჩასვლა",
    accent: "#fb923c",
  },
  {
    id: "frost",
    en: "Frost Silver",
    ka: "ვერცხლის ყინული",
    accent: "#e2e8f0",
  },
];

export const VALID_FRAME_IDS = new Set(AVATAR_FRAMES.map((f) => f.id));

export function normalizeFrameId(id) {
  return typeof id === "string" && VALID_FRAME_IDS.has(id) ? id : "none";
}

export function readStoredAvatarFrame(user) {
  const fromUser = user?.user_metadata?.avatar_frame;
  if (fromUser && VALID_FRAME_IDS.has(fromUser)) return fromUser;
  if (typeof window !== "undefined") {
    try {
      const local = window.localStorage.getItem(AVATAR_FRAME_KEY);
      if (local && VALID_FRAME_IDS.has(local)) return local;
    } catch {}
  }
  return "none";
}

export function writeLocalAvatarFrame(frameId) {
  const clean = normalizeFrameId(frameId);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(AVATAR_FRAME_KEY, clean);
      window.dispatchEvent(
        new CustomEvent("rateio-frame-change", { detail: clean }),
      );
    } catch {}
  }
  return clean;
}
