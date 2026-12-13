import {
  BOARD_TILES,
  HUB_RENTS,
  ISLAND_META,
  JAIL_BAIL,
  LEVEL_LABELS,
  PASS_START_SALARY,
  RENT_MULTIPLIERS,
  STARTING_CASH,
  TAX_FLAT,
  type IslandId,
  formatRupiah,
} from '../data/boardData';
import { CHARACTERS, getCharacterById } from '../data/characters';
import { REZEKI_CARDS, SIMPAN_CARDS, TAKDIR_CARDS, type BonusCard, type SimpanCardDef } from '../data/cards';

export type GameMode = 'vs_bot' | 'mabar_lokal' | 'room_online';
export type RuleVariant = 'cepat' | 'klasik';
export type BotDifficulty = 'mudah' | 'sedang' | 'jago';

export interface PropertyState {
  ownerId: string;
  level: number; // 0 = Tanah, 1 = Warung, 2 = Rumah Adat, 3 = Vila, 4 = Landmark
  festivalRounds: number;
}

export interface PlayerState {
  id: string;
  name: string;
  isBot: boolean;
  characterId: string;
  characterLevel: number;
  color: string;
  position: number;
  cash: number;
  jailTurns: number;
  bankrupt: boolean;
  skillCooldown: number;
  freeRentShield: boolean;
  upgradeDiscountActive: boolean;
  rentBoostRounds: number;
  diceCapNext: number | null;
  consecutiveDoubles: number;
  simpanCards: SimpanCardDef['id'][];
}

export interface PendingDecision {
  type: 'buy_or_skip' | 'upgrade_or_skip' | 'takeover_or_skip' | 'tol_laut_pick' | 'festival_pick';
  tileIndex: number;
  cost: number;
  description: string;
}

export interface MatchEventLog {
  id: number;
  round: number;
  text: string;
  tone: 'info' | 'gold' | 'danger' | 'skill';
}

export interface RankingEntry {
  playerId: string;
  name: string;
  characterId: string;
  isBot: boolean;
  placement: number;
  netWorth: number;
  bankrupt: boolean;
  coinsReward: number;
  diamondsReward: number;
  xpReward: number;
}

export interface GameState {
  mode: GameMode;
  ruleVariant: RuleVariant;
  botDifficulty: BotDifficulty;
  themeId: string;
  maxRounds: number;
  round: number;
  turnIndex: number;
  phase: 'ready_to_roll' | 'awaiting_decision' | 'turn_done' | 'game_over';
  lastDice: [number, number];
  rolledDoubles: boolean;
  potAmount: number;
  players: PlayerState[];
  properties: Record<number, PropertyState>;
  pendingDecision: PendingDecision | null;
  lastCard: BonusCard | null;
  logs: MatchEventLog[];
  nextLogId: number;
  winnerId: string | null;
  winReason: string | null;
  rankings: RankingEntry[];
}

export interface MatchSetupConfig {
  mode: GameMode;
  ruleVariant: RuleVariant;
  botDifficulty: BotDifficulty;
  themeId: string;
  playerCount: number; // 2..4
  humanNames: string[];
  humanCharacters: string[];
  humanCharacterLevels?: number[];
}

const PLAYER_COLORS = ['#C8432E', '#19A974', '#D99B26', '#2B7A9B'];
const BOT_NAMES = ['Bot Nusantara', 'Bot Sabang', 'Bot Merauke', 'Bot Khatulistiwa'];

export function createInitialGameState(config: MatchSetupConfig): GameState {
  const count = Math.min(4, Math.max(2, config.playerCount));
  const usedChars = new Set<string>();
  const players: PlayerState[] = [];

  for (let i = 0; i < count; i += 1) {
    const isBot = config.mode === 'vs_bot' ? i > 0 : false;
    let charId = config.humanCharacters[i];
    if (!charId || usedChars.has(charId)) {
      const available = CHARACTERS.find((c) => !usedChars.has(c.id)) ?? CHARACTERS[i % CHARACTERS.length];
      charId = available.id;
    }
    usedChars.add(charId);

    const name = isBot
      ? `${BOT_NAMES[i - 1] ?? `Bot ${i}`} (${getCharacterById(charId).name})`
      : config.humanNames[i]?.trim() || `Pemain ${i + 1}`;

    players.push({
      id: `p${i + 1}`,
      name,
      isBot,
      characterId: charId,
      characterLevel: config.humanCharacterLevels?.[i] ?? 1,
      color: PLAYER_COLORS[i % PLAYER_COLORS.length],
      position: 0,
      cash: STARTING_CASH,
      jailTurns: 0,
      bankrupt: false,
      skillCooldown: 0,
      freeRentShield: false,
      upgradeDiscountActive: false,
      rentBoostRounds: 0,
      diceCapNext: null,
      consecutiveDoubles: 0,
      simpanCards: i === 0 ? ['tameng'] : [],
    });
  }

  return {
    mode: config.mode,
    ruleVariant: config.ruleVariant,
    botDifficulty: config.botDifficulty,
    themeId: config.themeId,
    maxRounds: config.ruleVariant === 'cepat' ? 12 : 40,
    round: 1,
    turnIndex: 0,
    phase: 'ready_to_roll',
    lastDice: [3, 4],
    rolledDoubles: false,
    potAmount: 100_000,
    players,
    properties: {},
    pendingDecision: null,
    lastCard: null,
    logs: [
      {
        id: 1,
        round: 1,
        text: `Match dimulai! Setiap pemain dibekali saldo awal ${formatRupiah(STARTING_CASH)}.`,
        tone: 'gold',
      },
    ],
    nextLogId: 2,
    winnerId: null,
    winReason: null,
    rankings: [],
  };
}

function addLog(state: GameState, text: string, tone: MatchEventLog['tone'] = 'info'): GameState {
  const entry: MatchEventLog = { id: state.nextLogId, round: state.round, text, tone };
  return {
    ...state,
    logs: [entry, ...state.logs].slice(0, 30),
    nextLogId: state.nextLogId + 1,
  };
}

export function getUpgradeCost(tileIndex: number, player: PlayerState): number {
  const tile = BOARD_TILES[tileIndex];
  let cost = Math.round(tile.basePrice * 0.5);
  const prop = undefined;
  void prop;
  if (player.characterId === 'lutung') {
    const discount = 0.12 + (player.characterLevel - 1) * 0.03;
    cost = Math.round(cost * (1 - discount));
  }
  if (player.upgradeDiscountActive) {
    cost = Math.round(cost * 0.5);
  }
  return cost;
}

