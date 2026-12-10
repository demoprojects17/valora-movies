export const metadata = {
  title: "Terms of Service — RateIO",
};

export default function TermsPage() {
  return (
    <main
      style={{
        maxWidth: 760,
        margin: "48px auto",
        padding: "0 24px 64px",
        lineHeight: 1.7,
      }}
    >
      <a
        href="/"
        style={{
          display: "inline-block",
          marginBottom: 24,
          color: "#5ce08b",
          textDecoration: "none",
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        ← Back to RateIO
      </a>
      <h1 style={{ fontSize: 32, margin: "0 0 8px" }}>Terms of Service</h1>
      <p style={{ opacity: 0.7, marginBottom: 28 }}>Last updated: December 2026</p>
      <p>
        RateIO is a personal tracking application for movies, series, and anime.
        By creating an account or using RateIO, you agree to use the service
        responsibly and keep your account credentials secure.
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
  );
}
