import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowsIn,
  ArrowsOut,
  Buildings,
  Coins,
  Compass,
  Crown,
  DiceFive,
  FastForward,
  Fire,
  FlagBanner,
  MapPin,
  Minus,
  Plus,
  Scroll,
  ShieldCheck,
  SketchLogo,
  SlidersHorizontal,
  Trophy,
  X,
} from '@phosphor-icons/react';
import { BOARD_TILES, LEVEL_LABELS, formatRupiah, formatRupiahFull } from '../../data/boardData';
import { SIMPAN_CARDS } from '../../data/cards';
import { getCharacterById } from '../../data/characters';
import { getThemeById } from '../../data/themes';
import {
  activateCharacterSkill,
  calculateNetWorth,
  calculateRent,
  createInitialGameState,
  endTurn,
  getOwnedHubCount,
  getOwnedIslands,
  resolveDecision,
  rollDiceAndMove,
  stepBotTurn,
  useSimpanCard,
  type GameState,
  type MatchSetupConfig,
} from '../../engine/gameEngine';
import type { PlayerProfile } from '../../lib/api';
import { BoardScene3D } from '../three/BoardScene3D';
import { SplitWordTitle } from '../motion/SplitWordTitle';

interface GameArenaProps {
  profile: PlayerProfile;
  matchConfig: MatchSetupConfig;
  matchKey: number;
  onOpenLobby: () => void;
  onMatchFinished: (payload: {
    mode: string;
    themeId: string;
    characterId: string;
    botDifficulty: string;
    placement: number;
    winReason: string;
    roundsPlayed: number;
    netWorth: number;
    coinsEarned: number;
    diamondsEarned: number;
    xpEarned: number;
    islandMonopolyBonus: boolean;
  }) => Promise<void>;
}