export function getLandBuyCost(tileIndex: number, player: PlayerState): number {
  const tile = BOARD_TILES[tileIndex];
  let cost = tile.basePrice;
  if (player.characterId === 'aji' && tile.kind === 'property') {
    const discount = 0.08 + (player.characterLevel - 1) * 0.03;
    cost = Math.round(cost * (1 - discount));
  }
  if (player.upgradeDiscountActive) {
    cost = Math.round(cost * 0.5);
  }
  return cost;
}

export function getPropertyTotalValue(tileIndex: number, level: number): number {
  const base = BOARD_TILES[tileIndex].basePrice;
  return base + Math.round(base * 0.5 * level);
}

export function getOwnedIslands(state: GameState, playerId: string): IslandId[] {
  const islandIds = Object.keys(ISLAND_META) as IslandId[];
  return islandIds.filter((isl) => {
    const tiles = BOARD_TILES.filter((t) => t.island === isl);
    return tiles.length > 0 && tiles.every((t) => state.properties[t.index]?.ownerId === playerId);
  });
}

export function getOwnedHubCount(state: GameState, playerId: string): number {
  return BOARD_TILES.filter((t) => t.kind === 'hub' && state.properties[t.index]?.ownerId === playerId).length;
}

export function calculateRent(state: GameState, tileIndex: number, payer: PlayerState): number {
  const tile = BOARD_TILES[tileIndex];
  const prop = state.properties[tileIndex];
  if (!prop || prop.ownerId === payer.id) return 0;
  const owner = state.players.find((p) => p.id === prop.ownerId);
  if (!owner || owner.bankrupt) return 0;

  if (tile.kind === 'hub') {
    const hubCount = getOwnedHubCount(state, owner.id);
    let rent: number = HUB_RENTS[Math.min(3, Math.max(0, hubCount - 1))];
    if (payer.characterId === 'daeng') {
      const disc = 0.3 + (payer.characterLevel - 1) * 0.05;
      rent = Math.round(rent * (1 - disc));
    }
    return rent;
  }

  let rent = Math.round(tile.basePrice * RENT_MULTIPLIERS[Math.min(4, prop.level)]);
  if (tile.island && getOwnedIslands(state, owner.id).includes(tile.island)) {
    rent = Math.round(rent * 1.5);
  }
  if (prop.festivalRounds > 0) {
    let festMult = 2.0;
    if (owner.characterId === 'melati') {
      festMult += 0.3 + (owner.characterLevel - 1) * 0.06;
    }
    rent = Math.round(rent * festMult);
  }
  if (owner.rentBoostRounds > 0) {
    rent = Math.round(rent * 1.5);
  }
  return rent;
}

export function calculateNetWorth(state: GameState, playerId: string): number {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return 0;
  let propSum = 0;
  for (const [idxStr, prop] of Object.entries(state.properties)) {
    if (prop.ownerId === playerId) {
      propSum += getPropertyTotalValue(Number(idxStr), prop.level);
    }
  }
  return Math.max(0, player.cash + propSum);
}

function computeRankRewards(
  placement: number,
  mode: GameMode,
  botDifficulty: BotDifficulty,
  islandMonopolyWin: boolean,
): { coins: number; diamonds: number; xp: number } {
  const baseTable: Record<number, { coins: number; diamonds: number; xp: number }> = {
    1: { coins: 500, diamonds: 25, xp: 150 },
    2: { coins: 320, diamonds: 12, xp: 100 },
    3: { coins: 180, diamonds: 6, xp: 70 },
    4: { coins: 90, diamonds: 2, xp: 45 },
  };
  const base = baseTable[placement] ?? baseTable[4];
  let mult = 1.0;
  if (mode === 'room_online') mult = 1.25;
  else if (mode === 'vs_bot') {
    if (botDifficulty === 'sedang') mult = 1.15;
    if (botDifficulty === 'jago') mult = 1.35;
  }
  const bonusCoins = islandMonopolyWin && placement === 1 ? 100 : 0;
  const bonusDiamonds = islandMonopolyWin && placement === 1 ? 5 : 0;
  return {
    coins: Math.round(base.coins * mult) + bonusCoins,
    diamonds: Math.round(base.diamonds * mult) + bonusDiamonds,
    xp: Math.round(base.xp * mult),
  };
}

function finalizeMatch(state: GameState, winnerId: string, winReason: string): GameState {
  const sorted = [...state.players].sort((a, b) => {
    if (a.id === winnerId) return -1;
    if (b.id === winnerId) return 1;
    if (a.bankrupt !== b.bankrupt) return a.bankrupt ? 1 : -1;
    return calculateNetWorth(state, b.id) - calculateNetWorth(state, a.id);
  });

  const islandBonus = winReason.includes('Kuasai Pulau') || winReason.includes('4 Hub');
  const rankings: RankingEntry[] = sorted.map((p, idx) => {
    const placement = idx + 1;
    const reward = computeRankRewards(placement, state.mode, state.botDifficulty, islandBonus);
    return {
      playerId: p.id,
      name: p.name,
      characterId: p.characterId,
      isBot: p.isBot,
      placement,
      netWorth: calculateNetWorth(state, p.id),
      bankrupt: p.bankrupt,
      coinsReward: reward.coins,
      diamondsReward: reward.diamonds,
      xpReward: reward.xp,
    };
  });

  return addLog(
    {
      ...state,
      phase: 'game_over',
      pendingDecision: null,
      winnerId,
      winReason,
      rankings,
    },
    `Match selesai! ${sorted[0].name} menang lewat ${winReason}!`,
    'gold',
  );
}

function checkWinConditions(state: GameState): GameState {
  if (state.phase === 'game_over') return state;

  // 1. Island Monopoly (3 full islands) or All 4 Hubs
  for (const p of state.players) {
    if (p.bankrupt) continue;
    const islands = getOwnedIslands(state, p.id);
    if (islands.length >= 3) {
      return finalizeMatch(state, p.id, 'Kuasai 3 Pulau Nusantara');
    }
    if (getOwnedHubCount(state, p.id) >= 4) {
      return finalizeMatch(state, p.id, 'Kuasai 4 Hub Transportasi');
    }
  }

  // 2. Last Player Standing
  const alive = state.players.filter((p) => !p.bankrupt);
  if (alive.length === 1) {
    return finalizeMatch(state, alive[0].id, 'Lawan Bangkrut');
  }
  return state;
}

