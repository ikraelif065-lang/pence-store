# Pəncə — Reklam Playbook (Aralık 2026)

Bu dosya, Pəncə için Meta reklamlarında **ne yapacağını, neden yapacağını, ne zaman duracağını** anlatır.
Azerice reklam metinleri ve hook'lar dahil. Diğer dosyalar: `REKLAM.md` (kısa plan), `REKLAM-KURULUM.md` (tıklama rehberi).

> Güncel durum: site canlı → **https://pence-store-production.up.railway.app** (pence-store-production.up.railway.app değil! reklamda gerçek link kullanılacak)
> Pixel: **Pəncə Pixel** `1148639651499114` (siteye bağlı, PageView/ViewContent/AddToCart/InitiateCheckout/Purchase)
> FB sayfası: **Pəncə** `facebook.com/61597308284707`
> Reklam hesabı: `1619106968634670` — eksik olan tek şey: **ödeme kartı**.

---

## 0. Önce gerçekler: birim ekonomi

| Ürün | Satış | Maliyet (CJ+kargo) | Kargo ücreti (müşteriden) | Katkı (reklam hariç) | ShipDays (CJ) |
|---|---|---|---|---|---|
| Axan Su Fontanı | 45₼ | 11,8₼ | +5₼ | **38,2₼** | 45-90 ⚠️ |
| Pəncə Top | 29₼ | 7,1₼ | +5₼ | **26,9₼** | 45-90 ⚠️ |
| Dönən Platforma | 35₼ | 13,9₼ | +5₼ | **26,1₼** | 12-50 |
| Tüklətmə Fırçası | 25₼ | 8,9₼ | +5₼ | **21,1₼** | 12-50 |
| Tək Əlcək | 19₼ | 4,7₼ | +5₼ | **19,3₼** | 12-50 |
| Dırnaq Qayçısı | 15₼ | 3,7₼ | +5₼ | **16,3₼** | 12-50 |

