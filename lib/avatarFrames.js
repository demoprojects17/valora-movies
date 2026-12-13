export const AVATAR_FRAME_KEY = "rateio_avatar_frame";

export const AVATAR_FRAMES = [
  {
    id: "none",
    en: "No frame",
    ka: "ჩარჩოს გარეშე",
    accent: "rgba(180, 200, 188, 0.32)",
    premium: false,
  },
  {
    id: "emerald",
    en: "Emerald Glow",
    ka: "ზურმუხტი",
    accent: "#3ee27e",
    premium: false,
  },
  {
    id: "gold",
    en: "Cinema Gold",
    ka: "ოქროს კინო",
    accent: "#f5c451",
    premium: false,
  },
  {
    id: "cyber",
    en: "Cyber Neon",
    ka: "კიბერ ნეონი",
    accent: "#38bdf8",
    premium: false,
  },
  {
    id: "crimson",
    en: "Royal Flame",
    ka: "სამეფო ცეცხლი",
    accent: "#fb7185",
    premium: false,
  },
  {
    id: "sapphire",
    en: "Midnight Aura",
    ka: "საფირონი",
    accent: "#60a5fa",
    premium: false,
  },
  {
    id: "prism",
    en: "Prism Holo",
    ka: "პრიზმა",
    accent: "#c084fc",
    premium: false,
  },
  {
    id: "sunset",
    en: "Sunset Ember",
    ka: "მზის ჩასვლა",
    accent: "#fb923c",
    premium: false,
  },
  {
    id: "frost",
    en: "Frost Silver",
    ka: "ვერცხლის ყინული",
    accent: "#e2e8f0",
    premium: false,
  },
];

export const PREMIUM_ART_FRAMES = [
  {
    id: "royal-crown",
    en: "Royal Crown",
    ka: "სამეფო გვირგვინი",
    image: "/frames/royal-crown.png",
    premium: true,
  },
  {
    id: "starlight-gold",
    en: "Starlight Gold",
    ka: "ოქროს ვარსკვლავი",
    image: "/frames/starlight-gold.png",
    premium: true,
  },
  {
    id: "volt-surge",
    en: "Volt Surge",
    ka: "ელვის მუხტი",
    image: "/frames/volt-surge.png",
    premium: true,
  },
  {
    id: "diamond-prism",
    en: "Diamond Prism",
    ka: "ბრილიანტი",
    image: "/frames/diamond-prism.png",
    premium: true,
  },
  {
    id: "emperor-laurel",
    en: "Cinema Emperor",
    ka: "კინო იმპერატორი",
    image: "/frames/emperor-laurel.png",
    premium: true,
  },
  {
    id: "storm-wings",
    en: "Storm Wings",
    ka: "ქარიშხლის ფრთები",
    image: "/frames/storm-wings.png",
    premium: true,
  },
  {
    id: "emerald-sovereign",
    en: "Emerald Sovereign",
    ka: "ზურმუხტის გვირგვინი",
    image: "/frames/emerald-sovereign.png",
    premium: true,
  },
  {
    id: "crimson-phoenix",
    en: "Crimson Phoenix",
    ka: "ცეცხლოვანი ფენიქსი",
    image: "/frames/crimson-phoenix.png",
    premium: true,
  },
  {
    id: "sakura-eclipse",
    en: "Sakura Eclipse",
    ka: "საკურას მთვარე",
    image: "/frames/sakura-eclipse.png",
    premium: true,
  },
  {
    id: "arctic-frost",
    en: "Arctic Frost",
    ka: "ყინულის კრისტალი",
    image: "/frames/arctic-frost.png",
    premium: true,
  },
  {
    id: "obsidian-gold",
    en: "Obsidian Gold",
    ka: "ობსიდიანის ოქრო",
    image: "/frames/obsidian-gold.png",
    premium: true,
  },
  {
    id: "nebula-nova",
    en: "Nebula Nova",
    ka: "ნებულას ვარსკვლავი",
    image: "/frames/nebula-nova.png",
    premium: true,
  },
];

export const ALL_AVATAR_FRAMES = [...AVATAR_FRAMES, ...PREMIUM_ART_FRAMES];
export const VALID_FRAME_IDS = new Set(ALL_AVATAR_FRAMES.map((f) => f.id));

export function getAvatarFrameMeta(id) {
  return ALL_AVATAR_FRAMES.find((f) => f.id === id) || AVATAR_FRAMES[0];
}

export function isPremiumFrame(id) {
  return Boolean(getAvatarFrameMeta(id)?.premium);
}

export function normalizeFrameId(id) {
  return typeof id === "string" && VALID_FRAME_IDS.has(id) ? id : "none";
}

export function readStoredAvatarFrame(user, isPremium = false) {
  const pick = (candidate) => {
    if (!candidate || !VALID_FRAME_IDS.has(candidate)) return null;
    if (isPremiumFrame(candidate) && !isPremium) return "none";
    return candidate;
  };
  const fromUser = pick(user?.user_metadata?.avatar_frame);
  if (fromUser) return fromUser;
  if (typeof window !== "undefined") {
    try {
      const local = pick(window.localStorage.getItem(AVATAR_FRAME_KEY));
      if (local) return local;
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
