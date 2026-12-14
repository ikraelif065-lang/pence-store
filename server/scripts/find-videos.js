/**
 * Verilən açar sözlə video-su olan CJ məhsullarını tapır və videolarını çəkir.
 * İstifadə: node scripts/find-videos.js "cat water fountain"
 */
import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = "https://developers.cjdropshipping.com/api2.0/v1";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const keyword = process.argv[2] || "cat water fountain";

async function token() {
  const res = await fetch(`${BASE}/authentication/getAccessToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apiKey: process.env.CJ_API_KEY })
  });
  return (await res.json()).data.accessToken;
}

const tok = await token();

// video-su olan məhsulları axtar
const searchRes = await fetch(
  `${BASE}/product/listV2?keyWord=${encodeURIComponent(keyword)}&page=1&size=20&productFlag=2`,
  { headers: { "CJ-Access-Token": tok } }
);
const searchJson = await searchRes.json();
const rows = (searchJson.data?.content || []).flatMap((c) => c.productList || []);
console.log(`"${keyword}" → ${rows.length} nəticə (video filteri)`);

const out = [];
for (const p of rows.slice(0, 8)) {
  await sleep(1100);
  try {
    const vres = await fetch(`${BASE}/product/queryVideosByProductId`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "CJ-Access-Token": tok },
      body: JSON.stringify({ productId: p.id })
    });
    const vj = await vres.json();
    const vids = Array.isArray(vj.data) ? vj.data.filter((v) => v.isFree === "1") : [];
    if (vids.length) {
      out.push({
        pid: p.id,
        name: p.nameEn.substring(0, 70),
        price: p.nowPrice || p.sellPrice,
        videos: vids.length,
        best: vids.sort((a, b) => (b.playCount || 0) - (a.playCount || 0))[0]
      });
      console.log(`  ✓ ${p.nameEn.substring(0, 45)} — ${vids.length} video, ${Math.round(vids[0].duration)}s`);
    }
  } catch {
    /* keç */
  }
}

const file = path.join(__dirname, "..", "data", `found-${keyword.replace(/\W+/g, "-")}.json`);
await fs.writeFile(file, JSON.stringify(out, null, 2), "utf8");
console.log(`\n${out.length} məhsul tapıldı → ${file}`);
