# Use Case — JejakTekno API

```mermaid
flowchart LR
    U[Pengguna] --> A[Register dan login]
    U --> B[Refresh token dan logout]
    U --> C[Melihat dan mencari kategori]
    U --> D[CRUDS perangkat sendiri]
    U --> E[Melihat dan mencari tempat servis]
    U --> F[CRUDS garansi sendiri]
    U --> G[CRUDS tiket servis sendiri]
    M[Admin] --> A
    M --> B
    M --> H[CRUDS kategori]
    M --> I[CRUDS tempat servis]
    M --> J[Kelola perangkat, garansi, dan tiket sendiri]
    U --> K[Lihat ringkasan akun]
    M --> K
```

Contoh alur: pengguna masuk, menambah laptop, mencatat garansi, memilih tempat servis, lalu membuat tiket servis dan memperbarui statusnya.
