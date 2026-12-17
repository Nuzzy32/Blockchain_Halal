# Data Model

Seluruh data disimpan on-chain di smart contract. Dokumen ini mendefinisikan struktur data, tipe, dan aturan validasinya.

## 1. Prinsip Desain Data

1. **Tidak ada data pribadi on-chain.** Blockchain bersifat publik dan permanen. Nama lengkap, NIK, alamat rumah, nomor telepon tidak pernah disimpan. Identitas diwakili alamat wallet dan nomor sertifikat.
2. **Nilai berkategori memakai enum.** Grade dan jenis pakan punya opsi terbatas, jadi disimpan sebagai angka, bukan string.
3. **Tipe data sekecil mungkin.** Umur sapi tidak perlu `uint256`. Timestamp cukup `uint64`.
4. **Struct disusun untuk packing.** Variabel kecil dikelompokkan supaya muat dalam satu slot 32 byte.

## 2. Enum

### Grade
```solidity
enum Grade {
    Unspecified,  // 0, nilai default
    Standard,     // 1
    Choice,       // 2
    Prime         // 3
}
```

### FeedType
```solidity
enum FeedType {
    Unspecified,  // 0
    GrassFed,     // 1, rumput
    GrainFed,     // 2, konsentrat biji-bijian
    Mixed,        // 3, campuran
    Organic       // 4, pakan organik bersertifikat
}
```

### SlaughterMethod
```solidity
enum SlaughterMethod {
    Unspecified,      // 0
    ManualNoStunning, // 1, manual tanpa pemingsanan
    ManualWithStunning// 2, manual dengan pemingsanan reversible
}
```

> Catatan: pemingsanan reversible masih diperdebatkan di kalangan otoritas halal. Sistem ini hanya mencatat apa yang dilakukan, tidak memberi penilaian sah atau tidaknya. Penilaian itu wewenang lembaga sertifikasi, bukan sistem ini.

### CattleStatus
```solidity
enum CattleStatus {
    Registered,   // 0, terdaftar di peternakan
    Slaughtered,  // 1, sudah disembelih
    Packaged      // 2, sudah dibuat kemasan
}
```

### PackageStatus
```solidity
enum PackageStatus {
    Created,   // 0, kemasan dibuat di RPH
    Shipped    // 1, dikirim ke distributor
}
```

> Nilai `Delivered` (sampai di retail) sengaja tidak ada: tidak ada fungsi yang mencatatnya dan PRD tidak mewajibkan pencatatan sampai di retail. Kalau nanti dibutuhkan, tambahkan bersama fungsi pencatatnya.

## 3. Struct

### CattleRecord

```solidity
struct CattleRecord {
    // slot 1 (24 byte)
    uint64  cattleId;
    uint16  ageInMonths;
    uint16  liveWeightKg;
    uint8   grade;           // Grade
    uint8   feedType;        // FeedType
    uint8   status;          // CattleStatus
    uint8   slaughterMethod; // SlaughterMethod
    uint32  packagedGrams;   // total berat seluruh kemasan dari sapi ini
    bool    exists;
    uint8   breed;           // Breed
    uint8   sex;             // Sex
    uint8   coatColor;       // CoatColor
    // slot 2 (32 byte)
    address farmer;
    uint64  registeredAt;
    uint32  photoBlock;      // blok berisi event CattlePhoto; 0 = tanpa foto
    // slot 3 (32 byte)
    address abattoir;
    uint64  slaughteredAt;
    uint32  anteMortemPhotoBlock; // blok berisi event AnteMortemPhoto; 0 = tanpa foto
    // slot 4-7
    bytes32 farmId;          // kode peternakan, bukan nama orang
    bytes32 slaughtermanId;  // ID sertifikat juru sembelih
    bytes32 halalCertNo;     // nomor sertifikat halal
    bytes32 eartag;          // nomor eartag di telinga sapi: pengikat catatan ke sapi fisik
}
```

> `slaughterMethod` sengaja ditaruh di slot 1 (bukan slot terpisah di akhir) karena slot 1 baru terisi 16 dari 32 byte, jadi tidak memakan slot tambahan.

`breed`, `sex`, `coatColor`, dan `photoBlock` mengisi ruang kosong di slot 1 dan 2. `eartag` butuh slot sendiri, jadi total 7 slot per sapi.

`packagedGrams` menjumlah berat seluruh kemasan dari sapi itu; tidak boleh melebihi berat hidup (lihat CONTRACTS.md createPackages).

Kenapa `bytes32` dan bukan `string`: `bytes32` berukuran tetap dan jauh lebih murah dari sisi gas. Nomor sertifikat dan kode peternakan panjangnya terbatas, jadi cukup ditampung. Konversi ke teks dilakukan di frontend.

