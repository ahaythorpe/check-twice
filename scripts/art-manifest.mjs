// Lists every picture in public/art into src/lib/art-files.json so the page
// knows which art exists without asking the server for files that are not
// there. Runs before every build and dev start. Drop a new picture in
// public/art/chatgpt/ and the next build picks it up with no code change.
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = "public/art";
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [join(dir, name)]));
const files = walk(ROOT)
  .filter((f) => /\.(png|webp|gif|jpe?g|svg)$/i.test(f))
  .map((f) => "/" + f.replace(/^public\//, "").split("\\").join("/"))
  .sort();
writeFileSync("src/lib/art-files.json", JSON.stringify(files, null, 2) + "\n");
console.log(`art manifest: ${files.length} pictures`);
