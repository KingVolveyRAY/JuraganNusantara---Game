import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CheckCircle, WarningCircle } from '@phosphor-icons/react';
import {
  recordMatchResult,
  syncPlayerProfile,
  unlockCharacter,
  unlockTheme,
  updatePlayerProfile,
  upgradeCharacter,
  type PlayerProfile,
  type RoomRecord,
} from './lib/api';
import type { MatchSetupConfig } from './engine/gameEngine';
import { SmoothScrollProvider, useSmoothScroll } from './components/motion/SmoothScrollProvider';
import { Navbar } from './components/sections/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { GameArena } from './components/game/GameArena';
import { LobbyModal } from './components/game/LobbyModal';
import { MascotAssistant } from './components/game/MascotAssistant';
import { RosterSection } from './components/sections/RosterSection';
import { ThemeVaultSection } from './components/sections/ThemeVaultSection';
import { RoomsLeaderboardSection } from './components/sections/RoomsLeaderboardSection';
import { Footer } from './components/sections/Footer';

const FALLBACK_PROFILE: PlayerProfile = {
  id: 'juragan_init',
  display_name: 'Juragan Muda',
  coins: 600,
  diamonds: 15,
  xp: 0,
  level: 1,
  wins: 0,
  matches_played: 0,
  active_character_id: 'cili',
  active_theme_id: 'peta-nusantara',
  unlocked_characters: ['cili', 'aji', 'laras', 'poci'],
  character_levels: { cili: 1, aji: 1, laras: 1, poci: 1 },
  unlocked_themes: ['peta-nusantara', 'bali-senja', 'kemerdekaan-17'],
};

