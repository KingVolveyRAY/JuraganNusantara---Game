// Authoritative server-side economy catalog so costs and rewards cannot be tampered with by clients.

export const CHARACTER_PRICES: Record<string, { coins: number; diamonds: number }> = {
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

export const THEME_PRICES: Record<string, { coins: number; diamonds: number; rarity: string }> = {
  'peta-nusantara': { coins: 0, diamonds: 0, rarity: 'free' },
  'bali-senja': { coins: 0, diamonds: 0, rarity: 'free' },
  'kemerdekaan-17': { coins: 0, diamonds: 0, rarity: 'free' },
  'jogja-batik': { coins: 800, diamonds: 0, rarity: 'common' },
  'musim-hujan': { coins: 950, diamonds: 0, rarity: 'common' },
  'ranah-minang': { coins: 1400, diamonds: 20, rarity: 'rare' },
  'ramadan-lebaran': { coins: 1500, diamonds: 25, rarity: 'rare' },
  'raja-ampat': { coins: 2400, diamonds: 55, rarity: 'epic' },
  'imlek-lampion': { coins: 2600, diamonds: 60, rarity: 'epic' },
  'natal-tahun-baru': { coins: 2600, diamonds: 60, rarity: 'epic' },
  'orbit-nusantara': { coins: 4000, diamonds: 110, rarity: 'legendary' },
  'keraton-dongeng': { coins: 6000, diamonds: 180, rarity: 'mythic' },
};

export const UPGRADE_COSTS: Record<number, { coins: number; diamonds: number }> = {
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

export function computeMatchRewards(
  placement: number,
  mode: string,
  botDifficulty: string,
  islandMonopolyBonus: boolean,
): { coins: number; diamonds: number; xp: number } {
  const base = RANK_REWARDS[placement] ?? RANK_REWARDS[4];
  let mult = 1.0;
  if (mode === 'room_online') {
    mult = 1.25;
  } else if (mode === 'vs_bot') {
    if (botDifficulty === 'sedang') mult = 1.15;
    if (botDifficulty === 'jago') mult = 1.35;
  }
  const extraCoins = islandMonopolyBonus && placement === 1 ? 100 : 0;
  const extraDiamonds = islandMonopolyBonus && placement === 1 ? 5 : 0;
  return {
    coins: Math.round(base.coins * mult) + extraCoins,
    diamonds: Math.round(base.diamonds * mult) + extraDiamonds,
    xp: Math.round(base.xp * mult),
  };
}
