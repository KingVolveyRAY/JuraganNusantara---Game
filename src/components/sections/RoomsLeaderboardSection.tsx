import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowClockwise,
  Check,
  Coins,
  Copy,
  Database,
  Play,
  PlusCircle,
  SketchLogo,
  Trophy,
  UserCircle,
  UsersThree,
  WarningCircle,
  WhatsappLogo,
} from '@phosphor-icons/react';
import { formatRupiah } from '../../data/boardData';
import { getCharacterById } from '../../data/characters';
import { getThemeById } from '../../data/themes';
import {
  createRoom,
  fetchLeaderboard,
  fetchRooms,
  joinRoom,
  type LeaderboardRow,
  type PlayerProfile,
  type RecentMatchRow,
  type RoomRecord,
} from '../../lib/api';
import { SplitWordTitle } from '../motion/SplitWordTitle';

interface RoomsLeaderboardSectionProps {
  profile: PlayerProfile;
  refreshToken: number;
  onUpdateName: (newName: string) => Promise<void>;
  onLaunchRoomMatch: (room: RoomRecord) => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

export function RoomsLeaderboardSection({
  profile,
  refreshToken,
  onUpdateName,
  onLaunchRoomMatch,
  onNotify,
}: RoomsLeaderboardSectionProps) {
  const [rooms, setRooms] = useState<RoomRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [recentMatches, setRecentMatches] = useState<RecentMatchRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [joinCode, setJoinCode] = useState('');
  const [activeRoom, setActiveRoom] = useState<RoomRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);

  const [nameInput, setNameInput] = useState(profile.display_name);
  const [savingName, setSavingName] = useState(false);

  useEffect(() => {
    setNameInput(profile.display_name);
  }, [profile.display_name]);

