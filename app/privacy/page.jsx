import Link from "next/link";
import SiteFooter from "../../components/SiteFooter";

export const metadata = {
  title: "Privacy Policy — RateIO",
};

export default function PrivacyPage() {
  return (
    <div className="cinema-legal-shell">
      <header className="top cinema-top is-solid">
        <Link className="cinema-brand" href="/" aria-label="RateIO — Home">
          <span className="cinema-brand-pill">RATE</span>
          <span className="cinema-brand-rest">IO</span>
        </Link>
        <nav className="cinema-nav" aria-label="Primary navigation">
          <Link href="/" className="cinema-nav-link">
            Home
          </Link>
          <Link href="/cabinet" className="cinema-nav-link">
            My cabinet
          </Link>
          <Link href="/settings" className="cinema-nav-link">
            Settings
          </Link>
        </nav>
        <div className="cinema-tools" />
      </header>
      <main className="cinema-legal-main">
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
      </main>
      <SiteFooter />
    </div>
  );
}
