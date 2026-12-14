/**
 * Reklam klipləri — 9:16 (1080x1920).
 * Bulanıq fon + mərkəzdə tam görünən məhsul (TikTok/Meta standartı).
 * İstifadə: node scripts/build-ads.js
 */
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..", "..");
const VID = path.join(ROOT, "video");
const OUT = path.join(VID, "ads");

const FONT_B = "C\\:/Windows/Fonts/segoeuib.ttf";
const FONT_R = "C\\:/Windows/Fonts/segoeui.ttf";

/**
 * cropTop: mənbənin yuxarı hissəsinin nisbəti.
 * Mənbələrdə alt hissədə ingiliscə altyazı var — onu kəsirik.
 */
const ADS = [
  {
    id: "fountain-1", src: "fountain-src1.mp4", start: 5, dur: 9, cropTop: 0.80,
    hook: "Pişiyiniz su içmir?",
    body: ["Axan su onu cəlb edir —", "gündə 3 dəfə çox su içir"],
    price: "45 ₼", old: "59 ₼"
  },
  {
    id: "fountain-2", src: "fountain-src2.mp4", start: 4, dur: 9, cropTop: 0.80,
    hook: "Böyrək sağlamlığı bu qədər sadə",
    body: ["Səssiz nasos · Filtrli su", "2 litr həcm · USB"],
    price: "45 ₼", old: "59 ₼"
  },
  {
    id: "glove-1", src: "glove-1.mp4", start: 6, dur: 9, cropTop: 0.80,
    hook: "Qara paltarda tük?",
    body: ["5 saniyə — bir hərəkətlə", "tamamilə təmizlənir"],
    price: "19 ₼", old: "25 ₼"
  },
  {
    id: "ball-1", src: "ball-1.mp4", start: 12, dur: 9, cropTop: 0.84,
    hook: "İşdə olanda dostunuz darıxır?",
    body: ["Özü yuvarlanır —", "saatlarla əyləncə"],
    price: "29 ₼", old: "39 ₼"
  },
  {
    id: "brush-1", src: "brush-1.mp4", start: 5, dur: 9, cropTop: 0.80,
    hook: "Tük hər yerdə?",
    body: ["Bir fırça hərəkəti —", "hamısı yığılır"],
    price: "25 ₼", old: "32 ₼"
  },
  {
    id: "clipper-1", src: "clipper-src1.mp4", start: 8, dur: 9, cropTop: 0.80,
    hook: "Dırnaq kəsmək stressdir?",
    body: ["Təhlükəsiz kəsim —", "evdə rahat"],
    price: "15 ₼", old: "22 ₼"
  }
];

function esc(s) {
  return String(s)
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/%/g, "\\%")
    .replace(/,/g, "\\,");
}

function draw(line, size, y, color = "white", box = "black@0.62", font = FONT_B) {
  const pad = Math.round(size * 0.42);
  return (
    `drawtext=fontfile='${font}':text='${esc(line)}':fontsize=${size}:fontcolor=${color}:` +
    `box=1:boxcolor=${box}:boxborderw=${pad}:` +
    `x=(w-text_w)/2:y=${y}:shadowcolor=black@0.4:shadowx=0:shadowy=2`
  );
}

// Şaquli düzülüş (1080x1920) — mətnlər alt blokda, bir-birinə dəymir
const L = {
  hookY: 150,
  bodyY: 1230,
  bodyGap: 62,
  priceY: 1400,
  oldY: 1590,
  ctaY: 1700
};

await fs.mkdir(OUT, { recursive: true });
const manifest = [];

for (const ad of ADS) {
  const src = path.join(VID, ad.src);
  try {
    await fs.access(src);
  } catch {
    console.error(ad.id, "✗ mənbə yoxdur:", ad.src);
    continue;
  }

  const out = path.join(OUT, `${ad.id}.mp4`);
  const hookSize = ad.hook.length > 28 ? 46 : 54;

  const graph = [
    "[0:v]split=2[bg][fg]",
    "[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=30,eq=brightness=-0.22[bgblur]",
    `[fg]crop=iw:ih*${ad.cropTop}:0:0,scale=1080:-2[main]`,
    "[bgblur][main]overlay=(W-w)/2:(H-h)/2-60[base]",
    // alt blok üçün tünd panel — mətnlər aydın oxunsun
    "[base]drawbox=x=0:y=1180:w=1080:h=600:color=black@0.55:t=fill[panel]",
    "[panel]" + [
      draw(ad.hook, hookSize, L.hookY),
      draw(ad.body[0], 40, L.bodyY, "#FFF6E0"),
      draw(ad.body[1], 40, L.bodyY + L.bodyGap, "#FFF6E0"),
      `drawtext=fontfile='${FONT_B}':text='${esc(ad.price)}':fontsize=104:fontcolor=#FFD166:box=1:boxcolor=black@0.78:boxborderw=28:x=(w-text_w)/2:y=${L.priceY}`,
      `drawtext=fontfile='${FONT_R}':text='${esc(ad.old)}':fontsize=42:fontcolor=#BDBDBD:box=1:boxcolor=black@0.6:boxborderw=14:x=(w-text_w)/2:y=${L.oldY}`,
      `drawtext=fontfile='${FONT_B}':text='PƏNCƏ':fontsize=40:fontcolor=white:box=1:boxcolor=#146C54@0.92:boxborderw=18:x=w-text_w-30:y=40`,
      `drawtext=fontfile='${FONT_B}':text='${esc("Sifariş: pence.az")}':fontsize=34:fontcolor=white:box=1:boxcolor=#146C54@0.94:boxborderw=16:x=(w-text_w)/2:y=${L.ctaY}`
    ].join(",") + "[v]"
  ].join(";");

  try {
    await run("ffmpeg", [
      "-y", "-v", "error",
      "-ss", String(ad.start), "-t", String(ad.dur),
      "-i", src,
      "-filter_complex", graph,
      "-map", "[v]", "-map", "0:a?",
      "-c:v", "libx264", "-preset", "medium", "-crf", "23",
      "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "96k", "-ac", "2",
      "-movflags", "+faststart",
      out
    ], { maxBuffer: 1024 * 1024 * 32 });

    const st = await fs.stat(out);
    manifest.push({ id: ad.id, file: `video/ads/${ad.id}.mp4`, mb: +(st.size / 1048576).toFixed(1) });
    console.log(`${ad.id}.mp4 ✓ ${(st.size / 1048576).toFixed(1)}MB`);
  } catch (e) {
    console.error(ad.id, "✗", String(e.stderr || e.message).slice(0, 400));
  }
}

await fs.writeFile(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");
console.log("\n" + manifest.length + " reklam hazır → " + OUT);
