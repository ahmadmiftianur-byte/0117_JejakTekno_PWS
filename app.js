const express = require('express');
const { securityHeaders } = require('./middleware/security');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(securityHeaders);
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => res.json({ name: 'JejakTekno API', status: 'ok' }));
app.get('/api/status', (req, res) => res.json({ status: 'ok' }));

const routes = [
  require('./routes/account.routes'),
  require('./routes/auth.routes'),
  require('./routes/category.routes'),
  require('./routes/dashboard.routes'),
  require('./routes/device.routes'),
  require('./routes/docs.routes'),
  require('./routes/serviceCenter.routes'),
  require('./routes/serviceTicket.routes'),
  require('./routes/warranty.routes')
];
for (const routeModule of routes) {
  if (!routeModule.prefix || !routeModule.router) {
    throw new Error('Setiap route harus mengekspor prefix dan router.');
  }
  app.use(routeModule.prefix, routeModule.router);
}

app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan.' }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({ message: 'Data tidak valid.', details: error.errors?.map((item) => item.message) });
  }
  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ message: 'Data sudah terdaftar.' });
  }
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Ukuran request terlalu besar.' });
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'Format JSON tidak valid.' });
  }
  console.error(error);
  return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
});

module.exports = app;
