# Deploy bələdçisi — Pəncə

Bu sənəd siteyi internətə çıxarmaq üçün addımları göstərir.
**Ödəniş tələb edən addımlarda dayan** — onları yalnız sahibi edə bilər.

---

## Hazırlıq (5 dəqiqə, pulsuz)

### 1. GitHub hesabı

Sayt kodu GitHub-a yüklənməlidir — Railway oradan oxuyur.

```
github.com → New repository → ad: pence-store → Create
```

Sonra bu qovluqda (git artıq hazırdır, commit edilib):

```powershell
cd "C:\Users\V-TECH\Documents\Varsayılan Proje\pence-store"

# GitHub-da yaratdığın repo-nun linkini yaz:
git remote add origin https://github.com/SENIN_ADIN/pence-store.git
git branch -M main
git push -u origin main
```

> `ADMIN_TOKEN` və `CJ_API_KEY` `.env`-dədir və `.gitignore`-dadır — GitHub-a **getmir**.
> Yoxlamaq üçün: `git ls-files | findstr env` → yalnız `.env.example` görünməlidir.

---

## Railway deploy (10 dəqiqə)

### 2. Hesab aç

```
railway.app → Login with GitHub
```

### 3. Layihə yarat

1. **New Project**
2. **Deploy from GitHub repo**
3. `pence-store` seç
4. Railway avtomatik build edəcək (`railway.toml` konfiqurasiyası hazırdır)

### 4. Dəyişənləri əlavə et

Layihə → **Variables** → **Raw Editor** → `.env.deploy` faylının içini yapışdır, sonra real dəyərləri yaz:

| Dəyişən | Dəyər |
|---|---|
| `CJ_API_KEY` | `CJ6194726@api@592...` (artıq var) |
| `ADMIN_TOKEN` | uzun şifrə (artıq var) |
| `SITE_URL` | `https://pence.az` (sonra dəyiş) |

Gerisi olduğu kimi qalsın.

### 5. Domen al (Railway linki)

Deploy bitəndən sonra **Settings → Networking → Generate Domain**.
Belə bir link alacaqsan:

```
pence-store-production.up.railway.app
```

Bu link **dərhal işləyir** — ödəniş etmədən. Reklamı buna verə bilərsən.

### 6. Yoxla

- `https://SENIN-LINK.up.railway.app` → mağaza açılır
- `.../admin` → panel açılır
- `.../track` → sifariş izləmə
- `.../health` → `{"ok":true}`

---

## ⚠️ ÖDƏNİŞ ADDIMI — SAHİBİ EDİR

### 7. Railway ödəniş

**Free trial bitəndən sonra** kart tələb olunur.

```
Railway → Settings → Billing → Add payment method
```

- Plan: **Hobby $5/ay** (~256 TL)
- 30 gün pulsuz sınaq var, kartsız başlayır

> Bu addımda **sən** olmalısan. Mən kart məlumatı girə bilmərəm.

---

## Domain (istəyə bağlı, sonra)

### 8. pence.az almaq — ⚠️ ÖDƏNİŞ

| Yer | Qiymət |
|---|---|
| AZNIC | ~25 ₼/il |
| Namecheap | ~$12/il (~614 TL) |

Sonra DNS-də CNAME qeydi:
```
pence.az → pence-store-production.up.railway.app
```

Railway → **Settings → Networking → Custom Domain** → `pence.az` yaz → DNS təlimatını izlə.

---

## Deploy sonrası yoxlama siyahısı

- [ ] Ana səhifə açılır, şəkillər görünür
- [ ] Video galerisi işləyir
- [ ] Səbətə atmaq işləyir
- [ ] Sifariş formu göndərilir
- [ ] `/admin` girişi işləyir
- [ ] `/admin` → "CJ bağlıdır" yaşıl
- [ ] Test sifarişi ver → panelde görünür
- [ ] `/track` sifarişi tapır
- [ ] `/haqqimizda` açılır
- [ ] `robots.txt` və `sitemap.xml` düzgündür

---

## Problemlər

| Problem | Həll |
|---|---|
| Build uğursuz | Railway → Logs tabına bax |
| "CJ açarı yoxdur" | Variables-da `CJ_API_KEY` yoxla |
| Sifariş CJ-ə getmir | Panel → "CJ-ə göndər" bas, xətanı oxu |
| Bakiye $0 | My CJ → Wallet → Deposit |
| Şəkillər görünmür | `img/` qovluğu git-ə düşübmü yoxla |
| 502 xətası | `healthcheckPath` `/health` olmalıdır |

---

## Xərclər (xülasə)

| Nə | Nə vaxt | Məbləğ |
|---|---|---|
| GitHub | dərhal | pulsuz |
| Railway trial | ilk 30 gün | pulsuz |
| Railway Hobby | 30 gündən sonra | $5/ay ≈ 256 TL |
| CJ bakiyesi | ilk sifarişdə | $30 ≈ 1.537 TL |
| Domain pence.az | istəyə bağlı | ~25 ₼/il |
| Reklam | sonra | 450–900 TL test |
