const AppError = require('./AppError');

// [Struktur Data - Object/Dictionary] daftar field wajib per tipe koleksi
const REQUIRED_FIELDS = {
  buku: ['title', 'author', 'stock'],
  majalah: ['title', 'edition', 'stock'],
};

const VALID_TYPES = Object.keys(REQUIRED_FIELDS); // ['buku', 'majalah']

function isEmpty(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
}

function ensureJsonObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError(400, 'Body request harus berupa objek JSON (Content-Type: application/json)');
  }
}

// Validasi data saat menambah koleksi baru (POST)
function validateCreate(body) {
  ensureJsonObject(body);

  if (isEmpty(body.type)) {
    throw new AppError(400, `Field "type" wajib diisi. Pilihan: ${VALID_TYPES.join(', ')}`);
  }
  if (!VALID_TYPES.includes(body.type)) {
    throw new AppError(400, `Tipe "${body.type}" tidak dikenal. Pilihan: ${VALID_TYPES.join(', ')}`);
  }

  // [Perulangan for] cek satu per satu field yang wajib diisi
  const missingFields = [];
  for (const field of REQUIRED_FIELDS[body.type]) {
    if (isEmpty(body[field])) {
      missingFields.push(field);
    }
  }

  if (missingFields.length > 0) {
    throw new AppError(400, 'Input tidak lengkap, ada field wajib yang kosong', { missingFields });
  }
}

// Validasi data saat mengubah koleksi (PUT)
function validateUpdate(body) {
  ensureJsonObject(body);
  if (Object.keys(body).length === 0) {
    throw new AppError(400, 'Tidak ada data yang dikirim untuk diupdate');
  }
}

// Ubah ID dari URL (string) jadi angka, tolak kalau formatnya salah
function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, `ID "${rawId}" tidak valid, harus berupa angka positif`);
  }
  return id;
}

module.exports = { validateCreate, validateUpdate, parseId, isEmpty, VALID_TYPES };
