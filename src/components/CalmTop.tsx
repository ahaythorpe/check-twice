"use client";
// Calm Top (v3.16.5). Shane found "8 buttons at the very top" daunting and
// Delia said "Maybe info overload with the tabs." So there is a calm view with
// four plain buttons. Bella wants the candy cane bar and the theme pictures to be
// what everyone sees first (17 Dec). so calm is a link at the foot of the page. The pick is kept in this browser (nn-fun) and set
// before the first paint by the script in layout.tsx.
import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { ThemeSwitcher } from "./ThemeSwitcher";

const KEY = "nn-fun";
const hear = new Set<() => void>();
const isFun = () => document.documentElement.dataset.fun === "1";
function setFun(on: boolean) {
  if (on) document.documentElement.dataset.fun = "1";
  else {
    delete document.documentElement.dataset.fun;
    window.scrollTo({ top: 0 });
  }
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    // private mode: it lasts for this visit
  }
  hear.forEach((f) => f());
}
const useFun = () =>
  useSyncExternalStore(
    (f) => {
      hear.add(f);
      return () => hear.delete(f);
    },
    isFun,
    () => true,
  );

export function FunSwitch({ className }: { className: string }) {
  const fun = useFun();
  return (
    <button type="button" data-fun-switch className={className} onClick={() => setFun(!fun)}>
      {fun ? "Too busy? Calm view" : "Christmas view"}
    </button>
  );
}

export function CalmTop() {
  const more = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const shut = (e: Event) => {
      const d = more.current;
      if (!d?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !d.contains(e.target as Node)) d.open = false;
    };
    document.addEventListener("keydown", shut);
    document.addEventListener("pointerdown", shut);
    return () => {
      document.removeEventListener("keydown", shut);
      document.removeEventListener("pointerdown", shut);
    };
  }, []);
  return (
    <>
    <nav aria-label="Main" data-calm-top className="calm-top">
      <a href="#scan-top" className="calm-btn">
        Check a message
      </a>
      <Link href="/wall" className="calm-btn">
        Naughty List
      </Link>
      <Link href="/progress" className="calm-btn">
        Progress
      </Link>
      <details ref={more} data-calm-more className="calm-more">
        <summary className="calm-btn">More</summary>
        <div className="calm-list">
          <Link href="/learned">Feedback</Link>
          <Link href="/#demo">Demo</Link>
          <Link href="/games">Games</Link>
          <Link href="/trust">Trust</Link>
          <ThemeSwitcher />
        </div>
      </details>
    </nav>
    <FunSwitch className="view-switch calm-only" />
    </>
  );
}
