# FlipPlay — Demo Modul 6 Praktikum Web

## Deskripsi project

FlipPlay adalah platform hiburan digital untuk katalog anime, drama, manga, dan light novel. Pada Modul 6, frontend JavaScript murni dihubungkan ke REST API Laravel yang dibangun pada Modul 4 dan 5: katalog tampil dari API, pengguna dapat register dan login dengan JWT, Creator Studio hanya tampil untuk role creator, dan cover diupload memakai FormData lalu ditampilkan lewat URL publik dari API.

## Teknologi yang digunakan

- Laravel 12 (REST API)
- MySQL (Laragon)
- JavaScript murni, HTML, CSS (frontend statis di folder `frontend/`)
- JWT (tymon/jwt-auth) untuk autentikasi
- Postman untuk pengujian endpoint

## Cara instalasi

1. Clone repository ini.
2. Masuk folder project, jalankan `composer install`.
3. Salin `.env.example` menjadi `.env`, sesuaikan konfigurasi database.
4. Jalankan `php artisan key:generate` dan `php artisan jwt:secret`.
5. Nyalakan Laragon (MySQL), buat database sesuai `.env`.
6. Jalankan `php artisan migrate --seed`.
7. Jalankan `php artisan storage:link` agar file cover yang diupload bisa diakses publik.

File `.env` tidak diunggah ke repository; `.env.example` berisi struktur konfigurasi tanpa nilai sensitif.

## Cara menjalankan

Backend:

```bash
php artisan serve --host=127.0.0.1 --port=8000
```

Frontend, dari folder `frontend/`:

```bash
python -m http.server 5500
```

Lalu buka `http://127.0.0.1:5500`. Base URL API tersentralisasi pada konstanta `API_BASE_URL` di `frontend/app.js`.

Akun demo dari seeder: creator `irwand@flipplay.test` / `password`, user `vio@flipplay.test` / `password`.

## Struktur folder

- `app/` — controller, model, middleware, request, dan resource API Laravel
- `routes/api.php` — seluruh route API
- `database/` — migration dan seeder
- `frontend/` — frontend statis Modul 6 (`index.html`, `style.css`, `app.js`)
- `FlipPlay-modul6.postman_collection.json` — koleksi Postman untuk pengujian
- `src/` dan `index.php` — backend engine OOP Modul 3

## Dokumentasi endpoint API

Tabel endpoint lengkap dengan Method, Endpoint, Auth, Role, dan Deskripsi ada pada bagian "Dokumentasi endpoint API" di bawah. Riwayat pengerjaan Modul 1 sampai 6 juga didokumentasikan di bawah.

---
# FlipPlay — Demo Modul 5 Praktikum Web

REST API Laravel 12 untuk platform hiburan digital FlipPlay (anime, drama, manga,
light novel). Demo ini melanjutkan Modul 4: autentikasi JWT, otorisasi role,
Creator Studio, dan upload cover.

Riwayat singkat: Modul 1 landing page; Modul 2 "The Vibe Grid" (API Jikan);
Modul 3 backend engine OOP (`index.php`, `src/` — simulasi terminal, tetap jalan);
Modul 4 REST API Laravel (lihat bawah); **Modul 5 (bagian ini)**.

## Meneruskan Modul 1–2

Demo ini melanjutkan FlipPlay dari modul sebelumnya, bukan proyek baru:

- **Modul 1** — FlipPlay adalah platform hiburan digital (streaming video + digital reading) dengan konten anime, drama, manga, dan light novel. Demo M1: landing page HTML + Tailwind.
- **Modul 2** — halaman "The Vibe Grid": daftar media (anime/manga/drama) dari API publik Jikan, dengan Unified Search (filter judul real-time) dan Aura-Based Discovery (tombol aura untuk menyaring data).
- **Modul 3** — backend engine OOP-nya: class `Media` abstrak dengan 4 turunan sesuai 4 tipe konten FlipPlay, `Library` sebagai katalog, dan `User` dengan koleksi. Alur 6 (filter genre) meneruskan Aura-Based Discovery dari Modul 2 ke sisi backend.

## Cara menjalankan

```bash
php index.php
```

Butuh PHP 8.2+. Tidak perlu database atau web server. Bukan aplikasi interaktif — sesuai modul, ini simulasi terminal (tidak ada input `readline`).

## Testing

```bash
composer install
vendor/bin/phpunit --testdox
```

