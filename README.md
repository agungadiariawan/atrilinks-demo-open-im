# Demo Open API IM

Aplikasi contoh untuk **Open API IM** milik addon-imcenter. Node.js, Express, axios.

Aplikasi chat buatan Anda kirim permintaan ke addon, addon meneruskan ke backend Atrilinks dengan tanda
tangan yang benar, jawaban backend dikembalikan apa adanya.

```
pengguna  ──POST /kirim──▶  demo ini  ──POST /open-im/*──▶  addon  ──▶  backend
                           (aturan pesan)                     │
pengguna  ◀───────────────  jawaban backend apa adanya  ◀─────┘

hasil transaksi dan OTP datang belakangan, lewat arah balik:

demo ini  ◀──POST /masuk──  addon  ◀──  backend
```

## Jalankan

Butuh Node.js 18+.

```bash
npm install
cp .env.example .env
```

Isi `.env` dengan token dari dialog akun Open IM di addon (sidebar → akun → **Generate** → **Salin**):

```ini
OPENIM_ADDON=http://127.0.0.1:20101
OPENIM_AKUN=wachat1
OPENIM_TOKEN=tempel-token-dari-dialog-di-sini
OPENIM_PORT=8089
```

Di dialog akun itu juga, pastikan **URL Callback App** = `http://127.0.0.1:8089/masuk` dan **IP App**
memuat `127.0.0.1`. Lalu tekan **Jalankan** di header addon.

```bash
npm start
```

Dari terminal lain:

```bash
curl -X POST http://127.0.0.1:8089/kirim \
     -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"profil"}'
```

`.env` tidak ikut ke git. Token itu kunci untuk bertransaksi atas nama member.

### Pilihan lain

Argumen menang atas `.env`:

```bash
node main.js --akun wachat1 --token TOKEN --port 8089 --ringkas
```

| Argumen | `.env` | Baku |
|---|---|---|
| `--akun` | `OPENIM_AKUN` | `wachat1` |
| `--token` | `OPENIM_TOKEN` | kosong, wajib diisi |
| `--addon` | `OPENIM_ADDON` | `http://127.0.0.1:20101` |
| `--port` | `OPENIM_PORT` | `8089` |
| `--ringkas` | (tidak ada) | sembunyikan body, sisakan baris akses |

## Perintah

Format titik ini aturan aplikasi ini, bukan aturan addon. Ubah di
[`src/helpers/perintah.js`](#mengubah-aturan-pesan).

| Ketik | Jadi |
|---|---|
| `profil` · `sal` | cek profil member |
| `detail` | profil + rekap hari ini + detail akun |
| `downline` · `dl` | daftar downline |
| `perangkat` · `device` | daftar perangkat terdaftar |
| `mutasi` · `mutasi.25` | riwayat mutasi saldo |
| `status.<tujuan>` | status transaksi hari ini |
| `riwayat.<tujuan>.<yyyy-mm-dd>` | status transaksi arsip |
| `tiket.<bank>.<nominal>` | tiket setor saldo, nama bank |
| `tiket.<idbank>.<nominal>` | tiket setor saldo, id bank |
| `tf.<08xxx>.<nominal>.<pin>` | transfer saldo |
| `<kode>.<tujuan>.<pin>` | beli produk berharga tetap |
| `<kode>.<tujuan>.<trxke>.<pin>` | sama, dengan `trxke` |
| `open.<kode>.<tujuan>.<nominal>.<pin>` | produk bernominal terbuka |
| `cek.<kode>.<idpel>.<pin>` | cek tagihan |
| `bayar.<kode>.<idpel>.<kodebayar>.<pin>` | bayar tagihan |
| `inq.<kode>.<tujuan>.<pin>` | inquiry saja |

PIN tidak pernah dicetak di log, dan tidak pernah dikirim apa adanya. Perintah yang salah ditolak di
sini, tidak sampai ke addon. Buka `http://127.0.0.1:8089/` untuk daftar yang sama.

## Contoh siap jalan

Tiap perintah di bloknya sendiri, jadi tombol jalankan di editor cuma menjalankan satu perintah.
Ganti `08123456789` dengan nomor member yang terdaftar.

### Aman, cuma membaca

**profil**
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"profil"}'
```

**detail**
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"detail"}'
```

