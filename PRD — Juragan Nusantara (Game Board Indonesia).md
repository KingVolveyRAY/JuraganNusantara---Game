# PRD: Juragan Nusantara (Game Board 3D Low-Poly Indonesia)

*Game papan multiplayer 3D low-poly bertema Indonesia | Versi 1.0 (Finalized) | 13 Desember 2026 | Platform awal: Android (.apk) dan Web Interaktif*

## 1. Ringkasan Produk

**Juragan Nusantara** adalah game papan multiplayer 3D low-poly untuk Android dan Web. Dua sampai empat pemain (2 sampai 4 orang) berkeliling papan kepulauan Nusantara, membeli dan mengembangkan wilayah, menagih sewa dari lawan, menggunakan skill unik karakter, serta bersaing menguasai pulau atau membuat lawan bangkrut.

Pemain bisa bermain bersama teman (**Mabar** lewat Room Online dengan kode atau tautan WhatsApp maupun Mabar Lokal 4 pemain), atau bermain melawan **Bot AI (3 level kesulitan)** untuk melakukan **grinding Koin dan Diamond** guna membuka karakter baru, upgrade power-up, dan koleksi tema papan sesuai rarity.

Lima pilar utama Juragan Nusantara:

1. **Papan 3D Low-Poly Hidup** : petak kepulauan Nusantara dengan bangunan bertumbuh (Warung, Rumah Adat, Vila, Landmark), ombak bergerak, dadu 3D berputar, dan kilau visual dinamis.
2. **Karakter Nusantara, Fabel, dan Dedemit Lucu** : selain pahlawan daerah, tersedia karakter tokoh fabel Indonesia (Si Kancil, Lutung Kasarung, Garuda Muda, Timun Mas) serta tokoh dedemit populer versi imut dan ramah semua umur (Bang Pocong, Neng Kunti, Tuyul Juragan, Mbah Genderuwo).
3. **Gratis Dimainkan dengan Loop Grinding Adil** : tanpa pay-to-win. Hadiah Koin dan Diamond berbeda untuk Juara 1, 2, 3, dan 4 mendorong pemain terus bermain untuk membuka kosmetik, power-up, dan tema.
4. **Tema Daerah, Musiman, dan Fantasi Berbasis Rarity** : tema dasar dan beberapa tema musiman gratis di awal; tema lainnya dibuka memakai Koin dan Diamond sesuai rarity (Common, Rare, Epic, Legendary, Mythic).
5. **Ringan dan Cepat Rilis** : dibangun menjadi aplikasi Android `.apk` siap instal lewat GitHub dan didukung database cloud **Neon Lakebase Postgres** untuk profil, inventori, leaderboard, dan room mabar.

---

## 2. Identitas Visual dan Referensi Desain

Untuk menjawab arah visual **Juragan Nusantara**, berikut identitas visual resmi (detail token lengkap ada di `docs/DESIGN.md`):

### 2.1 Gaya Visual: 3D Low-Poly Nusantara Diorama
- **Estetika**: Poligon bersih berfaset (faceted low-poly) dengan pencahayaan hangat khas tropis Nusantara, bayangan lembut, partikel kelopak/kilau emas, dan animasi bangunan yang muncul dari tanah saat di-upgrade.
- **Referensi Visual**:
  - *Diorama & Keterbacaan Papan*: terinspirasi kejernihan geometri low-poly ala **Monument Valley**, **Dorfromantik**, dan **Poly Bridge** sehingga tiap pulau mudah dibedakan di layar HP kecil.
  - *Ekspresi & Energi Pesta Papan*: terinspirasi keceriaan papan interaktif ala **Mario Party** dan **Animal Crossing** dengan pion ekspresif, dadu memantul, dan perayaan kemenangan.
  - *Akar Budaya Indonesia*: ornamen geometris batik **Kawung dan Parang**, atap Rumah Gadang, Pura Candi Bentar Bali, Tongkonan Toraja, Monas, Jam Gadang, dan perahu Pinisi.