Pakai PHPUnit 11 (skill `laravel-testing`) — sengaja versi 11 supaya tetap jalan di PHP 8.2 (PHPUnit 12 butuh PHP 8.3+). 25 test, 61 assertion: `Library` (tambah, tersedia, cari, detail, filter genre), `Media` (inheritance Anime/Drama/Manga/Light Novel, info, status tersedia), `User` (koleksi), dan `Simulasi` (menjalankan `index.php` asli dan memeriksa keluarannya).

## Struktur

```
flipplay/
├── index.php        entry point, menjalankan 6 alur simulasi
├── composer.json    require-dev: phpunit/phpunit ^11.5
├── composer.lock
├── phpunit.xml
├── tests/Unit/      LibraryTest, MediaTest, UserTest, SimulasiTest
└── src/
    ├── Media.php       class induk (abstract)
    ├── Anime.php       turunan Media (studio + episode)
    ├── Drama.php       turunan Media (studio + episode)
    ├── Manga.php       turunan Media (penulis + chapter)
    ├── LightNovel.php  turunan Media (penulis + volume)
    ├── Library.php     katalog media: tambah, daftar, cari, detail, filter genre
    └── User.php        pengguna dan koleksinya
```

Semua class memakai namespace `FlipPlay` dan dimuat di `index.php` lewat autoloader sederhana.

## Data media

Judul nyata dengan angka terverifikasi (Wikipedia / MyAnimeList — sumber yang sama dengan data Jikan API; API Jikan tidak bisa dijangkau langsung dari VM ini, jadi angkanya dicek silang ke sana):

| Judul | Tipe | Genre | Tahun | Detail | Status |
| --- | --- | --- | --- | --- | --- |
| Fullmetal Alchemist: Brotherhood | Anime | Action | 2009 | Bones, 64 episode | Tersedia |
| Demon Slayer: Kimetsu no Yaiba | Anime | Action | 2019 | ufotable, 63 episode | Tersedia |
| Death Note | Manga | Thriller | 2003 | Tsugumi Ohba, 108 chapter | Tersedia |
| Vagabond | Manga | Action | 1998 | Takehiko Inoue, 327 chapter | Tersedia |
| Mushoku Tensei: Jobless Reincarnation | Light Novel | Fantasy | 2014 | Rifujin na Magonote, 26 volume | Tersedia |
| Squid Game | Drama | Thriller | 2021 | Netflix, 9 episode | Tidak tersedia |
| Crash Landing on You | Drama | Romance | 2019 | tvN, 16 episode | Tersedia |

Satu item sengaja tidak tersedia (Squid Game) untuk mendemonstrasikan filter `getAvailable()`.

## Alur simulasi

1. Menambahkan media ke library
2. Menampilkan daftar media yang tersedia
3. Mencari media berdasarkan judul
4. Menampilkan detail satu media
5. Menampilkan koleksi media milik pengguna
6. Filter berdasarkan genre (Aura-Based Discovery)

---

## Demo Modul 4 — Laravel REST API

Demo ini melanjutkan FlipPlay dari Modul 3: entitas yang sama (`Media` dan `User` + koleksi) kini jadi REST API dengan Laravel 12, database MySQL, dan Eloquent ORM. Simulasi terminal Modul 3 (`php index.php`, `src/`) tetap ada dan tetap jalan; `composer.json` di root sekarang milik Laravel.

### Setup

