/**
 * CJ məhsullarının şəkillərini çəkir və data/images.json-a yazır.
 * İstifadə: node scripts/fetch-images.js
 * CJ QPS limiti 1/saniyə — hər sorğu arasında 1.2s gözləyir.
 */
import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "..", "data", "images.json");

const BASE = "https://developers.cjdropshipping.com/api2.0/v1";

// mağaza məhsulu -> CJ pid
const TARGETS = [
  { id: "fountain", pid: "2501260812541627900" },
  { id: "glove", pid: "2503191148021601200" },
  { id: "ball", pid: "2409030737241626200" },
  { id: "brush", pid: "1803019858280861696" },
  { id: "clipper", pid: "1681560433406255104" },
  { id: "sisal", pid: "1838095334946787328" }
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function token() {
  const res = await fetch(`${BASE}/authentication/getAccessToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apiKey: process.env.CJ_API_KEY })
  });
  const json = await res.json();
  if (!json.result) throw new Error(json.message);
  return json.data.accessToken;
}

const tok = await token();
const result = {};

for (const { id, pid } of TARGETS) {
  try {
    const res = await fetch(`${BASE}/product/query?pid=${pid}`, {
      headers: { "CJ-Access-Token": tok }
    });
    const json = await res.json();
    if (!json.result) {
      console.error(id, "XƏTA:", json.message);
      await sleep(1300);
      continue;
    }
    const d = json.data;
    const all = [d.bigImage, ...(d.productImageSet || [])].filter(Boolean);
    // unikal, sıranı qoru
    const images = [...new Set(all)];
    result[id] = {
      pid,
      name: d.productNameEn,
      images: images.slice(0, 6),
      priceUSD: d.sellPrice,
      weight: d.productWeight
    };
    console.error(id, "✓", images.length, "şəkil");
  } catch (e) {
    console.error(id, "İSTİSNA:", e.message);
  }
  await sleep(1300);
}

await fs.writeFile(OUT, JSON.stringify(result, null, 2), "utf8");
console.log("Yazıldı:", OUT);
console.log(JSON.stringify(result, null, 1).slice(0, 1200));
