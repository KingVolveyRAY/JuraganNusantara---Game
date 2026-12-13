import { Client } from 'pg';
import { getMigrationConnectionString } from './db.js';

const MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  coins INTEGER NOT NULL DEFAULT 600,
  diamonds INTEGER NOT NULL DEFAULT 15,
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  wins INTEGER NOT NULL DEFAULT 0,
  matches_played INTEGER NOT NULL DEFAULT 0,
  active_character_id TEXT NOT NULL DEFAULT 'cili',
  active_theme_id TEXT NOT NULL DEFAULT 'peta-nusantara',
  unlocked_characters JSONB NOT NULL DEFAULT '["cili","aji","laras","poci"]'::jsonb,
  character_levels JSONB NOT NULL DEFAULT '{"cili":1,"aji":1,"laras":1,"poci":1}'::jsonb,
  unlocked_themes JSONB NOT NULL DEFAULT '["peta-nusantara","bali-senja","kemerdekaan-17"]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matches (
  id SERIAL PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  mode TEXT NOT NULL,
  theme_id TEXT NOT NULL,
  character_id TEXT NOT NULL,
  bot_difficulty TEXT NOT NULL DEFAULT 'sedang',
  placement INTEGER NOT NULL CHECK (placement BETWEEN 1 AND 4),
  win_reason TEXT NOT NULL,
  rounds_played INTEGER NOT NULL,
  net_worth INTEGER NOT NULL,
  coins_earned INTEGER NOT NULL,
  diamonds_earned INTEGER NOT NULL,
  xp_earned INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rooms (
  code TEXT PRIMARY KEY,
  host_player_id TEXT NOT NULL,
  host_name TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'cepat',
  theme_id TEXT NOT NULL DEFAULT 'peta-nusantara',
  max_players INTEGER NOT NULL DEFAULT 4 CHECK (max_players BETWEEN 2 AND 4),
  status TEXT NOT NULL DEFAULT 'waiting',
  players JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_players_rank ON players (wins DESC, xp DESC, coins DESC);
CREATE INDEX IF NOT EXISTS idx_matches_player_created ON matches (player_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rooms_status_updated ON rooms (status, updated_at DESC);
`;

export async function runMigrations(): Promise<void> {
  const connStr = getMigrationConnectionString();
  const client = new Client({
    connectionString: connStr,
    ssl: connStr.includes('neon.tech') ? { rejectUnauthorized: false } : undefined,
  });

  await client.connect();
  try {
    await client.query(MIGRATION_SQL);
    console.log('[Neon Migrate] Schema verified and up to date.');
  } finally {
    await client.end();
  }
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('migrate.ts')) {
  runMigrations()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Neon Migrate] Failed:', err);
      process.exit(1);
    });
}
