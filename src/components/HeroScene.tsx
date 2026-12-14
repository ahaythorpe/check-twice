// The hero scene behind the top of the home page: one drawn scene per country
// theme (Bella's regional themes canvas. 14 Dec). A bright winter day with a
// decorated tree for the USA. the same tree at dusk with a post box for the UK.
// a beach Christmas for Australia. and a night globe with a sleigh for the rest
// of the world. All four are in the page and CSS shows the one for the theme.
// so the right scene is there on the first paint. Decoration only.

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
      {/* USA: a bright winter day */}
      <svg {...SVG} className="scene scene-us">
        <defs>
          <linearGradient id="sky-us" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4fa9e8" />
            <stop offset="0.7" stopColor="#bfe4fb" />
            <stop offset="1" stopColor="#e8f6ff" />
          </linearGradient>
        </defs>
        <rect width="343" height="420" fill="url(#sky-us)" />
        <circle cx="62" cy="70" r="30" fill="#fff6c9" opacity="0.9" />
        <circle cx="62" cy="70" r="46" fill="#fff6c9" opacity="0.25" />
        <g fill="#ffffff" opacity="0.92">
          <ellipse cx="210" cy="64" rx="44" ry="13" />
          <ellipse cx="236" cy="54" rx="26" ry="12" />
          <ellipse cx="110" cy="128" rx="34" ry="10" />
          <ellipse cx="300" cy="120" rx="30" ry="9" />
        </g>
        <path d="M0 300 Q70 252 150 290 T343 270 V420 H0Z" fill="#d3e7f6" />
        <path d="M0 330 Q90 290 190 326 T343 312 V420 H0Z" fill="#e9f4fc" />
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
        <path d="M0 356 Q120 322 230 352 T343 344 V420 H0Z" fill="#ffffff" />
        <Tree x={262} y={352} s={1.12} />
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
        <circle cx="282" cy="60" r="18" fill="#f7f1e6" opacity="0.9" />
        <circle cx="290" cy="54" r="16" fill="#1c3352" />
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
        {/* post box */}
        <g stroke="#3d2a10" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M108 346 v-52 a17 17 0 0 1 34 0 v52z" fill="#c8102e" />
          <path d="M106 296 a19 12 0 0 1 38 0z" fill="#ffffff" stroke="none" />
          <rect x="114" y="304" width="22" height="5" rx="2" fill="#3d2a10" />
          <rect x="116" y="316" width="18" height="12" rx="1.5" fill="#f7f1e6" />
          <rect x="104" y="342" width="42" height="8" rx="2" fill="#8e0a20" />
        </g>
        <path d="M0 358 Q120 326 230 354 T343 346 V420 H0Z" fill="#e3ecf5" />
        <Tree x={258} y={354} s={1.12} glow />
      </svg>

      {/* Australia: Christmas on the beach */}
      <svg {...SVG} className="scene scene-au">
        <defs>
          <linearGradient id="sky-au" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fd8f2" />
            <stop offset="0.55" stopColor="#ffe9b8" />
            <stop offset="1" stopColor="#fff3da" />
          </linearGradient>
        </defs>
        <rect width="343" height="420" fill="url(#sky-au)" />
        <circle cx="270" cy="78" r="58" fill="#ffd166" opacity="0.35" />
        <circle cx="270" cy="78" r="36" fill="#ffd166" stroke="#f5a524" strokeWidth="3" />
        <g stroke="#f5a524" strokeWidth="4" strokeLinecap="round" opacity="0.8">
          <path d="M270 22 v-12 M270 146 v-12 M214 78 h-12 M338 78 h-12 M230 38 l-8 -8 M318 126 l-8 -8 M230 118 l-8 8 M318 30 l-8 8" />
        </g>
        {/* gum leaves */}
        <g fill="#5e8f5a" stroke="#2f5d3a" strokeWidth="1.6">
          <ellipse cx="26" cy="22" rx="30" ry="8" transform="rotate(28 26 22)" />
          <ellipse cx="58" cy="14" rx="28" ry="7" transform="rotate(12 58 14)" />
          <ellipse cx="14" cy="52" rx="26" ry="7" transform="rotate(58 14 52)" />
          <circle cx="44" cy="40" r="4" fill="#b3202a" stroke="#3d2a10" />
          <circle cx="54" cy="46" r="4" fill="#b3202a" stroke="#3d2a10" />
        </g>
        <path d="M0 268 H343 V330 H0Z" fill="#138a9e" />
        <path d="M0 268 q22 -9 44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0" fill="none" stroke="#9be3e8" strokeWidth="3" />
        <path d="M0 292 q22 -7 44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0" fill="none" stroke="#ffffff" strokeWidth="2.4" opacity="0.8" />
        <path d="M0 322 Q110 300 220 318 T343 312 V420 H0Z" fill="#f7d9a0" />
        <path d="M0 352 Q120 336 240 350 T343 346 V420 H0Z" fill="#ffe7b8" />
        {/* surfboard */}
        <g transform="rotate(-14 196 300)" stroke="#3d2a10" strokeWidth="2">
          <ellipse cx="196" cy="300" rx="12" ry="54" fill="#ffffff" />
          <path d="M184 300 h24" stroke="#f5a524" strokeWidth="6" />
          <path d="M196 248 v104" stroke="#138a9e" strokeWidth="2.4" />
        </g>
        <Tree x={262} y={356} s={1.08} snow={false} />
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
        <ellipse className="aurora" cx="110" cy="110" rx="170" ry="60" fill="url(#aur1)" />
        <ellipse className="aurora aurora2" cx="250" cy="150" rx="150" ry="52" fill="url(#aur2)" />
        <Flakes fill="#eef4ff" />
        {/* sleigh */}
        <g className="sleigh" fill="#eef4ff" opacity="0.95" transform="translate(150 150)">
          <path d="M30 96 q10 -10 20 0 q-10 8 -20 0z M56 92 q10 -10 20 0 q-10 8 -20 0z" />
          <path d="M92 86 h26 q8 0 8 8 v6 h-40 q-2 -8 6 -14z" />
          <path d="M82 104 h48 q6 0 6 -6" fill="none" stroke="#eef4ff" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M40 98 L92 92" stroke="#eef4ff" strokeWidth="1.4" />
          <circle cx="110" cy="80" r="6" fill="#b3202a" />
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
    </div>
  );
}
