"use client";
// "Watch full screen" under a video (Bella. 18 Dec). It acts on the video just above it.
// iPhone Safari has its own name for full screen. Where full screen is not allowed, for example inside the
// Merry Shipmas preview, the button is not shown and nothing opens in another tab (Bella. 20 Dec: watching a video
// and pressing it opened the video in a new tab). The video's own controls still play it right there.
import { useEffect, useState } from "react";

type AppleVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

// Full screen is allowed when the page may use it, or on iPhone where the video has its own full screen.
export function canFullScreen(doc: Pick<Document, "fullscreenEnabled">, video?: Partial<AppleVideo> | null): boolean {
  return !!doc.fullscreenEnabled || typeof video?.webkitEnterFullscreen === "function";
}

export function FullScreenButton() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    queueMicrotask(() => setOk(canFullScreen(document, document.createElement("video") as AppleVideo)));
  }, []);
  if (!ok) return null;
  function open(button: HTMLButtonElement) {
    const video = button.previousElementSibling as AppleVideo | null;
    if (!video) return;
    void video.play().catch(() => undefined);
    // If the browser says no, the video just plays where it is. Never another tab.
    if (video.requestFullscreen) void video.requestFullscreen().catch(() => undefined);
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  }
  return (
    <button type="button" data-full-screen className="chip mx-auto my-1 min-h-11 justify-center border-ink bg-white px-5 text-[15px] font-bold text-ink" onClick={(e) => open(e.currentTarget)}>
      ⛶ Watch full screen
    </button>
  );
}
