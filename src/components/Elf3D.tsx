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
        camera.position.set(0, 1.2, 7.2);
        camera.lookAt(0, 1.1, 0);
        scene.add(new THREE.HemisphereLight(0xfff6e0, 0x24324a, 1.6));
        const sun = new THREE.DirectionalLight(0xffffff, 1.8);
        sun.position.set(2, 4, 5);
        scene.add(sun);

        const mat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.55 });
        const skin = mat(0xf2c7a0), green = mat(0x1f7a4d), red = mat(0xc8102e), gold = mat(0xe9b949), white = mat(0xffffff), dark = mat(0x1d1d24);
        const mesh = (g: ConstructorParameters<typeof THREE.Mesh>[0], m: ConstructorParameters<typeof THREE.Mesh>[1], x = 0, y = 0, z = 0) => {
          const o = new THREE.Mesh(g, m);
          o.position.set(x, y, z);
          return o;
        };

        const elf = new THREE.Group();
        const body = mesh(new THREE.CylinderGeometry(0.62, 0.8, 1.2, 24), green, 0, 0.6);
        const belt = mesh(new THREE.CylinderGeometry(0.71, 0.73, 0.16, 24), dark, 0, 0.55);
        const buckle = mesh(new THREE.BoxGeometry(0.26, 0.2, 0.06), gold, 0, 0.55, 0.72);
        const head = new THREE.Group();
        head.position.y = 1.65;
        head.add(mesh(new THREE.SphereGeometry(0.58, 32, 24), skin));
        const earGeo = new THREE.ConeGeometry(0.14, 0.5, 12);
        const earL = mesh(earGeo, skin, -0.6, 0.05);
        earL.rotation.z = Math.PI / 2.4;
        const earR = mesh(earGeo, skin, 0.6, 0.05);
        earR.rotation.z = -Math.PI / 2.4;
        const eyeGeo = new THREE.SphereGeometry(0.075, 12, 12);
        head.add(earL, earR, mesh(eyeGeo, dark, -0.2, 0.08, 0.53), mesh(eyeGeo, dark, 0.2, 0.08, 0.53), mesh(new THREE.SphereGeometry(0.08, 12, 12), red, 0, -0.06, 0.58));
        const hat = new THREE.Group();
        hat.position.y = 0.42;
        hat.add(mesh(new THREE.TorusGeometry(0.5, 0.11, 12, 32), white, 0, 0, 0));
        hat.children[0].rotation.x = Math.PI / 2;
        const cone = mesh(new THREE.ConeGeometry(0.5, 1.1, 24), red, 0, 0.55);
        hat.add(cone, mesh(new THREE.SphereGeometry(0.14, 16, 12), white, 0, 1.12));
        head.add(hat);
        const armGeo = new THREE.CapsuleGeometry(0.14, 0.55, 6, 12);
        const armL = mesh(armGeo, green, -0.82, 0.75);
        armL.rotation.z = 0.35;
        const armR = new THREE.Group();
        armR.position.set(0.8, 1.05, 0);
        const armRMesh = mesh(armGeo, green, 0, -0.32);
        const stamp = new THREE.Group();
        stamp.position.y = -0.72;
        stamp.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 10), gold, 0, 0.1), mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 20), red, 0, -0.08));
        armR.add(armRMesh, stamp);
        const shadow = mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18 }), 0, 0.01);
        shadow.rotation.x = -Math.PI / 2;
        elf.add(body, belt, buckle, head, armL, armR);
        scene.add(elf, shadow);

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
          elf.rotation.y = Math.sin(t * 0.8) * 0.45;
          elf.position.y = Math.sin(t * 2.2) * 0.05;
          head.rotation.z = m === "thinking" ? Math.sin(t * 3) * 0.18 : Math.sin(t * 1.3) * 0.04;
          hat.rotation.z = Math.sin(t * 2.6) * 0.08;
          armR.rotation.x = m === "thinking" ? -0.9 + Math.sin(t * 4) * 0.15 : 0;
          if (m === "stamp") {
            const s = Math.min((now - stampAt.current) / 900, 1);
            const hop = Math.sin(s * Math.PI);
            elf.position.y = hop * 0.45;
            elf.rotation.y = s * Math.PI * 2;
            armR.rotation.x = s < 0.6 ? -2.4 * (s / 0.6) : -2.4 * (1 - (s - 0.6) / 0.4);
          }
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
