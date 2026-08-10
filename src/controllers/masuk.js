import { catat, rinci } from '../helpers/log.js';
import { callbackSah, bukaIsi } from '../services/openim.js';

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

  rinci('CB', `  ${bodyMentah}`);

  if (hasil.tipe === 'otp') {
    return terimaOtp(hasil, devices, res);
  }

  if (hasil.reqid) {
    catat('HASIL', `reqid=${hasil.reqid} status=${hasil.status ?? '?'} → balas ke ${devices}`);
  }

  res.json({ status: 'true' });
}

function terimaOtp(hasil, devices, res) {
  // `waktu` dari body, bukan header `mu-time`: addon menstempel mu-time baru tiap
  // percobaan ulang, sementara kodenya dikunci sekali.
  let kode;
  try {
    kode = bukaIsi(hasil.otp, {
      kedua: hasil.jenis,
      waktu: hasil.waktu,
      devices,
    });
  } catch (e) {
    catat('OTP', `jenis=${hasil.jenis ?? '?'} GAGAL DIBUKA: ${e.message}`);
    return res.json({ status: 'false', message: 'otp tidak bisa dibuka' });
  }

  catat('OTP', `jenis=${hasil.jenis} kode=${kode} → kirim ke ${devices}`);
  // Di app sungguhan, di sinilah kodenya dikirim ke member lewat chat.
  res.json({ status: 'true' });
}
