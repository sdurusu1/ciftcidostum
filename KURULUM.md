# Çiftçi Dostum — Baştan sona kurulum rehberi (GitHub Pages + Supabase)

Bu rehberi bilgisayardan, sırayla uygulayın. Toplam süre yaklaşık 1 saat. Kod yazmanız ya da program kurmanız gerekmiyor; her şey tarayıcıdan yapılıyor.

Kurulum bitince:
- Uygulama `https://KULLANICIADINIZ.github.io/ciftcidostum/` adresinde açılır.
- Yönetici paneli `https://KULLANICIADINIZ.github.io/ciftcidostum/admin/` adresindedir.
- iPhone'da ana ekrandan açılır.

## Kullanılan hizmetler

| Hizmet | Ne için | Maliyet |
|---|---|---|
| **GitHub** | Uygulamanın web sitesi (GitHub Pages) | Ücretsiz; depo herkese açık olur |
| **Supabase** | Giriş, veritabanı, fotoğraflar, sunucu işlevleri | Ücretsiz katman aile için yeter |
| **Anthropic Console** | Yapay zekâ (Claude API) | Kullandıkça ödenir |

> **Depo herkese açık olur, sorun değil mi?** Gizli olması gereken her şey Supabase'de saklanır:
> - yapay zekâ anahtarı,
> - kullanıcı verileri,
> - IBAN dışındaki ayarlar.
>
> `config.js` içindeki "anon / publishable" anahtar zaten herkese açık kullanılmak için tasarlanmıştır; veriyi güvenlik kuralları korur.

---

## ADIM 1 — Supabase projesi (10 dk)

1. **supabase.com** → **Start your project** → GitHub hesabınızla veya e-postayla giriş yapın.
2. **New project** düğmesine basıp şunları girin:
   - **Name:** `uygulama-merkezi`
   - **Database Password:** güçlü bir şifre (bir yere not edin)
   - **Region:** `Central EU (Frankfurt)`
3. **Create new project** düğmesine basın ve 1-2 dakika bekleyin.
4. Soldaki menüden **SQL Editor** → **New query** ile yeni bir sorgu açın.
5. Paketteki `supabase/schema.sql` dosyasını Not Defteri ile açın, **tamamını** kopyalayıp yapıştırın ve **Run** düğmesine basın. Altta "Success. No rows returned" görmelisiniz.
6. Sorgu kutusunu temizleyin ve kendi e-postalarınızla şunu yapıştırıp **Run**'a basın:
   ```sql
   update settings set value='["sdurusu@gmail.com"]' where key='admin_emails';
   update settings set value='["es@ornek.com","cocuk@ornek.com"]' where key='family_emails';
   update profiles set role='admin' where email='sdurusu@gmail.com';
   ```
   - İlk satır sizi yönetici yapar.
   - İkinci satırdaki kişiler kayıt olunca otomatik olarak ücretsiz ve süresiz aile üyesi olur.
   - Üçüncü satır, daha önce kayıt olduysanız sizi hemen yönetici yapar.
7. **Project Settings** (sol alttaki dişli) → **API** (veya **Data API** / **API Keys**) bölümünü açın. İki bilgiyi Not Defteri'ne kopyalayın:
   - **Project URL**: `https://abcdxyz.supabase.co` biçiminde olmalı. Sonunda `/rest/v1` varsa silin.
   - **anon public** veya **publishable** anahtar: uzun bir metin.

   ⚠️ **service_role / secret** anahtarını hiçbir yere yazmayın.

## ADIM 2 — Anthropic yapay zekâ anahtarı (5 dk)

1. **console.anthropic.com** → hesap açın.
2. **Billing** bölümünden kredi yükleyin (ör. 5-10 $).
3. **Limits** bölümünden aylık harcama sınırı koyun.
4. **API Keys** → **Create Key** → adını `ciftci-dostum` koyun → çıkan `sk-ant-…` anahtarını kopyalayın. Bu anahtar yalnızca bir kez gösterilir.

## ADIM 3 — Sunucu işlevleri (15 dk)

Supabase'de soldaki menüden **Edge Functions** bölümüne gidin.

### 3a. Gizli değişkenler

**Secrets** sekmesinde **Add new secret** ile şunları ekleyin:

| Name | Value |
|---|---|
| `ANTHROPIC_API_KEY` | Adım 2'deki `sk-ant-…` anahtarı |
| `CRON_SECRET` | Kendiniz uydurun; ör. `bahce-2026-Kx9mQ2vLp7RtZ4wN8sYb` (en az 30 karakter, not edin) |
| `VAPID_SUBJECT` | `mailto:sdurusu@gmail.com` |

`VAPID_PUBLIC_KEY` ve `VAPID_PRIVATE_KEY` değerlerini Adım 7'de ekleyeceksiniz.

