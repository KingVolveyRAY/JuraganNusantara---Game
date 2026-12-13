import { AndroidLogo, GithubLogo } from '@phosphor-icons/react';
import { useSmoothScroll } from '../motion/SmoothScrollProvider';

export function Footer() {
  const { scrollTo } = useSmoothScroll();

  return (
    <footer className="mt-10 border-t border-[var(--surface-border)] bg-[var(--surface-card)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-3.5">
          <img
            src="./assets/mascot-cili.png"
            alt="Si Cili Juragan Nusantara"
            className="w-12 h-12 rounded-2xl object-cover border border-[#D99B26]"
          />
          <div>
            <div className="font-display font-extrabold text-lg text-[var(--text-primary)]">Juragan Nusantara</div>
            <p className="text-xs text-[var(--text-secondary)] max-w-md mt-0.5">
              Game papan 3D low-poly bertema kepulauan Indonesia. Gratis dimainkan untuk Android (.apk) dan Web, didukung
              Neon Lakebase Postgres.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
          <a
            href="#arena"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('#arena');
            }}
            className="min-h-[40px] px-3.5 rounded-xl jn-elevated text-[var(--text-primary)] inline-flex items-center"
          >
            Arena 3D
          </a>
          <a
            href="#karakter"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('#karakter');
            }}
            className="min-h-[40px] px-3.5 rounded-xl jn-elevated text-[var(--text-primary)] inline-flex items-center"
          >
            Karakter
          </a>
          <a
            href="#tema"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('#tema');
            }}
            className="min-h-[40px] px-3.5 rounded-xl jn-elevated text-[var(--text-primary)] inline-flex items-center"
          >
            Tema Papan
          </a>
          <a
            href="https://github.com/KingVolveyRAY/JuraganNusantara---Game"
            target="_blank"
            rel="noreferrer"
            className="min-h-[40px] px-4 rounded-xl bg-[#0E3B43] text-white inline-flex items-center gap-1.5"
          >
            <GithubLogo size={16} weight="duotone" aria-hidden="true" />
            <AndroidLogo size={16} weight="duotone" aria-hidden="true" />
            Unduh APK di GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