**downline** · saldo tiap downline sudah disamarkan backend jadi `Rp.3xx.xxx`
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"downline"}'
```

**perangkat** · nomor HP disamarkan backend di bagian tengahnya
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"perangkat"}'
```

**mutasi** · tanpa angka, backend pakai 10 baris
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"mutasi"}'
```

**mutasi.25** · di atas 100 dipotong backend
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"mutasi.25"}'
```

**status** · hasilnya selalu array, satu tujuan bisa ditransaksikan berkali-kali sehari
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"status.089991113332"}'
```

**riwayat** · tanggal wajib, `yyyy-mm-dd`
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"riwayat.089991113332.2026-08-09"}'
```

### Menyentuh saldo

Nilai di bawah siap jalan, jadi menekan tombol jalankan sama dengan transaksi sungguhan. Kalau cuma
mau lihat bentuk jawabannya, ganti PIN-nya jadi angka salah.

**beli produk berharga tetap**
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"t5.08999999921.123456"}'
```

**cek statusnya**
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"status.08999999921"}'
```

**produk bernominal terbuka** · ganti `dana` dengan kode yang ada di sistemmu
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"open.dana.08999999921.100000.123456"}'
```

**transfer saldo** · tujuan wajib `08…` dan wajib terdaftar sebagai member
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"tf.08999142141.1000.123456"}'
```

**tiket setor saldo** · satu-satunya yang tidak minta PIN, jadi sekali ditekan antriannya langsung
terbentuk dan perlu dibatalkan lewat backend kalau tidak jadi dipakai
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"tiket.bca.100000"}'
```

**tiket pakai id bank** · segmen kedua yang semuanya angka dianggap id bank
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"tiket.3.100000"}'
```

**cek tagihan** · hasilnya memuat kode bayar untuk langkah berikutnya
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"cek.pln.530000000001.123456"}'
```

**bayar tagihan** · `1` diganti kode bayar dari hasil cek
```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"bayar.pln.530000000001.1.123456"}'
```

## Isi folder

```
main.js                     nyalakan server
src/
  router.js                 daftar rute
  controllers/
    kirim.js                POST /kirim  (chat dari pengguna)
    masuk.js                POST /masuk  (callback dari addon)
    home.js                 GET  /
  services/
    openim.js               tanda tangan, kunci PIN, buka OTP, panggil addon
  helpers/
    perintah.js             aturan pesan, file yang dimaksudkan untuk kamu ubah
    generate-reqid.js       reqid deterministik
    config.js               argumen + .env
    log.js                  penulisan log
```

Dua setelan yang sengaja tidak biasa, jangan dihapus:

- **`validateStatus: () => true`** pada axios (`src/services/openim.js`). Penolakan tetap membawa body
  yang menjelaskan alasannya, dan body itu yang diteruskan. Ditambah `transformResponse: (d) => d`
  supaya urutan field tidak berubah.
- **`express.text()`**, bukan `express.json()` (`src/router.js`). Tanda tangan callback dihitung dari
  body mentah.

## reqid: pengaman transaksi dobel

Pengguna menekan kirim dua kali, atau pesan WA masuk dobel. Tanpa pengaman, itu dua transaksi
sungguhan.

`reqid` tidak dibuat acak, tapi dihitung dari isi perintahnya:

```
transaksi  blake3( hari | devices | jenistrx | tujuan | kodeproduk | trxke | nominaltrx | kodebayar )
transfer   blake3( hari | devices | tomember | nominal )
           → 16 karakter hex,  hari = yyyy-mm-dd waktu setempat
```

Perintah yang sama di hari yang sama menghasilkan `reqid` yang sama, dan backend menolak `reqid`
kembar. Yang kedua dijawab dengan **hasil transaksi yang pertama**, bukan error:

```
kirim ke-1  {"reqid":"b795b14bfc64c651","status":"failed","info":"kode produk tidak ditemukan"}
kirim ke-2  {"reqid":"b795b14bfc64c651","status":"failed","info":"transaksi sdh pernah timeout ..."}
```

Kalau yang pertama berhasil, yang kedua mengembalikan `success` + `sudah pernah terjadi pada: <waktu>`.

**Mau beli dua kali di hari yang sama?** Pakai `trxke`:

```bash
curl -X POST http://127.0.0.1:8089/kirim -H 'Content-Type: application/json' \
     -d '{"from":"08123456789","text":"t5.08999999921.2.123456"}'
