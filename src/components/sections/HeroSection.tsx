import { motion } from 'motion/react';
import {
  AndroidLogo,
  Coins,
  DiceFive,
  SketchLogo,
  UsersThree,
} from '@phosphor-icons/react';
import { BOARD_THEMES } from '../../data/themes';
import { HeroDiorama3D } from '../three/HeroDiorama3D';
import { SplitWordTitle } from '../motion/SplitWordTitle';

interface HeroSectionProps {
  previewThemeId: string;
  onChangePreviewTheme: (themeId: string) => void;
  onStartQuickMatch: () => void;
  onJumpMabar: () => void;
}

const PREVIEW_THEMES = BOARD_THEMES.slice(0, 4);

export function HeroSection({
  previewThemeId,
  onChangePreviewTheme,
  onStartQuickMatch,
  onJumpMabar,
}: HeroSectionProps) {
  return (
    <section id="top" className="relative pt-8 pb-12 sm:pt-12 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: Brand Voice & Playable Entry */}
        <div className="lg:col-span-6 space-y-6">
          {/* Mascot Welcome Strip (Real identity motif, not a generic AI pill) */}
          <div className="inline-flex items-center gap-3 pr-4 pl-2 py-1.5 rounded-2xl jn-card border-[#D99B26]/50">
            <img
              src="./assets/mascot-cili.png"
              alt="Si Cili Maskot Juragan Nusantara"
              className="w-11 h-11 rounded-xl object-cover border border-[#D99B26]"
            />
            <div className="text-left">
              <div className="text-xs font-extrabold text-[var(--text-primary)]">Si Cili (Kancil Juragan)</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Modal awal papan <strong className="text-[#19A974] tabular-nums">Rp 1.500.000</strong> · Gratis dimainkan
              </div>
            </div>
          </div>

          <SplitWordTitle
            text="Kuasai Pulau Nusantara, Menangkan Papan 3D Berempat"
            as="h1"
            immediate
            className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.08]"
          />

          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-xl">
            Bangun Warung hingga Landmark Monas, Pura Bali, dan Jam Gadang dalam gaya 3D low-poly yang hidup. Mabar berempat
            lewat Room Online atau grinding lawan Bot AI untuk mengoleksi karakter Fabel Indonesia, Dedemit Nusantara, dan tema
            musiman langka.
          </p>

          {/* Primary Action CTAs */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <motion.button
              type="button"
              whileHover={{ scale: 1.025 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onClick={onStartQuickMatch}
              className="shimmer-cta min-h-[54px] px-6 rounded-xl bg-[#C8432E] text-white font-extrabold text-base flex items-center gap-2.5 cursor-pointer shadow-lg"
            >
              <DiceFive size={22} weight="duotone" aria-hidden="true" />
              Lempar Dadu di Arena 3D
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onClick={onJumpMabar}
              className="min-h-[54px] px-5 rounded-xl bg-[#0E3B43] text-white font-bold text-sm sm:text-base flex items-center gap-2 cursor-pointer"
            >
              <UsersThree size={20} weight="duotone" aria-hidden="true" />
              Buat Room Mabar 4P
            </motion.button>
          </div>

          {/* Real Product Specs Strip (Verifiable rules from our engine, NOT fake marketing stats) */}
          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[var(--surface-border)]">
            <div>
              <div className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
                Rp 1,5 Jt
              </div>
              <div className="text-xs text-[var(--text-secondary)]">Kas Awal Papan</div>
            </div>
            <div>
              <div className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
                12 Karakter
              </div>
              <div className="text-xs text-[var(--text-secondary)]">Nusantara, Fabel & Dedemit</div>
            </div>
            <div>
              <div className="font-display text-lg sm:text-xl font-extrabold text-[#19A974] flex items-center gap-1">
                <AndroidLogo size={20} weight="duotone" aria-hidden="true" />
                APK + Web
              </div>
              <div className="text-xs text-[var(--text-secondary)]">Gratis & Neon Cloud</div>
            </div>
          </div>
        </div>

        {/* Right: Live Interactive 3D Low-Poly Archipelago Diorama */}
        <div className="lg:col-span-6">
          <div className="jn-card rounded-3xl overflow-hidden relative bg-gradient-to-b from-[#0E3B43] via-[#134D57] to-[#0B1A1E] border-[#D99B26]/35">
            <HeroDiorama3D themeId={previewThemeId} />

            {/* Live Reward Loop Mini-Legend inside Diorama Footer */}
            <div className="px-4 py-3.5 bg-[#0B1A1E]/90 border-t border-white/10 text-white space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#F3C45B]">Pratinjau Pencahayaan 3D:</span>
                <span className="text-white/80 flex items-center gap-2 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Coins size={14} weight="duotone" className="text-[#F3C45B]" aria-hidden="true" /> Juara 1: +500
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <SketchLogo size={14} weight="duotone" className="text-[#34D399]" aria-hidden="true" /> +25 Diamond
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {PREVIEW_THEMES.map((t) => {
                  const selected = previewThemeId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onChangePreviewTheme(t.id)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer jn-color-transition ${
                        selected
                          ? 'bg-[#D99B26] text-[#142224]'
                          : 'bg-white/10 text-white/90 hover:bg-white/20'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/50"
                        style={{ backgroundColor: t.oceanColor }}
                      />
                      {t.name.split(' ')[0]} {t.name.split(' ')[1] ?? ''}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="kawung-strip mt-12 rounded-full opacity-80" aria-hidden="true" />
    </section>
  );
}
