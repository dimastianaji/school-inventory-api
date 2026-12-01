# School Inventory API

RESTful API untuk mengelola inventaris sekolah yang menyediakan fitur autentikasi dan otorisasi pengguna, manajemen kategori barang, manajemen inventaris, peminjaman dan pengembalian barang, pencatatan aktivitas, serta pencarian dan pengelolaan data inventaris.

Aplikasi ini dikembangkan menggunakan Node.js, Express.js, dan MongoDB dengan Mongoose sebagai ODM. Sistem menerapkan autentikasi berbasis JSON Web Token (JWT), pembatasan akses berdasarkan peran pengguna, validasi input, serta dokumentasi API interaktif menggunakan Swagger UI.

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Struktur Proyek](#struktur-proyek)
- [Penjelasan Direktori dan File](#penjelasan-direktori-dan-file)
- [Persyaratan Sistem](#persyaratan-sistem)
- [Instalasi](#instalasi)
- [Konfigurasi Environment Variable](#konfigurasi-environment-variable)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Dokumentasi API](#dokumentasi-api)
- [Pengujian](#pengujian)
- [Keamanan](#keamanan)
- [Penanganan Masalah](#penanganan-masalah)

## Fitur Utama

### 1. Autentikasi dan Otorisasi

- Registrasi pengguna baru.
- Login menggunakan email dan password.
- Autentikasi berbasis JSON Web Token (JWT).
- Pembatasan akses endpoint berdasarkan autentikasi dan peran pengguna.
- Pengelolaan hak akses berdasarkan role `admin` dan `user`.
- Password disimpan menggunakan mekanisme hashing dengan bcryptjs.
- Validasi input pada proses autentikasi.

### 2. Manajemen Category

- Membuat kategori barang baru.
- Melihat daftar kategori.
- Melihat detail kategori.
- Memperbarui informasi kategori.
- Mengarsipkan kategori.
- Pengelolaan data berdasarkan status arsip.

### 3. Manajemen Item

- Menambahkan barang inventaris baru.
- Melihat daftar barang inventaris.
- Melihat detail barang berdasarkan ID.
- Memperbarui informasi barang.
- Mengarsipkan barang.
- Menghubungkan barang dengan kategori.
- Mengelola informasi jumlah dan kondisi barang.
- Melakukan pencarian berdasarkan kata kunci.
- Melakukan filtering berdasarkan parameter yang didukung.
- Mengurutkan data berdasarkan kolom yang didukung.
- Menampilkan data menggunakan pagination.
- Mencatat aktivitas perubahan data barang melalui Activity Log.

### 4. Manajemen Loan

Menyediakan fitur pengelolaan peminjaman barang inventaris dengan alur persetujuan.

- Membuat permintaan peminjaman barang.
- Melihat daftar peminjaman.
- Melihat detail peminjaman.
- Menyetujui permintaan peminjaman.
- Menolak permintaan peminjaman.
- Mengelola status peminjaman.
- Memperbarui jumlah stok barang ketika peminjaman disetujui.
- Melakukan validasi ketersediaan stok sebelum persetujuan peminjaman.

Status peminjaman meliputi:

- `pending`
- `approved`
- `rejected`
- `returned`

### 5. Manajemen Return

Menyediakan fitur pengelolaan pengembalian barang yang telah dipinjam.

- Mengelola proses pengembalian barang.
- Memvalidasi data pengembalian.
- Memperbarui jumlah stok setelah pengembalian diproses.
- Mencatat informasi pengembalian.
- Mencegah pemrosesan pengembalian yang tidak sesuai dengan status peminjaman.

### 6. Activity Log

Mencatat aktivitas yang terjadi di dalam aplikasi melalui layanan Activity Log.

Aktivitas yang dicatat meliputi:

- Registrasi pengguna.
- Login dan logout.
- Pembuatan data.
- Pembaruan data.
- Penghapusan atau pengarsipan data.
- Persetujuan peminjaman.
- Penolakan peminjaman.
- Pengembalian barang.
- Verifikasi aktivitas melalui mekanisme yang tersedia.

Activity Log digunakan untuk membantu proses pemantauan dan penelusuran aktivitas pengguna di dalam sistem.

### 7. External API Integration

Menyediakan endpoint eksternal untuk menerima aktivitas melalui mekanisme autentikasi API Key.

- Melindungi endpoint eksternal menggunakan API Key.
- Memvalidasi API Key sebelum memproses request.
- Mendukung pencatatan aktivitas dari sumber eksternal sesuai implementasi aplikasi.

### 8. Validasi dan Penanganan Error

- Validasi input menggunakan `express-validator`.
- Middleware untuk autentikasi dan otorisasi.
- Middleware untuk mencatat HTTP request.
- Penanganan error secara terpusat.
- Penanganan endpoint yang tidak ditemukan.
- Penggunaan custom error handler.
- Penanganan operasi asynchronous menggunakan `catchAsync`.

### 9. Dokumentasi API

Dokumentasi API interaktif menggunakan Swagger UI untuk melihat spesifikasi endpoint, metode HTTP, parameter, request body, autentikasi, dan respons API.

## Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| Node.js | Runtime JavaScript untuk menjalankan aplikasi server |
| Express.js | Framework untuk membangun REST API |
| MongoDB | Basis data NoSQL |
| Mongoose | ODM untuk pemodelan dan interaksi dengan MongoDB |
| JSON Web Token (JWT) | Autentikasi berbasis token |
| bcryptjs | Hashing password |
| dotenv | Pengelolaan environment variable |
| express-validator | Validasi input request |
| Helmet | Pengamanan HTTP response headers |
| CORS | Pengaturan Cross-Origin Resource Sharing |
| Morgan | HTTP request logging |
| swagger-jsdoc | Pembuatan spesifikasi OpenAPI dari dokumentasi kode |
| swagger-ui-express | Penyajian dokumentasi API interaktif |
| Jest | Framework pengujian otomatis |
| Supertest | Pengujian HTTP pada aplikasi Express |
| Nodemon | Menjalankan ulang server secara otomatis selama pengembangan |

## Struktur Proyek

```text
school-inventory-api/
├── config/
│   ├── database.js
│   └── swagger.js
├── controller/
│   ├── authController.js
│   ├── categoryController.js
│   ├── itemController.js
│   ├── loanController.js
│   ├── activityLogController.js
│   └── externalActivityController.js
├── middleware/
│   ├── logger.js
│   ├── notFound.js
│   ├── errorHandler.js
│   ├── protect.js
│   ├── restrictTo.js
│   └── ...
├── model/
│   ├── User.js
│   ├── Category.js
│   ├── Item.js
│   ├── Loan.js
│   ├── Return.js
│   └── ActivityLog.js
├── service/
│   └── activityLogService.js
├── route/
│   ├── authRoutes.js
│   ├── categoryRoutes.js
│   ├── itemRoutes.js
│   ├── loanRoutes.js
│   ├── activityLogRoutes.js
│   └── externalActivityRoutes.js
├── validator/
│   ├── authValidator.js
│   ├── categoryValidator.js
│   ├── itemValidator.js
│   ├── loanValidator.js
│   └── activityLogValidator.js
├── util/
│   ├── AppError.js
│   └── catchAsync.js
├── .env.example
├── .gitignore
├── app.js
├── index.js
├── package.json
├── package-lock.json
└── README.md
```

*Catatan: Struktur di atas merupakan gambaran direktori utama proyek. File pendukung lainnya dapat disesuaikan dengan struktur aktual repository.*

### Penjelasan Direktori dan File

| Direktori/File | Deskripsi |
|---|---|
| `index.js` | Memuat konfigurasi environment, menghubungkan database, dan menjalankan server. |
| `app.js` | Menginisialisasi Express, middleware, route, dan Swagger UI. |
| `config/` | Menyimpan konfigurasi database dan dokumentasi API. |
| `controller/` | Menangani logika aplikasi untuk setiap modul. |
| `middleware/` | Menangani autentikasi, otorisasi, logging, dan error handling. |
| `model/` | Mendefinisikan model data MongoDB menggunakan Mongoose. |
| `service/` | Menyediakan layanan pendukung, termasuk pencatatan aktivitas. |
| `route/` | Mendefinisikan endpoint API dan menghubungkannya dengan controller. |
| `validator/` | Menangani validasi input request. |
| `util/` | Menyediakan utilitas penanganan error dan fungsi asynchronous. |
| `.env.example` | Menyediakan contoh konfigurasi environment variable. |
| `.gitignore` | Menentukan file dan direktori yang tidak disertakan dalam Git. |
| `package.json` | Menyimpan metadata proyek, scripts, dan dependensi. |
| `package-lock.json` | Mengunci versi dependensi untuk instalasi yang konsisten. |

## Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan perangkat telah memiliki:

- Node.js.
- npm (Node Package Manager).
- MongoDB lokal atau akun MongoDB Atlas.
- Git.
- Postman untuk pengujian API secara manual.

## Instalasi

### 1. Clone Repository

Clone repository proyek dari GitHub:

```bash
git clone https://github.com/dimastianaji/school-inventory-api.git
```

Masuk ke direktori proyek:

```bash
cd school-inventory-api
```

### 2. Instal Dependensi

Jalankan perintah berikut di direktori utama proyek:

```bash
npm install
```

Perintah ini akan menginstal seluruh dependensi yang tercantum dalam `package.json`.

### 3. Konfigurasi Environment Variable

Buat file `.env` pada direktori utama proyek.

Salin konfigurasi dari `.env.example`, kemudian sesuaikan nilainya dengan konfigurasi database dan kebutuhan aplikasi.

Contoh konfigurasi:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
EXTERNAL_API_KEY=your_external_api_key
```

Ganti setiap placeholder dengan nilai konfigurasi yang sesuai.

### Keterangan Environment Variable

| Variabel | Fungsi |
|---|---|
| `PORT` | Menentukan port yang digunakan oleh server aplikasi. |
| `MONGODB_URI` | Connection string untuk menghubungkan aplikasi ke MongoDB. |
| `JWT_SECRET` | Secret untuk menandatangani dan memverifikasi token JWT. |
| `JWT_EXPIRES_IN` | Mengatur masa berlaku token JWT. |
| `EXTERNAL_API_KEY` | Kunci autentikasi untuk mengakses endpoint eksternal. |

**Penting:** Sesuaikan nama variabel dengan file `.env.example` dan konfigurasi yang digunakan oleh aplikasi. Jangan memasukkan kredensial asli ke dalam dokumentasi atau mengunggah file `.env` ke repository GitHub.

### 4. Pastikan Database Dapat Diakses

Pastikan MongoDB lokal sedang berjalan atau koneksi MongoDB Atlas dapat diakses menggunakan connection string yang telah dikonfigurasi.

Aplikasi akan mencoba menghubungkan database sebelum menjalankan server.

## Menjalankan Aplikasi

### Mode Pengembangan

Jalankan aplikasi menggunakan Nodemon:

```bash
npm run dev
```

Nodemon akan menjalankan ulang aplikasi ketika mendeteksi perubahan file yang dipantau.

### Mode Normal

Jalankan aplikasi menggunakan Node.js:

```bash
npm start
```

Secara default, server menggunakan port `3000` apabila variabel `PORT` tidak ditentukan.

Jika server berjalan dengan baik, aplikasi akan menampilkan informasi mengenai koneksi database dan status server melalui terminal.

## Dokumentasi API

Setelah aplikasi berhasil dijalankan, buka Swagger UI melalui browser:

**http://localhost:3000/api-docs**

Swagger UI digunakan untuk melihat spesifikasi endpoint API dan mencoba request yang tersedia.

### Kelompok Endpoint API

| Prefix | Fungsi |
|---|---|
| `/api/auth` | Registrasi dan autentikasi pengguna |
| `/api/categories` | Pengelolaan kategori barang |
| `/api/items` | Pengelolaan inventaris barang |
| `/api/loans` | Pengelolaan peminjaman dan pengembalian barang |
| `/api/activity-logs` | Pengelolaan dan pemantauan Activity Log |
| `/api/external` | Integrasi aktivitas melalui endpoint eksternal |

### Autentikasi API

Beberapa endpoint memerlukan autentikasi menggunakan JWT.

Untuk mengakses endpoint yang dilindungi:

1. Lakukan login melalui endpoint autentikasi.
2. Salin token JWT yang diperoleh dari respons login.
3. Buka Swagger UI.
4. Klik tombol **Authorize**.
5. Masukkan token sesuai skema Bearer Authentication.
6. Jalankan endpoint yang memerlukan autentikasi.

Endpoint eksternal yang menggunakan API Key harus menyertakan header autentikasi `x-api-key` dengan nilai yang sesuai konfigurasi aplikasi.

Detail metode HTTP, parameter, request body, respons, dan persyaratan autentikasi dapat dilihat melalui dokumentasi Swagger.

## Pengujian

Pengujian aplikasi dilakukan menggunakan dua pendekatan:

1. Pengujian manual menggunakan Postman.
2. Pengujian otomatis menggunakan Jest dan Supertest.

### 1. Pengujian Manual dengan Postman

Postman digunakan untuk mengirim request HTTP dan memeriksa respons dari endpoint API.

Cakupan pengujian meliputi:

- Registrasi dan login pengguna.
- Autentikasi dan otorisasi.
- Operasi CRUD Category.
- Operasi CRUD Item.
- Pengelolaan stok barang.
- Proses peminjaman barang.
- Persetujuan dan penolakan peminjaman.
- Proses pengembalian barang.
- Pencatatan Activity Log.
- Validasi API Key.
- Pencarian, filtering, sorting, dan pagination.
- Validasi input dan penanganan error.
- Pengujian akses berdasarkan peran pengguna.

Bukti pengujian didokumentasikan melalui screenshot hasil request dan response menggunakan Postman.

### 2. Pengujian Otomatis dengan Jest dan Supertest

Jest digunakan sebagai framework untuk menjalankan test suite, sedangkan Supertest digunakan untuk mengirim request HTTP ke aplikasi Express selama pengujian.

#### Menjalankan Seluruh Pengujian

```bash
npm test
```

Perintah tersebut menjalankan script berikut dari `package.json`:

```bash
jest --runInBand
```

Opsi `--runInBand` menjalankan test suite secara berurutan dalam satu proses.

Pengujian otomatis digunakan untuk memeriksa perilaku aplikasi berdasarkan skenario yang telah diimplementasikan, termasuk:

- Request berhasil.
- Input tidak valid.
- Autentikasi gagal.
- Otorisasi tidak sesuai.
- Data tidak ditemukan.
- Validasi request.
- Respons error.
- Perilaku endpoint sesuai ekspektasi.

## Keamanan

Beberapa aspek keamanan yang diterapkan dalam aplikasi meliputi:

- Pengelolaan password menggunakan hashing dengan bcryptjs.
- Autentikasi berbasis JSON Web Token.
- Otorisasi untuk membatasi akses pengguna berdasarkan role.
- Validasi input menggunakan express-validator.
- Penggunaan Helmet untuk HTTP security headers.
- Pengaturan CORS.
- Perlindungan endpoint eksternal menggunakan API Key.
- Penanganan error secara terpusat.
- Penggunaan environment variable untuk menyimpan konfigurasi sensitif.
- Pengecualian file `.env` dan direktori `node_modules/` dari version control melalui `.gitignore`.

### Praktik Keamanan yang Dianjurkan

- Jangan mengunggah file `.env` ke repository publik.
- Jangan membagikan JWT secret, API Key, atau kredensial database.
- Gunakan secret yang kuat dan berbeda untuk setiap lingkungan.
- Jangan memasukkan token autentikasi atau kredensial asli ke screenshot dokumentasi.
- Pastikan konfigurasi environment telah diatur sebelum menjalankan aplikasi.

## Penanganan Masalah

### 1. Koneksi MongoDB Gagal

Periksa hal-hal berikut:

- Nilai connection string MongoDB sudah benar.
- MongoDB lokal sedang berjalan atau MongoDB Atlas dapat diakses.
- Kredensial database dan izin akses sudah sesuai.
- Koneksi jaringan tersedia jika menggunakan database cloud.

### 2. Environment Variable Tidak Terbaca

Pastikan file `.env` berada di direktori utama proyek dan nama variabel ditulis dengan benar.

Periksa juga apakah nilai variabel telah sesuai dengan kebutuhan implementasi aplikasi.

### 3. Server Tidak Berjalan

Pastikan seluruh dependensi sudah diinstal menggunakan:

```bash
npm install
```

Periksa pesan error yang muncul di terminal dan pastikan port yang digunakan tidak sedang ditempati proses lain.

### 4. Pengujian Otomatis Gagal

Jalankan kembali pengujian dan periksa pesan kegagalan yang ditampilkan oleh Jest.

Pastikan konfigurasi environment, dependensi, mock, dan ekspektasi hasil pengujian sudah sesuai.

### 5. Gagal Mengakses Endpoint API

Periksa beberapa hal berikut:

- Server sudah berjalan.
- URL dan HTTP method sudah sesuai.
- Request body sesuai format yang ditentukan.
- Token JWT masih berlaku.
- Hak akses pengguna sesuai dengan endpoint yang diakses.
- API Key sudah sesuai apabila endpoint memerlukannya.

## Penutup

School Inventory API merupakan proyek pengembangan perangkat lunak yang menerapkan konsep REST API untuk mendukung pengelolaan inventaris sekolah, mulai dari manajemen kategori dan barang, proses peminjaman dan pengembalian, hingga pencatatan aktivitas pengguna.

Proyek ini mengimplementasikan autentikasi dan otorisasi, pengelolaan basis data MongoDB, validasi input, penanganan error, dokumentasi API menggunakan Swagger, serta pengujian perangkat lunak menggunakan Jest dan Supertest.

README ini disediakan sebagai panduan instalasi, konfigurasi, menjalankan aplikasi, mengakses dokumentasi API, dan melakukan pengujian.

---

**School Inventory API**  
*Backend REST API for School Inventory Management.*