# Facebook reklam — addım-addım

Bu sənəd reklamı sıfırdan qurmağı göstərir.
**⚠️ işarəli addımlarda kart/ödəniş tələb olunur — onları yalnız sahibi edir.**

---

## Hazırlıq: hansı materiallar var

| Fayl | Məhsul | Ölçü |
|---|---|---|
| `video/ads/fountain-1.mp4` | Su fontanı (kedi içir) | 3.2 MB |
| `video/ads/fountain-2.mp4` | Su fontanı (2-ci açı) | 3.1 MB |
| `video/ads/glove-1.mp4` | Tük əlcəyi | 3.4 MB |
| `video/ads/ball-1.mp4` | Aktiv top | 3.4 MB |
| `video/ads/brush-1.mp4` | Tükləmə fırçası | 3.3 MB |
| `video/ads/clipper-1.mp4` | Dırnaq qayçısı | 1.8 MB |
| `img/og.jpg` | Link paylaşım şəkli | 78 KB |

---

## Addım 1 — Business Manager (pulsuz, 15 dəq)

`business.facebook.com` → **Create account**

| Sahə | Nə yazmalı |
|---|---|
| Business name | `Pəncə` |
| Your name | öz adın |
| Business email | `salam@pence-store-production.up.railway.app` |

Sonra **Business Settings → Accounts → Pages → Add** → Facebook səhifəsi yarat (`Pəncə`).

---

## Addım 2 — Pixel yarat (pulsuz, 10 dəq)

**Events Manager** → **Connect data sources** → **Web** → **Facebook Pixel** → **Create**

| Sahə | Dəyər |
|---|---|
| Pixel name | `Pəncə Web` |

Yaranan **Pixel ID**-ni kopyala (15-16 rəqəm).

### Saytda aktiv et

`server/.env` faylında:
```env
FB_PIXEL_ID=1234567890123456
```

Serveri yenidən başlat. Yoxlama:
- Chrome → **Facebook Pixel Helper** uzantısı quraşdır
- Saytı aç → uzantıda yaşıl işarə + `PageView` görünməlidir

### Hansı hadisələr izlənir

| Hadisə | Nə vaxt |
|---|---|
| `PageView` | Hər səhifə açılışı |
| `ViewContent` | Məhsul qalereyası açılanda |
| `AddToCart` | Səbətə atanda |
| `InitiateCheckout` | Sifariş forması açılanda |
| `Purchase` | Sifariş tamamlananda |

> **Vacib:** `Purchase` hadisəsi ödəniş təsdiqində deyil, sifariş göndəriləndə işləyir.
> Çünki ödəniş əl ilə (bank köçürməsi) qəbul olunur. Reklam optimallaşdırması üçün bu kifayətdir.

---

## Addım 3 — Reklam hesabı ⚠️ ÖDƏNİŞ

**Business Settings → Accounts → Ad Accounts → Add → Create new**

| Sahə | Dəyər |
|---|---|
| Ad account name | `Pəncə AZ` |
| Time zone | `(GMT+04:00) Baku` |
| Currency | **USD** (AZN dəstəklənmir) |

Sonra **Billing → Add payment method** → kart əlavə et.

> ⚠️ **Bu addımda sən olmalısan.** Kart məlumatı tələb olunur.
> Minimum yükləmə: $10 (~510 TL). İlk test üçün $30 (~1.540 TL) tövsiyə olunur.

---

## Addım 4 — Kampaniya qur (30 dəq)

**Ads Manager** → **Create**

### 4.1 Kampaniya

| Sahə | Dəyər |
|---|---|
| Objective | **Sales** (Satış) |
| Campaign name | `AZ_PET_Test_01` |
| Advantage campaign budget | **Söndür** (hər ad sete ayrı büdcə) |

### 4.2 Ad set — FONTAN (1-ci)

| Sahə | Dəyər |
|---|---|
| Ad set name | `Fontan` |
| Conversion event | **Purchase** |
| Daily budget | **$2** (~100 TL) |
| Countries | Azerbaijan |
| Cities | Baku, Sumqayit, Ganja |
| Age | 25–45 |
| Gender | All |
| Detailed targeting | `Cats`, `Dogs`, `Pets`, `Pet supplies` |
| Placements | **Advantage+** (avtomatik) |

### 4.3 Ad — video

**Add media** → `fountain-1.mp4` yüklə

| Sahə | Dəyər |
|---|---|
| Primary text | (aşağıdakı mətni kopyala) |
| Headline | `Pişiyiniz daha çox su içsin` |
| Description | `45 ₼ — Azərbaycana çatdırılma` |
| Call to action | **Shop Now** |
| Website URL | `https://SENIN-LINK.up.railway.app` |

### 4.4 İkinci ad eyni sette

