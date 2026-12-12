import { useId } from "react";
// The hero wax seal: red wax with a pressed double tick ("checked twice").
// Drawn as SVG so it stays sharp and weighs almost nothing. If Bella drops
// public/art/seal.png in, HeroArt shows that image instead.
const WAX_EDGE =
  "M98.1 50.0 L98.8 51.7 L99.0 53.4 L98.9 55.1 L98.6 56.8 L98.1 58.5 L97.5 60.1 L96.7 61.6 L95.7 63.1 L94.5 64.5 L93.1 65.7 L91.5 66.8 L90.0 67.8 L88.7 68.9 L87.8 70.1 L87.3 71.5 L87.2 73.3 L87.4 75.2 L87.6 77.3 L87.5 79.3 L86.9 81.0 L85.7 82.2 L84.1 82.9 L82.1 83.2 L80.0 83.3 L78.0 83.3 L76.3 83.6 L74.9 84.3 L73.9 85.4 L73.0 86.9 L72.2 88.5 L71.4 90.2 L70.4 91.8 L69.2 93.2 L67.9 94.4 L66.5 95.4 L65.0 96.3 L63.5 97.1 L61.9 97.7 L60.2 98.1 L58.5 98.1 L56.7 97.7 L54.9 96.9 L53.2 95.8 L51.6 94.7 L50.0 93.7 L48.5 93.2 L47.0 93.3 L45.4 94.0 L43.7 95.0 L41.9 96.0 L40.1 96.8 L38.3 97.0 L36.6 96.6 L35.2 95.4 L34.1 93.8 L33.1 91.9 L32.1 90.1 L31.2 88.6 L30.1 87.5 L28.8 86.7 L27.3 86.3 L25.7 86.0 L24.1 85.7 L22.4 85.3 L20.7 84.9 L19.1 84.3 L17.5 83.7 L15.8 83.0 L14.1 82.3 L12.5 81.5 L11.1 80.4 L10.0 79.0 L9.5 77.3 L9.3 75.4 L9.6 73.3 L9.9 71.3 L10.2 69.4 L10.0 67.8 L9.4 66.4 L8.1 65.2 L6.5 64.1 L4.7 63.0 L3.2 61.7 L2.1 60.2 L1.7 58.5 L1.9 56.8 L2.7 55.0 L3.9 53.2 L5.1 51.6 L6.1 50.0 L6.8 48.5 L7.2 47.0 L7.4 45.5 L7.5 44.0 L7.5 42.5 L7.5 41.0 L7.4 39.4 L7.3 37.8 L7.0 36.0 L6.6 34.2 L6.2 32.3 L5.9 30.4 L6.0 28.5 L6.5 26.9 L7.6 25.5 L9.2 24.5 L11.2 23.8 L13.2 23.2 L15.0 22.6 L16.4 21.8 L17.4 20.6 L17.9 19.0 L18.2 17.0 L18.4 14.9 L18.8 12.9 L19.6 11.1 L20.8 9.9 L22.4 9.1 L24.3 8.8 L26.2 8.9 L28.2 9.0 L30.1 9.1 L31.8 9.2 L33.5 9.1 L35.1 9.0 L36.6 8.8 L38.1 8.6 L39.6 8.4 L41.1 8.1 L42.5 7.5 L43.9 6.6 L45.3 5.4 L46.8 4.0 L48.3 2.7 L50.0 1.7 L51.7 1.3 L53.4 1.6 L55.0 2.5 L56.5 3.9 L57.9 5.4 L59.2 6.8 L60.5 7.8 L62.0 8.1 L63.7 7.9 L65.5 7.4 L67.5 6.6 L69.6 6.1 L71.5 5.9 L73.3 6.2 L74.8 7.1 L76.1 8.3 L77.2 9.7 L78.1 11.3 L79.0 12.8 L79.9 14.4 L80.7 15.9 L81.4 17.5 L82.0 19.1 L82.5 20.8 L83.0 22.3 L83.6 23.8 L84.5 25.0 L85.7 25.9 L87.4 26.7 L89.3 27.3 L91.2 28.1 L92.9 29.1 L94.1 30.4 L94.7 32.0 L94.6 33.8 L94.0 35.7 L93.2 37.6 L92.4 39.4 L92.1 41.1 L92.3 42.5 L93.0 44.0 L94.2 45.4 L95.7 46.8 L97.0 48.4Z";

export function WaxSeal({ className }: { className?: string }) {
  // Unique gradient ids, so two seals on one page never share (or hide) a gradient.
  const id = useId();
  const wax = `${id}wax`;
  const press = `${id}press`;
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="Red wax seal with a double tick">
      <defs>
        <radialGradient id={wax} cx="35%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#f0566c" />
          <stop offset="45%" stopColor="#c8102e" />
          <stop offset="100%" stopColor="#7d0a1c" />
        </radialGradient>
        <radialGradient id={press} cx="40%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#d21f3c" />
          <stop offset="100%" stopColor="#9a0c22" />
        </radialGradient>
      </defs>
      <path d={WAX_EDGE} fill={`url(#${wax})`} />
      {/* The pressed centre: a dark rim above, a light rim below, like embossing. */}
      <circle cx="50" cy="50.8" r="31.5" fill="#f58a99" opacity="0.55" />
      <circle cx="50" cy="49.2" r="31.5" fill="#5e0715" opacity="0.6" />
      <circle cx="50" cy="50" r="31" fill={`url(#${press})`} />
      {/* Double tick, with a highlight offset to look raised. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6.5">
        <path d="M31 52 l8 8 l14 -18 M47 56 l5 5 l17 -21" stroke="#5e0715" opacity="0.55" transform="translate(0 1.6)" />
        <path d="M31 52 l8 8 l14 -18 M47 56 l5 5 l17 -21" stroke="#ffd9de" />
      </g>
      {/* Shine */}
      <ellipse cx="32" cy="24" rx="13" ry="5.5" fill="#fff" opacity="0.28" transform="rotate(-32 32 24)" />
    </svg>
  );
}
