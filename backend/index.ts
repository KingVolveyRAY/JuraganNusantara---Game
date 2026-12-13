import { Hono } from "hono";
import { cors } from "hono/cors";
import { Pool } from "pg";
import { attachDatabasePool } from "@neon/functions";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 30_000,
});
attachDatabasePool(pool);

const app = new Hono();
app.use("*", cors());

const CLIENT_TOKEN = "juragan-nusantara-android-v1";

const PLAYER_COLUMNS = `
  id, display_name, coins, diamonds, xp, level, wins, matches_played,
  active_character_id, active_theme_id, unlocked_characters, character_levels, unlocked_themes, updated_at
`;

const CHARACTER_PRICES: Record<string, { coins: number; diamonds: number }> = {
  cili: { coins: 0, diamonds: 0 },
  aji: { coins: 0, diamonds: 0 },
  laras: { coins: 0, diamonds: 0 },
  poci: { coins: 0, diamonds: 0 },
  daeng: { coins: 900, diamonds: 0 },
  kirana: { coins: 1200, diamonds: 25 },
  lutung: { coins: 1300, diamonds: 30 },
  timun: { coins: 1600, diamonds: 40 },
  garuda: { coins: 2000, diamonds: 55 },
  melati: { coins: 1500, diamonds: 35 },
  yul: { coins: 2200, diamonds: 60 },
  gendru: { coins: 2500, diamonds: 75 },
};

const THEME_PRICES: Record<string, { coins: number; diamonds: number }> = {
  "peta-nusantara": { coins: 0, diamonds: 0 },
  "bali-senja": { coins: 0, diamonds: 0 },
  "kemerdekaan-17": { coins: 0, diamonds: 0 },
  "jogja-batik": { coins: 800, diamonds: 0 },
  "musim-hujan": { coins: 950, diamonds: 0 },
  "ranah-minang": { coins: 1400, diamonds: 20 },
  "ramadan-lebaran": { coins: 1500, diamonds: 25 },
  "raja-ampat": { coins: 2400, diamonds: 55 },
  "imlek-lampion": { coins: 2600, diamonds: 60 },
  "natal-tahun-baru": { coins: 2600, diamonds: 60 },
  "orbit-nusantara": { coins: 4000, diamonds: 110 },
  "keraton-dongeng": { coins: 6000, diamonds: 180 },
};

const UPGRADE_COSTS: Record<number, { coins: number; diamonds: number }> = {
  2: { coins: 350, diamonds: 5 },
  3: { coins: 700, diamonds: 12 },
  4: { coins: 1200, diamonds: 25 },
  5: { coins: 2000, diamonds: 45 },
};

const RANK_REWARDS: Record<number, { coins: number; diamonds: number; xp: number }> = {
  1: { coins: 500, diamonds: 25, xp: 150 },
  2: { coins: 320, diamonds: 12, xp: 100 },
  3: { coins: 180, diamonds: 6, xp: 70 },
  4: { coins: 90, diamonds: 2, xp: 45 },
};

function sanitizeName(input: unknown, fallback = "Juragan Nusantara"): string {
  if (typeof input !== "string") return fallback;
  const cleaned = input.trim().replace(/\s+/g, " ").slice(0, 24);
  return cleaned.length >= 2 ? cleaned : fallback;
}

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function computeRewards(placement: number, mode: string, botDifficulty: string, islandBonus: boolean) {
  const base = RANK_REWARDS[placement] ?? RANK_REWARDS[4];
  let mult = 1.0;
  if (mode === "room_online") mult = 1.25;
  else if (mode === "vs_bot") {
    if (botDifficulty === "sedang") mult = 1.15;
    if (botDifficulty === "jago") mult = 1.35;
  }
  return {
    coins: Math.round(base.coins * mult) + (islandBonus && placement === 1 ? 100 : 0),
    diamonds: Math.round(base.diamonds * mult) + (islandBonus && placement === 1 ? 5 : 0),
    xp: Math.round(base.xp * mult),
  };
}

// Guard mutation routes with app header check
app.use("*", async (c, next) => {
  if (c.req.path === "/" || c.req.path === "/health") {
    return next();
  }
  const hdr = c.req.header("x-juragan-client");
  if (hdr !== CLIENT_TOKEN) {
    return c.json({ error: "Unauthorized client" }, 401);
  }
  return next();
});

