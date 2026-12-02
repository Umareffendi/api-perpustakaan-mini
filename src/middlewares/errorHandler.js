const AppError = require('../utils/AppError');

// Dipanggil kalau tidak ada route yang cocok
function notFound(req, res, next) {
  next(new AppError(404, `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`));
}

// [Error Handling] Penampung semua error. Mengubah error jadi response JSON + HTTP Status Code.
function errorHandler(err, req, res, next) {
  let status = 500;
  let message = 'Terjadi kesalahan pada server';
  let details = null;

  if (err.type === 'entity.parse.failed') {
    // JSON yang dikirim client rusak, misal kurang tanda kutip atau koma
    status = 400;
    message = 'Format JSON tidak valid, periksa kembali body request';
  } else if (err instanceof AppError) {
    status = err.statusCode;
    message = err.message;
    details = err.details;
  } else {
    // Error tak terduga: catat di terminal, tapi jangan bocorkan detailnya ke client
    console.error('[ERROR 500]', err.message);
  }

  res.status(status).json({
    success: false,
    error: { status, message, ...(details && { details }) },
  });
}

module.exports = { notFound, errorHandler };
