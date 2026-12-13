import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChatCircleDots, X } from '@phosphor-icons/react';

const MASCOT_TIPS = [
  'Halo Juragan! Modal awal di papan Rp 1.500.000. Incar 3 petak dalam 1 pulau supaya sewa otomatis naik 1,5x lipat!',
  'Mau buka tema Mythic atau Dedemit seperti Yul Juragan? Grinding lawan Bot Jago memberi pengali Koin dan Diamond 1,35x!',
  'Jangan lupa aktifkan Skill Karakter saat tombolnya menyala SIAP. Skill Si Cili bisa langsung melompat ke tanah kosong terdekat!',
  'Mau mabar berempat bareng teman? Buka bagian Mabar Online di bawah untuk bikin kode room dan kirim tautan WhatsApp!',
];

interface MascotAssistantProps {
  onJumpArena: () => void;
}

export function MascotAssistant({ onJumpArena }: MascotAssistantProps) {
  const [open, setOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="jn-card w-72 sm:w-80 rounded-2xl p-4 border-2 border-[#D99B26]"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <img
                  src="./assets/mascot-cili.png"
                  alt="Si Cili Maskot Juragan Nusantara"
                  className="w-10 h-10 rounded-xl object-cover border border-[#D99B26]/60"
                />
                <div>
                  <div className="font-display font-extrabold text-sm text-[var(--text-primary)]">Si Cili (Kancil Juragan)</div>
                  <div className="text-[11px] font-semibold text-[#19A974]">Pemandu Papan Nusantara</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup panduan Si Cili"
                className="min-w-[32px] min-h-[32px] rounded-lg jn-elevated flex items-center justify-center cursor-pointer"
              >
                <X size={14} weight="bold" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{MASCOT_TIPS[tipIndex]}</p>
            <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[var(--surface-border)]">
              <button
                type="button"
                onClick={() => setTipIndex((i) => (i + 1) % MASCOT_TIPS.length)}
                className="min-h-[36px] px-3 rounded-lg jn-elevated text-xs font-bold text-[var(--text-primary)] cursor-pointer"
              >
                Tips Berikutnya
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onJumpArena();
                }}
                className="min-h-[36px] px-3 rounded-lg bg-[#C8432E] text-white text-xs font-extrabold cursor-pointer"
              >
                Ke Arena 3D
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((v) => !v)}
        aria-label="Tanya tips dari maskot Si Cili"
        className="mascot-bob min-h-[54px] pl-2 pr-3.5 py-1.5 rounded-2xl bg-[#0E3B43] text-white border-2 border-[#D99B26] shadow-xl flex items-center gap-2 cursor-pointer"
      >
        <img
          src="./assets/mascot-cili.png"
          alt=""
          aria-hidden="true"
          className="w-10 h-10 rounded-xl object-cover"
        />
        <span className="text-xs font-extrabold hidden sm:inline">Tips Si Cili</span>
        <ChatCircleDots size={18} weight="duotone" className="text-[#F3C45B]" aria-hidden="true" />
      </motion.button>
    </div>
  );
}
