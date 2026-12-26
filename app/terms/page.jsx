import Link from "next/link";
import SiteFooter from "../../components/SiteFooter";

export const metadata = {
  title: "Terms of Service — RateIO",
};

export default function TermsPage() {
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
      </main>
      <SiteFooter />
    </div>
  );
}
