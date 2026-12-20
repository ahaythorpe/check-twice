// Is the page shown inside another page, for example the Merry Shipmas preview? A frame, or a visit that came from Merry Shipmas,
// or ?embed=1 for testing. Used to show the open in a new tab note and the preview hero.
export function isEmbedded(): boolean {
  try {
    if (window.self !== window.top) return true;
  } catch {
    return true; // reading the top page was refused: that only happens inside a frame
  }
  try {
    if (new URLSearchParams(location.search).get("embed") === "1") return true;
    if (/merryshipmas/i.test(document.referrer)) return true;
  } catch {}
  return false;
}
