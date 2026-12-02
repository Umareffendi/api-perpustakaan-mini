// [OOP - Inheritance] AppError mewarisi class bawaan JavaScript "Error".
// Dipakai untuk error yang kita lempar sendiri, lengkap dengan HTTP Status Code.
class AppError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode; // contoh: 400, 404, 409
    this.details = details;       // info tambahan (opsional), misal field yang kosong
  }
}

module.exports = AppError;
