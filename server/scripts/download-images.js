/**
 * images.json-dakı CJ şəkillərini img/ qovluğuna endirir.
 * İstifadə: node scripts/download-images.js
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..", "..");        // pence-store/
const DATA = path.join(__dirname, "..", "data", "images.json");
const OUTDIR = path.join(ROOT, "img");

await fs.mkdir(OUTDIR, { recursive: true });
const data = JSON.parse(await fs.readFile(DATA, "utf8"));
const manifest = {};

for (const [id, info] of Object.entries(data)) {
  manifest[id] = [];
  for (let i = 0; i < info.images.length; i++) {
    const url = info.images[i];
    const ext = (url.match(/\.(jpe?g|png|webp)(\?|$)/i)?.[1] || "jpg").toLowerCase();
    const name = `${id}-${i + 1}.${ext}`;
    const file = path.join(OUTDIR, name);
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.cjdropshipping.com/" }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 2000) throw new Error(`çox kiçik (${buf.length}b)`);
      await fs.writeFile(file, buf);
      manifest[id].push(`img/${name}`);
      console.log(id, i + 1, "✓", Math.round(buf.length / 1024) + "KB");
    } catch (e) {
      console.error(id, i + 1, "✗", e.message);
    }
  }
}

await fs.writeFile(path.join(DATA.replace("images.json", "images-local.json")), JSON.stringify(manifest, null, 2), "utf8");
console.log("\nManifest:", JSON.stringify(manifest, null, 1));