function chargePlayer(
  state: GameState,
  payerId: string,
  amount: number,
  recipientId: string | 'pot' | 'bank',
  reason: string,
): GameState {
  let next = state;
  const payerIdx = next.players.findIndex((p) => p.id === payerId);
  if (payerIdx === -1) return next;
  let payer = { ...next.players[payerIdx] };
  let properties = { ...next.properties };

  // Auto-sell properties if cash insufficient
  while (payer.cash < amount) {
    const ownedIndices = Object.keys(properties)
      .map(Number)
      .filter((idx) => properties[idx].ownerId === payer.id)
      .sort((a, b) => getPropertyTotalValue(a, properties[a].level) - getPropertyTotalValue(b, properties[b].level));

    if (ownedIndices.length === 0) break;
    const sellIdx = ownedIndices[0];
    const prop = properties[sellIdx];
    const refund = Math.round(BOARD_TILES[sellIdx].basePrice * 0.7 + BOARD_TILES[sellIdx].basePrice * 0.25 * prop.level);
    delete properties[sellIdx];
    payer.cash += refund;
    next = addLog(
      { ...next, properties },
      `${payer.name} menjual ${BOARD_TILES[sellIdx].name} (+${formatRupiah(refund)}) untuk menutup tagihan.`,
      'danger',
    );
  }

  const paid = Math.min(payer.cash, amount);
  payer.cash -= amount;
  let potAmount = next.potAmount;
  const players = next.players.map((p, i) => (i === payerIdx ? payer : { ...p }));

  if (recipientId === 'pot') {
    potAmount += paid;
  } else if (recipientId !== 'bank') {
    const recIdx = players.findIndex((p) => p.id === recipientId);
    if (recIdx !== -1 && !players[recIdx].bankrupt) {
      players[recIdx] = { ...players[recIdx], cash: players[recIdx].cash + paid };
    }
  }

  if (payer.cash < 0) {
    payer.cash = 0;
    payer.bankrupt = true;
    players[payerIdx] = payer;
    // Release any remaining properties
    for (const key of Object.keys(properties)) {
      if (properties[Number(key)].ownerId === payer.id) {
        delete properties[Number(key)];
      }
    }
    next = addLog(
      { ...next, players, properties, potAmount },
      `${payer.name} tidak sanggup membayar ${reason} dan dinyatakan BANGKRUT!`,
      'danger',
    );
    return checkWinConditions(next);
  }

  return addLog(
    { ...next, players, properties, potAmount },
    `${payer.name} membayar ${formatRupiah(amount)} untuk ${reason}.`,
    'info',
  );
}

function applyCardEffect(state: GameState, playerIndex: number, card: BonusCard): GameState {
  let next: GameState = { ...state, lastCard: card };
  const player = next.players[playerIndex];

  switch (card.effectType) {
    case 'gain_cash': {
      const bonus = card.value ?? 100_000;
      const players = next.players.map((p, idx) => (idx === playerIndex ? { ...p, cash: p.cash + bonus } : p));
      next = addLog({ ...next, players }, `${player.name} dapat ${card.title}: +${formatRupiah(bonus)}!`, 'gold');
      return { ...next, phase: 'turn_done' };
    }
    case 'collect_all': {
      const perOpp = card.value ?? 50_000;
      const opponents = next.players.filter((p, idx) => idx !== playerIndex && !p.bankrupt);
      for (const opp of opponents) {
        next = chargePlayer(next, opp.id, perOpp, player.id, card.title);
      }
      return { ...next, phase: next.phase === 'game_over' ? 'game_over' : 'turn_done' };
    }
    case 'free_upgrade': {
      const ownProps = Object.keys(next.properties)
        .map(Number)
        .filter((i) => next.properties[i].ownerId === player.id && BOARD_TILES[i].kind === 'property' && next.properties[i].level < 4);
      if (ownProps.length > 0) {
        const target = ownProps[0];
        const properties = {
          ...next.properties,
          [target]: { ...next.properties[target], level: next.properties[target].level + 1 },
        };
        next = addLog(
          { ...next, properties },
          `${player.name} mendapat upgrade gratis pada ${BOARD_TILES[target].name} ke ${LEVEL_LABELS[properties[target].level]}!`,
          'gold',
        );
      } else {
        const players = next.players.map((p, idx) => (idx === playerIndex ? { ...p, cash: p.cash + 100_000 } : p));
        next = addLog({ ...next, players }, `${player.name} belum punya properti; dapat kompensasi +Rp 100 rb!`, 'gold');
      }
      return { ...next, phase: 'turn_done' };
    }
    case 'advance': {
      const steps = card.value ?? 3;
      const players = next.players.map((p, idx) =>
        idx === playerIndex ? { ...p, cash: p.cash + 100_000, position: (p.position + steps) % BOARD_TILES.length } : p,
      );
      next = addLog({ ...next, players }, `${player.name} dapat Rp 100 rb dan maju ${steps} petak!`, 'gold');
      return resolveLanding(next, playerIndex);
    }
    case 'retreat': {
      if (player.characterId === 'timun') {
        const players = next.players.map((p, idx) => (idx === playerIndex ? { ...p, cash: p.cash + 30_000 } : p));
        next = addLog({ ...next, players }, `${player.name} (Timun Mas) kebal efek mundur dan dapat bonus +Rp 30 rb!`, 'skill');
        return { ...next, phase: 'turn_done' };
      }
      const steps = card.value ?? 3;
      const newPos = (player.position - steps + BOARD_TILES.length) % BOARD_TILES.length;
      const players = next.players.map((p, idx) => (idx === playerIndex ? { ...p, position: newPos } : p));
      next = addLog({ ...next, players }, `${player.name} kena ${card.title}, mundur ${steps} petak.`, 'danger');
      return { ...next, phase: 'turn_done' };
    }
    case 'pay_pot': {
      const fee = card.value ?? 55_000;
      next = chargePlayer(next, player.id, fee, 'pot', card.title);
      return { ...next, phase: next.phase === 'game_over' ? 'game_over' : 'turn_done' };
    }
    case 'take_pot': {
      const amt = Math.max(100_000, next.potAmount);
      const players = next.players.map((p, idx) => (idx === playerIndex ? { ...p, cash: p.cash + amt } : p));
      next = addLog({ ...next, players, potAmount: 60_000 }, `${player.name} memborong Pot Gotong Royong (+${formatRupiah(amt)})!`, 'gold');
      return { ...next, phase: 'turn_done' };
    }
    case 'grant_festival': {
      const ownProps = Object.keys(next.properties)
        .map(Number)
        .filter((i) => next.properties[i].ownerId === player.id && BOARD_TILES[i].kind === 'property');
      if (ownProps.length > 0) {
        const best = ownProps.sort((a, b) => BOARD_TILES[b].basePrice - BOARD_TILES[a].basePrice)[0];
        const properties = { ...next.properties, [best]: { ...next.properties[best], festivalRounds: 3 } };
        next = addLog({ ...next, properties }, `Festival x2 aktif di ${BOARD_TILES[best].name} selama 3 ronde!`, 'gold');
      } else {
        const players = next.players.map((p, idx) => (idx === playerIndex ? { ...p, cash: p.cash + 80_000 } : p));
        next = addLog({ ...next, players }, `${player.name} dapat bonus wisata +Rp 80 rb!`, 'gold');
      }
      return { ...next, phase: 'turn_done' };
    }
    case 'grant_simpan': {
      const simpanId = card.simpanId ?? 'tameng';
      const players = next.players.map((p, idx) =>
        idx === playerIndex && p.simpanCards.length < 3 ? { ...p, simpanCards: [...p.simpanCards, simpanId] } : p,
      );
      next = addLog({ ...next, players }, `${player.name} menyimpan kartu ${SIMPAN_CARDS[simpanId].title}.`, 'gold');
      return { ...next, phase: 'turn_done' };
    }
    case 'pay_right': {
      const rightIdx = (playerIndex + 1) % next.players.length;
      const target = next.players[rightIdx];
      next = chargePlayer(next, player.id, card.value ?? 45_000, target.id, card.title);
      return { ...next, phase: next.phase === 'game_over' ? 'game_over' : 'turn_done' };
    }
    case 'go_hub': {
      const hubs = BOARD_TILES.filter((t) => t.kind === 'hub').map((t) => t.index);
      const nextHub = hubs.find((h) => h > player.position) ?? hubs[0];
      const passedStart = nextHub < player.position;
      const salary = passedStart ? PASS_START_SALARY : 0;
      const players = next.players.map((p, idx) =>
        idx === playerIndex ? { ...p, position: nextHub, cash: p.cash + salary } : p,
      );
      next = addLog({ ...next, players }, `${player.name} mudik cepat ke ${BOARD_TILES[nextHub].name}!`, 'info');
      return resolveLanding(next, playerIndex);
    }
    case 'dice_cap': {
      const players = next.players.map((p, idx) => (idx === playerIndex ? { ...p, diceCapNext: card.value ?? 6 } : p));
      next = addLog({ ...next, players }, `${player.name}: dadu giliran berikutnya maksimal 6 langkah.`, 'danger');
      return { ...next, phase: 'turn_done' };
    }
  }
}

