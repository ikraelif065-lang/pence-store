import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Stripe from "stripe";
import crypto from "node:crypto";
import * as cj from "./cj.js";
import {
  getCatalog,
  updateProduct,
  getOrders,
  saveOrder,
  updateOrder,
  deleteOrder,
  nextOrderNumber
} from "./store.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..", ".."); // pence-store/

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // Railway/Proxy arxasında real IP
app.use(
  express.json({
    limit: "32kb",
    verify(req, res, buf) {
      req.rawBody = buf;
    }
  })
);
app.use(express.urlencoded({ extended: false, limit: "32kb" }));

const PORT = Number(process.env.PORT || 3000);
const FREE_SHIP_LIMIT = Number(process.env.FREE_SHIP_LIMIT || 50);
const SHIP_FEE = Number(process.env.SHIP_FEE || 5);
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
const IS_PROD = process.env.NODE_ENV === "production";

/* ── Stripe (kart ödənişi) ───────────────────────────────── */
// Qiymətlər AZN-dir; Stripe AZN dəstəkləmir, ona görə məbləğ STRIPE_CURRENCY-yə
// (default USD) STRIPE_AZN_RATE (1 vahid = neçə AZN) ilə çevrilir.
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null;
const STRIPE_CURRENCY = (process.env.STRIPE_CURRENCY || "usd").toLowerCase();
const STRIPE_AZN_RATE = Number(process.env.STRIPE_AZN_RATE || 1.7);
const SITE_URL = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, "");

/* ── Shopier (Türkiye kart ödemesi) ──────────────────────── */
const SHOPIER_API_KEY = process.env.SHOPIER_API_KEY || "";
const SHOPIER_API_SECRET = process.env.SHOPIER_API_SECRET || "";
const SHOPIER_CURRENCY = (process.env.SHOPIER_CURRENCY || "TRY").toUpperCase();
const SHOPIER_AZN_RATE = Number(process.env.SHOPIER_AZN_RATE || 0.041);
const shopierEnabled = Boolean(SHOPIER_API_KEY && SHOPIER_API_SECRET);

function aznToShopier(azn) {
  return Math.max(1, Math.round(Number(azn) / SHOPIER_AZN_RATE));
}

function shopierSignature(secret, ...parts) {
  return crypto.createHmac("sha256", secret).update(parts.join("")).digest("base64");
}

/* ── Shopier (Türkiye kart ödemesi) ──────────────────────── */

function aznToStripeCents(azn) {
  return Math.max(0, Math.round((Number(azn) / STRIPE_AZN_RATE) * 100));
}

function parseOrderInput(body) {
  const { items, customer } = body || {};
  if (!Array.isArray(items) || items.length === 0) return { error: "Səbət boşdur" };
  if (items.length > 20) return { error: "Çox sayda məhsul" };
  if (!customer || typeof customer !== "object") return { error: "Müştəri məlumatı çatışmır" };
  return { items, customer };
}

function validateCustomer(customer) {
  const name = String(customer.name || "").trim();
  const phone = String(customer.phone || "").trim();
  const city = String(customer.city || "").trim();
  const address = String(customer.address || "").trim();
  const note = String(customer.note || "").trim().slice(0, 500);
  if (name.length < 2) return { error: "Ad düzgün deyil" };
  if (!/^[+\d][\d\s()\-]{6,}$/.test(phone)) return { error: "Telefon düzgün deyil" };
  if (!city) return { error: "Şəhər seçilməyib" };
  if (address.length < 5) return { error: "Ünvan düzgün deyil" };
  return { customer: { name, phone, city, address, note } };
}

async function priceOrder(items) {
  const catalog = await getCatalog();
  const lines = [];
  for (const raw of items) {
    const product = catalog.find((p) => p.id === raw?.id);
    const qty = Math.floor(Number(raw?.qty));
    if (!product) return { error: "Naməlum məhsul" };
    if (!Number.isFinite(qty) || qty < 1 || qty > 10) return { error: "Yanlış miqdar" };
    lines.push({ id: product.id, name: product.name, qty, price: product.price, sum: product.price * qty });
  }

  const subtotal = lines.reduce((s, l) => s + l.sum, 0);
  const tiers = [
    { qty: 3, off: 15 },
    { qty: 2, off: 10 }
  ];
  const campaignEnd = new Date(process.env.CAMPAIGN_ENDS_AT || "2026-12-31T23:59:00+04:00");
  const campaignOn = Date.now() < campaignEnd.getTime();

  let discount = 0;
  const discountLines = [];
  if (campaignOn) {
    for (const l of lines) {
      const tier = tiers.find((t) => l.qty >= t.qty);
      if (tier) {
        const d = Math.round((l.sum * tier.off) / 100);
        discount += d;
        discountLines.push({ id: l.id, qty: l.qty, off: tier.off, amount: d });
      }
    }
  }

  const afterDiscount = subtotal - discount;
  const shipping = afterDiscount >= FREE_SHIP_LIMIT ? 0 : SHIP_FEE;
  const total = afterDiscount + shipping;
  return { lines, subtotal, discount, discountLines, afterDiscount, shipping, total };
}

