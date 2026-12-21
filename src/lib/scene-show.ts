"use client";
// When a painted theme's little show plays: once each time the theme is picked. At once on a wide screen. On a phone when the open
// window onto the scene, under Calm view, is mostly in view, so nobody misses it behind the cards.
import { useEffect, useState } from "react";
import { useScene, type Scene } from "@/components/CountryPill";

export function useSceneShow(scene: Scene): { on: boolean; play: boolean } {
  const on = useScene() === scene;
  const [play, setPlay] = useState(false);
  useEffect(() => {
    if (!on) return;
    const start = () => setPlay(true);
    const gap = document.querySelector("[data-globe-room]");
    let timer = 0;
    let watch: IntersectionObserver | undefined;
    if (!gap || window.innerWidth >= 900) timer = window.setTimeout(start, 700);
    else {
      watch = new IntersectionObserver(([e]) => e.isIntersecting && (start(), watch?.disconnect()), { threshold: 0.75 });
      watch.observe(gap);
    }
    return () => {
      window.clearTimeout(timer);
      watch?.disconnect();
      setPlay(false); // picked again later: it plays again
    };
  }, [on]);
  return { on, play };
}