function JuraganAppContent() {
  const { scrollTo, refreshScrollTrigger } = useSmoothScroll();
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('jn_theme_mode');
    return saved ? saved === 'dark' : false;
  });
  const [profile, setProfile] = useState<PlayerProfile>(FALLBACK_PROFILE);
  const [previewThemeId, setPreviewThemeId] = useState<string>('peta-nusantara');
  const [lobbyOpen, setLobbyOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [cloudRefreshToken, setCloudRefreshToken] = useState(0);
  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);

  const [matchKey, setMatchKey] = useState(1);
  const [matchConfig, setMatchConfig] = useState<MatchSetupConfig>({
    mode: 'vs_bot',
    ruleVariant: 'cepat',
    botDifficulty: 'sedang',
    themeId: 'peta-nusantara',
    playerCount: 4,
    humanNames: ['Juragan Muda'],
    humanCharacters: ['cili', 'poci', 'aji', 'laras'],
    humanCharacterLevels: [1, 1, 1, 1],
  });

  const notify = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    setToast({ text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Apply light/dark mode class cleanly to documentElement
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('jn_theme_mode', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Sync player profile from Neon Lakebase Postgres on load
  useEffect(() => {
    syncPlayerProfile().then((synced) => {
      setProfile(synced);
      setPreviewThemeId(synced.active_theme_id);
      setMatchConfig((prev) => ({
        ...prev,
        themeId: synced.active_theme_id,
        humanNames: [synced.display_name, ...prev.humanNames.slice(1)],
        humanCharacters: [synced.active_character_id, ...prev.humanCharacters.slice(1)],
        humanCharacterLevels: [synced.character_levels[synced.active_character_id] ?? 1, 1, 1, 1],
      }));
      refreshScrollTrigger();
    });
  }, [refreshScrollTrigger]);

  const handleStartMatch = (cfg: MatchSetupConfig) => {
    setMatchConfig(cfg);
    setMatchKey((k) => k + 1);
    setPreviewThemeId(cfg.themeId);
    scrollTo('#arena');
    notify('Match baru dimulai! Modal awal Rp 1.500.000 per pemain.', 'success');
  };

  const handleMatchFinished = useCallback(
    async (payload: Parameters<typeof recordMatchResult>[1]) => {
      const updated = await recordMatchResult(profile, payload);
      setProfile(updated);
      setCloudRefreshToken((t) => t + 1);
      notify(`Hadiah grinding diterima: +${payload.coinsEarned} Koin & +${payload.diamondsEarned} Diamond!`, 'success');
    },
    [profile, notify],
  );

  const handleUnlockCharacter = async (characterId: string) => {
    setBusyId(characterId);
    try {
      const updated = await unlockCharacter(profile, characterId);
      setProfile(updated);
      notify('Karakter baru berhasil dibuka dan siap dipakai di Papan 3D!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal membuka karakter', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleUpgradeCharacter = async (characterId: string) => {
    setBusyId(characterId);
    try {
      const updated = await upgradeCharacter(profile, characterId);
      setProfile(updated);
      notify(`Power-up karakter berhasil naik ke Level ${updated.character_levels[characterId] ?? 2}!`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal upgrade karakter', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleEquipCharacter = async (characterId: string) => {
    setBusyId(characterId);
    try {
      const updated = await updatePlayerProfile(profile, { activeCharacterId: characterId });
      setProfile(updated);
      setMatchConfig((prev) => ({
        ...prev,
        humanCharacters: [characterId, ...prev.humanCharacters.slice(1)],
        humanCharacterLevels: [updated.character_levels[characterId] ?? 1, 1, 1, 1],
      }));
      setMatchKey((k) => k + 1);
      notify('Karakter utama diganti dan langsung aktif di Arena 3D.', 'success');
    } finally {
      setBusyId(null);
    }
  };

  const handleUnlockTheme = async (themeId: string) => {
    setBusyId(themeId);
    try {
      const updated = await unlockTheme(profile, themeId);
      setProfile(updated);
      setPreviewThemeId(themeId);
      notify('Tema papan 3D baru terbuka dan langsung diterapkan!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal membuka tema', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleEquipTheme = async (themeId: string) => {
    setBusyId(themeId);
    try {
      const updated = await updatePlayerProfile(profile, { activeThemeId: themeId });
      setProfile(updated);
      setPreviewThemeId(themeId);
      notify('Tema papan 3D berhasil diterapkan!', 'success');
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateName = async (newName: string) => {
    const updated = await updatePlayerProfile(profile, { displayName: newName });
    setProfile(updated);
    setMatchConfig((prev) => ({ ...prev, humanNames: [updated.display_name, ...prev.humanNames.slice(1)] }));
    notify('Nama profil Juragan diperbarui di Neon Postgres!', 'success');
  };

  const handleLaunchRoomMatch = (room: RoomRecord) => {
    const humanNames = room.players.map((p) => p.name);
    const humanChars = room.players.map((p) => p.characterId);
    const count = Math.max(2, Math.min(4, room.players.length < 2 ? 4 : room.players.length));
    handleStartMatch({
      mode: room.players.length >= 2 ? 'mabar_lokal' : 'vs_bot',
      ruleVariant: room.mode === 'klasik' ? 'klasik' : 'cepat',
      botDifficulty: 'sedang',
      themeId: room.theme_id,
      playerCount: count,
      humanNames,
      humanCharacters: humanChars,
    });
  };

  return (
    <div id="app-shell">
      <Navbar
        profile={profile}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onQuickPlay={() => scrollTo('#arena')}
      />

      <main>
        <HeroSection
          previewThemeId={previewThemeId}
          onChangePreviewTheme={(id) => setPreviewThemeId(id)}
          onStartQuickMatch={() => scrollTo('#arena')}
          onJumpMabar={() => scrollTo('#mabar')}
        />

        <GameArena
          profile={profile}
          matchConfig={matchConfig}
          matchKey={matchKey}
          onOpenLobby={() => setLobbyOpen(true)}
          onMatchFinished={handleMatchFinished}
        />

        <RosterSection
          profile={profile}
          busyId={busyId}
          onUnlockCharacter={handleUnlockCharacter}
          onUpgradeCharacter={handleUpgradeCharacter}
          onEquipCharacter={handleEquipCharacter}
        />

        <ThemeVaultSection
          profile={profile}
          busyId={busyId}
          onUnlockTheme={handleUnlockTheme}
          onEquipTheme={handleEquipTheme}
        />

        <RoomsLeaderboardSection
          profile={profile}
          refreshToken={cloudRefreshToken}
          onUpdateName={handleUpdateName}
          onLaunchRoomMatch={handleLaunchRoomMatch}
          onNotify={notify}
        />
      </main>

      <Footer />

      <LobbyModal
        open={lobbyOpen}
        profile={profile}
        onClose={() => setLobbyOpen(false)}
        onStartMatch={handleStartMatch}
      />

      <MascotAssistant onJumpArena={() => scrollTo('#arena')} />

      {/* Live Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className={`fixed bottom-4 left-4 z-50 max-w-sm px-4 py-3 rounded-xl shadow-xl border flex items-center gap-2.5 text-xs font-extrabold ${
              toast.tone === 'error'
                ? 'bg-[#C8432E] text-white border-white/25'
                : 'bg-[#0E3B43] text-white border-[#D99B26]'
            }`}
          >
            {toast.tone === 'error' ? (
              <WarningCircle size={18} weight="fill" aria-hidden="true" />
            ) : (
              <CheckCircle size={18} weight="fill" className="text-[#19A974]" aria-hidden="true" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <JuraganAppContent />
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
