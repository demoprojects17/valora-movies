import "./globals.css";
import "./profile.css";
import "./releases.css";
import "./mobile.css";
import "./themes.css";
import "./redesign.css";
import "./cinema-redesign.css";
import "./chatbot.css";
import SupportChatbot from "../components/SupportChatbot";

const SITE_URL = "https://rateio.demurigegia0.workers.dev";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "RateIO",
  title: {
    default: "RateIO — Movies, Anime & Series Tracker",
    template: "%s · RateIO",
  },
  description:
    "RateIO — track, rate, and discover movies, anime, and TV series in one personal library synced across all your devices. ფილმების, ანიმეების და სერიალების შეფასება და აღრიცხვა.",
  keywords: [
    "RateIO",
    "RateIO movies tracker",
    "RateIO movies",
    "RateIO anime tracker",
    "RateIO series tracker",
    "movie tracker",
    "anime tracker",
    "series tracker",
    "watchlist",
    "ფილმების ტრეკერი",
    "ანიმე",
    "სერიალები",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "RateIO",
    title: "RateIO — Movies, Anime & Series Tracker",
    description:
      "Track, rate, and discover movies, anime, and TV series in one personal library synced across all your devices.",
    images: [
      {
        url: "/rateio-logo.png",
        width: 512,
        height: 512,
        alt: "RateIO",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "RateIO — Movies, Anime & Series Tracker",
    description:
      "Track, rate, and discover movies, anime, and TV series in one library.",
    images: ["/rateio-logo.png"],
  },
  manifest: "/manifest.json",
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
  appleWebApp: {
    capable: true,
    title: "RateIO",
    statusBarStyle: "black-translucent",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#07080b",
};

const SITE_SCHEMA = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "RateIO",
      alternateName: [
        "RateIO Movies Tracker",
        "RateIO Movies",
        "RateIO Tracker",
      ],
      url: `${SITE_URL}/`,
      description:
        "RateIO movies tracker — track, rate, and discover movies, anime, and TV series in one personal library synced across all your devices.",
    },
    {
      "@type": "WebApplication",
      name: "RateIO",
      alternateName: "RateIO Movies Tracker",
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/rateio-logo.png`,
      applicationCategory: "EntertainmentApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description:
        "Personal movies, anime, and TV series tracker with half-star ratings, watchlist, cloud sync, and AI taste recommendations.",
    },
  ],
});

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="night" suppressHydrationWarning>
      <head>
        <meta
          name="google-site-verification"
          content="FLrOYg2SFc95ah-k_TIipKV1AxxjRaGtJ2WzXtymR9I"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: SITE_SCHEMA }}
        />
        <script
          dangerouslySetInnerHTML={{
            // Netlify injects a hosting comment surrounded by text nodes into
            // <head>. Remove only that injected whitespace before hydration.
            __html: `(function(){try{if(location.hostname==='velora.demurigegia0.workers.dev'){location.replace('https://rateio.demurigegia0.workers.dev'+location.pathname+location.search+location.hash);return}}catch{}for(var n of Array.from(document.head.childNodes)){if(n.nodeType===8&&n.textContent.includes('This site is hosted on Netlify.')){for(var s of [n.previousSibling,n.nextSibling]){if(s&&s.nodeType===3&&!s.textContent.trim())s.remove()}n.remove()}}try{var t=localStorage.getItem('rateio.theme')||localStorage.getItem('velora.theme');document.documentElement.dataset.theme=t==='bright'?'bright':'night'}catch{}})()`,
          }}
        />
      </head>
      <body>
        {children}
        <SupportChatbot />
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "ac0dc3d88d024c65973aa27f7665bb96"}'
        />
      </body>
    </html>
  );
}
