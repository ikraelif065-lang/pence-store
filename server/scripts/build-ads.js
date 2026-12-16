/**
 * Reklam klipləri - 9:16 (1080x1920).
 * Bulanıq fon + mərkəzdə tam görünən məhsul (TikTok/Meta standartı).
 * İstifadə: node scripts/build-ads.js
 *
 * Fiyat gösterimi (Aralık 2026 Azerbaycan bazar araşdırması):
 *  - yalnız bazarda rəqabətli olan məhsulda fiyat yazılır (showPrice: true)
 *  - köhnə fiyat QIRMIZI + üstündən qırmızı xətt, yeni fiyat YEŞİL
 *  - video sonunda ayrı endirim kartı (son ~2.3 san)
 *  - bazarda baha olan məhsullarda fiyat ümumiyyətlə yazılmır, yerinə təklif yazılır
 *
 * Bazar (Bakı, dek 2026):
 *  fountain 45₼  → PetKit 75-115₼, Nunbell 46₼        → RƏQABƏTLİ ✅
 *  glove 19₼     → Nunbell 9₼, Beeztees 13-15₼       → baha ❌
 *  brush 25₼     → Beeztees 15-16₼, Petkit 24.9₼     → baha ❌
 *  clipper 15₼   → Beeztees 8₼, PetKit LED 19.9₼     → orta ❌
 *  ball 29₼      → interaktiv oyuncaqlar 8-29₼       → yüksək ❌
 *  sisal 35₼     → birbaşa müqayisə yox, təsdiqlənməyib ❌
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

const RED = "0xFF3B30";
const GREEN = "0x22C55E";
const CREAM = "0xFFF6E0";
const TEAL = "0x146C54";
const DEEP = "0x0B3B2E"; // sayt yaşılı (tünd) — qara qutuların yerinə

const ADS = [
  {
    id: "fountain-1", src: "fountain-src1.mp4", start: 5, dur: 9, cropTop: 0.80,
    hook: "Pişiyiniz su içmir?",
    body: ["Axan su onu cəlb edir -", "gündə 3 dəfə çox su içir"],
    showPrice: true, price: "45 ₼", old: "59 ₼"
  },
  {
    id: "fountain-2", src: "fountain-src2.mp4", start: 4, dur: 9, cropTop: 0.80,
    hook: "Böyrək sağlamlığı bu qədər sadə?",
    body: ["Səssiz nasos · Filtrli su", "2 litr həcm · USB"],
    showPrice: true, price: "45 ₼", old: "59 ₼"
  },
  {
    id: "glove-1", src: "glove-1.mp4", start: 6, dur: 9, cropTop: 0.80,
    hook: "Qara paltarda tük?",
    body: ["5 saniyə - bir hərəkətlə", "tamamilə təmizlənir"],
    showPrice: false
  },
  {
    id: "ball-1", src: "ball-1.mp4", start: 12, dur: 9, cropTop: 0.84,
    hook: "İşdə olanda dostunuz darıxır?",
    body: ["Özü yuvarlanır -", "saatlarla əyləncə"],
    showPrice: false
  },
  {
    id: "brush-1", src: "brush-1.mp4", start: 5, dur: 9, cropTop: 0.80,
    hook: "Tük hər yerdə?",
    body: ["Bir fırça hərəkəti -", "hamısı yığılır"],
    showPrice: false
  },
  {
    id: "clipper-1", src: "clipper-src1.mp4", start: 8, dur: 9, cropTop: 0.80,
    hook: "Dırnaq kəsmək stressdir?",
    body: ["Təhlükəsiz kəsim -", "evdə rahat"],
    showPrice: false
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

function draw(line, size, y, color = "white", box = `${DEEP}@0.72`, font = FONT_B, extra = "") {
  const pad = Math.round(size * 0.42);
  return (
    `drawtext=fontfile='${font}':expansion=none:text='${esc(line)}':fontsize=${size}:fontcolor=${color}:` +
    `box=1:boxcolor=${box}:boxborderw=${pad}:` +
    `x=(w-text_w)/2:y=${y}:shadowcolor=black@0.4:shadowx=0:shadowy=2${extra}`
  );
}

/** Segoe UI Bold üçün təxmini mətn eni (px) */
function textWidth(s, size) {
  let w = 0;
  for (const ch of String(s)) {
    if (ch === " ") w += 0.30;
    else if (ch === "₼") w += 0.64;
    else if (/[0-9]/.test(ch)) w += 0.57;
    else w += 0.56;
  }
  return Math.round(w * size);
}

