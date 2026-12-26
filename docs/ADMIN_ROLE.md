# Menyiapkan akun admin

Akun yang baru mendaftar otomatis mendapat role `user`. Operasi tambah, ubah, dan hapus kategori serta pusat servis hanya tersedia untuk role `admin`.

1. Buat akun biasa melalui `POST /api/auth/register`.
2. Pastikan konfigurasi database pada `.env` benar dan migrasi sudah dijalankan.
3. Dari folder proyek, ubah role akun yang sudah terdaftar:

   ```powershell
   npm run user:role -- email-kamu@example.com admin
   ```

Untuk mengembalikan akun ke role biasa, ganti `admin` menjadi `user`. Jangan membagikan access token admin.
