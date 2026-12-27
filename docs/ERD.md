# ERD JejakTekno

Lima entitas bisnis utama adalah categories, devices, service_centers, warranties, dan service_tickets. Users adalah entitas akun tambahan; refresh_tokens mendukung autentikasi dan tidak dihitung sebagai entitas utama bisnis.

```mermaid
erDiagram
    USERS ||--o{ DEVICES : owns
    USERS ||--o{ REFRESH_TOKENS : has
    CATEGORIES ||--o{ DEVICES : classifies
    DEVICES ||--o{ WARRANTIES : covered_by
    DEVICES ||--o{ SERVICE_TICKETS : has
    SERVICE_CENTERS ||--o{ SERVICE_TICKETS : handles
    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string role
    }
    CATEGORIES {
        int id PK
        string name UK
        text description
    }
    DEVICES {
        int id PK
        int user_id FK
        int category_id FK
        string name
        string brand
        string model
        string serial_number
        date purchase_date
    }
    SERVICE_CENTERS {
        int id PK
        string name
        string address
        string phone
    }
    WARRANTIES {
        int id PK
        int device_id FK
        string provider
        string reference_number
        date start_date
        date end_date
        text notes
    }
    SERVICE_TICKETS {
        int id PK
        int device_id FK
        int service_center_id FK
        text issue
        date received_date
        string status
        decimal cost
        text notes
    }
    REFRESH_TOKENS {
        int id PK
        int user_id FK
        string token_hash UK
        datetime expires_at
        datetime revoked_at
    }
```

Setiap tabel mempunyai created_at dan updated_at. Penghapusan master/perangkat yang masih dirujuk ditolak untuk menjaga riwayat. Kolom revoked_at mencatat waktu pencabutan refresh token dan dapat bernilai kosong.