/** Köhnə fiyat: qırmızı mətn + üstündən qırmızı xətt (strikethrough) */
function oldPriceRed(text, size, y, enable = "") {
  const w = textWidth(text, size);
  const lineY = y + Math.round(size * 0.55);
  const lineH = Math.max(5, Math.round(size * 0.085));
  const ex = enable ? `:enable='${enable}'` : "";
  return [
    `drawtext=fontfile='${FONT_B}':expansion=none:text='${esc(text)}':fontsize=${size}:fontcolor=${RED}:` +
      `box=1:boxcolor=${DEEP}@0.85:boxborderw=${Math.round(size * 0.28)}:x=(w-text_w)/2:y=${y}:shadowcolor=black@0.5:shadowx=0:shadowy=2${ex}`,
    `drawbox=x=(iw-${w + 18})/2:y=${lineY}:w=${w + 18}:h=${lineH}:color=${RED}@1:t=fill${ex}`
  ].join(",");
}

/** Yeni fiyat: yaşıl, böyük */
function newPriceGreen(text, size, y, enable = "") {
  const ex = enable ? `:enable='${enable}'` : "";
  return (
    `drawtext=fontfile='${FONT_B}':expansion=none:text='${esc(text)}':fontsize=${size}:fontcolor=${GREEN}:` +
    `box=1:boxcolor=${DEEP}@0.92:boxborderw=${Math.round(size * 0.26)}:x=(w-text_w)/2:y=${y}:shadowcolor=black@0.6:shadowx=0:shadowy=3${ex}`
  );
}

function badge(text, size, y, bg = RED, enable = "", fg = "white") {
  const ex = enable ? `:enable='${enable}'` : "";
  return (
    `drawtext=fontfile='${FONT_B}':expansion=none:text='${esc(text)}':fontsize=${size}:fontcolor=${fg}:` +
    `box=1:boxcolor=${bg}@1:boxborderw=${Math.round(size * 0.34)}:x=(w-text_w)/2:y=${y}${ex}`
  );
}

function discountPct(ad) {
  const p = parseFloat(ad.price);
  const o = parseFloat(ad.old);
  if (!isFinite(p) || !isFinite(o) || o <= p) return null;
  return Math.round((1 - p / o) * 100);
}

const GRAD = "gradients=s=1080x1920:c0=0x1FA36B:c1=0x146C54:c2=0x0E3F31:n=3:x0=540:y0=0:x1=540:y1=1920:d=10";
const END_START = 6.7; // son ~2.3 san endirim kartı
const END = `gte(t\\,${END_START})`;
const END_OV = `gte(t,${END_START})`;
const CTA = "Sifariş: pence-store.onrender.com";
const OFFER_LINE = "2 al -10%  ·  3 al -15%";
const SHIP_LINE = "50₼-dən pulsuz çatdırılma";

// Şaquli düzülüş (1080x1920)
const L = {
  hookY: 150,
  panelY: 1180,
  bodyY: 1205,
  bodyGap: 52,
  oldY: 1330,
  priceY: 1415,
  ctaY: 1700
};

await fs.mkdir(OUT, { recursive: true });
const manifest = [];

