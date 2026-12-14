/**
 * Müəyyən CJ məhsullarının videolarını endirir.
 * İstifadə: node scripts/grab-videos.js
 */
import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..", "..");
const OUTDIR = path.join(ROOT, "video");
const BASE = "https://developers.cjdropshipping.com/api2.0/v1";
const REFERER = "https://developers.cjdropshipping.com/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// bizim məhsullar üçün uyğun görüntü verən CJ məhsulları
const TARGETS = [
  { label: "fountain", pid: "1651788214971146240", want: 3 },  // paslanmayan fontan (5 video)
  { label: "clipper", pid: null, keyword: "Cute Pets Nail Clippers Labor-Saving", want: 2 },
  { label: "sisal", pid: null, keyword: "Cat Toy Scratching Massage Brush", want: 2 }
];

async function token() {
  const res = await fetch(`${BASE}/authentication/getAccessToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apiKey: process.env.CJ_API_KEY })
  });
  return (await res.json()).data.accessToken;
}

const tok = await token();
await fs.mkdir(OUTDIR, { recursive: true });

async function videosOf(pid) {
  const res = await fetch(`${BASE}/product/queryVideosByProductId`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "CJ-Access-Token": tok },
    body: JSON.stringify({ productId: pid })
  });
  const j = await res.json();
  return (Array.isArray(j.data) ? j.data : []).filter((v) => v.isFree === "1" && (v.duration || 0) > 3);
}

async function findPidByKeyword(kw) {
  const r = await fetch(`${BASE}/product/listV2?keyWord=${encodeURIComponent(kw)}&page=1&size=5`, {
    headers: { "CJ-Access-Token": tok }
  });
  const j = await r.json();
  const rows = (j.data?.content || []).flatMap((c) => c.productList || []);
  return rows[0]?.id || null;
}

for (const t of TARGETS) {
  let pid = t.pid;
  if (!pid) {
    pid = await findPidByKeyword(t.keyword);
    await sleep(1100);
    if (!pid) { console.error(t.label, "✗ məhsul tapılmadı"); continue; }
  }
  const vids = await videosOf(pid);
  await sleep(1100);
  const top = vids.sort((a, b) => (b.playCount || 0) - (a.playCount || 0)).slice(0, t.want);
  let i = 1;
  for (const v of top) {
    const name = `${t.label}-src${i}.mp4`;
    try {
      const res = await fetch(v.videoUrl, { headers: { Referer: REFERER, "User-Agent": "Mozilla/5.0" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 50000) throw new Error(`kiçik ${buf.length}b`);
      await fs.writeFile(path.join(OUTDIR, name), buf);
      console.log(`${name} ✓ ${Math.round(buf.length / 1024 / 1024 * 10) / 10}MB ${Math.round(v.duration)}s`);
      i++;
    } catch (e) {
      console.error(`${name} ✗ ${e.message}`);
    }
  }
}
