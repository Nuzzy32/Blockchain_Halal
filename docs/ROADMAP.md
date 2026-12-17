# Roadmap

Status saat ini (2026-12-17): **Contract v1 sudah di-deploy ke Polygon Amoy dan terverifikasi di Sourcify; situs v1 online di GitHub Pages. Berikutnya: isi data demo di Amoy dan uji di ponsel**

Estimasi total 5 sampai 6 minggu dengan ritme santai. Sesuaikan dengan tenggat tugas. Kalau waktu mepet, urutan fase tetap sama, hanya durasinya yang dipadatkan.

---

## Fase 0 — Riset dan Penentuan Scope
**Durasi:** 2 sampai 3 hari
**Status:** Selesai

- [x] Tentukan aktor sistem
- [x] Finalisasi data yang dicatat
- [x] Putuskan model dua level ID (sapi dan kemasan)
- [x] Masukkan data halal ke dalam scope
- [x] Susun dokumentasi project

**Checkpoint:** Dokumentasi lengkap tersedia di folder `docs/`

---

## Fase 1 — Dasar Blockchain dan Solidity
**Durasi:** 4 sampai 5 hari
**Status:** Selesai (dikuasai lewat purwarupa v0: deploy Remix ke Amoy, transaksi nyata tercatat di docs/deployment.md)

- [x] Pahami konsep dasar: block, transaksi, gas, wallet, testnet
- [x] Pasang MetaMask, tambahkan jaringan Polygon Amoy
- [x] Ambil token testnet dari faucet
- [x] Latihan Solidity: struct, mapping, enum, modifier, event
- [x] Deploy contract sederhana lewat Remix ke Amoy
- [x] Panggil fungsinya dari Remix dan lihat hasilnya di block explorer

**Checkpoint:** Bisa menjelaskan dengan kalimat sendiri apa yang terjadi saat sebuah transaksi dikirim

**Sumber belajar:** Solidity by Example, CryptoZombies, dokumentasi resmi Solidity

**Catatan:** Jangan lewati fase ini dan langsung menyalin kode jadi. Kalau tidak paham dasarnya, akan kesulitan menjawab pertanyaan dosen saat presentasi.

---

## Fase 2 — Setup Project dan Struktur Contract
**Durasi:** 2 hari
**Status:** Selesai

- [x] Inisialisasi project Hardhat
- [x] Setup `.gitignore` dan `.env.example` sebelum commit pertama
- [x] Buat repository Git, commit pertama
- [x] Tulis kerangka contract: enum, struct, mapping, custom error
- [x] Implementasi sistem peran
- [x] Test manajemen peran

**Checkpoint:** `npx hardhat compile` berhasil, test peran lulus

---

## Fase 3 — Implementasi Smart Contract
**Durasi:** 5 sampai 6 hari
**Status:** Selesai (deploy 17 Desember 2026, lihat docs/deployment-v1.md)

- [x] Implementasi `registerCattle` beserta validasinya
- [x] Implementasi `recordSlaughter` beserta data halal
- [x] Implementasi `createPackages` dengan batas batch
- [x] Implementasi `recordShipping`
- [x] Implementasi seluruh fungsi baca
- [x] Tulis unit test jalur normal
- [x] Tulis unit test jalur penolakan
- [x] Ciri fisik sapi (ras, jenis kelamin, warna) dan foto di event `CattlePhoto`
- [x] Eartag unik per sapi, wajib dicocokkan RPH saat sembelih
- [x] Masukan dosen: foto ante-mortem oleh RPH (event `AnteMortemPhoto`) dan nama juru sembelih dari daftar di luar blockchain (69 test lulus)
- [x] Kumpulkan POL Amoy (1 POL dari faucet resmi Polygon), minimal sekitar 0,25 POL untuk satu alur demo (lihat docs/demo-presentasi.md) (lihat catatan di bawah)
- [x] Deploy ke Polygon Amoy (`0xCD153052Ca624D2E52349D8A79Dc31AE940bEb07`)
- [x] Verifikasi contract (Sourcify, exact match)

**Checkpoint:** Seluruh test lulus, contract terverifikasi dan bisa dibaca publik di explorer

**Ini fase terpenting.** Kalau contract sudah benar dan teruji, sisanya jauh lebih mudah.

**Catatan POL (2026-11-22):** deploy butuh 2,4 juta gas, sekitar 0,135 POL pada gas price 56 gwei. Pendaftaran sapi dengan foto sekitar 0,06 POL per sapi (terukur 1,05 juta gas untuk foto 25,8 KB). Saldo empat wallet v0 saat itu totalnya sekitar 0,033 POL. Faucet resmi Polygon sudah tidak aktif, jadi pakai faucet pihak ketiga atau minta transfer dari teman. **Update 2026-12-17:** target foto diturunkan ke sekitar 10 KB; terukur 425 ribu gas untuk `registerCattle` dengan foto 10 KB (sekitar 0,026 POL pada 60 gwei), jadi satu alur demo sekitar 0,25 POL.

---

## Fase 4 — Frontend Pengguna Internal
**Durasi:** 5 sampai 6 hari
**Status:** Selesai di jaringan lokal, menunggu deploy Amoy untuk checkpoint explorer

