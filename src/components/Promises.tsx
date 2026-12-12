// Two promises under the START button, each with a small icon.
function LinkOff() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M9 17H7a5 5 0 0 1 0-10h2M15 7h2a5 5 0 0 1 4 8M8 12h4M3 3l18 18" />
    </svg>
  );
}
function Clock() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function Promises() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted">
      <li className="flex items-center gap-2">
        <LinkOff /> Never opens your links
      </li>
      <li className="flex items-center gap-2">
        <Clock /> Answers in seconds
      </li>
    </ul>
  );
}
