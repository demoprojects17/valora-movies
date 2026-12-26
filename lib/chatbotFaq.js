export const CHATBOT_UI = {
  ka: {
    title: "RateIO დახმარება",
    subtitle: "სწრაფი გზამკვლევი და ნავიგაცია",
    launcherLabel: "დახმარების ჩატის გახსნა",
    closeLabel: "ჩატის დახურვა",
    resetLabel: "ჩატის გასუფთავება",
    placeholder: "დასვი კითხვა (მაგ. როგორ შევაფასო, Wrapped, იმპორტი)…",
    sendLabel: "გაგზავნა",
    quickTopicsLabel: "ხშირი კითხვები",
    greeting:
      "გამარჯობა! მე ვარ RateIO-ს დახმარების ბოტი. აირჩიე თემა ქვემოთ ან მომწერე კითხვა საიტის ფუნქციებისა და ნავიგაციის შესახებ.",
    fallback:
      "ზუსტი პასუხი ვერ ვიპოვე, მაგრამ შემიძლია დაგეხმარო ფილმების დამატებაში, შეფასებაში, Cloud სინქრონიზაციაში, Wrapped-ში, იმპორტსა და პარამეტრებში. აირჩიე ქვემოთ მოცემული თემა ან მოგვწერე ელფოსტაზე.",
  },
  en: {
    title: "RateIO Help",
    subtitle: "Quick guide & site navigation",
    launcherLabel: "Open help chat",
    closeLabel: "Close chat",
    resetLabel: "Reset conversation",
    placeholder: "Ask a question (e.g. rating, Wrapped, import)…",
    sendLabel: "Send",
    quickTopicsLabel: "Quick topics",
    greeting:
      "Hi! I'm the RateIO help bot. Pick a topic below or ask me anything about features, your library, and site navigation.",
    fallback:
      "I couldn't find an exact match, but I can help with adding & rating titles, Cloud sync, AI Finder, Monthly Wrapped, imports, or settings. Try one of the topics below or contact us by email.",
  },
};

