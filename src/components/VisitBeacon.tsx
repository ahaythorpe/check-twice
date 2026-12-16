"use client";
// Tells our own counter that this browser visited today. At most once a day
// per browser. Uses the same random id Merry Shipmas's script keeps, so both
// counts are of the same thing. Never blocks the page and never throws.
import { useEffect } from "react";

export function VisitBeacon() {
  useEffect(() => {
    try {
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Melbourne" }).format(new Date()); // the same day the count uses. It was the London day so mornings here were missed (v3.16.9)
      if (localStorage.getItem("nn-visit-day") === today) return;
      let id = localStorage.getItem("ms_uid_v1");
      if (!id) {
        id = "b_" + crypto.randomUUID();
        localStorage.setItem("ms_uid_v1", id);
      }
      localStorage.setItem("nn-visit-day", today);
      const body = JSON.stringify({ id });
      if (!navigator.sendBeacon?.("/api/visit", body)) void fetch("/api/visit", { method: "POST", body, keepalive: true }).catch(() => undefined);
    } catch {
      // private mode or storage blocked: this visit is not counted
    }
  }, []);
  return null;
}
