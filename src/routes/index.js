const express = require('express');

// Routes = daftar alamat (endpoint) API dan controller yang menanganinya
function createRouter(controller) {
  const router = express.Router();

  router.get('/items', controller.getAll);
  router.get('/items/:id', controller.getById);
  router.post('/items', controller.create);
  router.put('/items/:id', controller.update);
  router.delete('/items/:id', controller.remove);

  router.post('/items/:id/borrow', controller.borrow);
  router.post('/items/:id/return', controller.giveBack);

  router.get('/loans', controller.getLoans);
  router.get('/stats', controller.getStats);

  // Khusus demo video: memicu error tak terduga untuk menunjukkan respons 500
  router.get('/simulate-error', () => {
    throw new Error('Simulasi error: koneksi ke layanan lain gagal');
  });

  return router;
}

module.exports = createRouter;
