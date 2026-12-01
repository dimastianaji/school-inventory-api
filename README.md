# School Inventory API

RESTful API untuk mendukung pengelolaan inventaris sekolah. Aplikasi menyediakan autentikasi dan otorisasi pengguna, manajemen kategori dan barang, peminjaman dan pengembalian barang, pencatatan aktivitas, serta integrasi aktivitas dari sistem eksternal.

Aplikasi dikembangkan menggunakan Node.js, Express.js, dan MongoDB dengan Mongoose sebagai ODM. Sistem menggunakan JSON Web Token (JWT) untuk autentikasi, pembatasan akses berdasarkan role, validasi input, serta dokumentasi API interaktif melalui Swagger UI.

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi](#teknologi)
- [Struktur Proyek](#struktur-proyek)
- [Persyaratan Sistem](#persyaratan-sistem)
- [Instalasi dan Konfigurasi](#instalasi-dan-konfigurasi)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Dokumentasi API](#dokumentasi-api)
- [Pengujian](#pengujian)
- [Keamanan](#keamanan)
- [Penanganan Masalah](#penanganan-masalah)

## Fitur Utama

### 1. Autentikasi dan Otorisasi

- Registrasi dan login pengguna menggunakan email dan password.
- Autentikasi endpoint terproteksi menggunakan JWT.
- Pembatasan hak akses berdasarkan role `admin` dan `user`.
- Password di-hash menggunakan `bcryptjs`.
- Validasi input pada proses registrasi dan login.

### 2. Manajemen Kategori

- Melihat daftar dan detail kategori.
- Membuat dan memperbarui kategori.
- Mengarsipkan kategori (soft archive).
- Mencatat informasi pembuat dan pengubah data.

### 3. Manajemen Barang

- Melihat daftar dan detail barang inventaris.
- Membuat, memperbarui, dan mengarsipkan data barang.
- Menghubungkan barang dengan kategori.
- Menyimpan jumlah stok, kondisi, dan lokasi barang.
- Mendukung pencarian, filter, pengurutan, dan pagination sesuai parameter yang tersedia pada endpoint.
- Mencatat aktivitas perubahan data.

Kondisi barang yang tersedia pada model adalah `good`, `damaged`, dan `under_maintenance`.

### 4. Peminjaman dan Pengembalian

- Pengguna dapat mengajukan peminjaman barang.
- Admin dapat melihat seluruh data peminjaman serta menyetujui atau menolak pengajuan.
- Pengguna dapat mengajukan pengembalian barang.
- Admin dapat melihat data pengembalian serta menyetujui atau menolak pengajuan pengembalian.
- Proses persetujuan peminjaman memeriksa ketersediaan stok.
- Stok barang diperbarui melalui proses persetujuan peminjaman dan pengembalian.

Status peminjaman pada model `Loan` adalah:

- `pending`
- `approved`
- `rejected`
- `borrowed`
- `returned`
- `overdue`

Status proses pengembalian pada model `Loan` adalah:

- `not_requested`
- `pending`
- `approved`
- `rejected`

**Catatan implementasi:** endpoint pengembalian yang tersedia dikelola melalui data peminjaman (`Loan`) dan field pengembalian pada model tersebut. Model `Return.js` juga tersedia di direktori `model`, tetapi tidak digunakan oleh alur controller/service pengembalian yang diperiksa pada versi source ini.

### 5. Activity Log

Mencatat aktivitas sistem seperti registrasi, login, logout, pembuatan, pembaruan, penghapusan, persetujuan, penolakan, pengembalian, dan verifikasi. Daftar activity log dapat diakses oleh admin melalui endpoint yang tersedia.

### 6. Integrasi External API

Menyediakan endpoint untuk menerima aktivitas dari sistem eksternal. Endpoint ini dilindungi menggunakan API Key melalui header `x-api-key`.

### 7. Validasi dan Penanganan Error

- Validasi request menggunakan `express-validator`.
- Middleware autentikasi dan otorisasi.
- Logging request.
- Penanganan route yang tidak ditemukan.
- Penanganan error secara terpusat.
- Utilitas `AppError` dan `catchAsync`.

### 8. Dokumentasi API

Dokumentasi interaktif dibuat menggunakan Swagger UI dan OpenAPI. Dokumentasi mencakup kelompok endpoint, metode HTTP, parameter, request body, dan skema autentikasi yang didefinisikan pada route.

## Teknologi

| Teknologi | Kegunaan |
|---|---|
| Node.js | Runtime JavaScript sisi server |
| Express.js | Framework REST API |
| MongoDB | Basis data dokumen |
| Mongoose | ODM untuk MongoDB |
| JSON Web Token | Autentikasi token |
| bcryptjs | Hashing dan verifikasi password |
| dotenv | Memuat environment variable |
| express-validator | Validasi request |
| Helmet | HTTP security headers |
| CORS | Pengaturan Cross-Origin Resource Sharing |
| Morgan | HTTP request logging |
| swagger-jsdoc | Pembuatan spesifikasi OpenAPI dari anotasi kode |
| swagger-ui-express | Penyajian Swagger UI |
| Jest | Pengujian otomatis |
| Supertest | Pengujian HTTP pada aplikasi Express |
| Nodemon | Restart server otomatis selama pengembangan |

## Struktur Proyek

```text
school-inventory-api/
├── config/
│   ├── database.js
│   └── swagger.js
├── controller/
│   ├── activityLogController.js
│   ├── authController.js
│   ├── categoryController.js
│   ├── externalActivityController.js
│   ├── itemController.js
│   └── loanController.js
├── middleware/
│   ├── apiKeyAuth.js
│   ├── auth.js
│   ├── errorHandler.js
│   ├── logger.js
│   └── notFound.js
├── model/
│   ├── ActivityLog.js
│   ├── Category.js
│   ├── Item.js
│   ├── Loan.js
│   ├── Return.js
│   └── User.js
├── route/
│   ├── activityLogRoutes.js
│   ├── authRoutes.js
│   ├── categoryRoutes.js
│   ├── externalActivityRoutes.js
│   ├── itemRoutes.js
│   └── loanRoutes.js
├── service/
│   ├── activityLogService.js
│   ├── itemService.js
│   └── loanService.js
├── test/
│   ├── app.test.js
│   ├── auth.test.js
│   └── category.test.js
├── util/
│   ├── AppError.js
│   └── catchAsync.js
├── validator/
│   ├── activityLogValidator.js
│   ├── authValidator.js
│   ├── categoryValidator.js
│   ├── itemValidator.js
│   └── loanValidator.js
├── .env.example
├── .gitignore
├── app.js
├── index.js
├── package.json
├── package-lock.json
└── README.md
```

### Penjelasan Direktori

| Direktori/File | Deskripsi |
|---|---|
| `index.js` | Memuat environment, menghubungkan database, dan menjalankan server. |
| `app.js` | Menginisialisasi Express, middleware global, Swagger UI, dan route API. |
| `config/` | Konfigurasi koneksi database dan Swagger. |
| `controller/` | Menangani request dan response untuk setiap modul. |
| `middleware/` | Autentikasi, API Key, logging, not found, dan error handling. |
| `model/` | Schema dan model MongoDB menggunakan Mongoose. |
| `route/` | Definisi endpoint dan middleware yang digunakan. |
| `service/` | Layanan pendukung, termasuk proses peminjaman dan activity log. |
| `validator/` | Aturan validasi request. |
| `util/` | Utilitas error dan penanganan fungsi asynchronous. |
| `test/` | Pengujian otomatis menggunakan Jest dan Supertest. |

## Persyaratan Sistem

- Node.js dan npm.
- MongoDB lokal atau MongoDB Atlas.
- Git untuk clone repository.
- Postman (opsional) untuk pengujian API manual.

## Instalasi dan Konfigurasi

### 1. Clone Repository

```bash
git clone https://github.com/dimastianaji/school-inventory-api.git
cd school-inventory-api
```

### 2. Instal Dependensi

```bash
npm install
```

### 3. Buat File Environment

Buat file `.env` pada direktori utama proyek dengan mengacu pada `.env.example`.

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
EXTERNAL_API_KEY=your_external_api_key
```

Sesuaikan setiap nilai dengan lingkungan yang digunakan.

| Variabel | Fungsi |
|---|---|
| `PORT` | Port server. Jika tidak diisi, aplikasi menggunakan port `3000`. |
| `MONGO_URI` | Connection string untuk MongoDB. |
| `JWT_SECRET` | Secret untuk menandatangani dan memverifikasi JWT. |
| `JWT_EXPIRES_IN` | Masa berlaku JWT; contoh pada `.env.example` adalah `7d`. |
| `EXTERNAL_API_KEY` | API Key untuk endpoint integrasi eksternal. |

**Penting:** Nama variabel di atas mengikuti `.env.example` dan source code proyek. Jangan mengunggah file `.env` atau membagikan secret, API Key, dan kredensial database.

### 4. Pastikan Database Dapat Diakses

Pastikan MongoDB lokal berjalan atau database MongoDB Atlas dapat diakses menggunakan connection string pada `MONGO_URI`.

## Menjalankan Aplikasi

Mode pengembangan:

```bash
npm run dev
```

Mode normal:

```bash
npm start
```

Aplikasi menghubungkan database sebelum menjalankan server. Secara default, server menggunakan port `3000`.

Root endpoint:

```text
http://localhost:3000/
```

## Dokumentasi API

Setelah server berjalan, buka Swagger UI:

```text
http://localhost:3000/api-docs
```

Base URL API lokal:

```text
http://localhost:3000/api
```

### Kelompok Endpoint

| Prefix | Fungsi |
|---|---|
| `/api/auth` | Registrasi, login, dan autentikasi pengguna |
| `/api/categories` | Pengelolaan kategori |
| `/api/items` | Pengelolaan barang inventaris |
| `/api/loans` | Peminjaman dan pengembalian barang |
| `/api/external` | Penerimaan aktivitas dari sistem eksternal |
| `/api/activity-logs` | Pemantauan activity log |

Terdapat 30 endpoint yang didefinisikan pada enam kelompok route tersebut. Rincian metode, path, parameter, request body, dan respons dapat dilihat langsung melalui Swagger UI.

### Autentikasi JWT

Untuk endpoint yang memerlukan autentikasi:

1. Lakukan login melalui `POST /api/auth/login`.
2. Ambil token JWT dari respons.
3. Kirim token melalui header berikut:

```http
Authorization: Bearer <JWT_TOKEN>
```

4. Pada Swagger UI, gunakan tombol **Authorize** untuk memasukkan token sebelum mencoba endpoint terproteksi.

### Autentikasi API Key

Endpoint `POST /api/external/activity` memerlukan header:

```http
x-api-key: <EXTERNAL_API_KEY>
```

Nilainya harus sesuai dengan konfigurasi `EXTERNAL_API_KEY`.

## Pengujian

Proyek menyediakan pengujian otomatis menggunakan Jest dan Supertest. Pengujian manual dapat dilakukan melalui Swagger UI atau Postman.

### 1. Pengujian Otomatis

Jalankan seluruh test suite:

```bash
npm test
```

Script tersebut menjalankan:

```bash
jest --runInBand
```

Opsi `--runInBand` menjalankan test suite secara berurutan dalam satu proses.

File pengujian yang tersedia:

| File | Cakupan |
|---|---|
| `test/app.test.js` | Pengujian root endpoint aplikasi. |
| `test/auth.test.js` | Registrasi, login, validasi, profil pengguna, dan pembatasan akses autentikasi/role. |
| `test/category.test.js` | Daftar, detail, pembuatan, pembaruan, pengarsipan kategori, validasi, dan pembatasan role. |

### 2. Konfigurasi Database untuk Test

Test autentikasi dan kategori menggunakan environment variable `MONGO_TEST_URI`. Variabel ini belum dicantumkan pada `.env.example`.

Sebelum menjalankan test yang membutuhkan database, siapkan `MONGO_TEST_URI` pada environment pengujian dan arahkan ke database khusus test. Jangan gunakan database produksi sebagai database pengujian.

### 3. Pengujian Manual

Pengujian manual melalui Swagger UI atau Postman dapat digunakan untuk memeriksa endpoint dan skenario yang belum tercakup oleh test otomatis, misalnya:

- Operasi kategori dan barang.
- Pencarian, filter, sorting, dan pagination barang.
- Pengajuan dan persetujuan peminjaman.
- Pengajuan dan verifikasi pengembalian.
- Pembaruan stok.
- Activity log.
- Autentikasi API Key.
- Validasi request dan respons error.

Cakupan pengujian manual mengikuti skenario yang dijalankan oleh penguji.

## Keamanan

Aspek keamanan yang diterapkan meliputi:

- Hashing password menggunakan `bcryptjs`.
- Autentikasi JWT.
- Pembatasan akses berdasarkan role.
- Validasi input menggunakan `express-validator`.
- Helmet untuk HTTP security headers.
- CORS.
- API Key pada endpoint eksternal.
- Error handling terpusat.
- Environment variable untuk konfigurasi sensitif.
- `.gitignore` untuk mengecualikan file environment dan direktori dependensi dari version control.

Praktik yang dianjurkan:

- Gunakan secret yang kuat dan berbeda untuk setiap lingkungan.
- Jangan commit file `.env`.
- Jangan membagikan JWT, API Key, atau kredensial database.
- Gunakan database terpisah untuk pengujian.
- Hindari menampilkan token atau kredensial asli pada screenshot dokumentasi.

## Penanganan Masalah

### Koneksi MongoDB Gagal

- Periksa nilai `MONGO_URI`.
- Pastikan MongoDB lokal berjalan atau MongoDB Atlas dapat dijangkau.
- Periksa kredensial dan izin akses database.
- Pastikan koneksi jaringan tersedia.

### Environment Variable Tidak Terbaca

- Pastikan file `.env` berada di root proyek.
- Periksa ejaan nama variabel.
- Pastikan nilai variabel sesuai dengan `.env.example`.

### Server Tidak Berjalan

- Jalankan `npm install`.
- Periksa pesan error pada terminal.
- Pastikan port yang digunakan tidak sedang ditempati proses lain.

### Pengujian Otomatis Gagal

- Pastikan dependensi telah terpasang.
- Siapkan `MONGO_TEST_URI` untuk test yang membutuhkan database.
- Periksa pesan error Jest dan koneksi database test.

### Gagal Mengakses Endpoint

- Pastikan server telah berjalan.
- Periksa URL dan HTTP method.
- Pastikan request body sesuai dengan validator.
- Periksa token JWT dan role pengguna.
- Sertakan `x-api-key` untuk endpoint eksternal.

## Penutup

School Inventory API merupakan backend REST API untuk mendukung pengelolaan inventaris sekolah. Aplikasi menyediakan manajemen pengguna, kategori, barang, peminjaman dan pengembalian, pencatatan aktivitas, serta integrasi aktivitas eksternal.

README ini menjadi panduan awal untuk instalasi, konfigurasi, menjalankan aplikasi, mengakses dokumentasi API, dan menjalankan pengujian. Detail teknis endpoint dapat diperiksa melalui Swagger UI dan source code pada repository.

---

**School Inventory API**  
*Backend REST API for School Inventory Management.*
