"use client";
// Small 3D scenes in a blocky toy style. made from shapes in code (no model files). One per
// room of the Elf's Workshop. plus "snatch": the villain sneaks off with your parcel or money
// and gets netted (Bella. 18 Dec). three.js loads only when a scene is on screen. It rests
// when scrolled away. holds one still picture for reduced motion. and shows nothing if the
// browser has no 3D.
import { useEffect, useRef } from "react";

export type Scene = "snatch" | "mail" | "desk" | "library" | "stamp" | "family" | "deliver";
export type Loot = "parcel" | "money" | "gift";
export type Sneak = "bird" | "beast";

type Props = { scene: Scene; caption: string; loot?: Loot; sneak?: Sneak; colour?: number; good?: boolean };

export function ElfScene3D({ scene, caption, loot = "parcel", sneak = "bird", colour = 0x8e8e9a, good = false }: Props) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let stop = () => {};
    let gone = false;
    void import("three").then((THREE) => {
      if (gone) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        return;
      }
      const height = 270;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.display = "block";
      el.appendChild(renderer.domElement);
      const stage = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1.4, 0.1, 100);
      camera.position.set(0, 3.2, 8.6);
      camera.lookAt(0, 1.3, 0);
      const size = () => {
        const width = el.clientWidth || 320;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        // keep the whole stage in view on a narrow phone
        camera.fov = width / height < 1.3 ? 44 : 34;
        camera.updateProjectionMatrix();
      };
      size();
      stage.add(new THREE.HemisphereLight(0xfff4dc, 0x3a2a55, 1.6));
      const sun = new THREE.DirectionalLight(0xffffff, 1.7);
      sun.position.set(3, 6, 5);
      stage.add(sun);

      // ---------- building blocks ----------
      type Three = InstanceType<typeof THREE.Object3D>;
      const mats = new Map<number, InstanceType<typeof THREE.MeshStandardMaterial>>();
      const mat = (c: number) => mats.get(c) ?? mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true })).get(c)!;
      const put = <T extends Three>(o: T, x = 0, y = 0, z = 0, into: Three = stage) => (o.position.set(x, y, z), into.add(o), o);
      const cube = (w: number, h: number, d: number, c: number, x = 0, y = 0, z = 0, into: Three = stage) => put(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)), x, y, z, into);
      const ball = (r: number, c: number, x = 0, y = 0, z = 0, into: Three = stage) => put(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(c)), x, y, z, into);
      const cone = (r: number, h: number, c: number, x = 0, y = 0, z = 0, into: Three = stage, sides = 8) => put(new THREE.Mesh(new THREE.ConeGeometry(r, h, sides), mat(c)), x, y, z, into);
      const tube = (r: number, h: number, c: number, x = 0, y = 0, z = 0, into: Three = stage, sides = 12) => put(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, sides), mat(c)), x, y, z, into);
      const group = (x = 0, y = 0, z = 0, into: Three = stage) => put(new THREE.Group(), x, y, z, into);

      // the floor: a round stage with a gold rim
      tube(4.6, 0.3, 0x6b3b22, 0, -0.16, 0, stage, 32);
      const rim = put(new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.07, 6, 48), mat(0xf2c14e)), 0, 0, 0);
      rim.rotation.x = Math.PI / 2;

      const elf = (x: number, z = 0) => {
        const g = group(x, 0, z);
        cube(0.22, 0.4, 0.26, 0x55361f, -0.17, 0.2, 0, g);
        cube(0.22, 0.4, 0.26, 0x55361f, 0.17, 0.2, 0, g);
        cube(0.7, 0.75, 0.45, 0xa8252b, 0, 0.77, 0, g);
        cube(0.72, 0.12, 0.47, 0xf5e8cf, 0, 0.45, 0, g);
        const head = group(0, 1.55, 0, g);
        cube(0.72, 0.62, 0.6, 0xf3c9a2, 0, 0, 0, head);
        cube(0.1, 0.12, 0.05, 0x23160f, -0.16, 0.02, 0.31, head);
        cube(0.1, 0.12, 0.05, 0x23160f, 0.16, 0.02, 0.31, head);
        cube(0.22, 0.05, 0.05, 0xa8252b, 0, -0.17, 0.31, head);
        for (const side of [-1, 1]) cone(0.13, 0.42, 0xf3c9a2, side * 0.46, 0.04, 0, head, 4).rotation.z = -side * 1.3;
        cone(0.48, 0.66, 0x2f7a3a, 0, 0.6, 0, head, 6);
        ball(0.11, 0xf5e8cf, 0, 0.98, 0, head);
        const arms = [-1, 1].map((side) => {
          const arm = group(side * 0.44, 1.05, 0, g);
          cube(0.18, 0.6, 0.2, 0xa8252b, 0, -0.27, 0, arm);
          cube(0.2, 0.18, 0.22, 0x55361f, 0, -0.62, 0, arm);
          return arm;
        });
        return { g, head, arms };
      };

      const villain = (x: number) => {
        const g = group(x, 0, 0.4);
        const bird = sneak === "bird";
        cube(0.16, 0.45, 0.16, 0xd9822b, -0.2, 0.22, 0, g);
        cube(0.16, 0.45, 0.16, 0xd9822b, 0.2, 0.22, 0, g);
        cube(0.9, 0.85, 0.7, colour, 0, 0.85, 0, g);
        const head = group(0.1, 1.55, 0.05, g);
        cube(0.66, 0.6, 0.6, bird ? 0x2b2b33 : colour, 0, 0, 0, head);
        cube(0.7, 0.18, 0.64, 0x14141a, 0, 0.08, 0, head); // the robber mask
        for (const side of [-1, 1]) cube(0.12, 0.1, 0.05, 0xffffff, side * 0.15, 0.08, 0.33, head);
        if (bird) cone(0.17, 0.75, 0xf2a93b, 0, -0.14, 0.62, head, 4).rotation.x = Math.PI / 2;
        else {
          cube(0.34, 0.24, 0.3, 0xf5e8cf, 0, -0.16, 0.4, head);
          for (const side of [-1, 1]) cone(0.16, 0.34, colour, side * 0.22, 0.45, 0, head, 4);
        }
        cube(0.68, 0.22, 0.62, 0x1d1d26, 0, 0.4, 0, head); // beanie
        const wings = [-1, 1].map((side) => cube(0.14, 0.62, 0.5, colour, side * 0.55, 0.9, 0, g));
        return { g, head, wings };
      };

      const loots = (x: number, y: number, z = 0.4) => {
        const g = group(x, y, z);
        if (loot === "money") {
          ball(0.42, 0xc9a24a, 0, 0.36, 0, g);
          cone(0.2, 0.3, 0xc9a24a, 0, 0.82, 0, g);
          tube(0.14, 0.08, 0x55361f, 0, 0.68, 0, g);
          cube(0.08, 0.3, 0.04, 0x2f7a3a, 0, 0.36, 0.42, g);
          for (const side of [-1, 1]) tube(0.17, 0.06, 0xf2c14e, side * 0.5, 0.05, 0.2, g);
        } else {
          cube(0.8, 0.6, 0.7, loot === "gift" ? 0x7c4ddb : 0xc98a4b, 0, 0.3, 0, g);
          cube(0.14, 0.62, 0.72, loot === "gift" ? 0xf2c14e : 0xf5e8cf, 0, 0.3, 0, g);
          if (loot === "gift") for (const side of [-1, 1]) ball(0.15, 0xf2c14e, side * 0.14, 0.7, 0, g);
        }
        return g;
      };

      const letter = (into: Three = stage) => {
        const g = group(0, 0, 0, into);
        cube(0.7, 0.45, 0.06, 0xfffaf0, 0, 0, 0, g);
        ball(0.09, 0xc8102e, 0, 0, 0.06, g);
        return g;
      };

      const snow = Array.from({ length: 40 }, (_, i) => {
        const f = ball(0.03 + (i % 3) * 0.012, 0xffffff, ((i * 37) % 90) / 10 - 4.5, 0, -2 - (i % 5) * 0.4);
        return { f, seed: i * 0.37 };
      });

      const ease = (v: number) => {
        const c = Math.min(1, Math.max(0, v));
        return c * c * (3 - 2 * c);
      };
      const part = (t: number, from: number, to: number) => ease((t - from) / (to - from));
      const lerp = (a: number, b: number, v: number) => a + (b - a) * v;

      // ---------- the scenes: each returns what moves ----------
      let play: (t: number) => void = () => {};

      if (scene === "snatch") {
        cube(1.2, 0.5, 1, 0x8a5228, 0, 0.25, 0.4); // the doorstep
        const thief = villain(-4);
        const prize = loots(0, 0.5);
        const hero = elf(4.4, 0.4);
        const net = group(0, 6, 0.4);
        const mesh = put(new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.9, 12, 4, true), new THREE.MeshBasicMaterial({ color: 0xfff4dc, wireframe: true })), 0, 0.9, 0, net);
        mesh.renderOrder = 1;
        play = (s) => {
          const t = s % 8;
          const sneaking = part(t, 0, 2.2);
          const fleeing = part(t, 2.8, 4.2);
          const x = lerp(lerp(-4.2, -0.75, sneaking), 1.9, fleeing);
          thief.g.position.set(x, Math.abs(Math.sin(t * (t < 4.2 ? 9 : 0))) * 0.14, 0.4);
          thief.g.rotation.y = t < 2.8 ? 0.7 : lerp(0.7, 1.1, fleeing) * (t < 4.4 ? 1 : 0);
          if (t > 4.6 && t < 6.4) thief.g.rotation.z = Math.sin(t * 22) * 0.1;
          else thief.g.rotation.z = 0;
          thief.head.rotation.y = t > 2.2 && t < 2.8 ? Math.sin(t * 14) * 0.6 : 0;
          thief.wings[1].rotation.z = t > 2.2 && t < 4.6 ? 1.2 : 0;
          const held = t > 2.4 && t < 6.2;
          const back = part(t, 6.2, 7);
          if (held) prize.position.set(x + 0.75, 0.75 + thief.g.position.y, 0.6);
          else if (t >= 6.2) prize.position.set(lerp(2.65, 0, back), lerp(0.75, 0.5, back) + Math.sin(back * Math.PI) * 1.6, 0.4);
          else prize.position.set(0, 0.5, 0.4);
          net.position.set(1.9, t < 4.2 ? 6 : lerp(6, 0, part(t, 4.2, 4.6)), 0.4);
          net.visible = t >= 4.2 && t < 7.4;
          const arrive = part(t, 4.4, 5.6);
          hero.g.position.set(lerp(4.6, 3.3, arrive), Math.abs(Math.sin(arrive * Math.PI * 3)) * 0.5 + (t > 6.6 ? Math.abs(Math.sin(t * 8)) * 0.3 : 0), 0.4);
          hero.g.rotation.y = -0.7;
          hero.arms[0].rotation.z = t > 6.6 ? -2.4 : 0;
          thief.g.visible = t < 7.6;
        };
      } else if (scene === "deliver") {
        const hero = elf(-3.4, 0.4);
        const prize = loots(0, 1);
        cube(1.5, 2.4, 0.3, 0x2f7a3a, 2.6, 1.2, -0.6); // a friendly front door
        ball(0.09, 0xf2c14e, 2.15, 1.15, -0.4);
        play = (s) => {
          const t = s % 6;
          const walk = part(t, 0, 3);
          hero.g.position.set(lerp(-3.6, 1.1, walk), Math.abs(Math.sin(t * (walk < 1 ? 8 : 0))) * 0.15, 0.4);
          hero.g.rotation.y = walk < 1 ? 1 : 0;
          hero.arms[1].rotation.x = walk < 1 ? -1.3 : 0;
          hero.arms[1].rotation.z = t > 4 ? 2.4 + Math.sin(t * 9) * 0.3 : 0;
          prize.position.set(hero.g.position.x + (walk < 1 ? 0.6 : 0.9), walk < 1 ? 0.85 + hero.g.position.y : lerp(0.85, 0, part(t, 3, 3.6)), 0.9);
        };
      } else if (scene === "mail") {
        const hero = elf(-1.2, 0.3);
        cube(1.2, 1.9, 0.9, 0xc8102e, 2.1, 0.95, 0);
        const lid = tube(0.6, 0.9, 0xc8102e, 2.1, 1.9, 0, stage, 16);
        lid.rotation.x = Math.PI / 2;
        cube(0.7, 0.1, 0.05, 0x23060a, 2.1, 1.75, 0.47);
        const post = [0, 1, 2].map(() => letter());
        play = (t) => {
          hero.arms[1].rotation.x = -1.6 + Math.sin(t * 5.7) * 0.9;
          hero.g.position.y = Math.abs(Math.sin(t * 5.7)) * 0.08;
          hero.g.rotation.y = 0.5;
          post.forEach((l, i) => {
            const k = (t * 0.55 + i / 3) % 1;
            l.position.set(lerp(-0.6, 2.1, k), lerp(1.3, 1.75, k) + Math.sin(k * Math.PI) * 1.7, lerp(0.8, 0.5, k));
            l.rotation.z = (1 - k) * 2.5;
            l.scale.setScalar(k > 0.92 ? (1 - k) * 12 : 1);
          });
        };
      } else if (scene === "desk") {
        const hero = elf(-1.9, 0.2);
        cube(3, 0.2, 1.6, 0xc98a4b, 0.6, 1, 0.2);
        for (const x of [-0.7, 1.9]) cube(0.18, 0.95, 1.4, 0x8a5228, x, 0.47, 0.2);
        const page = group(0.5, 1.14, 0.3);
        cube(1.7, 0.05, 1.1, 0xfffaf0, 0, 0, 0, page);
        const marks = [-0.28, 0.04, 0.36].map((z, i) => cube(0.9 - i * 0.14, 0.04, 0.14, 0xffd54a, -0.1, 0.05, z, page));
        tube(0.05, 1, 0xe8e0d0, 2, 1.6, -0.2);
        cone(0.4, 0.4, 0x2f8f5b, 1.75, 2.1, -0.1).rotation.z = 0.5;
        ball(0.14, 0xffe99a, 1.7, 1.95, 0);
        const glass = group(0.5, 2.1, 0.6);
        put(new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.09, 8, 20), mat(0xf2c14e)), 0, 0, 0, glass);
        cube(0.13, 0.7, 0.13, 0x55361f, 0.5, -0.55, 0, glass).rotation.z = 0.75;
        play = (t) => {
          glass.position.set(0.5 + Math.sin(t * 1.4) * 0.75, 1.9 + Math.sin(t * 2.8) * 0.15, 0.7);
          glass.rotation.x = -0.6;
          hero.g.rotation.y = 0.8;
          hero.head.rotation.y = Math.sin(t * 1.4) * 0.3;
          hero.arms[1].rotation.x = -1.3;
          marks.forEach((m, i) => (m.scale.x = part(t % 6, 0.8 + i * 1.1, 1.4 + i * 1.1) || 0.001));
        };
      } else if (scene === "library") {
        cube(5.6, 3.4, 0.4, 0x5a3a22, 0, 1.7, -1.6);
        const spines = [0xa3312f, 0x2f6b4f, 0xd9a441, 0x3b4f8a, 0x7c4ddb];
        for (let row = 0; row < 3; row++) for (let i = 0; i < 16; i++) cube(0.24, 0.72 + ((i * 7 + row) % 3) * 0.08, 0.3, spines[(i + row * 2) % 5], -2.55 + i * 0.34, 0.55 + row * 1.05, -1.3);
        const hero = elf(-1.6, 0.6);
        const book = group(0, 1.5, 0);
        const covers = [-1, 1].map((side) => {
          const half = group(0, 0, 0, book);
          cube(0.7, 0.95, 0.09, 0xa3312f, side * 0.36, 0, -0.06, half);
          cube(0.62, 0.85, 0.05, 0xfffaf0, side * 0.35, 0, 0.02, half);
          return half;
        });
        play = (s) => {
          const t = s % 7;
          const out = part(t, 0.3, 2.2);
          book.position.set(lerp(1.6, -0.2, out), lerp(2.6, 1.7, out) + Math.sin(t * 2.4) * 0.08, lerp(-1.3, 1.1, out));
          const openness = part(t, 2.2, 3.2);
          covers[0].rotation.y = (1 - openness) * 1.45;
          covers[1].rotation.y = -(1 - openness) * 1.45;
          hero.g.rotation.y = 0.9;
          hero.arms[1].rotation.x = -1.7 * out;
          hero.head.rotation.x = openness * 0.2;
        };
      } else if (scene === "stamp") {
        const verdict = good ? 0x1e8e5a : 0xc8102e;
        cube(3, 0.3, 2, 0xc98a4b, 0, 0.6, 0.3);
        cube(2.2, 0.06, 1.4, 0xfffaf0, 0, 0.8, 0.3);
        const seal = tube(0.55, 0.05, verdict, 0, 0.86, 0.3, stage, 14);
        const stamper = group(0, 3, 0.3);
        tube(0.62, 0.3, verdict, 0, 0.15, 0, stamper, 14);
        tube(0.18, 0.9, 0x8a5228, 0, 0.75, 0, stamper);
        ball(0.32, 0x8a5228, 0, 1.3, 0, stamper);
        const hero = elf(-2.4, 0.3);
        const bits = Array.from({ length: 24 }, (_, i) => cube(0.1, 0.1, 0.1, [0xf2c14e, verdict, 0xffffff][i % 3], 0, -5, 0));
        play = (s) => {
          const t = s % 5;
          const down = part(t, 1, 1.35);
          const up = part(t, 2, 2.8);
          stamper.position.y = lerp(lerp(3, 0.85, down), 3, up);
          seal.visible = t > 1.35;
          camera.position.x = t > 1.35 && t < 1.7 ? Math.sin(t * 70) * 0.1 : 0;
          hero.g.rotation.y = 0.8;
          hero.arms[1].rotation.x = -2.6 + down * 2 - up * 2;
          const burst = (t - 1.35) / 1.6;
          bits.forEach((b, i) => {
            const a = (i / bits.length) * Math.PI * 2;
            if (burst < 0 || burst > 1) b.position.y = -5;
            else {
              b.position.set(Math.cos(a) * burst * 3, 0.9 + Math.sin(burst * Math.PI) * (1 + (i % 4) * 0.4), 0.3 + Math.sin(a) * burst * 1.6);
              b.rotation.set(burst * 9, burst * 7, 0);
            }
          });
        };
      } else {
        // family: by the fire
        cube(2.4, 2.4, 0.6, 0x9a4a32, 0, 1.2, -1.4);
        cube(2.8, 0.25, 0.8, 0xf5e8cf, 0, 2.5, -1.35);
        cube(1.3, 1.2, 0.1, 0x1c0d05, 0, 0.6, -1.08);
        const flames = [-0.3, 0, 0.3].map((x, i) => cone(0.24, 0.8 - (i % 2) * 0.2, [0xff7a1a, 0xffd54a, 0xff5a2a][i], x, 0.45, -0.9, stage, 6));
        const glow = put(new THREE.PointLight(0xff9a3a, 8, 9), 0, 1, 0);
        const people = [elf(-2, 0.4), elf(1.7, 0.6), elf(2.7, 0)];
        people[1].g.scale.setScalar(0.82);
        people[2].g.scale.setScalar(0.66);
        const hearts = Array.from({ length: 6 }, () => {
          const h = group();
          ball(0.13, 0xe5394b, -0.09, 0.05, 0, h);
          ball(0.13, 0xe5394b, 0.09, 0.05, 0, h);
          cone(0.2, 0.26, 0xe5394b, 0, -0.11, 0, h, 8).rotation.z = Math.PI;
          return h;
        });
        play = (t) => {
          flames.forEach((f, i) => f.scale.set(1, 0.85 + Math.sin(t * (9 + i * 2) + i) * 0.2, 1));
          glow.intensity = 7 + Math.sin(t * 11) * 2;
          people[0].g.rotation.y = 0.7;
          people[1].g.rotation.y = -0.6;
          people[2].g.rotation.y = -0.9;
          people[0].arms[1].rotation.x = -1.3 + Math.sin(t * 3) * 0.2;
          people[2].arms[0].rotation.z = -2.3 + Math.sin(t * 7) * 0.3;
          hearts.forEach((h, i) => {
            const k = (t * 0.3 + i / hearts.length) % 1;
            h.position.set(lerp(-1.6, 1.8, (i * 0.37) % 1) + Math.sin(k * 7) * 0.2, 1.6 + k * 2.4, 0.4);
            h.scale.setScalar(Math.sin(k * Math.PI));
          });
        };
      }

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let frame = 0;
      let seen = true;
      const clock = new THREE.Clock();
      let t = 0;
      const draw = () => {
        t += Math.min(clock.getDelta(), 0.05);
        play(t);
        for (const { f, seed } of snow) f.position.y = 4.6 - ((t * 0.5 + seed * 2.3) % 4.8);
        renderer.render(stage, camera);
      };
      const loop = () => {
        draw();
        frame = seen ? requestAnimationFrame(loop) : 0;
      };
      if (still) {
        t = 5.2;
        draw();
      } else loop();
      const watch = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        if (seen && !frame && !still) {
          clock.getDelta();
          loop();
        }
      });
      watch.observe(el);
      const resize = () => (size(), draw());
      addEventListener("resize", resize);
      stop = () => {
        cancelAnimationFrame(frame);
        watch.disconnect();
        removeEventListener("resize", resize);
        stage.traverse((o) => {
          if (o instanceof THREE.Mesh) o.geometry.dispose();
        });
        for (const m of mats.values()) m.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    });
    return () => {
      gone = true;
      stop();
    };
  }, [scene, loot, sneak, colour, good]);

  return (
    <figure data-scene={scene} className="scene3d">
      <div ref={box} className="scene3d-stage" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
