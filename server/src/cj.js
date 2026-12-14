/**
 * CJ Dropshipping API klienti.
 * Sənəd: https://developers.cjdropshipping.com/en/api/api2/
 *
 * API Key → Access Token (180 gün). Refresh token də 180 gün.
 * https://developers.cjdropshipping.com/en/api/api2/api/auth.html
 */
const BASE = "https://developers.cjdropshipping.com/api2.0/v1";

let tokenCache = { token: null, refresh: null, expiresAt: 0 };

export class CjError extends Error {
  constructor(message, { code, requestId, status } = {}) {
    super(message);
    this.name = "CjError";
    this.code = code;
    this.requestId = requestId;
    this.status = status;
  }
}

function env(name, fallback = "") {
  return process.env[name] || fallback;
}

export function isConfigured() {
  const key = env("CJ_API_KEY");
  return Boolean(key) && !key.startsWith("your") && key.includes("@api@");
}

function storeToken(data) {
  const expiresAt = data.accessTokenExpiryDate
    ? new Date(data.accessTokenExpiryDate).getTime() - 60_000
    : Date.now() + 179 * 24 * 60 * 60 * 1000;
  tokenCache = {
    token: data.accessToken,
    refresh: data.refreshToken || tokenCache.refresh,
    expiresAt
  };
}

async function getToken() {
  if (tokenCache.token && Date.now() < tokenCache.expiresAt) return tokenCache.token;

  // Əvvəlcə refresh token ilə cəhd et
  if (tokenCache.refresh) {
    try {
      const res = await fetch(`${BASE}/authentication/refreshAccessToken`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: tokenCache.refresh })
      });
      const json = await res.json().catch(() => null);
      if (json?.result === true) {
        storeToken(json.data);
        return tokenCache.token;
      }
    } catch {
      /* aşağıda tam girişə keçirik */
    }
    tokenCache = { token: null, refresh: null, expiresAt: 0 };
  }

  const res = await fetch(`${BASE}/authentication/getAccessToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apiKey: env("CJ_API_KEY") })
  });
  const json = await res.json().catch(() => null);

  if (!json || json.result !== true) {
    throw new CjError(
      json?.message || "CJ API açarı qəbul edilmədi — .env → CJ_API_KEY yoxlayın",
      { code: json?.code, requestId: json?.requestId, status: res.status }
    );
  }

  storeToken(json.data);
  return tokenCache.token;
}

/** Xam API çağırışı. Uğursuz `result` → CjError. */
async function call(pathname, { method = "POST", body, query } = {}) {
  const token = await getToken();
  const url = new URL(`${BASE}${pathname}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      "CJ-Access-Token": token
    },
    body: method === "GET" ? undefined : JSON.stringify(body || {})
  });

  const json = await res.json().catch(() => null);

  if (res.status === 429) {
    throw new CjError("CJ sorğu limiti aşıldı — bir neçə saniyə sonra təkrar cəhd edin", {
      code: 1600200,
      status: 429
    });
  }

  if (!json || json.result !== true) {
    // Token vaxtı bitibsə bir dəfə yenilə
    if (json?.code === 1600001 || json?.code === 1600002) {
      tokenCache = { token: null, refresh: tokenCache.refresh, expiresAt: 0 };
      return call(pathname, { method, body, query });
    }
    throw new CjError(json?.message || `CJ xətası (${res.status})`, {
      code: json?.code,
      requestId: json?.requestId,
      status: res.status
    });
  }

  return json.data;
}

/* ── Məhsullar ───────────────────────────────────────────── */

/**
 * CJ kataloqunda məhsul axtarışı (Elasticsearch əsaslı).
 * GET /product/listV2?page=1&size=20&keyWord=...
 * @returns {Promise<Array<{pid,name,sku,image,price}>>}
 */
export async function searchProducts(keyword, { page = 1, size = 20 } = {}) {
  const data = await call("/product/listV2", {
    method: "GET",
    query: { keyWord: keyword, page, size }
  });

  const content = data?.content;
  const rows = Array.isArray(content)
    ? content.flatMap((c) => c?.productList || [])
    : [];

  return rows.map((p) => ({
    pid: p.id,
    name: p.nameEn || p.sku || "(adsız)",
    sku: p.sku || p.spu || "",
    image: p.bigImage || "",
    price: p.nowPrice ?? p.sellPrice ?? null,
    listed: p.listedNum ?? 0
  }));
}

