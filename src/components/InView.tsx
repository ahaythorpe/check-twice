"use client";
// Shows its children only once it is on screen, so a heavy 3D scene on Home costs nothing until someone scrolls
// to it. Until then it holds the space so the page does not jump (Bella. 19 Dec: the 3D should be seen on Home).
import { useEffect, useRef, useState, type ReactNode } from "react";

export function InView({ children, minHeight = 270, still }: { children: ReactNode; minHeight?: number; still?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        watch.disconnect();
      }
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={box} style={{ minHeight, ...(still ? { background: `url(${still}) top center / 100% auto no-repeat`, borderRadius: 24 } : {}) }} className="w-full">
      {seen ? children : null}
    </div>
  );
}
