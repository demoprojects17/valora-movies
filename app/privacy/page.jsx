export const metadata = {
  title: "Privacy Policy — RateIO",
};

export default function PrivacyPage() {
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
      <h1 style={{ fontSize: 32, margin: "0 0 8px" }}>Privacy Policy</h1>
      <p style={{ opacity: 0.7, marginBottom: 28 }}>Last updated: December 2026</p>
      <p>
        RateIO stores your movie, series, and anime watchlist, personal ratings,
        watch progress, and basic profile details (display name, email address,
        and optional avatar or cover image) so you can sync your library across
        devices.
      </p>
      <h2>Information We Use</h2>
      <p>
        When you sign in with Email or Google, we receive your account email and
        basic profile name/avatar strictly to authenticate your session and
        associate your personal library with your account via Supabase.
      </p>
      <h2>Data Sharing &amp; Deletion</h2>
      <p>
        We do not sell or share your personal data with third parties. You may
        export or remove your titles at any time from your RateIO cabinet or
        contact us at demurigegia0@gmail.com to delete your account data.
      </p>
    </main>
  );
}
