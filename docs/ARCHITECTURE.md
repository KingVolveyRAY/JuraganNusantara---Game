# ARCHITECTURE: Juragan Nusantara (Pure Kotlin Android)

## High-Level Native Architecture

Juragan Nusantara is built as a **100% pure native Android application in Kotlin + Jetpack Compose** (zero WebView, zero web wrappers), paired with a serverless **Neon Function** API running next to **Neon Lakebase Postgres** in Singapore (`aws-ap-southeast-1`):

1. **Pure Kotlin Android App (`app/`)**:
   - **UI & Motion**: Jetpack Compose (Material 3) with dynamic Light/Dark Nusantara Royal theming, animated golden shimmer CTAs (`rememberGoldenShimmerBrush`), word-by-word spring headlines (`SplitWordHeadline`), and native Android haptic feedback.
   - **Native 3D Low-Poly Engine (`ui/canvas3d/LowPoly3DEngine.kt`)**: Hardware-accelerated 3D isometric projection & flat-shaded polygon renderer built directly on Compose `Canvas`, supporting 360-degree touch orbit, zoom, tap-to-inspect tiles, 3D growing landmarks (Warung -> Rumah Adat -> Vila -> Landmark), 12 distinct 3D character pawn silhouettes with parabolic hops, bouncing 3D dice, animated ocean waves, and theme particles at 60-120 FPS even on low-end Android phones (API 24+ / Android 7.0+).
   - **Game Engine (`engine/GameEngine.kt`)**: Pure Kotlin immutable state machine + 3-level Bot AI + JUnit test suite (`app/src/test/`).
   - **Offline-First Storage (`data/ProfileStore.kt`)**: Jetpack DataStore Preferences persists wallet, unlocks, power-up levels, and dark mode natively on-device so Vs Bot & Mabar Lokal 4P work without internet.
2. **Serverless Cloud Backend (`backend/index.ts` + `neon.ts`)**:
   - Deployed directly on **Neon Functions** (`aws-ap-southeast-1`), automatically injecting `DATABASE_URL` into a module-scope `pg.Pool` (`attachDatabasePool`).
   - Exposes HTTPS endpoints consumed natively by Kotlin `NeonApiClient.kt` (`HttpsURLConnection` + `kotlinx.serialization.json`) with zero database credentials shipped inside the APK.

## Database Schema (Neon Lakebase Postgres)

- **`players`**: Player profile, Koin & Diamond wallet, XP, Level, Wins, active character/theme, unlocked lists, and power-up levels (1-5).
- **`matches`**: Authoritative match ledger validating Rank 1-4 grinding rewards and multipliers.
- **`rooms`**: Live online Mabar rooms with 6-character codes, host details, theme, and player slots (max 4).
