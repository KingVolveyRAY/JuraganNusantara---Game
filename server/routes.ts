import { Router, type Request, type Response } from 'express';
import { pool } from './db.js';
import { CHARACTER_PRICES, THEME_PRICES, UPGRADE_COSTS, computeMatchRewards } from './catalog.js';

export const apiRouter = Router();

const PLAYER_COLUMNS = `
  id, display_name, coins, diamonds, xp, level, wins, matches_played,
  active_character_id, active_theme_id, unlocked_characters, character_levels, unlocked_themes, updated_at
`;

function sanitizeName(input: unknown, fallback = 'Juragan Baru'): string {
  if (typeof input !== 'string') return fallback;
  const cleaned = input.trim().replace(/\s+/g, ' ').slice(0, 24);
  return cleaned.length >= 2 ? cleaned : fallback;
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

apiRouter.get('/health', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT NOW() AS server_time, current_database() AS db_name');
    res.json({
      ok: true,
      database: result.rows[0]?.db_name ?? 'neondb',
      serverTime: result.rows[0]?.server_time,
    });
  } catch (err) {
    console.error('[API /health]', err);
    res.status(503).json({ ok: false, error: 'Database unavailable' });
  }
});

apiRouter.post('/profile/sync', async (req: Request, res: Response) => {
  try {
    const rawId = typeof req.body?.id === 'string' ? req.body.id.trim().slice(0, 64) : '';
    if (!rawId) {
      res.status(400).json({ error: 'Player id is required' });
      return;
    }
    const displayName = sanitizeName(req.body?.displayName, 'Juragan Nusantara');

    const upsert = await pool.query(
      `INSERT INTO players (id, display_name)
       VALUES ($1, $2)
       ON CONFLICT (id) DO UPDATE SET updated_at = NOW()
       RETURNING ${PLAYER_COLUMNS}`,
      [rawId, displayName],
    );
    res.json({ player: upsert.rows[0] });
  } catch (err) {
    console.error('[API /profile/sync]', err);
    res.status(500).json({ error: 'Failed to sync player profile' });
  }
});

