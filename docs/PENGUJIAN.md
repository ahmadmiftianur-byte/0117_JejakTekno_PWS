# Panduan pengujian API

Jalankan server lokal dan buka koleksi JejakTekno API di Postman. Gunakan akun serta data khusus pengujian. Untuk endpoint terproteksi, masukkan access token melalui Authorization > Bearer Token.

## Alur pengujian

1. Periksa `GET /api/status`, kemudian login melalui `POST /api/auth/login`.
2. Periksa `GET /api/account/me` dengan access token dan pastikan role sesuai.
3. Sebagai admin, buat kategori dan pusat servis. Catat ID masing-masing.
4. Buat perangkat dengan ID kategori, lalu buat garansi dan tiket servis dengan ID perangkat. Tiket juga membutuhkan ID pusat servis.
5. Untuk setiap kelompok data, coba daftar, baca berdasarkan ID, cari, dan ubah. Periksa `GET /api/dashboard/summary` setelah data tersimpan.
6. Jika ingin menguji hapus, gunakan data tes yang boleh dihapus. Hapus tiket dan garansi terlebih dahulu, kemudian perangkat, pusat servis, dan kategori. Data yang masih digunakan oleh relasi dapat menghasilkan 409.

## Pengujian autentikasi

- Login menghasilkan `access_token` dan `refresh_token`. Access token dipakai untuk request yang memerlukan Bearer Token.
- Kirim refresh token ke `POST /api/auth/refresh` sebagai JSON dengan field `refresh_token`. Simpan token baru dari respons; refresh token lama tidak dapat dipakai lagi.
- Kirim refresh token baru ke `POST /api/auth/logout`. Setelah itu refresh token tersebut tidak dapat digunakan untuk refresh. Access token yang sudah diterbitkan masih dapat berlaku sampai kedaluwarsa.
- Coba endpoint terproteksi tanpa token, dan coba perubahan kategori memakai akun `user`; respons yang diharapkan masing-masing 401 dan 403.

## Arti status yang sering muncul

| Status | Arti |
| --- | --- |
| 200 | Permintaan berhasil. |
| 201 | Data berhasil dibuat. |
| 204 | Data berhasil dihapus; respons kosong. |
| 400 | Input atau parameter tidak valid. |
| 401 | Token atau kredensial tidak valid. |
| 403 | Akun tidak memiliki izin. |
| 404 | Endpoint atau data tidak ditemukan. |
| 409 | Data duplikat atau masih dipakai relasi. |

Hindari menyimpan token, password, atau data pribadi dalam screenshot dan repository. Panduan ini menjelaskan langkah uji, bukan hasil pengujian; catat hasil aktual saat menjalankannya.
