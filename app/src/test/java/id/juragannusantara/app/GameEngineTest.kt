package id.juragannusantara.app

import id.juragannusantara.app.data.GameCatalog
import id.juragannusantara.app.engine.BotDifficulty
import id.juragannusantara.app.engine.DecisionType
import id.juragannusantara.app.engine.GameEngine
import id.juragannusantara.app.engine.GameMode
import id.juragannusantara.app.engine.MatchPhase
import id.juragannusantara.app.engine.MatchSetupConfig
import id.juragannusantara.app.engine.RuleVariant
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.random.Random

class GameEngineTest {

    @Test
    fun initializesFourPlayersWithRp1500000Cash() {
        val state = GameEngine.createInitialState(
            MatchSetupConfig(mode = GameMode.VS_BOT, playerCount = 4),
        )
        assertEquals(4, state.players.size)
        assertTrue(!state.players[0].isBot)
        assertTrue(state.players[1].isBot)
        state.players.forEach { p ->
            assertEquals(1_500_000L, p.cash)
            assertEquals(GameCatalog.STARTING_CASH, p.cash)
        }
    }

    @Test
    fun buysPropertyWithAjiPassiveDiscount() {
        var state = GameEngine.createInitialState(
            MatchSetupConfig(
                mode = GameMode.MABAR_LOKAL,
                playerCount = 2,
                humanCharacters = listOf("aji", "laras"),
            ),
        )
        // Roll 1 + 2 = 3 (Bukittinggi, base 85_000, Aji 8% discount -> 78_200)
        state = GameEngine.rollDiceAndMove(state, forcedDice = 1 to 2, rng = Random(42))
        assertEquals(MatchPhase.AWAITING_DECISION, state.phase)
        assertEquals(DecisionType.BUY, state.pendingDecision?.type)
        assertEquals(78_200L, state.pendingDecision?.cost)

        state = GameEngine.resolveDecision(state, accept = true, rng = Random(42))
        assertEquals("p1", state.properties[3]?.ownerId)
        assertEquals(1_500_000L - 78_200L, state.players[0].cash)
    }

    @Test
    fun siCiliMascotSkillAndBangPociDedemitPassiveWork() {
        var state = GameEngine.createInitialState(
            MatchSetupConfig(
                mode = GameMode.MABAR_LOKAL,
                playerCount = 2,
                humanCharacters = listOf("cili", "poci"),
            ),
        )
        state = GameEngine.activateSkill(state, rng = Random(1))
        assertEquals(1, state.players[0].position) // Danau Toba
        assertTrue(state.players[0].skillCooldown > 0)

        // End p1 turn -> p2 (Bang Poci) rolls odd total 1+2=3 -> +45,000 bonus cash
        state = GameEngine.resolveDecision(state, accept = false, rng = Random(1))
        state = GameEngine.endTurn(state)
        state = GameEngine.rollDiceAndMove(state, forcedDice = 1 to 2, rng = Random(1))
        assertEquals(1_500_000L + 45_000L, state.players[1].cash)
    }

    @Test
    fun fullFourBotMatchReachesGameOverWithRank1To4Rewards() {
        val rng = Random(99)
        var state = GameEngine.createInitialState(
            MatchSetupConfig(
                mode = GameMode.VS_BOT,
                ruleVariant = RuleVariant.CEPAT,
                botDifficulty = BotDifficulty.JAGO,
                playerCount = 4,
                humanCharacters = listOf("cili", "poci", "yul", "garuda"),
            ),
        )
        state = state.copy(players = state.players.map { it.copy(isBot = true) })

        var steps = 0
        while (state.phase != MatchPhase.GAME_OVER && steps < 700) {
            state = GameEngine.stepBot(state, rng)
            steps += 1
        }
        assertEquals(MatchPhase.GAME_OVER, state.phase)
        assertEquals(4, state.rankings.size)
        assertEquals(1, state.rankings[0].placement)
        assertTrue(state.rankings[0].coinsReward > state.rankings[1].coinsReward)
        assertTrue(state.rankings[1].diamondsReward > state.rankings[2].diamondsReward)
    }
}