app.get("/", (c) => c.json({ app: "Juragan Nusantara Android API", status: "online" }));

app.get("/health", async (c) => {
  const r = await pool.query("SELECT NOW() AS server_time, current_database() AS db_name");
  return c.json({ ok: true, database: r.rows[0]?.db_name, serverTime: r.rows[0]?.server_time });
});

app.post("/profile/sync", async (c) => {
  const body = await c.req.json();
  const id = typeof body?.id === "string" ? body.id.trim().slice(0, 64) : "";
  if (!id) return c.json({ error: "Player id required" }, 400);
  const displayName = sanitizeName(body?.displayName);
  const res = await pool.query(
    `INSERT INTO players (id, display_name)
     VALUES ($1, $2)
     ON CONFLICT (id) DO UPDATE SET updated_at = NOW()
     RETURNING ${PLAYER_COLUMNS}`,
    [id, displayName],
  );
  return c.json({ player: res.rows[0] });
});

app.patch("/profile/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const curRes = await pool.query(`SELECT ${PLAYER_COLUMNS} FROM players WHERE id = $1`, [id]);
  if (curRes.rowCount === 0) return c.json({ error: "Player not found" }, 404);
  const cur = curRes.rows[0];
  const nextName = body?.displayName ? sanitizeName(body.displayName, cur.display_name) : cur.display_name;
  const uChars: string[] = Array.isArray(cur.unlocked_characters) ? cur.unlocked_characters : [];
  const uThemes: string[] = Array.isArray(cur.unlocked_themes) ? cur.unlocked_themes : [];
  const nextChar =
    typeof body?.activeCharacterId === "string" && uChars.includes(body.activeCharacterId)
      ? body.activeCharacterId
      : cur.active_character_id;
  const nextTheme =
    typeof body?.activeThemeId === "string" && uThemes.includes(body.activeThemeId)
      ? body.activeThemeId
      : cur.active_theme_id;

  const upd = await pool.query(
    `UPDATE players SET display_name = $2, active_character_id = $3, active_theme_id = $4, updated_at = NOW()
     WHERE id = $1 RETURNING ${PLAYER_COLUMNS}`,
    [id, nextName, nextChar, nextTheme],
  );
  return c.json({ player: upd.rows[0] });
});

