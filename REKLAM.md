# Pəncə — Reklam planı

## Hazır materiallar

| Fayl | Məhsul | Ölçü | Video |
|---|---|---|---|
| `video/ads/fountain-1.mp4` | Axan Su Fontanı | 3.2 MB | 9s |
| `video/ads/fountain-2.mp4` | Axan Su Fontanı (2-ci açı) | 3.1 MB | 9s |
| `video/ads/glove-1.mp4` | Tük Əlcəyi | 3.4 MB | 9s |
| `video/ads/ball-1.mp4` | Aktiv Top | 3.4 MB | 9s |
| `video/ads/brush-1.mp4` | Tükləmə Fırçası | 3.3 MB | 9s |
| `video/ads/clipper-1.mp4` | Dırnaq Qayçısı | 1.8 MB | 9s |

Hamam: 1080×1920 (9:16), h264, sesli, 25 fps.
Məzmun: real məhsul çəkilişi (CJ-dən), üstdə hook, altdan panel + qiymət + CTA.

## Reklamın quruluşu (hər klip)

```
0-3s   HOOK      — problem sualı ("Pişiyiniz su içmir?")
3-8s   MƏHSUL    — real istifadə görüntüsü
8-9s   QİYMƏT    — 45₼ (köhnə 59₼)
       CTA       — "Sifariş: https://pence-store-production.up.railway.app"
```

**Niyə belə:** ilk 3 saniyə hər şeydir. İnsan 4-cü saniyədə sürüşdürür. Hook problem sualı olmalı — xüsusiyyət deyil.

## Facebook / Instagram kampaniyası

| Parametr | Dəyər |
|---|---|
| Məqsəd | **Satış** (Conversions) |
| Optimallaşdırma | Purchase (satın alma) |
| Yerləşdirmə | Reels + Stories + Feed (avtomatik) |
| Yaş | 25–45 |
| Cins | Hamısı (qadınlar 65% olacaq) |
| Yer | Bakı + Sumqayıt + Gəncə |
| Maraqlanma | Cats, Dogs, Pets, Pet supplies |
| Gündəlik büdcə | 10 ₼ (3 kampaniya = 30 ₼/gün) |
| Test müddəti | 3 gün |

### Struktur

```
Kampaniya: PET_TEST_2026 (Satış)
├── Ad set 1: FONTAN    → fountain-1, fountain-2
├── Ad set 2: TÜK       → glove-1, brush-1
└── Ad set 3: OYUNCAQ   → ball-1
```

3 ayrı ad set — çünki kütlə fərqlidir. Sonra qazananı böyüdürsən.

## Metin (ad copy)

### Fontan
> **Pişiyiniz gündə kifayət qədər su içmir?**
>
> Bu böyrək problemi üçün ən böyük səbəbdir. Pişiklər duran suyu sevmir — axan su onları cəlb edir.
>
> ✅ Səssiz nasos — gecə narahat etmir
> ✅ Filtrli, təmiz su
> ✅ USB ilə işləyir
>
> 🚚 12-20 iş günü çatdırılma · Trek nömrəsi
> 💰 45 ₼ (əvvəl 59 ₼)
>
> 👉 Sifariş: https://pence-store-production.up.railway.app

### Tük əlcəyi
> **Qara paltarda tük qalıb?**
>
> 5 saniyə. Bir hərəkət. Təmiz.
>
> ✅ Divan, paltar, yorğan — hamısı
> ✅ Yuyulur, təkrar istifadə
>
> 💰 19 ₼ (əvvəl 25 ₼)
> 👉 pence-store-production.up.railway.app

### Aktiv top
> **İşdə olanda itiniz darıxır?**
>
> Özü yuvarlanır, işıq verir — siz yoxkən də əylənir.
>
> 💰 29 ₼ (əvvəl 39 ₼)
> 👉 pence-store-production.up.railway.app

## Nəticəni necə oxumalı

3 gündən sonra bax:

| Göstərici | Yaxşı | Pis |
|---|---|---|
| CTR | > 1.5% | < 1% |
| CPC | < 0.30 ₼ | > 0.50 ₼ |
| 1 satış xərci | < 25 ₼ | > 40 ₼ |
| Video izləmə (3s) | > 25% | < 15% |

**Qərar qaydası:**
- Bir reklam 25 ₼ xərcləyib 0 satış → **söndür**
- Satış gəlirsə → büdcəni **2 dəfə artır** (10₼ → 20₼)
- 3 gündə heç nə yoxdursa → **yaradıcılıq problemdir**, mətn deyil

## Yenidən yaratmaq

```bash
cd server
node scripts/fetch-videos.js      # CJ-dən video siyahısı
node scripts/download-videos.js   # video/raw/ qovluğuna yüklə
node scripts/build-ads.js         # video/ads/ kliplərini kəsin
```

Mətni/qiyməti dəyişmək: `server/scripts/build-ads.js` → `ADS` massivi.

**Qovluqlar:**
- `video/ads/` — reklam klipləri (18 MB, deploy olunur)
- `video/raw/` — CJ xam videoları (36 MB, deploy etmə, git-ə düşmür)

## Vacib qeydlər

- **Altyazı mütləqdir** — video səssiz izlənir. Kliflərdə artıq yazılıb.
- **9:16 dikey** — Reels/Stories üçün. Feed üçün eyni videonun 4:5 versiyası lazım ola bilər.
- **Səs** — orijinal Çin videosunun səsi qalıb. İstəsən musiqini söndürüb öz musiqini əlavə et (Meta-da audio library var).
- **Reklam hesabı** — Facebook Business Manager + reklam üçün kart lazımdır. Şəxsi hesabla reklam vermə, biznes hesabı aç.