async function buildOrder(body) {
  const parsed = parseOrderInput(body);
  if (parsed.error) return { status: 400, error: parsed.error };
  const checked = validateCustomer(parsed.customer);
  if (checked.error) return { status: 400, error: checked.error };
  const priced = await priceOrder(parsed.items);
  if (priced.error) return { status: 400, error: priced.error };

  const order = await saveOrder({
    id: nextOrderNumber(),
    number: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: "new",
    customer: checked.customer,
    items: priced.lines,
    subtotal: priced.subtotal,
    discount: priced.discount,
    discountLines: priced.discountLines,
    shipping: priced.shipping,
    total: priced.total,
    payment: { paid: false, paidAt: null, method: null, note: "" },
    cj: null
  });
  order.number = order.id;
  await updateOrder(order.id, { number: order.id });
  return { order, priced };
}

async function markOrderPaid(orderId, session) {
  const orders = await getOrders();
  const order = orders.find((o) => o.id === orderId);
  if (!order) return null;
  if (order.payment?.paid) return order;
  const updated = await updateOrder(orderId, {
    payment: {
      ...(order.payment || {}),
      paid: true,
      paidAt: new Date().toISOString(),
      method: order.payment?.method === "shopier" ? "shopier" : "stripe",
      note: order.payment?.method === "shopier" ? "Shopier" : "Stripe Checkout",
      sessionId: session?.id || null,
      amountCents: session?.amount_total ?? null,
      currency: session?.currency || STRIPE_CURRENCY
    }
  });
  await notifyTelegram(
    `💳 <b>Kart ödənişi alındı</b> ${order.number || order.id}\n` +
      `Məbləğ: ${order.total} ₼\n${order.customer.name} · ${order.customer.phone}`
  );
  return updated;
}

/* ── Köməkçilər ──────────────────────────────────────────── */

function log(...args) {
  console.log(new Date().toISOString(), ...args);
}

/* Təhlükəsizlik başlıqları (helmet əvəzinə, asılılıq əlavə etmədən) */
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  if (IS_PROD) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
});

async function notifyTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, parse_mode: "HTML" })
    });
  } catch (err) {
    log("telegram xətası:", err.message);
  }
}

/* Balans keşi — CJ sorğu limitini qorumaq üçün 60 saniyə */
let balanceCache = { value: null, at: 0 };
async function cachedBalance() {
  if (balanceCache.value && Date.now() - balanceCache.at < 60_000) {
    return balanceCache.value;
  }
  const value = await cj.getBalance();
  balanceCache = { value, at: Date.now() };
  return value;
}

/* Sadə IP limiti — dəqiqədə 10 sifariş */
const hits = new Map();
function rateLimit(req, res, next) {
  const ip = req.ip || "unknown";
  const now = Date.now();
  const rec = hits.get(ip) || { count: 0, reset: now + 60_000 };
  if (now > rec.reset) {
    rec.count = 0;
    rec.reset = now + 60_000;
  }
  rec.count += 1;
  hits.set(ip, rec);
  if (rec.count > 10) {
    return res.status(429).json({ ok: false, error: "Çox sayda sorğu. Bir dəqiqə sonra cəhd edin." });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!ADMIN_TOKEN) {
    return res.status(503).json({ ok: false, error: "ADMIN_TOKEN .env faylında təyin olunmayıb" });
  }
  const token = req.get("x-admin-token") || "";
  if (token !== ADMIN_TOKEN) {
    return res.status(401).json({ ok: false, error: "Giriş rədd edildi" });
  }
  next();
}

/* ── Sifarişin CJ-ə ötürülməsi ───────────────────────────── */