/** Məhsul detalları — variantlar (vid) buradadır. GET /product/query?pid= */
export async function getProduct(pid) {
  const data = await call("/product/query", { method: "GET", query: { pid } });
  return {
    pid,
    name: data?.productNameEn || "",
    sku: data?.productSku || "",
    image: data?.bigImage || "",
    weight: data?.productWeight ?? null,
    price: data?.sellPrice ?? null,
    variants: (data?.variants || []).map((v) => ({
      vid: v.vid,
      sku: v.variantSku,
      name: v.variantNameEn || v.variantKey || "",
      price: v.variantSellPrice ?? null,
      weight: v.variantWeight ?? null
    }))
  };
}

/* ── Kargo ───────────────────────────────────────────────── */

/**
 * Ən ucuz çatdırılma üsulunu tapır.
 * @param {Array<{vid:string, quantity:number}>} products
 * @param {string} destCountry iki hərfli kod (məs. AZ)
 */
export async function cheapestShipping(products, destCountry = "AZ") {
  const data = await call("/logistic/freightCalculate", {
    body: {
      startCountryCode: env("CJ_FROM_COUNTRY", "CN"),
      endCountryCode: destCountry,
      products
    }
  });

  const options = (Array.isArray(data) ? data : []).filter(
    (o) => o.logisticName && Number.isFinite(Number(o.logisticPrice))
  );
  if (!options.length) {
    throw new CjError(
      `${destCountry} ünvanına uyğun kargo tapılmadı. My CJ → Freight Calculator ilə yoxlayın.`,
      { code: 1605003 }
    );
  }

  options.sort((a, b) => Number(a.logisticPrice) - Number(b.logisticPrice));
  const best = options[0];
  return {
    logisticName: best.logisticName,
    price: Number(best.logisticPrice),
    aging: best.logisticAging || "",
    alternatives: options.map((o) => ({
      name: o.logisticName,
      price: Number(o.logisticPrice),
      aging: o.logisticAging || ""
    }))
  };
}

/* ── Balans ──────────────────────────────────────────────── */

export async function getBalance() {
  const data = await call("/shopping/pay/getBalance", { method: "GET" });
  return {
    amount: Number(data?.amount ?? data?.balance ?? 0),
    currency: data?.currency || "USD"
  };
}

/* ── Sifariş ─────────────────────────────────────────────── */

/**
 * CJ-də sifariş yaradır.
 * @param {object} o
 * @param {string} o.orderNumber  bizim sifariş nömrəmiz
 * @param {object} o.customer     { name, phone, city, address, note }
 * @param {Array<{vid,quantity}>} o.products
 * @param {string} o.logisticName
 */
export async function createOrder({ orderNumber, customer, products, logisticName, sandbox = false }) {
  const payType = Number(env("CJ_PAY_TYPE", "2"));
  const destCode = env("CJ_DEST_COUNTRY", "AZ");
  const destName = env("CJ_DEST_COUNTRY_NAME", "Azerbaijan");

  const body = {
    orderNumber: orderNumber.replace(/[^A-Za-z0-9_-]/g, ""),
    shippingCountryCode: destCode,
    shippingCountry: destName,
    shippingProvince: customer.city || "Baku",
    shippingCity: customer.city || "Baku",
    shippingAddress: customer.address,
    shippingCustomerName: customer.name,
    shippingPhone: customer.phone,
    remark: customer.note || "",
    logisticName,
    fromCountryCode: env("CJ_FROM_COUNTRY", "CN"),
    platform: "api",
    payType,
    orderFlow: 1,
    products: products.map((p) => ({ vid: p.vid, quantity: p.quantity }))
  };

  if (sandbox) body.isSandbox = 1;

  const data = await call("/shopping/order/createOrderV2", { body });

  return {
    cjOrderId: data?.orderId || data?.orderNum || null,
    cjOrderNumber: data?.orderNumber || null,
    cjStatus: data?.orderStatus || null,
    paid: payType === 2 && !sandbox,
    sandbox,
    raw: data
  };
}

/** Sifarişin CJ-dəki vəziyyəti. */
export async function getOrder(cjOrderId) {
  return call("/shopping/order/getOrderDetail", { method: "GET", query: { orderId: cjOrderId } });
}
