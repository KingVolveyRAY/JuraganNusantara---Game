import { describe, expect, it } from 'vitest';
import { STARTING_CASH } from '../data/boardData';
import {
  activateCharacterSkill,
  createInitialGameState,
  endTurn,
  resolveDecision,
  rollDiceAndMove,
  stepBotTurn,
} from './gameEngine';

describe('Juragan Nusantara Game Engine', () => {
  it('initializes 4 players with Rp 1.500.000 starting cash each', () => {
    const state = createInitialGameState({
      mode: 'vs_bot',
      ruleVariant: 'cepat',
      botDifficulty: 'sedang',
      themeId: 'peta-nusantara',
      playerCount: 4,
      humanNames: ['Raka'],
      humanCharacters: ['cili'],
    });
    expect(state.players).toHaveLength(4);
    expect(state.players[0].isBot).toBe(false);
    expect(state.players[1].isBot).toBe(true);
    for (const p of state.players) {
      expect(p.cash).toBe(STARTING_CASH);
      expect(p.cash).toBe(1_500_000);
    }
  });

  it('allows buying a property and deducts discounted land cost', () => {
    let state = createInitialGameState({
      mode: 'mabar_lokal',
      ruleVariant: 'cepat',
      botDifficulty: 'mudah',
      themeId: 'peta-nusantara',
      playerCount: 2,
      humanNames: ['Aji', 'Laras'],
      humanCharacters: ['aji', 'laras'],
    });
    // Force roll 1 + 2 = 3 -> Bukittinggi (basePrice 85_000, Aji 8% discount -> 78_200)
    state = rollDiceAndMove(state, [1, 2]);
    expect(state.phase).toBe('awaiting_decision');
    expect(state.pendingDecision?.type).toBe('buy_or_skip');
    expect(state.pendingDecision?.cost).toBe(Math.round(85_000 * 0.92));

    state = resolveDecision(state, true);
    expect(state.properties[3]?.ownerId).toBe('p1');
    expect(state.players[0].cash).toBe(1_500_000 - Math.round(85_000 * 0.92));
  });

  it('activates Si Cili skill Lompat Cerdik and sets cooldown', () => {
    let state = createInitialGameState({
      mode: 'vs_bot',
      ruleVariant: 'cepat',
      botDifficulty: 'sedang',
      themeId: 'peta-nusantara',
      playerCount: 2,
      humanNames: ['Cili'],
      humanCharacters: ['cili'],
    });
    state = activateCharacterSkill(state);
    expect(state.players[0].position).toBe(1); // Danau Toba (nearest empty property)
    expect(state.players[0].skillCooldown).toBeGreaterThan(0);
    expect(state.phase).toBe('awaiting_decision');
  });

  it('activates Bang Poci (Dedemit) passive on odd dice total', () => {
    let state = createInitialGameState({
      mode: 'vs_bot',
      ruleVariant: 'cepat',
      botDifficulty: 'sedang',
      themeId: 'peta-nusantara',
      playerCount: 2,
      humanNames: ['Poci'],
      humanCharacters: ['poci'],
    });
    // Roll 1 + 2 = 3 (odd -> +45_000 passive cash)
    state = rollDiceAndMove(state, [1, 2]);
    expect(state.players[0].cash).toBe(1_500_000 + 45_000);
  });

  it('completes a full Bot vs Bot simulation cleanly to game_over with Rank 1-4 rewards', () => {
    let state = createInitialGameState({
      mode: 'vs_bot',
      ruleVariant: 'cepat',
      botDifficulty: 'jago',
      themeId: 'peta-nusantara',
      playerCount: 4,
      humanNames: ['Bot0'],
      humanCharacters: ['cili', 'poci', 'yul', 'garuda'],
    });
    // Make player 0 bot for automated full-match simulation
    state = { ...state, players: state.players.map((p) => ({ ...p, isBot: true })) };

    let steps = 0;
    while (state.phase !== 'game_over' && steps < 600) {
      state = stepBotTurn(state);
      steps += 1;
    }
    expect(state.phase).toBe('game_over');
    expect(state.rankings).toHaveLength(4);
    expect(state.rankings[0].placement).toBe(1);
    expect(state.rankings[0].coinsReward).toBeGreaterThan(state.rankings[1].coinsReward);
    expect(state.rankings[1].diamondsReward).toBeGreaterThan(state.rankings[2].diamondsReward);
    // Double check endTurn after game_over is safe no-op
    expect(endTurn(state).phase).toBe('game_over');
  });
});