apiRouter.patch('/profile/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await pool.query(`SELECT ${PLAYER_COLUMNS} FROM players WHERE id = $1`, [id]);
    if (existing.rowCount === 0) {
      res.status(404).json({ error: 'Player not found' });
      return;
    }
    const current = existing.rows[0];
    const nextName = req.body?.displayName ? sanitizeName(req.body.displayName, current.display_name) : current.display_name;
    const unlockedChars: string[] = current.unlocked_characters ?? [];
    const unlockedThemes: string[] = current.unlocked_themes ?? [];

    const nextChar =
      typeof req.body?.activeCharacterId === 'string' && unlockedChars.includes(req.body.activeCharacterId)
        ? req.body.activeCharacterId
        : current.active_character_id;

    const nextTheme =
      typeof req.body?.activeThemeId === 'string' && unlockedThemes.includes(req.body.activeThemeId)
        ? req.body.activeThemeId
        : current.active_theme_id;

    const updated = await pool.query(
      `UPDATE players
       SET display_name = $2, active_character_id = $3, active_theme_id = $4, updated_at = NOW()
       WHERE id = $1
       RETURNING ${PLAYER_COLUMNS}`,
      [id, nextName, nextChar, nextTheme],
    );
    res.json({ player: updated.rows[0] });
  } catch (err) {
    console.error('[API PATCH /profile]', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

apiRouter.post('/matches/complete', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const {
      playerId,
      mode = 'vs_bot',
      themeId = 'peta-nusantara',
      characterId = 'cili',
      botDifficulty = 'sedang',
      placement = 1,
      winReason = 'Batas Ronde',
      roundsPlayed = 1,
      netWorth = 1500000,
      islandMonopolyBonus = false,
    } = req.body ?? {};

    if (typeof playerId !== 'string' || !playerId.trim()) {
      res.status(400).json({ error: 'playerId is required' });
      return;
    }
    const safePlacement = Math.min(4, Math.max(1, Number(placement) || 4));
    const reward = computeMatchRewards(safePlacement, String(mode), String(botDifficulty), Boolean(islandMonopolyBonus));

    await client.query('BEGIN');
    const playerCheck = await client.query(`SELECT id, xp FROM players WHERE id = $1 FOR UPDATE`, [playerId]);
    if (playerCheck.rowCount === 0) {
      await client.query(`INSERT INTO players (id, display_name) VALUES ($1, $2)`, [playerId, 'Juragan Nusantara']);
    }

    const matchInsert = await client.query(
      `INSERT INTO matches
        (player_id, mode, theme_id, character_id, bot_difficulty, placement, win_reason, rounds_played, net_worth, coins_earned, diamonds_earned, xp_earned)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       RETURNING id, placement, coins_earned, diamonds_earned, xp_earned, created_at`,
      [
        playerId,
        String(mode).slice(0, 32),
        String(themeId).slice(0, 48),
        String(characterId).slice(0, 48),
        String(botDifficulty).slice(0, 24),
        safePlacement,
        String(winReason).slice(0, 64),
        Math.max(1, Math.min(200, Number(roundsPlayed) || 1)),
        Math.max(0, Math.round(Number(netWorth) || 0)),
        reward.coins,
        reward.diamonds,
        reward.xp,
      ],
    );

    const playerUpdate = await client.query(
      `UPDATE players
       SET coins = coins + $2,
           diamonds = diamonds + $3,
           xp = xp + $4,
           level = GREATEST(1, FLOOR((xp + $4) / 300) + 1),
           wins = wins + $5,
           matches_played = matches_played + 1,
           updated_at = NOW()
       WHERE id = $1
       RETURNING ${PLAYER_COLUMNS}`,
      [playerId, reward.coins, reward.diamonds, reward.xp, safePlacement === 1 ? 1 : 0],
    );
    await client.query('COMMIT');

    res.json({
      match: matchInsert.rows[0],
      rewards: reward,
      player: playerUpdate.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[API /matches/complete]', err);
    res.status(500).json({ error: 'Failed to record match result' });
  } finally {
    client.release();
  }
});

apiRouter.post('/shop/unlock-character', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { playerId, characterId } = req.body ?? {};
    const price = CHARACTER_PRICES[String(characterId)];
    if (!playerId || !price) {
      res.status(400).json({ error: 'Invalid playerId or characterId' });
      return;
    }

    await client.query('BEGIN');
    const q = await client.query(`SELECT ${PLAYER_COLUMNS} FROM players WHERE id = $1 FOR UPDATE`, [playerId]);
    if (q.rowCount === 0) {
      await client.query('ROLLBACK');
      res.status(404).json({ error: 'Player not found' });
      return;
    }
    const player = q.rows[0];
    const unlocked: string[] = Array.isArray(player.unlocked_characters) ? player.unlocked_characters : [];
    if (unlocked.includes(characterId)) {
      await client.query('ROLLBACK');
      res.json({ player, alreadyOwned: true });
      return;
    }
    if (player.coins < price.coins || player.diamonds < price.diamonds) {
      await client.query('ROLLBACK');
      res.status(400).json({ error: 'Koin atau Diamond belum cukup. Mainkan match untuk grinding hadiah!' });
      return;
    }

    const nextUnlocked = [...unlocked, characterId];
    const nextLevels = { ...(player.character_levels ?? {}), [characterId]: 1 };

    const updated = await client.query(
      `UPDATE players
       SET coins = coins - $2,
           diamonds = diamonds - $3,
           unlocked_characters = $4::jsonb,
           character_levels = $5::jsonb,
           active_character_id = $6,
           updated_at = NOW()
       WHERE id = $1
       RETURNING ${PLAYER_COLUMNS}`,
      [playerId, price.coins, price.diamonds, JSON.stringify(nextUnlocked), JSON.stringify(nextLevels), characterId],
    );
    await client.query('COMMIT');
    res.json({ player: updated.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[API /shop/unlock-character]', err);
    res.status(500).json({ error: 'Failed to unlock character' });
  } finally {
    client.release();
  }
});

apiRouter.post('/shop/upgrade-character', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { playerId, characterId } = req.body ?? {};
    if (!playerId || !CHARACTER_PRICES[String(characterId)]) {
      res.status(400).json({ error: 'Invalid request' });
      return;
    }

    await client.query('BEGIN');
    const q = await client.query(`SELECT ${PLAYER_COLUMNS} FROM players WHERE id = $1 FOR UPDATE`, [playerId]);
    if (q.rowCount === 0) {
      await client.query('ROLLBACK');
      res.status(404).json({ error: 'Player not found' });
      return;
    }
    const player = q.rows[0];
    const unlocked: string[] = Array.isArray(player.unlocked_characters) ? player.unlocked_characters : [];
    if (!unlocked.includes(characterId)) {
      await client.query('ROLLBACK');
      res.status(400).json({ error: 'Karakter belum dibuka' });
      return;
    }

    const levels: Record<string, number> = { ...(player.character_levels ?? {}) };
    const currentLv = Number(levels[characterId] ?? 1);
    const nextLv = currentLv + 1;
    const cost = UPGRADE_COSTS[nextLv];
    if (!cost) {
      await client.query('ROLLBACK');
      res.status(400).json({ error: 'Karakter sudah mencapai Level Maksimal (Lv 5)' });
      return;
    }
    if (player.coins < cost.coins || player.diamonds < cost.diamonds) {
      await client.query('ROLLBACK');
      res.status(400).json({ error: 'Koin atau Diamond belum cukup untuk upgrade power-up' });
      return;
    }

    levels[characterId] = nextLv;
    const updated = await client.query(
      `UPDATE players
       SET coins = coins - $2,
           diamonds = diamonds - $3,
           character_levels = $4::jsonb,
           updated_at = NOW()
       WHERE id = $1
       RETURNING ${PLAYER_COLUMNS}`,
      [playerId, cost.coins, cost.diamonds, JSON.stringify(levels)],
    );
    await client.query('COMMIT');
    res.json({ player: updated.rows[0], newLevel: nextLv });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[API /shop/upgrade-character]', err);
    res.status(500).json({ error: 'Failed to upgrade character' });
  } finally {
    client.release();
  }
});

