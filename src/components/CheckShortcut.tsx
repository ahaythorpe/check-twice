"use client";
// "Check a message" (v3.13.0. a tester on 16 Dec: the scan box sits far down a long page). It is under the
// theme cards at the top and moves with the page like everything else. A pinned copy that followed you down
// used to sit on top of the scenes lower down. Bella (18 Dec): it was stuck at the top. It is gone. The
// down arrow and the Step by step help Elf stay where they are because they are tools for anywhere.

function Glass() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

// With a mouse and keyboard the cursor lands in the box. On a phone that would throw the keyboard over it.
const ready = () => {
  if (window.matchMedia("(pointer: fine)").matches) document.getElementById("chat-msg")?.focus({ preventScroll: true });
};

export function CheckShortcut() {
  return (
    <a href="#scan-top" data-check-shortcut onClick={ready} className="check-shortcut w-full">
      <Glass /> Check a message
    </a>
  );
}
