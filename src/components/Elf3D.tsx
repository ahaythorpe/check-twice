"use client";
// The 3D Elf (v3.6 Elf Agent. brought to life in v3.7.0 Elf Alive). A small
// three.js Elf built from simple shapes: no model file to download. three.js
// loads only after the page has painted and only when the Elf is on screen.
// v3.7.0 animates it like a hand drawn character: springs instead of snaps.
// uneven blinks. breathing. glances and eyes that follow your finger. a hat
// that lags and bounces. a magnifier that sweeps while thinking. a stamp with
// a crouch. hop. squash and settle. and a wind up and throw for the catch.
// Drop-in model: set NEXT_PUBLIC_ELF_GLB=/models/elf.glb and put a sculpted
// Elf there (see docs/ELF-GLB.md). Its clips named idle. thinking. stamp and
// throw play on the same moods. If it fails to load the shapes Elf is used.
// Reduced motion. no WebGL or any error: the drawn Elf still shows.
import { useEffect, useRef, useState } from "react";
import { NERD_ELF_SRC } from "@/lib/art";
import { BLINK_S, blinkShut, nextBlinkGap, spring, stampPose, throwPose, type Spring } from "@/lib/anim";

export type ElfMood = "idle" | "thinking" | "stamp" | "throw";
const ELF_GLB = process.env.NEXT_PUBLIC_ELF_GLB ?? "";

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
  const moodAt = useRef(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (mood !== moodRef.current) moodAt.current = performance.now();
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
        const looks: InstanceType<typeof THREE.Group>[] = [];
        const brows: InstanceType<typeof THREE.Mesh>[] = [];
        for (const sgn of [-1, 1]) {
          const eye = new THREE.Group();
          eye.position.set(sgn * 0.215, 0.0, 0.5);
          // the iris. pupil and catch light sit in a group that slides to look around
          const look = new THREE.Group();
          look.add(flat(mesh(new THREE.SphereGeometry(0.085, 18, 14), mat(0x5a3418, 0.4), 0, -0.005, 0.045), 1, 1.1, 0.5), flat(mesh(new THREE.SphereGeometry(0.05, 14, 12), dark, 0, -0.005, 0.07), 1, 1.1, 0.5), mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.03, 0.04, 0.095));
          looks.push(look);
          eye.add(flat(mesh(new THREE.SphereGeometry(0.125, 20, 16), white), 1, 1.12, 0.55), look);
          const lid = flat(mesh(new THREE.SphereGeometry(0.135, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin, 0, 0.0, 0.005), 1, 1.12, 0.62);
          lid.scale.y = 0.05;
          lids.push(lid);
          eye.add(lid);
          const brow = flat(mesh(new THREE.CapsuleGeometry(0.022, 0.15, 4, 8), hair, 0, 0.19, 0.03), 1, 1, 0.6);
          brow.rotation.z = Math.PI / 2 + sgn * 0.22;
          brows.push(brow);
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
        const rig = new THREE.Group();
        rig.add(elf);
        scene.add(rig, shadow);
        // A soft light from the front left and a warm rim from behind. like the drawing's shading.
        const fill = new THREE.DirectionalLight(0xffe9c9, 0.7);
        fill.position.set(-3, 2, 3);
        const rimLight = new THREE.DirectionalLight(0xfff0d0, 0.9);
        rimLight.position.set(0, 3, -4);
        scene.add(fill, rimLight);

        // v3.7.0: a sculpted model can stand in for the shapes Elf. Same rig. same moods.
        let mixer: InstanceType<typeof THREE.AnimationMixer> | null = null;
        const clips: Partial<Record<ElfMood, InstanceType<typeof THREE.AnimationAction>>> = {};
        let playing: InstanceType<typeof THREE.AnimationAction> | null = null;
        if (ELF_GLB) {
          try {
            const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
            const gltf = await new GLTFLoader().loadAsync(ELF_GLB);
            if (cancelled) return;
            const model = gltf.scene;
            const bb = new THREE.Box3().setFromObject(model);
            const h = bb.max.y - bb.min.y || 1;
            const k = 2.6 / h;
            model.scale.setScalar(k);
            const c = bb.getCenter(new THREE.Vector3());
            model.position.set(-c.x * k, -bb.min.y * k, -c.z * k);
            elf.visible = false;
            rig.add(model);
            mixer = new THREE.AnimationMixer(model);
            for (const clip of gltf.animations) {
              const n = clip.name.toLowerCase();
              const m: ElfMood | null = n.includes("think") ? "thinking" : n.includes("stamp") ? "stamp" : n.includes("throw") ? "throw" : n.includes("idle") ? "idle" : null;
              if (m && !clips[m]) clips[m] = mixer.clipAction(clip);
            }
            for (const m of ["stamp", "throw"] as const) {
              clips[m]?.setLoop(THREE.LoopOnce, 1);
              if (clips[m]) clips[m]!.clampWhenFinished = true;
            }
          } catch {
            // No model or a bad file: the shapes Elf stays.
            elf.visible = true;
            mixer = null;
          }
        }

        el.appendChild(renderer.domElement);
        setLive(true);

        // Eyes follow a finger or the mouse when it is near. otherwise they glance around.
        let pointerAt = -1e9;
        const pointer = { x: 0, y: 0 };
        const onPointer = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          pointer.x = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
          pointer.y = Math.max(-1, Math.min(1, (e.clientY - cy) / 260));
          pointerAt = performance.now();
        };
        window.addEventListener("pointermove", onPointer, { passive: true });
        window.addEventListener("pointerdown", onPointer, { passive: true });

        let raf = 0;
        let visible = true;
        const io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          if (visible && !raf) {
            last = performance.now();
            raf = requestAnimationFrame(tick);
          }
        });
        io.observe(el);

        // Every moving part is a spring so poses blend like a drawn in-between. never a snap.
        const sp = () => ({ x: 0, v: 0 }) as Spring;
        const S = { headZ: sp(), headX: sp(), headY: sp(), armR: sp(), armRx: sp(), armL: sp(), hatZ: sp(), hatY: sp(), lookX: sp(), lookY: sp(), lean: sp(), brow: sp() };
        let blinkAt = 1.2;
        let blinkTwice = false;
        let glanceAt = 2;
        const glance = { x: 0, y: 0 };
        let last = performance.now();
        const t0 = last;
        let prevHeadY = 0;
        function tick(now: number) {
          raf = 0;
          const dt = Math.min((now - last) / 1000, 0.1);
          last = now;
          const t = (now - t0) / 1000;
          const m = moodRef.current;
          const since = (now - moodAt.current) / 1000;

          // breathing and weight shift: slow. a little out of step with each other
          const breath = Math.sin(t * 1.6);
          rig.rotation.y = Math.sin(t * 0.45) * 0.12 + Math.sin(t * 0.17) * 0.05;
          rig.rotation.z = Math.sin(t * 0.45 + 1.2) * 0.02;

          // where to look: a nearby finger wins. else a glance every few seconds
          if (t > glanceAt) {
            glance.x = (Math.random() * 2 - 1) * 0.8;
            glance.y = (Math.random() * 2 - 1) * 0.4;
            glanceAt = t + 1.4 + Math.random() * 2.6;
          }
          const following = now - pointerAt < 2500;
          let lookX = following ? pointer.x : glance.x;
          let lookY = following ? pointer.y : glance.y;

          // thinking: the magnifier sweeps across in a slow figure of eight and the head and eyes follow it
          let headZ = Math.sin(t * 0.9) * 0.035;
          let headX = Math.sin(t * 0.7) * 0.02;
          let wantArmR = 0.08 + breath * 0.025;
          let wantArmRx = 0;
          let brow = 0;
          if (m === "thinking") {
            const sweep = Math.sin(t * 1.5);
            wantArmR = 1.0 + Math.sin(t * 3.0) * 0.06;
            wantArmRx = sweep * 0.35;
            headZ = 0.16;
            headX = 0.05;
            lookX = -sweep * 0.9;
            lookY = 0.1;
            brow = 0.12;
          }
          S.lookX = spring(S.lookX, lookX, dt, 260, 22);
          S.lookY = spring(S.lookY, lookY, dt, 260, 22);
          spring(S.headY, S.lookX.x * 0.28, dt, 60, 11);
          spring(S.headZ, headZ, dt, 90, 12);
          spring(S.headX, headX - S.lookY.x * 0.08, dt, 90, 12);
          spring(S.armR, wantArmR, dt, 110, 13);
          spring(S.armRx, wantArmRx, dt, 80, 10);
          spring(S.brow, brow, dt, 140, 14);

          // stamp and throw poses come from the timing curves in lib/anim
          let lift = 0;
          let squash = 1 + breath * 0.012;
          let wantArmL = 0;
          let lean = 0;
          if (m === "stamp") {
            const p = stampPose(since);
            lift = p.lift;
            squash *= p.squash;
            wantArmL = p.arm;
          } else if (m === "throw") {
            const p = throwPose(since);
            wantArmL = -p.arm;
            lean = p.lean;
          }
          spring(S.armL, wantArmL, dt, m === "stamp" || m === "throw" ? 600 : 120, m === "stamp" || m === "throw" ? 30 : 13);
          spring(S.lean, lean, dt, 300, 22);

          rig.position.y = lift;
          rig.scale.set(1 + (1 - squash) * 0.6, squash, 1 + (1 - squash) * 0.6);
          rig.rotation.x = S.lean.x;
          shadow.scale.setScalar(1 - Math.max(0, lift) * 0.6);

          head.rotation.set(S.headX.x, S.headY.x, S.headZ.x);
          head.position.y = 1.92 + breath * 0.008;
          for (const look of looks) look.position.set(S.lookX.x * 0.035, -S.lookY.x * 0.025, 0);
          for (const b of brows) b.position.y = 0.19 + S.brow.x * 0.2;
          armR.rotation.z = S.armR.x;
          armR.rotation.x = S.armRx.x;
          armL.rotation.z = S.armL.x;
          armL.position.y = armR.position.y = 1.2 + breath * 0.012;

          // the hat lags behind the head and bounces when the Elf lands
          const headVel = (S.headY.x - prevHeadY) / Math.max(dt, 1e-3);
          prevHeadY = S.headY.x;
          spring(S.hatZ, -S.headZ.v * 0.06 - headVel * 0.02, dt, 70, 6);
          spring(S.hatY, -rig.position.y * 0.12 + (1 - squash) * 0.6, dt, 90, 7);
          hat.rotation.z = S.hatZ.x;
          hat.rotation.y = -headVel * 0.03;
          hat.position.y = 0.2 + S.hatY.x;

          // blinks: uneven gaps. now and then a double blink. eyes shut on the stamp's landing
          if (t > blinkAt + BLINK_S) {
            blinkAt = t + (blinkTwice ? 0.12 : nextBlinkGap());
            blinkTwice = !blinkTwice && Math.random() < 0.25;
          }
          let shut = blinkShut(t - blinkAt);
          if (m === "stamp" && since > 0.5 && since < 0.7) shut = Math.max(shut, 0.85);
          for (const lid of lids) lid.scale.y = 0.05 + shut * 1.07;

          if (mixer) {
            const want = clips[m] ?? clips.idle ?? null;
            if (want && want !== playing) {
              want.reset().play();
              if (playing) playing.crossFadeTo(want, 0.25, false);
              playing = want;
            }
            mixer.update(dt);
          }

          renderer.render(scene, camera);
          if (visible) raf = requestAnimationFrame(tick);
        }
        raf = requestAnimationFrame(tick);

        stop = () => {
          cancelAnimationFrame(raf);
          io.disconnect();
          window.removeEventListener("pointermove", onPointer);
          window.removeEventListener("pointerdown", onPointer);
          mixer?.stopAllAction();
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