```bash
composer install
cp .env.example .env
# sesuaikan DB_DATABASE dkk. di .env, lalu buat database-nya di Laragon / XAMPP
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Cek route: `php artisan route:list`

### Endpoint

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | /api/media | Daftar media (filter `?title=` dan `?genre=`, pagination 10) |
| GET | /api/media/{id} | Detail satu media + pengguna yang mengoleksinya |
| POST | /api/media | Tambah media (201) |
| PATCH | /api/media/{id} | Ubah media |
| DELETE | /api/media/{id} | Hapus media (204) |
| GET | /api/users | Daftar pengguna + jumlah koleksi |
| GET | /api/users/{id} | Detail pengguna + koleksi medianya |
| POST | /api/users/{id}/collection | Tambah media ke koleksi (`{"media_id": 1}`, 201; duplikat 409) |
| DELETE | /api/users/{id}/collection/{media_id} | Hapus media dari koleksi (204; tidak ada di koleksi 404) |

Validasi gagal: 422. ID tidak ditemukan: 404.

### Struktur (tambahan Modul 4)

```
app/Models/Media.php            Eloquent + relasi users (belongsToMany)
app/Models/User.php             + relasi media (belongsToMany)
app/Http/Controllers/MediaController.php    CRUD standar
app/Http/Controllers/UserController.php     index/show + attach/detach koleksi
app/Http/Requests/              StoreMediaRequest, UpdateMediaRequest (sometimes buat PATCH)
app/Http/Resources/             MediaResource, UserResource (whenLoaded / whenCounted)
database/migrations/            media + pivot media_user
database/seeders/               MediaSeeder (7 judul Modul 3), UserSeeder
routes/api.php                  apiResource + route custom collection
```

---

## Demo Modul 5 — Autentikasi JWT, Role & File Upload

Demo ini melanjutkan API Modul 4 dengan 4 fitur baru (modul hal. 38):
autentikasi JWT, otorisasi role, Creator Studio, dan upload cover.

### Setup (laptop)

```bash
git fetch origin
git checkout modul-5-web
composer install
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Catatan setup:

- `tymon/jwt-auth` (^2.2) sudah terdaftar di `composer.json` dan
  `config/jwt.php` sudah ada di branch ini, jadi cukup `composer install`
  (composer.lock ikut terbarui di laptop saat install pertama).
- `jwt:secret` mengisi `JWT_SECRET` di `.env`. Jangan commit `.env`.
- `migrate --seed` menjalankan 2 migrasi baru (kolom `role` di users, kolom
  `cover_path` di media) dan seeder dengan role: Irwand = creator,
  Vio = user (password keduanya `password`).
- **Hati-hati bila database Modul 4 sudah ada isinya:** JANGAN jalankan
  `migrate --seed` (seeder jalan lagi → email duplikat, error unique).
  Pilih salah satu: (a) `php artisan migrate` saja (2 migrasi baru jalan; semua
  user lama jadi role `user` default), lalu ubah Irwand jadi creator lewat
  tinker: `php artisan tinker` →
  `App\Models\User::where('email', 'irwand@flipplay.test')->update(['role' => 'creator']);`
  atau (b) paling bersih untuk demo: `php artisan migrate:fresh --seed`
  (hapus semua data lalu seed ulang — 7 media + 2 user + koleksi awal).
- `storage:link` membuat symlink `public/storage` → `storage/app/public` supaya
  cover bisa diakses lewat URL publik.
- Branch ini sudah memperbaiki `bootstrap/cache` yang hilang (dulu tiap clone
  baru gagal `package:discover`): folder `bootstrap/cache/.gitignore` kini
  ikut ter-commit.

### Autentikasi (JWT, tymon/jwt-auth)

- Guard `api` driver `jwt` (`config/auth.php`); model `User` implements
  `JWTSubject` (klaim tambahan token: `role`).
- Register selalu membuat role `user` (default kolom). Role creator hanya dari
  seeder — tidak bisa daftar sendiri jadi creator.
- Login mengembalikan `{message: 'Login successfully', user, token}`
  (tanpa `token_type`). Token berlaku 60 menit (`JWT_TTL` di `.env`).
- Logout mematikan token (blacklist) sehingga tidak bisa dipakai lagi.
- Tanpa token / token invalid: 401 `{"message": "Unauthenticated."}`.

### Role & otorisasi

| Role | Bisa |
| --- | --- |
| `user` | Baca katalog, login/logout, ubah koleksi **milik sendiri** |
| `creator` | Semua hak `user`, plus tulis media (POST/PUT/DELETE `/api/media`) dan Creator Studio |

Middleware: `auth:api` (autentikasi) + `role:creator` (otorisasi, alias di
`bootstrap/app.php`). Role salah: 403. Koleksi milik pengguna lain: 403.

### Endpoint

