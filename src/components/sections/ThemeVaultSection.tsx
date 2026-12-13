import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle,
  Coins,
  LockKey,
  Palette,
  SketchLogo,
} from '@phosphor-icons/react';
import { BOARD_THEMES, RARITY_STYLE, type ThemeRarity } from '../../data/themes';
import type { PlayerProfile } from '../../lib/api';
import { SplitWordTitle } from '../motion/SplitWordTitle';

interface ThemeVaultSectionProps {
  profile: PlayerProfile;
  busyId: string | null;
  onUnlockTheme: (themeId: string) => void;
  onEquipTheme: (themeId: string) => void;
}

const RARITY_FILTERS: Array<{ id: 'all' | ThemeRarity; label: string }> = [
  { id: 'all', label: 'Semua Tema' },
  { id: 'free', label: 'Gratis' },
  { id: 'common', label: 'Common' },
  { id: 'rare', label: 'Rare' },
  { id: 'epic', label: 'Epic' },
  { id: 'legendary', label: 'Legendary' },
  { id: 'mythic', label: 'Mythic' },
];

export function ThemeVaultSection({ profile, busyId, onUnlockTheme, onEquipTheme }: ThemeVaultSectionProps) {
  const [rarityFilter, setRarityFilter] = useState<'all' | ThemeRarity>('all');

  const themes = BOARD_THEMES.filter((t) => (rarityFilter === 'all' ? true : t.rarity === rarityFilter));

  return (
    <section id="tema" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="kawung-strip mb-12 rounded-full opacity-75" aria-hidden="true" />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#D99B26] mb-2">
            <Palette size={16} weight="duotone" aria-hidden="true" />
            Koleksi Tema Daerah, Musiman & Fantasi
          </span>
          <SplitWordTitle
            text="Tema Papan 3D Sesuai Rarity, Mulai Gratis hingga Mythic"
            as="h2"
            className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] leading-tight"
          />
          <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2.5">
            Tiga tema Nusantara dan musiman langsung gratis sejak awal. Kumpulkan Koin dan Diamond dari hasil match untuk membuka
            tema Rare, Epic, Legendary, hingga Keraton Dongeng Mythic.
          </p>
        </div>

        {/* Rarity Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter rarity tema papan"
          className="flex flex-wrap gap-1.5 p-1.5 rounded-xl jn-elevated self-start"
        >
          {RARITY_FILTERS.map((tab) => {
            const active = rarityFilter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setRarityFilter(tab.id)}
                className={`relative min-h-[38px] px-3 rounded-lg text-xs font-bold cursor-pointer jn-color-transition ${
                  active ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="rarity-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-[#0E3B43]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tiered Asymmetric Cards: Mythic/Legendary span wider on desktop for visual hierarchy (R-14) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {themes.map((theme, idx) => {
          const owned = profile.unlocked_themes.includes(theme.id);
          const active = profile.active_theme_id === theme.id;
          const rs = RARITY_STYLE[theme.rarity];
          const isHighRarity = theme.rarity === 'legendary' || theme.rarity === 'mythic';
          const isBusy = busyId === theme.id;

          return (
            <motion.article
              key={theme.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ type: 'spring', stiffness: 340, damping: 28, delay: Math.min(idx * 0.04, 0.24) }}
              whileHover={{ y: -4 }}
              className={`jn-card rounded-2xl overflow-hidden flex flex-col justify-between ${
                isHighRarity ? 'border-2' : ''
              }`}
              style={{ borderColor: active ? '#19A974' : isHighRarity ? rs.border : undefined }}
            >
              {/* Atmospheric Low-Poly Gradient Banner */}
              <div
                className={`h-28 p-4 flex flex-col justify-between relative ${isHighRarity ? 'shimmer-cta' : ''}`}
                style={{
                  background: `linear-gradient(135deg, ${theme.skyColor} 0%, ${theme.oceanColor} 60%, ${theme.islandLandColor} 100%)`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-black/45 text-white text-[11px] font-bold">
                    {theme.categoryLabel}
                  </span>
                  <span
                    className="px-2.5 py-0.5 rounded-md text-[11px] font-extrabold uppercase tracking-wide"
                    style={{ backgroundColor: rs.badgeBg, color: rs.badgeText }}
                  >
                    {theme.rarityLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-lg text-white drop-shadow-sm">{theme.name}</h3>
                  <div className="flex items-center gap-1" aria-hidden="true">
                    <span className="w-3.5 h-3.5 rounded-full border border-white/60" style={{ backgroundColor: theme.oceanColor }} />
                    <span className="w-3.5 h-3.5 rounded-full border border-white/60" style={{ backgroundColor: theme.islandLandColor }} />
                    <span className="w-3.5 h-3.5 rounded-full border border-white/60" style={{ backgroundColor: theme.particleColor }} />
                  </div>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{theme.description}</p>
                  <p className="text-[11px] font-bold text-[#0F8A5F] dark:text-[#34D399]">{theme.atmosphereNote}</p>
                </div>

                <div className="pt-2 border-t border-[var(--surface-border)]">
                  {owned ? (
                    <button
                      type="button"
                      disabled={active || isBusy}
                      onClick={() => onEquipTheme(theme.id)}
                      className={`w-full min-h-[44px] px-4 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer jn-color-transition ${
                        active
                          ? 'bg-[#19A974]/16 text-[#0F8A5F] dark:text-[#34D399]'
                          : 'bg-[#0E3B43] text-white hover:bg-[#145963]'
                      }`}
                    >
                      <CheckCircle size={16} weight={active ? 'fill' : 'duotone'} aria-hidden="true" />
                      {active ? 'Aktif di Papan 3D' : 'Terapkan ke Papan 3D'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onUnlockTheme(theme.id)}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[#C8432E] text-white font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer tabular-nums disabled:opacity-50"
                    >
                      <LockKey size={16} weight="duotone" aria-hidden="true" />
                      Buka Tema ·
                      <span className="inline-flex items-center gap-0.5">
                        <Coins size={14} weight="duotone" aria-hidden="true" /> {theme.priceCoins}
                      </span>
                      {theme.priceDiamonds > 0 && (
                        <span className="inline-flex items-center gap-0.5">
                          <SketchLogo size={14} weight="duotone" aria-hidden="true" /> {theme.priceDiamonds}
                        </span>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
