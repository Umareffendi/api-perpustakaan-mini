const AppError = require('../utils/AppError');

// Class induk (parent) untuk semua koleksi perpustakaan.
// Tidak boleh dibuat langsung, harus lewat class anak: Book atau Magazine.
class Item {
  // [OOP - Encapsulation] Private field (#): tidak bisa diubah langsung dari luar class.
  #id;
  #title;
  #stock;
  #createdAt;

  constructor(id, title, stock, createdAt = new Date().toISOString()) {
    if (new.target === Item) {
      throw new Error('Item adalah class abstrak, gunakan Book atau Magazine');
    }
    this.#id = id;
    this.title = title; // lewat setter, jadi otomatis divalidasi
    this.stock = stock;
    this.#createdAt = createdAt;
  }

  // ---------- Getter & Setter (pintu akses ke private field) ----------
  get id() {
    return this.#id;
  }

  get title() {
    return this.#title;
  }

  set title(value) {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new AppError(400, 'Judul (title) wajib diisi dan berupa teks');
    }
    this.#title = value.trim();
  }

  get stock() {
    return this.#stock;
  }

  set stock(value) {
    // [Operator perbandingan & logika]
    if (!Number.isInteger(value) || value < 0) {
      throw new AppError(400, 'Stok (stock) harus bilangan bulat >= 0');
    }
    this.#stock = value;
  }

  get createdAt() {
    return this.#createdAt;
  }

  // ---------- Logika bisnis ----------
  isAvailable() {
    return this.#stock > 0;
  }

  borrow() {
    if (!this.isAvailable()) {
      throw new AppError(409, `Stok "${this.#title}" sedang habis, tidak bisa dipinjam`);
    }
    this.#stock -= 1; // [Operator aritmatika]
  }

  giveBack() {
    this.#stock += 1;
  }

  // Hitung denda keterlambatan. Tarif per hari tergantung class anak (polymorphism).
  calculateFine(lateDays) {
    const MAX_FINE = 50000; // batas maksimal denda (Rp)
    if (lateDays <= 0) {
      return 0;
    }
    const fine = lateDays * this.getFinePerDay();
    return fine > MAX_FINE ? MAX_FINE : fine;
  }

  // [OOP - Polymorphism] Method di bawah WAJIB di-override oleh class anak.
  // Book dan Magazine punya jawaban yang berbeda untuk method yang sama.
  getType() {
    throw new Error('getType() harus di-override oleh class anak');
  }

  getLoanDays() {
    throw new Error('getLoanDays() harus di-override oleh class anak');
  }

  getFinePerDay() {
    throw new Error('getFinePerDay() harus di-override oleh class anak');
  }

  // Mengubah object jadi JSON saat dikirim ke client
  toJSON() {
    return {
      id: this.#id,
      type: this.getType(),
      title: this.#title,
      stock: this.#stock,
      available: this.isAvailable(),
      loanDays: this.getLoanDays(),
      finePerDay: this.getFinePerDay(),
      createdAt: this.#createdAt,
    };
  }
}

module.exports = Item;