export function resolveLanding(state: GameState, playerIndex: number): GameState {
  if (state.phase === 'game_over') return state;
  let next = state;
  const player = next.players[playerIndex];
  const tile = BOARD_TILES[player.position];

  if (tile.kind === 'start') {
    const players = next.players.map((p, i) => (i === playerIndex ? { ...p, cash: p.cash + 50_000 } : p));
    return {
      ...addLog({ ...next, players }, `${player.name} tepat mendarat di Gerbang Nusantara (+Rp 50 rb bonus!).`, 'gold'),
      phase: 'turn_done',
    };
  }

  if (tile.kind === 'jail') {
    const players = next.players.map((p, i) => (i === playerIndex ? { ...p, jailTurns: 2, consecutiveDoubles: 0 } : p));
    return {
      ...addLog({ ...next, players }, `${player.name} mampir di Pos Ronda (istirahat maks 2 giliran).`, 'danger'),
      phase: 'turn_done',
    };
  }

  if (tile.kind === 'pot') {
    const mult = player.characterId === 'garuda' ? 1.25 : 1.0;
    const payout = Math.round(next.potAmount * mult);
    const players = next.players.map((p, i) => (i === playerIndex ? { ...p, cash: p.cash + payout } : p));
    return {
      ...addLog({ ...next, players, potAmount: 60_000 }, `${player.name} mengambil seluruh Pot Gotong Royong (+${formatRupiah(payout)})!`, 'gold'),
      phase: 'turn_done',
    };
  }

  if (tile.kind === 'tax') {
    let fee = Math.min(TAX_FLAT, Math.round(player.cash * 0.1));
    if (player.characterId === 'cili') {
      const disc = 0.25 + (player.characterLevel - 1) * 0.05;
      fee = Math.round(fee * (1 - disc));
    }
    next = chargePlayer(next, player.id, fee, 'pot', 'Pajak Daerah');
    return { ...next, phase: next.phase === 'game_over' ? 'game_over' : 'turn_done' };
  }

  if (tile.kind === 'rezeki') {
    const card = REZEKI_CARDS[Math.floor(Math.random() * REZEKI_CARDS.length)];
    return applyCardEffect(next, playerIndex, card);
  }

  if (tile.kind === 'takdir') {
    const card = TAKDIR_CARDS[Math.floor(Math.random() * TAKDIR_CARDS.length)];
    return applyCardEffect(next, playerIndex, card);
  }

  if (tile.kind === 'tol_laut') {
    const bestEmpty = BOARD_TILES.find((t) => t.kind === 'property' && !next.properties[t.index]);
    const suggestedIdx = bestEmpty ? bestEmpty.index : 0;
    return {
      ...addLog(next, `${player.name} tiba di Tol Laut! Pilih tujuan ${BOARD_TILES[suggestedIdx].name} atau lewati.`, 'gold'),
      phase: 'awaiting_decision',
      pendingDecision: {
        type: 'tol_laut_pick',
        tileIndex: suggestedIdx,
        cost: 0,
        description: `Meluncur lewat Tol Laut langsung ke ${BOARD_TILES[suggestedIdx].name}?`,
      },
    };
  }

  if (tile.kind === 'festival') {
    const ownProps = Object.keys(next.properties)
      .map(Number)
      .filter((i) => next.properties[i].ownerId === player.id && BOARD_TILES[i].kind === 'property');
    if (ownProps.length === 0) {
      return {
        ...addLog(next, `${player.name} mengunjungi Festival Nusantara (belum memiliki properti untuk dipestakan).`, 'info'),
        phase: 'turn_done',
      };
    }
    return {
      ...addLog(next, `${player.name} membuka Festival Nusantara! Sewa properti pilihan menjadi x2.`, 'gold'),
      phase: 'awaiting_decision',
      pendingDecision: {
        type: 'festival_pick',
        tileIndex: ownProps.sort((a, b) => BOARD_TILES[b].basePrice - BOARD_TILES[a].basePrice)[0],
        cost: 0,
        description: 'Aktifkan Festival sewa x2 selama 3 ronde pada properti unggulanmu.',
      },
    };
  }

  // Property or Transport Hub
  const prop = next.properties[tile.index];
  if (!prop) {
    const buyCost = getLandBuyCost(tile.index, player);
    if (player.cash >= buyCost) {
      return {
        ...next,
        phase: 'awaiting_decision',
        pendingDecision: {
          type: 'buy_or_skip',
          tileIndex: tile.index,
          cost: buyCost,
          description: `Beli ${tile.name} (${tile.regionLabel}) seharga ${formatRupiah(buyCost)}?`,
        },
      };
    }
    return {
      ...addLog(next, `${player.name} singgah di ${tile.name}, tetapi kas belum cukup untuk membeli.`, 'info'),
      phase: 'turn_done',
    };
  }

  if (prop.ownerId === player.id) {
    if (tile.kind === 'property' && prop.level < 4) {
      let cost = getUpgradeCost(tile.index, player);
      if (prop.level === 3 && player.characterId === 'kirana') {
        cost = Math.round(cost * (1 - (0.15 + (player.characterLevel - 1) * 0.04)));
      }
      if (player.cash >= cost) {
        return {
          ...next,
          phase: 'awaiting_decision',
          pendingDecision: {
            type: 'upgrade_or_skip',
            tileIndex: tile.index,
            cost,
            description: `Upgrade ${tile.name} ke ${LEVEL_LABELS[prop.level + 1]} seharga ${formatRupiah(cost)}?`,
          },
        };
      }
    }
    return {
      ...addLog(next, `${player.name} beristirahat nyaman di properti sendiri (${tile.name}).`, 'info'),
      phase: 'turn_done',
    };
  }

  // Opponent's property -> Pay Rent (unless shielded)
  const rent = calculateRent(next, tile.index, player);
  const owner = next.players.find((p) => p.id === prop.ownerId);

  if (player.freeRentShield || player.simpanCards.includes('tameng')) {
    const usedCard = !player.freeRentShield;
    const players = next.players.map((p, i) => {
      if (i !== playerIndex) return p;
      const nextCards = usedCard ? p.simpanCards.filter((_c, idx) => idx !== p.simpanCards.indexOf('tameng')) : p.simpanCards;
      return { ...p, freeRentShield: false, simpanCards: nextCards };
    });
    next = addLog(
      { ...next, players },
      `${player.name} mengaktifkan Tameng Bebas Sewa di ${tile.name}! Hemat ${formatRupiah(rent)}.`,
      'skill',
    );
  } else if (rent > 0 && owner) {
    next = chargePlayer(next, player.id, rent, owner.id, `sewa ${tile.name}`);
  }

  if (next.phase === 'game_over') return next;

  // Offer Takeover (Ambil Alih) if non-Landmark and player can afford it
  const updatedPlayer = next.players[playerIndex];
  if (!updatedPlayer.bankrupt && tile.kind === 'property' && prop.level < 4) {
    let takeoverCost = getPropertyTotalValue(tile.index, prop.level) * 2;
    if (updatedPlayer.characterId === 'gendru') {
      takeoverCost = Math.round(takeoverCost * (1 - (0.2 + (updatedPlayer.characterLevel - 1) * 0.04)));
    }
    if (updatedPlayer.cash >= takeoverCost) {
      return {
        ...next,
        phase: 'awaiting_decision',
        pendingDecision: {
          type: 'takeover_or_skip',
          tileIndex: tile.index,
          cost: takeoverCost,
          description: `Ambil Alih ${tile.name} dari ${owner?.name ?? 'lawan'} seharga ${formatRupiah(takeoverCost)}?`,
        },
      };
    }
  }

  return { ...next, phase: 'turn_done' };
}

