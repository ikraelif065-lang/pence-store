# Pəncə — Release Notes

## Vəziyyət: deploy-a hazır ✅

---

## Nə hazırdır

### Mağaza
- 6 məhsul, peşəkar dizayn, Azərbaycan dilində
- Real məhsul fotoşəkilləri (36 ədəd, WebP optimallaşdırılmış)
- Video qalereyası (5 məhsulda)
- Səbət + localStorage yaddaşı
- Kademeli endirim: 2 al −10%, 3 al −25% (kombinə)
- Geri sayım (real bitiş tarixi) — 31 dekabr
- Mobil sticky səbət
- Ödeme sonrası "Sifarişi izlə" keçidi

### Backend
- Express sunucu, Node 20+
- CJ Dropshipping API entegrasyonu (token refresh ilə)
- Sipariş CJ-ə otomatik/manual gönderim
- Kargo maliyeti otomatik hesablanır
- Fiyat ve indirim **sunucuda** hesaplanır (güvenlik)
- JSON tabanlı veri saklama (atomik yazma)

### Admin panel
- Sipariş listesi, arama, status/ödeme filtresi
- "Ödeme alındı" kaydı
- Trek numarası girme
- CSV dışa aktarma (Excel uyumlu)
- CJ bağlantı durumu ve bakiye
- Məhsul-CJ variant eşleştirme arayüzü
- 30 saniyede otomatik yenileme

### Ek sayfalar
- `/track` — müşteri sipariş takibi (3 adımlı durum + trek no)
- `/haqqimizda` — şirket, çatdırılma, qaytarma, məxfilik, əlaqə
- `/health` — Railway healthcheck
- `/robots.txt`, `/sitemap.xml` — SEO
- OG image (1200×630) — sosyal medya paylaşımı

### Reklam
- 6 klip, 9:16 (1080×1920), 9 saniye
- Gerçek ürün çekimleri (CJ)
- Azerbaycan dilinde hook + fayda + fiyat + CTA
- Tam reklam planı: `REKLAM.md`
- **FB Ads Manager kurulum rehberi: `REKLAM-KURULUM.md`**

### Facebook Pixel
- 5 hadisə izlənir: PageView, ViewContent, AddToCart, InitiateCheckout, Purchase
- Pixel ID boş olsa script yüklenmir (sayt yavaşlamır)
- `FB_PIXEL_ID` env ilə aktivləşir

---

## Təhlükəsizlik (test edildi)

| Test | Nəticə |
|---|---|
| Admin auth olmadan | 401 ✅ |
| Yanlış token | 401 ✅ |
| Path traversal (`../`) | 404 ✅ |
| Fiyat manipulyasiyası | bloklandı ✅ |
| Naməlum məhsul | 400 ✅ |
| Həddindən artıq miqdar | 400 ✅ |
| `.env` erişimi | 404 ✅ |
| `server/`, `data/` erişimi | 404 ✅ |
| `video/raw` erişimi | 404 ✅ |
| Rate limiting | aktiv ✅ |

Ek: HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy.

---

## Sənin etməli olduqların (ödəniş addımları)

### 1. GitHub (pulsuz, 5 dəq)
```
github.com → New repository → pence-store → Create
cd pence-store
git remote add origin https://github.com/SENIN_ADIN/pence-store.git
git branch -M main
git push -u origin main
```

### 2. Railway (30 gün pulsuz)
```
railway.app → Login with GitHub → New Project → Deploy from GitHub repo
```
Variables bölümünə `.env.deploy` içeriğini yapıştır, `CJ_API_KEY` ve `ADMIN_TOKEN` gerçek değerlerini yaz.

### 3. ⚠️ KART EKLE (yalnız sən)
```
Railway → Settings → Billing → Add payment method
```
Hobby plan: $5/ay (~256 TL). 30 gün trial kart olmadan çalışır.

### 4. Facebook Business Manager (pulsuz)
```
business.facebook.com → Create account → Pəncə
```
Sonra **Events Manager → Pixel yarat** → ID'yi `server/.env` → `FB_PIXEL_ID`'ye yaz.

Detaylı: **`REKLAM-KURULUM.md`**

### 5. ⚠️ REKLAM HESABI KARTI (yalnız sən)
```
Business Settings → Ad Accounts → Create → Billing → Add card
```
Para birimi **USD** seç (AZN desteklenmiyor). Minimum $10.

### 6. CJ bakiyesi (ilk siparişte)
```
cjdropshipping.com → My CJ → Wallet → Deposit
```
$30 önerilir (~1.537 TL).

### 7. ⚠️ Domain (opsiyonel, sonra)
`pence.az` — AZNIC veya Namecheap. Bu adımda ödeme gerekir.

---

## Deploy sonrası kontrol listesi

- [ ] Ana sayfa açılıyor, fotoğraflar görünüyor
- [ ] Video galerisi oynuyor
- [ ] Səbətə atma işləyir, endirim hesablanır
- [ ] Sifariş formu göndərilir
- [ ] Başarı ekranı + "Sifarişi izlə" çalışıyor
- [ ] `/track` siparişi buluyor
- [ ] `/admin` giriş yapılıyor
- [ ] Admin'de "CJ bağlıdır" yeşil
- [ ] `AUTO_FULFILL=false` (elle gönderim modu)
- [ ] Test siparişi → admin'de görünüyor
- [ ] CSV indiriliyor

---

## Bilinen sınırlamalar

1. **Ödeme entegrasyonu yok** — havale/kapıda. Epoint/Payriff sonra eklenebilir.
2. **JSON veritabanı** — 1000+ siparişte SQLite'a geçilmeli.
3. **Sisal ürününde video yok** — CJ'de bu ürün için video bulunamadı.
4. **Kargo 12–20 gün** — Çin'den, hızlandırmak için AZ deposu gerekli (maliyetli).

---

## Fayl xülasəsi

```
pence-store/
├── index.html          mağaza
├── admin.html          idari panel
├── track.html          sifariş takibi
├── about.html          haqqımızda
├── img/                37 şəkil (WebP + og.jpg)
├── video/ads/          6 reklam klipi (18 MB)
├── video/raw/          xam CJ videoları (36 MB, git-də yox)
├── server/
│   ├── src/            server.js, cj.js, store.js, catalog.js
│   ├── scripts/        şəkil/video/reklam skriptləri
│   └── data/           catalog.json, orders.json
├── README.md           quraşdırma və iş prinsipi
├── DEPLOY.md           deploy bələdçisi
├── REKLAM.md           reklam planı
└── railway.toml        deploy konfiqurasiyası
```
