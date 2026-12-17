"use client";
// A link to something inside a shut drop-down opens it first.
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function OpenOnJump() {
  const path = usePathname();
  useEffect(() => {
    const open = () => {
      const el = location.hash && document.getElementById(location.hash.slice(1));
      if (!el) return;
      let shut = false;
      const inside = el.querySelector<HTMLDetailsElement>(":scope > details[data-drawer]");
      for (let d = inside ?? el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) {
        shut ||= !d.open;
        d.open = true;
      }
      if (shut) el.scrollIntoView();
    };
    const tapped = (e: MouseEvent) => {
      if ((e.target as Element).closest?.('a[href*="#"]')) setTimeout(open, 60);
    };
    open();
    window.addEventListener("hashchange", open);
    document.addEventListener("click", tapped);
    return () => {
      window.removeEventListener("hashchange", open);
      document.removeEventListener("click", tapped);
    };
  }, [path]);
  return null;
}