  const loadCloudData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [roomRows, lbData] = await Promise.all([fetchRooms(), fetchLeaderboard()]);
      setRooms(roomRows);
      setLeaderboard(lbData.leaderboard);
      setRecentMatches(lbData.recentMatches);
    } catch {
      setErrorMsg('Server Neon Postgres sedang offline atau tidak terjangkau. Mode Vs Bot dan Mabar Lokal tetap berjalan normal.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCloudData();
  }, [loadCloudData, refreshToken]);

  const handleCreateRoom = async () => {
    setCreating(true);
    try {
      const created = await createRoom({
        hostPlayerId: profile.id,
        hostName: profile.display_name,
        characterId: profile.active_character_id,
        mode: 'cepat',
        themeId: profile.active_theme_id,
        maxPlayers: 4,
      });
      setActiveRoom(created);
      onNotify(`Room Mabar ${created.code} berhasil dibuat di Neon Cloud!`, 'success');
      await loadCloudData();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal membuat room online', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = joinCode.trim().toUpperCase();
    if (clean.length < 4) {
      onNotify('Masukkan kode room 6 karakter yang valid', 'error');
      return;
    }
    setJoining(true);
    try {
      const joined = await joinRoom(clean, {
        playerId: profile.id,
        playerName: profile.display_name,
        characterId: profile.active_character_id,
      });
      setActiveRoom(joined);
      setJoinCode('');
      onNotify(`Berhasil masuk Room ${joined.code}!`, 'success');
      await loadCloudData();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal masuk ke room', 'error');
    } finally {
      setJoining(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify(`Kode Room: ${code}`, 'success');
    }
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim().length < 2) {
      onNotify('Nama Juragan minimal 2 karakter', 'error');
      return;
    }
    setSavingName(true);
    try {
      await onUpdateName(nameInput.trim());
      await loadCloudData();
    } finally {
      setSavingName(false);
    }
  };

  const whatsappInviteUrl = activeRoom
    ? `https://wa.me/?text=${encodeURIComponent(
        `Ayo mabar Juragan Nusantara (Game Board 3D Low-Poly)! Masuk Room kode ${activeRoom.code} (Tema: ${getThemeById(activeRoom.theme_id).name}). Saldo awal Rp 1,5 juta!`,
      )}`
    : '#mabar';

  return (
    <section id="mabar" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="kawung-strip mb-12 rounded-full opacity-75" aria-hidden="true" />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#19A974] mb-2">
            <Database size={16} weight="duotone" aria-hidden="true" />
            Tersinkron ke Neon Lakebase Postgres
          </span>
          <SplitWordTitle
            text="Room Mabar Online & Papan Peringkat Juragan"
            as="h2"
            className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] leading-tight"
          />
        </div>
        <button
          type="button"
          onClick={loadCloudData}
          disabled={loading}
          className="min-h-[44px] px-4 rounded-xl jn-card text-xs font-extrabold text-[var(--text-primary)] inline-flex items-center gap-2 self-start cursor-pointer"
        >
          <ArrowClockwise size={16} weight="bold" className={loading ? 'animate-spin' : ''} aria-hidden="true" />
          Muat Ulang Data Neon
        </button>
      </div>

      {/* Explicit Error State (R-27) */}
      {errorMsg && (
        <div
          role="alert"
          className="mb-6 rounded-2xl p-4 bg-[#C8432E]/12 border border-[#C8432E]/50 flex items-start gap-3 text-sm text-[var(--text-primary)]"
        >
          <WarningCircle size={22} weight="duotone" className="text-[#C8432E] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="font-extrabold">Koneksi Database Cloud Tidak Aktif</div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Player Identity + Online Mabar Room Hub */}
        <div className="lg:col-span-5 space-y-5">
          {/* Player Identity Card */}
          <form onSubmit={handleSaveName} className="jn-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
              <UserCircle size={18} weight="duotone" className="text-[#D99B26]" aria-hidden="true" />
              Profil Juragan (Level {profile.level})
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={24}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                aria-label="Ubah nama tampilan Juragan"
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--surface-border)] text-sm font-bold text-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={savingName}
                className="min-h-[44px] px-4 rounded-xl bg-[#0E3B43] text-white font-extrabold text-xs cursor-pointer disabled:opacity-50"
              >
                {savingName ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 text-center tabular-nums">
              <div className="jn-elevated rounded-xl py-2 px-1">
                <div className="text-sm font-extrabold text-[var(--text-primary)]">{profile.wins}</div>
                <div className="text-[11px] text-[var(--text-secondary)]">Menang</div>
              </div>
              <div className="jn-elevated rounded-xl py-2 px-1">
                <div className="text-sm font-extrabold text-[var(--text-primary)]">{profile.matches_played}</div>
                <div className="text-[11px] text-[var(--text-secondary)]">Match</div>
              </div>
              <div className="jn-elevated rounded-xl py-2 px-1">
                <div className="text-sm font-extrabold text-[#19A974]">{profile.xp}</div>
                <div className="text-[11px] text-[var(--text-secondary)]">Total XP</div>
              </div>
            </div>
          </form>

          {/* Online Room Creator & Joiner */}
          <div className="jn-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-xl text-[var(--text-primary)] flex items-center gap-2">
                <UsersThree size={22} weight="duotone" className="text-[#19A974]" aria-hidden="true" />
                Room Pribadi Mabar
              </h3>
              <span className="text-xs font-bold text-[var(--text-secondary)]">Maks 4 Pemain</span>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.97 }}
              disabled={creating}
              onClick={handleCreateRoom}
              className="shimmer-cta w-full min-h-[48px] rounded-xl bg-[#C8432E] text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <PlusCircle size={20} weight="duotone" aria-hidden="true" />
              {creating ? 'Membuat Room di Neon...' : 'Buat Room Mabar Baru (Kode + WA)'}
            </motion.button>

            <form onSubmit={handleJoinByCode} className="flex gap-2">
              <input
                type="text"
                maxLength={8}
                placeholder="Masukkan kode room (mis. NUSA88)"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                aria-label="Kode room mabar"
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--surface-border)] text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={joining}
                className="min-h-[44px] px-4 rounded-xl bg-[#0E3B43] text-white font-extrabold text-xs cursor-pointer disabled:opacity-50"
              >
                {joining ? 'Masuk...' : 'Gabung'}
              </button>
            </form>

            {/* Active Room Card with WhatsApp Invite */}
            {activeRoom && (
              <div className="rounded-xl p-4 bg-[#19A974]/12 border-2 border-[#19A974] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase text-[#0F8A5F] dark:text-[#34D399]">Room Siap Main</div>
                    <div className="font-display text-2xl font-extrabold tracking-widest text-[var(--text-primary)]">
                      {activeRoom.code}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(activeRoom.code)}
                    className="min-h-[40px] px-3 rounded-lg bg-[var(--surface-card)] border border-[var(--surface-border)] text-xs font-extrabold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copied ? <Check size={15} weight="bold" className="text-[#19A974]" aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                    {copied ? 'Tersalin' : 'Salin Kode'}
                  </button>
                </div>

                <div className="text-xs text-[var(--text-secondary)]">
                  Pemain di Room ({activeRoom.players.length}/{activeRoom.max_players}):{' '}
                  <strong className="text-[var(--text-primary)]">
                    {activeRoom.players.map((p) => p.name).join(', ')}
                  </strong>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <a
                    href={whatsappInviteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] px-3 rounded-xl bg-[#19A974] text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
                  >
                    <WhatsappLogo size={18} weight="fill" aria-hidden="true" />
                    Undang via WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => onLaunchRoomMatch(activeRoom)}
                    className="min-h-[44px] px-3 rounded-xl bg-[#0E3B43] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play size={16} weight="fill" aria-hidden="true" />
                    Mulai di Papan 3D
                  </button>
                </div>
              </div>
            )}

            {/* Open Waiting Rooms List */}
            <div className="pt-2 border-t border-[var(--surface-border)] space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
                Room Menunggu di Server ({rooms.length})
              </div>
              {loading ? (
                <div className="space-y-2" aria-busy="true">
                  <div className="h-12 rounded-xl jn-elevated animate-pulse" />
                  <div className="h-12 rounded-xl jn-elevated animate-pulse" />
                </div>
              ) : rooms.length === 0 ? (
                <div className="rounded-xl p-4 jn-elevated text-xs text-[var(--text-secondary)] text-center">
                  Belum ada room terbuka saat ini. Klik &ldquo;Buat Room Mabar Baru&rdquo; untuk memulai!
                </div>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {rooms.map((rm) => (
                    <div
                      key={rm.code}
                      className="rounded-xl p-3 jn-elevated flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-extrabold text-xs text-[var(--text-primary)] flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#0E3B43] text-white tracking-wider">{rm.code}</span>
                          <span className="truncate">{rm.host_name}</span>
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                          Tema: {getThemeById(rm.theme_id).name} · {rm.players.length}/{rm.max_players} pemain
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const joined = await joinRoom(rm.code, {
                              playerId: profile.id,
                              playerName: profile.display_name,
                              characterId: profile.active_character_id,
                            });
                            setActiveRoom(joined);
                            onNotify(`Masuk ke Room ${joined.code}`, 'success');
                            await loadCloudData();
                          } catch (err) {
                            onNotify(err instanceof Error ? err.message : 'Gagal gabung', 'error');
                          }
                        }}
                        className="min-h-[38px] px-3 rounded-lg bg-[#D99B26] text-[#142224] font-extrabold text-xs shrink-0 cursor-pointer"
                      >
                        Masuk
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Live Global Leaderboard + Recent Match History from Neon Postgres */}
        <div className="lg:col-span-7 space-y-5">
          <div className="jn-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-xl text-[var(--text-primary)] flex items-center gap-2">
                <Trophy size={22} weight="duotone" className="text-[#D99B26]" aria-hidden="true" />
                Papan Peringkat Juragan (Live DB)
              </h3>
              <span className="text-xs font-bold text-[#19A974]">Neon Postgres</span>
            </div>

            {loading ? (
              <div className="space-y-2.5" aria-busy="true">
                <div className="h-14 rounded-xl jn-elevated animate-pulse" />
                <div className="h-14 rounded-xl jn-elevated animate-pulse" />
                <div className="h-14 rounded-xl jn-elevated animate-pulse" />
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="rounded-xl p-6 jn-elevated text-center text-sm text-[var(--text-secondary)]">
                Belum ada catatan peringkat di server. Selesaikan 1 match di Arena 3D untuk menjadi Juragan #1!
              </div>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((row, idx) => {
                  const isSelf = row.id === profile.id;
                  const charInfo = getCharacterById(row.active_character_id);
                  return (
                    <div
                      key={row.id}
                      className={`rounded-xl p-3 border flex items-center justify-between gap-3 ${
                        isSelf
                          ? 'border-[#19A974] bg-[#19A974]/10'
                          : 'border-[var(--surface-border)] jn-elevated'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums ${
                            idx === 0
                              ? 'bg-[#D99B26] text-[#142224]'
                              : idx === 1
                                ? 'bg-[#94A3B8] text-[#142224]'
                                : idx === 2
                                  ? 'bg-[#C8432E] text-white'
                                  : 'bg-[#0E3B43] text-white'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm text-[var(--text-primary)] truncate">
                            {row.display_name} {isSelf ? '(Kamu)' : ''}
                          </div>
                          <div className="text-xs text-[var(--text-secondary)]">
                            Lv {row.level} · {charInfo.name} · {row.wins} Menang / {row.matches_played} Match
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0 tabular-nums text-xs space-y-0.5">
                        <div className="font-extrabold text-[#B87D14] dark:text-[#F3C45B] inline-flex items-center gap-1">
                          <Coins size={14} weight="duotone" aria-hidden="true" />
                          {row.coins.toLocaleString('id-ID')}
                        </div>
                        <div className="font-bold text-[#0F8A5F] dark:text-[#34D399] flex items-center justify-end gap-1">
                          <SketchLogo size={13} weight="duotone" aria-hidden="true" />
                          {row.diamonds.toLocaleString('id-ID')}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Match History */}
          <div className="jn-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-extrabold text-lg text-[var(--text-primary)]">
              Riwayat Match Terbaru
            </h3>
            {loading ? (
              <div className="h-20 rounded-xl jn-elevated animate-pulse" aria-busy="true" />
            ) : recentMatches.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-3">
                Belum ada riwayat pertandingan yang terekam. Mainkan match pertamamu di Arena 3D!
              </p>
            ) : (
              <div className="space-y-2">
                {recentMatches.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl px-3.5 py-2.5 jn-elevated flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-extrabold text-[var(--text-primary)]">
                        #{m.placement} {m.display_name}
                      </span>
                      <span className="text-[var(--text-secondary)] ml-2">
                        ({getCharacterById(m.character_id).name} · {getThemeById(m.theme_id).name})
                      </span>
                    </div>
                    <div className="flex items-center gap-3 tabular-nums font-bold">
                      <span className="text-[var(--text-secondary)]">Aset {formatRupiah(m.net_worth)}</span>
                      <span className="text-[#B87D14] dark:text-[#F3C45B]">+{m.coins_earned}K</span>
                      <span className="text-[#0F8A5F] dark:text-[#34D399]">+{m.diamonds_earned}D</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