### PackageRecord

```solidity
struct PackageRecord {
    // slot 1 (31 byte)
    uint64  packageId;
    uint64  cattleId;       // menunjuk ke sapi induk
    uint32  weightGrams;
    uint8   cutType;        // CutType
    uint8   status;         // PackageStatus
    bool    exists;
    uint64  packagedAt;
    // slot 2
    uint64  shippedAt;
    address distributor;
}
```

> `packagedAt` ditaruh di slot 1 karena slot itu baru terisi 23 dari 32 byte. Hasilnya 2 slot per kemasan, bukan 3 — hemat sekitar 22 ribu gas per kemasan saat createPackages.

### CutType

```solidity
enum CutType {
    Unspecified, // 0
    Sirloin,     // 1
    Tenderloin,  // 2
    Ribeye,      // 3
    Brisket,     // 4, sandung lamur
    Shank,       // 5, sengkel
    Ground,      // 6, daging giling
    Other        // 7
}
```

### Ciri fisik sapi

Supaya konsumen tahu sapi seperti apa asal dagingnya. Nilai 0 tetap `Unspecified` dan ditolak.

```solidity
enum Breed { Unspecified, Bali, Madura, PeranakanOngole, Limousin, Simmental, Brahman, Other }
enum Sex { Unspecified, Male, Female }
enum CoatColor { Unspecified, White, Grey, Cream, RedBrown, Black, Mixed }
```

### Foto sapi

Foto tidak disimpan di storage (30 KB = ~940 slot, ~19 juta gas), melainkan di event `CattlePhoto`
(sekitar 1 juta gas untuk 30 KB; terukur 853 ribu gas untuk satu `registerCattle` dengan foto 21 KB). Log event sama permanennya dengan storage, hanya tidak bisa dibaca
contract lain — dan memang hanya frontend yang perlu membacanya. Nomor blok event disimpan di
`photoBlock`, jadi halaman konsumen cukup meminta log satu blok itu.

Foto kedua, foto ante-mortem, diambil RPH saat mencatat sembelih dan dipancarkan lewat event
`AnteMortemPhoto` dengan cara yang sama (blok di `anteMortemPhotoBlock`, mengisi sisa slot 3, jadi tidak
menambah slot). Terukur 1,04 juta gas untuk `recordSlaughter` dengan foto 25,8 KB.

Frontend mengecilkan foto ke WebP/JPEG sekitar 10 KB (`TARGET_PHOTO_BYTES`; batas kontrak tetap 30 KB) lewat `<canvas>`. Terukur 425 ribu gas untuk `registerCattle` dengan foto 10 KB, dibanding 1,05 juta gas untuk 25,8 KB (sekaligus membuang EXIF, termasuk
lokasi GPS) di `frontend/src/photo.js`. Foto hanya ditampilkan kalau byte awalnya WebP, JPEG, atau PNG.

### Eartag

Nomor di anting telinga sapi, mengikat catatan on-chain ke sapi fisiknya. Tanpa ini, ID sapi
(`HCT-C-…`) hanya ada di sistem dan tidak bisa dicocokkan dengan hewan yang datang ke RPH.

- Unik: satu eartag hanya untuk satu sapi (`eartagToCattle`), jadi satu sapi fisik tidak bisa punya dua catatan.
- RPH mengetik ulang eartag dari telinga sapi saat mencatat sembelih; contract menolak kalau tidak sama
  (`EartagMismatch`). Hasilnya tercatat bahwa RPH sudah mencocokkan sapi fisik dengan catatannya, sambil
  membandingkan foto dari peternak.
- Frontend menormalisasi sebelum dikirim (spasi dibuang, huruf besar), supaya "id 3201" dan "ID3201" sama.
- Batasannya: data on-chain publik, jadi RPH yang curang tetap bisa menyalin eartag tanpa melihat sapinya.
  Ini mengurangi salah sapi karena kelalaian, bukan kecurangan yang disengaja (SECURITY A2).

## 4. Penyimpanan

```solidity
mapping(uint64 => CattleRecord)  private cattleRecords;
mapping(uint64 => PackageRecord) private packageRecords;
mapping(uint64 => uint64[])      private cattleToPackages;
mapping(bytes32 => uint64)       private eartagToCattle;   // eartag -> cattleId, menjaga keunikan

uint64 private nextCattleId  = 1;
uint64 private nextPackageId = 1;

mapping(address => mapping(bytes32 => bool)) private hasRole;
uint256 private adminCount;
```

`hasRole` dibaca lewat `checkRole`. `adminCount` dipakai untuk menolak pencabutan admin terakhir (SECURITY A4).

`cattleToPackages` menyimpan daftar kemasan dari tiap sapi. Berguna untuk menampilkan di dashboard RPH berapa kemasan yang sudah dibuat dari satu ekor.

