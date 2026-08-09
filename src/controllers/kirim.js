import { terjemah } from '../helpers/perintah.js';
import { catat, rinci, samarkan, lamanya } from '../helpers/log.js';
import { panggil, pakaiToken } from '../services/openim.js';

export async function kirim(req, res) {
  let pesan;
  try {
    pesan = JSON.parse(req.body || '');
  } catch (e) {
    return res.status(400).json({ status: 'false', message: `JSON tidak valid: ${e.message}` });
  }

  const devices = String(pesan.from ?? pesan.devices ?? '').trim();
  const teks = String(pesan.text ?? pesan.pesan ?? '').trim();
  if (!devices || !teks) {
    return res.status(400).json({ status: 'false', message: 'butuh field "from" dan "text"' });
  }

  rinci('USER', `${devices}: ${teks}`);

  const hasil = terjemah(devices, teks);
  if (hasil.salah) {
    catat('APP', `ditolak di sini: ${hasil.salah.split('\n')[0]}`);
    return res.status(400).json({ status: 'false', message: hasil.salah });
  }

  const { path, payload } = hasil;
  if (payload.reqid) rinci('APP', `${teks} → ${path} reqid=${payload.reqid}`);

  catat('OUT', `POST ${path}`);
  rinci('OUT', `  ${samarkan(payload)}`);

  const mulai = Date.now();
  let jawaban;
  try {
    jawaban = await panggil(path, payload);
  } catch (e) {
    catat('OUT', `gagal menghubungi addon (${lamanya(mulai)}): ${e.message}`);
    catat('OUT', '  sudah menekan tombol "Jalankan" di header addon?');
    return res.status(502).json({ status: 'false', message: `tidak bisa menghubungi addon: ${e.message}` });
  }

  catat('OUT', `← ${jawaban.status} ${path} (${lamanya(mulai)})`);
  rinci('OUT', `  ${jawaban.body}`);

  if (jawaban.status === 401 && !pakaiToken()) {
    catat('OUT', '  token akun wajib. Isi OPENIM_TOKEN di .env, lalu jalankan ulang.');
  }

  res.status(jawaban.status).type('application/json').send(jawaban.body);
}
