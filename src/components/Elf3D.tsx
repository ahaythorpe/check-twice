"use client";
// The 3D Elf (v3.6 Elf Agent). A small three.js Elf built from simple shapes:
// no model file to download. three.js loads only after the page has painted
// and only when the Elf is on screen. It idles. tilts while thinking. and hops
// to stamp. Reduced motion. no WebGL or any error: the drawn Elf still shows.
import { useEffect, useRef, useState } from "react";
import { NERD_ELF_SRC } from "@/lib/art";

export type ElfMood = "idle" | "thinking" | "stamp";

function webglOk(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Elf3D({ size = 96, mood = "idle", className = "" }: { size?: number; mood?: ElfMood; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const moodRef = useRef<ElfMood>(mood);
  const stampAt = useRef(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (mood === "stamp" && moodRef.current !== "stamp") stampAt.current = performance.now();
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !webglOk()) return;
    let stop = () => {};
    let cancelled = false;

    const start = async () => {
      try {
        const THREE = await import("three");
        if (cancelled) return;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(size, size);
        renderer.domElement.setAttribute("aria-hidden", "true");
        renderer.domElement.style.display = "block";
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
        camera.position.set(0, 1.45, 7.6);
        camera.lookAt(0, 1.3, 0);
        scene.add(new THREE.HemisphereLight(0xfff6e0, 0x6a5a48, 1.5));
        const sun = new THREE.DirectionalLight(0xffffff, 1.8);
        sun.position.set(2, 4, 5);
        scene.add(sun);

        // Shaped after Bella's drawn Detective Elf (16 Dec: "too much like a toy"): a big head with real eyes.
        // brown hair. a green deerstalker with a red bow and holly. a red coat with cream fur. a green cape.
        // gloves. boots and the magnifying glass. Soft matte materials. no plastic shine.
        const mat = (color: number, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
        const skin = mat(0xf3c9a2, 0.7), green = mat(0x4f7a3a), cape = mat(0x2f5a2c), red = mat(0xa8252b), cream = mat(0xf5e8cf, 1), brown = mat(0x55361f), hair = mat(0x7a4a26, 0.95), gold = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.35, metalness: 0.6 }), dark = mat(0x23160f, 0.5), white = mat(0xffffff, 0.4), blush = mat(0xee9f95, 0.9), wax = mat(0xc8102e, 0.45);
        const mesh = (g: ConstructorParameters<typeof THREE.Mesh>[0], m: ConstructorParameters<typeof THREE.Mesh>[1], x = 0, y = 0, z = 0) => {
          const o = new THREE.Mesh(g, m);
          o.position.set(x, y, z);
          return o;
        };
        const flat = (o: InstanceType<typeof THREE.Mesh>, sx: number, sy: number, sz: number) => (o.scale.set(sx, sy, sz), o);

        const elf = new THREE.Group();
        // cape behind. coat. fur hem and collar. belt and buckle. two buttons
        const capeMesh = flat(mesh(new THREE.ConeGeometry(0.86, 1.15, 32), cape, 0, 0.92, -0.26), 1, 1, 0.55); // hangs behind. the boots show
        const coat = mesh(new THREE.CylinderGeometry(0.34, 0.62, 1.0, 32), red, 0, 0.8);
        const hem = mesh(new THREE.TorusGeometry(0.6, 0.1, 12, 32), cream, 0, 0.32);
        hem.rotation.x = Math.PI / 2;
        const collar = mesh(new THREE.TorusGeometry(0.38, 0.13, 12, 32), cream, 0, 1.3);
        collar.rotation.x = Math.PI / 2;
        const belt = mesh(new THREE.CylinderGeometry(0.475, 0.5, 0.13, 32), brown, 0, 0.7);
        const buckle = mesh(new THREE.BoxGeometry(0.2, 0.19, 0.06), gold, 0, 0.7, 0.47);
        elf.add(capeMesh, coat, hem, collar, belt, buckle, mesh(new THREE.SphereGeometry(0.045, 10, 8), gold, 0, 1.0, 0.42), mesh(new THREE.SphereGeometry(0.045, 10, 8), gold, 0, 0.88, 0.46));
        // legs and boots
        for (const x of [-0.24, 0.24]) {
          elf.add(mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.3, 14), brown, x, 0.16), flat(mesh(new THREE.SphereGeometry(0.2, 18, 12), brown, x, 0.08, 0.1), 1, 0.65, 1.45));
        }
        // head: a big soft face like the drawing
        const head = new THREE.Group();
        head.position.y = 1.92;
        head.add(flat(mesh(new THREE.SphereGeometry(0.6, 40, 30), skin), 1.04, 0.96, 0.96));
        // hair: a cap at the back and tufts over the brow and by the cheeks
        head.add(mesh(new THREE.SphereGeometry(0.63, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.6), hair, 0, 0.02, -0.1));
        for (const [x, y, r] of [[-0.3, 0.3, 0.2], [-0.08, 0.36, 0.2], [0.16, 0.34, 0.2], [0.36, 0.26, 0.17], [-0.52, -0.02, 0.17], [0.52, -0.02, 0.17], [-0.48, -0.24, 0.13], [0.48, -0.24, 0.13]] as const) head.add(flat(mesh(new THREE.SphereGeometry(r, 14, 10), hair, x, y, 0.38 - Math.abs(x) * 0.5), 1, 1.1, 0.6));
        // pointed ears
        for (const sgn of [-1, 1]) {
          const ear = flat(mesh(new THREE.ConeGeometry(0.17, 0.62, 14), skin, sgn * 0.72, 0.04, -0.02), 1, 1, 0.45);
          ear.rotation.z = -sgn * 1.2;
          head.add(ear, flat(mesh(new THREE.SphereGeometry(0.1, 12, 10), blush, sgn * 0.33, -0.17, 0.47), 1.25, 0.7, 0.35));
        }
        // eyes: white. brown iris. pupil. a catch light. and a lid that closes to blink
        const lids: InstanceType<typeof THREE.Mesh>[] = [];
        for (const sgn of [-1, 1]) {
          const eye = new THREE.Group();
          eye.position.set(sgn * 0.215, 0.0, 0.5);
          eye.add(flat(mesh(new THREE.SphereGeometry(0.125, 20, 16), white), 1, 1.12, 0.55), flat(mesh(new THREE.SphereGeometry(0.085, 18, 14), mat(0x5a3418, 0.4), 0, -0.005, 0.045), 1, 1.1, 0.5), flat(mesh(new THREE.SphereGeometry(0.05, 14, 12), dark, 0, -0.005, 0.07), 1, 1.1, 0.5), mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.03, 0.04, 0.095));
          const lid = flat(mesh(new THREE.SphereGeometry(0.135, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin, 0, 0.0, 0.005), 1, 1.12, 0.62);
          lid.scale.y = 0.05;
          lids.push(lid);
          eye.add(lid);
          const brow = flat(mesh(new THREE.CapsuleGeometry(0.022, 0.15, 4, 8), hair, 0, 0.19, 0.03), 1, 1, 0.6);
          brow.rotation.z = Math.PI / 2 + sgn * 0.22;
          eye.add(brow);
          head.add(eye);
        }
        head.add(flat(mesh(new THREE.SphereGeometry(0.06, 14, 10), mat(0xe9a888, 0.7), 0, -0.13, 0.58), 1, 0.85, 0.8));
        const smile = mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 20, Math.PI * 0.8), dark, 0, -0.2, 0.53);
        smile.rotation.z = Math.PI + Math.PI * 0.1;
        head.add(smile);
        // deerstalker: crown. brim front and back. red bow on top. holly with berries
        const hat = new THREE.Group();
        hat.position.y = 0.2;
        hat.add(flat(mesh(new THREE.SphereGeometry(0.66, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.47), green), 1.03, 0.92, 1));
        hat.add(flat(mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.05, 28), green, 0, 0.1, 0.34), 1, 1, 0.9), flat(mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.05, 28), green, 0, 0.12, -0.36), 1, 1, 0.8));
        for (const sgn of [-1, 1]) hat.add(flat(mesh(new THREE.SphereGeometry(0.15, 14, 10), red, sgn * 0.15, 0.62, 0), 1.25, 0.8, 0.55));
        hat.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), red, 0, 0.62, 0.02));
        for (const [x, y, rz] of [[0.36, 0.42, -0.5], [0.5, 0.33, -1.1]] as const) {
          const leaf = flat(mesh(new THREE.SphereGeometry(0.15, 12, 8), cape, x, y, 0.3), 1.3, 0.55, 0.25);
          leaf.rotation.z = rz;
          hat.add(leaf);
        }
        for (const [x, y] of [[0.36, 0.3], [0.44, 0.24], [0.33, 0.22]] as const) hat.add(mesh(new THREE.SphereGeometry(0.055, 10, 8), wax, x, y, 0.42));
        head.add(hat);
        // left arm holds the stamp. right arm holds the magnifying glass
        const sleeve = new THREE.CapsuleGeometry(0.115, 0.42, 6, 14);
        const armL = new THREE.Group();
        armL.position.set(-0.46, 1.2, 0.05);
        const sleeveL = mesh(sleeve, red, -0.14, -0.24);
        sleeveL.rotation.z = -0.5;
        const cuffL = mesh(new THREE.TorusGeometry(0.12, 0.06, 10, 18), cream, -0.26, -0.44);
        cuffL.rotation.set(Math.PI / 2, 0.5, 0);
        const stamp = new THREE.Group();
        stamp.position.set(-0.31, -0.62, 0.08);
        stamp.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 10), brown, 0, 0.1), mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.09, 16), wax, 0, -0.06));
        armL.add(sleeveL, cuffL, mesh(new THREE.SphereGeometry(0.14, 16, 12), brown, -0.31, -0.54, 0.04), stamp);
        const armR = new THREE.Group();
        armR.position.set(0.46, 1.2, 0.05);
        const sleeveR = mesh(sleeve, red, 0.14, -0.24);
        sleeveR.rotation.z = 0.5;
        const cuffR = mesh(new THREE.TorusGeometry(0.12, 0.06, 10, 18), cream, 0.26, -0.44);
        cuffR.rotation.set(Math.PI / 2, -0.5, 0);
        const glass = new THREE.Group();
        glass.position.set(0.33, -0.5, 0.12);
        const rim = mesh(new THREE.TorusGeometry(0.21, 0.035, 10, 28), gold, 0, 0.42);
        glass.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.34, 10), gold, 0, 0.1), rim, mesh(new THREE.CircleGeometry(0.21, 28), new THREE.MeshStandardMaterial({ color: 0xcfe9f7, transparent: true, opacity: 0.45, roughness: 0.1 }), 0, 0.42));
        armR.add(sleeveR, cuffR, mesh(new THREE.SphereGeometry(0.14, 16, 12), brown, 0.31, -0.54, 0.04), glass);
        const shadow = flat(mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16 }), 0, 0.01), 1, 1, 1);
        shadow.rotation.x = -Math.PI / 2;
        elf.add(head, armL, armR);
        scene.add(elf, shadow);
        // A soft light from the front left and a warm rim from behind. like the drawing's shading.
        const fill = new THREE.DirectionalLight(0xffe9c9, 0.7);
        fill.position.set(-3, 2, 3);
        const rimLight = new THREE.DirectionalLight(0xfff0d0, 0.9);
        rimLight.position.set(0, 3, -4);
        scene.add(fill, rimLight);

        el.appendChild(renderer.domElement);
        setLive(true);

        let raf = 0;
        let visible = true;
        const io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          if (visible && !raf) raf = requestAnimationFrame(tick);
        });
        io.observe(el);
        const t0 = performance.now();
        function tick(now: number) {
          raf = 0;
          const t = (now - t0) / 1000;
          const m = moodRef.current;
          // No turntable spin: the Elf faces you. shifts its weight. breathes and blinks like a living thing.
          elf.rotation.y = Math.sin(t * 0.6) * 0.14;
          elf.position.y = 0;
          elf.scale.y = 1 + Math.sin(t * 1.8) * 0.012;
          const blink = t % 4.3;
          const shut = blink > 4.12 ? 1 : 0.05;
          for (const lid of lids) lid.scale.y += (shut * 1.12 - lid.scale.y) * 0.5;
          const tiltTo = m === "thinking" ? 0.2 + Math.sin(t * 2.2) * 0.04 : Math.sin(t * 0.9) * 0.035;
          head.rotation.z += (tiltTo - head.rotation.z) * 0.12;
          head.rotation.x = m === "thinking" ? 0.06 : Math.sin(t * 0.7) * 0.02;
          // Thinking: the magnifying glass comes up to the eye.
          const raise = m === "thinking" ? 0.95 + Math.sin(t * 3.2) * 0.05 : 0.08 + Math.sin(t * 1.1) * 0.03;
          armR.rotation.z += (raise - armR.rotation.z) * 0.12;
          let stampArm = 0;
          if (m === "stamp") {
            const s = Math.min((now - stampAt.current) / 900, 1);
            elf.position.y = Math.sin(s * Math.PI) * 0.4;
            stampArm = s < 0.55 ? -1.5 * (s / 0.55) : -1.5 * (1 - (s - 0.55) / 0.45); // up. then down with the stamp
          }
          armL.rotation.z += (stampArm - armL.rotation.z) * 0.35;
          renderer.render(scene, camera);
          if (visible) raf = requestAnimationFrame(tick);
        }
        raf = requestAnimationFrame(tick);

        stop = () => {
          cancelAnimationFrame(raf);
          io.disconnect();
          scene.traverse((o) => {
            const any = o as unknown as { geometry?: { dispose(): void }; material?: { dispose(): void } };
            any.geometry?.dispose();
            any.material?.dispose();
          });
          renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        // No 3D today: the drawn Elf stays.
        setLive(false);
      }
    };

    // Wait for the page to settle first so the first paint stays fast.
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const timer = idle ? idle(() => void start(), { timeout: 2000 }) : window.setTimeout(() => void start(), 600);
    return () => {
      cancelled = true;
      if (!idle) clearTimeout(timer);
      stop();
    };
  }, [size]);

  return (
    <div ref={box} data-elf3d={live ? "live" : "still"} className={`relative shrink-0 ${className}`} style={{ width: size, height: size }}>
      {!live && (
        // The drawn Elf: shown first. and always with Reduce Motion or no WebGL.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={NERD_ELF_SRC} alt="" width={size} height={size} className="size-full object-contain" />
      )}
    </div>
  );
}
