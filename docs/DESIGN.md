# DESIGN.md: Juragan Nusantara Visual Identity (Pure Kotlin Compose)

## Design Read
Reading this as: Native Android 3D Low-Poly Indonesian board game built with Kotlin & Jetpack Compose for Indonesian mobile gamers (15-35), in a **Nusantara Royal Low-Poly Diorama** visual language, dial **ENERGY 3 / RHYTHM 3 / MOTION 3**.

## Brand Identity
- **Product Name**: Juragan Nusantara
- **Mascot**: **Si Cili** (Kancil Juragan), a clever 3D low-poly Indonesian mouse-deer wearing a golden-teal batik udeng and emerald merchant vest, holding a Majapahit gold coin and red-gold dice.
- **Native Form Factor**: Pure Android `.apk` (minSdk 24 / Android 7.0 through Android 16), portrait-first one-hand ergonomic controls with 5-tab Material 3 navigation (`Beranda`, `Arena 3D`, `Karakter`, `Tema`, `Mabar`).

## Color System (3 Core Colors + 1 Accent + Warm Neutrals)
- **Core 1 (Laut Nusantara)**: `#0E3B43` / `#145963`
- **Core 2 (Emas Majapahit)**: `#D99B26` / `#F3C45B`
- **Core 3 (Terakota Nusantara)**: `#C8432E`
- **Accent (Zamrud Khatulistiwa)**: `#19A974`
- **Light Mode (Kertas Lontar)**: Background `#FBF7EE`, Card `#FFFFFF`, Elevated `#F3ECDC`, Ink `#142224`, SubInk `#41595D`, Border `#DFD5BE`.
- **Dark Mode (Malam Keraton)**: Background `#0B1A1E`, Card `#132A30`, Elevated `#1B3940`, Ink `#F5F1E6`, SubInk `#B4C8CC`, Border `#254A53`.

## Motion & Native 3D Craft
- **3D Low-Poly Engine**: Real 3D camera rotation (`yaw`/`pitch`), perspective projection, flat-shaded polygonal facets, depth-sorted rendering, animated ocean wave pedestal, hopping pawns, tumbling 3D dice, and theme-specific ambient particles.
- **Compose Micro-Interactions**: Word-by-word spring headlines (`SplitWordHeadline`), golden sunlight shimmer sweep (`rememberGoldenShimmerBrush`) reserved for primary CTAs, Kawung geometric dividers, and native Android haptic feedback on dice rolls and purchases.