export function rollDiceAndMove(state: GameState, forcedRoll?: [number, number]): GameState {
  if (state.phase !== 'ready_to_roll') return state;
  let next: GameState = { ...state, lastCard: null };
  const player = next.players[next.turnIndex];
  if (!player || player.bankrupt) return endTurn(next);

  // Yul passive: 3% interest at turn start (max Rp 75k)
  if (player.characterId === 'yul') {
    const interest = Math.min(75_000, Math.round(player.cash * 0.03));
    if (interest > 0) {
      const players = next.players.map((p, i) => (i === next.turnIndex ? { ...p, cash: p.cash + interest } : p));
      next = addLog({ ...next, players }, `Pasif Kantong Ajaib ${player.name}: +${formatRupiah(interest)}.`, 'skill');
    }
  }

  let d1 = forcedRoll ? forcedRoll[0] : Math.floor(Math.random() * 6) + 1;
  let d2 = forcedRoll ? forcedRoll[1] : Math.floor(Math.random() * 6) + 1;
  const activePlayer = next.players[next.turnIndex];

  if (activePlayer.diceCapNext && d1 + d2 > activePlayer.diceCapNext) {
    d1 = Math.min(3, d1);
    d2 = Math.min(3, d2);
  }
  const total = d1 + d2;
  const isDouble = d1 === d2;

  // Handle Pos Ronda (Jail)
  if (activePlayer.jailTurns > 0) {
    if (isDouble) {
      const players = next.players.map((p, i) =>
        i === next.turnIndex ? { ...p, jailTurns: 0, diceCapNext: null } : p,
      );
      next = addLog({ ...next, players, lastDice: [d1, d2], rolledDoubles: false }, `${activePlayer.name} lempar dadu kembar (${d1}+${d2}) dan bebas dari Pos Ronda!`, 'gold');
    } else if (activePlayer.simpanCards.includes('bebas_ronda')) {
      const players = next.players.map((p, i) => {
        if (i !== next.turnIndex) return p;
        const cards = [...p.simpanCards];
        cards.splice(cards.indexOf('bebas_ronda'), 1);
        return { ...p, jailTurns: 0, simpanCards: cards, diceCapNext: null };
      });
      next = addLog({ ...next, players, lastDice: [d1, d2], rolledDoubles: false }, `${activePlayer.name} memakai Kartu Bebas Pos Ronda!`, 'skill');
    } else if (activePlayer.jailTurns === 1) {
      next = chargePlayer(next, activePlayer.id, JAIL_BAIL, 'pot', 'denda keluar Pos Ronda');
      if (next.phase === 'game_over') return next;
      const players = next.players.map((p, i) => (i === next.turnIndex ? { ...p, jailTurns: 0, diceCapNext: null } : p));
      next = { ...next, players, lastDice: [d1, d2], rolledDoubles: false };
    } else {
      const players = next.players.map((p, i) =>
        i === next.turnIndex ? { ...p, jailTurns: p.jailTurns - 1, diceCapNext: null } : p,
      );
      return {
        ...addLog({ ...next, players, lastDice: [d1, d2], rolledDoubles: false }, `${activePlayer.name} lempar ${d1}+${d2}, masih berjaga di Pos Ronda.`, 'info'),
        phase: 'turn_done',
      };
    }
  }

  // 3 consecutive doubles -> Pos Ronda
  const curPlayer = next.players[next.turnIndex];
  const doublesCount = isDouble ? curPlayer.consecutiveDoubles + 1 : 0;
  if (doublesCount >= 3) {
    const players = next.players.map((p, i) =>
      i === next.turnIndex ? { ...p, position: 8, jailTurns: 2, consecutiveDoubles: 0, diceCapNext: null } : p,
    );
    return {
      ...addLog({ ...next, players, lastDice: [d1, d2], rolledDoubles: false }, `${curPlayer.name} dadu kembar 3x berturut-turut! Masuk Pos Ronda.`, 'danger'),
      phase: 'turn_done',
    };
  }

  // Move pawn & check passing Start
  const oldPos = curPlayer.position;
  const newPos = (oldPos + total) % BOARD_TILES.length;
  const passedStart = oldPos + total >= BOARD_TILES.length;
  let salary = 0;
  if (passedStart) {
    salary = PASS_START_SALARY;
    if (curPlayer.characterId === 'laras') {
      salary = Math.round(salary * (1 + 0.15 + (curPlayer.characterLevel - 1) * 0.05));
    } else if (curPlayer.characterId === 'garuda') {
      salary = Math.round(salary * (1 + 0.2 + (curPlayer.characterLevel - 1) * 0.05));
    }
  }

  // Bang Poci passive: odd total bonus cash
  let pociBonus = 0;
  if (curPlayer.characterId === 'poci' && total % 2 === 1) {
    pociBonus = 45_000 + (curPlayer.characterLevel - 1) * 10_000;
  }

  const players = next.players.map((p, i) =>
    i === next.turnIndex
      ? {
          ...p,
          position: newPos,
          cash: p.cash + salary + pociBonus,
          consecutiveDoubles: doublesCount,
          diceCapNext: null,
        }
      : p,
  );

  next = {
    ...next,
    players,
    lastDice: [d1, d2],
    rolledDoubles: isDouble,
  };

  next = addLog(
    next,
    `${curPlayer.name} lempar [${d1} + ${d2} = ${total}] menuju ${BOARD_TILES[newPos].name}.${passedStart ? ` Gaji Start +${formatRupiah(salary)}!` : ''}${pociBonus > 0 ? ` Pasif Lompat Hoki +${formatRupiah(pociBonus)}!` : ''}`,
    passedStart ? 'gold' : 'info',
  );

  return resolveLanding(next, next.turnIndex);
}

