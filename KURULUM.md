# GitHub ve Vercel Kurulumu

## 1. GitHub'a gönder

Bu klasörü VS Code'da aç ve terminalde çalıştır:

```bash
npm install
git init
git add .
git commit -m "Initial Afterlight Vercel release"
git branch -M main
git remote add origin https://github.com/KULLANICI-ADIN/afterlight-music.git
git push -u origin main
```

## 2. Vercel projesini oluştur

1. `vercel.com/new` sayfasında GitHub reposunu **Import** et.
2. Framework ayarını **Next.js** olarak bırak ve ilk deploy'u başlat.

## 3. Vercel Blob bağla

1. Vercel proje panelinde **Storage** bölümünü aç.
2. **Create Database** → **Blob** seç.
3. Public Blob store oluştur ve bu projeye bağla.
4. `BLOB_READ_WRITE_TOKEN` otomatik eklenir.

## 4. Neon Postgres bağla

1. Vercel proje panelinde **Storage** veya **Marketplace** bölümünü aç.
2. **Neon** entegrasyonunu seç ve yeni veritabanı oluştur.
3. Afterlight projesine bağla.
4. `DATABASE_URL` ortam değişkeninin eklendiğini kontrol et.

## 5. Aptos oturum anahtarı ekle

Bilgisayarındaki terminalde güvenli bir anahtar üret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Çıkan değeri Vercel'de **Settings → Environment Variables** bölümüne
`SESSION_SECRET` adıyla ekle. Production, Preview ve Development ortamlarını
seç. Bu değeri GitHub'a koyma veya kimseyle paylaşma.

## 6. Yeniden yayınla

Vercel panelinde **Deployments** → son deployment → üç nokta →
**Redeploy** seç. İlk API isteğinde `tracks` tablosu otomatik oluşturulur.

## Kontrol listesi

- `BLOB_READ_WRITE_TOKEN` var.
- `DATABASE_URL` var.
- `SESSION_SECRET` var.
- Son deployment başarılı.
- Upload music penceresinden 30 MB altında bir ses dosyası yüklenebiliyor.
- Yüklenen parça listede görünüyor ve oynatılabiliyor.
- Aptos cüzdanı SIWA mesajı imzalanarak bağlanabiliyor.
- Parça üzerinde yükleyen cüzdanın kısaltılmış adresi görünüyor.
