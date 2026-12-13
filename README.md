<div align="center">

# Juragan Nusantara

### Game Papan 3D Low-Poly Multiplayer Asli Indonesia (100% Native Kotlin Android .APK)

<img src="./media-showcase/images/hero-landscape/juragan-nusantara-landscape-16x9.png" alt="Juragan Nusantara 3D Low-Poly Android Game Showcase" width="100%" />

<br />

[![Download Android APK](https://img.shields.io/badge/Unduh_Android_APK-v1.0.1_(Release_Signed)-19A974?style=for-the-badge&logo=android&logoColor=white)](./releases/JuraganNusantara-v1.0.1.apk)
[![Pure Kotlin](https://img.shields.io/badge/100%25_Native-Kotlin_+_Jetpack_Compose-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white)](#tech-stacks--arsitektur)
[![Android Support](https://img.shields.io/badge/Support-Android_7.0--17_(16KB_Aligned)-3DDC84?style=for-the-badge&logo=android&logoColor=0B1A1E)](#cara-instal-di-hp-android-apk)
[![Neon Postgres](https://img.shields.io/badge/Cloud_DB-Neon_Lakebase_Postgres-0E3B43?style=for-the-badge&logo=postgresql&logoColor=00E599)](#arsitektur-cloud-neon-postgres)

**[Unduh Langsung Android APK (`releases/JuraganNusantara-v1.0.1.apk`)](./releases/JuraganNusantara-v1.0.1.apk)** ·
**[Baca PRD v1.0](./PRD%20%E2%80%94%20Juragan%20Nusantara%20(Game%20Board%20Indonesia).md)** ·
**[Desain (`docs/DESIGN.md`)](./docs/DESIGN.md)** ·
**[Video & Poster Promosi (`media-showcase/`)](./media-showcase/)**

</div>

---

## Tentang Juragan Nusantara

**Juragan Nusantara** adalah game papan properti **3D low-poly murni Android (Kotlin + Jetpack Compose)** tanpa WebView, dirancang ringan agar lancar di berbagai HP Android mulai Android 7.0 (API 24) hingga Android 17 (16 KB page-size aligned).

Mulai pertandingan dengan **saldo awal Rp 1.500.000**, lempar dadu 3D, bangun Warung hingga Landmark Monas, Pura Bali, dan Jam Gadang, main **berempat (Mabar Lokal / Room Online Kode WhatsApp)** atau **grinding lawan Bot AI 3 level** untuk mengoleksi **12 karakter Nusantara, Fabel Indonesia & Dedemit kocak**, serta **12 tema papan dari Gratis sampai Mythic**!

---

## Tech Stacks & Arsitektur

<div align="center">

### Native Android Application (100% Kotlin)
![Kotlin](https://img.shields.io/badge/Kotlin_2.1-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white)
![Jetpack Compose](https://img.shields.io/badge/Jetpack_Compose-4285F4?style=for-the-badge&logo=jetpackcompose&logoColor=white)
![Material 3](https://img.shields.io/badge/Material_Design_3-0E3B43?style=for-the-badge&logo=materialdesign&logoColor=F3C45B)
![Android](https://img.shields.io/badge/Android_API_24--36-3DDC84?style=for-the-badge&logo=android&logoColor=0B1A1E)
![Coroutines](https://img.shields.io/badge/Kotlin_Coroutines_+_Flow-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white)
![Gradle](https://img.shields.io/badge/Gradle_8.14_KTS-02303A?style=for-the-badge&logo=gradle&logoColor=white)
![JUnit](https://img.shields.io/badge/JUnit_4-25A162?style=for-the-badge&logo=junit5&logoColor=white)

### Serverless Cloud Backend & Database
![Neon](https://img.shields.io/badge/Neon_Lakebase_Postgres-00E599?style=for-the-badge&logo=postgresql&logoColor=0B1A1E)
![Neon Functions](https://img.shields.io/badge/Neon_Functions_(SG)-0E3B43?style=for-the-badge&logo=serverless&logoColor=00E599)
![Hono](https://img.shields.io/badge/Hono_Edge_API-E36002?style=for-the-badge&logo=hono&logoColor=white)

</div>

| Lapisan | Teknologi | Peran Utama |
| --- | --- | --- |
| **Native Android UI** | `Kotlin 2.1` + `Jetpack Compose` + `Material 3` | 5 layar native (Beranda, Arena 3D, Karakter, Tema, Mabar), Mode Terang & Gelap, animasi spring, shimmer CTA & haptic |
| **Native 3D Low-Poly Engine** | `Compose Canvas` (`LowPoly3DEngine.kt`) | Proyeksi kamera 3D penuh (orbit 360 derajat, zoom, tap petak), bangunan 3D bertumbuh, 12 pion karakter beranimasi lompat, dadu 3D, ombak & partikel tema |
| **Offline-First Persistence** | `Jetpack DataStore Preferences` + `kotlinx.serialization` | Profil, dompet Koin/Diamond, koleksi karakter/tema tersimpan aman lokal sehingga Vs Bot & Mabar Lokal lancar tanpa internet |
| **Cloud Backend & Database** | **Neon Lakebase Postgres** + **Neon Functions** (`aws-ap-southeast-1`) | API HTTPS serverless tanpa menyimpan password DB di APK: sinkron profil, validasi hadiah match, Room Mabar Online, & Papan Peringkat Global |
| **Build & Security** | `Gradle 8.14` + `AGP 8.10` + `R8` + Signing V1/V2/V3 | Release APK terkompresi & terverifikasi `apksigner` agar langsung terbuka mulus di segala merek HP Android |

---

## Fitur Utama di Aplikasi Android

1. **Arena 3D Low-Poly Interaktif (Modal Awal Rp 1.500.000)**:
   - 32 petak kepulauan Nusantara (6 pulau, 4 Hub Transportasi, Gerbang Nusantara, Pos Ronda, Pot Gotong Royong, Tol Laut, Pajak Daerah, Festival sewa x2, Kartu Rezeki, Takdir & Simpan).
   - Geser layar untuk putar papan 360 derajat, zoom in/out, ikuti pion, dan tap petak mana saja untuk melihat info Landmark & sewa.
2. **Mode Bermain Lengkap (2 sampai 4 Pemain)**:
   - **Vs Bot AI (Mudah / Sedang / Jago)** untuk grinding Koin & Diamond kapan saja (pengali hingga 1,35x).
   - **Mabar Lokal 4 Pemain** bergantian di satu HP tanpa kuota.
   - **Room Pribadi Online (Neon Cloud)** dengan kode 6 huruf & tombol undang langsung ke **WhatsApp**.
3. **12 Karakter Playable: Fabel Indonesia, Dedemit Kocak & Pahlawan Nusantara**:
   - **Fabel**: Si Cili (Maskot Kancil Juragan), Lutung Kasarung, Garuda Saka, Timun Mas.
   - **Dedemit Nusantara (Imut & Ramah Semua Umur)**: Bang Poci (Pocong Kocak), Neng Melati (Kuntilanak Wangi), Yul Juragan (Tuyul Pemburu Koin), Mbah Gendru (Penjaga Beringin).
   - **Pahlawan**: Aji, Laras, Daeng, Kirana.
   - Semua karakter punya Pasif + Skill Aktif + upgrade Power-Up **Level 1 sampai 5**!
4. **12 Tema Papan Berbasis Rarity**:
   - **Gratis di awal**: `Peta Nusantara`, `Bali Senja Keemasan`, `Semarak 17 Agustus`.
   - **Buka dengan Koin & Diamond**: `Yogyakarta Batik Malam`, `Musim Hujan Tropis` (Common), `Ranah Minang`, `Ramadan & Lebaran` (Rare), `Raja Ampat Bahari`, `Imlek Lampion Emas`, `Natal & Kembang Api` (Epic), `Orbit Nusantara` (Legendary), `Keraton Dongeng` (Mythic).
5. **100% Gratis dengan Hadiah Grinding Juara 1-4**:
   - **Juara 1**: +500 Koin & +25 Diamond | **Juara 2**: +320K / +12D | **Juara 3**: +180K / +6D | **Juara 4**: +90K / +2D.

---

## Galeri Maskot, Poster Showcase & 3 Video Promosi

Seluruh aset media tersimpan rapi di folder [`media-showcase/`](./media-showcase/):

<div align="center">
<table>
  <tr>
    <td align="center" width="33%">
      <img src="./media-showcase/mascot/mascot-cili-main.png" alt="Maskot Si Cili" width="230" /><br />
      <b>Maskot Resmi: Si Cili</b><br />
      <sub>Kancil Juragan 3D Low-Poly</sub>
    </td>
    <td align="center" width="33%">
      <img src="./media-showcase/images/hero-portrait/juragan-nusantara-portrait-9x16.png" alt="Hero Portrait Showcase" width="175" /><br />
      <b>Showcase Portrait (9:16)</b><br />
      <sub>Tampilan Native di POCO F8 Pro</sub>
    </td>
    <td align="center" width="33%">
      <img src="./media-showcase/images/ig-tiktok-features/02-karakter-fabel-dedemit.png" alt="Karakter Fabel & Dedemit" width="175" /><br />
      <b>IG/TikTok Fitur Karakter</b><br />
      <sub>Fabel & Dedemit Nusantara</sub>
    </td>
  </tr>
</table>
</div>

- **[Video 1: Intro Juragan Nusantara (16:9 Landscape)](./media-showcase/videos/01-intro-juragan-nusantara.mp4)** | [Poster](./media-showcase/videos/posters/01-intro-poster.jpg)
- **[Video 2: Karakter Fabel & Dedemit Kocak (9:16 IG/TikTok)](./media-showcase/videos/02-karakter-fabel-dedemit.mp4)** | [Poster](./media-showcase/videos/posters/02-karakter-poster.jpg)
- **[Video 3: Gratis 100%, Mabar 4P & Tema Mythic (9:16 IG/TikTok)](./media-showcase/videos/03-tema-mabar-grinding.mp4)** | [Poster](./media-showcase/videos/posters/03-tema-poster.jpg)
- **[Teks Caption Siap Upload (`share-copy.md`)](./media-showcase/videos/share-copy.md)**

---

## Cara Instal di HP Android (.APK)

1. Unduh file Release APK yang sudah ditandatangani (V2+V3, 16 KB aligned): **[`releases/JuraganNusantara-v1.0.1.apk`](./releases/JuraganNusantara-v1.0.1.apk)**.
2. Tap file `.apk` di HP Android, izinkan *"Instal aplikasi dari sumber ini"* jika diminta (jika pernah menginstal v1.0.0, cukup pilih **Perbarui / Update**).
3. Buka **Juragan Nusantara** (ikon Si Cili langsung muncul di layar utama & app drawer). Lancar dimainkan di Android 7.0 sampai Android 17 secara offline maupun online!

---

## Build dari Source Code (Android Studio / CLI)

```bash
# Jalankan Unit Test Kotlin
./gradlew testDebugUnitTest

# Build APK Debug
./gradlew assembleDebug

# Build APK Release (signed jika keystore.properties tersedia)
./gradlew assembleRelease

# Deploy ulang backend Neon Functions (opsional)
neon deploy
```

---

## Struktur Folder Proyek

```text
JuraganNusantara - Game/
├── app/                                                # 100% Pure Kotlin + Jetpack Compose Android App
│   ├── src/main/java/id/juragannusantara/app/
│   │   ├── data/                                       # GameData (32 petak, 12 karakter, 12 tema), ProfileStore, NeonApiClient
│   │   ├── engine/                                     # GameEngine + Bot AI + JuraganViewModel
│   │   └── ui/
│   │       ├── canvas3d/                               # Native 3D Low-Poly Engine (Board3DCanvas & HeroDiorama3DCanvas)
│   │       ├── screens/                                # Home, Arena, Roster, Themes, Mabar
│   │       └── theme/                                  # Nusantara Royal Material 3 Theme & Shimmer/SplitWord Motion
│   ├── src/main/res/                                   # Adaptive Mascot Icons & WebP Drawables
│   └── src/test/                                       # Kotlin JUnit Tests
├── backend/index.ts                                    # Serverless Neon Function API (Hono + pg Pool)
├── neon.ts                                             # Neon Infrastructure-as-Code config
├── releases/JuraganNusantara-v1.0.1.apk                # Release Signed Android APK siap instal (Android 7.0 - 17)
├── media-showcase/                                     # Maskot, Showcase Landscape/Portrait, 4 Kartu IG/TikTok & 3 Video MP4
├── docs/                                               # DESIGN.md & ARCHITECTURE.md
└── PRD — Juragan Nusantara (Game Board Indonesia).md   # PRD v1.0 Lengkap
```
