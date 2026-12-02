const express = require('express');
const LibraryService = require('./services/LibraryService');
const ItemController = require('./controllers/ItemController');
const createRouter = require('./routes');
const logger = require('./middlewares/logger');
const { notFound, errorHandler } = require('./middlewares/errorHandler');
const seedData = require('./data/seed');

function createApp() {
  const app = express();

  app.use(express.json()); // baca body request dalam format JSON
  app.use(logger);

  const service = new LibraryService(seedData);
  const controller = new ItemController(service);

  app.get('/', (req, res) => {
    res.json({
      name: 'API Perpustakaan Mini',
      version: '1.0.0',
      endpoints: [
        'GET    /api/items?type=buku|majalah',
        'GET    /api/items/:id',
        'POST   /api/items',
        'PUT    /api/items/:id',
        'DELETE /api/items/:id',
        'POST   /api/items/:id/borrow',
        'POST   /api/items/:id/return',
        'GET    /api/loans',
        'GET    /api/stats',
        'GET    /api/simulate-error',
      ],
    });
  });

  app.use('/api', createRouter(controller));

  // Urutan penting: notFound & errorHandler harus paling akhir
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
