// Mencatat setiap request yang masuk dan status response-nya di terminal.
// Berguna untuk menunjukkan alur request -> response saat demo.
function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration} ms)`);
  });
  next();
}

module.exports = logger;