### 3b. Üç işlevi yükleyin

Her biri için aynı işlemi yapın:
1. **Deploy a new function** → **Via Editor** seçin.
2. İşlev adını tam olarak tablodaki gibi yazın.
3. Editördeki örnek kodu tamamen silin ve paketteki ilgili `index.ts` dosyasının tamamını yapıştırın.
4. **Deploy function** düğmesine basın.

| İşlev adı | Paketteki dosya |
|---|---|
| `ai` | `supabase/functions/ai/index.ts` |
| `notify` | `supabase/functions/notify/index.ts` |
| `bulletin` | `supabase/functions/bulletin/index.ts` |

5. `bulletin` işlevine tıklayın → **Details** (veya **Settings**) → **Enforce JWT verification** seçeneğini **kapatın** → kaydedin. Diğer ikisinde bu seçenek açık kalsın.

## ADIM 4 — Hava bülteni zamanlayıcısı (5 dk)

1. **Database** → **Extensions** bölümünde arama kutusuna `pg_cron` yazın, açın. Aynısını `pg_net` için yapın.
2. Paketteki `supabase/cron.sql` dosyasını Not Defteri'nde açın ve iki yeri değiştirin:
   - `https://PROJE-KIMLIGINIZ.supabase.co` → Adım 1.7'deki Project URL
   - `BURAYA-CRON_SECRET-DEGERINIZ` → Adım 3a'daki `CRON_SECRET`
3. **SQL Editor** → **New query** → değiştirilmiş metnin tamamını yapıştırın → **Run**.

## ADIM 5 — config.js dosyasını doldurun (2 dk)

1. Paketi (zip) bilgisayarınızda bir klasöre çıkarın.
2. `public/config.js` dosyasına sağ tıklayın → **Birlikte aç → Not Defteri**.
3. İki satırı Adım 1.7'deki bilgilerle değiştirin:
   ```js
   SUPABASE_URL: "https://abcdxyz.supabase.co",
   SUPABASE_ANON_KEY: "eyJhbGciOi....",
   ```
4. Kaydedin. Tırnak işaretlerini silmeyin.

## ADIM 6 — GitHub'a yükleyin ve yayınlayın (10 dk)

1. **github.com** → **Sign up** ile ücretsiz hesap açın. Kullanıcı adınız adresinizde görünecek; örneğin `sdurusu` seçerseniz adres `sdurusu.github.io` olur.
2. Sağ üstteki **+** → **New repository** ile yeni depo oluşturun:
   - **Repository name:** `ciftcidostum`
   - **Public** seçili olsun.
   - "Add a README" işaretli **olmasın**.
   - **Create repository** düğmesine basın.
3. Açılan sayfada **uploading an existing file** bağlantısına tıklayın.
4. Bilgisayarınızda **`public` klasörünün içini** açın. Klasörün kendisini değil, içindekilerin hepsini seçin (Ctrl+A) ve tarayıcıdaki yükleme alanına sürükleyin. Yüklenenler arasında şunlar olmalı:
   - `index.html`, `config.js`, `sw.js`, `manifest.webmanifest`
   - `icons` ve `admin` klasörleri

   Yükleme listesinde `admin/index.html` ve `icons/...` dosyalarının göründüğünü kontrol edin.
5. Aşağıda **Commit changes** düğmesine basın.
6. Deponun üstündeki **Settings** → soldan **Pages** bölümünü açın:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` ve klasör `/ (root)` → **Save**.
7. 1-2 dakika sonra sayfayı yenileyin. Üstte "Your site is live at **https://sdurusu.github.io/ciftcidostum/**" yazısı çıkar. Bu adres uygulamanızdır.

## ADIM 7 — Supabase'e adresinizi tanıtın (3 dk)

1. Supabase → **Authentication** → **URL Configuration** bölümünü açın:
   - **Site URL:** `https://sdurusu.github.io/ciftcidostum/`
   - **Redirect URLs** → **Add URL** → aynı adres → kaydedin.

   Bu ayar yapılmazsa e-posta onay bağlantısı yanlış yere gider.
2. İsteğe bağlı: **Authentication → Email Templates** bölümünden onay e-postasının metnini Türkçeleştirebilirsiniz.

## ADIM 8 — İlk giriş ve yönetici ayarları (10 dk)

