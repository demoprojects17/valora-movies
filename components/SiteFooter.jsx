"use client";

import Link from "next/link";
import Icon from "./Icon";

export default function SiteFooter({ onNavigate, onScrollTop }) {
  const nav = (target, e) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(target);
  };

  const scrollToTop = () => {
    if (onScrollTop) {
      onScrollTop();
      return;
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="cinema-footer" aria-label="Site footer">
      <div className="cinema-footer-glow" aria-hidden="true" />
      <div className="cinema-footer-inner">
        <div className="cinema-footer-grid">
          <div className="cinema-footer-col cinema-footer-brand-col">
            <Link
              href="/"
              className="cinema-footer-brand"
              onClick={(e) => nav("home", e)}
              aria-label="RateIO — Home"
            >
              <span className="cinema-brand-pill">RATE</span>
              <span className="cinema-brand-rest">IO</span>
            </Link>
            <p className="cinema-footer-tagline">
              Your personal cinema journal. Track, rate, and discover films,
              anime, and series in one unified library.
            </p>
            {onNavigate ? (
              <button
                type="button"
                className="cinema-footer-cta"
                onClick={() => onNavigate("premium")}
              >
                <Icon name="crownFill" size={13} />
                <span>Explore AI Finder &amp; Premium</span>
                <Icon name="arrow" size={13} />
              </button>
            ) : (
              <Link href="/" className="cinema-footer-cta">
                <Icon name="crownFill" size={13} />
                <span>Explore RateIO</span>
                <Icon name="arrow" size={13} />
              </Link>
            )}
          </div>

          <div className="cinema-footer-col">
            <h4>Discover</h4>
            <ul>
              <li>
                <Link href="/" onClick={(e) => nav("home", e)}>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/" onClick={(e) => nav("movies", e)}>
                  Movies
                </Link>
              </li>
              <li>
                <Link href="/" onClick={(e) => nav("anime", e)}>
                  Anime
                </Link>
              </li>
              <li>
                <Link href="/" onClick={(e) => nav("series", e)}>
                  Series
                </Link>
              </li>
            </ul>
          </div>

          <div className="cinema-footer-col">
            <h4>Personal</h4>
            <ul>
              <li>
                <Link href="/cabinet" onClick={(e) => nav("cabinet", e)}>
                  My Cabinet
                </Link>
              </li>
              <li>
                <Link
                  href="/settings"
                  onClick={() => onNavigate?.("close-overlay")}
                >
                  Settings
                </Link>
              </li>
              <li>
                {onNavigate ? (
                  <button
                    type="button"
                    onClick={() => onNavigate("premium")}
                  >
                    AI Finder &amp; Premium
                  </button>
                ) : (
                  <Link href="/">AI Finder &amp; Premium</Link>
                )}
              </li>
            </ul>
          </div>

          <div className="cinema-footer-col">
            <h4>RateIO</h4>
            <ul>
              <li>
                <Link
                  href="/privacy"
                  onClick={() => onNavigate?.("close-overlay")}
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  onClick={() => onNavigate?.("close-overlay")}
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <a href="mailto:demurigegia0@gmail.com">Contact</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="cinema-footer-bottom">
          <p className="cinema-footer-copy">
            © {new Date().getFullYear()} RateIO · Built for cinema lovers
          </p>
          <div className="cinema-footer-bottom-right">
            <a
              className="cinema-footer-tmdb"
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Data by TMDB
            </a>
            <button
              type="button"
              className="cinema-footer-top-btn"
              onClick={scrollToTop}
            >
              <span>Back to top</span>
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
