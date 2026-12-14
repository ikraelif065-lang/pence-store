/**
 * CJ videolarını endirir (Referer header tələb olunur).
 * İstifadə: node scripts/download-videos.js
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..", "..");
const DATA = path.join(__dirname, "..", "data", "videos.json");
const OUTDIR = path.join(ROOT, "video");

await fs.mkdir(OUTDIR, { recursive: true });
const data = JSON.parse(await fs.readFile(DATA, "utf8"));

const REFERER = "https://developers.cjdropshipping.com/";

for (const [id, list] of Object.entries(data)) {
  if (!list.length) continue;
  // ən çox baxılan 3 video
  const top = [...list].sort((a, b) => (b.playCount || 0) - (a.playCount || 0)).slice(0, 3);
  let i = 1;
  for (const v of top) {
    const name = `${id}-${i}.mp4`;
    const file = path.join(OUTDIR, name);
    try {
      const res = await fetch(v.url, { headers: { Referer: REFERER, "User-Agent": "Mozilla/5.0" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 50000) throw new Error(`çox kiçik ${buf.length}b`);
      await fs.writeFile(file, buf);
      console.log(`${name} ✓ ${Math.round(buf.length / 1024 / 1024 * 10) / 10}MB ${Math.round(v.duration)}s`);
      i++;
    } catch (e) {
      console.error(`${name} ✗ ${e.message}`);
    }
  }
}
