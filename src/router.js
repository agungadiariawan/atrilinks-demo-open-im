import express from 'express';
import { aksesLog, catat } from './helpers/log.js';
import { home } from './controllers/home.js';
import { kirim } from './controllers/kirim.js';
import { masuk } from './controllers/masuk.js';

export function buatApp() {
  const app = express();
  app.disable('x-powered-by');

  // Body mentah dipertahankan untuk verifikasi tanda tangan callback.
  app.use(express.text({ type: '*/*', limit: '1mb' }));
  app.use(aksesLog);

  app.get('/', home);
  app.post('/kirim', kirim);
  app.post('/masuk', masuk);

  app.use((req, res) => res.status(404).json({
    status: 'false',
    message: 'jalur tidak dikenal — coba GET / , POST /kirim , atau POST /masuk',
  }));

  // Pemanggil selalu mengharap JSON, termasuk waktu gagal.
  app.use((err, req, res, next) => {
    catat('IN', `  kesalahan tak terduga: ${err.message}`);
    if (res.headersSent) return next(err);
    res.status(500).json({ status: 'false', message: err.message });
  });

  return app;
}
