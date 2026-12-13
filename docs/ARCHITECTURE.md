# ARCHITECTURE: Juragan Nusantara

## High-Level System Design

Juragan Nusantara is structured as a single cohesive TypeScript workspace delivering:
1. **Interactive 3D Low-Poly Game Client (`src/`)**: React 19 + TypeScript + Tailwind CSS v4 + Three.js WebGL 3D Low-Poly Board Engine + Lenis Smooth Scroll + GSAP ScrollTrigger + Motion micro-interactions.
2. **Authoritative Economy & Mabar API (`server/`)**: Node.js + Express + TypeScript wired to **Neon Lakebase Postgres** (`ap-southeast-1`) using `pg.Pool` for pooled runtime queries and direct `DATABASE_URL_UNPOOLED` for schema migrations.
3. **Installable Android Application (`android/`, `releases/`)**: Capacitor Android wrapper compiling the full 3D WebGL bundle into a standalone `.apk` that supports offline Vs Bot & 4-Player Local Mabar out of the box and syncs online progress to Neon Postgres.

## Folder Organization

```text
.
├── PRD — Juragan Nusantara (Game Board Indonesia).md   # Finalized v1.0 Product Requirements
├── docs/
│   ├── DESIGN.md                                       # Visual identity, tokens, antislop dials
│   └── ARCHITECTURE.md                                 # Technical & database architecture
├── src/
│   ├── data/                                           # Board tiles (32), Characters (12), Themes (12), Cards (15)
│   ├── engine/                                         # Pure game state machine + Bot AI + Vitest unit tests
│   ├── components/
│   │   ├── three/                                      # Three.js 3D Low-Poly Diorama & 32-Tile Board
│   │   ├── motion/                                     # Lenis unified ticker + GSAP SplitWordTitle
│   │   ├── game/                                       # Playable GameArena, 4P LobbyModal, MascotAssistant
│   │   └── sections/                                   # Navbar, Hero, Roster, ThemeVault, Rooms/Leaderboard, Footer
│   └── lib/                                            # Typed Neon API client with offline APK fallback
├── server/                                             # Express REST API, pg Pool, SQL migrations, authoritative pricing
├── android/                                            # Capacitor Gradle Android project
├── releases/                                           # Built installable Android .apk artifact
├── media-showcase/                                     # Cleanly organized generated marketing assets
│   ├── mascot/                                         # Official 3D low-poly mascot Si Cili (main + transparent)
│   ├── images/
│   │   ├── hero-landscape/                             # 16:9 hero showcase
│   │   ├── hero-portrait/                              # 9:16 mobile hero showcase
│   │   └── ig-tiktok-features/                         # 9:16 IG/TikTok feature cards
│   └── videos/                                         # 3 promo MP4 videos with Indonesian male voiceover + posters
└── neon.ts                                             # Neon Infrastructure-as-Code branch policy
```

## Database Schema (Neon Lakebase Postgres)

- **`players`**: Stores player handle, Coin & Diamond wallet, XP, Level, Wins, active character & theme, unlocked character/theme JSONB lists, and character power-up levels (1-5).
- **`matches`**: Immutable match ledger capturing mode, theme, character, bot difficulty, placement (1-4), win reason, net worth, and server-validated Coin/Diamond/XP grinding rewards.
- **`rooms`**: Live online Mabar rooms with 6-character invite codes, host details, theme, max 4 players, and waiting status.
