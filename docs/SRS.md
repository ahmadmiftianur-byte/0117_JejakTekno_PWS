# Software Requirements Specification — JejakTekno API

**Pengembang:** Ahmad Miftianur Aqmal Aulia (20250140117)

## Latar belakang
Pemilik perangkat elektronik sering menyimpan informasi pembelian, masa garansi, dan catatan servis secara terpisah. Ketika perangkat rusak, informasi tersebut sulit ditemukan kembali. JejakTekno menyediakan REST API untuk menyimpan dan menelusuri informasi tersebut dalam satu sistem.

## Tujuan
- Mendata perangkat, kategori, serta informasi garansi.
- Menelusuri tempat servis dan riwayat penanganan perangkat.
- Membatasi akses data pribadi sesuai akun dan peran pengguna.

## Aktor
- Pengguna: mengelola perangkat, garansi, dan tiket servis miliknya; membaca dan mencari kategori serta tempat servis.
- Admin: mengelola kategori dan tempat servis, serta mengelola perangkat, garansi, dan tiket yang dimiliki akun admin sendiri.

## Kebutuhan fungsional
| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| F01 | Register, login, refresh token, logout | Kredensial valid menghasilkan token; password disimpan sebagai hash; token kedaluwarsa dapat diperbarui dengan refresh token yang masih aktif. |
| F02 | Otorisasi | Pengguna tidak dapat mengubah data milik akun lain; hanya admin dapat mengubah kategori dan tempat servis. |
| F03 | CRUDS kategori | Admin dapat membuat, membaca, mengubah, menghapus jika tidak dipakai, dan mencari kategori. |
| F04 | CRUDS perangkat | Pengguna dapat membuat, membaca, mengubah, menghapus jika tidak memiliki riwayat terkait, dan mencari perangkat miliknya. |
| F05 | CRUDS tempat servis | Admin dapat mengelola dan mencari tempat servis; pengguna dapat membaca dan mencari. |
| F06 | CRUDS garansi | Pengguna dapat mengelola dan mencari garansi perangkat miliknya; tanggal akhir tidak boleh sebelum tanggal mulai. |
| F07 | CRUDS tiket servis | Pengguna dapat mengelola dan mencari tiket perangkat miliknya; catatan berisi keluhan, tempat servis, tanggal, status, dan biaya estimasi/final jika tersedia. |
| F08 | Ringkasan garansi | API menampilkan status garansi aktif/kedaluwarsa berdasarkan tanggal berakhir. |
| F09 | Dashboard | Akun yang login dapat melihat jumlah perangkat, status garansi, dan status tiket miliknya. |

## Kebutuhan nonfungsional
- Node.js, Express, PostgreSQL, Sequelize; respons JSON dan status HTTP yang sesuai.
- Pemisahan models, controllers, routes, middleware dan layanan pendukung.
- Validasi input, bcrypt, JWT, refresh token, dan konfigurasi rahasia melalui environment variables.
- Swagger/OpenAPI seluruh endpoint, pengujian Swagger UI dan Postman.
- Deployment Vercel dengan database PostgreSQL Supabase.

## Batasan
Proyek tidak menyediakan pembayaran, diagnosis otomatis, integrasi klaim resmi pabrikan, atau unggahan berkas. Catatan garansi dan servis adalah data yang dicatat pengguna, bukan konfirmasi resmi dari toko.

## Target pengujian
Kelima modul berhasil menjalankan CRUDS; request tidak sah ditolak; relasi database terjaga; Swagger UI dan API dapat diakses setelah deployment. Target ini akan diverifikasi setelah implementasi.
