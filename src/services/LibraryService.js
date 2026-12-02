const Book = require('../models/Book');
const Magazine = require('../models/Magazine');
const AppError = require('../utils/AppError');

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Service = tempat logika bisnis. Data disimpan sementara di memori (bukan database).
class LibraryService {
  // [Struktur Data - Map] menyimpan koleksi, key = id, value = object Book/Magazine
  #items = new Map();
  // [Struktur Data - Array] menyimpan riwayat peminjaman
  #loans = [];
  #nextItemId = 1;
  #nextLoanId = 1;

  constructor(seedData = []) {
    for (const data of seedData) {
      this.create(data);
    }
  }

  // [Percabangan switch] tentukan class mana yang dipakai berdasarkan tipe
  #buildItem(id, data) {
    switch (data.type) {
      case 'buku':
        return new Book(id, data);
      case 'majalah':
        return new Magazine(id, data);
      default:
        throw new AppError(400, `Tipe "${data.type}" tidak dikenal`);
    }
  }

  getAll(type) {
    const result = [];
    for (const item of this.#items.values()) {
      // [Operator logika] tampilkan semua kalau type kosong, atau yang tipenya cocok
      if (!type || item.getType() === type) {
        result.push(item);
      }
    }
    return result;
  }

  getById(id) {
    const item = this.#items.get(id);
    if (!item) {
      throw new AppError(404, `Koleksi dengan ID ${id} tidak ditemukan`);
    }
    return item;
  }

  create(data) {
    const item = this.#buildItem(this.#nextItemId, data);
    this.#items.set(item.id, item);
    this.#nextItemId++;
    return item;
  }

  update(id, data) {
    const oldItem = this.getById(id);

    if (data.type && data.type !== oldItem.getType()) {
      throw new AppError(400, 'Tipe koleksi tidak boleh diubah');
    }

    // Gabungkan data lama + data baru, lalu buat ulang object supaya semua field divalidasi.
    // Kalau ada yang tidak valid, data lama tetap aman (tidak berubah setengah-setengah).
    const merged = { ...oldItem.toJSON(), ...data, type: oldItem.getType(), createdAt: oldItem.createdAt };
    const updatedItem = this.#buildItem(id, merged);
    this.#items.set(id, updatedItem);
    return updatedItem;
  }

  delete(id) {
    const item = this.getById(id);
    if (this.#findActiveLoan(id)) {
      throw new AppError(409, `"${item.title}" masih dipinjam, kembalikan dulu sebelum dihapus`);
    }
    this.#items.delete(id);
    return item;
  }

  borrow(id, borrower) {
    const item = this.getById(id);
    item.borrow(); // akan error 409 kalau stok habis

    const borrowedAt = new Date();
    const dueDate = new Date(borrowedAt.getTime() + item.getLoanDays() * ONE_DAY_MS);

    const loan = {
      loanId: this.#nextLoanId++,
      itemId: item.id,
      title: item.title,
      borrower,
      borrowedAt: borrowedAt.toISOString(),
      dueDate: dueDate.toISOString(),
      returned: false,
      fine: 0,
    };
    this.#loans.push(loan);
    return loan;
  }

  returnItem(id, lateDays) {
    const item = this.getById(id);
    const loan = this.#findActiveLoan(id);

    if (!loan) {
      throw new AppError(400, `"${item.title}" tidak sedang dipinjam`);
    }

    const fine = item.calculateFine(lateDays); // polymorphism: tarif buku & majalah beda
    item.giveBack();
    loan.returned = true;
    loan.returnedAt = new Date().toISOString();
    loan.lateDays = lateDays;
    loan.fine = fine;
    return loan;
  }

  getLoans() {
    return this.#loans;
  }

  // [Perulangan while] cari peminjaman aktif dari data paling baru
  #findActiveLoan(itemId) {
    let i = this.#loans.length - 1;
    while (i >= 0) {
      const loan = this.#loans[i];
      if (loan.itemId === itemId && !loan.returned) {
        return loan;
      }
      i--;
    }
    return null;
  }

  getStats() {
    let totalStock = 0;
    let outOfStock = 0;
    let bookYearSum = 0;
    let bookWithYear = 0;
    const countByType = { buku: 0, majalah: 0 };

    for (const item of this.#items.values()) {
      totalStock += item.stock;
      countByType[item.getType()] += 1;

      if (!item.isAvailable()) {
        outOfStock++;
      }
      if (item instanceof Book && item.year !== null) {
        bookYearSum += item.year;
        bookWithYear++;
      }
    }

    let activeLoans = 0;
    let totalFines = 0;
    for (const loan of this.#loans) {
      if (loan.returned) {
        totalFines += loan.fine;
      } else {
        activeLoans++;
      }
    }

    return {
      totalItems: this.#items.size,
      countByType,
      totalStock,
      outOfStock,
      averageBookYear: bookWithYear > 0 ? Math.round(bookYearSum / bookWithYear) : null,
      activeLoans,
      totalFines,
    };
  }
}

module.exports = LibraryService;