apiRouter.post('/shop/unlock-theme', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { playerId, themeId } = req.body ?? {};
    const price = THEME_PRICES[String(themeId)];
    if (!playerId || !price) {
      res.status(400).json({ error: 'Invalid playerId or themeId' });
      return;
    }

    await client.query('BEGIN');
    const q = await client.query(`SELECT ${PLAYER_COLUMNS} FROM players WHERE id = $1 FOR UPDATE`, [playerId]);
    if (q.rowCount === 0) {
      await client.query('ROLLBACK');
      res.status(404).json({ error: 'Player not found' });
      return;
    }
    const player = q.rows[0];
    const unlocked: string[] = Array.isArray(player.unlocked_themes) ? player.unlocked_themes : [];
    if (unlocked.includes(themeId)) {
      await client.query('ROLLBACK');
      res.json({ player, alreadyOwned: true });
      return;
    }
    if (player.coins < price.coins || player.diamonds < price.diamonds) {
      await client.query('ROLLBACK');
      res.status(400).json({ error: 'Koin atau Diamond belum cukup untuk membuka tema ini' });
      return;
    }

    const nextUnlocked = [...unlocked, themeId];
    const updated = await client.query(
      `UPDATE players
       SET coins = coins - $2,
           diamonds = diamonds - $3,
           unlocked_themes = $4::jsonb,
           active_theme_id = $5,
           updated_at = NOW()
       WHERE id = $1
       RETURNING ${PLAYER_COLUMNS}`,
      [playerId, price.coins, price.diamonds, JSON.stringify(nextUnlocked), themeId],
    );
    await client.query('COMMIT');
    res.json({ player: updated.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[API /shop/unlock-theme]', err);
    res.status(500).json({ error: 'Failed to unlock theme' });
  } finally {
    client.release();
  }
});

