import { cfg } from './src/helpers/config.js';
import { catat } from './src/helpers/log.js';
import { buatApp } from './src/router.js';

const server = buatApp().listen(cfg.port, '127.0.0.1', () => {
  catat('MULAI', `addon=${cfg.addon} akun=${cfg.akun} token=${cfg.token ? 'terisi' : 'kosong'}`);
  catat('MULAI', `mendengar di http://127.0.0.1:${cfg.port}`);
  catat('MULAI', `pastikan URL Callback App akun "${cfg.akun}" = http://127.0.0.1:${cfg.port}/masuk`);
  if (!cfg.token) catat('MULAI', 'OPENIM_TOKEN kosong — semua request akan ditolak addon');
});

process.on('SIGINT', () => {
  console.log('');
  catat('MULAI', 'berhenti.');
  server.close(() => process.exit(0));
});
