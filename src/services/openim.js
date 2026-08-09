import crypto from 'node:crypto';
import axios from 'axios';
import { cfg } from '../helpers/config.js';

// Urutan field = kontrak addon. Field kosong tetap ikut; nilai baku lihat `??`.
const BAHAN = {
  '/open-im/profil': (p) => [p.devices],
  '/open-im/profil-detail': (p) => [p.devices],
  '/open-im/downline': (p) => [p.devices],
  '/open-im/perangkat': (p) => [p.devices],
  '/open-im/mutasi': (p) => [p.devices, p.limit ?? 0],
  '/open-im/transaksi-today-status': (p) => [p.devices, p.tujuan],
  '/open-im/transaksi-riwayat-status': (p) => [p.devices, p.tujuan, p.tanggal],
  '/open-im/tiket': (p) => [p.devices, p.bank ?? '', p.idbank ?? '', p.nominal],
  '/open-im/transfer': (p) => [p.devices, p.reqid, p.tomember, p.nominal, p.pin],
  '/open-im/transaksi': (p) => [
    p.devices, p.reqid, p.jenistrx, p.kodeproduk, p.tujuan,
    p.tujuanadd ?? '', p.nominaltrx ?? 0, p.kodebayar ?? 0, p.trxke ?? 1, p.pin,
  ],
};

const http = axios.create({
  baseURL: cfg.addon.replace(/\/$/, ''),
  timeout: 45_000,
  // 4xx/5xx bukan exception: body-nya yang diteruskan, apa adanya.
  validateStatus: () => true,
  transformResponse: (data) => data,
});

export const pakaiToken = () => cfg.token !== '';

export function tandaTangan(...bagian) {
  return crypto.createHmac('sha256', cfg.token).update(bagian.join('|')).digest('hex');
}

// base64( nonce(12) + ciphertext + tag ); aad mengikatnya ke satu request.
function enkripsiPin(pin, { reqid, waktu, devices }) {
  const kunci = crypto.createHash('sha256').update(cfg.token).digest();
  const nonce = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', kunci, nonce);
  c.setAAD(Buffer.from([cfg.akun, reqid ?? '', waktu, devices].join('|')));
  const isi = Buffer.concat([c.update(pin, 'utf8'), c.final()]);
  return Buffer.concat([nonce, isi, c.getAuthTag()]).toString('base64');
}

export async function panggil(path, payload) {
  const susun = BAHAN[path];
  if (!susun) throw new Error(`endpoint tidak dikenal: ${path}`);

  const isi = { ...payload };
  const headers = {};

  if (pakaiToken()) {
    const waktu = String(Math.floor(Date.now() / 1000));
    // Ciphertext-nya yang ditandatangani, bukan PIN asli.
    if (isi.pin !== undefined) isi.pin = enkripsiPin(isi.pin, { ...isi, waktu });
    headers['mu-time'] = waktu;
    headers['secure'] = tandaTangan(waktu, cfg.akun, path, ...susun(isi));
  }

  const res = await http.post(path, isi, { headers, params: { a: cfg.akun } });
  return { status: res.status, body: res.data };
}

// Arah balik menandatangani body mentah, bukan daftar field.
export function callbackSah({ secure, waktu, devices, bodyMentah }) {
  if (!pakaiToken()) return null;
  if (!secure) return false;
  const seharusnya = tandaTangan(waktu, cfg.akun, devices, bodyMentah);
  if (secure.length !== seharusnya.length) return false;
  return crypto.timingSafeEqual(Buffer.from(secure), Buffer.from(seharusnya));
}
