# 🦅 Garuda Cyber App — Technical Test

Aplikasi web sederhana dengan fitur autentikasi dan manajemen post.

**Stack teknologi:**
- **Backend:** Laravel 11 + Laravel Sanctum (REST API)
- **Frontend:** Next.js 14 (App Router) + TypeScript
- **Database:** MySQL 8
- **UI:** DaisyUI + Tailwind CSS

---

## 📁 Struktur Proyek

```
garuda-cyber-app/
├── laravel/           # Backend Laravel
│   ├── app/
│   │   ├── Http/Controllers/
│   │   │   ├── AuthController.php    # Register, Login, Logout
│   │   │   └── PostController.php    # CRUD Post
│   │   └── Models/
│   │       ├── User.php
│   │       └── Post.php
│   ├── database/
│   │   └── migrations/               # Tabel users, posts, cache, dll.
│   ├── routes/
│   │   └── api.php                   # Semua endpoint API
│   └── ...
├── nextjs/            # Frontend Next.js
│   ├── app/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── dashboard/page.tsx
│   │   └── posts/
│   │       ├── create/page.tsx
│   │       ├── [id]/page.tsx
│   │       └── edit/[id]/page.tsx
│   ├── components/
│   │   ├── Navbar.tsx
│   │   └── Pagination.tsx
│   └── lib/api.ts                    # Axios instance & API helpers
├── docker-compose.yml # Bonus: Docker Compose
└── README.md
```

---

## 🚀 Cara Menjalankan

### Prasyarat

Pastikan sudah terinstall:
- PHP >= 8.2
- Composer
- Node.js >= 18
- MySQL 8
- Git

---

### ⚙️ Backend (Laravel)

#### 1. Masuk ke folder laravel

```bash
cd laravel
```

#### 2. Install dependensi PHP

```bash
composer install
```

#### 3. Buat file konfigurasi

```bash
cp .env.example .env
php artisan key:generate
```

#### 4. Konfigurasi database di `.env`

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=garuda_cyber_db
DB_USERNAME=root
DB_PASSWORD=
```

Buat database terlebih dahulu:
```sql
CREATE DATABASE garuda_cyber_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 5. Jalankan migration & seeder

```bash
php artisan migrate
php artisan db:seed
```

#### 6. Jalankan server

```bash
php artisan serve
# Server berjalan di http://localhost:8000
```

---

### 💻 Frontend (Next.js)

#### 1. Masuk ke folder nextjs

```bash
cd nextjs
```

#### 2. Install dependensi Node.js

```bash
npm install
```

#### 3. Buat file konfigurasi

```bash
cp .env.local.example .env.local
```

Isi `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

#### 4. Jalankan server development

```bash
npm run dev
# Frontend berjalan di http://localhost:3000
```

---

### 🐳 Menjalankan dengan Docker Compose (Bonus)

Jalankan seluruh stack (MySQL + Laravel + Next.js) sekaligus:

```bash
# Dari root project (direktori yang berisi docker-compose.yml)
docker-compose up -d

# Cek status
docker-compose ps

# Lihat log
docker-compose logs -f
```

Akses aplikasi:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000

Untuk menghentikan:
```bash
docker-compose down
```

---

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| POST | `/api/register` | Daftar user baru | ❌ |
| POST | `/api/login` | Login, mendapat token | ❌ |
| POST | `/api/logout` | Logout, hapus token | ✅ |
| GET | `/api/me` | Profil user saat ini | ✅ |

### Posts (semua butuh auth)

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/posts?page=1&per_page=5` | Semua post (paginated) |
| GET | `/api/posts/{id}` | Detail post |
| POST | `/api/posts` | Buat post baru |
| PUT | `/api/posts/{id}` | Edit post (owner only) |
| DELETE | `/api/posts/{id}` | Hapus post (owner only) |

### Contoh Request (cURL)

**Register:**
```bash
curl -X POST http://localhost:8000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "password_confirmation": "password123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email": "john@example.com", "password": "password123"}'
```

**Ambil semua post:**
```bash
curl -X GET "http://localhost:8000/api/posts?page=1" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Buat post:**
```bash
curl -X POST http://localhost:8000/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"title": "Judul Post", "content": "Isi konten post..."}'
```

---

## 📊 HTTP Status Codes

| Code | Makna |
|------|-------|
| 200 | OK — request berhasil |
| 201 | Created — resource berhasil dibuat |
| 401 | Unauthorized — belum login / token tidak valid |
| 403 | Forbidden — tidak punya izin |
| 404 | Not Found — resource tidak ditemukan |
| 422 | Unprocessable Entity — validasi gagal |

---

## 🗄️ Struktur Database

### Tabel `users` (default Laravel)
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | Auto increment |
| name | varchar(255) | Nama user |
| email | varchar(255) unique | Email unik |
| password | varchar(255) | Hashed dengan bcrypt |
| created_at | timestamp | - |
| updated_at | timestamp | - |

### Tabel `posts`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | Auto increment |
| user_id | bigint FK | Relasi ke users.id |
| title | varchar(255) | Judul post |
| content | longtext | Isi post |
| created_at | timestamp | - |
| updated_at | timestamp | - |

---

## 🔑 Akun Demo

Setelah menjalankan seeder (`php artisan db:seed`):

| Field | Nilai |
|-------|-------|
| Email | test@example.com |
| Password | password |

---

## 🏗️ Keputusan Teknis

1. **Laravel Sanctum** — Dipilih untuk token-based authentication yang simpel dan aman.

2. **Revoke token lama saat login** — Setiap login baru akan menghapus token sebelumnya, memastikan hanya satu sesi aktif.

3. **Cookie untuk menyimpan token di Next.js** — Menggunakan cookie (bukan localStorage) agar middleware Next.js dapat membaca token server-side untuk proteksi route.

4. **Authorization di controller** — Pengecekan kepemilikan post dilakukan di `PostController` secara eksplisit (`post.user_id !== request.user().id`) untuk kejelasan kode.

5. **Pagination server-side** — Default 5 data per halaman, dapat diubah via query param `?per_page=10`.

6. **Eager loading** — Relasi `user` di-eager-load pada setiap query post (`Post::with('user:id,name,email')`) untuk menghindari N+1 query.

7. **Error handling terpusat** — `bootstrap/app.php` menangani 401, 403, 404, dan 422 secara global untuk semua request API.

---

## 👨‍💻 Pengembang

Dibuat untuk Technical Test PT Garuda Cyber Indonesia 2026.
