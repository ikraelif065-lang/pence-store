/**
 * OG şəkli (1200x630) — sosial mediada paylaşanda görünən şəkil.
 * İstifadə: node scripts/make-og.js
 */
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..", "..");
const IMG = path.join(ROOT, "img");
const OUT = path.join(ROOT, "img", "og.jpg");

const W = 1200;
const H = 630;

// fon: hero şəkli bulanıqlaşdırılmış və qaraldılmış
const bg = await sharp(path.join(IMG, "fountain-1.webp"))
  .resize(W, H, { fit: "cover", position: "center" })
  .blur(14)
  .modulate({ brightness: 0.45 })
  .toBuffer();

// məhsul şəkli (sağda)
const product = await sharp(path.join(IMG, "fountain-3-c.webp"))
  .resize(420, 420, { fit: "cover" })
  .toBuffer();

// SVG mətn qatı
const svg = `
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0E4E3C" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="#0E4E3C" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#0E4E3C" stop-opacity="0.35"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#fade)"/>

  <text x="72" y="140" font-family="Segoe UI, Arial" font-size="30" font-weight="700"
        fill="#F2A93B" letter-spacing="4">PƏNCƏ</text>

  <text x="72" y="268" font-family="Georgia, serif" font-size="72" font-weight="700" fill="#FFFFFF">
    Sevimli dostunuz
  </text>
  <text x="72" y="352" font-family="Georgia, serif" font-size="72" font-weight="700" fill="#FFFFFF">
    üçün <tspan fill="#F2A93B">ən yaxşısı</tspan>
  </text>

  <text x="72" y="432" font-family="Segoe UI, Arial" font-size="30" fill="#D6E8E0">
    Pişik və itlər üçün seçilmiş məhsullar
  </text>

  <rect x="72" y="486" width="330" height="64" rx="32" fill="#F2A93B"/>
  <text x="237" y="528" font-family="Segoe UI, Arial" font-size="26" font-weight="700"
        fill="#3A2A08" text-anchor="middle">pence.az</text>

  <text x="72" y="588" font-family="Segoe UI, Arial" font-size="21" fill="#A9C9BC">
    Azərbaycan üzrə çatdırılma · Trek nömrəsi ilə izləmə
  </text>
</svg>
`;

const textLayer = Buffer.from(svg);

// məhsul şəklini yumru künclü maskaya sal
const mask = Buffer.from(
  `<svg width="420" height="420"><rect width="420" height="420" rx="28" fill="#fff"/></svg>`
);
const masked = await sharp(product)
  .composite([{ input: mask, blend: "dest-in" }])
  .png()
  .toBuffer();

await sharp(bg)
  .composite([
    { input: textLayer, top: 0, left: 0 },
    { input: masked, top: 105, left: 720 }
  ])
  .jpeg({ quality: 88 })
  .toFile(OUT);

const st = await fs.stat(OUT);
console.log(`og.jpg ✓ ${Math.round(st.size / 1024)}KB (${W}x${H})`);