async function fulfilOrder(orderId) {
  const orders = await getOrders();
  const order = orders.find((o) => o.id === orderId);
  if (!order) throw new Error("Sifariş tapılmadı");

  if (!cj.isConfigured()) {
    return updateOrder(orderId, {
      status: "needs_attention",
      cj: { error: "CJ API açarı .env faylında təyin olunmayıb" }
    });
  }

  const catalog = await getCatalog();
  const products = [];
  const missing = [];

  for (const item of order.items) {
    const product = catalog.find((p) => p.id === item.id);
    if (!product?.cjVid) {
      missing.push(item.name);
      continue;
    }
    products.push({ vid: product.cjVid, quantity: item.qty });
  }

  if (missing.length) {
    return updateOrder(orderId, {
      status: "needs_attention",
      cj: { error: `CJ məhsulu bağlanmayıb: ${missing.join(", ")}` }
    });
  }

  try {
    const shipping = await cj.cheapestShipping(products);
    const sandbox = String(process.env.CJ_SANDBOX).toLowerCase() === "true";
    const result = await cj.createOrder({
      orderNumber: order.number,
      customer: order.customer,
      products,
      logisticName: shipping.logisticName,
      sandbox
    });

    const updated = await updateOrder(orderId, {
      status: sandbox ? "sandbox" : "fulfilled",
      cj: {
        orderId: result.cjOrderId,
        orderNumber: result.cjOrderNumber,
        logisticName: shipping.logisticName,
        shippingCost: shipping.price,
        aging: shipping.aging,
        paid: result.paid,
        sandbox,
        error: null
      }
    });

    await notifyTelegram(
      `${sandbox ? "🧪" : "✅"} <b>${sandbox ? "Sandbox sifariş" : "Yeni sifariş"}</b> ${order.number}\n` +
        `CJ-ə ötürüldü (${shipping.logisticName})\n` +
        `Məbləğ: ${order.total} ₼\n` +
        `${order.customer.name} · ${order.customer.phone}`
    );

    log(`sifariş ${order.number} → CJ ${result.cjOrderId}${sandbox ? " [sandbox]" : ""}`);
    return updated;
  } catch (err) {
    const message = err instanceof cj.CjError ? err.message : String(err.message || err);
    log(`sifariş ${order.number} uğursuz:`, message);

    await updateOrder(orderId, {
      status: "failed",
      cj: { error: message, code: err.code || null }
    });
    await notifyTelegram(
      `⚠️ <b>Sifariş CJ-ə getmədi</b> ${order.number}\n${message}\n/admin səhifəsindən təkrar cəhd edin.`
    );
    throw err;
  }
}

/* ── API: sağlamlıq (Railway healthcheck) ────────────────── */

app.get("/health", (req, res) => {
  res.json({ ok: true, uptime: Math.round(process.uptime()), ts: Date.now() });
});

/* ── API: kataloq (ictimai) ──────────────────────────────── */

app.get("/api/catalog", async (req, res) => {
  const catalog = await getCatalog();
  res.json({
    ok: true,
    freeShipLimit: FREE_SHIP_LIMIT,
    shipFee: SHIP_FEE,
    campaignEndsAt: process.env.CAMPAIGN_ENDS_AT || "2026-12-31T23:59:00+04:00",
    pixelId: process.env.FB_PIXEL_ID || "",
    stripeEnabled: !!stripe,
    shopierEnabled,
    products: catalog.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      old: p.old,
      stock: p.stock ?? null
    }))
  });
});

/* ── API: sifariş izləmə (müştəri üçün) ──────────────────── */

const TRACK_STATUS = {
  new: { label: "Qəbul edildi", step: 1 },
  needs_attention: { label: "Ödəniş gözlənilir", step: 1 },
  fulfilled: { label: "Hazırlanır / yolda", step: 2 },
  delivered: { label: "Çatdırıldı", step: 3 },
  failed: { label: "Problem var — bizimlə əlaqə", step: 0 },
  cancelled: { label: "Ləğv edildi", step: 0 },
  sandbox: { label: "Test sifarişi", step: 0 }
};

