"use client";
// Inside an embedded preview (the Merry Shipmas frame) some things can be blocked or blank: three testers saw a blank preview,
// and the clipboard and photo upload can be refused. This says so plainly and gives a one tap way out to a full tab.
// Only shown in a frame. Never in a normal tab. (Bella. 20 Dec: "i like that idea", from another project's banner.)
import { useEffect, useState } from "react";

export const EMBED_NOTE = {
  title: "Preview blank, or something not working?",
  body: "Open Check Twice in a new browser tab. Embedded previews can block copying and photos. Everything works in a full tab.",
  button: "Open in a new tab",
};
const KEY = "nn-embed-banner";

export function EmbedBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (window.self === window.top) return;
    try {
      if (sessionStorage.getItem(KEY) === "shut") return;
    } catch {}
    queueMicrotask(() => setShow(true));
  }, []);
  if (!show) return null;
  const shut = () => {
    setShow(false);
    try {
      sessionStorage.setItem(KEY, "shut");
    } catch {}
  };
  return (
    <aside data-embed-banner className="embed-banner">
      <div className="embed-banner-words">
        <b>{EMBED_NOTE.title}</b>
        <span className="embed-banner-body">{EMBED_NOTE.body}</span>
      </div>
      <a href="/" target="_blank" rel="noopener noreferrer" data-open-new-tab className="embed-banner-go">
        {EMBED_NOTE.button} ↗
      </a>
      <button type="button" aria-label="Close this note" onClick={shut} className="embed-banner-x">
        ×
      </button>
    </aside>
  );
}
