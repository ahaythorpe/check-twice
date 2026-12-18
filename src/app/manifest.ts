// The web app manifest. It lets Check Twice be installed, and (Chrome on Android and on a computer) shows up
// in the share sheet so a message can be shared straight to the check (a builder. 18 Dec).
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Check Twice: Santa's Scam Desk",
    short_name: "Check Twice",
    description: "Share a weird text. An Elf checks it twice and stamps it NAUGHTY or NICE.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0b2a20",
    theme_color: "#0b2a20",
    icons: [
      { src: "/pwa-192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa-512.png", sizes: "512x512", type: "image/png" },
      { src: "/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    share_target: { action: "/share-target", method: "POST", enctype: "application/x-www-form-urlencoded", params: { title: "title", text: "text", url: "url" } },
  };
}