| Method | Endpoint | Akses | Keterangan |
| --- | --- | --- | --- |
| POST | /api/auth/register | Publik | Daftar user baru (201; email duplikat 422) |
| POST | /api/auth/login | Publik | Login, mengembalikan token JWT |
| GET | /api/me | Login | Profil pengguna dari token |
| GET | /api/auth/me | Login | Sama dengan `/api/me` (modul menulis dua bentuk) |
| POST | /api/auth/logout | Login | Matikan token |
| GET | /api/media | Publik | Daftar media (`?title=`, `?genre=`, pagination 10) |
| GET | /api/media/{id} | Publik | Detail + `cover_url` bila ada cover |
| POST | /api/media | Login | Tambah media (201) |
| PUT | /api/media/{id} | Login | Ubah media |
| DELETE | /api/media/{id} | Login | Hapus media + file cover-nya (204) |
| GET | /api/users | Publik | Daftar pengguna + jumlah koleksi |
| GET | /api/users/{id} | Publik | Detail pengguna + koleksi |
| POST | /api/users/{id}/collection | Login + pemilik | Tambah ke koleksi (201; duplikat 409; bukan pemilik 403) |
| DELETE | /api/users/{id}/collection/{media_id} | Login + pemilik | Hapus dari koleksi (204; tidak ada 404; bukan pemilik 403) |
| GET | /api/studio/media | Creator | Daftar konten (Studio) |
| GET | /api/studio/media/{id} | Creator | Detail konten |
| POST | /api/studio/media | Creator | Tambah konten + cover (201) |
| PUT | /api/studio/media/{id} | Creator | Ubah konten / ganti cover |
| DELETE | /api/studio/media/{id} | Creator | Hapus konten + file cover-nya (204) |

Kirim token di header: `Authorization: Bearer <token>`.

### Upload cover

- Field `cover` (multipart/form-data) di Creator Studio store/update.
- Validasi: gambar `jpg/jpeg/png/webp`, maks 10 MB (422 bila salah tipe/ukuran).
- Disimpan di disk `public`, folder `covers/`; database hanya menyimpan path
  (`cover_path`). Respons menampilkan `cover_url`, contoh:
  `http://127.0.0.1:8000/storage/covers/xxxx.jpg`.
- Ganti cover: file lama dihapus. Simpan database gagal: file yang baru
  diunggah ikut dihapus (rollback). Hapus media: file cover ikut dihapus.
- Update multipart di Postman memakai `POST` + field `_method=PUT` (lihat
  collection Modul 5).

### CORS

`config/cors.php` sudah ada di branch ini (tidak perlu `config:publish cors`
lagi). Origin frontend default `http://localhost:5173` (Vite); ubah lewat
`CORS_ALLOWED_ORIGINS` di `.env` bila frontend jalan di port lain. Tanpa
frontend terpisah, konfigurasi ini tidak berpengaruh pada pengujian Postman.

### Pengujian (Postman)

Collection: `FlipPlay-modul5.postman_collection.json` (26 request, jalankan
berurutan dari atas). Auth memakai *inherit auth from parent*: token diisi
otomatis oleh request login ke variabel collection `{{token}}`.

Urutan pengujian: register → login creator → me tanpa token (401) → me (200)
→ `/api/auth/me` (200) → token invalid (401) → media publik → tulis tanpa
token (401) → tulis sebagai creator → koleksi (201/409) → login user →
koleksi orang lain (403) → Studio sebagai user (403) → login creator lagi →
Studio CRUD → upload cover (201) → `cover_url` publik → cover salah tipe
(422) → update cover → destroy (204) → logout → me sesudah logout (401).

Collection Modul 4 (`FlipPlay.postman_collection.json`, 17 request) tetap ada
dan tetap jalan untuk endpoint publik — kecuali request tulis media dan
koleksi yang kini butuh token (Modul 5).

### Struktur (tambahan Modul 5)

```
app/Http/Controllers/AuthController.php     register/login/me/logout (JWT)
app/Http/Controllers/StudioController.php   CRUD Creator Studio + upload cover
app/Http/Requests/RegisterRequest.php       validasi register (pesan Inggris, modul)
app/Http/Requests/LoginRequest.php          validasi login (pesan Inggris, modul)
app/Http/Requests/StoreStudioMediaRequest.php   validasi store Studio (+ cover)
app/Http/Requests/UpdateStudioMediaRequest.php  validasi update Studio (+ cover)
app/Http/Middleware/RoleMiddleware.php      otorisasi role (alias: role)
app/Models/User.php                         JWTSubject + role (klaim token)
app/Models/Media.php                        + cover_path (fillable)
app/Http/Resources/MediaResource.php        + cover_path, cover_url
app/Http/Resources/UserResource.php         + role
config/auth.php                             guard api driver jwt
config/cors.php                             CORS (origin frontend Vite)
bootstrap/app.php                           alias role + 401 JSON Unauthenticated
database/migrations/2026_12_03_140000_add_role_to_users_table.php
database/migrations/2026_12_03_140001_add_cover_path_to_media_table.php
database/seeders/UserSeeder.php             Irwand creator, Vio user
routes/api.php                              public / protected / studio
FlipPlay-modul5.postman_collection.json     26 request pengujian demo
```

