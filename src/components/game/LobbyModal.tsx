import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Crown,
  Play,
  Robot,
  SlidersHorizontal,
  UsersThree,
  X,
} from '@phosphor-icons/react';
import { CHARACTERS } from '../../data/characters';
import { BOARD_THEMES, RARITY_STYLE } from '../../data/themes';
import type { BotDifficulty, GameMode, MatchSetupConfig, RuleVariant } from '../../engine/gameEngine';
import type { PlayerProfile } from '../../lib/api';

interface LobbyModalProps {
  open: boolean;
  profile: PlayerProfile;
  initialMode?: GameMode;
  onClose: () => void;
  onStartMatch: (config: MatchSetupConfig) => void;
}

export function LobbyModal({ open, profile, initialMode = 'vs_bot', onClose, onStartMatch }: LobbyModalProps) {
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [ruleVariant, setRuleVariant] = useState<RuleVariant>('cepat');
  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>('sedang');
  const [playerCount, setPlayerCount] = useState<number>(4);
  const [themeId, setThemeId] = useState<string>(profile.active_theme_id || 'peta-nusantara');
  const [names, setNames] = useState<string[]>([profile.display_name || 'Juragan 1', 'Juragan 2', 'Juragan 3', 'Juragan 4']);
  const [chars, setChars] = useState<string[]>([
    profile.active_character_id || 'cili',
    'poci',
    'aji',
    'laras',
  ]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setThemeId(profile.active_theme_id || 'peta-nusantara');
    setNames((prev) => [profile.display_name || 'Juragan 1', prev[1], prev[2], prev[3]]);
    setChars((prev) => [profile.active_character_id || 'cili', prev[1], prev[2], prev[3]]);
  }, [profile.active_character_id, profile.active_theme_id, profile.display_name]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const unlockedChars = CHARACTERS.filter((c) => profile.unlocked_characters.includes(c.id));
  const unlockedThemes = BOARD_THEMES.filter((t) => profile.unlocked_themes.includes(t.id));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartMatch({
      mode,
      ruleVariant,
      botDifficulty,
      themeId,
      playerCount,
      humanNames: names.slice(0, playerCount),
      humanCharacters: chars.slice(0, playerCount),
      humanCharacterLevels: chars.slice(0, playerCount).map((cid) => profile.character_levels[cid] ?? 1),
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="lobby-modal-title"
        >
          <motion.form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="jn-card w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-5 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--surface-border)]">
              <div>
                <h3 id="lobby-modal-title" className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                  Atur Meja Pertandingan
                </h3>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  Saldo awal tiap pemain Rp 1.500.000. Menangkan match untuk grinding Koin dan Diamond!
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pengaturan match"
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center jn-elevated jn-color-transition hover:border-[#C8432E] cursor-pointer"
              >
                <X size={20} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5 mt-5">
              {/* Mode Permainan */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  Mode Permainan
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMode('vs_bot')}
                    className={`min-h-[56px] p-3.5 rounded-xl border text-left flex items-center gap-3 cursor-pointer jn-color-transition ${
                      mode === 'vs_bot'
                        ? 'border-[#19A974] bg-[#19A974]/12 text-[var(--text-primary)]'
                        : 'border-[var(--surface-border)] jn-elevated text-[var(--text-secondary)]'
                    }`}
                  >
                    <Robot size={26} weight="duotone" className="text-[#19A974] shrink-0" aria-hidden="true" />
                    <div>
                      <div className="font-bold text-sm text-[var(--text-primary)]">Vs Bot (Grinding Hadiah)</div>
                      <div className="text-xs text-[var(--text-secondary)]">1 pemain vs 1-3 bot AI, bonus pengali hingga 1,35x</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('mabar_lokal')}
                    className={`min-h-[56px] p-3.5 rounded-xl border text-left flex items-center gap-3 cursor-pointer jn-color-transition ${
                      mode === 'mabar_lokal'
                        ? 'border-[#D99B26] bg-[#D99B26]/12 text-[var(--text-primary)]'
                        : 'border-[var(--surface-border)] jn-elevated text-[var(--text-secondary)]'
                    }`}
                  >
                    <UsersThree size={26} weight="duotone" className="text-[#D99B26] shrink-0" aria-hidden="true" />
                    <div>
                      <div className="font-bold text-sm text-[var(--text-primary)]">Mabar Berempat (Lokal)</div>
                      <div className="text-xs text-[var(--text-secondary)]">Main bergantian 2 sampai 4 teman di satu layar</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Jumlah Pemain, Varian Aturan, Level Bot */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="jn-elevated rounded-xl p-3">
                  <span className="block text-xs font-bold text-[var(--text-secondary)] mb-2">Jumlah Pemain</span>
                  <div className="flex gap-2">
                    {[2, 3, 4].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setPlayerCount(num)}
                        className={`flex-1 min-h-[40px] rounded-lg font-bold text-sm cursor-pointer jn-color-transition ${
                          playerCount === num
                            ? 'bg-[#0E3B43] text-white'
                            : 'bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--surface-border)]'
                        }`}
                      >
                        {num}P
                      </button>
                    ))}
                  </div>
                </div>

                <div className="jn-elevated rounded-xl p-3">
                  <span className="block text-xs font-bold text-[var(--text-secondary)] mb-2">Durasi Aturan</span>
                  <div className="flex gap-2">
                    {(
                      [
                        ['cepat', 'Cepat (12R)'],
                        ['klasik', 'Klasik'],
                      ] as const
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setRuleVariant(val)}
                        className={`flex-1 min-h-[40px] px-2 rounded-lg font-bold text-xs cursor-pointer jn-color-transition ${
                          ruleVariant === val
                            ? 'bg-[#C8432E] text-white'
                            : 'bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--surface-border)]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="jn-elevated rounded-xl p-3">
                  <span className="block text-xs font-bold text-[var(--text-secondary)] mb-2">
                    <SlidersHorizontal size={14} className="inline mr-1" aria-hidden="true" />
                    Level Bot AI
                  </span>
                  <div className="flex gap-1.5">
                    {(
                      [
                        ['mudah', 'Mudah'],
                        ['sedang', 'Sedang'],
                        ['jago', 'Jago'],
                      ] as const
                    ).map(([diff, lbl]) => (
                      <button
                        key={diff}
                        type="button"
                        disabled={mode !== 'vs_bot'}
                        onClick={() => setBotDifficulty(diff)}
                        className={`flex-1 min-h-[40px] px-1.5 rounded-lg font-bold text-xs cursor-pointer jn-color-transition disabled:opacity-45 ${
                          botDifficulty === diff && mode === 'vs_bot'
                            ? 'bg-[#19A974] text-white'
                            : 'bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--surface-border)]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pilih Tema Papan 3D */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  Tema Papan 3D Terbuka ({unlockedThemes.length})
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {unlockedThemes.map((t) => {
                    const active = themeId === t.id;
                    const rs = RARITY_STYLE[t.rarity];
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setThemeId(t.id)}
                        className={`min-h-[54px] p-2.5 rounded-xl border text-left cursor-pointer jn-color-transition ${
                          active
                            ? 'border-[#D99B26] bg-[#D99B26]/12'
                            : 'border-[var(--surface-border)] jn-elevated'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/40"
                            style={{ backgroundColor: t.oceanColor }}
                          />
                          <span
                            className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: rs.badgeBg, color: rs.badgeText }}
                          >
                            {rs.label}
                          </span>
                        </div>
                        <div className="font-bold text-xs text-[var(--text-primary)] mt-1.5 truncate">{t.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slot Pemain & Karakter */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  Susunan Pemain & Karakter ({playerCount} Slot)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Array.from({ length: playerCount }).map((_, idx) => {
                    const isBotSlot = mode === 'vs_bot' && idx > 0;
                    const charPool = isBotSlot ? CHARACTERS : unlockedChars;
                    return (
                      <div key={idx} className="jn-elevated rounded-xl p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[var(--text-secondary)]">
                            {isBotSlot ? `Bot AI #${idx}` : `Pemain ${idx + 1}`}
                          </span>
                          {idx === 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D99B26]">
                              <Crown size={13} weight="fill" aria-hidden="true" /> Host
                            </span>
                          )}
                        </div>
                        {!isBotSlot && (
                          <input
                            type="text"
                            maxLength={20}
                            value={names[idx]}
                            onChange={(e) => {
                              const val = e.target.value;
                              setNames((prev) => prev.map((n, i) => (i === idx ? val : n)));
                            }}
                            aria-label={`Nama Pemain ${idx + 1}`}
                            className="w-full min-h-[40px] px-3 rounded-lg bg-[var(--surface-card)] border border-[var(--surface-border)] text-sm font-semibold text-[var(--text-primary)]"
                          />
                        )}
                        <select
                          aria-label={`Pilih karakter untuk slot ${idx + 1}`}
                          value={chars[idx]}
                          onChange={(e) => {
                            const val = e.target.value;
                            setChars((prev) => prev.map((c, i) => (i === idx ? val : c)));
                          }}
                          className="w-full min-h-[40px] px-3 rounded-lg bg-[var(--surface-card)] border border-[var(--surface-border)] text-sm font-semibold text-[var(--text-primary)]"
                        >
                          {charPool.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.factionLabel})
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 mt-6 pt-4 border-t border-[var(--surface-border)]">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 rounded-xl font-bold text-sm jn-elevated text-[var(--text-primary)] cursor-pointer"
              >
                Batal
              </button>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="shimmer-cta min-h-[48px] px-6 rounded-xl bg-[#C8432E] text-white font-extrabold text-sm flex items-center gap-2 cursor-pointer"
              >
                <Play size={18} weight="fill" aria-hidden="true" />
                Mulai Match 3D (Modal Rp 1,5 Juta)
                <Check size={16} weight="bold" aria-hidden="true" />
              </motion.button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