### 2.2 Palet Warna Resmi
| Peran | Nama Warna | Hex | Penggunaan |
| --- | --- | --- | --- |
| Core 1 | Laut Nusantara (Deep Archipelago Teal) | `#0E3B43` | Permukaan utama, lautan papan, navigasi |
| Core 2 | Emas Majapahit (Keraton Gold) | `#D99B26` | Mata uang, mahkota juara, kilau prestasi |
| Core 3 | Terakota Nusantara (Merah Bata) | `#C8432E` | Tombol aksi utama (Lempar Dadu / Beli), aksen lokal |
| Accent | Zamrud Khatulistiwa (Tropical Jade) | `#19A974` | Indikator giliran aktif, transaksi berhasil, properti |
| Surface Light | Kertas Lontar (Warm Ivory) | `#FBF7EE` | Latar mode terang yang hangat dan nyaman dibaca |
| Surface Dark | Malam Keraton (Deep Slate Teal) | `#0B1A1E` | Latar mode gelap yang kontras dan elegan |

### 2.3 Tipografi dan Maskot
- **Tipografi**: `Bricolage Grotesque` untuk judul ekspresif berkarakter permainan + `Plus Jakarta Sans` (karya desainer Indonesia) untuk keterbacaan UI dan nominal rupiah (`tabular-nums`).
- **Maskot Resmi**: **Si Cili (Kancil Juragan)**, karakter kancil 3D low-poly cerdas memakai ikat kepala/udeng batik Emas-Teal, rompi Zamrud, dan membawa koin emas Nusantara. Si Cili memandu pemain di tutorial, lobi, serta video dan poster showcase.

---

## 3. Target Pengguna dan Mode Permainan

| Mode | Pemain | Internet | Tujuan Utama |
| --- | --- | --- | --- |
| **Vs Bot (Grinding)** | 1 pemain + 1 sampai 3 bot | Offline / Online | Grinding Koin, Diamond, dan XP melawan bot (Mudah, Sedang, Jago) |
| **Mabar Lokal (Berempat)** | 2 sampai 4 pemain | Offline | Main bareng satu perangkat (pass-and-play) bersama teman atau keluarga |
| **Room Pribadi Online** | 2 sampai 4 pemain | Online (Neon DB) | Buat kode room 6 huruf dan bagikan tautan WhatsApp untuk mabar |
| **Mode Cepat** | 2 sampai 4 pemain | Offline / Online | 12 ronde, pemenang ditentukan kekayaan bersih tertinggi (10 sampai 15 menit) |
| **Mode Klasik** | 2 sampai 4 pemain | Offline / Online | Menang lewat lawan bangkrut atau menguasai 3 pulau / 4 hub transportasi |

---

## 4. Gameplay Inti dan Ekonomi Papan (Saldo Awal Rp 1.500.000)

### 4.1 Alur Giliran
1. **Awal giliran**: efek aktif diproses (cooldown skill berkurang, bunga pasif karakter berjalan). Pemain bisa mengaktifkan Skill Karakter atau Kartu Simpan.
2. **Lempar 2 Dadu 3D**: pion melompat petak demi petak dengan animasi 3D. Dadu kembar memberi lemparan tambahan; kembar 3 kali berturut-turut masuk Pos Ronda.
3. **Resolusi petak**: beli tanah kosong, upgrade bangunan milik sendiri, bayar sewa ke pemilik, ambil alih properti lawan, ambil Kartu Rezeki/Takdir/Simpan, bayar pajak, atau aktifkan Festival.
4. **Akhiri giliran**: beralih ke pemain berikutnya (atau bot mengambil keputusan otomatis berdasarkan heuristik tingkat kesulitan).

### 4.2 Ekonomi di Dalam Match (Skala Rp 1.500.000)
Seluruh parameter harga disetarakan proporsional terhadap modal awal **Rp 1.500.000** agar ritme pembelian properti terasa cepat dan seru sejak ronde pertama:

- **Saldo awal pemain**: **Rp 1.500.000**
- **Gaji melewati Gerbang Nusantara (Start)**: **Rp 200.000**
- **Biaya upgrade per level**: 50% dari harga tanah
- **Sewa berdasarkan level**: Tanah 15% | Level 1 (Warung) 35% | Level 2 (Rumah Adat) 70% | Level 3 (Vila) 115% | Landmark 180%
- **Bonus Kuasai Pulau** (3 petak satu pulau): sewa seluruh petak di pulau tersebut ×1,5
- **Ambil Alih Properti Lawan**: 2× total nilai properti (Landmark tidak bisa diambil alih)
- **Pajak Daerah**: Rp 60.000 atau 10% kas (mana yang lebih kecil), masuk ke **Pot Gotong Royong**
- **Bebas Pos Ronda**: dadu kembar, bayar Rp 60.000, atau pakai Kartu Bebas Pos Ronda
- **Jual aset saat kas kurang**: upgrade kembali 50%, tanah kembali 70%. Jika aset habis dan kas negatif, pemain bangkrut
- **Hub Transportasi (4 Hub)**: harga Rp 200.000; sewa Rp 30.000 / 60.000 / 120.000 / 240.000 untuk 1 sampai 4 hub dimiliki

| Tier Pulau | Harga Tanah | Pulau (Papan Peta Nusantara) |
| --- | --- | --- |
| Tier 1 | Rp 80.000 | Sumatera (Danau Toba, Bukittinggi, Palembang) |
| Tier 2 | Rp 120.000 | Kalimantan (Banjarmasin, Pontianak, Samarinda) |
| Tier 3 | Rp 160.000 | Sulawesi (Makassar, Manado, Toraja) |
| Tier 4 | Rp 220.000 | Bali & Nusa Tenggara (Ubud Bali, Mandalika, Labuan Bajo) |
| Tier 5 | Rp 280.000 | Jawa (Yogyakarta, Surabaya, Jakarta) |
| Tier 6 | Rp 350.000 | Maluku & Papua (Ambon, Raja Ampat, Jayapura) |

### 4.3 Kondisi Menang
1. **Bangkrut**: pemain terakhir yang bertahan menang.
2. **Kuasai Pulau (Monopoli Nusantara)**: menguasai 3 pulau penuh, atau memiliki seluruh 4 Hub Transportasi.
3. **Batas Ronde (Mode Cepat)**: kekayaan bersih tertinggi (kas + nilai tanah + nilai bangunan) pada akhir ronde ke-12.

---

## 5. Sistem Grinding, Mata Uang, dan Hadiah Peringkat

Game dirilis **100% gratis** tanpa pay-to-win. Semua kosmetik, tema papan, karakter baru, dan upgrade power-up diperoleh dengan bermain dan meraih peringkat setinggi mungkin:

| Peringkat Match | Hadiah Koin | Hadiah Diamond | XP Akun |
| --- | --- | --- | --- |
| **Juara 1 (Juragan Utama)** | +500 Koin | +25 Diamond | +150 XP |
| **Juara 2 (Saudagar)** | +320 Koin | +12 Diamond | +100 XP |
| **Juara 3 (Pengusaha)** | +180 Koin | +6 Diamond | +70 XP |
| **Juara 4 (Perintis)** | +90 Koin | +2 Diamond | +45 XP |

**Pengali Grinding**:
- Bot Mudah: ×1,0 | Bot Sedang: ×1,15 | Bot Jago: ×1,35
- Mabar Online 4 Pemain: ×1,25
- Bonus Kuasai Pulau: +100 Koin & +5 Diamond ekstra

---

## 6. Roster Karakter: Nusantara, Fabel Indonesia, dan Dedemit Nusantara

Total **12 karakter playable** sejak v1.0 yang dibagi ke 3 faksi. Setiap karakter memiliki 1 Pasif + 1 Skill Aktif dan bisa di-upgrade dari Level 1 sampai Level 5 memakai Koin & Diamond hasil grinding (+6% efektivitas per level, cooldown berkurang 1 ronde di Level 5).

### 6.1 Faksi Pahlawan Nusantara
| Karakter | Peran | Status Buka | Pasif | Skill Aktif (Cooldown) |
| --- | --- | --- | --- | --- |
| **Aji** | Pedagang Pasar | Gratis (Starter) | Diskon beli tanah 8% | *Obral Pasar*: diskon upgrade 50% di giliran ini (4 ronde) |
| **Laras** | Penari Keraton | Gratis (Starter) | Gaji Start +15% | *Panggung Pesona*: sewa semua properti +50% selama 2 ronde (5 ronde) |
| **Daeng** | Pelaut Pinisi | 900 Koin | Sewa hub transportasi -30% | *Layar Terkembang*: geser hasil dadu ±1 petak (4 ronde) |
| **Kirana** | Pemahat Bali | 1.200 Koin / 25 Diamond | Biaya bangun Landmark -15% | *Pesta Seni*: pasang Festival ×2 pada satu properti (5 ronde) |