export function resolveDecision(state: GameState, accept: boolean, selectedTileIndex?: number): GameState {
  if (state.phase !== 'awaiting_decision' || !state.pendingDecision) return state;
  const decision = state.pendingDecision;
  const player = state.players[state.turnIndex];

  if (!accept) {
    return {
      ...addLog({ ...state, pendingDecision: null }, `${player.name} memilih melewati aksi di ${BOARD_TILES[decision.tileIndex].name}.`, 'info'),
      phase: 'turn_done',
    };
  }

  if (decision.type === 'buy_or_skip') {
    if (player.cash < decision.cost) {
      return { ...state, pendingDecision: null, phase: 'turn_done' };
    }
    const players = state.players.map((p, i) =>
      i === state.turnIndex ? { ...p, cash: p.cash - decision.cost, upgradeDiscountActive: false } : p,
    );
    const properties = {
      ...state.properties,
      [decision.tileIndex]: { ownerId: player.id, level: 0, festivalRounds: 0 },
    };
    const next = addLog(
      { ...state, players, properties, pendingDecision: null, phase: 'turn_done' },
      `${player.name} membeli ${BOARD_TILES[decision.tileIndex].name} (${formatRupiah(decision.cost)})!`,
      'gold',
    );
    return checkWinConditions(next);
  }

  if (decision.type === 'upgrade_or_skip') {
    const existing = state.properties[decision.tileIndex];
    if (!existing || existing.level >= 4 || player.cash < decision.cost) {
      return { ...state, pendingDecision: null, phase: 'turn_done' };
    }
    const nextLevel = existing.level + 1;
    const players = state.players.map((p, i) =>
      i === state.turnIndex ? { ...p, cash: p.cash - decision.cost, upgradeDiscountActive: false } : p,
    );
    const properties = {
      ...state.properties,
      [decision.tileIndex]: { ...existing, level: nextLevel },
    };
    return addLog(
      { ...state, players, properties, pendingDecision: null, phase: 'turn_done' },
      `${player.name} membangun ${LEVEL_LABELS[nextLevel]} di ${BOARD_TILES[decision.tileIndex].name}!`,
      'gold',
    );
  }

  if (decision.type === 'takeover_or_skip') {
    const existing = state.properties[decision.tileIndex];
    if (!existing || player.cash < decision.cost) {
      return { ...state, pendingDecision: null, phase: 'turn_done' };
    }
    const oldOwnerId = existing.ownerId;
    const players = state.players.map((p, i) => {
      if (i === state.turnIndex) return { ...p, cash: p.cash - decision.cost };
      if (p.id === oldOwnerId) return { ...p, cash: p.cash + decision.cost };
      return p;
    });
    const properties = {
      ...state.properties,
      [decision.tileIndex]: { ...existing, ownerId: player.id },
    };
    const next = addLog(
      { ...state, players, properties, pendingDecision: null, phase: 'turn_done' },
      `${player.name} MENGAMBIL ALIH ${BOARD_TILES[decision.tileIndex].name} seharga ${formatRupiah(decision.cost)}!`,
      'gold',
    );
    return checkWinConditions(next);
  }

  if (decision.type === 'festival_pick') {
    const targetIdx = selectedTileIndex ?? decision.tileIndex;
    const existing = state.properties[targetIdx];
    if (!existing || existing.ownerId !== player.id) {
      return { ...state, pendingDecision: null, phase: 'turn_done' };
    }
    const properties = {
      ...state.properties,
      [targetIdx]: { ...existing, festivalRounds: 3 },
    };
    return addLog(
      { ...state, properties, pendingDecision: null, phase: 'turn_done' },
      `Festival Nusantara! Sewa ${BOARD_TILES[targetIdx].name} menjadi x2 selama 3 ronde!`,
      'gold',
    );
  }

  if (decision.type === 'tol_laut_pick') {
    const emptyProp = BOARD_TILES.find((t) => t.kind === 'property' && !state.properties[t.index]);
    const rawTarget = selectedTileIndex ?? emptyProp?.index ?? 0;
    const targetIdx = BOARD_TILES[rawTarget]?.kind === 'tol_laut' ? 0 : rawTarget;
    const players = state.players.map((p, i) => (i === state.turnIndex ? { ...p, position: targetIdx } : p));
    const moved = addLog(
      { ...state, players, pendingDecision: null },
      `${player.name} berlayar lewat Tol Laut menuju ${BOARD_TILES[targetIdx].name}!`,
      'gold',
    );
    return resolveLanding(moved, state.turnIndex);
  }

  return { ...state, pendingDecision: null, phase: 'turn_done' };
}

