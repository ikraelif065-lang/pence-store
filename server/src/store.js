/**
 * Kiçik fayl-əsaslı verilənlər bazası.
 * data/catalog.json — məhsullar + CJ bağlantıları (canlı)
 * data/orders.json  — sifarişlər
 *
 * Yazma əməliyyatları növbəyə düzülür ki, eyni anda iki yazma faylı korlamasın.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CATALOG } from "./catalog.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const CATALOG_FILE = path.join(DATA_DIR, "catalog.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

let writeChain = Promise.resolve();

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJson(file, fallback) {
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw.replace(/^\uFEFF/, ""));
  } catch (err) {
    if (err.code === "ENOENT") return fallback;
    if (err instanceof SyntaxError) {
      // Zədələnmiş fayl — ehtiyat nüsxə saxla, təmiz başla
      try {
        await fs.rename(file, `${file}.corrupt-${Date.now()}`);
      } catch {
        /* keç */
      }
      return fallback;
    }
    throw err;
  }
}

async function writeJson(file, value) {
  writeChain = writeChain.then(async () => {
    await ensureDir();
    const tmp = `${file}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(value, null, 2), "utf8");
    await fs.rename(tmp, file);
  });
  return writeChain;
}

/* ── Kataloq ─────────────────────────────────────────────── */

export async function getCatalog() {
  const saved = await readJson(CATALOG_FILE, null);
  if (!saved) {
    const seeded = CATALOG.map((p) => ({ ...p }));
    await writeJson(CATALOG_FILE, seeded);
    return seeded;
  }

  // Kod = həqiqət mənbəyi. Yalnız kodda olan məhsullar qalır;
  // qiymət/vid/admin dəyişiklikləri qorunur.
  const savedById = new Map(saved.map((p) => [p.id, p]));
  const merged = CATALOG.map((def) => {
    const existing = savedById.get(def.id);
    return existing ? { ...def, ...existing, name: def.name, cost: def.cost, weight: def.weight } : { ...def };
  });

  const changed =
    merged.length !== saved.length ||
    merged.some((p, i) => JSON.stringify(p) !== JSON.stringify(saved[i]));

  if (changed) await writeJson(CATALOG_FILE, merged);
  return merged;
}

export async function updateProduct(id, patch) {
  const catalog = await getCatalog();
  const item = catalog.find((p) => p.id === id);
  if (!item) return null;
  Object.assign(item, patch);
  await writeJson(CATALOG_FILE, catalog);
  return item;
}

/* ── Sifarişlər ──────────────────────────────────────────── */

export async function getOrders() {
  return readJson(ORDERS_FILE, []);
}

export async function saveOrder(order) {
  const orders = await getOrders();
  orders.unshift(order);
  await writeJson(ORDERS_FILE, orders);
  return order;
}

export async function updateOrder(id, patch) {
  const orders = await getOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], ...patch, updatedAt: new Date().toISOString() };
  await writeJson(ORDERS_FILE, orders);
  return orders[idx];
}

export async function deleteOrder(id) {
  const orders = await getOrders();
  const next = orders.filter((o) => o.id !== id);
  if (next.length === orders.length) return false;
  await writeJson(ORDERS_FILE, next);
  return true;
}

export function nextOrderNumber() {
  const d = new Date();
  const stamp = [
    String(d.getFullYear()).slice(2),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PNC-${stamp}-${rand}`;
}