const trackHits = new Map();
app.get("/api/track/:number", (req, res) => {
  const ip = req.ip || "unknown";
  const rec = trackHits.get(ip) || { count: 0, reset: Date.now() + 60_000 };
  if (Date.now() > rec.reset) {
    rec.count = 0;
    rec.reset = Date.now() + 60_000;
  }
  rec.count++;
  trackHits.set(ip, rec);
  if (rec.count > 30) {
    return res.status(429).json({ ok: false, error: "Çox sorğu. Bir az sonra cəhd edin." });
  }

  const number = String(req.params.number || "").trim().toUpperCase();
  if (number.length < 6) {
    return res.status(400).json({ ok: false, error: "Sifariş nömrəsini tam yazın" });
  }

  getOrders()
    .then((orders) => {
      const order = orders.find((o) => String(o.number || o.id).toUpperCase() === number);
      if (!order) {
        return res.status(404).json({ ok: false, error: "Bu nömrə ilə sifariş tapılmadı" });
      }
      const st = TRACK_STATUS[order.status] || { label: order.status, step: 0 };
      res.json({
        ok: true,
        order: {
          number: order.number || order.id,
          createdAt: order.createdAt,
          status: order.status,
          statusLabel: st.label,
          step: st.step,
          items: order.items.map((i) => ({ name: i.name, qty: i.qty, sum: i.sum })),
          subtotal: order.subtotal,
          discount: order.discount || 0,
          shipping: order.shipping,
          total: order.total,
          trackingNumber: order.cj?.trackingNumber || null,
          logisticName: order.cj?.logisticName || null,
          aging: order.cj?.aging || null,
          shippedAt: order.cj?.shippedAt || null
        }
      });
    })
    .catch(() => res.status(500).json({ ok: false, error: "Server xətası" }));
});

/* ── API: sifariş ────────────────────────────────────────── */

app.post("/api/order", rateLimit, async (req, res) => {
  try {
    const result = await buildOrder(req.body);
    if (result.error) return res.status(result.status).json({ ok: false, error: result.error });
    const { order } = result;

    res.json({ ok: true, orderNumber: order.id, total: order.total });

    // Cavabı göndərdikdən sonra CJ-ə ötür
    if (String(process.env.AUTO_FULFILL).toLowerCase() !== "false") {
      setImmediate(async () => {
        try {
          await fulfilOrder(order.id);
        } catch {
          /* artıq loglandı */
        }
      });
    }
  } catch (err) {
    log("sifariş xətası:", err.message);
    res.status(500).json({ ok: false, error: "Server xətası" });
  }
});

/* ── API: Stripe kart ödənişi ────────────────────────────── */

app.post("/api/checkout", rateLimit, async (req, res) => {
  if (!stripe) {
    return res.status(503).json({ ok: false, error: "Kart ödənişi hələ qurulmayıb" });
  }
  try {
    const result = await buildOrder(req.body);
    if (result.error) return res.status(result.status).json({ ok: false, error: result.error });
    const { order } = result;

    const line_items = order.items.map((l) => {
      const dl = (order.discountLines || []).find((d) => d.id === l.id);
      const lineNet = l.sum - (dl ? dl.amount : 0);
      const unitCents = aznToStripeCents(lineNet / l.qty);
      return {
        quantity: l.qty,
        price_data: {
          currency: STRIPE_CURRENCY,
          product_data: { name: l.name },
          unit_amount: unitCents
        }
      };
    });
    if (order.shipping > 0) {
      line_items.push({
        quantity: 1,
        price_data: {
          currency: STRIPE_CURRENCY,
          product_data: { name: "Çatdırılma" },
          unit_amount: aznToStripeCents(order.shipping)
        }
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: order.id,
      metadata: { orderId: order.id },
      line_items,
      success_url: `${SITE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/?checkout=cancelled`
    });

    await updateOrder(order.id, {
      payment: { ...(order.payment || {}), method: "stripe", sessionId: session.id, currency: STRIPE_CURRENCY, aznRate: STRIPE_AZN_RATE }
    });
    res.json({ ok: true, orderNumber: order.id, url: session.url });
  } catch (err) {
    log("stripe checkout xətası:", err.message);
    res.status(502).json({ ok: false, error: "Kart ödənişi başladılmadı. Yenidən cəhd edin." });
  }
});

app.get("/api/checkout/confirm", async (req, res) => {
  if (!stripe) return res.status(503).json({ ok: false, error: "Kart ödənişi qurulmayıb" });
  const sessionId = String(req.query.session_id || "").trim();
  if (!sessionId) return res.status(400).json({ ok: false, error: "Ödəniş istinadı yoxdur" });
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const orderId = session.metadata?.orderId || session.client_reference_id;
    const orders = await getOrders();
    const order = orders.find((o) => o.id === orderId);
    if (!order) return res.status(404).json({ ok: false, error: "Sifariş tapılmadı" });

    if (session.payment_status === "paid" || session.status === "complete") {
      await markOrderPaid(order.id, session);
      return res.json({ ok: true, paid: true, orderNumber: order.id, total: order.total });
    }
    res.json({ ok: true, paid: false, orderNumber: order.id, total: order.total });
  } catch (err) {
    log("stripe confirm xətası:", err.message);
    res.status(400).json({ ok: false, error: "Ödəniş təsdiqlənmədi" });
  }
});

