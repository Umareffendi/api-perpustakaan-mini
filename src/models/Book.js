const Item = require('./Item');
const AppError = require('../utils/AppError');

// [OOP - Inheritance] Book mewarisi semua properti & method dari Item.
class Book extends Item {
  #author;
  #year;

  constructor(id, { title, author, year = null, stock, createdAt }) {
    super(id, title, stock, createdAt); // panggil constructor milik Item
    this.author = author;
    this.year = year;
  }

  get author() {
    return this.#author;
  }

  set author(value) {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new AppError(400, 'Penulis (author) wajib diisi dan berupa teks');
    }
    this.#author = value.trim();
  }

  get year() {
    return this.#year;
  }

  set year(value) {
    const currentYear = new Date().getFullYear();
    if (value === null || value === undefined) {
      this.#year = null;
    } else if (!Number.isInteger(value) || value < 1000 || value > currentYear) {
      throw new AppError(400, `Tahun terbit (year) harus angka antara 1000 dan ${currentYear}`);
    } else {
      this.#year = value;
    }
  }

  // [OOP - Polymorphism] Override method dari Item
  getType() {
    return 'buku';
  }

  getLoanDays() {
    return 7; // buku boleh dipinjam 7 hari
  }

  getFinePerDay() {
    return 1000; // denda Rp1.000 per hari
  }

  toJSON() {
    return { ...super.toJSON(), author: this.#author, year: this.#year };
  }
}

module.exports = Book;
