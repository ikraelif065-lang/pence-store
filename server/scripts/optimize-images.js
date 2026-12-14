/**
 * img/ qovluğundakı şəkilləri web üçün optimallaşdırır:
 *  - tam ölçü: 900px, WebP q82  → img/<id>-<n>.webp
 *  - kiçik:     400px, WebP q78 → img/<id>-<n>-sm.webp
 * İstifadə: node scripts/optimize-images.js
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(__dirname, "..", "..", "img");

const files = (await fs.readdir(DIR)).filter((f) => /\.(jpe?g|png)$/i.test(f));
let before = 0;
let after = 0;

for (const file of files) {
  const src = path.join(DIR, file);
  const base = file.replace(/\.(jpe?g|png)$/i, "");
  const srcStat = await fs.stat(src);
  before += srcStat.size;

  // böyük
  const big = path.join(DIR, `${base}.webp`);
  await sharp(src)
    .resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(big);
  after += (await fs.stat(big)).size;

  // kiçik
  const small = path.join(DIR, `${base}-sm.webp`);
  await sharp(src)
    .resize({ width: 400, height: 400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(small);
  const smallSize = (await fs.stat(small)).size;
  after += smallSize;

  console.log(`${base}.webp ✓ (${Math.round(smallSize / 1024)}KB kiçik)`);
}

console.log(
  `\nƏvvəl: ${(before / 1024 / 1024).toFixed(2)} MB → Sonra: ${(after / 1024 / 1024).toFixed(2)} MB`
);
