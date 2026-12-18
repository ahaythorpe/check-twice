"use client";
// "Watch full screen" under a video (Bella. 18 Dec). It acts on the video just above it.
// iPhone Safari has its own name for full screen. if neither works the video opens on its own page.
type AppleVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export function FullScreenButton() {
  function open(button: HTMLButtonElement) {
    const video = button.previousElementSibling as AppleVideo | null;
    if (!video) return;
    const own = () => window.open(video.querySelector("source")?.src ?? video.currentSrc, "_blank", "noopener");
    void video.play().catch(() => undefined);
    if (video.requestFullscreen) void video.requestFullscreen().catch(own);
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    else own();
  }
  return (
    <button type="button" data-full-screen className="chip mx-auto my-1 min-h-11 justify-center border-ink bg-white px-5 text-[15px] font-bold text-ink" onClick={(e) => open(e.currentTarget)}>
      ⛶ Watch full screen
    </button>
  );
}
