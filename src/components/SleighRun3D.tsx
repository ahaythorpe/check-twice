"use client";
// Sleigh Run (Bella. 18 Dec): a boxy Santa in a boxy sleigh with two boxy reindeer flies down a snowy
// three lane road. Catch the real gifts (green bow). Dodge the scam traps. A trap stops the run for two
// seconds with one red flag line from the checker. Plain three.js, shapes made from boxes in code, no
// model files and no new libraries, the same way as ElfScene3D. three.js loads only on this page. The
// run rests when the game is scrolled away or the tab is hidden. Reduced motion or no 3D shows a still
// picture and the red flag lines as text. The rules are in src/lib/sleigh.ts.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Group, Mesh, Object3D } from "three";
import { FAR_Z, HIT_Z, RUN_SECONDS, TRAPS, TRAP_NAME, TRAVEL_SECONDS, flagLabel, flagLine, newRun, progress, scoreCard, steer, step, type Kind, type Run } from "@/lib/sleigh";

const LANE_X = 2.4;
type Phase = "ready" | "run" | "done";
interface Hud {
  phase: Phase;
  gifts: number;
  dodged: number;
  left: number;
  paused: boolean;
  flag: string;
  flagTitle: string;
}
const START: Hud = { phase: "ready", gifts: 0, dodged: 0, left: RUN_SECONDS, paused: false, flag: "", flagTitle: "" };