export function activateCharacterSkill(state: GameState): GameState {
  if (state.phase === 'game_over') return state;
  const player = state.players[state.turnIndex];
  if (!player || player.bankrupt || player.skillCooldown > 0) return state;

  const charDef = getCharacterById(player.characterId);
  const cooldown = Math.max(2, charDef.baseCooldown - (player.characterLevel >= 5 ? 1 : 0));
  let next = state;

  const setCooldown = (s: GameState, mutate?: (p: PlayerState) => PlayerState): GameState => ({
    ...s,
    players: s.players.map((p, i) => {
      if (i !== s.turnIndex) return p;
      const base = { ...p, skillCooldown: cooldown };
      return mutate ? mutate(base) : base;
    }),
  });

  switch (player.characterId) {
    case 'cili': {
      const target =
        BOARD_TILES.find((t) => t.index > player.position && t.kind === 'property' && !next.properties[t.index]) ??
        BOARD_TILES.find((t) => t.kind === 'property' && !next.properties[t.index]);
      if (!target) return setCooldown(addLog(next, 'Semua properti sudah bertuan! Si Cili mendapat bonus +Rp 100 rb.', 'skill'), (p) => ({ ...p, cash: p.cash + 100_000 }));
      next = setCooldown(next, (p) => ({ ...p, position: target.index }));
      next = addLog(next, `Skill Lompat Cerdik! ${player.name} langsung melompat ke ${target.name}.`, 'skill');
      return resolveLanding(next, next.turnIndex);
    }
    case 'aji': {
      next = setCooldown(next, (p) => ({ ...p, upgradeDiscountActive: true }));
      return addLog(next, `Skill Obral Bangun! ${player.name} mendapat diskon 50% beli/upgrade giliran ini.`, 'skill');
    }
    case 'laras': {
      next = setCooldown(next, (p) => ({ ...p, rentBoostRounds: 2 }));
      return addLog(next, `Skill Panggung Pesona! Sewa seluruh properti ${player.name} naik +50% selama 2 ronde.`, 'skill');
    }
    case 'poci': {
      const nextPos = (player.position + 2) % BOARD_TILES.length;
      next = setCooldown(next, (p) => ({ ...p, freeRentShield: true, position: nextPos }));
      next = addLog(next, `Skill Lompat Kaget! ${player.name} mendapat tameng sewa dan loncat maju 2 petak ke ${BOARD_TILES[nextPos].name}.`, 'skill');
      return resolveLanding(next, next.turnIndex);
    }
    case 'daeng': {
      const hubs = BOARD_TILES.filter((t) => t.kind === 'hub').map((t) => t.index);
      const nextHub = hubs.find((h) => h > player.position) ?? hubs[0];
      next = setCooldown(next, (p) => ({ ...p, position: nextHub }));
      next = addLog(next, `Skill Layar Terkembang! ${player.name} berlayar ke ${BOARD_TILES[nextHub].name}.`, 'skill');
      return resolveLanding(next, next.turnIndex);
    }
    case 'kirana':
    case 'melati': {
      const ownProps = Object.keys(next.properties)
        .map(Number)
        .filter((i) => next.properties[i].ownerId === player.id && BOARD_TILES[i].kind === 'property');
      const bonus = player.characterId === 'melati' ? 60_000 : 0;
      if (ownProps.length > 0) {
        const best = ownProps.sort((a, b) => BOARD_TILES[b].basePrice - BOARD_TILES[a].basePrice)[0];
        next = {
          ...setCooldown(next, (p) => ({ ...p, cash: p.cash + bonus })),
          properties: { ...next.properties, [best]: { ...next.properties[best], festivalRounds: 2 } },
        };
        return addLog(next, `Skill ${charDef.skillName}! Festival x2 menyala di ${BOARD_TILES[best].name}!`, 'skill');
      }
      next = setCooldown(next, (p) => ({ ...p, cash: p.cash + 90_000 }));
      return addLog(next, `Skill ${charDef.skillName}! ${player.name} menerima modal seni +Rp 90 rb.`, 'skill');
    }
    case 'lutung': {
      const upgradable = Object.keys(next.properties)
        .map(Number)
        .filter((i) => next.properties[i].ownerId === player.id && BOARD_TILES[i].kind === 'property' && next.properties[i].level < 4);
      if (upgradable.length > 0) {
        const target = upgradable[0];
        next = {
          ...setCooldown(next),
          properties: { ...next.properties, [target]: { ...next.properties[target], level: next.properties[target].level + 1 } },
        };
        return addLog(next, `Skill Berkah Rimba! ${BOARD_TILES[target].name} naik level gratis!`, 'skill');
      }
      next = setCooldown(next, (p) => ({ ...p, cash: p.cash + 110_000 }));
      return addLog(next, `Skill Berkah Rimba! ${player.name} menerima bonus rimba +Rp 110 rb.`, 'skill');
    }
    case 'timun': {
      const bonus = 120_000 + (player.characterLevel - 1) * 25_000;
      next = setCooldown(next, (p) => ({ ...p, cash: p.cash + bonus, freeRentShield: true }));
      return addLog(next, `Skill Biji Emas! ${player.name} dapat +${formatRupiah(bonus)} dan tameng sewa!`, 'skill');
    }
    case 'garuda': {
      const salary = Math.round(PASS_START_SALARY * (1.2 + (player.characterLevel - 1) * 0.05));
      next = setCooldown(next, (p) => ({ ...p, position: 0, cash: p.cash + salary }));
      return addLog(next, `Skill Terbang Nusantara! ${player.name} terbang ke Gerbang Start dan klaim +${formatRupiah(salary)}!`, 'skill');
    }
    case 'yul': {
      const pct = 0.06 + (player.characterLevel - 1) * 0.01;
      next = setCooldown(next);
      const opps = next.players.filter((p) => p.id !== player.id && !p.bankrupt);
      for (const opp of opps) {
        const amt = Math.max(25_000, Math.round(opp.cash * pct));
        next = chargePlayer(next, opp.id, amt, player.id, 'Skill Panen Koin Yul Juragan');
      }
      return next;
    }
    case 'gendru': {
      next = setCooldown(next, (p) => ({ ...p, freeRentShield: true }));
      const upgradable = Object.keys(next.properties)
        .map(Number)
        .filter((i) => next.properties[i].ownerId === player.id && BOARD_TILES[i].kind === 'property' && next.properties[i].level < 4);
      if (upgradable.length > 0) {
        const target = upgradable[0];
        next = {
          ...next,
          properties: { ...next.properties, [target]: { ...next.properties[target], level: next.properties[target].level + 1 } },
        };
        return addLog(next, `Skill Benteng Beringin! ${player.name} kebal sewa 1x dan upgrade ${BOARD_TILES[target].name} gratis!`, 'skill');
      }
      return addLog(next, `Skill Benteng Beringin! ${player.name} mendapat tameng bebas sewa 1 kali.`, 'skill');
    }
    default:
      return setCooldown(next);
  }
}

