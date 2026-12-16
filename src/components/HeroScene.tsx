// The scene behind the whole home page: one drawn scene per country theme
// (Bella's regional themes canvas. 14 Dec. made the full page background on
// 15 Dec). Snow and a lit tree at dusk for the USA. a frosted cottage and a
// post box for the UK. a sunny gold beach with a gum tree and a surfboard
// for Australia. and a night globe with a sleigh for the
// rest of the world. All four are in the page and CSS shows the one for the
// theme. so the right scene is there on the first paint. Decoration only.
// v3.7.0 Elf Alive: the sky (plx-far). the middle (plx-mid) and the front
// (plx-near) of each scene are tagged so ParallaxDriver can give them depth.

import { Floaters } from "./Floaters";
import { ParallaxDriver } from "./ParallaxDriver";
import { SceneLife } from "./SceneLife";

function Tree({ x, y, s = 1, snow = true, glow = false }: { x: number; y: number; s?: number; snow?: boolean; glow?: boolean }) {
  const tiers = [
    { w: 30, top: -150, bottom: -112 },
    { w: 44, top: -128, bottom: -84 },
    { w: 58, top: -100, bottom: -50 },
    { w: 72, top: -68, bottom: -12 },
  ];
  const baubles: [number, number, string][] = [[-10, -118, "#b3202a"], [12, -96, "#e9b949"], [-22, -78, "#e9b949"], [20, -66, "#b3202a"], [-34, -40, "#b3202a"], [2, -44, "#e9b949"], [36, -30, "#b3202a"], [-12, -22, "#e9b949"]];
  const lights: [number, number][] = [[-6, -128], [8, -110], [-18, -96], [22, -84], [-30, -62], [0, -70], [30, -52], [-44, -30], [-16, -34], [18, -22], [48, -20]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow && <circle cx="0" cy="-80" r="92" fill="#ffd98a" opacity="0.22" />}
      <rect x="-7" y="-14" width="14" height="20" rx="2" fill="#6b3f1d" stroke="#3d2a10" strokeWidth="2" />
      {tiers.map((t, i) => (
        <g key={i}>
          <path d={`M0 ${t.top} L${t.w} ${t.bottom} Q${t.w * 0.5} ${t.bottom + 9} 0 ${t.bottom + 3} Q${-t.w * 0.5} ${t.bottom + 9} ${-t.w} ${t.bottom} Z`} fill={i % 2 ? "#1f5a41" : "#1b4a36"} stroke="#12281f" strokeWidth="2.5" strokeLinejoin="round" />
          {snow && <path d={`M0 ${t.top} L${t.w * 0.42} ${t.top + (t.bottom - t.top) * 0.42} Q${t.w * 0.2} ${t.top + (t.bottom - t.top) * 0.36} 0 ${t.top + (t.bottom - t.top) * 0.46} Q${-t.w * 0.2} ${t.top + (t.bottom - t.top) * 0.36} ${-t.w * 0.42} ${t.top + (t.bottom - t.top) * 0.42} Z`} fill="#ffffff" opacity="0.95" />}
        </g>
      ))}
      <path d="M-40 -34 Q-10 -18 44 -40 M-30 -66 Q0 -52 30 -72 M-20 -98 Q0 -88 22 -102" fill="none" stroke="#e9b949" strokeWidth="1.4" opacity="0.8" />
      {baubles.map(([bx, by, c], i) => (
        <circle key={i} cx={bx} cy={by} r="4.2" fill={c} stroke="#3d2a10" strokeWidth="1.2" />
      ))}
      {lights.map(([lx, ly], i) => (
        <circle key={i} className={`tw tw${i % 3}`} cx={lx} cy={ly} r="2" fill="#fff3b0" />
      ))}
      <path d="M0 -168 l4.5 10 11 1.2 -8.2 7.4 2.4 10.8 -9.7 -5.6 -9.7 5.6 2.4 -10.8 -8.2 -7.4 11 -1.2z" fill="#e9b949" stroke="#3d2a10" strokeWidth="1.6" strokeLinejoin="round" />
      {/* presents */}
      <g stroke="#3d2a10" strokeWidth="1.6">
        <rect x="-52" y="-10" width="22" height="16" rx="2" fill="#b3202a" />
        <path d="M-41 -10 v16 M-52 -2 h22" stroke="#e9b949" strokeWidth="2.4" />
        <rect x="26" y="-6" width="18" height="12" rx="2" fill="#138a9e" />
        <path d="M35 -6 v12" stroke="#ffffff" strokeWidth="2.2" />
        <rect x="46" y="-12" width="16" height="18" rx="2" fill="#e9b949" />
        <path d="M54 -12 v18 M46 -4 h16" stroke="#b3202a" strokeWidth="2.2" />
      </g>
    </g>
  );
}

