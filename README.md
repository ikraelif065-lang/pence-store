# Pəncə — quraşdırma və iş prinsipi

## Hazır vəziyyət

| Şey | Vəziyyət |
|---|---|
| Mağaza (`index.html`) | ✅ işləyir |
| Admin panel (`admin.html`) | ✅ işləyir |
| CJ API bağlantısı | ✅ bağlıdır (açar `.env`-də) |
| 6 məhsulun CJ variantı | ✅ bağlanıb |
| Avtomatik sifariş | ✅ test edildi (sandbox sifariş yarandı) |
| CJ balansı | ❌ $0 — ilk sifarişdə yükləyəcəyik |
| Rejim | **Əl ilə** (`AUTO_FULFILL=false`) — sifariş panelde gözləyir |

## Gündəlik iş axını (əl ilə rejim)

```
1. Müştəri sifariş verir
   → panel: "YENİ" statusunda görünür
2. Panelə bax → sifarişi aç → müştəri/ünvan yoxla
3. Müştəri ilə əlaqə saxla → ödənişi al
   → panelde "Ödəniş alındı" bas
4. CJ cüzdanında bakiye varsa → "CJ-ə göndər" bas
   → CJ-də sifariş yaranır, balansdan ödənilir
5. CJ panelindən trek nömrəsini götür
   → panelde "Trek nömrəsi" bas, yaz
6. Müştəri /track səhifəsindən vəziyyəti görür
7. Çatdırılanda → "Çatdırıldı" bas
```

Panel yuxarıda həmişə vəziyyəti göstərir:
- 💰 **Balans $0** → yükləmə linki
- 📦 **N sifariş gözləyir** → göndərməyi xatırladır
- 🧪 **Sandbox** → test rejimi açıqdır

Balans dolub işlər oturuşanda `AUTO_FULFILL=true` et — tam avtomatik olar.


## İşlətmək

```bash
cd server
npm start
```

- Mağaza → http://localhost:3000
- Panel → http://localhost:3000/admin
- Panel şifrəsi → `server/.env` → `ADMIN_TOKEN`

## Necə işləyir

```
Müştəri səbətə atır → forma doldurur → "Sifarişi tamamla"
        ↓
Server qiyməti ÖZÜ hesablayır (frontend qiymət göndərmir)
        ↓
CJ → ən ucuz karqo (Çin → AZ)
        ↓
CJ → sifariş yaradılır, balansdan ödənilir
        ↓
Panel: "Göndərildi" + CJ sifariş nömrəsi
```

Sən heç nə etmirsən. Balans bitəndə panel qırmızı göstərir.

## Məhsullar və maya

| Məhsul | Satış | Maya | Kâr | Kargo |
|---|---|---|---|---|
| Tük Əlcəyi | 19 ₼ | 4.7 ₼ | 14.3 ₼ | 12-50 gün |
| Dırnaq Qayçısı | 15 ₼ | 3.7 ₼ | 11.3 ₼ | 12-50 gün |
| Aktiv Top | 29 ₼ | 7.1 ₼ | 21.9 ₼ | 45-90 gün |
| Axan Su Fontanı | 45 ₼ | 11.8 ₼ | 33.2 ₼ | 45-90 gün |
| Tükləmə Fırçası | 25 ₼ | 8.9 ₼ | 16.1 ₼ | 12-50 gün |
| Dönən Oyuncaq Platforması | 35 ₼ | 13.9 ₼ | 21.1 ₼ | 12-50 gün |
Maya = CJ qiyməti + Çin→AZ kargo (1 ədəd).

**Diqqət:** 200 q-dan ağır məhsullarda kargo sıçrayır (fontan $23 kargo çıxdı, ona görə kiçik modeli seçdim). Yeni məhsul əlavə edəndə panelin "CJ-də axtar" düyməsi ilə yoxla.

## Canlıya keçid

### 1. Sandbox söndürüldü ✅
`.env` → `CJ_SANDBOX=false` (artıq edildi)

