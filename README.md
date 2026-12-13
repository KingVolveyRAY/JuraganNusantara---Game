<div align="center">

# Juragan Nusantara

### Game Papan 3D Low-Poly Multiplayer Bertema Kepulauan Indonesia (Android .APK & Web)

<img src="./media-showcase/images/hero-landscape/juragan-nusantara-landscape-16x9.png" alt="Juragan Nusantara 3D Low-Poly Showcase" width="100%" />

<br />

[![Android APK](https://img.shields.io/badge/Android_APK-v1.0.0_(Siap_Instal)-19A974?style=for-the-badge&logo=android&logoColor=white)](./releases/JuraganNusantara-v1.0.0.apk)
[![Gratis Dimainkan](https://img.shields.io/badge/Gratis_100%25-Tanpa_Pay--to--Win-D99B26?style=for-the-badge&logo=gamepad&logoColor=142224)](#ekonomi-grinding-koin--diamond)
[![Neon Postgres](https://img.shields.io/badge/Database-Neon_Lakebase_Postgres-0E3B43?style=for-the-badge&logo=postgresql&logoColor=00E599)](#arsitektur--database-neon-postgres)
[![3D Low-Poly](https://img.shields.io/badge/Visual-3D_Low--Poly_Three.js-C8432E?style=for-the-badge&logo=threedotjs&logoColor=white)](#fitur-unggulan)

**[Unduh Android APK Langsung (`releases/JuraganNusantara-v1.0.0.apk`)](./releases/JuraganNusantara-v1.0.0.apk)** ·
**[Baca PRD v1.0](./PRD%20%E2%80%94%20Juragan%20Nusantara%20(Game%20Board%20Indonesia).md)** ·
**[Panduan Desain (`docs/DESIGN.md`)](./docs/DESIGN.md)** ·
**[Video & Poster Promosi (`media-showcase/`)](./media-showcase/)**

</div>

---

## Tentang Juragan Nusantara

**Juragan Nusantara** adalah game papan properti 3D low-poly untuk **Android (.apk)** dan **Web Interaktif** yang berakar pada kekayaan budaya, kepulauan, cerita fabel, dan folklor Indonesia.

Bermain bersama **2 sampai 4 pemain** (Mabar Lokal berempat, Room Pribadi Online dengan kode & tautan WhatsApp, atau melawan **Bot AI 3 level**), setiap pemain memulai pertandingan dengan **saldo awal Rp 1.500.000** untuk membeli wilayah dari Sabang sampai Merauke, membangun Warung hingga Landmark Monas, Pura Bali, dan Jam Gadang, lalu meraih **Juara 1 sampai 4** untuk melakukan grinding Koin & Diamond!

---

## Tech Stacks & Arsitektur

<div align="center">

### Frontend, 3D Low-Poly & Motion Engineering
![React 19](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js_WebGL-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP_+_ScrollTrigger-88CE02?style=for-the-badge&logo=greensock&logoColor=000000)
![Motion](https://img.shields.io/badge/Motion_React-0055FF?style=for-the-badge&logo=framer&logoColor=white)
![Lenis](https://img.shields.io/badge/Lenis_Smooth_Scroll-0E3B43?style=for-the-badge&logo=javascript&logoColor=F3C45B)

### Backend, Cloud Database, Android APK & Testing
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-142224?style=for-the-badge&logo=express&logoColor=white)
![Neon](https://img.shields.io/badge/Neon_Postgres-00E599?style=for-the-badge&logo=postgresql&logoColor=0B1A1E)
![Capacitor](https://img.shields.io/badge/Capacitor_Android-119EFF?style=for-the-badge&logo=capacitor&logoColor=white)
![Android](https://img.shields.io/badge/Android_APK-3DDC84?style=for-the-badge&logo=android&logoColor=0B1A1E)
![Gradle](https://img.shields.io/badge/Gradle_8.14-02303A?style=for-the-badge&logo=gradle&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

</div>

| Lapisan | Teknologi | Peran Utama |
| --- | --- | --- |
| **3D Low-Poly Engine** | `Three.js` (WebGL) | Diorama Nusantara interaktif, papan 32 petak 3D, bangunan bertumbuh, 12 siluet pion unik, dadu 3D berputar, ombak & partikel tema |
| **Motion & Smooth Scroll** | `Lenis` + `GSAP ScrollTrigger` + `Motion` | Unified GSAP ticker untuk Lenis (auto-nonaktif pada `prefers-reduced-motion`), judul muncul per kata (`SplitWordTitle`), spring card hover & tab `layoutId` |
| **UI & Ikonografi** | `React 19` + `Tailwind CSS v4` + `Phosphor Icons` | Mode Terang (Kertas Lontar) & Mode Gelap (Malam Keraton), responsif HP Android hingga Desktop |
| **Backend & Cloud DB** | `Express 5` + `pg` Pool + **Neon Lakebase Postgres** | Validasi ekonomi anti-cheat di server, profil pemain, dompet Koin/Diamond, riwayat match, Room Mabar Online, dan Papan Peringkat real-time |
| **Android Packaging** | `Capacitor` + `Gradle 8.14` + Android SDK 36 | Kompilasi langsung menjadi file `JuraganNusantara-v1.0.0.apk` siap pasang di HP Android dengan ikon maskot Si Cili |

---

## Fitur Unggulan

### 1. Papan 3D Low-Poly Hidup & Mode Mabar Berempat
- **Saldo Awal Rp 1.500.000**: Ritme beli tanah, upgrade Warung -> Rumah Adat -> Vila -> Landmark, Ambil Alih properti lawan, Pos Ronda, Pot Gotong Royong, Tol Laut, dan Festival sewa x2.
- **3 Mode Lengkap**:
  - **Vs Bot AI (Grinding)**: 1 pemain melawan 1 sampai 3 Bot (Mudah, Sedang, Jago) dengan pengali hadiah hingga **1,35x**.
  - **Mabar Lokal (2 sampai 4 Pemain)**: Main bergantian di satu layar HP atau laptop tanpa internet.
  - **Room Pribadi Online (Neon Cloud)**: Buat kode room 6 karakter & bagikan undangan satu klik lewat **WhatsApp**.

### 2. 12 Karakter Playable: Nusantara, Fabel Indonesia & Dedemit Kocak
Setiap karakter punya **1 Pasif**, **1 Skill Aktif ber-cooldown**, dan bisa di-upgrade dari **Level 1 sampai Level 5** memakai Koin & Diamond hasil main:

| Faksi | Karakter |
| --- | --- |
| **Fabel Indonesia** | **Si Cili (Kancil Juragan - Maskot)**, Lutung Kasarung, Garuda Saka, Timun Mas |
| **Dedemit Nusantara (Lucu & Ramah Semua Umur)** | **Bang Poci (Pocong Kocak)**, Neng Melati (Kuntilanak Wangi), Yul Juragan (Tuyul Pemburu Koin), Mbah Gendru (Penjaga Beringin) |
| **Pahlawan Nusantara** | Aji (Pedagang Pasar), Laras (Penari Keraton), Daeng (Pelaut Pinisi), Kirana (Pemahat Bali) |

### 3. 12 Tema Papan Daerah, Musiman & Fantasi Sesuai Rarity
- **Gratis sejak awal**: `Peta Nusantara`, `Bali Senja Keemasan`, `Semarak 17 Agustus`.
- **Common & Rare**: `Yogyakarta Batik Malam`, `Musim Hujan Tropis`, `Ranah Minang`, `Ramadan & Lentera Lebaran`.
- **Epic, Legendary & Mythic**: `Raja Ampat Bahari`, `Imlek Lampion Emas`, `Natal & Kembang Api`, `Orbit Nusantara (Luar Angkasa)`, `Keraton Dongeng Nusantara (Mythic)`.

### 4. Ekonomi Grinding Koin & Diamond (100% Gratis)
| Peringkat Match | Hadiah Koin | Hadiah Diamond | XP Akun |
| --- | --- | --- | --- |
| **Juara 1 (Juragan Utama)** | +500 Koin | +25 Diamond | +150 XP |
| **Juara 2 (Saudagar)** | +320 Koin | +12 Diamond | +100 XP |
| **Juara 3 (Pengusaha)** | +180 Koin | +6 Diamond | +70 XP |
| **Juara 4 (Perintis)** | +90 Koin | +2 Diamond | +45 XP |

---

## Galeri Maskot, Poster Showcase & Video Promosi

Seluruh aset promosi tersusun rapi di dalam folder [`media-showcase/`](./media-showcase/):

<div align="center">
<table>
  <tr>
    <td align="center" width="33%">
      <img src="./media-showcase/mascot/mascot-cili-main.png" alt="Maskot Si Cili" width="240" /><br />
      <b>Maskot Resmi: Si Cili</b><br />
      <sub>Kancil Juragan 3D Low-Poly</sub>
    </td>
    <td align="center" width="33%">
      <img src="./media-showcase/images/hero-portrait/juragan-nusantara-portrait-9x16.png" alt="Portrait Showcase" width="180" /><br />
      <b>Hero Showcase Portrait (9:16)</b><br />
      <sub>Pengenalan Aplikasi & Si Cili</sub>
    </td>
    <td align="center" width="33%">
      <img src="./media-showcase/images/ig-tiktok-features/02-karakter-fabel-dedemit.png" alt="Karakter Fabel dan Dedemit" width="180" /><br />
      <b>IG/TikTok Fitur Karakter</b><br />
      <sub>Fabel & Dedemit Nusantara</sub>
    </td>
  </tr>
</table>
</div>

### Daftar Video Promosi (Narasi Laki-Laki Indonesia Santai + Maskot Si Cili)
- **[Video 1: Intro Juragan Nusantara (Landscape 16:9)](./media-showcase/videos/01-intro-juragan-nusantara.mp4)** | [Poster](./media-showcase/videos/posters/01-intro-poster.jpg)
- **[Video 2: Karakter Fabel & Dedemit Kocak (IG/TikTok 9:16)](./media-showcase/videos/02-karakter-fabel-dedemit.mp4)** | [Poster](./media-showcase/videos/posters/02-karakter-poster.jpg)
- **[Video 3: Gratis 100%, Mabar 4P & Tema Rarity Mythic (IG/TikTok 9:16)](./media-showcase/videos/03-tema-mabar-grinding.mp4)** | [Poster](./media-showcase/videos/posters/03-tema-poster.jpg)
- **[Teks Caption Siap Posting IG/TikTok (`share-copy.md`)](./media-showcase/videos/share-copy.md)**

---

## Cara Instal di HP Android (.APK)

1. Buka folder [`releases/`](./releases/) lalu unduh **[`JuraganNusantara-v1.0.0.apk`](./releases/JuraganNusantara-v1.0.0.apk)**.
2. Tap file `.apk` di ponsel Android, izinkan *"Instal dari sumber tidak dikenal"* bila diminta.
3. Jalankan **Juragan Nusantara** (ikon Si Cili) dan langsung main offline (Vs Bot / Mabar Lokal 4 Pemain) atau online!

---

## Menjalankan Secara Lokal & Setup Neon Postgres

```bash
# 1. Instal dependensi
npm install

# 2. Salin template env dan isi connection string Neon (atau jalankan `neon deploy`)
cp .env.example .env.local

# 3. Jalankan migrasi tabel Neon Lakebase Postgres
npm run db:migrate

# 4. Build production (client + server) dan jalankan
npm run build
npm start

# 5. Jalankan unit test engine game
npm test
```

Untuk membangun ulang Android `.apk` setelah mengubah kode:

```bash
npm run android:sync
cd android && ./gradlew assembleDebug
```

---

## Struktur Folder Proyek

```text
JuraganNusantara - Game/
├── PRD — Juragan Nusantara (Game Board Indonesia).md   # PRD v1.0 Lengkap
├── docs/                                               # DESIGN.md & ARCHITECTURE.md
├── src/                                                # Frontend React + Three.js 3D + GSAP + Motion + Lenis
│   ├── data/                                           # 32 Petak, 12 Karakter, 12 Tema, Kartu Bonus
│   ├── engine/                                         # Game Engine + Bot AI + Vitest Tests
│   ├── components/                                     # BoardScene3D, HeroDiorama3D, GameArena, Sections
│   └── lib/                                            # Klien API Neon Postgres + Offline Fallback
├── server/                                             # Express 5 API + Neon Postgres Pool & Migrasi
├── android/                                            # Proyek Android Capacitor + Gradle
├── releases/                                           # JuraganNusantara-v1.0.0.apk (Siap Instal)
├── media-showcase/                                     # Folder rapi seluruh hasil generate media
│   ├── mascot/                                         # Maskot Si Cili (main & transparent cutout)
│   ├── images/
│   │   ├── hero-landscape/                             # Showcase 16:9
│   │   ├── hero-portrait/                              # Showcase 9:16
│   │   └── ig-tiktok-features/                         # 4 Kartu Fitur IG/TikTok (9:16)
│   └── videos/                                         # 3 Video Promosi MP4 + posters/ + share-copy.md
├── neon.ts                                             # Neon Infrastructure-as-Code config
└── capacitor.config.ts                                 # Konfigurasi Android Capacitor
```
