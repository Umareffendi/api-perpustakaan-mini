const AppError = require('../utils/AppError');
const { validateCreate, validateUpdate, parseId, isEmpty, VALID_TYPES } = require('../utils/validator');

// Controller = penerima request dari client, memanggil service, lalu mengirim response JSON.
// [Error Handling] Setiap method dibungkus try-catch. Error diteruskan ke errorHandler lewat next(err),
// jadi aplikasi tidak crash dan client tetap dapat pesan error yang jelas.
class ItemController {
  #service;

  constructor(service) {
    this.#service = service;
  }

  // GET /api/items?type=buku
  getAll = (req, res, next) => {
    try {
      const { type } = req.query;
      if (type && !VALID_TYPES.includes(type)) {
        throw new AppError(400, `Filter type "${type}" tidak valid. Pilihan: ${VALID_TYPES.join(', ')}`);
      }
      const items = this.#service.getAll(type);
      res.status(200).json({ success: true, count: items.length, data: items });
    } catch (err) {
      next(err);
    }
  };

  // GET /api/items/:id
  getById = (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      const item = this.#service.getById(id);
      res.status(200).json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  };

  // POST /api/items
  create = (req, res, next) => {
    try {
      validateCreate(req.body);
      const item = this.#service.create(req.body);
      res.status(201).json({ success: true, message: 'Koleksi berhasil ditambahkan', data: item });
    } catch (err) {
      next(err);
    }
  };

  // PUT /api/items/:id
  update = (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      validateUpdate(req.body);
      const item = this.#service.update(id, req.body);
      res.status(200).json({ success: true, message: 'Koleksi berhasil diupdate', data: item });
    } catch (err) {
      next(err);
    }
  };

  // DELETE /api/items/:id
  remove = (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      const item = this.#service.delete(id);
      res.status(200).json({ success: true, message: `"${item.title}" berhasil dihapus` });
    } catch (err) {
      next(err);
    }
  };

  // POST /api/items/:id/borrow   body: { "borrower": "Umar" }
  borrow = (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      const borrower = req.body?.borrower;
      if (isEmpty(borrower)) {
        throw new AppError(400, 'Nama peminjam (borrower) wajib diisi');
      }
      const loan = this.#service.borrow(id, String(borrower).trim());
      res.status(201).json({ success: true, message: 'Peminjaman berhasil dicatat', data: loan });
    } catch (err) {
      next(err);
    }
  };

  // POST /api/items/:id/return   body: { "lateDays": 2 }  (opsional, default 0)
  giveBack = (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      const lateDays = req.body?.lateDays ?? 0;
      if (!Number.isInteger(lateDays) || lateDays < 0) {
        throw new AppError(400, 'lateDays harus bilangan bulat >= 0');
      }
      const loan = this.#service.returnItem(id, lateDays);
      const message = loan.fine > 0 ? `Dikembalikan terlambat, denda Rp${loan.fine.toLocaleString('id-ID')}` : 'Dikembalikan tepat waktu';
      res.status(200).json({ success: true, message, data: loan });
    } catch (err) {
      next(err);
    }
  };

  // GET /api/loans
  getLoans = (req, res, next) => {
    try {
      const loans = this.#service.getLoans();
      res.status(200).json({ success: true, count: loans.length, data: loans });
    } catch (err) {
      next(err);
    }
  };

  // GET /api/stats
  getStats = (req, res, next) => {
    try {
      res.status(200).json({ success: true, data: this.#service.getStats() });
    } catch (err) {
      next(err);
    }
  };
}

module.exports = ItemController;