export function useSimpanCard(state: GameState, cardId: SimpanCardDef['id']): GameState {
  if (state.phase === 'game_over') return state;
  const player = state.players[state.turnIndex];
  const cardIdx = player.simpanCards.indexOf(cardId);
  if (cardIdx === -1) return state;

  const consume = (s: GameState, mutate: (p: PlayerState) => PlayerState): GameState => ({
    ...s,
    players: s.players.map((p, i) => {
      if (i !== s.turnIndex) return p;
      const cards = [...p.simpanCards];
      cards.splice(cardIdx, 1);
      return mutate({ ...p, simpanCards: cards });
    }),
  });

  if (cardId === 'tameng') {
    return addLog(consume(state, (p) => ({ ...p, freeRentShield: true })), `${player.name} mengaktifkan Kartu Tameng Sakti!`, 'skill');
  }
  if (cardId === 'bebas_ronda') {
    return addLog(consume(state, (p) => ({ ...p, jailTurns: 0 })), `${player.name} memakai Kartu Bebas Pos Ronda!`, 'skill');
  }
  if (cardId === 'diskon_bangun') {
    return addLog(consume(state, (p) => ({ ...p, upgradeDiscountActive: true })), `${player.name} memakai Kartu Diskon Bangun 50%!`, 'skill');
  }
  if (cardId === 'dadu_emas' && state.phase === 'ready_to_roll') {
    const consumed = consume(state, (p) => p);
    return rollDiceAndMove(consumed, [3, 3]);
  }
  return state;
}

export function endTurn(state: GameState): GameState {
  if (state.phase === 'game_over') return state;
  const current = state.players[state.turnIndex];

  // Extra turn on doubles (if not in jail & not bankrupt)
  if (state.rolledDoubles && !current.bankrupt && current.jailTurns === 0) {
    return {
      ...addLog(state, `Dadu kembar! ${current.name} mendapat giliran lempar tambahan!`, 'gold'),
      phase: 'ready_to_roll',
      rolledDoubles: false,
      pendingDecision: null,
    };
  }

  // Advance turn index to next non-bankrupt player
  let nextIdx = (state.turnIndex + 1) % state.players.length;
  let wrappedRound = nextIdx <= state.turnIndex;
  let guards = 0;
  while (state.players[nextIdx].bankrupt && guards < state.players.length) {
    nextIdx = (nextIdx + 1) % state.players.length;
    if (nextIdx === 0) wrappedRound = true;
    guards += 1;
  }

  let nextRound = state.round;
  let properties = state.properties;
  let players = state.players.map((p, i) => (i === state.turnIndex ? { ...p, consecutiveDoubles: 0 } : p));

  if (wrappedRound) {
    nextRound += 1;
    // Tick round-based timers
    const updatedProps: Record<number, PropertyState> = {};
    for (const [k, v] of Object.entries(properties)) {
      updatedProps[Number(k)] = { ...v, festivalRounds: Math.max(0, v.festivalRounds - 1) };
    }
    properties = updatedProps;
    players = players.map((p) => ({
      ...p,
      skillCooldown: Math.max(0, p.skillCooldown - 1),
      rentBoostRounds: Math.max(0, p.rentBoostRounds - 1),
    }));
  }

  const nextState: GameState = {
    ...state,
    round: nextRound,
    turnIndex: nextIdx,
    phase: 'ready_to_roll',
    rolledDoubles: false,
    pendingDecision: null,
    players,
    properties,
  };

  // Mode Cepat / Max Rounds check
  if (nextRound > state.maxRounds) {
    const richest = [...nextState.players]
      .filter((p) => !p.bankrupt)
      .sort((a, b) => calculateNetWorth(nextState, b.id) - calculateNetWorth(nextState, a.id))[0];
    if (richest) {
      return finalizeMatch(nextState, richest.id, `Kekayaan Tertinggi Ronde ${state.maxRounds}`);
    }
  }

  return checkWinConditions(nextState);
}

// Bot AI step executor (called on timer in UI so player watches Bot actions smoothly)
export function stepBotTurn(state: GameState): GameState {
  if (state.phase === 'game_over') return state;
  const bot = state.players[state.turnIndex];
  if (!bot || !bot.isBot) return state;

  if (state.phase === 'ready_to_roll') {
    let cur = state;
    // Smart bots use skills when ready
    const useSkillChance = state.botDifficulty === 'jago' ? 0.85 : state.botDifficulty === 'sedang' ? 0.55 : 0.25;
    if (bot.skillCooldown === 0 && Math.random() < useSkillChance) {
      cur = activateCharacterSkill(cur);
      if (cur.phase !== 'ready_to_roll') return cur;
    }
    return rollDiceAndMove(cur);
  }

  if (state.phase === 'awaiting_decision' && state.pendingDecision) {
    const dec = state.pendingDecision;
    const minReserve =
      state.botDifficulty === 'jago' ? 180_000 : state.botDifficulty === 'sedang' ? 120_000 : 50_000;

    if (dec.type === 'festival_pick' || dec.type === 'tol_laut_pick') {
      return resolveDecision(state, true, dec.tileIndex);
    }
    const shouldAccept = bot.cash - dec.cost >= minReserve || (dec.type === 'buy_or_skip' && bot.cash >= dec.cost);
    return resolveDecision(state, shouldAccept);
  }

  if (state.phase === 'turn_done') {
    return endTurn(state);
  }
  return state;
}