const Flakes = ({ fill = "#ffffff" }: { fill?: string }) => (
  <g fill={fill}>
    {[[24, 40, 2], [70, 96, 1.5], [118, 30, 2.4], [160, 120, 1.6], [204, 60, 2], [250, 24, 1.5], [300, 90, 2.2], [322, 44, 1.6], [44, 170, 1.8], [140, 200, 2], [226, 168, 1.5], [286, 210, 2.2], [92, 250, 1.6], [190, 262, 2]].map(([x, y, r], i) => (
      <circle key={i} className={`tw tw${i % 3}`} cx={x} cy={y} r={r} />
    ))}
  </g>
);

const SVG = { viewBox: "0 0 343 420", preserveAspectRatio: "xMidYMax slice", "aria-hidden": true } as const;

export function HeroScene() {
  return (
    <div aria-hidden className="hero-scene">
      {/* v3.6.3: the theme's characters drift slowly behind the page. */}
      <Floaters />
      {/* v3.7.0: far. mid and near layers of each scene move at different speeds as you scroll. */}
      <ParallaxDriver />
      {/* v3.11.0: Bella's painted backdrops. CSS shows one when a Christmas theme is picked and loads only that one. */}
      <div className="scene-img scene-img-snow">
        <SceneLife kind="snow" />
      </div>
      <div className="scene-img scene-img-globe">
        <SceneLife kind="globe" />
      </div>
      <div className="scene-img scene-img-beach">
        <SceneLife kind="beach" />
      </div>
      {/* Snow falls in front of the scene and behind the page. CSS hides it for the World theme and for Reduce Motion. */}
      {/* USA: snow and a lit tree at dusk */}
      <svg {...SVG} className="scene scene-us">
        <defs>
          <linearGradient id="sky-us" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1d2452" />
            <stop offset="0.6" stopColor="#5b4a8a" />
            <stop offset="1" stopColor="#f0916a" />
          </linearGradient>
        </defs>
        <rect width="343" height="420" fill="url(#sky-us)" />
        <g className="plx plx-far">
        <circle cx="62" cy="70" r="20" fill="#fff6e0" opacity="0.95" />
        <circle cx="62" cy="70" r="36" fill="#fff6c9" opacity="0.18" />
        <g fill="#cfc8ea" opacity="0.4">
          <ellipse cx="210" cy="64" rx="44" ry="13" />
          <ellipse cx="236" cy="54" rx="26" ry="12" />
          <ellipse cx="110" cy="128" rx="34" ry="10" />
          <ellipse cx="300" cy="120" rx="30" ry="9" />
        </g>
        </g>
        <path d="M0 300 Q70 252 150 290 T343 270 V420 H0Z" fill="#8f8fc4" />
        <path d="M0 330 Q90 290 190 326 T343 312 V420 H0Z" fill="#c3c6e6" />
        {/* cabin */}
        <g stroke="#3d2a10" strokeWidth="2" strokeLinejoin="round">
          <rect x="30" y="296" width="54" height="34" fill="#8b5a2b" />
          <path d="M24 298 L57 272 L90 298 Z" fill="#6b3f1d" />
          <path d="M26 297 L57 273 L88 297 Q57 284 26 297Z" fill="#ffffff" stroke="none" />
          <rect x="62" y="306" width="14" height="13" fill="#ffd98a" />
          <rect x="40" y="308" width="12" height="22" fill="#5a3a12" />
          <rect x="68" y="266" width="8" height="14" fill="#6b3f1d" />
        </g>
        <path d="M72 262 q-6 -8 2 -14 q8 -6 0 -14" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <path d="M0 356 Q120 322 230 352 T343 344 V420 H0Z" fill="#eef0fb" />
        <g className="plx plx-near">
        <Tree x={262} y={352} s={1.12} glow />
        </g>
        <Flakes />
      </svg>

      {/* UK: the same world at dusk */}
      <svg {...SVG} className="scene scene-uk">
        <defs>
          <linearGradient id="sky-uk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#14263f" />
            <stop offset="0.65" stopColor="#2b4a6b" />
            <stop offset="1" stopColor="#5a6f8c" />
          </linearGradient>
        </defs>
        <rect width="343" height="420" fill="url(#sky-uk)" />
        <g className="plx plx-far">
        <circle cx="282" cy="60" r="18" fill="#f7f1e6" opacity="0.9" />
        <circle cx="290" cy="54" r="16" fill="#1c3352" />
        </g>
        <Flakes fill="#f7f1e6" />
        <path d="M0 304 Q80 262 170 296 T343 276 V420 H0Z" fill="#8fa5bf" />
        <path d="M0 334 Q100 296 200 330 T343 316 V420 H0Z" fill="#b9c9dc" />
        {/* street lamp */}
        <circle cx="70" cy="238" r="34" fill="#f2b84b" opacity="0.2" />
        <g stroke="#12281f" strokeWidth="2.2" strokeLinejoin="round">
          <rect x="67" y="250" width="6" height="96" fill="#1b3a2b" />
          <path d="M58 250 h24 l-4 -22 h-16z" fill="#ffd98a" />
          <path d="M56 226 h28 l-6 -8 h-16z" fill="#1b3a2b" />
        </g>
        {/* a cottage with frosted windows */}
        <g stroke="#12281f" strokeWidth="2.2" strokeLinejoin="round">
          <rect x="158" y="286" width="66" height="60" fill="#6b4a3a" />
          <path d="M150 288 L191 254 L232 288 Z" fill="#3a2a22" />
          <path d="M153 287 L191 256 L229 287 Q191 272 153 287Z" fill="#ffffff" stroke="none" />
          <rect x="168" y="300" width="20" height="22" rx="2" fill="#ffd98a" />
          <rect x="196" y="300" width="20" height="22" rx="2" fill="#ffd98a" />
          <path d="M178 300 v22 M168 311 h20 M206 300 v22 M196 311 h20" strokeWidth="1.6" />
        </g>
        <g fill="#ffffff" opacity="0.85">
          <path d="M168 300 h9 q-2 7 -9 8z M188 322 h-8 q2 -6 8 -7z M196 300 h9 q-2 7 -9 8z M216 322 h-8 q2 -6 8 -7z" />
        </g>
        {/* post box */}
        <g stroke="#3d2a10" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M108 346 v-52 a17 17 0 0 1 34 0 v52z" fill="#c8102e" />
          <path d="M106 296 a19 12 0 0 1 38 0z" fill="#ffffff" stroke="none" />
          <rect x="114" y="304" width="22" height="5" rx="2" fill="#3d2a10" />
          <rect x="116" y="316" width="18" height="12" rx="1.5" fill="#f7f1e6" />
          <rect x="104" y="342" width="42" height="8" rx="2" fill="#8e0a20" />
        </g>
        <path d="M0 358 Q120 326 230 354 T343 346 V420 H0Z" fill="#e3ecf5" />
        <g className="plx plx-near">
        <Tree x={258} y={354} s={1.12} glow />
        </g>
      </svg>

      {/* Australia: Christmas in summer. A sunny gold sky. gum trees and the beach (Bella. 15 Dec) */}
      <svg {...SVG} className="scene scene-au">
        <defs>
          <linearGradient id="sky-au" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6a93b" />
            <stop offset="0.55" stopColor="#ffd071" />
            <stop offset="1" stopColor="#fff0c4" />
          </linearGradient>
        </defs>
        <rect width="343" height="420" fill="url(#sky-au)" />
        <g className="plx plx-far">
        <circle cx="250" cy="96" r="64" fill="#fff6c9" opacity="0.35" />
        <circle cx="250" cy="96" r="40" fill="#fffbe3" />
        </g>
        {/* the sea and its sparkle */}
        <rect x="0" y="268" width="343" height="64" fill="#1aa6b7" />
        <path d="M0 268 h343" stroke="#0f7f93" strokeWidth="2" />
        <g stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.85">
          <path className="tw tw0" d="M40 284 h22" />
          <path className="tw tw1" d="M150 296 h30" />
          <path className="tw tw2" d="M250 282 h24" />
          <path className="tw tw1" d="M96 312 h26" />
          <path className="tw tw0" d="M286 308 h22" />
        </g>
        {/* heat shimmer over the sand */}
        <ellipse className="shimmer" cx="120" cy="262" rx="150" ry="5" fill="#ffffff" />
        <ellipse className="shimmer shimmer2" cx="240" cy="254" rx="120" ry="4" fill="#fff6c9" />
        {/* sand */}
        <path d="M0 330 Q90 312 190 326 T343 318 V420 H0Z" fill="#f4d58d" />
        <path d="M0 362 Q120 340 230 356 T343 350 V420 H0Z" fill="#fbe6ae" />
        <g className="plx plx-near">
        {/* a gum tree leaning in from the left */}
        <g stroke="#3d2a10" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
          <path d="M22 372 Q30 280 54 196 Q60 176 78 160" fill="none" stroke="#e9dcc3" strokeWidth="11" />
          <path d="M22 372 Q30 280 54 196 Q60 176 78 160" fill="none" strokeWidth="2" opacity="0.35" />
          <path d="M46 228 Q70 214 92 216" fill="none" stroke="#e9dcc3" strokeWidth="6" />
        </g>
        <g fill="#6f9a62" stroke="#24452a" strokeWidth="1.6">
          <ellipse cx="96" cy="150" rx="34" ry="9" transform="rotate(-24 96 150)" />
          <ellipse cx="64" cy="138" rx="32" ry="8" transform="rotate(18 64 138)" />
          <ellipse cx="112" cy="176" rx="30" ry="8" transform="rotate(34 112 176)" />
          <ellipse cx="40" cy="162" rx="28" ry="8" transform="rotate(-50 40 162)" />
          <ellipse cx="108" cy="212" rx="26" ry="7" transform="rotate(14 108 212)" />
          <ellipse cx="80" cy="120" rx="26" ry="7" transform="rotate(-8 80 120)" />
          <circle cx="88" cy="168" r="4" fill="#b3202a" stroke="#3d2a10" />
          <circle cx="78" cy="174" r="4" fill="#b3202a" stroke="#3d2a10" />
        </g>
        </g>
        <g className="plx plx-mid">
        {/* surfboard stuck in the sand */}
        <g transform="rotate(-12 150 322)" stroke="#3d2a10" strokeWidth="2">
          <ellipse cx="150" cy="322" rx="12" ry="54" fill="#ffffff" />
          <path d="M138 322 h24" stroke="#f5a524" strokeWidth="6" />
          <path d="M150 270 v104" stroke="#138a9e" strokeWidth="2.4" />
        </g>
        <Tree x={262} y={368} s={1.05} snow={false} />
        </g>
      </svg>

      {/* World: a night globe */}
      <svg {...SVG} className="scene scene-world">
        <defs>
          <radialGradient id="aur1" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#7cf5c8" stopOpacity="0.55" />
            <stop offset="1" stopColor="#7cf5c8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="aur2" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#b18cff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#b18cff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="343" height="420" fill="#0a1030" />
        <g className="plx plx-far">
        <ellipse className="aurora" cx="110" cy="110" rx="170" ry="60" fill="url(#aur1)" />
        <ellipse className="aurora aurora2" cx="250" cy="150" rx="150" ry="52" fill="url(#aur2)" />
        </g>
        <Flakes fill="#eef4ff" />
        <g className="plx plx-mid">
        {/* sleigh */}
        <g className="sleigh" fill="#eef4ff" opacity="0.95" transform="translate(150 150)">
          <path d="M30 96 q10 -10 20 0 q-10 8 -20 0z M56 92 q10 -10 20 0 q-10 8 -20 0z" />
          <path d="M92 86 h26 q8 0 8 8 v6 h-40 q-2 -8 6 -14z" />
          <path d="M82 104 h48 q6 0 6 -6" fill="none" stroke="#eef4ff" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M40 98 L92 92" stroke="#eef4ff" strokeWidth="1.4" />
          <circle cx="110" cy="80" r="6" fill="#b3202a" />
        </g>
        </g>
        {/* the curve of the world with little lit towns */}
        <circle cx="171" cy="690" r="390" fill="#131d52" stroke="#7cf5c8" strokeWidth="2" strokeOpacity="0.5" />
        <path d="M-10 372 q60 -44 130 -50 q-30 30 -10 60 q-60 10 -120 30z M210 322 q70 4 140 52 v40 q-80 -30 -120 -50 q10 -22 -20 -42z" fill="#1c5a43" opacity="0.85" />
        <g fill="#ffd98a">
          {[[40, 356], [64, 344], [88, 350], [118, 336], [230, 340], [256, 352], [284, 362], [310, 380], [150, 318], [190, 314]].map(([x, y], i) => (
            <circle key={i} className={`tw tw${i % 3}`} cx={x} cy={y} r="2.2" />
          ))}
        </g>
      </svg>
      <div className="snow scene-snow">
        <span className="snow-near" />
        <span className="snow-far" />
      </div>
      <span className="scene-top" />
    </div>
  );
}

