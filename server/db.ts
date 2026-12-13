import { Pool } from 'pg';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';

// Load .env.local first (written by `neon deploy`), falling back to .env
const rootDir = process.cwd();
const envLocalPath = path.join(rootDir, '.env.local');
const envPath = path.join(rootDir, '.env');
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
}
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn('[Neon DB] DATABASE_URL not set. API routes requiring Postgres will return 503.');
}

export const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
  ssl: connectionString?.includes('neon.tech') ? { rejectUnauthorized: false } : undefined,
});

export function getMigrationConnectionString(): string {
  const direct = process.env.DATABASE_URL_UNPOOLED;
  if (direct) return direct;
  if (!connectionString) {
    throw new Error('DATABASE_URL or DATABASE_URL_UNPOOLED is required to run migrations.');
  }
  // Neon best practice: strip -pooler for DDL migrations if only pooled URL was set
  return connectionString.replace('-pooler.', '.');
}
