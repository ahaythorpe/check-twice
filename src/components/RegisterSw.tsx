"use client";
// Registers the tiny service worker (public/sw.js) so the browser can offer to install Check Twice and put it in
// the share sheet. Only on the live site. Never in development or inside another page.
import { useEffect } from "react";

export function RegisterSw() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || window.self !== window.top || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
