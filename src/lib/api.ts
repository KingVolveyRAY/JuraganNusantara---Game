import { CHARACTERS, UPGRADE_COSTS } from '../data/characters';
import { BOARD_THEMES } from '../data/themes';

export interface PlayerProfile {
  id: string;
  display_name: string;
  coins: number;
  diamonds: number;
  xp: number;
  level: number;
  wins: number;
  matches_played: number;
  active_character_id: string;
  active_theme_id: string;
  unlocked_characters: string[];
  character_levels: Record<string, number>;
  unlocked_themes: string[];
  offlineMode?: boolean;
}

export interface RoomRecord {
  code: string;
  host_name: string;
  mode: string;
  theme_id: string;
  max_players: number;
  status: string;
  players: Array<{ id: string; name: string; characterId: string; isHost?: boolean }>;
  created_at: string;
}

export interface LeaderboardRow {
  id: string;
  display_name: string;
  level: number;
  wins: number;
  matches_played: number;
  coins: number;
  diamonds: number;
  active_character_id: string;
}

export interface RecentMatchRow {
  id: number;
  display_name: string;
  mode: string;
  theme_id: string;
  character_id: string;
  placement: number;
  win_reason: string;
  net_worth: number;
  coins_earned: number;
  diamonds_earned: number;
  created_at: string;
}

const STORAGE_KEY = 'juragan_nusantara_profile_v1';
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';