### Checklist ketentuan demo (modul hal. 38)

1. Lanjutan API FlipPlay Modul 4 — ya
2. JWT untuk autentikasi — ya (`tymon/jwt-auth`)
3. Endpoint register, login, logout, `/api/me` — ya (+ `/api/auth/me`)
4. Middleware authentication DAN authorization — ya (`auth:api` + `role:creator`
   + cek pemilik koleksi)
5. Public route dan protected route — ya (baca media publik; tulis + koleksi
   + me + Studio protected)
6. Minimal 2 role (user, creator) dengan pembatasan — ya
7. Creator Studio hanya role sesuai + CRUD konten — ya (`/api/studio/media`)
8. File upload di salah satu resource — ya (cover media di Studio)
9. Validasi tipe dan ukuran file — ya (image jpg/jpeg/png/webp, maks 10 MB)
10. File terunggah bisa diakses via URL publik — ya (`cover_url` via `storage:link`)
11. Pengujian Postman Bearer — ya (26 request, collection Modul 5)
12. CORS bila client-API beda origin — ya (`config/cors.php`, origin Vite)

---

## Demo Modul 6 — Integrasi Frontend, Dokumentasi & Deployment

Demo ini melanjutkan API FlipPlay Modul 5 dengan frontend JavaScript murni di
folder `frontend/` (HTML, CSS, JS tanpa build tool). Frontend terhubung ke
REST API yang sama: katalog publik, register/login JWT, Creator Studio sesuai
role, dan upload cover memakai FormData.

### Cara menjalankan

Backend (terminal 1):

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

Frontend (terminal 2, dari folder `frontend/`):

```bash
php -S 127.0.0.1:5500
```

Lalu buka `http://127.0.0.1:5500`. Alternatif: buka folder `frontend/` dengan
Live Server di VS Code (port 5500 juga).

Catatan:

- Base URL API terpusat di satu variabel `API_BASE_URL` di awal
  `frontend/app.js` (`http://127.0.0.1:8000/api`). Bila backend pindah alamat,
  ubah di situ saja.
- Origin frontend `http://127.0.0.1:5500`, `http://localhost:5500`, dan Vite
  `http://localhost:5173` sudah diizinkan di `config/cors.php` /
  `CORS_ALLOWED_ORIGINS`. Sesudah mengubah `.env`, jalankan
  `php artisan config:clear`.
- Token JWT disimpan di `localStorage` (kunci `flipplay_token`) dan dilampirkan
  sebagai header `Authorization: Bearer <token>` pada request protected.
  Logout memanggil `POST /api/auth/logout` dulu, baru token dihapus.
- Semua konten dari pengguna dirender dengan `textContent`, bukan `innerHTML`.
- Upload cover memakai `FormData` tanpa header `Content-Type` manual; update
  dengan file memakai POST + field `_method=PUT` (method spoofing Laravel).

### Akun demo (dari seeder)

| Email | Password | Role |
| --- | --- | --- |
| irwand@flipplay.test | password | creator |
| vio@flipplay.test | password | user |

Register dari frontend selalu membuat role `user`; Creator Studio hanya
muncul sesudah login sebagai creator, dan API tetap menolak role lain (403).

### Dokumentasi endpoint API