### 6.2 Faksi Tokoh Fabel Indonesia
| Karakter | Inspirasi Fabel | Status Buka | Pasif | Skill Aktif (Cooldown) |
| --- | --- | --- | --- | --- |
| **Si Cili (Kancil)** | Cerita Si Kancil (Maskot) | Gratis (Starter) | Diskon Pajak Daerah 25% | *Lompat Cerdik*: lompat langsung ke petak kosong terdekat di depan (4 ronde) |
| **Lutung Kasarung** | Legenda Sunda | 1.300 Koin / 30 Diamond | Upgrade pertama tiap pulau diskon 25% | *Berkah Rimba*: naikkan 1 level properti milik sendiri gratis (6 ronde) |
| **Garuda Saka** | Burung Garuda Nusantara | 2.000 Koin / 55 Diamond | Gaji Start +20% | *Sayap Nusantara*: terbang ke petak pilihan mana pun (6 ronde) |
| **Timun Mas** | Cerita Rakyat Jawa | 1.600 Koin / 40 Diamond | Kebal efek mundur Kartu Takdir | *Biji Emas*: dapat bonus Rp 120.000 + tameng 1 giliran (5 ronde) |

### 6.3 Faksi Tokoh Dedemit Nusantara (Lucu, Stylish, Ramah Semua Umur)
Semua karakter dedemit dirancang dalam gaya **3D low-poly chibi/ekspresif yang jenaka dan bersahabat**, bukan horor gelap.

| Karakter | Inspirasi Folklor | Status Buka | Pasif | Skill Aktif (Cooldown) |
| --- | --- | --- | --- | --- |
| **Bang Poci (Pocong)** | Pocong Kocak | Gratis (Starter) | Dadu ganjil berpeluang bonus +Rp 45.000 | *Lompat Kaget*: bebas bayar sewa 1 kali + bonus lompat 2 petak (5 ronde) |
| **Neng Melati (Kunti)** | Kuntilanak Cantik | 1.500 Koin / 35 Diamond | Sewa properti Festival +30% | *Tawa Hoki*: nyalakan Festival ×2 di properti termahalmu (5 ronde) |
| **Yul Juragan (Tuyul)** | Tuyul Pemburu Koin | 2.200 Koin / 60 Diamond | Melewati Start dapat bonus sedot Rp 35.000 dari lawan | *Panen Koin*: tarik 6% kas dari tiap lawan (6 ronde) |
| **Mbah Gendru (Genderuwo)** | Penjaga Pohon Beringin | 2.500 Koin / 75 Diamond | Biaya Ambil Alih properti lawan -20% | *Benteng Beringin*: kebal Ambil Alih dan sewa 1 giliran (6 ronde) |

---

## 7. Katalog Tema Papan dan Sistem Rarity

Beberapa tema utama dan musiman diberikan **Gratis di awal** agar pemain langsung merasakan variasi visual, sedangkan tema lainnya dibuka menggunakan **Koin dan Diamond** sesuai tingkat Rarity:

| Tema | Kategori | Rarity | Harga Buka | Suasana 3D & Pencahayaan |
| --- | --- | --- | --- | --- |
| **Peta Nusantara** | Dasar | Gratis (Starter) | 0 | Laut biru-teal cerah, awan tropis, 6 pulau warna khas |
| **Bali Senja** | Daerah | Gratis (Starter) | 0 | Matahari terbenam keemasan, pura, kelopak kamboja |
| **Semarak 17 Agustus** | Musiman | Gratis (Event) | 0 | Nuansa merah-putih, umbul-umbul, konfeti lomba rakyat |
| **Yogyakarta Batik Malam** | Daerah | Common | 800 Koin | Lentera Malioboro, motif batik emas, hangat malam |
| **Musim Hujan Tropis** | Musiman | Common | 950 Koin | Rintik hujan lembut, pelangi, nuansa hijau segar |
| **Ranah Minang** | Daerah | Rare | 1.400 Koin + 20 Diamond | Atap Rumah Gadang, kabut ngarai, emas-merah marun |
| **Ramadan & Lebaran** | Musiman | Rare | 1.500 Koin + 25 Diamond | Lentera zamrud, ketupat emas, langit senja tenang |
| **Raja Ampat Bahari** | Daerah | Epic | 2.400 Koin + 55 Diamond | Gugusan karst Wayag, air kristal toska, cahaya terumbu |
| **Imlek Lampion Emas** | Musiman | Epic | 2.600 Koin + 60 Diamond | Lampion merah menyala, kembang api emas |
| **Natal & Tahun Baru** | Musiman | Epic | 2.600 Koin + 60 Diamond | Cahaya hangat bintang, pohon cemara low-poly, kembang api |
| **Orbit Nusantara (Luar Angkasa)** | Fantasi | Legendary | 4.000 Koin + 110 Diamond | Planet low-poly, aurora, cincin bintang melayang |
| **Keraton Dongeng Nusantara** | Fantasi | Mythic | 6.000 Koin + 180 Diamond | Pulau melayang emas-zamrud, kabut mistis ramah, cahaya sakti |

---

## 8. Kartu Bonus (Rezeki, Takdir, Simpan)

- **Kartu Rezeki (12 kartu aktif di v1.0)**: Arisan Cair (+Rp 60.000/lawan), Panen Raya (+Rp 150.000), THR Datang (+Rp 220.000), Viral di Medsos (upgrade gratis 1 level), Menang Lomba 17-an (+Rp 100.000 & maju 3 langkah), Wisatawan Ramai (Festival ×2), Gotong Royong (ambil seluruh Pot).
- **Kartu Takdir (10 kartu aktif di v1.0)**: Macet Parah (mundur 3 langkah), Pajak Kendaraan (bayar Rp 50.000 ke Pot), Listrik Padam (cooldown skill +1 ronde), Hajatan Tetangga (sumbang Rp 40.000 ke pemain kanan), Mudik Dadakan (pindah ke Hub terdekat), Jalan Berlubang (dadu berikutnya maks 6).
- **Kartu Simpan (6 kartu aktif di v1.0)**: Tameng Sakti (bebas sewa 1 kali), Bebas Pos Ronda, Dadu Emas (pilih langkah maju 2 sampai 12), Tukar Posisi, Diskon Bangun 50%, Festival Instan.
- Setiap kartu dilengkapi fakta ringan **"Tahukah Kamu?"** tentang kekayaan budaya dan geografi Indonesia.

---

## 9. Arsitektur Teknis dan Integrasi Database

| Lapisan | Teknologi | Peran |
| --- | --- | --- |
| Frontend & Engine 3D | React 19 + TypeScript + Vite + Tailwind CSS + Three.js | Papan 3D low-poly interaktif, HUD permainan, koleksi, toko |
| Motion & Scroll | Lenis + GSAP (ScrollTrigger) + Motion (`motion/react`) | Smooth scroll, judul muncul per kata, micro-interaction kartu |
| Backend API | Node.js + Express + TypeScript (`pg` pooled client) | Profil pemain, dompet Koin/Diamond, hasil match, toko, room mabar, leaderboard |
| Database Cloud | **Neon Lakebase Postgres** (`ap-southeast-1`) | Penyimpanan persisten akun, inventori, transaksi grinding, room mabar, dan papan peringkat |
| Packaging Android | **Capacitor Android + Gradle** | Kompilasi ke file `.apk` siap pasang di ponsel Android langsung dari GitHub |

---

## 10. Rencana Rilis Cepat (Fast-Track v1.0)

1. **v1.0 (Rilis Sekarang)**: Aplikasi Android `.apk` + Web Interaktif penuh, papan 3D low-poly 32 petak, saldo awal Rp 1.500.000, mode Vs Bot (3 level), Mabar Lokal 4 pemain, Room Pribadi Online + tautan WhatsApp, 12 karakter (Nusantara, Fabel, Dedemit), 12 tema rarity (3 gratis di awal), ekonomi grinding Koin & Diamond, integrasi Neon Lakebase Postgres, maskot Si Cili, serta paket video dan poster promosi.
2. **v1.1 (Pasca Rilis)**: Matchmaking publik real-time WebSocket, Paspor Nusantara (cap daerah), misi harian otomatis, dan replay match.