/* ── Shopier: form POST ile ödeme ───────────────────────── */

app.post("/api/shopier/checkout", rateLimit, async (req, res) => {
  if (!shopierEnabled) {
    return res.status(503).json({ ok: false, error: "Kart ödənişi hələ qurulmayıb" });
  }
  try {
    const result = await buildOrder(req.body);
    if (result.error) return res.status(result.status).json({ ok: false, error: result.error });
    const { order } = result;

    const randomNr = Math.floor(100000 + Math.random() * 900000);
    const total = aznToShopier(order.total);
    const c = order.customer;
    const nameParts = String(c.name || "").split(" ");
    const firstName = nameParts.shift() || c.name;
    const lastName = nameParts.join(" ") || firstName;
    const fields = {
      API_key: SHOPIER_API_KEY,
      website_index: 1,
      platform_order_id: order.id,
      product_name: order.items.map((i) => `${i.name} x${i.qty}`).join(", ").slice(0, 200),
      product_type: 0,
      buyer_name: firstName,
      buyer_surname: lastName,
      buyer_email: `order-${order.id}@pence.az`,
      buyer_account_age: 0,
      buyer_id_nr: order.id,
      buyer_phone: c.phone,
      billing_address: c.address,
      billing_city: c.city,
      billing_country: "Azerbaijan",
      billing_postcode: "AZ1000",
      shipping_address: c.address,
      shipping_city: c.city,
      shipping_country: "Azerbaijan",
      shipping_postcode: "AZ1000",
      total_order_value: total,
      currency: SHOPIER_CURRENCY === "TRY" ? 0 : SHOPIER_CURRENCY === "USD" ? 1 : 2,
      platform: 0,
      is_in_frame: 0,
      current_language: 0,
      modul_version: "1.0.4",
      random_nr: randomNr
    };
    fields.signature = shopierSignature(
      SHOPIER_API_SECRET,
      String(randomNr) + String(order.id) + String(total) + String(fields.currency)
    );
    fields.callback = `${SITE_URL}/api/shopier/callback`;

    await updateOrder(order.id, {
      payment: {
        ...(order.payment || {}),
        method: "shopier",
        sessionId: String(randomNr),
        currency: SHOPIER_CURRENCY,
        amount: total
      }
    });
    res.json({
      ok: true,
      orderNumber: order.id,
      action: "https://www.shopier.com/ShowProduct/api_pay4.php",
      fields
    });
  } catch (err) {
    log("shopier checkout xətası:", err.message);
    res.status(502).json({ ok: false, error: "Kart ödənişi başladılmadı. Yenidən cəhd edin." });
  }
});

app.post("/api/shopier/callback", async (req, res) => {
  try {
    if (!shopierEnabled) return res.status(503).send("Shopier not configured");
    const body = req.body || {};
    const orderId = String(body.platform_order_id || "");
    const randomNr = String(body.random_nr || "");
    const sig = String(body.signature || "");
    const expected = shopierSignature(SHOPIER_API_SECRET, randomNr + orderId);
    const valid = sig && expected && sig.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
    const paid = String(body.payment_status || "").toLowerCase() === "success" || body.payment_status === undefined;

    if (!valid) {
      log("shopier callback: invalid signature", orderId);
      return res.redirect(`/?checkout=failed&order=${encodeURIComponent(orderId)}`);
    }
    const orders = await getOrders();
    const order = orders.find((o) => o.id === orderId);
    if (!order) return res.redirect(`/?checkout=failed`);

    if (paid) {
      await markOrderPaid(orderId, { id: `shopier-${randomNr}`, amount_total: body.total_order_value || null, currency: SHOPIER_CURRENCY });
      return res.redirect(`/success?shopier=${encodeURIComponent(orderId)}`);
    }
    await updateOrder(orderId, { payment: { ...(order.payment || {}), method: "shopier", note: "Ödəniş uğursuz" } });
    res.redirect(`/?checkout=failed&order=${encodeURIComponent(orderId)}`);
  } catch (err) {
    log("shopier callback xətası:", err.message);
    res.redirect("/?checkout=failed");
  }
});

