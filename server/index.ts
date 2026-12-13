import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { apiRouter } from './routes.js';
import { runMigrations } from './migrate.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api', apiRouter);

// Serve built frontend bundle when running production server
const distDir = path.join(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function start(): Promise<void> {
  if (process.env.DATABASE_URL) {
    try {
      await runMigrations();
    } catch (err) {
      console.error('[Server] Startup migration warning:', err);
    }
  }
  app.listen(PORT, () => {
    console.log(`[Juragan Nusantara Server] Running on http://localhost:${PORT}`);
  });
}

start();