app.post("/matches/complete", async (c) => {
  const body = await c.req.json();
  const playerId = typeof body?.playerId === "string" ? body.playerId.trim() : "";
  if (!playerId) return c.json({ error: "playerId required" }, 400);
  const placement = Math.min(4, Math.max(1, Number(body?.placement) || 4));
  const mode = String(body?.mode || "vs_bot").slice(0, 32);
  const themeId = String(body?.themeId || "peta-nusantara").slice(0, 48);
  const characterId = String(body?.characterId || "cili").slice(0, 48);
  const botDifficulty = String(body?.botDifficulty || "sedang").slice(0, 24);
  const winReason = String(body?.winReason || "Batas Ronde").slice(0, 64);
  const roundsPlayed = Math.max(1, Math.min(200, Number(body?.roundsPlayed) || 1));
  const netWorth = Math.max(0, Math.round(Number(body?.netWorth) || 0));
  const reward = computeRewards(placement, mode, botDifficulty, Boolean(body?.islandMonopolyBonus));

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const chk = await client.query("SELECT id FROM players WHERE id = $1 FOR UPDATE", [playerId]);
    if (chk.rowCount === 0) {
      await client.query("INSERT INTO players (id, display_name) VALUES ($1, $2)", [playerId, "Juragan Nusantara"]);
    }
    await client.query(
      `INSERT INTO matches
        (player_id, mode, theme_id, character_id, bot_difficulty, placement, win_reason, rounds_played, net_worth, coins_earned, diamonds_earned, xp_earned)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [playerId, mode, themeId, characterId, botDifficulty, placement, winReason, roundsPlayed, netWorth, reward.coins, reward.diamonds, reward.xp],
    );
    const upd = await client.query(
      `UPDATE players
       SET coins = coins + $2,
           diamonds = diamonds + $3,
           xp = xp + $4,
           level = GREATEST(1, FLOOR((xp + $4) / 300) + 1),
           wins = wins + $5,
           matches_played = matches_played + 1,
           updated_at = NOW()
       WHERE id = $1 RETURNING ${PLAYER_COLUMNS}`,
      [playerId, reward.coins, reward.diamonds, reward.xp, placement === 1 ? 1 : 0],
    );
    await client.query("COMMIT");
    return c.json({ rewards: reward, player: upd.rows[0] });
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
});

app.post("/shop/unlock-character", async (c) => {
  const { playerId, characterId } = await c.req.json();
  const price = CHARACTER_PRICES[String(characterId)];
  if (!playerId || !price) return c.json({ error: "Invalid request" }, 400);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const q = await client.query(`SELECT ${PLAYER_COLUMNS} FROM players WHERE id = $1 FOR UPDATE`, [playerId]);
    if (q.rowCount === 0) {
      await client.query("ROLLBACK");
      return c.json({ error: "Player not found" }, 404);
    }
    const p = q.rows[0];
    const unlocked: string[] = Array.isArray(p.unlocked_characters) ? p.unlocked_characters : [];
    if (unlocked.includes(characterId)) {
      await client.query("ROLLBACK");
      return c.json({ player: p });
    }
    if (p.coins < price.coins || p.diamonds < price.diamonds) {
      await client.query("ROLLBACK");
      return c.json({ error: "Koin atau Diamond belum cukup" }, 400);
    }
    const nextUnlocked = [...unlocked, characterId];
    const nextLevels = { ...(p.character_levels ?? {}), [characterId]: 1 };
    const upd = await client.query(
      `UPDATE players
       SET coins = coins - $2, diamonds = diamonds - $3, unlocked_characters = $4::jsonb,
           character_levels = $5::jsonb, active_character_id = $6, updated_at = NOW()
       WHERE id = $1 RETURNING ${PLAYER_COLUMNS}`,
      [playerId, price.coins, price.diamonds, JSON.stringify(nextUnlocked), JSON.stringify(nextLevels), characterId],
    );
    await client.query("COMMIT");
    return c.json({ player: upd.rows[0] });
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
});

app.post("/shop/upgrade-character", async (c) => {
  const { playerId, characterId } = await c.req.json();
  if (!playerId || !CHARACTER_PRICES[String(characterId)]) return c.json({ error: "Invalid request" }, 400);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const q = await client.query(`SELECT ${PLAYER_COLUMNS} FROM players WHERE id = $1 FOR UPDATE`, [playerId]);
    if (q.rowCount === 0) {
      await client.query("ROLLBACK");
      return c.json({ error: "Player not found" }, 404);
    }
    const p = q.rows[0];
    const levels: Record<string, number> = { ...(p.character_levels ?? {}) };
    const nextLv = Number(levels[characterId] ?? 1) + 1;
    const cost = UPGRADE_COSTS[nextLv];
    if (!cost) {
      await client.query("ROLLBACK");
      return c.json({ error: "Sudah Level Maksimal (Lv 5)" }, 400);
    }
    if (p.coins < cost.coins || p.diamonds < cost.diamonds) {
      await client.query("ROLLBACK");
      return c.json({ error: "Koin atau Diamond belum cukup" }, 400);
    }
    levels[characterId] = nextLv;
    const upd = await client.query(
      `UPDATE players SET coins = coins - $2, diamonds = diamonds - $3, character_levels = $4::jsonb, updated_at = NOW()
       WHERE id = $1 RETURNING ${PLAYER_COLUMNS}`,
      [playerId, cost.coins, cost.diamonds, JSON.stringify(levels)],
    );
    await client.query("COMMIT");
    return c.json({ player: upd.rows[0], newLevel: nextLv });
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
});

app.post("/shop/unlock-theme", async (c) => {
  const { playerId, themeId } = await c.req.json();
  const price = THEME_PRICES[String(themeId)];
  if (!playerId || !price) return c.json({ error: "Invalid request" }, 400);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const q = await client.query(`SELECT ${PLAYER_COLUMNS} FROM players WHERE id = $1 FOR UPDATE`, [playerId]);
    if (q.rowCount === 0) {
      await client.query("ROLLBACK");
      return c.json({ error: "Player not found" }, 404);
    }
    const p = q.rows[0];
    const unlocked: string[] = Array.isArray(p.unlocked_themes) ? p.unlocked_themes : [];
    if (unlocked.includes(themeId)) {
      await client.query("ROLLBACK");
      return c.json({ player: p });
    }
    if (p.coins < price.coins || p.diamonds < price.diamonds) {
      await client.query("ROLLBACK");
      return c.json({ error: "Koin atau Diamond belum cukup" }, 400);
    }
    const nextUnlocked = [...unlocked, themeId];
    const upd = await client.query(
      `UPDATE players SET coins = coins - $2, diamonds = diamonds - $3, unlocked_themes = $4::jsonb, active_theme_id = $5, updated_at = NOW()
       WHERE id = $1 RETURNING ${PLAYER_COLUMNS}`,
      [playerId, price.coins, price.diamonds, JSON.stringify(nextUnlocked), themeId],
    );
    await client.query("COMMIT");
    return c.json({ player: upd.rows[0] });
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
});

app.get("/rooms", async (c) => {
  const res = await pool.query(
    `SELECT code, host_name, mode, theme_id, max_players, status, players, created_at
     FROM rooms WHERE status = 'waiting' ORDER BY updated_at DESC LIMIT 12`,
  );
  return c.json({ rooms: res.rows });
});

app.post("/rooms", async (c) => {
  const body = await c.req.json();
  if (!body?.hostPlayerId) return c.json({ error: "hostPlayerId required" }, 400);
  const code = generateRoomCode();
  const hostName = sanitizeName(body?.hostName, "Host Juragan");
  const maxPlayers = Math.min(4, Math.max(2, Number(body?.maxPlayers) || 4));
  const players = [{ id: body.hostPlayerId, name: hostName, characterId: body?.characterId || "cili", isHost: true }];
  const ins = await pool.query(
    `INSERT INTO rooms (code, host_player_id, host_name, mode, theme_id, max_players, players)
     VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)
     RETURNING code, host_name, mode, theme_id, max_players, status, players, created_at`,
    [code, body.hostPlayerId, hostName, body?.mode || "cepat", body?.themeId || "peta-nusantara", maxPlayers, JSON.stringify(players)],
  );
  return c.json({ room: ins.rows[0] }, 201);
});

app.post("/rooms/:code/join", async (c) => {
  const code = c.req.param("code").trim().toUpperCase();
  const body = await c.req.json();
  if (!body?.playerId) return c.json({ error: "playerId required" }, 400);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const q = await client.query(
      "SELECT code, host_name, mode, theme_id, max_players, status, players FROM rooms WHERE code = $1 FOR UPDATE",
      [code],
    );
    if (q.rowCount === 0) {
      await client.query("ROLLBACK");
      return c.json({ error: "Kode room tidak ditemukan" }, 404);
    }
    const rm = q.rows[0];
    const players: Array<{ id: string; name: string; characterId: string; isHost?: boolean }> = Array.isArray(rm.players) ? rm.players : [];
    if (!players.some((p) => p.id === body.playerId)) {
      if (players.length >= rm.max_players) {
        await client.query("ROLLBACK");
        return c.json({ error: "Room sudah penuh (maks 4 pemain)" }, 400);
      }
      players.push({
        id: body.playerId,
        name: sanitizeName(body?.playerName, `Pemain ${players.length + 1}`),
        characterId: body?.characterId || "aji",
      });
    }
    const upd = await client.query(
      `UPDATE rooms SET players = $2::jsonb, updated_at = NOW() WHERE code = $1
       RETURNING code, host_name, mode, theme_id, max_players, status, players, created_at`,
      [code, JSON.stringify(players)],
    );
    await client.query("COMMIT");
    return c.json({ room: upd.rows[0] });
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
});

app.get("/leaderboard", async (c) => {
  const [leaders, recent] = await Promise.all([
    pool.query(
      `SELECT id, display_name, level, wins, matches_played, coins, diamonds, active_character_id
       FROM players ORDER BY wins DESC, xp DESC, coins DESC LIMIT 15`,
    ),
    pool.query(
      `SELECT m.id, p.display_name, m.mode, m.theme_id, m.character_id, m.placement, m.win_reason,
              m.net_worth, m.coins_earned, m.diamonds_earned, m.created_at
       FROM matches m JOIN players p ON p.id = m.player_id
       ORDER BY m.created_at DESC LIMIT 10`,
    ),
  ]);
  return c.json({ leaderboard: leaders.rows, recentMatches: recent.rows });
});

export default app;