app.post("/api/stripe/webhook", async (req, res) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET || "";
  if (!stripe || !secret) return res.status(503).end();
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.rawBody, req.get("stripe-signature") || "", secret);
  } catch (err) {
    log("stripe webhook imza xətası:", err.message);
    return res.status(400).end();
  }
  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data.object;
      const orderId = session.metadata?.orderId || session.client_reference_id;
      if (session.payment_status === "paid" || event.type === "checkout.session.async_payment_succeeded") {
        await markOrderPaid(orderId, session);
      }
    }
    res.json({ received: true });
  } catch (err) {
    log("stripe webhook xətası:", err.message);
    res.status(500).end();
  }
});

/* ── API: admin ──────────────────────────────────────────── */

app.post("/api/admin/login", (req, res) => {
  if (!ADMIN_TOKEN) {
    return res.status(503).json({ ok: false, error: "ADMIN_TOKEN təyin olunmayıb" });
  }
  if (String(req.body?.token || "") !== ADMIN_TOKEN) {
    return res.status(401).json({ ok: false, error: "Şifrə yanlışdır" });
  }
  res.json({ ok: true });
});

app.get("/api/admin/health", requireAdmin, async (req, res) => {
  const out = {
    ok: true,
    cjConfigured: cj.isConfigured(),
    autoFulfill: String(process.env.AUTO_FULFILL).toLowerCase() !== "false",
    payType: Number(process.env.CJ_PAY_TYPE || 2),
    sandbox: String(process.env.CJ_SANDBOX).toLowerCase() === "true",
    stripeConfigured: !!stripe,
    stripeCurrency: STRIPE_CURRENCY.toUpperCase(),
    balance: null
  };

  if (out.cjConfigured) {
    try {
      out.balance = await cachedBalance();
    } catch (err) {
      // Bakiye alınmadı — paneli kilidləmirik, sadəcə bildiririk
      out.balanceError = err.message;
    }
  }

  res.json(out);
});

app.get("/api/admin/orders", requireAdmin, async (req, res) => {
  const orders = await getOrders();
  res.json({ ok: true, orders: orders.slice(0, 200) });
});

app.post("/api/admin/orders/:id/fulfil", requireAdmin, async (req, res) => {
  try {
    const order = await fulfilOrder(req.params.id);
    res.json({ ok: true, order });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post("/api/admin/orders/:id/status", requireAdmin, async (req, res) => {
  const status = String(req.body?.status || "");
  const allowed = ["new", "fulfilled", "failed", "needs_attention", "cancelled", "delivered"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ ok: false, error: "Yanlış status" });
  }
  const order = await updateOrder(req.params.id, { status });
  if (!order) return res.status(404).json({ ok: false, error: "Tapılmadı" });
  res.json({ ok: true, order });
});

app.delete("/api/admin/orders/:id", requireAdmin, async (req, res) => {
  const removed = await deleteOrder(req.params.id);
  if (!removed) return res.status(404).json({ ok: false, error: "Tapılmadı" });
  res.json({ ok: true });
});

/* Ödəniş vəziyyəti — ödəniş əl ilə qeyd olunur (bank köçürməsi) */
app.post("/api/admin/orders/:id/payment", requireAdmin, async (req, res) => {
  const paid = Boolean(req.body?.paid);
  const order = await updateOrder(req.params.id, {
    payment: {
      paid,
      paidAt: paid ? new Date().toISOString() : null,
      method: String(req.body?.method || "bank").slice(0, 40),
      note: String(req.body?.note || "").slice(0, 200)
    }
  });
  if (!order) return res.status(404).json({ ok: false, error: "Tapılmadı" });
  res.json({ ok: true, order });
});

/* Çatdırılma trek nömrəsi — CJ-dən əl ilə daxil edilir */
app.post("/api/admin/orders/:id/tracking", requireAdmin, async (req, res) => {
  const orders = await getOrders();
  const current = orders.find((o) => o.id === req.params.id);
  if (!current) return res.status(404).json({ ok: false, error: "Tapılmadı" });
  const trackingNumber = String(req.body?.trackingNumber || "").trim().slice(0, 60);
  const order = await updateOrder(req.params.id, {
    cj: {
      ...(current.cj || {}),
      trackingNumber,
      shippedAt: trackingNumber ? new Date().toISOString() : null
    }
  });
  res.json({ ok: true, order });
});

app.get("/api/admin/catalog", requireAdmin, async (req, res) => {
  res.json({ ok: true, catalog: await getCatalog() });
});

app.post("/api/admin/catalog/:id", requireAdmin, async (req, res) => {
  const patch = {};
  if (typeof req.body?.cjVid === "string") patch.cjVid = req.body.cjVid.trim();
  if (req.body?.price !== undefined) {
    const price = Number(req.body.price);
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ ok: false, error: "Yanlış qiymət" });
    }
    patch.price = price;
  }
  const item = await updateProduct(req.params.id, patch);
  if (!item) return res.status(404).json({ ok: false, error: "Tapılmadı" });
  res.json({ ok: true, product: item });
});

