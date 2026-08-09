import { cfg } from '../helpers/config.js';
import { daftarPerintah } from '../helpers/perintah.js';

export function home(req, res) {
  res.type('text/plain; charset=utf-8').send([
    'Demo Open API IM',
    '',
    `  addon : ${cfg.addon}`,
    `  akun  : ${cfg.akun}`,
    `  token : ${cfg.token ? 'terisi' : 'KOSONG — semua request akan ditolak'}`,
    '',
    '  POST /kirim   {"from":"08123456789","text":"profil"}',
    '  POST /masuk   dipanggil addon, berisi hasil akhir transaksi',
    '',
    'Perintah:',
    ...daftarPerintah.map((p) => `  ${p}`),
    '',
  ].join('\n'));
}
