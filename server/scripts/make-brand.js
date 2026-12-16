// Pəncə brend şəkilləri: profil (1080x1080) + cover (1640x856)
// node server/scripts/make-brand.js
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const out = path.join(root, "img");

const TEAL = "#2A9D8F";
const CREAM = "#FAF6F0";
const DARK = "#1F3A37";

// Paw: 4 barmaq + yastiq
function paw(cx, cy, s, color) {
  const pads = [
    [-0.72, -0.35, 0.24, 0.30, -25],
    [-0.28, -0.72, 0.25, 0.33, -8],
    [0.28, -0.72, 0.25, 0.33, 8],
    [0.72, -0.35, 0.24, 0.30, 25],
  ];
  const parts = pads.map(([dx, dy, rx, ry, rot]) =>
    `<ellipse cx="${cx + dx * s}" cy="${cy + dy * s}" rx="${rx * s}" ry="${ry * s}" transform="rotate(${rot} ${cx + dx * s} ${cy + dy * s})" fill="${color}"/>`
  );
  parts.push(
    `<path d="M ${cx - 0.48 * s} ${cy + 0.42 * s} C ${cx - 0.52 * s} ${cy + 0.05 * s}, ${cx - 0.18 * s} ${cy - 0.12 * s}, ${cx} ${cy - 0.12 * s} C ${cx + 0.18 * s} ${cy - 0.12 * s}, ${cx + 0.52 * s} ${cy + 0.05 * s}, ${cx + 0.48 * s} ${cy + 0.42 * s} C ${cx + 0.45 * s} ${cy + 0.85 * s}, ${cx + 0.18 * s} ${cy + 0.95 * s}, ${cx} ${cy + 0.95 * s} C ${cx - 0.18 * s} ${cy + 0.95 * s}, ${cx - 0.45 * s} ${cy + 0.85 * s}, ${cx - 0.48 * s} ${cy + 0.42 * s} Z" fill="${color}"/>`
  );
  return parts.join("");
}

function circlePhoto() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
    <rect width="1080" height="1080" fill="${CREAM}"/>
    <circle cx="540" cy="540" r="470" fill="${TEAL}"/>
    ${paw(540, 545, 290, CREAM)}
  </svg>`;
  return svg;
}

function cover() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1640" height="856" viewBox="0 0 1640 856">
    <rect width="1640" height="856" fill="${CREAM}"/>
    <rect x="0" y="0" width="1640" height="12" fill="${TEAL}"/>
    <circle cx="300" cy="430" r="230" fill="${TEAL}"/>
    ${paw(300, 433, 130, CREAM)}
    <text x="600" y="410" font-family="Segoe UI, Arial, sans-serif" font-size="170" font-weight="700" fill="${DARK}">Pəncə</text>
    <text x="605" y="510" font-family="Segoe UI, Arial, sans-serif" font-size="46" font-weight="400" fill="#5B6E6B">Ev heyvanlarınız üçün ağıllı məhsullar</text>
    <rect x="605" y="570" width="520" height="82" rx="41" fill="${TEAL}"/>
    <text x="865" y="623" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="600" fill="#FFFFFF">WhatsApp: 0542 235 90 33</text>
  </svg>`;
  return svg;
}

await sharp(Buffer.from(circlePhoto())).png().toFile(path.join(out, "pence-logo.png"));
await sharp(Buffer.from(cover())).png().toFile(path.join(out, "pence-cover.png"));
console.log("OK:", path.join(out, "pence-logo.png"), path.join(out, "pence-cover.png"));
