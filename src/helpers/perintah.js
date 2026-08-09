// Aturan pesan. Addon hanya menerima field eksplisit, jadi format perintah
// sepenuhnya urusan file ini — ubah sesuka hati.

import { reqidTransaksi, reqidTransfer } from './generate-reqid.js';

const BANTUAN = [
  'profil',
  'detail',
  'downline',
  'perangkat',
  'mutasi  atau  mutasi.<jumlah>',
  'status.<tujuan>',
  'riwayat.<tujuan>.<yyyy-mm-dd>',
  'tiket.<bank|idbank>.<nominal>',
  'tf.<08xxxxxxxxxx>.<nominal>.<pin>',
  '<kodeproduk>.<tujuan>.<pin>',
  '<kodeproduk>.<tujuan>.<trxke>.<pin>',
  'open.<kode>.<tujuan>.<nominal>.<pin>',
  'cek.<kode>.<idpel>.<pin>',
  'bayar.<kode>.<idpel>.<kodebayar>.<pin>',
  'inq.<kode>.<tujuan>.<pin>',
];

export const daftarPerintah = BANTUAN;

export function terjemah(devices, teks) {
  const bagian = teks
    .replaceAll(',', '.')
    .replaceAll(' ', '')
    .split('.')
    .filter((s) => s !== '');

  if (bagian.length === 0) return { salah: 'pesan kosong' };

  const perintah = bagian[0].toLowerCase();
  const angka = (s) => /^\d+$/.test(s);

  if (['profil', 'sal', 'saldo'].includes(perintah)) {
    return { path: '/open-im/profil', payload: { devices } };
  }

  if (['detail', 'profildetail'].includes(perintah)) {
    return { path: '/open-im/profil-detail', payload: { devices } };
  }

  if (['downline', 'dl'].includes(perintah)) {
    return { path: '/open-im/downline', payload: { devices } };
  }

  if (['perangkat', 'device'].includes(perintah)) {
    return { path: '/open-im/perangkat', payload: { devices } };
  }

  if (['mutasi', 'history'].includes(perintah)) {
    if (bagian.length === 1) {
      return { path: '/open-im/mutasi', payload: { devices, limit: 0 } };
    }
    if (bagian.length === 2 && angka(bagian[1])) {
      return { path: '/open-im/mutasi', payload: { devices, limit: Number(bagian[1]) } };
    }
    return { salah: 'format: mutasi  atau  mutasi.<jumlah>' };
  }

  if (perintah === 'status') {
    if (bagian.length !== 2) return { salah: 'format: status.<tujuan>' };
    return {
      path: '/open-im/transaksi-today-status',
      payload: { devices, tujuan: bagian[1] },
    };
  }

  if (perintah === 'riwayat') {
    if (bagian.length !== 3) return { salah: 'format: riwayat.<tujuan>.<yyyy-mm-dd>' };
    return {
      path: '/open-im/transaksi-riwayat-status',
      payload: { devices, tujuan: bagian[1], tanggal: bagian[2] },
    };
  }

  // Segmen kedua yang semuanya angka dianggap idbank, selain itu nama bank.
  if (perintah === 'tiket') {
    if (bagian.length !== 3) {
      return { salah: 'format: tiket.<bank|idbank>.<nominal>  — mis. tiket.bca.100000' };
    }
    const kunciBank = angka(bagian[1]) ? { idbank: bagian[1] } : { bank: bagian[1] };
    return { path: '/open-im/tiket', payload: { devices, ...kunciBank, nominal: bagian[2] } };
  }

  if (['tf', 'transfer'].includes(perintah)) {
    if (bagian.length !== 4) return { salah: 'format: tf.<08xxxxxxxxxx>.<nominal>.<pin>' };
    const trf = { devices, tomember: bagian[1], nominal: bagian[2], pin: bagian[3] };
    trf.reqid = reqidTransfer(trf);
    return { path: '/open-im/transfer', payload: trf };
  }

  // jenistrx: 1 fixed · 2 open · 3 cek ppob · 4 bayar ppob · 5 inq only.
  const dasar = { devices };

  if (['open', 'isi'].includes(perintah)) {
    if (bagian.length !== 5) return { salah: 'format: open.<kode>.<tujuan>.<nominal>.<pin>' };
    Object.assign(dasar, {
      jenistrx: 2, kodeproduk: bagian[1], tujuan: bagian[2],
      nominaltrx: Number(bagian[3]), pin: bagian[4],
    });
  } else if (perintah === 'cek') {
    if (bagian.length !== 4) return { salah: 'format: cek.<kode>.<idpel>.<pin>' };
    Object.assign(dasar, { jenistrx: 3, kodeproduk: bagian[1], tujuan: bagian[2], pin: bagian[3] });
  } else if (['inq', 'cekonly'].includes(perintah)) {
    if (bagian.length !== 4) return { salah: 'format: inq.<kode>.<tujuan>.<pin>' };
    Object.assign(dasar, { jenistrx: 5, kodeproduk: bagian[1], tujuan: bagian[2], pin: bagian[3] });
  } else if (perintah === 'bayar') {
    if (bagian.length !== 5) return { salah: 'format: bayar.<kode>.<idpel>.<kodebayar>.<pin>' };
    Object.assign(dasar, {
      jenistrx: 4, kodeproduk: bagian[1], tujuan: bagian[2],
      kodebayar: Number(bagian[3]), pin: bagian[4],
    });
  } else if (bagian.length === 3) {
    Object.assign(dasar, { jenistrx: 1, kodeproduk: bagian[0], tujuan: bagian[1], pin: bagian[2] });
  } else if (bagian.length === 4) {
    Object.assign(dasar, {
      jenistrx: 1, kodeproduk: bagian[0], tujuan: bagian[1],
      trxke: Number(bagian[2]), pin: bagian[3],
    });
  } else {
    return { salah: `perintah tidak dikenal. Yang tersedia:\n  ${BANTUAN.join('\n  ')}` };
  }

  // Sesudah semua field yang ikut dihash terisi.
  dasar.reqid = reqidTransaksi(dasar);
  return { path: '/open-im/transaksi', payload: dasar };
}
