import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUp,
  CheckCircle,
  Coins,
  Crown,
  Fire,
  LockKey,
  ShieldCheck,
  SketchLogo,
} from '@phosphor-icons/react';
import { CHARACTERS, UPGRADE_COSTS, type CharacterFaction } from '../../data/characters';
import type { PlayerProfile } from '../../lib/api';
import { SplitWordTitle } from '../motion/SplitWordTitle';

interface RosterSectionProps {
  profile: PlayerProfile;
  busyId: string | null;
  onUnlockCharacter: (characterId: string) => void;
  onUpgradeCharacter: (characterId: string) => void;
  onEquipCharacter: (characterId: string) => void;
}

const FACTION_TABS: Array<{ id: 'all' | CharacterFaction; label: string }> = [
  { id: 'all', label: 'Semua (12)' },
  { id: 'fabel', label: 'Fabel Indonesia' },
  { id: 'dedemit', label: 'Dedemit Nusantara' },
  { id: 'nusantara', label: 'Pahlawan Nusantara' },
];

export function RosterSection({
  profile,
  busyId,
  onUnlockCharacter,
  onUpgradeCharacter,
  onEquipCharacter,
}: RosterSectionProps) {
  const [filter, setFilter] = useState<'all' | CharacterFaction>('all');

  const mascotChar = CHARACTERS.find((c) => c.id === 'cili') ?? CHARACTERS[0];
  const mascotLv = profile.character_levels[mascotChar.id] ?? 1;
  const mascotUpgradeCost = UPGRADE_COSTS[mascotLv + 1];

  const list = CHARACTERS.filter((c) => {
    if (filter === 'all') return c.id !== 'cili';
    return c.faction === filter;
  });

  return (
    <section id="karakter" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#C8432E] mb-2">
            <Crown size={16} weight="duotone" aria-hidden="true" />
            Koleksi Karakter & Power-Up
          </span>
          <SplitWordTitle
            text="Pahlawan Nusantara, Fabel Indonesia, hingga Dedemit Kocak"
            as="h2"
            className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] leading-tight"
          />
          <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2.5">
            Semua karakter dan upgrade power-up Level 1 sampai 5 dibuka memakai Koin dan Diamond hasil grinding juara 1 hingga 4.
          </p>
        </div>

        {/* Shared layoutId Faction Tabs */}
        <div
          role="tablist"
          aria-label="Filter faksi karakter"
          className="flex flex-wrap gap-1.5 p-1.5 rounded-xl jn-elevated self-start"
        >
          {FACTION_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`relative min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-bold cursor-pointer jn-color-transition ${
                  active ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="faction-pill"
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

      {/* Featured Asymmetric Mascot Spotlight Card (R-14 visual variation!) */}
      {filter === 'all' && (
        <motion.article
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="jn-card rounded-3xl p-5 sm:p-7 mb-6 border-2 border-[#D99B26]/70 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
        >
          <div className="md:col-span-4 flex justify-center">
            <img
              src="./assets/mascot-cili.png"
              alt="Si Cili Maskot Kancil Juragan"
              className="w-48 h-48 sm:w-56 sm:h-56 rounded-2xl object-cover border-2 border-[#D99B26] shadow-lg"
            />
          </div>
          <div className="md:col-span-8 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-[#D99B26] text-[#142224] text-xs font-extrabold uppercase">
                Maskot Resmi · Fabel Indonesia
              </span>
              <span className="px-2.5 py-1 rounded-md bg-[#19A974]/16 text-[#0F8A5F] dark:text-[#34D399] text-xs font-extrabold tabular-nums">
                Level {mascotLv} / 5
              </span>
            </div>
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                {mascotChar.name}: {mascotChar.title}
              </h3>
              <p className="text-sm italic text-[var(--text-secondary)] mt-1">&ldquo;{mascotChar.quote}&rdquo;</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="jn-elevated rounded-xl p-3">
                <div className="text-xs font-extrabold text-[#19A974] flex items-center gap-1.5">
                  <ShieldCheck size={16} weight="duotone" aria-hidden="true" />
                  Pasif: {mascotChar.passiveName}
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">{mascotChar.passiveDesc}</p>
              </div>
              <div className="jn-elevated rounded-xl p-3">
                <div className="text-xs font-extrabold text-[#D99B26] flex items-center gap-1.5">
                  <Fire size={16} weight="duotone" aria-hidden="true" />
                  Skill Aktif: {mascotChar.skillName} (CD {mascotChar.baseCooldown}R)
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">{mascotChar.skillDesc}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {profile.active_character_id === mascotChar.id ? (
                <span className="min-h-[44px] px-4 rounded-xl bg-[#19A974]/15 text-[#0F8A5F] dark:text-[#34D399] font-extrabold text-sm inline-flex items-center gap-1.5">
                  <CheckCircle size={18} weight="fill" aria-hidden="true" />
                  Sedang Dipakai
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onEquipCharacter(mascotChar.id)}
                  className="min-h-[44px] px-5 rounded-xl bg-[#0E3B43] text-white font-extrabold text-sm cursor-pointer"
                >
                  Pakai Si Cili
                </button>
              )}

              {mascotUpgradeCost && (
                <button
                  type="button"
                  disabled={busyId === mascotChar.id}
                  onClick={() => onUpgradeCharacter(mascotChar.id)}
                  className="min-h-[44px] px-4 rounded-xl jn-elevated border border-[#D99B26] font-extrabold text-xs sm:text-sm text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <ArrowUp size={16} weight="bold" className="text-[#D99B26]" aria-hidden="true" />
                  Upgrade ke Lv {mascotLv + 1} ({mascotUpgradeCost.coins} Koin + {mascotUpgradeCost.diamonds} Dm)
                </button>
              )}
            </div>
          </div>
        </motion.article>
      )}

      {/* Character Roster Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((char, index) => {
          const owned = profile.unlocked_characters.includes(char.id);
          const equipped = profile.active_character_id === char.id;
          const lv = profile.character_levels[char.id] ?? 1;
          const upCost = UPGRADE_COSTS[lv + 1];
          const isBusy = busyId === char.id;

          return (
            <motion.article
              key={char.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ type: 'spring', stiffness: 340, damping: 28, delay: Math.min(index * 0.04, 0.24) }}
              whileHover={{ y: -4 }}
              className={`jn-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 ${
                equipped ? 'border-2 border-[#19A974]' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    {/* Custom faceted 3D low-poly color crest */}
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center font-display font-extrabold text-lg text-white shrink-0 border-2 shadow-sm"
                      style={{
                        backgroundColor: char.primaryColor,
                        borderColor: char.secondaryColor,
                        color: char.primaryColor === '#E8E4D9' || char.primaryColor === '#F8FAFC' ? '#142224' : '#FFFFFF',
                      }}
                      aria-hidden="true"
                    >
                      {char.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
                        {char.factionLabel}
                      </div>
                      <h3 className="font-display font-extrabold text-lg text-[var(--text-primary)] leading-snug">
                        {char.name}
                      </h3>
                      <div className="text-xs text-[var(--text-secondary)]">{char.title}</div>
                    </div>
                  </div>
                  {owned && (
                    <span className="px-2 py-0.5 rounded-md bg-[#0E3B43] text-white text-[11px] font-extrabold tabular-nums">
                      Lv {lv}
                    </span>
                  )}
                </div>

                <div className="space-y-2 text-xs">
                  <div className="jn-elevated rounded-xl p-2.5">
                    <span className="font-extrabold text-[#19A974]">Pasif ({char.passiveName}): </span>
                    <span className="text-[var(--text-secondary)]">{char.passiveDesc}</span>
                  </div>
                  <div className="jn-elevated rounded-xl p-2.5">
                    <span className="font-extrabold text-[#D99B26]">Skill ({char.skillName}): </span>
                    <span className="text-[var(--text-secondary)]">{char.skillDesc}</span>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="pt-2 border-t border-[var(--surface-border)] flex flex-wrap items-center justify-between gap-2">
                {owned ? (
                  <>
                    <button
                      type="button"
                      disabled={equipped || isBusy}
                      onClick={() => onEquipCharacter(char.id)}
                      className={`min-h-[42px] px-3.5 rounded-xl font-extrabold text-xs cursor-pointer jn-color-transition ${
                        equipped
                          ? 'bg-[#19A974]/16 text-[#0F8A5F] dark:text-[#34D399]'
                          : 'bg-[#0E3B43] text-white hover:bg-[#145963]'
                      }`}
                    >
                      {equipped ? 'Dipakai' : 'Pakai'}
                    </button>
                    {upCost ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onUpgradeCharacter(char.id)}
                        className="min-h-[42px] px-3 rounded-xl jn-elevated border border-[#D99B26]/60 text-xs font-extrabold text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer tabular-nums disabled:opacity-50"
                      >
                        <ArrowUp size={14} weight="bold" className="text-[#D99B26]" aria-hidden="true" />
                        Lv {lv + 1}: {upCost.coins}K / {upCost.diamonds}D
                      </button>
                    ) : (
                      <span className="text-xs font-extrabold text-[#D99B26]">MAX LV 5</span>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onUnlockCharacter(char.id)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#C8432E] text-white font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer tabular-nums disabled:opacity-50"
                  >
                    <LockKey size={16} weight="duotone" aria-hidden="true" />
                    Buka Karakter ·
                    <span className="inline-flex items-center gap-0.5">
                      <Coins size={14} weight="duotone" aria-hidden="true" /> {char.priceCoins}
                    </span>
                    {char.priceDiamonds > 0 && (
                      <span className="inline-flex items-center gap-0.5">
                        <SketchLogo size={14} weight="duotone" aria-hidden="true" /> {char.priceDiamonds}
                      </span>
                    )}
                  </button>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
