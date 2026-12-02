const Item = require('./Item');
const AppError = require('../utils/AppError');

// [OOP - Inheritance] Magazine juga mewarisi Item, tapi aturannya beda dengan Book.
class Magazine extends Item {
  #edition;

  constructor(id, { title, edition, stock, createdAt }) {
    super(id, title, stock, createdAt);
    this.edition = edition;
  }

  get edition() {
    return this.#edition;
  }

  set edition(value) {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new AppError(400, 'Edisi (edition) wajib diisi dan berupa teks');
    }
    this.#edition = value.trim();
  }

  // [OOP - Polymorphism] Method sama dengan Book, hasilnya berbeda
  getType() {
    return 'majalah';
  }

  getLoanDays() {
    return 3; // majalah cuma boleh dipinjam 3 hari
  }

  getFinePerDay() {
    return 2000; // denda Rp2.000 per hari
  }

  toJSON() {
    return { ...super.toJSON(), edition: this.#edition };
  }
}

module.exports = Magazine;