export function GameArena({ profile, matchConfig, matchKey, onOpenLobby, onMatchFinished }: GameArenaProps) {
  const [gameState, setGameState] = useState<GameState>(() => createInitialGameState(matchConfig));
  const [diceAnimKey, setDiceAnimKey] = useState(0);
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [followPawn, setFollowPawn] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [fastBot, setFastBot] = useState(false);
  const [immersive, setImmersive] = useState(false);
  const [rewardSubmitted, setRewardSubmitted] = useState(false);
  const rewardLockRef = useRef(false);

  // Reset match cleanly whenever user starts a new match config
  useEffect(() => {
    setGameState(createInitialGameState(matchConfig));
    setSelectedTile(null);
    setRewardSubmitted(false);
    rewardLockRef.current = false;
  }, [matchConfig, matchKey]);

  // Keep live board theme synced when user switches active theme from Theme Vault
  useEffect(() => {
    setGameState((prev) => (prev.themeId === profile.active_theme_id ? prev : { ...prev, themeId: profile.active_theme_id }));
  }, [profile.active_theme_id]);

  // Bot turn automation loop
  const activePlayer = gameState.players[gameState.turnIndex];
  const isBotTurn = Boolean(activePlayer?.isBot && gameState.phase !== 'game_over');

  useEffect(() => {
    if (!isBotTurn) return;
    const delay = fastBot ? 340 : 880;
    const timer = window.setTimeout(() => {
      setGameState((prev) => {
        if (prev.phase === 'ready_to_roll') {
          setDiceAnimKey((k) => k + 1);
        }
        return stepBotTurn(prev);
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [isBotTurn, gameState.turnIndex, gameState.phase, gameState.round, fastBot]);

  // Submit rewards to Neon Postgres once match reaches game_over
  useEffect(() => {
    if (gameState.phase !== 'game_over' || rewardLockRef.current) return;
    rewardLockRef.current = true;
    const humanRank = gameState.rankings.find((r) => r.playerId === 'p1') ?? gameState.rankings[0];
    if (!humanRank) return;

    const islandBonus = Boolean(gameState.winReason?.includes('Kuasai'));
    onMatchFinished({
      mode: gameState.mode,
      themeId: gameState.themeId,
      characterId: humanRank.characterId,
      botDifficulty: gameState.botDifficulty,
      placement: humanRank.placement,
      winReason: gameState.winReason ?? 'Selesai',
      roundsPlayed: gameState.round,
      netWorth: humanRank.netWorth,
      coinsEarned: humanRank.coinsReward,
      diamondsEarned: humanRank.diamondsReward,
      xpEarned: humanRank.xpReward,
      islandMonopolyBonus: islandBonus,
    })
      .then(() => setRewardSubmitted(true))
      .catch(() => setRewardSubmitted(true));
  }, [gameState, onMatchFinished]);

  // Escape key exits immersive mode
  useEffect(() => {
    if (!immersive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setImmersive(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [immersive]);

  const activeChar = getCharacterById(activePlayer?.characterId ?? 'cili');
  const activeTheme = getThemeById(gameState.themeId);

  const inspectedTile = useMemo(() => {
    if (selectedTile === null) return null;
    const tile = BOARD_TILES[selectedTile];
    if (!tile) return null;
    const prop = gameState.properties[selectedTile];
    const owner = prop ? gameState.players.find((p) => p.id === prop.ownerId) : null;
    const sampleRent = prop && activePlayer ? calculateRent(gameState, selectedTile, activePlayer) : 0;
    return { tile, prop, owner, sampleRent };
  }, [selectedTile, gameState, activePlayer]);

  const handleRollDice = () => {
    if (gameState.phase !== 'ready_to_roll' || activePlayer?.isBot) return;
    setDiceAnimKey((k) => k + 1);
    setGameState((prev) => rollDiceAndMove(prev));
  };

  const handleSkill = () => {
    if (activePlayer?.isBot || activePlayer.skillCooldown > 0) return;
    setGameState((prev) => activateCharacterSkill(prev));
  };

  const handleEndTurn = () => {
    if (activePlayer?.isBot) return;
    setGameState((prev) => endTurn(prev));
  };

  const handleQuickRematch = () => {
    setGameState(createInitialGameState(matchConfig));
    setSelectedTile(null);
    setRewardSubmitted(false);
    rewardLockRef.current = false;
  };

  return (
    <section
      id="arena"
      className={
        immersive
          ? 'fixed inset-0 z-50 bg-[var(--surface-bg)] p-3 sm:p-5 overflow-y-auto'
          : 'py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto'
      }
    >
      {!immersive && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#19A974] mb-2">
              <Compass size={16} weight="duotone" aria-hidden="true" />
              Arena Bermain 3D Low-Poly Langsung
            </span>
            <SplitWordTitle
              text="Lempar Dadu, Bangun Landmark Nusantara"
              as="h2"
              className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] leading-tight"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenLobby}
              className="min-h-[44px] px-4 rounded-xl jn-card font-bold text-sm text-[var(--text-primary)] flex items-center gap-2 cursor-pointer jn-color-transition hover:border-[#D99B26]"
            >
              <SlidersHorizontal size={18} weight="duotone" aria-hidden="true" />
              Ganti Mode / 4 Pemain
            </button>
            <button
              type="button"
              onClick={() => setImmersive(true)}
              className="min-h-[44px] px-4 rounded-xl bg-[#0E3B43] text-white font-bold text-sm flex items-center gap-2 cursor-pointer jn-color-transition hover:bg-[#145963]"
            >
              <ArrowsOut size={18} weight="bold" aria-hidden="true" />
              Layar Penuh
            </button>
          </div>
        </div>
      )}

      {/* Main Arena Split: 3D Board Canvas + Interactive Tactical HUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left/Top: 3D Low-Poly Board Stage */}
        <div className="lg:col-span-8 jn-card rounded-2xl overflow-hidden flex flex-col relative">
          {/* Top Overlay HUD Bar inside 3D stage (only backdrop-blur #2 allowed by R-10) */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#0B1A1E]/85 text-white backdrop-blur-md border-b border-white/10">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-1 rounded-lg bg-[#D99B26] text-[#142224] font-extrabold text-xs tabular-nums">
                Ronde {gameState.round}/{gameState.maxRounds}
              </span>
              <span className="text-xs font-bold text-[#F3C45B] flex items-center gap-1">
                <Coins size={15} weight="duotone" aria-hidden="true" />
                Pot Gotong Royong: <span className="tabular-nums">{formatRupiah(gameState.potAmount)}</span>
              </span>
              <span className="hidden sm:inline text-xs text-white/75">Tema: {activeTheme.name}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
                aria-label="Perbesar kamera papan"
                className="min-w-[36px] min-h-[36px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <Plus size={16} weight="bold" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                aria-label="Perkecil kamera papan"
                className="min-w-[36px] min-h-[36px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <Minus size={16} weight="bold" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setFollowPawn((f) => !f)}
                className={`min-h-[36px] px-2.5 rounded-lg text-xs font-bold cursor-pointer ${
                  followPawn ? 'bg-[#19A974] text-white' : 'bg-white/10 text-white/90 hover:bg-white/20'
                }`}
              >
                Ikuti Pion
              </button>
              <button
                type="button"
                onClick={() => setFastBot((f) => !f)}
                className={`min-h-[36px] px-2.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                  fastBot ? 'bg-[#D99B26] text-[#142224]' : 'bg-white/10 text-white/90 hover:bg-white/20'
                }`}
              >
                <FastForward size={14} weight="fill" aria-hidden="true" />
                {fastBot ? '2x' : '1x'}
              </button>
              {immersive && (
                <button
                  type="button"
                  onClick={() => setImmersive(false)}
                  aria-label="Keluar layar penuh"
                  className="min-w-[36px] min-h-[36px] rounded-lg bg-[#C8432E] text-white flex items-center justify-center cursor-pointer"
                >
                  <ArrowsIn size={16} weight="bold" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive Three.js 3D Low-Poly Canvas */}
          <div className={immersive ? 'h-[52vh] sm:h-[62vh] relative' : 'h-[390px] sm:h-[470px] lg:h-[540px] relative'}>
            <BoardScene3D
              gameState={gameState}
              diceAnimKey={diceAnimKey}
              selectedTile={selectedTile}
              followActivePawn={followPawn}
              zoomLevel={zoomLevel}
              onSelectTile={(idx) => setSelectedTile(idx)}
            />

            {/* Floating Dice Result Pill */}
            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 bg-[#0B1A1E]/85 text-white px-3 py-1.5 rounded-xl border border-white/15">
              <DiceFive size={18} weight="duotone" className="text-[#F3C45B]" aria-hidden="true" />
              <span className="text-xs font-bold tabular-nums">
                Dadu: {gameState.lastDice[0]} + {gameState.lastDice[1]} = {gameState.lastDice[0] + gameState.lastDice[1]}
              </span>
              {gameState.rolledDoubles && (
                <span className="text-[11px] font-extrabold text-[#19A974] uppercase">Kembar!</span>
              )}
            </div>

            <div className="pointer-events-none absolute bottom-3 right-3 hidden sm:block bg-[#0B1A1E]/80 text-white/85 px-2.5 py-1 rounded-lg text-[11px] font-medium">
              Seret untuk putar papan 3D · Tap petak untuk detail
            </div>

            {/* Tile Inspector Popover */}
            <AnimatePresence>
              {inspectedTile && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-3 right-3 w-64 max-w-[calc(100%-24px)] rounded-xl bg-[#0B1A1E]/95 text-white p-3.5 border border-[#D99B26]/50 shadow-xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#F3C45B]">
                        {inspectedTile.tile.regionLabel}
                      </div>
                      <div className="font-display font-extrabold text-base">{inspectedTile.tile.name}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedTile(null)}
                      aria-label="Tutup info petak"
                      className="min-w-[32px] min-h-[32px] rounded-lg bg-white/10 flex items-center justify-center cursor-pointer"
                    >
                      <X size={14} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="text-xs text-white/80 mt-2 space-y-1">
                    <div>Landmark: {inspectedTile.tile.landmarkName}</div>
                    {inspectedTile.tile.basePrice > 0 && (
                      <div className="tabular-nums">Harga Tanah: {formatRupiahFull(inspectedTile.tile.basePrice)}</div>
                    )}
                    {inspectedTile.prop && inspectedTile.owner ? (
                      <>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: inspectedTile.owner.color }} />
                          <span>
                            Milik {inspectedTile.owner.name} ({LEVEL_LABELS[inspectedTile.prop.level]})
                          </span>
                        </div>
                        <div className="text-[#F3C45B] font-bold tabular-nums">
                          Estimasi Sewa: {formatRupiahFull(inspectedTile.sampleRent)}
                        </div>
                      </>
                    ) : inspectedTile.tile.basePrice > 0 ? (
                      <div className="text-[#19A974] font-semibold">Status: Tersedia untuk dibeli</div>
                    ) : null}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right/Bottom: Player Roster, Active Controls, Decisions & Live Event Log */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          {/* Active Turn Command Deck */}
          <div className="jn-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-4 h-4 rounded-md shrink-0 ring-2 ring-offset-2 ring-offset-[var(--surface-card)]"
                  style={{ backgroundColor: activePlayer.color }}
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Giliran Sekarang
                  </div>
                  <div className="font-display font-extrabold text-base text-[var(--text-primary)] truncate">
                    {activePlayer.name}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[11px] text-[var(--text-secondary)]">Kas Aktif</div>
                <div className="font-extrabold text-sm text-[#19A974] tabular-nums">
                  {formatRupiah(activePlayer.cash)}
                </div>
              </div>
            </div>

            {/* Pending Decision Box (Buy / Upgrade / Takeover / Festival / Tol Laut) */}
            <AnimatePresence mode="wait">
              {gameState.phase === 'awaiting_decision' && gameState.pendingDecision && !activePlayer.isBot && (
                <motion.div
                  key="decision-box"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="rounded-xl p-3.5 bg-[#D99B26]/14 border border-[#D99B26] space-y-2.5"
                >
                  <div className="flex items-start gap-2">
                    <Buildings size={20} weight="duotone" className="text-[#D99B26] shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-xs font-bold text-[var(--text-primary)] leading-snug">
                      {gameState.pendingDecision.description}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setGameState((prev) => resolveDecision(prev, true))}
                      className="min-h-[44px] rounded-xl bg-[#19A974] text-white font-extrabold text-xs cursor-pointer"
                    >
                      Ya, Ambil!
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setGameState((prev) => resolveDecision(prev, false))}
                      className="min-h-[44px] rounded-xl jn-elevated text-[var(--text-primary)] font-bold text-xs cursor-pointer"
                    >
                      Lewati
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Primary Roll / End Turn / Skill Controls */}
            {gameState.phase !== 'game_over' && (
              <div className="space-y-2.5">
                {gameState.phase === 'ready_to_roll' && (
                  <motion.button
                    type="button"
                    disabled={activePlayer.isBot}
                    whileHover={activePlayer.isBot ? undefined : { scale: 1.015 }}
                    whileTap={activePlayer.isBot ? undefined : { scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    onClick={handleRollDice}
                    className="shimmer-cta w-full min-h-[52px] rounded-xl bg-[#C8432E] text-white font-extrabold text-base flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                  >
                    <DiceFive size={24} weight="duotone" aria-hidden="true" />
                    {activePlayer.isBot ? `${activePlayer.name} sedang mengocok...` : 'Lempar Dadu 3D'}
                  </motion.button>
                )}

                {gameState.phase === 'turn_done' && !activePlayer.isBot && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleEndTurn}
                    className="w-full min-h-[48px] rounded-xl bg-[#0E3B43] text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FlagBanner size={18} weight="duotone" aria-hidden="true" />
                    {gameState.rolledDoubles ? 'Lempar Lagi (Dadu Kembar!)' : 'Akhiri Giliran'}
                  </motion.button>
                )}

                {/* Active Character Skill Button */}
                <button
                  type="button"
                  disabled={activePlayer.isBot || activePlayer.skillCooldown > 0}
                  onClick={handleSkill}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl jn-elevated border border-[var(--surface-border)] hover:border-[#D99B26] flex items-center justify-between gap-2 text-left cursor-pointer jn-color-transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Fire size={20} weight="duotone" className="text-[#D99B26] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[var(--text-primary)] truncate">
                        Skill: {activeChar.skillName}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)] truncate">{activeChar.skillDesc}</div>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] font-extrabold px-2 py-1 rounded-lg bg-[#0E3B43] text-white tabular-nums">
                    {activePlayer.skillCooldown > 0 ? `CD ${activePlayer.skillCooldown}R` : 'SIAP'}
                  </span>
                </button>

                {/* Kartu Simpan Pocket */}
                {!activePlayer.isBot && activePlayer.simpanCards.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activePlayer.simpanCards.map((cid, idx) => (
                      <button
                        key={`${cid}-${idx}`}
                        type="button"
                        onClick={() => setGameState((prev) => useSimpanCard(prev, cid))}
                        className="min-h-[36px] px-2.5 rounded-lg bg-[#19A974]/14 border border-[#19A974]/50 text-[11px] font-bold text-[var(--text-primary)] flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck size={14} weight="duotone" className="text-[#19A974]" aria-hidden="true" />
                        Pakai: {SIMPAN_CARDS[cid].title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Drawn Bonus Card Fact Banner */}
            {gameState.lastCard && (
              <div className="rounded-xl p-3 bg-[#0E3B43] text-[#F5F1E6] space-y-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#F3C45B]">
                  Kartu {gameState.lastCard.deck}: {gameState.lastCard.title}
                </div>
                <p className="text-xs leading-relaxed">{gameState.lastCard.description}</p>
                <p className="text-[11px] text-[#B4C8CC] italic pt-1 border-t border-white/10">{gameState.lastCard.fact}</p>
              </div>
            )}
          </div>

          {/* 4-Player Status Cards */}
          <div className="jn-card rounded-2xl p-3.5 space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center justify-between">
              <span>Pemain ({gameState.players.length})</span>
              <span className="text-[11px] font-semibold">Modal Awal Rp 1,5 jt</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {gameState.players.map((p, idx) => {
                const isTurn = idx === gameState.turnIndex && gameState.phase !== 'game_over';
                const islands = getOwnedIslands(gameState, p.id).length;
                const hubs = getOwnedHubCount(gameState, p.id);
                const netWorth = calculateNetWorth(gameState, p.id);
                return (
                  <div
                    key={p.id}
                    className={`rounded-xl p-2.5 border flex items-center justify-between gap-2 ${
                      isTurn
                        ? 'border-[#19A974] bg-[#19A974]/10'
                        : p.bankrupt
                          ? 'border-[var(--surface-border)] opacity-50'
                          : 'border-[var(--surface-border)] jn-elevated'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3.5 h-8 rounded-md shrink-0"
                        style={{ backgroundColor: p.color }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[var(--text-primary)] truncate">
                          {p.name}
                          {p.bankrupt ? ' (Bangkrut)' : ''}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)] flex items-center gap-2">
                          <span className="inline-flex items-center gap-0.5 truncate">
                            <MapPin size={11} aria-hidden="true" /> {BOARD_TILES[p.position].name}
                          </span>
                          <span>· {islands} Pulau · {hubs} Hub</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-xs font-extrabold text-[var(--text-primary)]">{formatRupiah(p.cash)}</div>
                      <div className="text-[10px] text-[var(--text-secondary)]">Aset {formatRupiah(netWorth)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Event Log */}
          <div className="jn-card rounded-2xl p-3.5 flex-1 min-h-[130px] max-h-[190px] flex flex-col">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)] mb-2 flex items-center gap-1.5">
              <Scroll size={14} weight="duotone" aria-hidden="true" />
              Catatan Pertandingan
            </div>
            <div className="overflow-y-auto space-y-1.5 pr-1 flex-1">
              {gameState.logs.map((entry) => (
                <div
                  key={entry.id}
                  className={`text-xs leading-snug px-2.5 py-1.5 rounded-lg ${
                    entry.tone === 'gold'
                      ? 'bg-[#D99B26]/12 text-[var(--text-primary)] font-semibold'
                      : entry.tone === 'danger'
                        ? 'bg-[#C8432E]/12 text-[var(--text-primary)]'
                        : entry.tone === 'skill'
                          ? 'bg-[#19A974]/12 text-[var(--text-primary)] font-semibold'
                          : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <span className="font-bold opacity-70 mr-1">[R{entry.round}]</span>
                  {entry.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Victory Podium Modal with Rank 1-4 Grinding Rewards */}
      <AnimatePresence>
        {gameState.phase === 'game_over' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="victory-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="jn-card w-full max-w-lg rounded-2xl p-6 space-y-5 border-2 border-[#D99B26]"
            >
              <div className="text-center space-y-2">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#D99B26]/18 text-[#D99B26] flex items-center justify-center">
                  <Trophy size={34} weight="duotone" aria-hidden="true" />
                </div>
                <h3 id="victory-title" className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                  Pertandingan Selesai!
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Menang lewat <strong className="text-[var(--text-primary)]">{gameState.winReason}</strong>. Hadiah grinding
                  {rewardSubmitted ? ' sudah disimpan ke profil Neon Postgres!' : ' sedang disinkronkan...'}
                </p>
              </div>

              <div className="space-y-2">
                {gameState.rankings.map((rank) => (
                  <div
                    key={rank.playerId}
                    className={`rounded-xl p-3 border flex items-center justify-between gap-2 ${
                      rank.placement === 1
                        ? 'border-[#D99B26] bg-[#D99B26]/14'
                        : 'border-[var(--surface-border)] jn-elevated'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-8 h-8 rounded-lg font-extrabold text-sm flex items-center justify-center ${
                          rank.placement === 1
                            ? 'bg-[#D99B26] text-[#142224]'
                            : rank.placement === 2
                              ? 'bg-[#94A3B8] text-[#142224]'
                              : 'bg-[#0E3B43] text-white'
                        }`}
                      >
                        #{rank.placement}
                      </span>
                      <div>
                        <div className="font-extrabold text-sm text-[var(--text-primary)] flex items-center gap-1">
                          {rank.placement === 1 && <Crown size={14} weight="fill" className="text-[#D99B26]" aria-hidden="true" />}
                          {rank.name}
                        </div>
                        <div className="text-xs text-[var(--text-secondary)] tabular-nums">
                          Kekayaan: {formatRupiahFull(rank.netWorth)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right tabular-nums space-y-0.5">
                      <div className="text-xs font-extrabold text-[#D99B26] flex items-center justify-end gap-1">
                        <Coins size={14} weight="duotone" aria-hidden="true" /> +{rank.coinsReward}
                      </div>
                      <div className="text-xs font-extrabold text-[#19A974] flex items-center justify-end gap-1">
                        <SketchLogo size={14} weight="duotone" aria-hidden="true" /> +{rank.diamondsReward}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={onOpenLobby}
                  className="min-h-[46px] rounded-xl jn-elevated font-bold text-sm text-[var(--text-primary)] cursor-pointer"
                >
                  Atur Ulang Mode
                </button>
                <button
                  type="button"
                  onClick={handleQuickRematch}
                  className="shimmer-cta min-h-[46px] rounded-xl bg-[#C8432E] text-white font-extrabold text-sm cursor-pointer"
                >
                  Main Lagi (Grinding)
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
