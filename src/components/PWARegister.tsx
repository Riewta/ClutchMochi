"use client";

import { useEffect } from "react";

export default function PWARegister() {
  useEffect(() => {
    // Skip service worker in dev — it caches webpack chunks and causes stale bundle errors
    if (process.env.NODE_ENV === "development") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((reg) => {
          console.log("[PWA] Service Worker registered:", reg.scope);

          // ตรวจสอบ update
          reg.addEventListener("updatefound", () => {
            const newWorker = reg.installing;
            newWorker?.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                // มี update ใหม่ — แจ้งเตือนผู้ใช้ (optional)
                console.log("[PWA] New version available");
              }
            });
          });
        })
        .catch((err) => console.error("[PWA] SW registration failed:", err));
    }
  }, []);

  return null;
}
