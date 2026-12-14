/**
 * fountain şəkillərinin üstündəki ingiliscə etiketi kəsir.
 * Üst 20% atılır, qalan hissə yenidən 900px-ə ölçülür.
 */
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(__dirname, "..", "..", "img");

const targets = [
  "fountain-1", "fountain-2", "fountain-3",
  "fountain-4", "fountain-5", "fountain-6"
];

for (const base of targets) {
  const src = path.join(DIR, `${base}.webp`);
  try {
    const meta = await sharp(src).metadata();
    const cutTop = Math.round(meta.height * 0.19);
    const cropHeight = meta.height - cutTop;

    const buf = await sharp(src)
      .extract({ left: 0, top: cutTop, width: meta.width, height: cropHeight })
      .resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();

    // böyük — yeni adda yaz (kilid problemi olmasın)
    const outBig = path.join(DIR, `${base}-c.webp`);
    await sharp(buf).toFile(outBig);
    // kiçik
    const outSmall = path.join(DIR, `${base}-c-sm.webp`);
    await sharp(buf)
      .resize({ width: 400, height: 400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(outSmall);

    const st = await fs.stat(outBig);
    console.log(`${base}-c ✓ kəsildi ${cutTop}px → ${Math.round(st.size/1024)}KB`);
  } catch (e) {
    console.error(base, "✗", e.message);
  }
}
