import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Coins,
  DiceFive,
  List,
  Moon,
  SketchLogo,
  Sun,
  X,
} from '@phosphor-icons/react';
import type { PlayerProfile } from '../../lib/api';
import { useSmoothScroll } from '../motion/SmoothScrollProvider';

interface NavbarProps {
  profile: PlayerProfile;
  darkMode: boolean;
  onToggleDark: () => void;
  onQuickPlay: () => void;
}

const NAV_ITEMS = [
  { href: '#arena', label: 'Arena 3D' },
  { href: '#karakter', label: 'Karakter & Dedemit' },
  { href: '#tema', label: 'Tema Papan' },
  { href: '#mabar', label: 'Mabar & Peringkat' },
];

export function Navbar({ profile, darkMode, onToggleDark, onQuickPlay }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollTo(href);
  };

  return (
    <header className="sticky top-0 z-40 bg-[var(--surface-bg)]/88 backdrop-blur-md border-b border-[var(--surface-border)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollTo(0);
          }}
          className="flex items-center gap-2 min-w-0"
        >
          <img
            src="./assets/mascot-cili.png"
            alt="Logo Juragan Nusantara"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-[#D99B26] shrink-0"
          />
          <div className="min-w-0">
            <span className="font-display font-extrabold text-sm sm:text-lg tracking-tight text-[var(--text-primary)] block leading-none truncate">
              Juragan Nusantara
            </span>
            <span className="hidden sm:block text-[11px] font-semibold text-[var(--text-secondary)]">
              Board Game 3D Low-Poly
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className="px-3.5 py-2 rounded-lg text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] jn-color-transition"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Wallet + Theme Toggle + CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Live Grinding Wallet */}
          <div
            aria-label="Saldo Koin dan Diamond"
            className="flex items-center gap-1.5 sm:gap-2.5 px-2 sm:px-3 py-1.5 rounded-xl jn-elevated text-[11px] sm:text-xs font-extrabold tabular-nums"
          >
            <span className="inline-flex items-center gap-1 text-[#B87D14] dark:text-[#F3C45B]">
              <Coins size={15} weight="duotone" aria-hidden="true" />
              {profile.coins.toLocaleString('id-ID')}
            </span>
            <span className="w-px h-3 bg-[var(--surface-border)]" aria-hidden="true" />
            <span className="inline-flex items-center gap-1 text-[#0F8A5F] dark:text-[#34D399]">
              <SketchLogo size={15} weight="duotone" aria-hidden="true" />
              {profile.diamonds.toLocaleString('id-ID')}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={darkMode ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
            className="min-w-[40px] sm:min-w-[44px] min-h-[40px] sm:min-h-[44px] rounded-xl jn-elevated flex items-center justify-center text-[var(--text-primary)] hover:border-[#D99B26] cursor-pointer jn-color-transition shrink-0"
          >
            {darkMode ? <Sun size={18} weight="duotone" aria-hidden="true" /> : <Moon size={18} weight="duotone" aria-hidden="true" />}
          </button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={onQuickPlay}
            className="hidden sm:inline-flex min-h-[44px] px-4 rounded-xl bg-[#C8432E] text-white font-extrabold text-sm items-center gap-1.5 cursor-pointer shrink-0"
          >
            <DiceFive size={18} weight="duotone" aria-hidden="true" />
            Main 3D
          </motion.button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={menuOpen}
            className="lg:hidden min-w-[40px] sm:min-w-[44px] min-h-[40px] sm:min-h-[44px] rounded-xl jn-elevated flex items-center justify-center text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            {menuOpen ? <X size={18} weight="bold" aria-hidden="true" /> : <List size={18} weight="bold" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            aria-label="Navigasi seluler"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="lg:hidden border-t border-[var(--surface-border)] bg-[var(--surface-card)] px-4 py-3 space-y-1.5"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="block min-h-[44px] px-3 py-2.5 rounded-xl font-bold text-sm text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onQuickPlay();
              }}
              className="w-full min-h-[46px] mt-2 rounded-xl bg-[#C8432E] text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <DiceFive size={18} weight="duotone" aria-hidden="true" />
              Mulai Match 3D Sekarang
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