export const FAQ_ENTRIES = [
  {
    id: "about-site",
    quick: false,
    question: {
      ka: "რაზეა საერთოდ RateIO?",
      en: "What is RateIO all about?",
    },
    answer: {
      ka: "RateIO არის ფილმების, ანიმეების და სერიალების პირადი ბიბლიოთეკა და შეფასების საიტი. აქ შეგიძლია აღრიცხო რა ნახე, რას უყურებ ახლა და რისი ნახვა გინდა, დაწერო ნახევარ-ვარსკვლავიანი შეფასებები, მიიღო AI რეკომენდაციები და ნახო შენი Monthly Wrapped სტატისტიკა.",
      en: "RateIO is your personal movies, anime, and TV series tracker. You can organize what you’ve watched, are watching, or want to watch, rate titles with half-stars, get AI recommendations, and view your Monthly Wrapped stats.",
    },
    keywords: [
      "რაზეა",
      "საერთოდ",
      "რა საიტია",
      "რა არის ეს",
      "ეს რა",
      "რას აკეთებს",
      "რისთვისაა",
      "რისთვის არის",
      "რა არი",
      "rateio",
      "velora",
      "about",
      "what is this",
      "what is rateio",
      "what does this",
      "explain",
      "site",
      "website",
      "app",
    ],
    actions: [
      { href: "/", label: { ka: "კატალოგის ნახვა", en: "Explore Catalog" } },
      { href: "/cabinet", label: { ka: "ჩემი კაბინეტი", en: "My Cabinet" } },
    ],
    followUps: ["add-rate", "sync-account", "ai-premium"],
  },
  {
    id: "greeting",
    quick: false,
    question: {
      ka: "გამარჯობა",
      en: "Hello",
    },
    answer: {
      ka: "გამარჯობა! მზად ვარ დაგეხმარო RateIO-სთან დაკავშირებით. შეგიძლია მკითხო რაზეა საიტი, როგორ დაამატო და შეაფასო ფილმები, როგორ მუშაობს Cloud სინქრონიზაცია, AI Finder ან Monthly Wrapped.",
      en: "Hi there! I'm here to help with RateIO. Feel free to ask what the site does, how to add and rate titles, how Cloud sync works, or about AI Finder and Monthly Wrapped.",
    },
    keywords: [
      "გამარჯობა",
      "გაუმარჯოს",
      "სალამი",
      "ჰაი",
      "პრივეტ",
      "როგორ ხარ",
      "რავა ხარ",
      "hello",
      "hi",
      "hey",
      "how are you",
      "greetings",
    ],
    actions: [],
    followUps: ["about-site", "add-rate", "ai-premium"],
  },
  {
    id: "thanks",
    quick: false,
    question: {
      ka: "მადლობა",
      en: "Thanks",
    },
    answer: {
      ka: "არაფრის! თუ კიდევ რამე დაგჭირდება ან ახალი კითხვა გაგიჩნდება, აქ ვარ.",
      en: "You're welcome! Let me know anytime if you have another question.",
    },
    keywords: [
      "მადლობა",
      "გმადლობ",
      "გაიხარე",
      "ჯიგარი",
      "სპასიბა",
      "კარგია",
      "სუპერ",
      "thanks",
      "thank you",
      "thx",
      "awesome",
      "great",
    ],
    actions: [],
    followUps: ["add-rate", "wrapped"],
  },
  {
    id: "pricing",
    quick: false,
    question: {
      ka: "უფასოა თუ ფასიანია?",
      en: "Is RateIO free or paid?",
    },
    answer: {
      ka: "RateIO-ს ძირითადი ფუნქციები — ფილმების, ანიმეების და სერიალების აღრიცხვა, შეფასება, სანახავი სია, Cloud სინქრონიზაცია და Monthly Wrapped — სრულიად უფასოა. სურვილის შემთხვევაში არსებობს Premium ($2.99/თვე) გაფართოებული AI Finder-ისა და პროფილის ჩარჩოებისთვის.",
      en: "RateIO's core features — tracking movies, anime, and series, ratings, watchlist, Cloud sync, and Monthly Wrapped — are completely free. Optional Premium ($2.99/mo) unlocks expanded AI Finder and profile customization perks.",
    },
    keywords: [
      "უფასო",
      "ფასიან",
      "ფასი",
      "ღირს",
      "გადახდა",
      "თანხა",
      "free",
      "price",
      "pricing",
      "cost",
      "paid",
      "subscription",
    ],
    actions: [
      { href: "/", label: { ka: "მთავარზე გადასვლა", en: "Go to Home" } },
    ],
    followUps: ["ai-premium", "sync-account"],
  },
  {
    id: "creator",
    quick: false,
    question: {
      ka: "ვინ შექმნა RateIO?",
      en: "Who created RateIO?",
    },
    answer: {
      ka: "RateIO შექმნილია Demuri Gegia-ს მიერ კინოს, ანიმესა და სერიალების მოყვარულებისთვის. ნებისმიერი კითხვისა ან შემოთავაზებისთვის შეგიძლია მოგვწერო ელფოსტაზე demurigegia0@gmail.com.",
      en: "RateIO was created by Demuri Gegia for movies, anime, and series lovers. For questions or feedback, you can reach out at demurigegia0@gmail.com.",
    },
    keywords: [
      "ვინ შექმნა",
      "ვინ გააკეთა",
      "ვისია",
      "ავტორ",
      "შემქმნელ",
      "დეველოპერ",
      "who made",
      "who created",
      "creator",
      "developer",
      "owner",
      "demuri",
    ],
    actions: [
      {
        href: "mailto:demurigegia0@gmail.com",
        external: true,
        label: { ka: "მოგვწერე ელფოსტაზე", en: "Email Support" },
      },
    ],
    followUps: ["about-site", "contact-legal"],
  },
  {
    id: "recommend-ask",
    quick: false,
    question: {
      ka: "ფილმი ან სერიალი მირჩიე",
      en: "Recommend me something to watch",
    },
    answer: {
      ka: "პერსონალური რეკომენდაციებისთვის სცადე RateIO-ს AI Finder — ის შენი ნანახი და შეფასებული სათაურების მიხედვით გირჩევს ფილმებს, ანიმეებს და სერიალებს. ასევე მთავარ გვერდზე შეგიძლია გადახედო Trending Now და ჟანრების სექციებს.",
      en: "For tailored picks, try RateIO's AI Finder — it recommends movies, anime, and series based on your rated library and mood. You can also browse Trending Now and Popular Genres on the Home page.",
    },
    keywords: [
      "მირჩიე",
      "რას ვუყურო",
      "რა ვნახო",
      "კარგი ფილმი",
      "კარგი ანიმე",
      "კარგი სერიალი",
      "what to watch",
      "what should i watch",
      "recommend me",
      "good movie",
      "good anime",
      "good series",
    ],
    actions: [
      { href: "/", label: { ka: "მთავარზე ნახვა", en: "Browse Home" } },
    ],
    followUps: ["ai-premium", "add-rate"],
  },
  {
    id: "add-rate",
    quick: true,
    question: {
      ka: "როგორ დავამატო და შევაფასო ფილმი?",
      en: "How do I add and rate titles?",
    },
    answer: {
      ka: "მთავარ გვერდზე გამოიყენე ძებნა ან დააჭირე „+ Add title“ ღილაკს. ნებისმიერ ფილმზე, ანიმეზე ან სერიალზე შეგიძლია აირჩიო სტატუსი (მინდა ვუყურო, ვუყურებ, ნანახი, მიტოვებული), დაუწერო ნახევარ-ვარსკვლავიანი შეფასება (0.5–5★) და სერიალებზე/ანიმეზე აღნიშნო მიმდინარე სეზონი და სერია.",
      en: "Use the top search bar or click “+ Add title” on the Home page. For any movie, anime, or series you can set a status (Want to watch, Watching, Watched, Dropped), give a half-star rating (0.5–5★), and track your current season & episode.",
    },
    keywords: [
      "add",
      "rate",
      "rating",
      "star",
      "stars",
      "review",
      "watchlist",
      "watching",
      "watched",
      "dropped",
      "episode",
      "season",
      "search",
      "movie",
      "film",
      "anime",
      "series",
      "track",
      "დამატება",
      "დავამატო",
      "შეფასება",
      "შევაფასო",
      "ვარსკვლავ",
      "რეიტინგ",
      "ფილმ",
      "ანიმე",
      "სერიალ",
      "სერია",
      "სეზონ",
      "სტატუს",
      "ძებნა",
      "სანახავი",
    ],
    actions: [
      { href: "/", label: { ka: "მთავარზე გადასვლა", en: "Go to Home" } },
      { href: "/cabinet", label: { ka: "ჩემი კაბინეტი", en: "My Cabinet" } },
    ],
    followUps: ["sync-account", "wrapped"],
  },
  {
    id: "sync-account",
    quick: true,
    question: {
      ka: "როგორ მუშაობს კაბინეტი და სინქრონიზაცია?",
      en: "How does My Cabinet & Cloud sync work?",
    },
    answer: {
      ka: "შენი ბიბლიოთეკა ლოკალურადაც ინახება, მაგრამ ანგარიშში შესვლისას (Google ან Email) ყველაფერი ავტომატურად სინქრონიზდება ღრუბელში (Cloud) და ხელმისაწვდომია ნებისმიერი მოწყობილობიდან. კაბინეტში ნახავ შენს სტატისტიკას, პროფილს, ავატარს და კოლექციას.",
      en: "Your library is saved locally, and signing in (with Google or Email) automatically syncs everything to the cloud across all your devices. Open My Cabinet to view your stats, profile, avatar, and full collection.",
    },
    keywords: [
      "cabinet",
      "account",
      "login",
      "sign in",
      "signup",
      "register",
      "google",
      "sync",
      "cloud",
      "profile",
      "avatar",
      "password",
      "device",
      "კაბინეტ",
      "ანგარიშ",
      "შესვლა",
      "რეგისტრაცია",
      "სინქრონიზაცია",
      "ღრუბელ",
      "პროფილ",
      "ავატარ",
      "პაროლ",
      "მოწყობილობა",
    ],
    actions: [
      { href: "/cabinet", label: { ka: "კაბინეტის გახსნა", en: "Open My Cabinet" } },
      { href: "/settings", label: { ka: "პარამეტრები", en: "Settings" } },
    ],
    followUps: ["import-export", "theme-settings"],
  },
  {
    id: "ai-premium",
    quick: true,
    question: {
      ka: "რა არის AI Finder და Premium?",
      en: "What is AI Finder & Premium?",
    },
    answer: {
      ka: "AI Finder აანალიზებს შენს შეფასებულ ფილმებს, ანიმეებს და სერიალებს და გთავაზობს პერსონალურ რეკომენდაციებს განწყობისა და ჟანრის მიხედვით. Premium ასევე ხსნის დამატებით პერსონალიზაციის ფუნქციებს, როგორიცაა პროფილის ჩარჩოები და გაფართოებული შესაძლებლობები.",
      en: "AI Finder analyzes your rated movies, anime, and series to recommend tailored picks by mood and genre. Premium also unlocks extra personalization perks such as profile avatar frames and expanded features.",
    },
    keywords: [
      "ai",
      "recommend",
      "recommendation",
      "finder",
      "premium",
      "pro",
      "frame",
      "frames",
      "mood",
      "suggest",
      "რეკომენდაცია",
      "რჩევა",
      "პრემიუმ",
      "ჩარჩო",
      "განწყობა",
      "ხელოვნური",
    ],
    actions: [
      { href: "/", label: { ka: "მთავარზე ნახვა", en: "Explore on Home" } },
      { href: "/cabinet", label: { ka: "პროფილი და ჩარჩოები", en: "Profile & Frames" } },
    ],
    followUps: ["wrapped", "add-rate"],
  },
  {
    id: "wrapped",
    quick: true,
    question: {
      ka: "სად ვნახო Monthly Wrapped?",
      en: "Where can I see Monthly Wrapped?",
    },
    answer: {
      ka: "Monthly Wrapped აჯამებს შენს თვის კინო-აქტივობას: რამდენი სათაური ნახე, საშუალო რეიტინგი, საუკეთესო ფილმები და ტოპ ჟანრები. მისი ნახვა პირდაპირ /wrapped გვერდზე შეგიძლია.",
      en: "Monthly Wrapped recaps your monthly watching activity — total titles watched, average rating, top-rated picks, and favorite genres. You can open it directly on the /wrapped page.",
    },
    keywords: [
      "wrapped",
      "monthly",
      "recap",
      "summary",
      "stats",
      "statistics",
      "month",
      "თვის",
      "შეჯამება",
      "სტატისტიკა",
      "რეკაპი",
    ],
    actions: [
      { href: "/wrapped", label: { ka: "Monthly Wrapped-ის გახსნა", en: "Open Monthly Wrapped" } },
    ],
    followUps: ["sync-account", "ai-premium"],
  },
  {
    id: "import-export",
    quick: true,
    question: {
      ka: "როგორ გავაკეთო იმპორტი ან სარეზერვო ასლი?",
      en: "How do I import from Letterboxd or back up?",
    },
    answer: {
      ka: "პარამეტრებში შეგიძლია გადმოწერო შენი ბიბლიოთეკის სარეზერვო ასლი (Export Backup), აღადგინო შენახული ფაილი (Import Backup) ან გადმოიტანო ნანახი ფილმები Letterboxd-ის CSV ფაილიდან.",
      en: "In Settings you can export a JSON backup of your library, restore from a previous backup, or import your watched films directly from a Letterboxd CSV export.",
    },
    keywords: [
      "import",
      "export",
      "backup",
      "letterboxd",
      "csv",
      "json",
      "restore",
      "transfer",
      "data",
      "იმპორტ",
      "ექსპორტ",
      "სარეზერვო",
      "ასლი",
      "გადმოტანა",
      "შენახვა",
    ],
    actions: [
      { href: "/settings", label: { ka: "პარამეტრებში გადასვლა", en: "Open Settings" } },
    ],
    followUps: ["sync-account", "theme-settings"],
  },
  {
    id: "theme-settings",
    quick: false,
    question: {
      ka: "როგორ შევცვალო თემა და პარამეტრები?",
      en: "How do I change theme and settings?",
    },
    answer: {
      ka: "ზედა პანელიდან ან პარამეტრების გვერდიდან შეგიძლია გადართო ღამის (Night) და ღია (Bright) თემებს შორის, მართო ანგარიში, სარეზერვო ასლები და ბიბლიოთეკის ხელსაწყოები.",
      en: "You can switch between Night and Bright themes from the header or the Settings page, where you can also manage your account, backups, and library tools.",
    },
    keywords: [
      "theme",
      "dark",
      "light",
      "bright",
      "night",
      "settings",
      "preferences",
      "თემა",
      "მუქი",
      "ღია",
      "ღამის",
      "პარამეტრ",
      "მორგება",
    ],
    actions: [
      { href: "/settings", label: { ka: "პარამეტრების გახსნა", en: "Open Settings" } },
    ],
    followUps: ["import-export", "contact-legal"],
  },
  {
    id: "contact-legal",
    quick: true,
    question: {
      ka: "კონტაქტი და კონფიდენციალურობა",
      en: "Contact, Privacy & Terms",
    },
    answer: {
      ka: "თუ გაქვს კითხვა, ხარვეზი ან შემოთავაზება, მოგვწერე ელფოსტაზე demurigegia0@gmail.com. კონფიდენციალურობის პოლიტიკა და გამოყენების წესები ქვემოთ მოცემულ ბმულებზეა.",
      en: "For questions, bug reports, or feedback, email us at demurigegia0@gmail.com. You can also review our Privacy Policy and Terms of Service using the links below.",
    },
    keywords: [
      "contact",
      "email",
      "support",
      "help",
      "bug",
      "issue",
      "problem",
      "privacy",
      "terms",
      "legal",
      "author",
      "creator",
      "კონტაქტ",
      "ელფოსტა",
      "დახმარება",
      "ხარვეზ",
      "პრობლემა",
      "კონფიდენციალურობა",
      "წესები",
      "ავტორ",
    ],
    actions: [
      {
        href: "mailto:demurigegia0@gmail.com",
        external: true,
        label: { ka: "მოგვწერე ელფოსტაზე", en: "Email Support" },
      },
      { href: "/privacy", label: { ka: "კონფიდენციალურობა", en: "Privacy Policy" } },
      { href: "/terms", label: { ka: "წესები", en: "Terms of Service" } },
    ],
    followUps: ["add-rate", "sync-account"],
  },
];

