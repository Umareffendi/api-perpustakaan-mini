# API Perpustakaan Mini

REST API sederhana untuk mengelola koleksi perpustakaan (buku & majalah) beserta peminjaman dan denda keterlambatan. Dibuat dengan **Node.js + Express**, menerapkan **OOP**, **error handling**, dan dibungkus dengan **Docker**.

## Identitas Mahasiswa

| | |
|---|---|
| Nama | _Ahmad Umar Effendi_ |
| NPM | _2371020049_ |
| Repositori GitHub | https://github.com/Umareffendi/api-perpustakaan-mini |
| Video Tutorial | https://drive.google.com/file/d/1yiy3WxC7oRx4dwaKbNHpgk6NiKvn3fUr/view?usp=sharing |

## Arsitektur

Aplikasi memakai pola **Client–Server**. Client (browser/Postman/curl) mengirim HTTP request, server membalas dengan data **JSON**.

```
Client ──HTTP request──▶ Route ──▶ Controller ──▶ Service ──▶ Model (Book / Magazine)
   ▲                                    │
   └────────── JSON response ◀──────────┘   (error ➜ errorHandler ➜ JSON + status code)
```

## Struktur Folder

```
src/
├── models/        Item (parent), Book & Magazine (child)  → OOP
├── services/      LibraryService: logika bisnis, data di Map & Array
├── controllers/   ItemController: terima request, kirim response, try-catch
├── routes/        Daftar endpoint API
├── middlewares/   logger, notFound (404), errorHandler
├── utils/         AppError (custom error) & validator input
├── data/          Data awal (seed)
├── app.js         Konfigurasi Express
└── server.js      Titik masuk aplikasi
```

## Penerapan Konsep

| Konsep | Lokasi |
|---|---|
| Variabel, tipe data, operator | `models/Item.js`, `services/LibraryService.js` (`getStats`, `calculateFine`) |
| Percabangan if-else & switch | `models/Book.js` (setter `year`), `LibraryService.#buildItem` |
| Perulangan for & while | `utils/validator.js`, `LibraryService.getStats`, `LibraryService.#findActiveLoan` |
| Struktur data Map, Array, Object | `LibraryService` (`#items`, `#loans`), `validator.js` (`REQUIRED_FIELDS`) |
| OOP: Encapsulation | Private field `#` + getter/setter di `models/` |
| OOP: Inheritance | `Book` & `Magazine` extends `Item`, `AppError` extends `Error` |
| OOP: Polymorphism | `getType()`, `getLoanDays()`, `getFinePerDay()` beda hasil di Book & Magazine |
| Error handling | `try-catch` di controller, `middlewares/errorHandler.js` |

## Endpoint

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/items` | Semua koleksi (filter: `?type=buku` / `?type=majalah`) |
| GET | `/api/items/:id` | Detail satu koleksi |
| POST | `/api/items` | Tambah koleksi |
| PUT | `/api/items/:id` | Ubah koleksi |
| DELETE | `/api/items/:id` | Hapus koleksi |
| POST | `/api/items/:id/borrow` | Pinjam (body: `borrower`) |
| POST | `/api/items/:id/return` | Kembalikan (body: `lateDays`, opsional) |
| GET | `/api/loans` | Riwayat peminjaman |
| GET | `/api/stats` | Statistik koleksi & denda |
| GET | `/api/simulate-error` | Simulasi error 500 (untuk demo) |

Aturan: buku dipinjam 7 hari (denda Rp1.000/hari), majalah 3 hari (denda Rp2.000/hari), denda maksimal Rp50.000.

### Contoh body POST `/api/items`

```json
{ "type": "buku", "title": "Negeri 5 Menara", "author": "Ahmad Fuadi", "year": 2009, "stock": 2 }
```

```json
{ "type": "majalah", "title": "Majalah Kampus", "edition": "Edisi 3", "stock": 5 }
```

## Penanganan Error

| Status | Kapan terjadi |
|---|---|
| 400 Bad Request | Field wajib kosong, tipe data salah, ID bukan angka, JSON rusak |
| 404 Not Found | ID koleksi tidak ada atau endpoint salah |
| 409 Conflict | Stok habis saat dipinjam, atau menghapus koleksi yang masih dipinjam |
| 500 Internal Server Error | Error tak terduga di server |

Contoh response error:

```json
{
  "success": false,
  "error": {
    "status": 400,
    "message": "Input tidak lengkap, ada field wajib yang kosong",
    "details": { "missingFields": ["author", "stock"] }
  }
}
```

## Cara Menjalankan

### Tanpa Docker

```bash
npm install
npm start
```

Buka `http://localhost:3000`.

### Dengan Docker

```bash
docker build -t api-perpustakaan .
docker run -d -p 3000:3000 --name perpustakaan api-perpustakaan
```

Cek log: `docker logs -f perpustakaan`. Berhenti: `docker stop perpustakaan`.

### Cara Uji API

Cara paling gampang: buka file `requests.http` di VS Code (pasang extension **REST Client**), lalu klik **Send Request** di atas tiap request. Isinya sudah lengkap, skenario normal dan skenario error.

Alternatif lewat curl (Git Bash, macOS, atau Linux):

```bash
curl http://localhost:3000/api/items
curl -X POST http://localhost:3000/api/items -H "Content-Type: application/json" -d '{"type":"buku","title":"Negeri 5 Menara","author":"Ahmad Fuadi","stock":2}'
curl -X POST http://localhost:3000/api/items/1/borrow -H "Content-Type: application/json" -d '{"borrower":"Andi"}'
curl -X POST http://localhost:3000/api/items/1/return -H "Content-Type: application/json" -d '{"lateDays":3}'

# Skenario gagal
curl http://localhost:3000/api/items/abc        # 400 ID tidak valid
curl http://localhost:3000/api/items/99         # 404 tidak ditemukan
curl -X POST http://localhost:3000/api/items -H "Content-Type: application/json" -d '{"type":"buku"}'   # 400 input kosong
curl -X POST http://localhost:3000/api/items/5/borrow -H "Content-Type: application/json" -d '{"borrower":"Andi"}'   # 409 stok habis
```

> Catatan: data disimpan di memori, jadi akan kembali ke data awal setiap server/container di-restart.
