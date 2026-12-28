# Deploy JejakTekno

Panduan ini menyiapkan database PostgreSQL di Supabase dan API di Vercel. Pastikan perubahan proyek sudah di-push ke GitHub sebelum mengimpor repository.

## 1. Siapkan database Supabase

1. Buat proyek di Supabase dan tunggu database siap.
2. Buka tombol **Connect**, lalu pilih URI PostgreSQL dari connection pooler. Pengujian migrasi proyek ini berhasil menggunakan **Session pooler**; konfigurasi pooler untuk deployment perlu disesuaikan dengan platform. Jika password memiliki karakter khusus, lakukan encoding URL pada bagian password.
3. Simpan URI tersebut secara pribadi. URI berisi password database dan tidak boleh dimasukkan ke README atau commit Git.
4. Unduh sertifikat SSL dari **Database Settings → SSL Configuration** di dashboard Supabase. Sertifikat diperlukan untuk verifikasi koneksi pada konfigurasi proyek ini.

## 2. Buat tabel di Supabase

Buka PowerShell di folder proyek. Siapkan `DATABASE_URL` secara privat pada sesi terminal dan arahkan `DB_CA_CERT` ke isi sertifikat yang diunduh. Jangan menempelkan URI berisi password ke chat atau commit.

```powershell
$env:NODE_ENV = 'production'
$env:DB_SSL = 'true'
$env:DB_CA_CERT = Get-Content 'PATH_KE_SERTIFIKAT.crt' -Raw
npx sequelize-cli db:migrate
```

Pastikan migrasi berhasil sebelum melanjutkan. Untuk database baru yang masih kosong, data contoh dapat ditambahkan sekali dengan `npx sequelize-cli db:seed:all`. Jangan menjalankan seeder berulang pada database yang sudah berisi data karena dapat menimbulkan duplikasi atau konflik. Tutup terminal setelah selesai agar konfigurasi sementara tidak terbawa ke pengujian lokal.

## 3. Deploy ke Vercel

1. Di Vercel, buat project baru dan impor repository GitHub JejakTekno.
2. Tambahkan environment variables untuk **Production**:

   | Nama | Nilai |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `DATABASE_URL` | URI pooler Supabase beserta password yang telah di-encode |
   | `DB_SSL` | `true` |
   | `DB_CA_CERT` | Isi sertifikat CA Supabase; baris baru dapat ditulis sebagai `\n` |
   | `JWT_SECRET` | Rahasia acak khusus access token, minimal 32 karakter |
   | `JWT_REFRESH_SECRET` | Rahasia acak berbeda untuk refresh token, minimal 32 karakter |
   | `JWT_EXPIRES` | `15m` |
   | `JWT_REFRESH_EXPIRES` | `7d` |

3. Jalankan deploy dan tunggu hingga selesai. Jangan unggah file `.env`.

Deployment proyek ini: https://0117-jejak-tekno-pws.vercel.app. Nilai rahasia harus disimpan pada pengaturan environment Vercel, bukan di repository. Konfigurasi `DB_CA_CERT` mempertahankan verifikasi sertifikat SSL.

## 4. Periksa hasil deploy

Ganti `ALAMAT_VERCEL` dengan alamat yang diberikan Vercel.

1. Buka `https://ALAMAT_VERCEL/api/status` untuk memeriksa respons API. Endpoint ini tidak memeriksa koneksi database.
2. Buka `https://ALAMAT_VERCEL/api-docs` dan coba registrasi serta login melalui Swagger.
3. Uji endpoint yang membutuhkan token dan data database. Jika gagal, periksa log deployment, environment variables, serta hasil migrasi Supabase.

Pembatasan percobaan login saat ini disimpan di memori masing-masing proses. Pada Vercel, hitungannya dapat terpisah antar instance atau hilang saat instance dimulai ulang.