apiRouter.get('/rooms', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT code, host_name, mode, theme_id, max_players, status, players, created_at
       FROM rooms
       WHERE status = 'waiting'
       ORDER BY updated_at DESC
       LIMIT 12`,
    );
    res.json({ rooms: result.rows });
  } catch (err) {
    console.error('[API GET /rooms]', err);
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
});

apiRouter.post('/rooms', async (req: Request, res: Response) => {
  try {
    const { hostPlayerId, hostName, characterId = 'cili', mode = 'cepat', themeId = 'peta-nusantara', maxPlayers = 4 } =
      req.body ?? {};
    if (!hostPlayerId) {
      res.status(400).json({ error: 'hostPlayerId is required' });
      return;
    }
    const code = generateRoomCode();
    const safeName = sanitizeName(hostName, 'Host Juragan');
    const safeMax = Math.min(4, Math.max(2, Number(maxPlayers) || 4));
    const initialPlayers = [{ id: hostPlayerId, name: safeName, characterId, isHost: true }];

    const inserted = await pool.query(
      `INSERT INTO rooms (code, host_player_id, host_name, mode, theme_id, max_players, players)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
       RETURNING code, host_name, mode, theme_id, max_players, status, players, created_at`,
      [code, hostPlayerId, safeName, mode, themeId, safeMax, JSON.stringify(initialPlayers)],
    );
    res.status(201).json({ room: inserted.rows[0] });
  } catch (err) {
    console.error('[API POST /rooms]', err);
    res.status(500).json({ error: 'Failed to create room' });
  }
});

apiRouter.post('/rooms/:code/join', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const code = String(req.params.code ?? '').trim().toUpperCase();
    const { playerId, playerName, characterId = 'aji' } = req.body ?? {};
    if (!code || !playerId) {
      res.status(400).json({ error: 'code and playerId are required' });
      return;
    }

    await client.query('BEGIN');
    const q = await client.query(
      `SELECT code, host_name, mode, theme_id, max_players, status, players FROM rooms WHERE code = $1 FOR UPDATE`,
      [code],
    );
    if (q.rowCount === 0) {
      await client.query('ROLLBACK');
      res.status(404).json({ error: 'Kode room tidak ditemukan' });
      return;
    }
    const room = q.rows[0];
    const players: Array<{ id: string; name: string; characterId: string; isHost?: boolean }> = Array.isArray(room.players)
      ? room.players
      : [];

    if (!players.some((p) => p.id === playerId)) {
      if (players.length >= room.max_players) {
        await client.query('ROLLBACK');
        res.status(400).json({ error: 'Room sudah penuh (maksimal 4 pemain)' });
        return;
      }
      players.push({
        id: playerId,
        name: sanitizeName(playerName, `Pemain ${players.length + 1}`),
        characterId,
      });
    }

    const updated = await client.query(
      `UPDATE rooms SET players = $2::jsonb, updated_at = NOW()
       WHERE code = $1
       RETURNING code, host_name, mode, theme_id, max_players, status, players, created_at`,
      [code, JSON.stringify(players)],
    );
    await client.query('COMMIT');
    res.json({ room: updated.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[API POST /rooms/join]', err);
    res.status(500).json({ error: 'Failed to join room' });
  } finally {
    client.release();
  }
});

apiRouter.get('/leaderboard', async (_req: Request, res: Response) => {
  try {
    const [leaders, recentMatches] = await Promise.all([
      pool.query(
        `SELECT id, display_name, level, wins, matches_played, coins, diamonds, active_character_id
         FROM players
         ORDER BY wins DESC, xp DESC, coins DESC
         LIMIT 15`,
      ),
      pool.query(
        `SELECT m.id, p.display_name, m.mode, m.theme_id, m.character_id, m.placement, m.win_reason,
                m.net_worth, m.coins_earned, m.diamonds_earned, m.created_at
         FROM matches m
         JOIN players p ON p.id = m.player_id
         ORDER BY m.created_at DESC
         LIMIT 10`,
      ),
    ]);
    res.json({
      leaderboard: leaders.rows,
      recentMatches: recentMatches.rows,
    });
  } catch (err) {
    console.error('[API GET /leaderboard]', err);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});
