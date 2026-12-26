"use client";

import { useEffect, useState } from "react";

const ALLOWED_INSTALL_EMAIL = "demurigegia0@gmail.com";

export default function InstallAppBanner({ user }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [showManualHint, setShowManualHint] = useState(false);

  const email = String(user?.email || "").trim().toLowerCase();
  const isOwner = email === ALLOWED_INSTALL_EMAIL;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone =
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      window.navigator?.standalone === true;
    if (standalone) {
      setInstalled(true);
      return;
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const onAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  if (!isOwner || installed || dismissed) return null;

  const isIos =
    typeof navigator !== "undefined" &&
    /iphone|ipad|ipod/i.test(navigator.userAgent);

  const handleInstall = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === "accepted") {
          setInstalled(true);
        }
      } catch {}
      setDeferredPrompt(null);
      return;
    }
    setShowManualHint(true);
  };

  return (
    <div
      className="rateio-install-banner"
      role="region"
      aria-label="Install RateIO App"
    >
      <div className="rateio-install-info">
        <img
          src="/icon-192.png"
          alt=""
          className="rateio-install-icon"
          width={36}
          height={36}
        />
        <div className="rateio-install-copy">
          <strong>RateIO App</strong>
          <span>
            {showManualHint
              ? isIos
                ? "დააჭირე Share → Add to Home Screen"
                : "ბრაუზერის მენიუ ⋮ → Install app / Add to Home screen"
              : "ჩაიწერე ტელეფონში როგორც აპლიკაცია"}
          </span>
        </div>
      </div>

      <div className="rateio-install-actions">
        <button
          type="button"
          className="rateio-install-btn"
          onClick={handleInstall}
        >
          გადმოწერა
        </button>
        <button
          type="button"
          className="rateio-install-close"
          aria-label="დახურვა"
          onClick={() => setDismissed(true)}
        >
          ×
        </button>
      </div>
    </div>
  );
}