`fountain-2.mp4` əlavə et — eyni mətn, fərqli video.
Facebook avtomatik hansının yaxşı olduğunu seçəcək.

### 4.5 Digər iki ad set

Eyni qaydada təkrarla:

| Ad set | Video | Büdcə |
|---|---|---|
| `Tük` | `glove-1.mp4` + `brush-1.mp4` | $2/gün |
| `Oyuncaq` | `ball-1.mp4` | $1.5/gün |

**Ümumi: $5.5/gün (~2.800 TL/ay)**

---

## Hazır reklam mətnləri

### Fontan
```
Pişiyiniz gündə kifayət qədər su içmir?

Bu, böyrək xəstəliklərinin ən böyük səbəbidir. Pişiklər duran suyu sevmir —
axan su onları cəlb edir.

✅ Səssiz nasos — gecə narahat etmir
✅ Filtrli, təmiz su
✅ USB ilə işləyir
✅ Yuyulması asan

🚚 Azərbaycana 12–20 iş günü
📍 Trek nömrəsi ilə izləmə
🔄 14 gün qaytarma

💰 45 ₼ (əvvəl 59 ₼)

👉 Sifariş üçün klikləyin
```

### Tük əlcəyi
```
Qara paltarda tük qalıb?

5 saniyə. Bir hərəkət. Təmiz.

✅ Divan, paltar, yorğan — hamısı
✅ Yuyulur, təkrar istifadə olunur
✅ Hər iki əl üçün

💰 19 ₼ (əvvəl 25 ₼)
🚚 Azərbaycana çatdırılma
👉 Sifariş üçün klikləyin
```

### Tükləmə fırçası
```
Tük hər yerdədir?

Bir fırça hərəkəti — hamısı yığılır. Düyməni bas, təmizlə.

✅ Təmizləmə düyməsi
✅ Yumşaq tüklər
✅ Pişik və it üçün

💰 25 ₼ (əvvəl 32 ₼)
👉 Sifariş üçün klikləyin
```

### Aktiv top
```
İşdə olanda dostunuz darıxır?

Özü yuvarlanır, işıq verir — siz yoxkən də əylənir.

✅ Avtomatik hərəkət
✅ USB şarj
✅ Pişik və it üçün

💰 29 ₼ (əvvəl 39 ₼)
👉 Sifariş üçün klikləyin
```

---

## Addım 5 — Nəticəni oxu (3 gün sonra)

**Ads Manager → Columns → Customize** → bu sütunları əlavə et:

`Amount Spent`, `Purchases`, `Cost per Purchase`, `CTR`, `CPC`, `3-Second Video Plays`

| Göstərici | Yaxşı | Orta | Pis |
|---|---|---|---|
| CTR | > 1.5% | 1–1.5% | < 1% |
| CPC | < $0.10 | $0.10–0.20 | > $0.20 |
| 1 satış xərci | < $3 | $3–6 | > $6 |
| 3s video izləmə | > 25% | 15–25% | < 15% |

### Qərar qaydaları

```
Reklam $6 xərcləyib 0 satış  → SÖNDÜR
Reklam 1+ satış gətirdi      → büdcəni 2x artır ($2 → $4)
3 gündə ümumi 0 satış        → video problemdir, mətni dəyişmə
CTR yüksək, satış yox        → sayt problemi (qiymət/çatdırılma)
```

### Nəyə baxmamalı

- **Reach / Impressions** — vəsvəsə etmə, satışa bax
- İlk 24 saatın nəticəsi — Facebook öyrənmə mərhələsindədir (50 konversiya lazım)
- "Bəyənmə" sayı — satış gətirmir

---

## Pul hesabı

| Nə | Məbləğ |
|---|---|
| Reklam testi (3 gün × $5.5) | ~$17 ≈ 870 TL |
| İlk ay tam | ~$165 ≈ 8.400 TL |

**Tövsüyə:** $30 ilə başla (3-4 gün). Satış gəlsə, qazancdan böyüt.

---

## Səhv olunan 5 şey

1. **Reklamı səhv linkə vermək** — `localhost` yox, deploy linki olmalı
2. **Pixel olmadan başlamaq** — optimallaşdırma işləməz, pul boşa gedər
3. **Bir gündə qərar vermək** — minimum 48 saat gözlə
4. **Hər şeyi bir anda dəyişmək** — bir dəfə bir şey
5. **Büdcəni çox artırmaq** — gündə 2x-dən çox artırma, öyrənmə sıfırlanır

---

## Növbəti addımlar (reklam işləyəndə)

- **Retargeting** — saytı görüb almayanlara ikinci reklam (ən ucuz satış)
- **Lookalike audience** — alıcılara bənzər kütlə
- **A/B test** — eyni videoya 2 fərqli mətn
- **TikTok** — eyni videolar işləyir, daha ucuz CPC
