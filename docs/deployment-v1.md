# Deployment v1.0 — CattleRegistry

Contract purwarupa v0 (`CattleTraceability`) tetap hidup di alamat lamanya dan masih dipakai situs GitHub Pages; lihat `docs/deployment.md`. Dokumen ini khusus contract v1.0.

## Compiler

| | |
|---|---|
| Solidity | `0.8.28` |
| Optimizer | enabled, 200 runs |
| Build profile | `production` |

## Cara deploy (dijalankan owner)

Private key hanya pernah diketik owner sendiri. Jangan pernah menempelkannya ke chat, file, atau commit.

1. Pastikan wallet **Owner** (`0x088Da3284A7Ee0735e2b7962ce2e236F148A51db`) punya test POL dari faucet Polygon Amoy.
2. Simpan private key Owner ke keystore terenkripsi Hardhat. Perintah ini meminta password keystore baru, lalu private key (MetaMask → Account details → Show private key):

   ```bash
   npx hardhat keystore set AMOY_PRIVATE_KEY
   ```

3. Deploy dan berikan peran ke tiga wallet aktor:

   ```bash
   npx hardhat run --build-profile production scripts/deploy.js --network amoy
   ```

   Kalau perintah ini berhenti dengan error **setelah** baris `Contract :` tercetak, **jangan jalankan ulang** — itu akan membuat contract kedua. Simpan output-nya dan kirim ke Claude; peran yang belum terpasang bisa diberikan manual lewat `grantRole`.

4. Verifikasi kode sumber di Sourcify (tanpa API key), ganti `<ALAMAT>` dengan alamat dari langkah 3:

   ```bash
   npx hardhat verify sourcify --network amoy <ALAMAT>
   ```

   Perintah ini juga meminta password keystore, karena memakai jaringan `amoy`.

5. Salin seluruh output langkah 3 dan 4 ke tabel di bawah.

## Pengembangan lokal (tanpa POL)

Frontend dikembangkan melawan node Hardhat di laptop. Datanya simulasi dan hilang setiap node dimatikan.

1. Jalankan node (biarkan terminal ini terbuka):

   ```bash
   npx hardhat node
   ```

   Frontend menghubungi node lewat proxy `/rpc` (`frontend/vite.config.js`), jadi node cukup mendengar di `127.0.0.1`.

2. Di terminal lain, deploy dan isi contoh data:

   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   npx hardhat run scripts/seed.js --network localhost
   ```

3. Jalankan frontend: `cd frontend && npm run dev -- --port 5175`, buka `http://localhost:5175/Blockchain_Halal/`.

   Untuk dibuka dari ponsel se-Wi-Fi, tambahkan `--host` lalu buka `http://<ip-laptop>:5175/Blockchain_Halal/`. Dari jaringan lain (misalnya saat presentasi), lihat `docs/demo-presentasi.md`.

4. MetaMask: tambah jaringan **Hardhat Local** (RPC `http://127.0.0.1:8545`, chainId `31337`, simbol `ETH`), lalu import akun tes Hardhat. Private key-nya tercetak di terminal langkah 1 — publik dan hanya berlaku di node lokal, jangan pernah dipakai di jaringan lain.

   | Akun Hardhat | Peran | Alamat |
   |---|---|---|
   | #0 | Admin (deployer) | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` |
   | #1 | Peternak | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` |
   | #2 | RPH | `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC` |
   | #3 | Distributor | `0x90F79bf6EB2c4f870365E785982E1f101E93b906` |

5. Setiap node dijalankan ulang: ulangi langkah 2, lalu di MetaMask **Settings → Advanced → Clear activity tab data** untuk tiap akun, supaya nonce tidak bentrok.

## Setelah deploy ke Amoy

1. Isi `address` dan `deployBlock` pada `NETWORKS.amoy` di `frontend/src/chain.js` dari tabel di bawah.
2. `npm run export-abi && npm run check` — harus mencetak `✓ ABI…` dan `✓ Contract ada di Amoy…`.
3. `git diff --exit-code frontend/src/CattleRegistry.abi.json` — harus tidak mencetak apa pun. Kalau mencetak diff, artinya contract berubah sejak frontend terakhir dibangun — berhenti dan uji ulang sebelum lanjut.
4. Commit `frontend/src/chain.js` (dan `frontend/src/CattleRegistry.abi.json` kalau ikut berubah) sebelum `npm run deploy` — situs yang di-deploy harus dibangun dari kode yang sudah tercatat di Git.
5. `cd frontend && npm run deploy` — pengaman `predeploy` menolak jalan selama alamat Amoy masih kosong, `deployBlock` masih 0, atau contract tidak ditemukan di alamat itu.

## Contract

| | |
|---|---|
| Network | Polygon Amoy testnet |
| chainId | `80002` |
| RPC | `https://polygon-amoy-bor-rpc.publicnode.com` |
| Explorer | `https://amoy.polygonscan.com` |
| Alamat contract | [`0xCD153052Ca624D2E52349D8A79Dc31AE940bEb07`](https://amoy.polygonscan.com/address/0xCD153052Ca624D2E52349D8A79Dc31AE940bEb07) |
| Tx hash deploy | `0xb8d71c9fae2cbe2e4e54d90f184e7c3fb5976a23b92527c52646758b6c3e7b2e` |
| Blok deploy | `55654750` |
| Tanggal deploy | 17 Desember 2026 (gas price 80 gwei) |
| Terverifikasi (Sourcify) | ya, *exact match*, 17 Desember 2026: https://sourcify.dev/server/repo-ui/80002/0xCD153052Ca624D2E52349D8A79Dc31AE940bEb07 |

## Peran

| Peran | Label MetaMask | Alamat | Tx hash `grantRole` |
|---|---|---|---|
| `ADMIN_ROLE` (deployer) | `Owner` | `0x088Da3284A7Ee0735e2b7962ce2e236F148A51db` | otomatis di constructor |
| `FARMER_ROLE` | `Peternak` | `0x060b8A144800DAB4b638c3e350613BE744aF8A6c` | `0xe9641ccf0eebd1483efcb4147cf574af01e395bc094c86f2e2e97e8d91c76e0c` |
| `ABATTOIR_ROLE` | `RumahPotong` | `0x4cb58bd06DE17e01079441Ebcd98DCE11238b476` | `0xd59a8cc83a5aa796b7a3a425935f71790ce75418052c4d65ecd17d869f8fd880` |
| `DISTRIBUTOR_ROLE` | `Distributor` | `0x6a9f05b6D81a5061a85ef2B3998b9dB811717e11` | `0xd5429caf69f0d0baa81fc8b9ed51dd0b4ddad57ebbfda2dd8b432bb3062a157b` |

> SECURITY A4 menyarankan minimal dua admin. Setelah deploy, pertimbangkan `grantRole(<wallet kedua>, ADMIN_ROLE)` dari wallet Owner, supaya contract tidak mati kalau private key Owner hilang.