1. Uygulama adresinizi açın → **Kayıt ol** → adınız, e-postanız ve şifrenizi girin (şifre en az 8 karakter).
2. E-postanıza gelen onay bağlantısına tıklayın (spam klasörüne de bakın). Sonra uygulamaya dönüp **Giriş** yapın.
3. Yönetici panelini açın: `https://sdurusu.github.io/ciftcidostum/admin/`. Aynı e-posta ve şifreyle girin.
4. **Ayarlar** bölümünde:
   - Banka, alıcı adı ve IBAN'ı girin; isterseniz destek e-postası ve WhatsApp numarası ekleyin → **Ayarları kaydet**.
   - **Anahtar çifti üret** düğmesine basın. Çıkan iki anahtarı sayfayı kapatmadan kopyalayın:
     - **Genel anahtarı** Supabase → Edge Functions → Secrets'a `VAPID_PUBLIC_KEY` adıyla ekleyin.
     - **Gizli anahtarı** aynı yere `VAPID_PRIVATE_KEY` adıyla ekleyin.
     - **Genel anahtarı** `config.js` dosyasında `VAPID_PUBLIC_KEY: ""` tırnaklarının arasına da yapıştırın.
   - GitHub'a tekrar yükleyin: depo → **Add file** → **Upload files** → yalnızca `config.js` dosyasını sürükleyin → **Commit changes**.
5. **Planlar** bölümünde Aylık ve Yıllık planlara fiyat girin, **Açık** kutusunu işaretleyin. Fiyat girilmeyen plan satışa çıkmaz.

## ADIM 9 — iPhone'a kurun

1. iPhone'da **Safari** ile `https://sdurusu.github.io/ciftcidostum/` adresini açın.
2. Alttaki **Paylaş** düğmesi (□↑) → **Ana Ekrana Ekle** → **Ekle**.
3. Ana ekrandaki 🌱 **Çiftçi Dostum** simgesinden açın ve **orada** giriş yapın. iPhone, ana ekrandaki uygulama için Safari'den ayrı oturum tutar.
4. **Hesabım** → **Bildirimleri aç** → izin verin → **Deneme bildirimi**.
5. Aile üyeleri de aynı adımlarla kurar. E-postaları Adım 1.6'daki aile listesindeyse kayıt olunca otomatik olarak aile üyesi olurlar.

---

## Güncelleme nasıl yapılır?

Size yeni paket verdiğimde:
1. GitHub'da depo → **Add file** → **Upload files**.
2. Yeni `public` klasörünün içindekileri sürükleyin. **`config.js` hariç**: sizinki doldurulmuş durumda, onu yüklemeyin.
3. **Commit changes**. 1-2 dakika içinde yayına çıkar; uygulama bir sonraki açılışta güncellenir.

## Abonelik (havale/EFT) nasıl işler?

1. Kullanıcı **Hesabım**'da plan seçer. Uygulama IBAN'ınızı, tutarı ve bir **referans kodu** (ör. `CD7K2MQX`) gösterir.
2. Kullanıcı havaleyi yapar ve açıklamaya kodu yazar. Ardından **Havaleyi yaptım** ile bildirir; isterse dekont ekler.
3. Size "💰 Yeni havale" bildirimi gelir. Yönetici panelinde **Ödemeler** bölümünde de görünür.
4. Bankada tutarı ve kodu kontrol edip **Onayla**'ya basarsınız. Abonelik hemen başlar; süren bir abonelik varsa üzerine eklenir.

## Sorun giderme

| Ne görüyorsunuz | Ne yapmalı |
|---|---|
| "Supabase adresi hatalı" / "Invalid path" | `config.js` içindeki `SUPABASE_URL` yalnızca `https://xxxx.supabase.co` olmalı. |
| "Kurulum tamamlanmamış" | `config.js` doldurulmamış ya da GitHub'a yüklenmemiş. |
| GitHub adresi 404 veriyor | Pages ayarı kaydedildi mi? 2-3 dakika bekleyin. `index.html` deponun ana dizininde mi (bir klasörün içinde değil)? |
| Onay e-postası gelmiyor | Spam klasörüne bakın. Supabase'in yerleşik e-postası saatte az sayıda gönderir; biraz bekleyin. |
| Onay bağlantısı hata sayfası açıyor | Adım 7'deki Site URL ve Redirect URL ayarlarını kontrol edin. |
| Yapay zekâ "yanıt veremedi" | Secrets'taki `ANTHROPIC_API_KEY` doğru mu, Anthropic hesabında kredi var mı? Edge Functions → `ai` → **Logs** bölümüne bakın. |
| Bülten gelmiyor | Uygulamada **Konumum** kaydedildi mi? Adım 4 yapıldı mı? Edge Functions → `bulletin` → **Logs**. |
| Bildirim gelmiyor | Uygulama ana ekrandan mı açılıyor? VAPID anahtarları `config.js` ve Secrets'ta eşleşiyor mu? |
| Supabase projesi "Paused" | Ücretsiz projeler uzun süre kullanılmazsa durur. Panelde **Restore project**. |

> **Hava verisi:** Bülten, Open-Meteo'nun ücretsiz tahmin servisinden gelir. Bu servis ticari olmayan kullanım için ücretsizdir. Abonelik satmaya başladığınızda Open-Meteo'nun ticari planına geçmeniz gerekir.
