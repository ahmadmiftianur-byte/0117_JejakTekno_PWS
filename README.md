# JejakTekno API

REST API untuk mencatat perangkat elektronik, kategori, garansi, pusat servis, dan riwayat servis dalam satu tempat.

**Pengembang:** Ahmad Miftianur Aqmal Aulia  
**NIM:** 20250140117  
**Teknologi:** Node.js, Express, PostgreSQL, Sequelize, JWT, dan Swagger UI

## Link proyek

- [Repository GitHub](https://github.com/ahmadmiftianur-byte/0117_JejakTekno_PWS)
- [Status API online](https://0117-jejak-tekno-pws.vercel.app/api/status)
- [Swagger UI online](https://0117-jejak-tekno-pws.vercel.app/api-docs/)
- [ERD JejakTekno](https://docs.google.com/document/d/1g06KNH6PuyFqfYhqAh3B6JseIIySR_jY_dJIfvBYnhk/edit)
- [Use Case JejakTekno](https://docs.google.com/document/d/1qUCQsdbfcZ4mxCYKhgVoPnV5yWNUR-zaiIg97bLJZ2g/edit)
- [SRS dalam repository](docs/SRS.md)

## Fitur

- Registrasi, login, refresh token, dan logout.
- Role `user` dan `admin` dengan middleware autentikasi JWT.
- CRUDS kategori, pusat servis, perangkat, garansi, dan tiket servis.
- Pembatasan akses: pengguna hanya mengelola perangkat dan riwayat miliknya.
- Ringkasan jumlah perangkat, status garansi, dan status tiket servis.
- Validasi input, respons status HTTP, penanganan error, dan pembatasan percobaan endpoint autentikasi.

## Menjalankan secara lokal

Persyaratan: Node.js 20 atau lebih baru dan PostgreSQL.

1. Pasang dependensi:

   ```powershell
   npm install
   ```

2. Salin `.env.example` menjadi `.env`, lalu isi konfigurasi PostgreSQL. Isi `JWT_SECRET` dan `JWT_REFRESH_SECRET` dengan nilai rahasia masing-masing minimal 32 karakter.

3. Buat tabel dan data referensi:

   ```powershell
   npx sequelize-cli db:migrate
   npx sequelize-cli db:seed:all
   ```

4. Jalankan API:

   ```powershell
   npm start
   ```

Server lokal menggunakan port `4000` secara default. `GET /api/status` menampilkan status API.

## Menjalankan pengujian API

Pengujian integrasi menggunakan database PostgreSQL lokal khusus bernama `jejaktekno_test`.
Pastikan `.env` mengarah ke database tersebut pada `localhost`, `127.0.0.1`, atau `::1` dan `DATABASE_URL` dikosongkan sebelum menjalankan:

```powershell
npm test
```

Skrip membuat akun dan data uji selama pemeriksaan. Data utama yang dibuat akan dihapus, tetapi akun uji dapat tertinggal. Jangan arahkan konfigurasi ke database proyek atau database produksi.

Untuk pengujian manual di Postman, lihat [panduan pengujian API](docs/PENGUJIAN.md).

## Dokumentasi API

- Swagger online: https://0117-jejak-tekno-pws.vercel.app/api-docs/
- OpenAPI JSON online: https://0117-jejak-tekno-pws.vercel.app/api-docs/openapi.json
- Swagger UI: `http://localhost:4000/api-docs`
- OpenAPI JSON: `http://localhost:4000/api-docs/openapi.json`

### Endpoint utama

| Modul | Endpoint | Keterangan |
| --- | --- | --- |
| Auth | `POST /api/auth/register` | Daftar akun |
| Auth | `POST /api/auth/login` | Login dan menerima access serta refresh token |
| Auth | `POST /api/auth/refresh` | Rotasi token memakai refresh token |
| Auth | `POST /api/auth/logout` | Cabut refresh token |
| Akun | `GET /api/account/me` | Lihat akun aktif; perlu Bearer token |
| Dashboard | `GET /api/dashboard/summary` | Ringkasan data akun; perlu Bearer token |
| Kategori | `/api/categories` | CRUDS kategori; perubahan data perlu role admin |
| Pusat servis | `/api/service-centers` | CRUDS pusat servis; perubahan data perlu role admin |
| Perangkat | `/api/devices` | CRUDS perangkat milik akun; perlu Bearer token |
| Garansi | `/api/warranties` | CRUDS garansi perangkat milik akun; perlu Bearer token |
| Tiket servis | `/api/service-tickets` | CRUDS tiket untuk perangkat milik akun; perlu Bearer token |

Setiap modul CRUDS menyediakan daftar, pencarian melalui `/search?q=...`, baca berdasarkan ID, tambah, ubah, dan hapus. Kirim data request sebagai JSON. Endpoint terproteksi memakai header:

```text
Authorization: Bearer <access_token>
```

## Role admin

Akun baru mendapat role `user`. Daftarkan akun terlebih dahulu, lalu ubah rolenya setelah database siap:

```powershell
npm run user:role -- email-kamu@example.com admin
```

Gunakan role admin hanya untuk akun pengelola. Perintah yang sama dapat mengembalikan role menjadi `user` dengan mengganti argumen terakhir.

## Status pengerjaan

API sudah di-deploy ke Vercel dan menggunakan database PostgreSQL Supabase. Endpoint status, pembacaan kategori, Swagger, autentikasi, serta alur CRUD telah diuji; sebelum demonstrasi, uji ulang endpoint penting menggunakan akun dan data yang sesuai.

Langkah persiapannya tersedia di [panduan deploy](docs/DEPLOY.md).
