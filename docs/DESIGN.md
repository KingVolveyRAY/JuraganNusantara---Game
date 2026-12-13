# DESIGN.md: Juragan Nusantara Visual Identity & Design System

## Design Read (Antislop Part 3)
Reading this as: Interactive 3D Low-Poly Indonesian board game app and playable showcase for casual and competitive Indonesian players (15-35), in a **Nusantara Royal Low-Poly Diorama** visual language, dial **ENERGY 3 / RHYTHM 3 / MOTION 3**.

## Brand Identity
- **Product Name**: Juragan Nusantara
- **Mascot**: **Si Cili** (Kancil Juragan), a clever 3D low-poly Indonesian mouse-deer wearing a golden-teal batik udeng, emerald merchant vest, and holding a faceted Majapahit gold coin.
- **Personality**: Joyful, clever, prestigious, unmistakably Indonesian, tactile like a crafted wooden-and-gold archipelago tabletop brought to life in 3D low-poly.

## Color System (R-29: 3 Core Colors + 1 Accent + Warm Neutrals)
- **Core 1 (Laut Nusantara)**: `#0E3B43` (deep archipelago teal) / `#145963` (coastal teal)
- **Core 2 (Emas Majapahit)**: `#D99B26` (royal gold) / `#F3C45B` (sunlit gleam)
- **Core 3 (Terakota Nusantara)**: `#C8432E` (heritage terracotta / primary action CTA)
- **Accent (Zamrud Khatulistiwa)**: `#19A974` (active turn, prosperity, verified state)
- **Light Theme Surfaces**: Background `#FBF7EE` (Lontar Parchment), Surface `#FFFFFF`, Elevated `#F3ECDC`, Ink `#142224` (contrast > 13:1), Secondary Ink `#41595D` (contrast > 7.1:1), Border `#DFD5BE`.
- **Dark Theme Surfaces**: Background `#0B1A1E` (Keraton Night), Surface `#132A30`, Elevated `#1B3940`, Ink `#F5F1E6` (contrast > 12.8:1), Secondary Ink `#B4C8CC` (contrast > 8.6:1), Border `#254A53`.

## Typography (R-06)
- **Display / Headings**: `Bricolage Grotesque` (weights 700, 800). Chosen because its playful geometric ink-traps echo carved Indonesian board-game typography and faceted low-poly charm.
- **UI Body & Numerals**: `Plus Jakarta Sans` (weights 400, 500, 600, 700). Chosen because it is an Indonesian-origin geometric sans with crisp legibility on Android screens and clean `tabular-nums` for Rupiah, Coins, and Diamonds.

## Identity Motif & Surface Rules
- **Motif**: Subtle SVG **Batik Kawung** geometric divider lines and faceted low-poly bevel corners (4px / 12px / 20px intentional radius hierarchy, NOT all pills per R-11).
- **Icons**: `@phosphor-icons/react` (duotone/fill weights) for structural icons. Zero emojis used as structural UI icons.
- **Glassmorphism & Glow Caps (R-10, R-13)**: Backdrop blur restricted strictly to the sticky top HUD/navigation bar and active match floating turn overlay. Golden shimmer sweep reserved intentionally for prestigious reward banners, winner podiums, and Legendary/Mythic rarity frames.

## Motion Architecture (Strict Responsibility Split)
1. **Lenis**: Global smooth scroll (`autoRaf: false`, unified into `gsap.ticker`, skipped completely when `prefers-reduced-motion: reduce`).
2. **GSAP + ScrollTrigger**: Word-by-word heading reveals (`SplitWordTitle`) using `gsap.context()` inside React `useEffect`, plus scroll-driven section choreography.
3. **Motion (`motion/react`)**: Staggered card entrances, tactile `whileHover` / `whileTap` spring feedback (`stiffness: 360, damping: 28`), `layoutId` faction/rarity filter tabs, and `AnimatePresence` dialogs.
4. **Three.js (WebGL)**: Interactive 3D Low-Poly Archipelago Diorama (Hero) and full 32-tile playable 3D Low-Poly Game Board with animated ocean waves, rising buildings, hopping pawns, bouncing 3D dice, and theme lighting.
5. **Conflict Prevention**: Never attach GSAP and Motion transforms to the same DOM node; never use Tailwind `transition-all` on animated nodes.

## R-31 Written Decisions (One-Line Reasons)
- **Why Laut Nusantara + Emas Majapahit + Terakota?** Anchors the product visually in Indonesian maritime heritage and royal warmth instead of generic neon cyberpunk.
- **Why Bricolage Grotesque + Plus Jakarta Sans?** Pairs playful board-game display character with an Indonesian-crafted sans built for high-legibility mobile UI.
- **Why asymmetric section rhythm (RHYTHM 3)?** Mirrors the variety of an Indonesian archipelago journey: 3D Hero split -> Full playable 3D Arena -> Asymmetric Roster Showcase -> Tiered Theme Vault -> Live Neon Mabar & Leaderboard Hub.
- **Why selective golden shimmer?** Draws attention only to prestige moments (victory podium, Mythic themes, Roll Dice CTA) so the app feels alive without visual fatigue.
- **Why real Light and Dark themes?** Players play outdoors in daylight and indoors at night; both themes are token-driven and verified >= 4.5:1 contrast.
