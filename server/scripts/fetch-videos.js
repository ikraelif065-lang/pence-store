/**
 * CJ məhsul videolarını çəkir.
 * İstifadə: node scripts/fetch-videos.js
 */
import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = "https://developers.cjdropshipping.com/api2.0/v1";
const OUT = path.join(__dirname, "..", "data", "videos.json");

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
  const j = await res.json();
  if (!j.result) throw new Error(j.message);
  return j.data.accessToken;
}

const tok = await token();
const result = {};

for (const { id, pid } of TARGETS) {
  try {
    const res = await fetch(`${BASE}/product/queryVideosByProductId`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "CJ-Access-Token": tok },
      body: JSON.stringify({ productId: pid })
    });
    const j = await res.json();
    const list = Array.isArray(j.data) ? j.data : [];
    result[id] = list.map((v) => ({
      url: v.videoUrl,
      cover: v.coverURL,
      duration: v.duration,
      size: v.videoSize,
      free: v.isFree,
      playCount: v.playCount,
      name: v.videoName
    }));
    console.log(id, "→", list.length, "video");
  } catch (e) {
    console.error(id, "✗", e.message);
    result[id] = [];
  }
  await sleep(1200);
}

await fs.writeFile(OUT, JSON.stringify(result, null, 2), "utf8");
console.log("\nYazıldı:", OUT);
for (const [k, v] of Object.entries(result)) {
  console.log(k, v.length ? `✅ ${v.length} video (${Math.round((v[0].duration||0))}s)` : "❌ video yox");
}
