import { blake3 } from '@noble/hashes/blake3.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';

// Mencegah perintah diproses dua kali dalam hari yang sama.
// Backend mewajibkan reqid unik dan akan menolak reqid yang sama.
// Contoh: perintah "t5.08999999921.123456" yang dikirim dua kali
// pada hari yang sama hanya akan diproses sekali.

const PANJANG = 16;

function emberHari(t) {
  const dua = (n) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${dua(t.getMonth() + 1)}-${dua(t.getDate())}`;
}


export function reqidTransaksi(p, saat = new Date()) {
  const bahan = [
    emberHari(saat), p.devices, p.jenistrx, p.tujuan, p.kodeproduk,
    p.trxke ?? 1, p.nominaltrx ?? 0, p.kodebayar ?? 0,
  ].join('|');

  return bytesToHex(blake3(utf8ToBytes(bahan))).slice(0, PANJANG);
}

// Transfer: seluruh isinya harus masuk ke sini, karena reqid satu-satunya yang
// membedakan satu transfer dari transfer lain.
export function reqidTransfer(p, saat = new Date()) {
  const bahan = [emberHari(saat), p.devices, p.tomember, p.nominal].join('|');
  return bytesToHex(blake3(utf8ToBytes(bahan))).slice(0, PANJANG);
}