for (const ad of ADS) {
  let src = path.join(VID, ad.src);
  try {
    await fs.access(src);
  } catch {
    src = path.join(VID, "raw", ad.src);
  }
  try {
    await fs.access(src);
  } catch {
    console.error(ad.id, "✗ mənbə yoxdur:", ad.src);
    continue;
  }

  const out = path.join(OUT, `${ad.id}.mp4`);
  const hookSize = ad.hook.length > 28 ? 46 : 54;
  const pct = discountPct(ad);
  const hasPrice = ad.showPrice === true && ad.price && ad.old;

  // ── əsas kadr elementləri ──
  const main = [
    draw(ad.hook, hookSize, L.hookY),
    draw(ad.body[0], 40, L.bodyY, CREAM),
    draw(ad.body[1], 40, L.bodyY + L.bodyGap, CREAM)
  ];

  if (hasPrice) {
    // köhnə (qırmızı, üstündən xətt) + yeni (yaşıl, böyük)
    main.push(oldPriceRed(ad.old, 46, L.oldY));
    main.push(newPriceGreen(ad.price, 108, L.priceY));
    if (pct) main.push(badge(`-${pct}%`, 32, 1560, RED));
  } else {
    // fiyat yazılmır: təklif
    main.push(draw(OFFER_LINE, 50, 1395, GREEN, `${DEEP}@0.85`));
    main.push(draw(SHIP_LINE, 36, 1485, CREAM, `${DEEP}@0.7`));
  }
  main.push(draw(CTA, 30, L.ctaY, "white", TEAL, FONT_B));

  // ── end kartı (video sonu) ──
  const end = [
    `drawbox=x=0:y=0:w=1080:h=16:color=${GREEN}@1:t=fill:enable='${END}'`,
    draw("PƏNCƏ", 46, 190, "white", TEAL, FONT_B, `:enable='${END}'`),
    draw(hasPrice ? "XÜSUSİ ENDİRİM" : "XÜSUSİ TƏKLİF", 56, 520, "0x1E2A26", "0xF2A93B", FONT_B, `:enable='${END}'`)
  ];

  if (hasPrice) {
    end.push(oldPriceRed(ad.old, 80, 780, END));
    end.push(newPriceGreen(ad.price, 170, 960, END));
    if (pct) end.push(badge(`-${pct}% ENDİRİM`, 40, 1175, RED, END));
    end.push(draw(SHIP_LINE, 38, 1310, CREAM, `${DEEP}@0.7`, FONT_R, `:enable='${END}'`));
  } else {
    end.push(draw("2 al -10%", 110, 860, "white", `${DEEP}@0.75`, FONT_B, `:enable='${END}'`));
    end.push(draw("3 al -15%", 110, 1000, "white", `${DEEP}@0.75`, FONT_B, `:enable='${END}'`));
    end.push(draw(SHIP_LINE, 40, 1190, CREAM, `${DEEP}@0.7`, FONT_R, `:enable='${END}'`));
  }
  end.push(draw("Sifariş üçün linkə keç", 40, 1540, "0x1E2A26", "0xF2A93B", FONT_B, `:enable='${END}'`));
  end.push(draw("pence-store.onrender.com", 34, 1640, CREAM, `${DEEP}@0.7`, FONT_R, `:enable='${END}'`));

  const graph = [
    "[0:v]split=2[bg][fg]",
    "[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=30,eq=brightness=-0.22[bgblur]",
    `[fg]crop=iw:ih*${ad.cropTop}:0:0,scale=1080:-2[main]`,
    "[bgblur][main]overlay=(W-w)/2:(H-h)/2-60[base]",
    // alt blok üçün tünd panel
    `[base]drawbox=x=0:y=${L.panelY}:w=1080:h=600:color=${TEAL}@0.86:t=fill[panel]`,
    "[panel]" + main.join(",") + "[v0]",
    "[1:v]setpts=PTS-STARTPTS,setsar=1,format=yuv420p," + end.join(",") + "[grad]",
    "[v0]setpts=PTS-STARTPTS,setsar=1[vs]",
    `[vs][grad]overlay=enable='gte(t\\,${END_START})':shortest=1,format=yuv420p[v]`
  ].join(";");

  try {
    await run("ffmpeg", [
      "-y", "-v", "error",
      "-ss", String(ad.start), "-t", String(ad.dur),
      "-i", src,
      "-f", "lavfi", "-i", GRAD,
      "-filter_complex", graph,
      "-map", "[v]", "-map", "0:a?",
      "-c:v", "libx264", "-preset", "medium", "-crf", "23",
      "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "96k", "-ac", "2",
      "-movflags", "+faststart",
      out
    ], { maxBuffer: 1024 * 1024 * 32 });

    const st = await fs.stat(out);
    manifest.push({
      id: ad.id, file: `video/ads/${ad.id}.mp4`,
      mb: +(st.size / 1048576).toFixed(1),
      price: hasPrice ? ad.price : null,
      old: hasPrice ? ad.old : null
    });
    console.log(`${ad.id}.mp4 ✓ ${(st.size / 1048576).toFixed(1)}MB ${hasPrice ? `(qiymət: ${ad.price}, əvvəl ${ad.old})` : "(qiymət yoxdur)"}`);
  } catch (e) {
    console.error(ad.id, "✗", String(e.stderr || e.message).slice(0, 400));
  }
}

await fs.writeFile(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");
console.log("\n" + manifest.length + " reklam hazır → " + OUT);