> Perhatian: array ini bisa tumbuh panjang. Jangan pernah melakukan iterasi penuh atas array ini di dalam fungsi yang mengubah state, karena bisa kehabisan gas. Untuk fungsi view, pembacaan dengan paginasi lebih aman.

## 5. Aturan Validasi

### Registrasi sapi
| Field | Aturan |
|---|---|
| `ageInMonths` | Antara 6 dan 120. Di bawah 6 bulan bukan sapi potong, di atas 120 tidak masuk akal secara komersial |
| `liveWeightKg` | Antara 100 dan 1500 |
| `grade` | Tidak boleh `Unspecified` |
| `feedType` | Tidak boleh `Unspecified` |
| `breed`, `sex`, `coatColor` | Tidak boleh `Unspecified` |
| `farmId` | Tidak boleh kosong |
| `eartag` | Tidak boleh kosong dan belum dipakai sapi lain |
| `photo` | Maksimal 30.000 byte (`MAX_PHOTO_BYTES`). Boleh kosong di contract; form peternak mewajibkannya |

### Pencatatan penyembelihan
| Field | Aturan |
|---|---|
| Status sapi | Harus `Registered`. Sapi yang sudah disembelih tidak bisa dicatat dua kali |
| `eartag` | Harus sama dengan eartag saat didaftarkan |
| `slaughteredAt` | Tidak boleh di masa depan, tidak boleh sebelum `registeredAt` |
| `slaughtermanId` | Tidak boleh kosong |
| `halalCertNo` | Tidak boleh kosong |
| `slaughterMethod` | Tidak boleh `Unspecified` |

### Pembuatan kemasan
| Field | Aturan |
|---|---|
| Status sapi | Harus `Slaughtered` atau `Packaged` |
| `weightGrams` | Antara 100 dan 50000 |
| `cutType` | Tidak boleh `Unspecified` |
| Jumlah kemasan per panggilan | Maksimal 50, untuk mencegah kehabisan gas |
| Total berat kemasan per sapi | Tidak boleh melebihi `liveWeightKg × 1000` gram |

### Pencatatan pengiriman
| Field | Aturan |
|---|---|
| Status kemasan | Harus `Created` |
| `shippedAt` | Tidak boleh sebelum `packagedAt`, tidak boleh di masa depan |

## 6. Format ID

`cattleId` dan `packageId` berupa angka urut yang dibuat otomatis oleh contract. Tidak memakai input dari pengguna.

Alasan: kalau ID ditentukan pengguna, ada risiko tabrakan ID dan pengguna bisa menebak atau menyerobot ID milik orang lain. Angka urut dari contract menghilangkan masalah itu.

Untuk tampilan di label kemasan, angka diformat dengan awalan supaya lebih mudah dibaca manusia:

```
Sapi    : HCT-C-000042
Kemasan : HCT-P-001337
```

Format ini hanya untuk tampilan. Yang disimpan di contract tetap angka murni.

## 7. Event

Setiap perubahan state memancarkan event. Event lebih murah dari storage dan bisa dibaca frontend untuk menampilkan riwayat.

```solidity
event CattleRegistered(
    uint64 indexed cattleId,
    address indexed farmer,
    bytes32 farmId,
    uint64 timestamp
);

event CattlePhoto(
    uint64 indexed cattleId,
    bytes photo              // hanya dipancarkan kalau foto tidak kosong
);

event AnteMortemPhoto(
    uint64 indexed cattleId,
    bytes photo              // foto sapi hidup sebelum disembelih, dari RPH; hanya kalau tidak kosong
);

event CattleSlaughtered(
    uint64 indexed cattleId,
    address indexed abattoir,
    bytes32 halalCertNo,
    uint64 slaughteredAt
);

event PackageCreated(
    uint64 indexed packageId,
    uint64 indexed cattleId,
    uint8 cutType,
    uint32 weightGrams
);

event PackageShipped(
    uint64 indexed packageId,
    address indexed distributor,
    uint64 shippedAt
);

event RoleGranted(address indexed account, bytes32 indexed role);
event RoleRevoked(address indexed account, bytes32 indexed role);
```

## 8. Data yang Sengaja Tidak Disimpan

| Data | Alasan |
|---|---|
| Nama peternak | Data pribadi, cukup alamat wallet dan kode peternakan |
| Nama juru sembelih | Data pribadi, cukup ID sertifikatnya |
| Alamat dan nomor telepon | Data pribadi, tidak relevan untuk ketertelusuran |
| Harga jual | Informasi komersial sensitif, tidak perlu publik |
| Koordinat GPS peternakan | Berpotensi mengungkap lokasi properti pribadi |