- [x] Setup React dan Vite dan Tailwind
- [x] Terapkan token dari `design-system/traceability-sapi/MASTER.md`
- [x] Integrasi koneksi wallet lewat MetaMask
- [x] Deteksi peran wallet, kunci form yang tidak sesuai
- [x] Halaman admin untuk manajemen peran
- [x] Form peternak untuk registrasi sapi, termasuk foto (dikecilkan di browser, EXIF dibuang), ciri fisik, dan eartag
- [x] Form RPH untuk pencatatan sembelih, termasuk pencocokan foto dan eartag
- [x] Form RPH untuk pembuatan kemasan
- [x] Form distributor untuk pencatatan kirim
- [x] Tangani status loading, error, dan sukses di setiap form
- [ ] Tampilkan tautan block explorer setelah transaksi berhasil (kode sudah ada, baru muncul di jaringan Amoy)

**Checkpoint:** Data yang diinput lewat frontend benar-benar tercatat di blockchain dan terlihat di explorer

---

## Fase 5 — QR Code dan Halaman Konsumen
**Durasi:** 4 hari
**Status:** Selesai di jaringan lokal

- [x] Generate QR per kemasan setelah dibuat
- [x] Fitur unduh QR sebagai gambar untuk dicetak
- [ ] Halaman cetak label berisi beberapa QR sekaligus
- [x] Rute publik `?trace=<packageId>` (query param karena GitHub Pages)
- [x] Komponen linimasa riwayat
- [x] Foto, ciri fisik, dan eartag sapi di halaman konsumen
- [x] Tampilan kemasan tidak ditemukan yang ramah
- [x] Bagian verifikasi dengan tautan ke explorer
- [ ] Uji buka halaman di ponsel tanpa wallet terpasang

**Checkpoint:** QR dicetak, dipindai pakai kamera ponsel, halaman terbuka dan data benar

**Ini bagian yang paling berkesan saat demo.** Pastikan berjalan mulus.

---

## Fase 6 — Pengujian Menyeluruh
**Durasi:** 3 hari
**Status:** Belum mulai (matriks uji di `docs/testing.md` sudah memuat foto dan eartag)

- [ ] Ulangi `docs/testing.md` dengan MetaMask asli, bukan penyedia uji
- [ ] Uji alur penuh dari registrasi sampai pemindaian
- [ ] Uji kasus batas: umur di luar rentang, tanggal masa depan, batch terlalu besar
- [ ] Uji akses ditolak untuk wallet tanpa peran
- [ ] Uji tampilan di beberapa ukuran layar
- [ ] Periksa kontras dan aksesibilitas dasar
- [ ] Pastikan tidak ada error di konsol browser
- [ ] Jalankan daftar periksa keamanan di `SECURITY.md`

**Checkpoint:** Alur penuh berjalan tanpa error, daftar periksa keamanan lulus semua

---

## Fase 7 — Dokumentasi dan Laporan
**Durasi:** 3 sampai 4 hari
**Status:** Belum mulai

- [ ] Kumpulkan tangkapan layar tiap tahap
- [ ] Catat hash transaksi sebagai bukti pencatatan nyata
- [ ] Tulis laporan: latar belakang, arsitektur, implementasi, pengujian
- [ ] Tulis bagian keterbatasan sistem secara jujur
- [ ] Rapikan README
- [ ] Siapkan slide presentasi
- [ ] Rekam video demo sebagai cadangan kalau testnet bermasalah saat presentasi

**Checkpoint:** Laporan dan slide siap, bukti transaksi terkumpul

---

## Fase 8 — Persiapan Presentasi
**Durasi:** 1 hari
**Status:** Belum mulai

- [ ] Latihan demo dari awal sampai akhir
- [ ] Siapkan data contoh yang sudah terisi, supaya demo tidak perlu input dari nol
- [ ] Siapkan jawaban untuk pertanyaan yang mungkin muncul

**Pertanyaan yang kemungkinan besar ditanyakan dosen:**

1. Kenapa harus blockchain, kenapa tidak database biasa saja?
2. Bagaimana kalau orang yang menginput datanya berbohong? (eartag + foto membantu menangkap salah sapi karena lalai, bukan penipuan yang disengaja; lihat SECURITY.md A2)
3. Siapa yang membayar biaya gas kalau ini dipakai sungguhan?
4. Apa bedanya dengan sistem sertifikasi halal yang sudah ada?
5. Kenapa memilih Polygon dan bukan Ethereum?
6. Bagaimana kalau kemasan QR-nya dipalsukan?
7. Apakah data pribadi peternak aman?

Jawaban untuk nomor 1, 2, 4, dan 7 sudah tersedia di `README.md` dan `SECURITY.md`. Baca ulang sebelum presentasi.

---

## Yang Dipotong Kalau Waktu Tidak Cukup

Urutan pemotongan, dari yang paling aman dipotong:

1. Dukungan dua bahasa
2. Dashboard statistik admin
3. Scanner QR di dalam aplikasi, cukup andalkan kamera bawaan ponsel
4. Halaman cetak label massal, cukup unduh QR satu per satu
5. Penyempurnaan visual frontend, fungsional lebih penting daripada cantik

**Yang tidak boleh dipotong:** smart contract, kontrol akses, halaman konsumen, dan unit test. Empat ini adalah inti nilai project.

---

## Pengembangan di Luar Scope Tugas

Kalau nanti project ini dilanjutkan:

- Sensor IoT yang menulis data suhu rantai dingin langsung ke blockchain tanpa campur tangan manusia
- Tanda tangan ganda, misalnya pencatatan halal butuh persetujuan RPH dan pengawas sertifikasi
- Integrasi dengan basis data sertifikasi halal resmi
- Aplikasi mobile khusus dengan pemindai bawaan
- Dukungan multi-hewan, tidak hanya sapi