| Method | Endpoint | Auth | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| POST | /api/auth/register | Tidak | - | Daftar pengguna baru, role user (201) |
| POST | /api/auth/login | Tidak | - | Login, mengembalikan user + token JWT |
| GET | /api/auth/me | Bearer | user, creator | Profil pengguna yang sedang login |
| GET | /api/me | Bearer | user, creator | Sama dengan /api/auth/me |
| POST | /api/auth/logout | Bearer | user, creator | Matikan token (blacklist) |
| GET | /api/media | Tidak | - | Katalog media, filter title/genre, pagination 10 |
| GET | /api/media/{id} | Tidak | - | Detail media + cover_url |
| POST | /api/media | Bearer | user, creator | Tambah media (201) |
| PUT/PATCH | /api/media/{id} | Bearer | user, creator | Ubah media |
| DELETE | /api/media/{id} | Bearer | user, creator | Hapus media (204) |
| GET | /api/users | Tidak | - | Daftar pengguna + jumlah koleksi |
| GET | /api/users/{id} | Tidak | - | Detail pengguna + koleksi |
| POST | /api/users/{id}/collection | Bearer | pemilik | Tambah media ke koleksi (201, duplikat 409) |
| DELETE | /api/users/{id}/collection/{media_id} | Bearer | pemilik | Hapus dari koleksi (204) |
| GET | /api/studio/media | Bearer | creator | Daftar konten Creator Studio |
| GET | /api/studio/media/{id} | Bearer | creator | Detail konten |
| POST | /api/studio/media | Bearer | creator | Tambah konten + upload cover FormData (201) |
| PUT | /api/studio/media/{id} | Bearer | creator | Ubah konten / ganti cover (multipart: POST + _method=PUT) |
| DELETE | /api/studio/media/{id} | Bearer | creator | Hapus konten + file cover (204) |

Tanpa token / token invalid: 401. Role tidak sesuai: 403. Validasi gagal:
422 dengan pesan error per field. Data tidak ditemukan: 404.

### Pengujian

- Postman Collection: `FlipPlay-modul6.postman_collection.json` (lanjutan
  collection Modul 5, 26 request berurutan: register, login, me, katalog,
  koleksi, Studio sebagai user 403, Studio CRUD + upload cover, logout,
  me sesudah logout 401).
- Alur frontend: daftar akun baru (role user, Studio tidak muncul), masuk
  sebagai creator (Studio muncul), tambah konten + cover dari form, konten
  tampil di katalog dengan cover dari `cover_url`, keluar, lalu aksi
  protected ditolak.

### Checklist ketentuan demo Modul 6

1. Lanjutan API FlipPlay Modul 5, bukan proyek baru — ya
2. Halaman register dan login — ya (`frontend/`)
3. Token JWT disimpan sesudah login — ya (`localStorage`)
4. Logout memanggil endpoint lalu menghapus token — ya
5. Token dilampirkan pada request protected — ya (header Bearer)
6. Creator Studio menyesuaikan role, tersembunyi untuk user/tamu — ya
7. Form upload file memakai FormData — ya (cover di Studio)
8. File unggahan tampil melalui URL dari API — ya (`cover_url`)
9. Loading state pada proses ambil/kirim data — ya
10. Pesan error termasuk validasi per field — ya (422 per field)
11. Base URL API terpusat — ya (`API_BASE_URL` di `frontend/app.js`)
12. README.md — ya (bagian ini)
13. .env.example — ya (termasuk JWT dan CORS)
14. Dokumentasi endpoint method/endpoint/Auth/Role/deskripsi — ya (tabel di atas)
15. Postman Collection — ya (`FlipPlay-modul6.postman_collection.json`)
16. Deployment — opsional/nilai tambah, belum dilakukan


## Keadaan akhir demo (24 Desember 2026)

- Frontend `frontend/` terhubung ke API Laravel lewat satu konstanta `API_BASE_URL` di `frontend/app.js`.
- Login menyimpan JWT di `localStorage` (`flipplay_token`), token dilampirkan sebagai `Authorization: Bearer`, logout memanggil `POST /api/auth/logout` lalu menghapus token.
- Creator Studio hanya tampil untuk role `creator`; user mendapat 403 dan tamu 401 dari API.
- Creator hanya dapat mengubah dan menghapus konten miliknya sendiri (`media.user_id`); konten creator lain ditolak 403.
- Katalog dan Creator Studio diurutkan dari yang terbaru, sehingga konten yang baru ditambah langsung tampil di depan.
- Upload cover memakai `FormData`, cover ditampilkan lewat `cover_url` publik dari API.
- Cover katalog yang kosong dilengkapi dari API publik TVmaze (anime/drama) dan Kitsu (manga/light novel); data katalog sendiri tetap dari API FlipPlay.
- Dokumentasi endpoint lengkap dengan Auth dan Role ada pada tabel di atas; koleksi Postman yang dipakai `FlipPlay-modul6.postman_collection.json`.
- Menjalankan lokal: nyalakan Laragon, backend `php artisan serve --host=127.0.0.1 --port=8000`, frontend `python -m http.server 5500` di folder `frontend/`.
