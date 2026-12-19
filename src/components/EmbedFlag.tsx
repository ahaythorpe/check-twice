"use client";
// Marks the page when it is shown inside another page (the Merry Shipmas preview), so the small type can be made bigger there.
import { useEffect } from "react";

export function EmbedFlag() {
  useEffect(() => {
    if (window.self !== window.top) document.documentElement.dataset.embedded = "1";
  }, []);
  return null;
}
