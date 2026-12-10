"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "tej_install_prompt_dismissed_at";
const COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

export default function InstallAppPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    // 1. Register service worker so Chrome installs a real WebAPK app
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    // 2. Skip if already opened as an installed app
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;

    if (isStandalone) return;

    // 3. Skip if dismissed recently
    const lastDismissed = Number(localStorage.getItem(DISMISS_KEY) || "0");
    if (Date.now() - lastDismissed < COOLDOWN_MS) return;

    // 4. Detect iOS Safari (no beforeinstallprompt event on iOS)
    const ua = window.navigator.userAgent;
    const iosDevice =
      /iPad|iPhone|iPod/.test(ua) &&
      !(window as Window & { MSStream?: unknown }).MSStream;

    if (iosDevice) {
      setIsIos(true);
      const timer = window.setTimeout(() => setOpen(true), 1200);
      return () => window.clearTimeout(timer);
    }

    // 5. Capture Android / Desktop Chrome native install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setOpen(true);
    };

    const handleInstalled = () => {
      setOpen(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setOpen(false);
  }

  async function handleInstall() {
    if (!deferredPrompt) return;
    setInstalling(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setOpen(false);
        setDeferredPrompt(null);
      }
    } finally {
      setInstalling(false);
    }
  }

  if (!open || (!deferredPrompt && !isIos)) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 backdrop-blur-[1px] sm:items-center">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
        <div className="flex items-start gap-3.5">
          <img
            src="/icons-192.png"
            alt="TEJ Institute"
            className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover"
          />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-slate-900">
              Install TEJ Institute App
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Install the app on your phone for full-screen tests, faster
              loading, and one-tap access from your home screen.
            </p>
          </div>
        </div>

        {isIos ? (
          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs leading-5 text-slate-700">
            <p className="font-bold text-blue-900">How to install on iPhone:</p>
            <ol className="mt-1 list-decimal space-y-1 pl-4">
              <li>
                Tap the <strong>Share</strong> button at the bottom of Safari.
              </li>
              <li>
                Scroll down and tap <strong>Add to Home Screen</strong>.
              </li>
              <li>
                Tap <strong>Add</strong> in the top-right corner.
              </li>
            </ol>
          </div>
        ) : null}

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={dismiss}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
          >
            Not Now
          </button>

          {!isIos && (
            <button
              type="button"
              onClick={() => void handleInstall()}
              disabled={installing}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              {installing ? "Installing..." : "Install App"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
