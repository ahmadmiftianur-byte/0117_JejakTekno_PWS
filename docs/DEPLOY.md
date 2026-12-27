# Deploy JejakTekno

Panduan ini menyiapkan database PostgreSQL di Supabase dan API di Vercel. Pastikan perubahan proyek sudah di-push ke GitHub sebelum mengimpor repository.

## 1. Siapkan database Supabase

1. Buat proyek di Supabase dan tunggu database siap.
2. Buka tombol **Connect**, lalu salin URI PostgreSQL dari **Transaction pooler**. Masukkan password database pada bagian yang disediakan. Jika password memiliki karakter khusus, gunakan encoding URL sesuai petunjuk Supabase.
3. Simpan URI tersebut secara pribadi. URI berisi password database dan tidak boleh dimasukkan ke README atau commit Git.

## 2. Buat tabel di Supabase

Buka PowerShell di folder proyek. Perintah berikut mengatur koneksi hanya untuk jendela PowerShell yang sedang digunakan. Ganti teks di antara tanda petik dengan URI Supabase milikmu; jangan kirim URI tersebut ke chat.

```powershell
$env:NODE_ENV = 'production'
$env:DATABASE_URL = 'URI_SUPABASE_MILIKMU'
$env:DB_SSL = 'true'
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
```

Pastikan migrasi dan seed berhasil sebelum melanjutkan. Gunakan database Supabase baru khusus proyek ini. Tutup jendela PowerShell setelah selesai agar pengaturan sementara tidak terbawa saat menjalankan proyek lokal.

## 3. Deploy ke Vercel

1. Di Vercel, buat project baru dan impor repository GitHub JejakTekno.
2. Tambahkan environment variables untuk **Production**:

   | Nama | Nilai |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `DATABASE_URL` | URI transaction pooler Supabase |
   | `DB_SSL` | `true` |
   | `JWT_SECRET` | Rahasia acak khusus access token, minimal 32 karakter |
   | `JWT_REFRESH_SECRET` | Rahasia acak berbeda untuk refresh token, minimal 32 karakter |
   | `JWT_EXPIRES` | `15m` |
   | `JWT_REFRESH_EXPIRES` | `7d` |

3. Jalankan deploy dan tunggu hingga selesai. Jangan unggah file `.env`.

## 4. Periksa hasil deploy

Ganti `ALAMAT_VERCEL` dengan alamat yang diberikan Vercel.

1. Buka `https://ALAMAT_VERCEL/api/status` untuk memeriksa respons API. Endpoint ini tidak memeriksa koneksi database.
2. Buka `https://ALAMAT_VERCEL/api-docs` dan coba registrasi serta login melalui Swagger.
3. Uji endpoint yang membutuhkan token dan data database. Jika gagal, periksa log deployment, environment variables, serta hasil migrasi Supabase.

Pembatasan percobaan login saat ini disimpan di memori masing-masing proses. Pada Vercel, hitungannya dapat terpisah antar instance atau hilang saat instance dimulai ulang.