const GEORGIAN_RE = /[\u10A0-\u10FF]/;

export function detectQueryLang(text, fallbackLang = "ka") {
  if (!text || typeof text !== "string") return fallbackLang;
  if (GEORGIAN_RE.test(text)) return "ka";
  if (/[a-zA-Z]/.test(text)) return "en";
  return fallbackLang;
}

export function getQuickFaqs() {
  return FAQ_ENTRIES.filter((entry) => entry.quick);
}

export function getFaqById(id) {
  return FAQ_ENTRIES.find((entry) => entry.id === id) || null;
}

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchFaq(query) {
  const clean = normalize(query);
  if (!clean) return null;

  const words = clean.split(" ").filter((w) => w.length >= 2);
  let bestEntry = null;
  let bestScore = 0;

  for (const entry of FAQ_ENTRIES) {
    let score = 0;

    for (const kw of entry.keywords) {
      const nkw = normalize(kw);
      if (!nkw) continue;
      if (clean.includes(nkw)) {
        score += nkw.length >= 5 ? 4 : 3;
      } else {
        for (const word of words) {
          if (word.length >= 3 && (nkw.startsWith(word) || word.startsWith(nkw))) {
            score += 2;
          }
        }
      }
    }

    const qKa = normalize(entry.question.ka);
    const qEn = normalize(entry.question.en);
    for (const word of words) {
      if (word.length >= 3 && (qKa.includes(word) || qEn.includes(word))) {
        score += 1.5;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  return bestScore >= 2 ? bestEntry : null;
}