- **Ortalama katkı ≈ 25₼/sipariş** (50₼ üstü kargo bedava olunca 5₼ düşer ama sepet büyür, yine ~25₼).
- **Başabaş CPA = ~25₼** (bir siparişin reklam maliyeti 25₼'yi geçerse o siparişten zarar edersin).
- **Hedef CPA: ≤ 15₼** (kâr marjı %40). 15-25₼ arası: çalışır ama ince. > 25₼: zarar.
- **200 TL/gün ≈ 8₼/gün** (1₼ ≈ 25 TL). Aylık ≈ 240₼.
  - 240₼ / 25₼ = **ayda 10 sipariş** reklam parasını çıkarır (3 günde 1 sipariş).
  - 840 tıklama/ay (28 tık/gün, CPC 0,25₼ varsayımı) → %1,5 form dönüşümüyle ~12 sipariş → hafif kâr.
  - **Azərbaycan 2026 tahmini: CPC 0,25₼, CPM 3,8₼, CTR %1,35.** (kaynak: StateGlobe tahmini — kendi verinle güncelle)
- **İndirimli satışta katkı:** 2 al %10 → örn. 2 eldiven: 38₼ − 9,4₼ = 28,6₼ gelir + kargo 0 (50 altı 5₼) − 9,4₼ maliyet = ~24₼. 3 al %15 → örn. 3 eldiven 57₼ − 8,55₼ = 48,45₼ − 14,1₼ = **34₼**. Sepet büyüdükçe CPA'yı taşıma gücü artar.

### Başlamadan önce düzeltilecek 3 gerçek risk

1. **Teslimat süresi tutarsız:** site "12-20 iş günü" diyor, CJ'de fontan ve top **45-90 gün** görünüyor. Müşteri 20 günde mal gelmezse iade + kötü yorum + FB hesap kalitesi düşer.
   → **İlk reklamı 12-50 gün görünen ürünlerle başlat** (əlсək, fırça, qayçı, platforma). Fontan ve topu CJ'den teyit etmeden (stok/varış süresi sormadan) reklamda öne çıkarma. Metinde 20 gün vaat etme; "2-4 həftə" de.
2. **"14 gün qaytarma"** site vaadi. CJ iadesi zor; ilk 2-3 siparişte sorun çıkarsa kendi cebinden karşılamayı planla (maliyet 4-14₼, sorun değil — asıl maliyet güven kaybı).
3. **Render free uyku:** 15 dk trafik yoksa uyur, ilk açılış 50 sn. Reklam tıklayan 50 sn beklemez. → `.github/workflows/keepalive.yml` eklendi (10 dk'da bir `/health` ping'i; Render 750 saat/ay ücretsiz, 744 saat gider). Ayın 1'inde çalıştığını kontrol et.

---

## 1. 2026 Meta algoritması — kısa, doğru bilgi

- **Andromeda / GenRecs:** Meta artık her adı içeriğine göre okuyup doğru kişiye eşleştiriyor. Hedefleme gücü azaldı, **kreatif çeşitliliği** gücü arttı. Birbirinin kopyası 10 reklam = 1 reklam. **Farklı fikir, farklı insan, farklı format = ayrı kreatif.**
- **Geniş hedefleme çalışır** çünkü reklamın kendisi kime hitap ettiğini söyler ("Pişiyiniz su içmir?" → kedi sahibi).
- **Öğrenme aşaması:** haftada ~50 dönüşüm ister; 8₼/gün bütçede bu mümkün değil → ilk hafta "öğrenme" değil "hızlı sinyal testi" yapıyoruz: CTR, 3 sn izlenme, sepete ekleme, form açma, sipariş.
- **Advantage+ (Satış kampanyası) = varsayılan.** Bütçe ve yerleşim otomatik. Yeni hesapta tek kampanya, tek reklam seti daha temiz sinyal verir.
- **Reklam metni:** birincil metin 1-3 satır (~125 karakter ideal), başlık ~40 karakter, açıklama ~25 karakter. Uzun roman değil.
- **Video:** ilk **1-2 saniye** her şeydir. İlk karede hayvan veya problem görünmeli. Altyazı şart (sessiz izlenir).
- **Kreatif yorgunluğu:** aynı kitleye aynı video ~2-3 haftada biter. Frekans 2,5+ olunca yeni hook.
- **API/ölçüm:** Pixel "Purchase" şu an **sipariş formu gönderilince** tetikleniyor (ödeme sonra WhatsApp/telefonla). Bu bizim için "sipariş" demek — optimizasyonu Purchase'a yap, gerçek kârı sipariş defterinden takip et.

Kaynak: Meta Business "Best practices for Meta ads delivery", Meta "creative diversification", Meta Engineering Andromeda (Eki 2026), Triple Whale/WordStream 2026 benchmark'ları, StateGlobe Azərbaycan 2026 tahminleri, Azərbaycan COD/e-ticarət araştırmaları (2026).

---

## 2. İlk 7 günün planı (8₼/gün ≈ 200 TL)

### Gün 0 (bu akşam / yarın sabah): 20 dakikalık kurulum
1. Ads Manager → **Faturalandırma** → kart ekle (pence-store-production.up.railway.app üzerinden kart; USD/TRY fark etmez, hesap para birimi TL ise TL çeker).
2. Facebook sayfasına **en az 3 gönderi** koy (bugün yok). Reklam incelemesi ve güven için sayfa boş görünmesin:
   - Ürün tanıtım postu (fontan veya əlсək),
   - "Çatdırılma və zəmanət" açıklama postu,
   - 1 video (video/ads/glove-1.mp4).
3. **Events Manager → Test Events:** siteyi aç, PageView/ViewContent/AddToCart göründüğünü doğrula (Pixel Helper yoksa olur). Görünmüyorsa reklamı başlatma.

### Gün 1 (akşam 19:00-21:00 AZ saati — kitle aktif): kampanyayı kur

**Reklam Yöneticisi → Oluştur:**
- Amaç: **Satışlar** ("Satışları artır" / internet sitesi)
- Kampanya adı: `PENCE_SALES_01` · Advantage+ satış kampanyası: **açık** (mümkünse), bütçe kampanya seviyesinde 8₼/gün.
  (Advantage+ kapalı gelirse: Ad set bütçesi 8₼/gün, 1 ad set.)
- Dönüşüm yeri: **İnternet sitesi** · Pixel: **Pəncə Pixel** · Performans hedefi: **Satın alma (Purchase)**
- Hedef kitle:
  - Konum: **Azərbaycan** (Bakı + Sumqayıt + Gəncə ağırlığı kendiliğinden gelir; ilk 3 gün sadece Azərbaycan)
  - Yaş: **22-45** · Cinsiyet: tümü
  - İlgi alanları (öneri olarak): Cats, Dogs, Pets, Pet supplies, Pet food, Veterinary
  - Diller: tümü (AZ'de Rusça da yaygın; sadece Azerice ile sınırlama)
  - Advantage+ hedef kitle: **açık** (Meta genişletir)
- Yerleşimler: **Avantaj+ yerleşimler (otomatik)** — Facebook Reels/Feed, Instagram Reels/Feed/Stories, Messenger.
- Reklamlar (aynı ad set içine 3 kreatif; biri asla tek başına kalmasın, hepsine aynı bütçe içinden Meta karar verir):
  1. `glove-1.mp4` — metin A (Tək Əlcək)
  2. `brush-1.mp4` — metin B (Fırça)
  3. `ball-1.mp4` — metin C (Top) — *top 45-90 gün riski varsa çıkar, yerine `clipper-1.mp4`*
- Reklam adı: `PENCE_GLOVE_VID_A_2026-12`
- CTA: **Alışverişe Git (Shop Now)**
- Bağlantı: `https://pence-store-production.up.railway.app/?utm_source=facebook&utm_medium=paid&utm_campaign=pence_sales_01&utm_content=glove_a` (her reklamın `content`'i farklı)
- Başlık (headline): `Tək Əlcək — 19₼` / açıklama: `Çatdırılma 2-4 həftə · 50₼-dən pulsuz`
- Reklam ayarları → **Düzenlemeler** (Advantage+ creative enhancements): otomatik metin/görsel eklentilerini gözden geçir; fiyatı bozabilecek "ürün etiketi" türevlerini kapat.
- Program: 7/24 açık başla. (İstersen 10 gün sonra sadece 12:00-24:00 yap — ilk hafta veri toplamak için kısıtlama.)

### Gün 2-3: DOKUNMA, sadece izle (günde 1 kez, aynı saatte)
Bakılacaklar (Ads Manager sütunları):
| Metrik | Nerede | İyi | Sinyal |
|---|---|---|---|
| Harcama | Ads Manager | 8₼/gün | — |
| Gösterim / CPM | sütun ekle | CPM < 6₼ | > 10₼ = pahalı, kreatif zayıf |
| CTR (bağlantı) | sütun | **> %1,5** | < %1 = hook/ilk kare sorunu |
| CPC (bağlantı) | sütun | **< 0,30₼** | > 0,50₼ = pahalı |
| Video 3 sn izlenme | Ads Manager | > %25 | < %15 = ilk 2 saniye öldü |
| Sepete ekleme | Pixel | olmalı | 0 ise sayfa/fiyat sorunu |
| Form açma (InitiateCheckout) | Pixel | olmalı | varsa ama sipariş yok = form sürtünmesi |
| Purchase | Pixel + sipariş defteri | hedef CPA ≤ 15-25₼ | — |

**48-72 saat kural:** bütçeyi, hedeflemeyi, reklamı değiştirme. 24 saatte 1 kez bakar, not alırsın (aşağıdaki tabloya).

### Gün 4: ilk karar
- **Reklam başına harcama < 25₼ (≈600 TL) ve 0 sepete ekleme** → o reklamı kapat (ya da hook'u değiştir).
- **Sepete ekleme var, Purchase yok** → sorun kreatif değil: (a) teslimat süresi / güven metnine bak, (b) formu test et, (c) iptal edenlere WhatsApp'tan yaz ("Sifarişinizi tamamlamaqda kömək edə bilərəm?"). Ürün sayfasına/FAQ'a "2-4 həftə" ve "14 gün qaytarma" net yaz.
- **Purchase geldi ve CPA ≤ 25₼** → bütçeyi **%20-30 artır** (8₼ → 10₼), 2 gün bekle.
- **CTR < %1, 3 sn izlenme < %15** → aynı ürün için **yeni hook** gerek. Aşağıdaki hook listesinden.

### Gün 7: haftalık karar
- **Kazanan reklam:** bütçeyi her 2-3 günde %20-30 artır (8→10→13→17₼). Bir günde 2 katına çıkarma (öğrenme sıfırlanır).
- **Kaybeden ürün:** 3× başabaş (≈75₼ ≈ 1900 TL) harcadın, sipariş yok → o ürünü durdur, başka ürüne geç.
- **Toplam 7 günlük test bütçesi: 56₼ ≈ 1400 TL.** Bu, "deneme" için makul kayıp sınırıdır. Bunu kaybetmeyi göze alamıyorsan reklama başlama.
- Hafta sonu (Cumartesi-Pazar) bütçeyi aynı tut; sabah 10'dan sonra bakma.

---

## 3. Karar kuralları (ezberle)

1. **Bütçeyi 72 saat içinde değiştirme.** Her anlamlı değişiklik öğrenmeyi bozar.
2. **Bir reklam 1× başabaş (25₼) harcadı ve hiç sepete ekleme/leads yoksa → kapat.**
3. **Bir ürün 3× başabaş (75₼) harcadı ve 0 sipariş → ürünü bırak.**
4. **Kârlıysa (CPA ≤ 15-20₼) her 2-3 günde %20-30 büyüt.** Asla 2× birden.
5. **CTR < %1 = kreatif; CTR iyi & form yok = sayfa/fiyat/teklif.** Hedeflemeyi suçlama (2026'da hedefleme değil kreatif belirler).
6. **Fiyat indirimiyle değil, teklif gücüyle oyna:** "2 al %10", "50₼ üstü pulsuz çatdırılma", kombin (fontan + fırça) — indirim zaten var, ekstra indirim marjı eritir.
7. **Aynı kitleye aynı reklamı 2 haftadan fazla gösterme** (frekans > 2,5 → yeni hook).
8. **Reklamı kapatmak için günlük bakma; en az 48 saat ver.** Ama 3 gün sonra hâlâ 0 sinyal varsa acı çekme, kapat.

---

## 4. Kreatif: mevcut 6 video ve yeni hook'lar

Mevcut `video/ads/` klipleri 9:16, 9 sn, üstte Azerice hook, altta fiyat + CTA. Ama hepsi aynı şablon → Andromeda bunları benzer kreatif sayabilir. İyi haber: metin farklı, ürün farklı. Yine de ilerleyen günlerde en az **2 yeni format** üret:

| Ürün | Mevcut hook (video) | İkinci hook fikri (yeni metin) | Üçüncü açı |
|---|---|---|---|
| Tək Əlcək | Qara paltarda tük qalıb? | "5 saniyə. Bir hərəkət. Təmiz." | "Kürkü olanların ilk alacağı şey" |
| Fırça | Tükləri təmizləyən fırça | "Hər gün xalça təmizləməyə son" | Kedi sahibi: "Pişiyiniz tüy tökməyi sevir?" |
| Fontan | Pişiyiniz gündə kifayət qədər su içmir? | "Pişiklər duran suyu sevmir" | "Sakit nasos — gecə də işləyir" |
| Top | İşdə olanda itiniz darıxır? | "İşıq verir, yuvarlanır, özü oynayır" | "Enerjili itlər üçün 15 dəqiqəlik məşğuliyyət" |
| Qayçı | Dırnaq qayçısı | "Onun dırnağını kəsmək artıq asan" | — |
| Platforma | Dönən oyuncaq | "Gün boyu oyanmasın, özü oynasın" | — |

**Pet reklamlarında kanıtlanmış 4 format (2026):**
1. **Pet reaksiyası:** ilk karede hayvan, ürün sonra. (Sizin CJ videoları buna yakın.)
2. **Sahibi ağzından (UGC):** "Mənim pişiyim..." problem → ürün → sonuç. Telefonla 15 sn çekim yeter; ses tonu samimi olsun. **Bu, en yüksek dönüşen formattır** — kendi kedinizin/arkadaşınızın kedisiyle 1 video çekmeye değer.
3. **Önce/sonra veya tek çekim demo:** fırçanın tek harekette tüyü toplaması (kesintisiz).
4. **Statik/kart:** ürün fotoğrafı + büyük fiyat + "2 al %10". Video yorulunca ucuz yenileme.

**Yeni video çekim şablonu (15-20 sn, telefon dik):**
```
0-2 sn  : problem/ilgi çekici kare  — "Bunu görmədən tükqaytaran almayın"
2-10 sn : ürün kullanımı, tek çekim — sonuç görünür (tüy toplanır, pişi içir)
10-15 sn: "2 ədəd alana 10% endirim, 50₼-dən pulsuz çatdırılma"
15-18 sn: "pence-store-production.up.railway.app" veya ekranda link sticker + WhatsApp
```
Ses: konuşma Azericede net; üstüne trend/neşeli müzik düşük volum. Altyazı gömülü.

---

## 5. Hazır reklam metinleri (kopyala-yapıştır)

> Not: `pence-store-production.up.railway.app` yerine şimdilik linki Ads Manager'a giriyorsun; metinde site adı yazacaksan **pence-store-production.up.railway.app** domaini henüz alınmadıysa **yazma** — "linki aşağıda" de.

### A) Tək Əlcək — əsas (problem+çözüm)
- Primary: `Qara paltarda tük qalıb? 🐾 5 saniyədə bir hərəkətlə təmizlə. 19₼ — 25₼ əvəzinə.`
- Headline: `Tək Əlcək — 19₼` · Description: `Çatdırılma 2-4 həftə`

### B) Fırça — fayda
- Primary: `Hər gün xalça, divan, paltar tüklə dolur? Bu fırça ilə təmizlik 5 saniyə çəkir. 🐱`
- Headline: `Tüklətmə Fırçası — 25₼` · Description: `50₼-dən pulsuz çatdırılma`

### C) Top — duygu
- Primary: `İşdə olanda itiniz darıxır? 🐶 Bu top işıq verir, yuvarlanır, özü oynayır.`
- Headline: `Pəncə Top — 29₼` · Description: `Enerjili dostlar üçün`

### D) Fontan — merak (sadece teslimat teyidindən sonra)
- Primary: `Pişiyiniz gündə kifayət qədər su içmir? 🐱 Səbəb sadədir — duran su. Axan su onları cəlb edir.`
- Headline: `Axan Su Fontanı — 45₼` · Description: `Səssiz nasos · USB ilə işləyir`

### E) Genel sepet / marka (retargeting)
- Primary: `Səbətdə qoyduğunuz məhsul sizi gözləyir. Sualınız var? WhatsApp: 0542 235 90 33.`
- Headline: `2 al — 10% endirim` · Description: `14 gün qaytarma · Trek nömrəsi`

### Yasak/riskli ifadeler (kullanma)
- "Vet həkimin dediyi", "xəstəliyi sağaldır", "ən yaxşı", "100% zəmanət", "dünyada ilk". Pet sağlamlığı iddiası = reklam reddi.
- "Sabah qapında", "1-2 günə çatdırılma" — gerçek 2-4 həftə. İade ve şikayet gelir.

---

## 6. Ölçüm düzeni (para nereye gitti, kar ne)

### Haftalık takip tablosu (Excel/Sheets — 5 dakika/sabah)
| Gün | Kampanya | Harcama (₼) | Gösterim | CTR | CPC | Sepete ekle | Form | Sipariş | CPA | Ciro (₼) | Not |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | PENCE_SALES_01 | | | | | | | | | | |

### Sipariş defteri (admin panel + `/track`)
Her sipariş için: ürün, adet, satış, CJ maliyeti (₼), kargo, **reklam payı** (o günün harcaması / o günün siparişi), net kâr.
Amaç: **blended (toplam) kâr** = tüm ciro − tüm CJ maliyetleri − tüm reklam harcaması. Ads Manager'daki "ROAS"a güvenme; meta %10-30 şişirir.

### Pixel doğrulama (ilk gün)
Events Manager → Veri setleri → **Pəncə Pixel** → Olaylar. Test: siteye gir, ürün ekle, formu aç (gönderme). PageView/ViewContent/AddToCart/InitiateCheckout görünmeli. Sipariş verirken kendi telefonunla bir test siparişi yapma (gerçek sipariş sayılır, sonra iptal et).

### UTM şablonu
`?utm_source=facebook&utm_medium=paid&utm_campaign=pence_sales_01&utm_content=<kreatif>`
GA4 yok; gerekirse sonra eklenir. Şimdilik Pixel yeter.

---

## 7. Retargeting (trafik birikince, ~30+ ziyaretçi sonrası)

Ayrı bir kampanya: `PENCE_RETARGET` · bütçe **2₼/gün** (toplamın %10-15'i) · net hedefleme (Advantage+ hedef kitle KAPALI).
- Kitle (Custom Audience → Website):
  - `AddToCart` son 7 gün, `Purchase` hariç
  - `ViewContent` son 30 gün, `Purchase` hariç
- Mesaj: "Sifarişinizi tamamlamaqda kömək edim?" → **WhatsApp'a tıkla** veya site. İndirim teklif etme; güven/soru cevabı ver (çatdırılma, qaytarma, ölçü).
- Frekans 2-3/hafta; 2 haftada bir yeni görsel.
- 500 kişi altındayken retargeting açma (Meta önerisi: birkaç yüz kişi). Trafiğin çoğu zaten reklamdan geliyorsa ilk ay gerekmez.

---

## 8. İkinci kanal: organik (ücretsiz, paralel yürür)

- **Instagram:** Pəncə adıyla işletme hesabı aç, FB sayfasına bağla. Biyografi: `🐾 Ev heyvanları üçün seçilmiş məhsullar · Çatdırılma 2-4 həftə · WhatsApp 0542 235 90 33`. Link: site.
- **TikTok:** Shop Azerbaycan'da yok; normal hesap aç, aynı 9 sn videoları koy (üzerindeki yazılar uygun), bio'ya link. Haftada 3 video.
- **İçerik fikri 10'lu:** kedi su içme anı, fırça tüy toplama, it topla oynama, "pişi sahibi olanlar bunu bilir" meme, müşteri yorumu ekran görüntüsü (gelince), kargo kutusu açılışı, soru-cevap, önce-sonra, "3 səhv" bilgi postu, kampanya hatırlatma.
- **FB grupları:** Azərbaycan pet grupları (varsa) — spam değil, değer veren yorum. Reklamdan daha ucuz ilk müşteri.
- **WhatsApp Business:** profil adı Pəncə, açıklama, katalog; gelen soruya 15 dk içinde cevap (dönüşümün yarısı burada kapanır).

---

## 9. Sık yapılan hatalar (bunları yapma)

1. Günde 5 kez bütçe/metin değiştirmek → öğrenme sıfırlanır, para çöpe.
2. 8₼/gün'ü 3 ad set'e bölmek (2,6₼/ad set) → hiçbiri sinyal toplamaz. **1 ad set, 3 reklam.**
3. Aynı videonun 5 farklı başlığını ayrı reklam yapmak → 1 kreatif sayılır, boşa emek.
4. "Trafik" veya "Mesaj" amacı seçmek → tıklayan ama almayan kalabalık. **Satış → Purchase.**
5. Reklam metninde 20 gün teslimat vaadi → iade dalgası.
6. Sahte yorum/gerçek olmayan "500 müşteri" → AZ müşterisi fark eder, güven biter. (2026 araştırması: sahte sayaç dönüşümü düşürüyor.)
7. Kartı eklemeden kampanya yayınlamaya çalışmak (yayınlanmaz, taslak kalır).
8. Site linkine **pence-store-production.up.railway.app** yaz (domain alinmadi).
9. Reklamı başlatıp 1 saat sonra "satış yok" diye kapatmak.
10. WhatsApp'a geç gelen mesajlara cevap vermemek. Sipariş gelince **ilk 5 dakika** içinde aramak satışı 2 katına çıkarır.

---

## 10. Bu gece hazırlananlar / yapılacaklar

Yapıldı:
- Render canlı, Pixel bağlı, sayfa açıldı, logo/kapak yüklendi.
- `.github/workflows/keepalive.yml` — Render'ı uykudan tutan ping (GitHub Actions, ücretsiz).
- Bu playbook.

Yarın sabah sende:
1. Ads Manager → **Faturalandırma → kart ekle** (senin işin).
2. Sayfaya 3 gönderi koy (metinler §2'de).
3. Test Events'te Pixel'i doğrula.
4. `PENCE_SALES_01` kampanyasını §2'deki ayarlarla yayınla (19:00-21:00 arası).
5. 48 saat dokunma; günde 1 kez tabloyu doldur.

Sonra bende: sonuçlara göre karar (kapat / büyüt / yeni hook), gerekirse yeni video kurgusu ve retargeting kurulumu.

---

## 11. Bazar araşdırması (Bakı, dekabr 2026) — qiymət qərarı

| Məhsul | Bizim qiymət | Bakı mağazaları | Qərar |
|---|---|---|---|
| Axan Su Fontanı | 45₼ (əvvəl 59₼) | PetKit 74.9-174.9₼, Baku Electronics 79.99-199.99₼, Nunbell 46₼ (2-si-1-də) | **Rəqabətli ✅ — qiymət yazılır** |
| Tük Təmizləyici Əlcək | 19₼ | Nunbell 9₼, Beeztees 13-15₼ | Baha ❌ — qiymət yazılmır, təklif yazılır |
| Tüklətmə Fırçası | 25₼ | Beeztees 15-16₼, PetKit 24.9₼ | Baha ❌ |
| Dırnaq Qayçısı | 15₼ | Beeztees 8₼, PetKit LED 19.9₼ | Orta ❌ |
| Pəncə Top | 29₼ | interaktiv oyuncaqlar 8-29₼ | Yüksək ❌ |
| Dönən Platforma | 35₼ | birbaşa müqayisə tapılmadı | Təsdiqlənməyib ❌ |

Qayda: yalnız **rəqabətli** məhsulda qiymət yaz; qalanlarında "2 al -10%, 3 al -15%, 50₼-dən pulsuz çatdırılma" təklifi yaz. Qiymətləri baha göstərmək reklamı öldürür.

Reklam videolarında qiymət formatı: köhnə qiymət **qırmızı + üstündən qırmızı xətt**, yeni qiymət **yaşıl, böyük**, video sonunda 2.3 saniyəlik endirim kartı (-%22). server/scripts/build-ads.js ilə yenidən qurulur.