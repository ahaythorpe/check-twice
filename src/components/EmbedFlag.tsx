"use client";
// Marks the page when it is shown inside another page (the Merry Shipmas preview), so the small type can be made bigger there.
import { useEffect } from "react";
import { isEmbedded } from "@/lib/embedded";

export function EmbedFlag() {
  useEffect(() => {
    if (isEmbedded()) document.documentElement.dataset.embedded = "1";
    document.documentElement.dataset.ready = "1"; // the cover fades
  }, []);
  return null;
}
