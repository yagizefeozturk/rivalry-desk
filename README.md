# Tarihi Finaller

cekirgeyagiz ile muratspsp arasındaki sezon finalleri için herkese açık arşiv, haber merkezi ve rol tabanlı yönetim konsolu.

## Yerelde çalıştırma

Windows’ta `Başlat.bat` dosyasına çift tıklayın. Gerekli paketler kurulu değilse betik `npm install` çalıştırır; ardından Vite sunucusunu başlatıp uygulamayı tarayıcıda açar. Sunucu penceresi açık kalmalıdır.

Komut satırından çalıştırmak için:

```bash
npm install
npm run dev
```

Supabase bağlantısı olmadan vitrin, sezon özetleri, maç arşivleri, kadrolar ve eski HTML’den alınan kısmi 2026 istatistikleri çalışır. Haber bölümü yayınları Supabase’den alır; bağlantı yokken haber ekleme ve yayınlama kapalı kalır.

## Supabase kurulumu

1. Supabase projesinde SQL Editor’ı açıp önce `supabase/schema.sql`, sonra `supabase/seed.sql` dosyasını çalıştırın. Şema daha önce kurulduysa yeni haber ve rol tabloları ile güncel güvenlik politikaları için `schema.sql` dosyasını tekrar çalıştırın.
2. `.env.example` dosyasını `.env.local` adıyla kopyalayıp `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` değerlerini girin. URL, Supabase projenizin adresidir; anahtar olarak herkese açık `anon`/publishable anahtarını kullanın. `service_role` anahtarını tarayıcı uygulamasına koymayın.
3. Yönetici hesabını Supabase Authentication panelinden oluşturun. Ardından SQL Editor’da e-postayı değiştirip bu hesabı yönetici olarak başlatın:

   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'admin'
   from auth.users
   where lower(email) = lower('admin@ornek.com')
   on conflict (user_id) do update set role = 'admin';
   ```

4. Haberci hesabı açma işlevini Supabase’e yayınlayın. Proje kökünde PowerShell açıp CLI ile oturum açın, proje kimliğiyle bağlantı kurun ve işlevi dağıtın:

   ```powershell
   npx supabase login
   npx supabase link --project-ref SUPABASE_PROJECT_REF
   npx supabase functions deploy create-reporter --use-api
   ```

   `SUPABASE_PROJECT_REF` değerini Supabase Dashboard → Project Settings → General bölümünden alın. İşlev, `SUPABASE_SERVICE_ROLE_KEY` değerini yalnızca Supabase sunucu ortamında kullanır; bu anahtarı `.env.local` veya Vercel’e koymayın.

5. Vercel projesinin Settings → Environment Variables bölümüne aynı iki `VITE_` değişkenini ekleyin. `VITE_SUPABASE_URL` ve public anon/publishable key’i Production, Preview ve Development ortamlarında tanımlayın. Ardından bu klasörde:

   ```powershell
   npx vercel login
   npx vercel link
   npx vercel --prod
   ```

   `vercel link` sırasında var olan `rivalry-desk` projesini seçin.

6. Yayınlanan siteye yönetici olarak giriş yaptıktan sonra **Kayıt Konsolu → Haberci Hesabı** bölümünden e-posta ve ilk şifreyle hesabı açıp haberci rolünü verin. Şifre en az 10 karakter olmalı. Mevcut Auth hesabı için **Mevcut hesabı haberci yap** seçeneği kullanılabilir. Haberci yalnızca haber oluşturup düzenleyebilir ve yayınlayabilir; maç, kadro ve yönetim ayarlarına erişemez.

`.env.local` dosyasını oluşturduktan veya değerleri değiştirdikten sonra `Başlat.bat`/Vite sunucusunu yeniden başlatın. Üst çubuktaki bağlantı işareti artık veritabanındaki dört tabloyu gerçekten sorgular; bağlantı hatasında işaretin üzerine gelince veya odaklanınca hangi tablo/ayarın sorun çıkardığını görebilirsiniz. Mobilde işarete dokununca hata açıklaması görünür ve tekrar bağlantı denenir.

`seed.sql`, verilen eski HTML’deki 13 adet 2026 finalini ve bulunan dakika olaylarını da içe aktarır. Yeni veya düzenlenen maç/olaylar Supabase Realtime ile açık sayfaya iletilir; istatistikler oyuncu, gol, asist ve dakika olaylarından yeniden hesaplanır. Haberler de `news` tablosundan gelir ve değişikliklerde sayfa kendini yeniler. Haber taslaklarını yalnızca haberci ve yönetici görür; yayınlanan haberler herkese açıktır. Rol kontrolleri veritabanındaki RLS politikalarıyla uygulanır.

### Bağlantı sorunlarını giderme

- `AYAR GEREKİYOR`: `.env.local` içinde URL veya anahtar eksik. Dosya adının `.env.local` olduğundan emin olun.
- `relation ... does not exist`: Önce `supabase/schema.sql`, ardından `supabase/seed.sql` çalıştırılmamış veya farklı projede çalıştırılmış.
- `Invalid API key` ya da `Failed to fetch`: URL ve public anon/publishable anahtarının aynı Supabase projesinden geldiğini kontrol edin; sonra geliştirme sunucusunu yeniden başlatın.

Kadro görselleri `public/squads/` klasöründe tutulur. SQL dosyası `squads` adlı herkese açık Storage bucket’ını ve görsel erişim politikalarını da oluşturur.

## Kontroller

```bash
npm run build
npx tsc --noEmit -p tsconfig.app.json
```