// A light snowy day with two trees: the background of the Progress page (Bella. 16 Dec: "lighter snowy tree").
// The same in every theme. Decoration only.
export function SnowDayScene() {
  return (
    <div aria-hidden className="hero-scene snowday">
      <svg {...SVG} className="scene">
        <defs>
          <linearGradient id="sky-day" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bfe0f7" />
            <stop offset="0.7" stopColor="#e3f2fc" />
            <stop offset="1" stopColor="#f6fbff" />
          </linearGradient>
        </defs>
        <rect width="343" height="420" fill="url(#sky-day)" />
        <circle cx="60" cy="72" r="26" fill="#fff8d6" opacity="0.9" />
        <g fill="#ffffff" opacity="0.95">
          <ellipse cx="214" cy="70" rx="42" ry="12" />
          <ellipse cx="240" cy="60" rx="24" ry="11" />
          <ellipse cx="112" cy="132" rx="32" ry="9" />
        </g>
        <path d="M0 300 Q70 252 150 290 T343 270 V420 H0Z" fill="#d6e9f7" />
        <path d="M0 330 Q90 290 190 326 T343 312 V420 H0Z" fill="#e9f4fc" />
        <Tree x={70} y={338} s={0.72} />
        <path d="M0 356 Q120 322 230 352 T343 344 V420 H0Z" fill="#ffffff" />
        <Tree x={266} y={354} s={1.1} />
        <Flakes fill="#ffffff" />
      </svg>
    </div>
  );
}