function createDefaultLocalProfile(): PlayerProfile {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (existing) {
    try {
      return JSON.parse(existing) as PlayerProfile;
    } catch {
      // ignore corrupted storage
    }
  }
  const id = `juragan_${Math.random().toString(36).slice(2, 10)}`;
  const fresh: PlayerProfile = {
    id,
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
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

function saveLocalProfile(profile: PlayerProfile): PlayerProfile {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  return profile;
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function checkBackendHealth(): Promise<{ ok: boolean; database?: string }> {
  try {
    return await apiFetch<{ ok: boolean; database?: string }>('/api/health');
  } catch {
    return { ok: false };
  }
}

export async function syncPlayerProfile(): Promise<PlayerProfile> {
  const local = createDefaultLocalProfile();
  try {
    const { player } = await apiFetch<{ player: PlayerProfile }>('/api/profile/sync', {
      method: 'POST',
      body: JSON.stringify({ id: local.id, displayName: local.display_name }),
    });
    return saveLocalProfile({ ...player, offlineMode: false });
  } catch {
    return { ...local, offlineMode: true };
  }
}

export async function updatePlayerProfile(
  profile: PlayerProfile,
  patch: { displayName?: string; activeCharacterId?: string; activeThemeId?: string },
): Promise<PlayerProfile> {
  const optimistic: PlayerProfile = {
    ...profile,
    display_name: patch.displayName ?? profile.display_name,
    active_character_id: patch.activeCharacterId ?? profile.active_character_id,
    active_theme_id: patch.activeThemeId ?? profile.active_theme_id,
  };
  saveLocalProfile(optimistic);
  try {
    const { player } = await apiFetch<{ player: PlayerProfile }>(`/api/profile/${encodeURIComponent(profile.id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    return saveLocalProfile({ ...player, offlineMode: false });
  } catch {
    return { ...optimistic, offlineMode: true };
  }
}

export async function recordMatchResult(
  profile: PlayerProfile,
  payload: {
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
  },
): Promise<PlayerProfile> {
  try {
    const { player } = await apiFetch<{ player: PlayerProfile }>('/api/matches/complete', {
      method: 'POST',
      body: JSON.stringify({
        playerId: profile.id,
        mode: payload.mode,
        themeId: payload.themeId,
        characterId: payload.characterId,
        botDifficulty: payload.botDifficulty,
        placement: payload.placement,
        winReason: payload.winReason,
        roundsPlayed: payload.roundsPlayed,
        netWorth: payload.netWorth,
        islandMonopolyBonus: payload.islandMonopolyBonus,
      }),
    });
    return saveLocalProfile({ ...player, offlineMode: false });
  } catch {
    // Offline fallback (Android APK without internet)
    const nextXp = profile.xp + payload.xpEarned;
    const localUpdated: PlayerProfile = {
      ...profile,
      coins: profile.coins + payload.coinsEarned,
      diamonds: profile.diamonds + payload.diamondsEarned,
      xp: nextXp,
      level: Math.max(1, Math.floor(nextXp / 300) + 1),
      wins: profile.wins + (payload.placement === 1 ? 1 : 0),
      matches_played: profile.matches_played + 1,
      offlineMode: true,
    };
    return saveLocalProfile(localUpdated);
  }
}

export async function unlockCharacter(profile: PlayerProfile, characterId: string): Promise<PlayerProfile> {
  const charDef = CHARACTERS.find((c) => c.id === characterId);
  if (!charDef) throw new Error('Karakter tidak ditemukan');

  try {
    const { player } = await apiFetch<{ player: PlayerProfile }>('/api/shop/unlock-character', {
      method: 'POST',
      body: JSON.stringify({ playerId: profile.id, characterId }),
    });
    return saveLocalProfile({ ...player, offlineMode: false });
  } catch (err) {
    if (!profile.offlineMode && err instanceof Error && err.message.includes('Koin atau Diamond')) {
      throw err;
    }
    if (profile.coins < charDef.priceCoins || profile.diamonds < charDef.priceDiamonds) {
      throw new Error('Koin atau Diamond belum cukup. Mainkan match untuk grinding hadiah!');
    }
    const updated: PlayerProfile = {
      ...profile,
      coins: profile.coins - charDef.priceCoins,
      diamonds: profile.diamonds - charDef.priceDiamonds,
      unlocked_characters: [...new Set([...profile.unlocked_characters, characterId])],
      character_levels: { ...profile.character_levels, [characterId]: 1 },
      active_character_id: characterId,
      offlineMode: true,
    };
    return saveLocalProfile(updated);
  }
}

export async function upgradeCharacter(profile: PlayerProfile, characterId: string): Promise<PlayerProfile> {
  const currentLv = profile.character_levels[characterId] ?? 1;
  const cost = UPGRADE_COSTS[currentLv + 1];
  if (!cost) throw new Error('Karakter sudah Level Maksimal (Lv 5)');

  try {
    const { player } = await apiFetch<{ player: PlayerProfile }>('/api/shop/upgrade-character', {
      method: 'POST',
      body: JSON.stringify({ playerId: profile.id, characterId }),
    });
    return saveLocalProfile({ ...player, offlineMode: false });
  } catch (err) {
    if (!profile.offlineMode && err instanceof Error && err.message.includes('belum cukup')) {
      throw err;
    }
    if (profile.coins < cost.coins || profile.diamonds < cost.diamonds) {
      throw new Error('Koin atau Diamond belum cukup untuk upgrade power-up');
    }
    const updated: PlayerProfile = {
      ...profile,
      coins: profile.coins - cost.coins,
      diamonds: profile.diamonds - cost.diamonds,
      character_levels: { ...profile.character_levels, [characterId]: currentLv + 1 },
      offlineMode: true,
    };
    return saveLocalProfile(updated);
  }
}

export async function unlockTheme(profile: PlayerProfile, themeId: string): Promise<PlayerProfile> {
  const theme = BOARD_THEMES.find((t) => t.id === themeId);
  if (!theme) throw new Error('Tema tidak ditemukan');

  try {
    const { player } = await apiFetch<{ player: PlayerProfile }>('/api/shop/unlock-theme', {
      method: 'POST',
      body: JSON.stringify({ playerId: profile.id, themeId }),
    });
    return saveLocalProfile({ ...player, offlineMode: false });
  } catch (err) {
    if (!profile.offlineMode && err instanceof Error && err.message.includes('belum cukup')) {
      throw err;
    }
    if (profile.coins < theme.priceCoins || profile.diamonds < theme.priceDiamonds) {
      throw new Error('Koin atau Diamond belum cukup untuk membuka tema ini');
    }
    const updated: PlayerProfile = {
      ...profile,
      coins: profile.coins - theme.priceCoins,
      diamonds: profile.diamonds - theme.priceDiamonds,
      unlocked_themes: [...new Set([...profile.unlocked_themes, themeId])],
      active_theme_id: themeId,
      offlineMode: true,
    };
    return saveLocalProfile(updated);
  }
}

export async function fetchRooms(): Promise<RoomRecord[]> {
  const { rooms } = await apiFetch<{ rooms: RoomRecord[] }>('/api/rooms');
  return rooms;
}

export async function createRoom(payload: {
  hostPlayerId: string;
  hostName: string;
  characterId: string;
  mode: string;
  themeId: string;
  maxPlayers: number;
}): Promise<RoomRecord> {
  const { room } = await apiFetch<{ room: RoomRecord }>('/api/rooms', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return room;
}

export async function joinRoom(
  code: string,
  payload: { playerId: string; playerName: string; characterId: string },
): Promise<RoomRecord> {
  const { room } = await apiFetch<{ room: RoomRecord }>(`/api/rooms/${encodeURIComponent(code)}/join`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return room;
}

export async function fetchLeaderboard(): Promise<{ leaderboard: LeaderboardRow[]; recentMatches: RecentMatchRow[] }> {
  return apiFetch<{ leaderboard: LeaderboardRow[]; recentMatches: RecentMatchRow[] }>('/api/leaderboard');
}
