
"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        console.log(
          "TEJ Service Worker registered:",
          registration.scope
        );
      })
      .catch((error) => {
        console.error(
          "TEJ Service Worker registration failed:",
          error
        );
      });
  }, []);

  return null;
}