### 2. İlk sifariş gələndə
1. Panelə bax → sifarişi aç
2. CJ cüzdanına bakiye yüklə: [My CJ → Wallet](https://www.cjdropshipping.com/mine/wallet)
3. Panelə qayıt → **"CJ-ə göndər"** bas
4. CJ sifariş nömrəsi panelde görünəcək

### 3. Tam avtomatik (sonra)
İşlər oturuşanda və balans sabit olanda:
```env
AUTO_FULFILL=true
```
Artıq hər sifariş özü CJ-ə gedir.

### 4. Domain + deploy

**Tam addım-addım bələdçi → [`DEPLOY.md`](DEPLOY.md)**

Qısa xülasə: kod GitHub-a → Railway-də deploy → pulsuz link hazır.
Ödəniş yalnız 30 günlük sınaqdan sonra ($5/ay) və domain almaqda.

| Üsul | Qiymət | Qeyd |
|---|---|---|
| **Railway** | $5/ay (30 gün pulsuz) | Tövsiyə olunur — `railway.toml` hazırdır |
| Render | $7/ay | `render.yaml` hazırdır |
| VPS (Hetzner) | $4/ay | `pm2 start src/server.js` |
| Lokal PC | pulsuz | Kompüter yanmalıdır — tövsiyə etmirəm |

Netlify/Surge **işləmir** — backend lazımdır.

### 5. Səhifələr

| Səhifə | Link | Nə üçün |
|---|---|---|
| Mağaza | `/` | Əsas səhifə, məhsullar, səbət |
| Sifariş izləmə | `/track` | Müştəri sifarişini yoxlayır |
| Haqqımızda | `/haqqimizda` | Şərtlər, çatdırılma, qaytarma, əlaqə |
| Admin | `/admin` | Sifarişlər, ödəniş, trek nömrəsi, CSV eksport |
| Sağlamlıq | `/health` | Railway healthcheck |

## Admin panel imkanları

- **Axtarış** — sifariş no, ad, telefon, ünvan
- **Süzgəc** — status və ödəniş üzrə
- **CSV eksport** — Excel-də açılır (Azərbaycan hərfləri düzgün)
- **"Ödəniş alındı"** — bank köçürməsi qeydə alınır
- **"Trek nömrəsi"** — CJ-dən götürüb yazırsan, müştəri `/track`-də görür
- **"CJ-ə göndər"** — sifarişi CJ-də yaradır
- Balans və bağlantı vəziyyəti yuxarıda

## Yeni məhsul əlavə etmək

1. `/admin` → **Məhsullar və CJ**
2. "CJ-də axtar" → nəticəni seç → **Variantlar** → **Seç**
3. `server/src/catalog.js`-ə məhsulu yaz (id, ad, qiymət, cost)
4. `index.html`-də `PRODUCTS` siyahısına əlavə et (emoji, rəng, təsvir)
5. Server yenidən başlat

## Kampaniya və endirim (CRO taktikası)

Populyar mağazaların işlətdiyi taktiklər tətbiq olundu:

| Taktika | Harada |
|---|---|
| **Kademeli endirim** (2 al −10%, 3 al −15%) | Məhsul kartı, səbət, checkout |
| **Endirim faizi rozeti** (−24%, −32%) | Məhsul kartının sağ üstü |
| **Geri sayım** (real bitiş tarixi) | Yuxarı zolaq |
| **Pulsuz çatdırılma həddi** (50₼) | Səbətdə canlı göstərici |
| **Upsell düyməsi** ("+1 əlavə et → 10%") | Səbət sətri |
| **Mobil sticky səbət** | Mobil ekranın altı |
| **Şəkil qalereyası** (zoom) | Karta basanda |
| **Sosial sübut** (reytinq + rəy sayı) | Hər kart |

**Dürüstlük qaydası:** Geri sayım real tarixə işləyir (`CAMPAIGN_ENDS_AT`). Vaxtı keçəndə endirim və banner **avtomatik söndürülür** — saxta taymer yoxdur (bu, etimadı dağıdır).

Endirim **həm frontend, həm serverdə** hesablanır. Server frontend-ə güvənmir.

Kampaniyanı dəyişmək:
```env
CAMPAIGN_ENDS_AT=2026-12-31T23:59:00+04:00
```
```js
// index.html → CAMPAIGN.tiers
[{ qty: 3, off: 15 }, { qty: 2, off: 10 }]
```

## Məhsul şəkilləri

36 foto (`img/`), CJ-dən birbaşa çəkilib:

- `img/<id>-<n>.webp` — 900px, kart/hero/feature üçün
- `img/<id>-<n>-sm.webp` — 400px, kart/kiçik ekran üçün
- Cəmi **2.2 MB** (orijinal 5 MB idi, WebP ilə 55% azaldıldı)

Mağazada foto üzərinə basanda **qalereya** açılır: oxlar, kiçik şəkillər, mobil svayp, klaviatura (← → Esc).

Yeniləmək lazımsa:

```bash
cd server
node scripts/fetch-images.js      # CJ-dən şəkil linklərini çək
node scripts/download-images.js   # faylları img/ qovluğuna yüklə
node scripts/optimize-images.js   # WebP-yə çevir
```

## Video və reklam
6 reklam klibi hazır (`video/ads/`) — gerçek məhsul çəkilişi, 9:16 dikey, Azərbaycan dilində.

| Fayl | Məhsul |
|---|---|
| `fountain-1.mp4` | Axan Su Fontanı (kedi içərkən) |
| `fountain-2.mp4` | Axan Su Fontanı (2-ci açı) |
| `glove-1.mp4` | Tük Əlcəyi |
| `ball-1.mp4` | Aktiv Top |
| `brush-1.mp4` | Tükləmə Fırçası |
| `clipper-1.mp4` | Dırnaq Qayçısı |

Videolar həm də **saytda məhsul qalereyasında** oynayır — dönüşümü artırır.

Tam reklam planı, kopirayt və büdcə → **`REKLAM.md`**

**Addım-addım FB Ads Manager quraşdırma → `REKLAM-KURULUM.md`**

```bash
cd server
node scripts/build-ads.js    # klipləri yenidən yarat
```

### Facebook Pixel

Reklamın işləməsi üçün **mütləqdir**. `server/.env`:

```env
FB_PIXEL_ID=1234567890123456
```

İzlənən hadisələr: `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`.
ID boş olsa script yüklənmir — sayt yavaşlamır.

## Fayl strukturu

```
pence-store/
  index.html          mağaza
  admin.html          panel
  server/
    .env              ← CJ açarı, admin şifrəsi (paylaşma!)
    src/
      server.js       API
      cj.js           CJ klienti
      catalog.js      məhsullar
      store.js        JSON baza
    data/
      catalog.json    canlı katalog
      orders.json     sifarişlər
```

## Təhlükəsizlik

- `.env` faylını heç kimə vermə, git-ə atma
- `/admin` linkini müştərilərə göstərmə
- `ADMIN_TOKEN` uzun olsun
- Server `server/`, `data/`, `.env` sorğularına 404 qaytarır

## Kart odemesi (Stripe)

- .env icinde STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_CURRENCY=usd, STRIPE_AZN_RATE=1.70 olmalidir.
- Kokdaki stripe-key-ayarla.ps1 -Key sk_test_... scripti her iki saytin .env faylina key'i yazir.
- Checkout -> Stripe Checkout (kart/Apple Pay/Google Pay) -> /success sehifesi odenisi sunucuda tesdiq edir.
- Admin panelde odenis statusu ve 'Odenis alindi' / 'Odenilib' gorunur.
- Qiymetler AZN-dir; Stripe AZN qebul etmir, ona gore mebleg STRIPE_CURRENCY ve STRIPE_AZN_RATE ile cevrilir.
- Canlida webhook: https://DOMEN/api/stripe/webhook (checkout.session.completed, checkout.session.async_payment_succeeded).

