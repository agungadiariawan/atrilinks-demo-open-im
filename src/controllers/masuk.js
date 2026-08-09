import { catat, rinci } from '../helpers/log.js';
import { callbackSah } from '../services/openim.js';

export function masuk(req, res) {
  const bodyMentah = req.body || '';
  const akun = req.query.a ?? '';
  const devices = req.query.d ?? '';

  const sah = callbackSah({
    secure: req.get('secure') ?? '',
    waktu: req.get('mu-time') ?? '',
    devices,
    bodyMentah,
  });

  catat('CB', `a=${akun} d=${devices}` +
    (sah === null ? '' : sah ? '  tanda tangan cocok' : '  TANDA TANGAN TIDAK COCOK'));

  // 200 supaya addon berhenti mengulang, tapi tidak diproses.
  if (sah === false) {
    return res.json({ status: 'false', message: 'tanda tangan tidak cocok' });
  }

  // Stateless: `?d=` menentukan tujuan balasan, `reqid` menentukan transaksinya.
  let hasil = {};
  try {
    hasil = JSON.parse(bodyMentah);
  } catch { /* bukan JSON — bukan alasan gagal */ }

  if (hasil.reqid) {
    catat('HASIL', `reqid=${hasil.reqid} status=${hasil.status ?? '?'} → balas ke ${devices}`);
  }

  rinci('CB', `  ${bodyMentah}`);
  res.json({ status: 'true' });
}
