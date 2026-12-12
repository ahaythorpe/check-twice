// The Elf detective: a sticker-style face with a magnifying glass. A stand-in
// drawn in SVG until Bella's art lands in public/art/elf.png.
export function Elf({ className }: { className?: string }) {
  const ink = "#12241c";
  return (
    <svg viewBox="0 0 100 112" className={className} role="img" aria-label="Elf detective with a magnifying glass">
      <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        {/* Ears */}
        <path d="M22 66 L6 56 L22 78 Z" fill="#f3c9a5" />
        <path d="M78 66 L94 56 L78 78 Z" fill="#f3c9a5" />
        {/* Face */}
        <ellipse cx="50" cy="72" rx="29" ry="28" fill="#f8d6b5" />
        {/* Hat */}
        <path d="M19 56 C24 28 46 8 80 6 C70 16 76 30 81 56 Z" fill="#1e8e5a" />
        <circle cx="82" cy="7" r="6" fill="#f2c14e" />
        <rect x="15" y="50" width="70" height="13" rx="6.5" fill="#faf7f2" />
      </g>
      {/* Left eye and smile */}
      <circle cx="38" cy="76" r="3.6" fill={ink} />
      <path d="M40 90 Q50 98 60 90" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="31" cy="86" r="4.5" fill="#f08a8a" opacity="0.55" />
      <circle cx="70" cy="88" r="4.5" fill="#f08a8a" opacity="0.55" />
      {/* Magnifying glass over the right eye */}
      <path d="M76 88 L90 104" stroke={ink} strokeWidth="9" strokeLinecap="round" />
      <path d="M76 88 L90 104" stroke="#8a5a2b" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="64" cy="75" r="14" fill="#dff3ff" fillOpacity="0.75" stroke={ink} strokeWidth="7" />
      <circle cx="64" cy="75" r="14" fill="none" stroke="#f2c14e" strokeWidth="3.5" />
      <circle cx="64" cy="76" r="5.2" fill={ink} />
      <circle cx="62" cy="74" r="1.6" fill="#fff" />
    </svg>
  );
}