```

Tiga catatan:

- Batasnya tengah malam. `23:59:59` dan `00:00:01` masuk hari berbeda.
- **Transfer tidak punya pintu keluar seperti `trxke`.** Nominal sama ke penerima sama cuma bisa
  sekali sehari, kecuali nominalnya diubah. Uang transfer berpindah seketika, jadi ketat lebih murah
  daripada longgar.
- **Tiket belum terlindungi.** Payloadnya tidak punya `reqid`, jadi dua permintaan sama berjarak
  beberapa detik menghasilkan dua tiket. Backend membatasi 3 tiket pending per member dan tiketnya
  kedaluwarsa 2 jam, jadi tumpukannya terbatas.

Aplikasi ini tidak menyimpan apa pun. Waktu hasil akhir datang lewat callback, `?d=` memberi tahu
harus dibalas ke siapa dan `reqid` di body memberi tahu transaksi yang mana.

## OTP

Selain hasil transaksi, `/masuk` juga menerima OTP milik member. Bedanya di field `tipe`:

```json
{"tipe":"otp","jenis":"login","waktu":"1786352028","otp":"so90duHWIBhlNxa0l78S7QQz5Tmr…"}
```

Kodenya terkunci dengan kotak yang sama seperti PIN, cuma arahnya kebalikan: PIN kamu kunci sebelum
dikirim, OTP kamu buka waktu diterima.

```
aad = akun | jenis | waktu | devices
```

Bandingkan dengan `aad` PIN, `akun | reqid | waktu | devices`. Bentuknya sama, elemen keduanya saja
yang beda, jadi satu pasang fungsi cukup untuk dua-duanya. Lihat `kunciIsi` dan `bukaIsi` di
`src/services/openim.js`.

**`waktu` diambil dari body, bukan dari header `mu-time`.** Addon menstempel `mu-time` baru tiap
percobaan ulang, sementara kodenya dikunci sekali. Pakai header, percobaan kedua tidak akan terbuka.

`jenis` ikut ke dalam `aad`, jadi mengubahnya bikin blob gagal dibuka. Nilainya `login`, `register`,
atau `notif` kalau jenisnya tidak disebut di notifnya. Bacalah dari body, jangan ditebak.

Gagal dibuka berarti tokennya beda atau isinya berubah di jalan. Yang gagal jangan dipakai:

```js
try {
  kode = bukaIsi(hasil.otp, { kedua: hasil.jenis, waktu: hasil.waktu, devices });
} catch {
  return res.json({ status: 'false', message: 'otp tidak bisa dibuka' });
}
```

Demo ini berhenti di mencatat. Di aplikasi sungguhan, di sinilah kodenya dikirim ke member lewat chat.

```
[15:53:48] CB    a=wachat1 d=08123456789  tanda tangan cocok
[15:53:48] OTP   jenis=notif kode=123456 → kirim ke 08123456789
```

Callback OTP wajib bertanda tangan. Yang tidak bertanda tangan ditolak addon dan tidak pernah sampai
ke sini.

## Keamanan

Token akun wajib. Akun yang tokennya kosong dijawab 409 di semua endpoint.

**Tanda tangan.** Tiap permintaan bawa dua header:

```
mu-time : <unix detik>
secure  : HMAC-SHA256(token, "field1|field2|...")
```

Yang ditandatangani daftar field, bukan byte body, jadi body boleh diformat ulang. Daftarnya beda per
endpoint dan urutannya bagian dari kontrak, semuanya di objek `BAHAN` pada `src/services/openim.js`:

```js
'/open-im/profil':    (p) => [p.devices],
'/open-im/mutasi':    (p) => [p.devices, p.limit ?? 0],
'/open-im/transfer':  (p) => [p.devices, p.reqid, p.tomember, p.nominal, p.pin],
```

Dua hal yang paling sering bikin tersandung: **field kosong tetap ikut** sebagai string kosong, dan
**field yang tidak dikirim pakai nilai bakunya** (`trxke` = `1`, bukan `0`).

`?a=` dan path ikut ditandatangani, jadi tanda tangan satu akun tidak bisa dipakai di akun lain, dan
tanda tangan `/open-im/profil` tidak bisa dipakai di `/open-im/profil-detail`.

**PIN.** Untuk `transaksi` dan `transfer`:

```
base64( nonce(12) + AES-256-GCM(SHA-256(token), nonce, pin, aad) + tag )
aad = akun | reqid | waktu | devices
```

`aad` mengikat PIN ke satu permintaan, jadi tidak bisa disalin ke permintaan lain. **PIN dienkripsi
dulu, baru ditandatangani**, jadi yang masuk daftar field itu ciphertext-nya.

Kotak yang sama dipakai arah balik untuk membuka OTP, lihat [OTP](#otp).

**Callback.** Arah balik pakai bahan berbeda, dan yang di-hash body mentahnya:

```
secure = HMAC-SHA256(token, waktu | akun | devices | <body mentah>)
```

Demo ini memeriksanya di tiap callback dan menolak yang tidak cocok.

## Tanggung jawab atas `devices`

Addon dan backend memperlakukan `devices` yang kamu kirim sebagai identitas member yang sudah benar.
Tidak ada lapisan di sisi mereka yang bisa memastikan permintaan itu betul-betul datang dari pemilik
nomor tersebut.

Kalau aplikasimu mengirim `devices` milik orang lain, transaksi dan pemotongan saldo terjadi atas
nama member itu, dan sistem menganggapnya sah.

- Pastikan pesan datang dari kanal resmimu dan dari akun yang sudah terautentikasi.
- Petakan sendiri akun-chat ke `devices`. Jangan pernah mengambilnya dari isi pesan yang diketik
  pengguna.
- Jangan pinjamkan `/kirim` ke pihak lain tanpa autentikasi. Endpoint itu setara dengan pintu ke
  saldo member.

Demo ini cuma mendengar di `127.0.0.1`. Kalau dibuka ke jaringan, autentikasi di depan `/kirim`
pekerjaan pertama.

## Mengubah aturan pesan

Tulis ulang fungsi `terjemah` di `src/helpers/perintah.js`. Balikannya dua bentuk:

```js
return { path: '/open-im/profil', payload: { devices } };  // dikenali
return { salah: 'format: status.<tujuan>' };               // ditolak di sini
```

Mau formatnya `beli t5 ke 08999999921 pin 123456`? Ubah fungsi itu saja, addon tidak perlu disentuh.

## Kalau tidak jalan

| Gejala | Sebab |
|---|---|
| `header 'secure' wajib` | `OPENIM_TOKEN` kosong padahal akun sudah punya Token |
| `tidak bisa menghubungi addon` | router addon belum ditekan **Jalankan** |
| `401 'secure' tidak cocok` | field kosong dilompati, atau nilai baku tidak dipakai |
| `401 'mu-time' meleset` | nilai `mu-time` terlalu jauh dari jam addon. Cek satuannya **detik**, bukan milidetik, lalu cek jam server aplikasi |
| `401 PIN gagal dibuka` | `aad` disusun dari nilai yang beda dengan body |
| `otp tidak bisa dibuka` | `waktu` diambil dari header `mu-time`, bukan dari `waktu` di body; atau `jenis` tidak ikut ke `aad` |
| `403` | IP belum terdaftar di Setting → Whitelist atau di **IP App** akun |
| `404` padahal akun ada | `OPENIM_AKUN` salah ketik |
| `409 belum punya token` | akun itu tokennya kosong, tekan Generate |
| callback tidak sampai | **URL Callback App** salah, atau `OPENIM_PORT` beda |
| `Device ... belum terdaftar hub admin` | **Jenis Device** akun tidak cocok dengan bentuk `devices` |
| `sudah pernah terjadi pada ...` | bukan error, itu hasil transaksi yang pertama |

Soal yang kedua dari bawah: jenis `whatsapp`/`telegram` butuh nomor HP yang terdaftar di backend,
jenis `jabber` boleh identifier bebas seperti JID atau email.

## Bacaan lanjutan

Dokumentasi lengkap semua endpoint: **atrilinks.com/pengembang/imcenter**