app.get("/api/admin/cj/search", requireAdmin, async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    if (q.length < 2) return res.status(400).json({ ok: false, error: "Ən azı 2 hərf yazın" });
    res.json({ ok: true, results: await cj.searchProducts(q) });
  } catch (err) {
    res.status(502).json({ ok: false, error: err.message });
  }
});

app.get("/api/admin/cj/product/:pid", requireAdmin, async (req, res) => {
  try {
    res.json({ ok: true, product: await cj.getProduct(req.params.pid) });
  } catch (err) {
    res.status(502).json({ ok: false, error: err.message });
  }
});

/* ── Statik fayllar ──────────────────────────────────────── */

app.use((req, res, next) => {
  const segments = req.path.toLowerCase().split("/").filter(Boolean);
  // video/ads açıqdır — yalnız video/raw bağlıdır
  const isAdVideo = segments[0] === "video" && segments[1] === "ads";
  const blocked =
    (!isAdVideo && segments.includes("video")) ||
    segments.includes("server") ||
    segments.includes("data") ||
    segments.some((s) => s.startsWith(".")) ||
    req.path.includes("..");
  if (blocked) return res.status(404).end();
  next();
});

// Reklam klipləri açıqdır (video/raw bağlıdır)
app.use("/video/ads", express.static(path.join(ROOT, "video", "ads"), { maxAge: "1y", fallthrough: false }));

app.use(express.static(ROOT, {
  index: "index.html",
  maxAge: "1y",
  setHeaders(res, filePath) {
    if (/\.html$/i.test(filePath)) {
      res.setHeader("Cache-Control", "no-cache, must-revalidate");
    }
  }
}));

app.get("/admin", (req, res) => res.sendFile(path.join(ROOT, "admin.html")));
app.get("/track", (req, res) => res.sendFile(path.join(ROOT, "track.html")));
app.get("/haqqimizda", (req, res) => res.sendFile(path.join(ROOT, "about.html")));
app.get("/success", (req, res) => res.sendFile(path.join(ROOT, "success.html")));

app.get("/sitemap.xml", (req, res) => {
  const base = (process.env.SITE_URL || "https://pence.az").replace(/\/$/, "");
  res.type("application/xml").send(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${base}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>${base}/track</loc><changefreq>monthly</changefreq><priority>0.4</priority></url>
  <url><loc>${base}/haqqimizda</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
</urlset>`
  );
});

app.get("/robots.txt", (req, res) => {
  const base = (process.env.SITE_URL || "https://pence.az").replace(/\/$/, "");
  res.type("text/plain").send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\nSitemap: ${base}/sitemap.xml\n`);
});

app.use((req, res) => res.status(404).json({ ok: false, error: "Tapılmadı" }));

const server = app.listen(PORT, "0.0.0.0", () => {
  log(`Pəncə işləyir → http://localhost:${PORT}`);
  log(`Admin panel → http://localhost:${PORT}/admin`);
  log(`Mühit: ${IS_PROD ? "production" : "development"}`);
  log(`CJ API: ${cj.isConfigured() ? "bağlıdır ✓" : "açar yoxdur ✗ (.env)"}`);
});

// Təmiz bağlanma (Railway deploy zamanı)
for (const sig of ["SIGTERM", "SIGINT"]) {
  process.on(sig, () => {
    log(`${sig} alındı — bağlanır`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 8000);
  });
}
