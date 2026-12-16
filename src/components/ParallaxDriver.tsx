"use client";
// v3.7.0 Elf Alive: depth for the theme scene. As you scroll (or move the
// mouse on a computer) the far layers (the moon. the sun. clouds) move a
// little and the near ones (the tree. the gum tree. the surfboard) move more.
// It only sets two CSS numbers on .hero-scene. eased by a spring. and stops
// the frame loop once they settle. Skipped for reduced motion.
import { useEffect } from "react";
import { spring, type Spring } from "@/lib/anim";

export function ParallaxDriver() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scene = document.querySelector<HTMLElement>(".hero-scene");
    if (!scene) return;
    const x: Spring = { x: 0, v: 0 };
    const y: Spring = { x: 0, v: 0 };
    const want = { x: 0, y: 0 };
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      spring(x, want.x, dt, 40, 11);
      spring(y, want.y, dt, 40, 11);
      scene.style.setProperty("--plx-x", x.x.toFixed(4));
      scene.style.setProperty("--plx-s", y.x.toFixed(4));
      const settled = Math.abs(x.x - want.x) + Math.abs(y.x - want.y) + Math.abs(x.v) + Math.abs(y.v) < 0.002;
      raf = settled ? 0 : requestAnimationFrame(tick);
      if (settled) last = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      want.y = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5);
      kick();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      want.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      kick();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);
  return null;
}