// `attract` is the little live preview on Home (Bella. 19 Dec: where are the beautiful 3D animations?). The sleigh flies
// by itself, catching gifts and dodging scam traps. No buttons and no keys, so the page still scrolls. It loads three.js
// only when it is on screen. With Reduce Motion it is a still picture.
export function SleighRun3D({ attract = false, sms }: { attract?: boolean; sms?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const game = useRef<{ start: () => void; steer: (d: number) => void } | null>(null);
  const [mode, setMode] = useState<"loading" | "3d" | "still">("loading");
  const [force, setForce] = useState(false);
  const [hud, setHud] = useState<Hud>(START);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches && !force) {
      queueMicrotask(() => setMode("still"));
      return;
    }
    let gone = false;
    let stop = () => {};
    let waitFor: IntersectionObserver | undefined;
    const ready = attract
      ? new Promise<void>((go) => {
          waitFor = new IntersectionObserver(([e]) => e.isIntersecting && go());
          waitFor.observe(el);
        })
      : Promise.resolve();
    void ready.then(() => import("three")).then((THREE) => {
      if (gone) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
      } catch {
        setMode("still");
        return;
      }
      setMode("3d");
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
      el.appendChild(renderer.domElement);
      const stage = new THREE.Scene();
      stage.background = new THREE.Color(0x15264a);
      stage.fog = new THREE.Fog(0x15264a, 22, 58);
      const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
      camera.position.set(0, 4.8, 9);
      camera.lookAt(0, 0.4, -6);
      const size = () => {
        const w = el.clientWidth || 320;
        const h = el.clientHeight || 420;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.fov = w / h < 0.9 ? 62 : 46; // keep all three lanes in view on a narrow phone
        camera.updateProjectionMatrix();
      };
      size();
      stage.add(new THREE.HemisphereLight(0xfff4dc, 0x3a2a55, 1.7));
      const sun = new THREE.DirectionalLight(0xffffff, 1.6);
      sun.position.set(3, 8, 5);
      stage.add(sun);

      // ---------- building blocks ----------
      const mats = new Map<number, InstanceType<typeof THREE.MeshStandardMaterial>>();
      const mat = (c: number) => mats.get(c) ?? mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true })).get(c)!;
      const put = <T extends Object3D>(o: T, x = 0, y = 0, z = 0, into: Object3D = stage) => (o.position.set(x, y, z), into.add(o), o);
      const cube = (w: number, h: number, d: number, c: number, x = 0, y = 0, z = 0, into: Object3D = stage) => put(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)), x, y, z, into);
      const ball = (r: number, c: number, x = 0, y = 0, z = 0, into: Object3D = stage) => put(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(c)), x, y, z, into);
      const cone = (r: number, h: number, c: number, x = 0, y = 0, z = 0, into: Object3D = stage) => put(new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mat(c)), x, y, z, into);
      const tube = (r: number, h: number, c: number, x = 0, y = 0, z = 0, into: Object3D = stage) => put(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 10), mat(c)), x, y, z, into);
      const group = (x = 0, y = 0, z = 0, into: Object3D = stage) => put(new THREE.Group(), x, y, z, into);

      // the road and the snow beside it
      cube(10.6, 0.2, 140, 0xdfe9f5, 0, -0.1, -60);
      cube(60, 0.1, 140, 0xf4f8ff, 0, -0.25, -60);
      const dashes: Mesh[] = [];
      for (const x of [-LANE_X / 2 - 0.0, LANE_X / 2]) for (let i = 0; i < 14; i++) dashes.push(cube(0.14, 0.03, 1.6, 0xa9bdd8, x * 1, 0.01, -i * 4) as Mesh);
      const trees: Group[] = [];
      for (const side of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const g = group(side * (7 + (i % 3) * 1.8), 0, -i * 7);
          tube(0.25, 1.2, 0x6b3b22, 0, 0.6, 0, g);
          cone(1.1, 2.2, 0x1f6b3a, 0, 2, 0, g);
          cone(0.8, 1.6, 0x2a8a4a, 0, 3.1, 0, g);
          trees.push(g);
        }
      }
      const flakes: Mesh[] = [];
      for (let i = 0; i < 40; i++) flakes.push(cube(0.1, 0.1, 0.1, 0xffffff, (Math.random() - 0.5) * 16, Math.random() * 9, -Math.random() * 40) as Mesh);

      // Santa, the sleigh and two reindeer
      const sleigh = group(0, 0.35, 0);
      const body = group(0, 0, 0, sleigh);
      cube(1.6, 0.5, 2.2, 0xb3202a, 0, 0.45, 0.1, body);
      cube(1.7, 0.15, 2.3, 0xf2c14e, 0, 0.72, 0.1, body);
      cube(0.12, 0.12, 2.8, 0xf2c14e, -0.7, 0.05, 0, body);
      cube(0.12, 0.12, 2.8, 0xf2c14e, 0.7, 0.05, 0, body);
      const santa = group(0, 0.75, 0.3, body);
      cube(0.7, 0.8, 0.55, 0xc8102e, 0, 0.45, 0, santa);
      cube(0.74, 0.12, 0.58, 0xf5e8cf, 0, 0.1, 0, santa);
      cube(0.55, 0.5, 0.5, 0xf3c9a2, 0, 1.1, 0, santa);
      cube(0.6, 0.3, 0.12, 0xffffff, 0, 0.95, 0.27, santa);
      cone(0.34, 0.6, 0xc8102e, 0, 1.6, 0, santa);
      ball(0.12, 0xffffff, 0, 1.95, 0, santa);
      cube(0.9, 0.6, 0.5, 0x7a4a2a, 0, 0.9, -0.9, body); // his sack of gifts
      const deer: Group[] = [];
      for (const dx of [-0.55, 0.55]) {
        const d = group(dx, 0.1, -3, sleigh);
        cube(0.5, 0.55, 1.0, 0x8a5a33, 0, 0.8, 0, d);
        cube(0.4, 0.4, 0.45, 0x8a5a33, 0, 1.2, -0.65, d);
        ball(0.09, dx < 0 ? 0xc8102e : 0x8a5a33, 0, 1.2, -0.92, d);
        for (const lx of [-0.15, 0.15]) for (const lz of [-0.35, 0.35]) cube(0.12, 0.55, 0.12, 0x5a3a1f, lx, 0.27, lz, d);
        for (const ax of [-0.18, 0.18]) cube(0.06, 0.4, 0.06, 0xe8d8b0, ax, 1.55, -0.6, d);
        deer.push(d);
      }
      for (const dz of [-1.4, -3]) cube(0.05, 0.05, 1.7, 0x3a2a1a, 0, 0.7, dz * 0.9, sleigh);

      // things that come down the road. made when needed and kept for next time
      const looks: Record<Kind, () => Group> = {
        gift: () => {
          const g = group();
          cube(1.1, 0.9, 1.1, 0xc8102e, 0, 0.45, 0, g);
          cube(1.14, 0.18, 0.3, 0x1f9d55, 0, 0.9, 0, g);
          cube(0.3, 0.18, 1.14, 0x1f9d55, 0, 0.9, 0, g);
          ball(0.22, 0x1f9d55, 0, 1.1, 0, g);
          return g;
        },
        parcel: () => trap(() => {
          const g = group();
          cube(1.5, 1.0, 0.12, 0xffffff, 0, 1.0, 0.1, g);
          cube(0.5, 0.3, 0.14, 0xc8102e, 0.35, 0.8, 0.12, g);
          cube(0.8, 0.08, 0.14, 0xa9bdd8, -0.2, 1.25, 0.12, g);
          return g;
        }, 0xf5f5f5, 0x2a2a35),
        toll: () => trap(() => {
          const g = group();
          tube(0.07, 1.8, 0x55555f, 0, 0.9, 0, g);
          cube(1.5, 1.0, 0.1, 0xf2c14e, 0, 1.7, 0, g);
          cube(0.9, 0.5, 0.12, 0x2a2a35, 0, 1.7, 0.02, g);
          return g;
        }, 0x8a8a95, 0x2a2a35),
        phone: () => trap(() => {
          const g = group();
          cube(0.75, 1.3, 0.14, 0x15151c, 0, 1.0, 0, g);
          cube(0.6, 1.1, 0.16, 0x38c172, 0, 1.0, 0.01, g);
          cube(1.0, 0.45, 0.1, 0xffffff, 0.3, 1.9, 0, g);
          return g;
        }, 0x6b4a8a, 0x2a2a35),
      };
      // a scam trap: the item, a red warning ring on the road and a sneaky villain behind it
      function trap(item: () => Group, skin: number, dark: number): Group {
        const g = group();
        g.add(item());
        const ring = put(new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.08, 6, 18), mat(0xe0262f)), 0, 0.05, 0.1, g);
        ring.rotation.x = Math.PI / 2;
        const v = group(0.9, 0, -0.5, g);
        cube(0.55, 0.9, 0.4, skin, 0, 0.55, 0, v);
        cube(0.5, 0.4, 0.4, dark, 0, 1.2, 0, v);
        cube(0.1, 0.1, 0.05, 0xff3b3b, -0.12, 1.25, 0.21, v);
        cube(0.1, 0.1, 0.05, 0xff3b3b, 0.12, 1.25, 0.21, v);
        cone(0.1, 0.5, dark, 0, 1.2, 0.4, v).rotation.x = Math.PI / 2;
        return g;
      }
      const free: Record<Kind, Group[]> = { gift: [], parcel: [], toll: [], phone: [] };
      const live = new Map<number, { g: Group; kind: Kind }>();

      // ---------- the game ----------
      let run: Run = newRun(1);
      let phase: Phase = "ready";
      let seen = true;
      let scroll = 0;
      let sx = 0;
      let shake = 0;
      let frame = 0;
      let last = "";
      const clock = new THREE.Clock();
      const sync = () => {
        const next: Hud = { phase, gifts: run.gifts, dodged: run.dodged, left: Math.max(0, Math.ceil(RUN_SECONDS - run.t)), paused: run.pause > 0, flag: run.flag, flagTitle: run.flagTitle };
        const key = JSON.stringify(next);
        if (key !== last) {
          last = key;
          setHud(next);
        }
      };
      game.current = {
        start: () => {
          for (const [, v] of live) {
            v.g.visible = false;
            free[v.kind].push(v.g);
          }
          live.clear();
          run = newRun((Math.random() * 1e9) | 0);
          phase = "run";
          clock.getDelta();
          sync();
        },
        steer: (d) => {
          if (phase === "run" && run.pause === 0) steer(run, d);
        },
      };

      const draw = () => {
        if (attract) {
          // the sleigh flies itself: it goes for the gifts and slides round the scam traps
          if (phase !== "run") game.current?.start();
          else if (run.pause === 0) {
            const ahead = run.things.filter((t) => progress(run, t) > 0.4).sort((a, b) => progress(run, b) - progress(run, a));
            const next = ahead[0];
            let want = run.lane;
            if (next?.kind === "gift") want = next.lane;
            else if (next && next.lane === run.lane) want = [0, 1, 2].find((l) => l !== next.lane && !ahead.some((o) => o.kind !== "gift" && o.lane === l)) ?? run.lane;
            if (want !== run.lane) steer(run, want > run.lane ? 1 : -1);
          }
        }
        const dt = Math.min(clock.getDelta(), 0.05);
        const playing = phase === "run" && seen && !document.hidden;
        if (playing) {
          for (const ev of step(run, dt)) if (ev.type === "hit") shake = 0.5;
          if (run.done) phase = "done";
        }
        const speed = phase === "run" ? (run.pause > 0 ? 0 : 44 / TRAVEL_SECONDS) : 4;
        scroll += speed * dt;
        dashes.forEach((m, i) => (m.position.z = -52 + (((i % 14) * 4 + scroll) % 56)));
        trees.forEach((g, i) => (g.position.z = -57 + (((i % 9) * 7 + scroll) % 63)));
        flakes.forEach((f, i) => (f.position.y = 9 - ((clock.elapsedTime * 1.2 + i * 0.7) % 9)));
        // things on the road
        const ids = new Set(run.things.map((t) => t.id));
        for (const [id, v] of live) {
          if (!ids.has(id)) {
            v.g.visible = false;
            free[v.kind].push(v.g);
            live.delete(id);
          }
        }
        for (const t of phase === "run" || phase === "done" ? run.things : []) {
          let v = live.get(t.id);
          if (!v) {
            const g = free[t.kind].pop() ?? looks[t.kind]();
            g.visible = true;
            v = { g, kind: t.kind };
            live.set(t.id, v);
          }
          const p = Math.min(1.05, progress(run, t));
          v.g.position.set((t.lane - 1) * LANE_X, 0, HIT_Z - FAR_Z * (1 - p));
        }
        // the sleigh slides to its lane and leans into the turn
        const target = (run.lane - 1) * LANE_X;
        sx += (target - sx) * Math.min(1, dt * 10);
        shake = Math.max(0, shake - dt);
        sleigh.position.x = sx + (shake > 0 ? Math.sin(clock.elapsedTime * 60) * 0.12 : 0);
        sleigh.rotation.z = -(target - sx) * 0.12;
        sleigh.position.y = 0.35 + Math.sin(clock.elapsedTime * 3) * 0.08;
        deer.forEach((d, i) => (d.rotation.x = Math.sin(clock.elapsedTime * 6 + i) * 0.08));
        sync();
        renderer.render(stage, camera);
      };
      const loop = () => {
        draw();
        frame = seen ? requestAnimationFrame(loop) : 0;
      };
      loop();
      const watch = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        if (seen && !frame) {
          clock.getDelta();
          loop();
        }
      });
      watch.observe(el);

      // ---------- steering: keys, taps on the left or right half, swipes ----------
      const key = (e: KeyboardEvent) => {
        const k = e.key.toLowerCase();
        const dir = k === "arrowleft" || k === "a" ? -1 : k === "arrowright" || k === "d" ? 1 : 0;
        if (!dir) return;
        if (phase === "run") e.preventDefault();
        game.current?.steer(dir);
      };
      let down: { x: number } | null = null;
      const pdown = (e: PointerEvent) => (down = { x: e.clientX });
      const pup = (e: PointerEvent) => {
        if (!down || phase !== "run") return void (down = null);
        const dx = e.clientX - down.x;
        const r = el.getBoundingClientRect();
        game.current?.steer(Math.abs(dx) > 30 ? dx : e.clientX < r.left + r.width / 2 ? -1 : 1);
        down = null;
      };
      if (!attract) {
        addEventListener("keydown", key);
        el.addEventListener("pointerdown", pdown);
        el.addEventListener("pointerup", pup);
      }
      const resize = () => (size(), draw());
      addEventListener("resize", resize);
      stop = () => {
        cancelAnimationFrame(frame);
        watch.disconnect();
        removeEventListener("keydown", key);
        removeEventListener("resize", resize);
        el.removeEventListener("pointerdown", pdown);
        el.removeEventListener("pointerup", pup);
        stage.traverse((o) => {
          if (o instanceof THREE.Mesh) o.geometry.dispose();
        });
        for (const m of mats.values()) m.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
        game.current = null;
      };
    });
    return () => {
      waitFor?.disconnect();
      gone = true;
      stop();
    };
  }, [force]);

  const card = scoreCard(hud);
  if (attract) {
    return (
      <div aria-hidden className="relative w-full">
        {/* A still of the game until it loads, so there is never a big empty box (PRD v53). */}
        <div ref={box} data-sleigh-attract style={mode === "loading" ? { background: "#15264a url(/art/web/still-sleigh.jpg) center / cover" } : undefined} className={`pointer-events-none h-[190px] w-full overflow-hidden rounded-3xl bg-[#15264a] ring-4 ring-white sm:h-[230px] ${mode === "still" ? "hidden" : ""}`} />
        {mode === "still" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/art/chatgpt/father-christmas.png" alt="" width={160} height={160} className="mx-auto h-40 w-auto" />
        )}
      </div>
    );
  }
  return (
    <section aria-label="Sleigh Run game" className="flex w-full flex-col gap-3">
      <div className="relative">
        <div ref={box} data-sleigh-box className={`ring-4 ring-white h-[62svh] max-h-[560px] min-h-[380px] w-full touch-none overflow-hidden rounded-3xl bg-[#15264a] select-none ${mode === "still" ? "hidden" : ""}`} />
        {mode === "loading" && <p className="absolute inset-0 grid place-items-center text-[15px] font-bold text-white">Hitching up the reindeer...</p>}
        {mode === "3d" && (
          <>
            {hud.phase === "run" && (
              <Link href="/" data-sleigh-exit className="absolute bottom-3 left-3 z-10 rounded-full bg-black/70 px-3 py-1.5 text-[14px] font-extrabold text-white no-underline">
                ✕ Exit
              </Link>
            )}
            <div aria-hidden className="pointer-events-none absolute inset-x-3 top-3 flex justify-between gap-2 text-[15px] font-extrabold">
              <span className="rounded-full bg-black/60 px-3 py-1 text-white">🎁 {hud.gifts}</span>
              <span className="rounded-full bg-black/60 px-3 py-1 text-white">🛡 {hud.dodged}</span>
              <span className="rounded-full bg-black/60 px-3 py-1 text-white">0:{String(hud.left).padStart(2, "0")}</span>
            </div>
            {hud.phase === "run" && hud.paused && (
              <div role="status" data-red-flag className="absolute inset-x-3 top-14 rounded-2xl border-4 border-[#7a0c1e] bg-[#fff1ee] p-3 text-left shadow-lg">
                <p className="text-[12px] font-extrabold tracking-wider text-[#b3202a] uppercase">Red flag{hud.flagTitle ? `: ${hud.flagTitle}` : ""}</p>
                <p className="display text-lg leading-snug font-bold text-[#1b1b1b]">{hud.flag}</p>
              </div>
            )}
            {hud.phase === "ready" && (
              <div className="absolute inset-0 grid place-items-center p-4">
                <div className="card flex max-w-sm flex-col gap-3 text-center">
                  <h2 className="display text-2xl font-bold">Sleigh Run</h2>
                  <p className="text-[15px]">Catch the gifts with the green bow. Dodge the scam traps. Steer with the arrow keys, A and D, a tap on the left or right, or a swipe.</p>
                  <button type="button" data-sleigh-start onClick={() => game.current?.start()} className="btn btn-check w-full text-[18px]">
                    Start the run
                  </button>
                </div>
              </div>
            )}
            {hud.phase === "done" && (
              <div className="absolute inset-0 grid place-items-center p-4">
                <div data-score-card className="card flex max-w-sm flex-col gap-3 text-center">
                  <h2 className="display text-2xl font-bold">That is the run</h2>
                  <p className="display text-xl font-bold">{card}</p>
                  <p data-sleigh-send className="text-[15px] font-bold">Got an odd message? Send it to the Elf.</p>
                  {sms && (
                    <a href={sms} data-sleigh-sms className="btn btn-check w-full justify-center text-[17px] no-underline">
                      💬 Text the Elf on iMessage
                    </a>
                  )}
                  <Link href="/#scan-top" className="chip w-full justify-center border-ink bg-white text-[16px] font-bold no-underline">
                    Check it here on the web
                  </Link>
                  <button type="button" onClick={() => game.current?.start()} className="chip w-full justify-center border-ink bg-white text-[16px] font-bold">
                    Play again
                  </button>
                  <Link href="/" data-sleigh-home className="chip w-full justify-center border-ink bg-white text-[16px] font-bold no-underline">
                    ← Back to Home
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {mode === "3d" && (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => game.current?.steer(-1)} aria-label="Steer left" className="green-btn w-full text-[20px]">
            ◀ Left
          </button>
          <button type="button" onClick={() => game.current?.steer(1)} aria-label="Steer right" className="green-btn w-full text-[20px]">
            Right ▶
          </button>
        </div>
      )}
      <p role="status" aria-live="polite" className="sr-only">
        {hud.paused ? `Red flag. ${hud.flag}` : hud.phase === "done" ? card : ""}
      </p>

      {mode === "still" && (
        <div data-sleigh-still className="card flex flex-col gap-3 text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/chatgpt/father-christmas.png" alt="Santa getting ready to fly his sleigh" width={160} height={160} className="mx-auto h-40 w-auto" />
          <h2 className="display text-xl font-bold">The Sleigh Run, in words</h2>
          <p className="text-[15px]">A sleigh flies down a snowy road. Gifts with a green bow are good. Scam traps are bad, and each one teaches a red flag:</p>
          <ul className="flex flex-col gap-2">
            {TRAPS.map((k) => (
              <li key={k} className="rounded-xl bg-white p-3 text-[15px] ring-1 ring-line">
                <b>{TRAP_NAME[k]}.</b> <span className="text-[13px] font-bold text-[#b3202a]">{flagLabel(k)}:</span> {flagLine(k)}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => {
              setMode("loading");
              setForce(true);
            }} className="chip w-full justify-center border-ink bg-white text-[16px] font-bold">
            Play anyway (it moves)
          </button>
        </div>
      )}
    </section>
  );
}
