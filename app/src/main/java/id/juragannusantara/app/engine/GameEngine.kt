package id.juragannusantara.app.engine

import id.juragannusantara.app.data.BonusCard
import id.juragannusantara.app.data.CardEffectType
import id.juragannusantara.app.data.GameCatalog
import id.juragannusantara.app.data.IslandId
import id.juragannusantara.app.data.SimpanCardType
import id.juragannusantara.app.data.TileKind
import id.juragannusantara.app.data.formatRupiahShort
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.roundToLong
import kotlin.random.Random

enum class GameMode(val apiKey: String, val label: String) {
    VS_BOT("vs_bot", "Vs Bot (Grinding)"),
    MABAR_LOKAL("mabar_lokal", "Mabar 4P Lokal"),
    ROOM_ONLINE("room_online", "Room Online"),
}

enum class RuleVariant(val apiKey: String, val label: String, val maxRounds: Int) {
    CEPAT("cepat", "Cepat (12 Ronde)", 12),
    KLASIK("klasik", "Klasik", 40),
}

enum class BotDifficulty(val apiKey: String, val label: String, val multiplier: Double) {
    MUDAH("mudah", "Mudah", 1.0),
    SEDANG("sedang", "Sedang", 1.15),
    JAGO("jago", "Jago", 1.35),
}

enum class MatchPhase { READY_TO_ROLL, AWAITING_DECISION, TURN_DONE, GAME_OVER }

enum class DecisionType { BUY, UPGRADE, TAKEOVER, TOL_LAUT, FESTIVAL }

enum class LogTone { INFO, GOLD, DANGER, SKILL }

data class PropertyState(
    val ownerId: String,
    val level: Int = 0, // 0=Tanah, 1=Warung, 2=Rumah Adat, 3=Vila, 4=Landmark
    val festivalRounds: Int = 0,
)

data class PlayerState(
    val id: String,
    val name: String,
    val isBot: Boolean,
    val characterId: String,
    val characterLevel: Int = 1,
    val colorHex: Long,
    val position: Int = 0,
    val cash: Long = GameCatalog.STARTING_CASH,
    val jailTurns: Int = 0,
    val bankrupt: Boolean = false,
    val skillCooldown: Int = 0,
    val freeRentShield: Boolean = false,
    val upgradeDiscountActive: Boolean = false,
    val rentBoostRounds: Int = 0,
    val diceCapNext: Int? = null,
    val consecutiveDoubles: Int = 0,
    val simpanCards: List<SimpanCardType> = emptyList(),
)

data class PendingDecision(
    val type: DecisionType,
    val tileIndex: Int,
    val cost: Long,
    val description: String,
)

data class MatchLogEntry(
    val id: Int,
    val round: Int,
    val text: String,
    val tone: LogTone = LogTone.INFO,
)

data class RankingEntry(
    val playerId: String,
    val name: String,
    val characterId: String,
    val isBot: Boolean,
    val placement: Int,
    val netWorth: Long,
    val bankrupt: Boolean,
    val coinsReward: Int,
    val diamondsReward: Int,
    val xpReward: Int,
)

data class MatchSetupConfig(
    val mode: GameMode = GameMode.VS_BOT,
    val ruleVariant: RuleVariant = RuleVariant.CEPAT,
    val botDifficulty: BotDifficulty = BotDifficulty.SEDANG,
    val themeId: String = "peta-nusantara",
    val playerCount: Int = 4,
    val humanNames: List<String> = listOf("Juragan Muda", "Pemain 2", "Pemain 3", "Pemain 4"),
    val humanCharacters: List<String> = listOf("cili", "poci", "aji", "laras"),
    val humanCharacterLevels: List<Int> = listOf(1, 1, 1, 1),
)

data class GameState(
    val mode: GameMode,
    val ruleVariant: RuleVariant,
    val botDifficulty: BotDifficulty,
    val themeId: String,
    val maxRounds: Int,
    val round: Int = 1,
    val turnIndex: Int = 0,
    val phase: MatchPhase = MatchPhase.READY_TO_ROLL,
    val lastDice: Pair<Int, Int> = 3 to 4,
    val rolledDoubles: Boolean = false,
    val potAmount: Long = 100_000L,
    val players: List<PlayerState>,
    val properties: Map<Int, PropertyState> = emptyMap(),
    val pendingDecision: PendingDecision? = null,
    val lastCard: BonusCard? = null,
    val logs: List<MatchLogEntry> = emptyList(),
    val nextLogId: Int = 2,
    val winnerId: String? = null,
    val winReason: String? = null,
    val rankings: List<RankingEntry> = emptyList(),
) {
    val activePlayer: PlayerState get() = players[turnIndex]
}

object GameEngine {
    private val PLAYER_COLORS = listOf(0xFFC8432E, 0xFF19A974, 0xFFD99B26, 0xFF2B7A9B)
    private val BOT_NAMES = listOf("Bot Nusantara", "Bot Sabang", "Bot Merauke")

    fun createInitialState(config: MatchSetupConfig): GameState {
        val count = config.playerCount.coerceIn(2, 4)
        val used = mutableSetOf<String>()
        val players = (0 until count).map { idx ->
            val isBot = config.mode == GameMode.VS_BOT && idx > 0
            val reqChar = config.humanCharacters.getOrNull(idx)
            val charId = if (reqChar != null && reqChar !in used) reqChar
            else GameCatalog.CHARACTERS.firstOrNull { it.id !in used }?.id ?: GameCatalog.CHARACTERS[idx % GameCatalog.CHARACTERS.size].id
            used.add(charId)

            val charDef = GameCatalog.characterById(charId)
            val name = if (isBot) "${BOT_NAMES.getOrElse(idx - 1) { "Bot $idx" }} (${charDef.name})"
            else config.humanNames.getOrNull(idx)?.trim()?.takeIf { it.isNotEmpty() } ?: "Pemain ${idx + 1}"

            PlayerState(
                id = "p${idx + 1}",
                name = name,
                isBot = isBot,
                characterId = charId,
                characterLevel = config.humanCharacterLevels.getOrElse(idx) { 1 },
                colorHex = PLAYER_COLORS[idx % PLAYER_COLORS.size],
                cash = GameCatalog.STARTING_CASH,
                simpanCards = if (idx == 0) listOf(SimpanCardType.TAMENG) else emptyList(),
            )
        }

        return GameState(
            mode = config.mode,
            ruleVariant = config.ruleVariant,
            botDifficulty = config.botDifficulty,
            themeId = config.themeId,
            maxRounds = config.ruleVariant.maxRounds,
            players = players,
            logs = listOf(
                MatchLogEntry(
                    id = 1,
                    round = 1,
                    text = "Match dimulai! Modal awal setiap pemain ${formatRupiahShort(GameCatalog.STARTING_CASH)}.",
                    tone = LogTone.GOLD,
                ),
            ),
        )
    }

    private fun GameState.withLog(text: String, tone: LogTone = LogTone.INFO): GameState =
        copy(
            logs = (listOf(MatchLogEntry(nextLogId, round, text, tone)) + logs).take(28),
            nextLogId = nextLogId + 1,
        )

    fun landBuyCost(tileIndex: Int, player: PlayerState): Long {
        val tile = GameCatalog.BOARD_TILES[tileIndex]
        var cost = tile.basePrice
        if (player.characterId == "aji" && tile.kind == TileKind.PROPERTY) {
            val disc = 0.08 + (player.characterLevel - 1) * 0.03
            cost = (cost * (1.0 - disc)).roundToLong()
        }
        if (player.upgradeDiscountActive) cost = (cost * 0.5).roundToLong()
        return cost
    }

    fun upgradeCost(tileIndex: Int, currentLevel: Int, player: PlayerState): Long {
        val tile = GameCatalog.BOARD_TILES[tileIndex]
        var cost = (tile.basePrice * 0.5).roundToLong()
        if (player.characterId == "lutung") {
            val disc = 0.12 + (player.characterLevel - 1) * 0.03
            cost = (cost * (1.0 - disc)).roundToLong()
        }
        if (currentLevel == 3 && player.characterId == "kirana") {
            val disc = 0.15 + (player.characterLevel - 1) * 0.04
            cost = (cost * (1.0 - disc)).roundToLong()
        }
        if (player.upgradeDiscountActive) cost = (cost * 0.5).roundToLong()
        return cost
    }

    fun propertyTotalValue(tileIndex: Int, level: Int): Long {
        val base = GameCatalog.BOARD_TILES[tileIndex].basePrice
        return base + (base * 0.5 * level).roundToLong()
    }

    fun ownedIslands(state: GameState, playerId: String): List<IslandId> =
        IslandId.entries.filter { isl ->
            val tiles = GameCatalog.BOARD_TILES.filter { it.island == isl }
            tiles.isNotEmpty() && tiles.all { state.properties[it.index]?.ownerId == playerId }
        }

    fun ownedHubCount(state: GameState, playerId: String): Int =
        GameCatalog.BOARD_TILES.count { it.kind == TileKind.HUB && state.properties[it.index]?.ownerId == playerId }

    fun calculateRent(state: GameState, tileIndex: Int, payer: PlayerState): Long {
        val tile = GameCatalog.BOARD_TILES[tileIndex]
        val prop = state.properties[tileIndex] ?: return 0L
        if (prop.ownerId == payer.id) return 0L
        val owner = state.players.firstOrNull { it.id == prop.ownerId } ?: return 0L
        if (owner.bankrupt) return 0L

        if (tile.kind == TileKind.HUB) {
            val hubs = ownedHubCount(state, owner.id).coerceIn(1, 4)
            var rent = GameCatalog.HUB_RENTS[hubs - 1]
            if (payer.characterId == "daeng") {
                val disc = 0.30 + (payer.characterLevel - 1) * 0.05
                rent = (rent * (1.0 - disc)).roundToLong()
            }
            return rent
        }

        var rent = (tile.basePrice * GameCatalog.RENT_MULTIPLIERS[prop.level.coerceIn(0, 4)]).roundToLong()
        if (tile.island != null && tile.island in ownedIslands(state, owner.id)) {
            rent = (rent * 1.5).roundToLong()
        }
        if (prop.festivalRounds > 0) {
            var mult = 2.0
            if (owner.characterId == "melati") mult += 0.30 + (owner.characterLevel - 1) * 0.06
            rent = (rent * mult).roundToLong()
        }
        if (owner.rentBoostRounds > 0) rent = (rent * 1.5).roundToLong()
        return rent
    }

    fun netWorth(state: GameState, playerId: String): Long {
        val player = state.players.firstOrNull { it.id == playerId } ?: return 0L
        val propsSum = state.properties.entries
            .filter { it.value.ownerId == playerId }
            .sumOf { propertyTotalValue(it.key, it.value.level) }
        return max(0L, player.cash + propsSum)
    }

    private fun rankRewards(placement: Int, mode: GameMode, diff: BotDifficulty, islandWin: Boolean): Triple<Int, Int, Int> {
        val (baseC, baseD, baseX) = when (placement) {
            1 -> Triple(500, 25, 150)
            2 -> Triple(320, 12, 100)
            3 -> Triple(180, 6, 70)
            else -> Triple(90, 2, 45)
        }
        val mult = when (mode) {
            GameMode.ROOM_ONLINE -> 1.25
            GameMode.VS_BOT -> diff.multiplier
            GameMode.MABAR_LOKAL -> 1.0
        }
        val extraC = if (islandWin && placement == 1) 100 else 0
        val extraD = if (islandWin && placement == 1) 5 else 0
        return Triple(
            (baseC * mult).roundToInt() + extraC,
            (baseD * mult).roundToInt() + extraD,
            (baseX * mult).roundToInt(),
        )
    }

    private fun finalizeMatch(state: GameState, winnerId: String, reason: String): GameState {
        val sorted = state.players.sortedWith(
            compareBy<PlayerState> { it.id != winnerId }
                .thenBy { it.bankrupt }
                .thenByDescending { netWorth(state, it.id) },
        )
        val islandBonus = reason.contains("Kuasai")
        val rankings = sorted.mapIndexed { idx, p ->
            val place = idx + 1
            val (c, d, x) = rankRewards(place, state.mode, state.botDifficulty, islandBonus)
            RankingEntry(p.id, p.name, p.characterId, p.isBot, place, netWorth(state, p.id), p.bankrupt, c, d, x)
        }
        return state.copy(
            phase = MatchPhase.GAME_OVER,
            pendingDecision = null,
            winnerId = winnerId,
            winReason = reason,
            rankings = rankings,
        ).withLog("Match selesai! ${sorted.first().name} menang lewat $reason!", LogTone.GOLD)
    }

    private fun checkWin(state: GameState): GameState {
        if (state.phase == MatchPhase.GAME_OVER) return state
        for (p in state.players) {
            if (p.bankrupt) continue
            if (ownedIslands(state, p.id).size >= 3) return finalizeMatch(state, p.id, "Kuasai 3 Pulau Nusantara")
            if (ownedHubCount(state, p.id) >= 4) return finalizeMatch(state, p.id, "Kuasai 4 Hub Transportasi")
        }
        val alive = state.players.filter { !it.bankrupt }
        if (alive.size == 1) return finalizeMatch(state, alive.first().id, "Lawan Bangkrut")
        return state
    }

    private fun chargePlayer(state: GameState, payerId: String, amount: Long, recipient: String, reason: String): GameState {
        var next = state
        val pIdx = next.players.indexOfFirst { it.id == payerId }
        if (pIdx == -1) return next
        var payer = next.players[pIdx]
        val props = next.properties.toMutableMap()

        while (payer.cash < amount) {
            val sellIdx = props.entries
                .filter { it.value.ownerId == payer.id }
                .minByOrNull { propertyTotalValue(it.key, it.value.level) }?.key ?: break
            val prop = props.remove(sellIdx)!!
            val base = GameCatalog.BOARD_TILES[sellIdx].basePrice
            val refund = (base * 0.7 + base * 0.25 * prop.level).roundToLong()
            payer = payer.copy(cash = payer.cash + refund)
            next = next.copy(properties = props.toMap())
                .withLog("${payer.name} menjual ${GameCatalog.BOARD_TILES[sellIdx].name} (+${formatRupiahShort(refund)}).", LogTone.DANGER)
        }

        val paid = min(payer.cash, amount)
        payer = payer.copy(cash = payer.cash - amount)
        var pot = next.potAmount
        val updatedPlayers = next.players.toMutableList()
        updatedPlayers[pIdx] = payer

        if (recipient == "pot") {
            pot += paid
        } else if (recipient != "bank") {
            val rIdx = updatedPlayers.indexOfFirst { it.id == recipient }
            if (rIdx != -1 && !updatedPlayers[rIdx].bankrupt) {
                updatedPlayers[rIdx] = updatedPlayers[rIdx].copy(cash = updatedPlayers[rIdx].cash + paid)
            }
        }

        if (payer.cash < 0L) {
            updatedPlayers[pIdx] = payer.copy(cash = 0L, bankrupt = true)
            props.entries.removeAll { it.value.ownerId == payer.id }
            return checkWin(
                next.copy(players = updatedPlayers, properties = props.toMap(), potAmount = pot)
                    .withLog("${payer.name} tidak sanggup membayar $reason dan BANGKRUT!", LogTone.DANGER),
            )
        }

        return next.copy(players = updatedPlayers, properties = props.toMap(), potAmount = pot)
            .withLog("${payer.name} membayar ${formatRupiahShort(amount)} untuk $reason.")
    }

    private fun applyCard(state: GameState, playerIndex: Int, card: BonusCard): GameState {
        var next = state.copy(lastCard = card)
        val player = next.players[playerIndex]

        fun updateSelf(transform: (PlayerState) -> PlayerState): GameState =
            next.copy(players = next.players.mapIndexed { i, p -> if (i == playerIndex) transform(p) else p })

        return when (card.effectType) {
            CardEffectType.GAIN_CASH -> updateSelf { it.copy(cash = it.cash + card.value) }
                .withLog("${player.name} dapat ${card.title}: +${formatRupiahShort(card.value)}!", LogTone.GOLD)
                .copy(phase = MatchPhase.TURN_DONE)

            CardEffectType.COLLECT_ALL -> {
                next.players.filterIndexed { i, p -> i != playerIndex && !p.bankrupt }.forEach { opp ->
                    next = chargePlayer(next, opp.id, card.value, player.id, card.title)
                }
                next.copy(phase = if (next.phase == MatchPhase.GAME_OVER) MatchPhase.GAME_OVER else MatchPhase.TURN_DONE)
            }

            CardEffectType.FREE_UPGRADE -> {
                val target = next.properties.entries.firstOrNull { (idx, prop) ->
                    prop.ownerId == player.id && GameCatalog.BOARD_TILES[idx].kind == TileKind.PROPERTY && prop.level < 4
                }?.key
                if (target != null) {
                    val props = next.properties.toMutableMap()
                    val cur = props[target]!!
                    props[target] = cur.copy(level = cur.level + 1)
                    next.copy(properties = props, phase = MatchPhase.TURN_DONE)
                        .withLog("Upgrade gratis di ${GameCatalog.BOARD_TILES[target].name}!", LogTone.GOLD)
                } else {
                    updateSelf { it.copy(cash = it.cash + 100_000L) }
                        .withLog("Kompensasi kartu Viral: +Rp 100 rb!", LogTone.GOLD)
                        .copy(phase = MatchPhase.TURN_DONE)
                }
            }

            CardEffectType.ADVANCE -> {
                val steps = card.value.toInt()
                val moved = updateSelf { it.copy(cash = it.cash + 100_000L, position = (it.position + steps) % GameCatalog.BOARD_TILES.size) }
                    .withLog("${player.name} dapat Rp 100 rb dan maju $steps petak!", LogTone.GOLD)
                resolveLanding(moved, playerIndex)
            }

            CardEffectType.RETREAT -> {
                if (player.characterId == "timun") {
                    updateSelf { it.copy(cash = it.cash + 30_000L) }
                        .withLog("Pasif Timun Mas: kebal mundur & dapat +Rp 30 rb!", LogTone.SKILL)
                        .copy(phase = MatchPhase.TURN_DONE)
                } else {
                    val steps = card.value.toInt()
                    val pos = (player.position - steps + GameCatalog.BOARD_TILES.size) % GameCatalog.BOARD_TILES.size
                    updateSelf { it.copy(position = pos) }
                        .withLog("${player.name} kena ${card.title}, mundur $steps petak.", LogTone.DANGER)
                        .copy(phase = MatchPhase.TURN_DONE)
                }
            }

            CardEffectType.PAY_POT -> chargePlayer(next, player.id, card.value, "pot", card.title)
                .let { it.copy(phase = if (it.phase == MatchPhase.GAME_OVER) MatchPhase.GAME_OVER else MatchPhase.TURN_DONE) }

            CardEffectType.TAKE_POT -> {
                val payout = max(100_000L, next.potAmount)
                updateSelf { it.copy(cash = it.cash + payout) }.copy(potAmount = 60_000L, phase = MatchPhase.TURN_DONE)
                    .withLog("${player.name} memborong Pot Gotong Royong (+${formatRupiahShort(payout)})!", LogTone.GOLD)
            }

            CardEffectType.GRANT_FESTIVAL -> {
                val best = next.properties.entries
                    .filter { (idx, p) -> p.ownerId == player.id && GameCatalog.BOARD_TILES[idx].kind == TileKind.PROPERTY }
                    .maxByOrNull { GameCatalog.BOARD_TILES[it.key].basePrice }?.key
                if (best != null) {
                    val props = next.properties.toMutableMap()
                    props[best] = props[best]!!.copy(festivalRounds = 3)
                    next.copy(properties = props, phase = MatchPhase.TURN_DONE)
                        .withLog("Festival x2 menyala di ${GameCatalog.BOARD_TILES[best].name}!", LogTone.GOLD)
                } else {
                    updateSelf { it.copy(cash = it.cash + 80_000L) }.copy(phase = MatchPhase.TURN_DONE)
                        .withLog("${player.name} dapat bonus wisata +Rp 80 rb!", LogTone.GOLD)
                }
            }

            CardEffectType.GRANT_SIMPAN -> {
                val sCard = card.simpanCard ?: SimpanCardType.TAMENG
                updateSelf { if (it.simpanCards.size < 3) it.copy(simpanCards = it.simpanCards + sCard) else it }
                    .withLog("${player.name} menyimpan kartu ${sCard.title}.", LogTone.GOLD)
                    .copy(phase = MatchPhase.TURN_DONE)
            }

            CardEffectType.PAY_RIGHT -> {
                val target = next.players[(playerIndex + 1) % next.players.size]
                chargePlayer(next, player.id, card.value, target.id, card.title)
                    .let { it.copy(phase = if (it.phase == MatchPhase.GAME_OVER) MatchPhase.GAME_OVER else MatchPhase.TURN_DONE) }
            }

            CardEffectType.GO_HUB -> {
                val hubs = GameCatalog.BOARD_TILES.filter { it.kind == TileKind.HUB }.map { it.index }
                val targetHub = hubs.firstOrNull { it > player.position } ?: hubs.first()
                val sal = if (targetHub < player.position) GameCatalog.PASS_START_SALARY else 0L
                val moved = updateSelf { it.copy(position = targetHub, cash = it.cash + sal) }
                    .withLog("${player.name} mudik cepat ke ${GameCatalog.BOARD_TILES[targetHub].name}!")
                resolveLanding(moved, playerIndex)
            }

            CardEffectType.DICE_CAP -> updateSelf { it.copy(diceCapNext = card.value.toInt()) }
                .withLog("${player.name}: dadu berikutnya maks 6 langkah.", LogTone.DANGER)
                .copy(phase = MatchPhase.TURN_DONE)
        }
    }

    fun resolveLanding(state: GameState, playerIndex: Int, rng: Random = Random): GameState {
        if (state.phase == MatchPhase.GAME_OVER) return state
        var next = state
        val player = next.players[playerIndex]
        val tile = GameCatalog.BOARD_TILES[player.position]

        fun updateSelf(transform: (PlayerState) -> PlayerState): GameState =
            next.copy(players = next.players.mapIndexed { i, p -> if (i == playerIndex) transform(p) else p })

        when (tile.kind) {
            TileKind.START -> return updateSelf { it.copy(cash = it.cash + 50_000L) }
                .withLog("${player.name} mendarat tepat di Gerbang Nusantara (+Rp 50 rb!).", LogTone.GOLD)
                .copy(phase = MatchPhase.TURN_DONE)

            TileKind.JAIL -> return updateSelf { it.copy(jailTurns = 2, consecutiveDoubles = 0) }
                .withLog("${player.name} mampir di Pos Ronda (istirahat maks 2 giliran).", LogTone.DANGER)
                .copy(phase = MatchPhase.TURN_DONE)

            TileKind.POT -> {
                val mult = if (player.characterId == "garuda") 1.25 else 1.0
                val payout = (next.potAmount * mult).roundToLong()
                return updateSelf { it.copy(cash = it.cash + payout) }
                    .copy(potAmount = 60_000L, phase = MatchPhase.TURN_DONE)
                    .withLog("${player.name} mengambil seluruh Pot Gotong Royong (+${formatRupiahShort(payout)})!", LogTone.GOLD)
            }

            TileKind.TAX -> {
                var fee = min(GameCatalog.TAX_FLAT, (player.cash * 0.1).roundToLong())
                if (player.characterId == "cili") {
                    fee = (fee * (1.0 - (0.25 + (player.characterLevel - 1) * 0.05))).roundToLong()
                }
                next = chargePlayer(next, player.id, fee, "pot", "Pajak Daerah")
                return next.copy(phase = if (next.phase == MatchPhase.GAME_OVER) MatchPhase.GAME_OVER else MatchPhase.TURN_DONE)
            }

            TileKind.REZEKI -> return applyCard(next, playerIndex, GameCatalog.REZEKI_CARDS.random(rng))
            TileKind.TAKDIR -> return applyCard(next, playerIndex, GameCatalog.TAKDIR_CARDS.random(rng))

            TileKind.TOL_LAUT -> {
                val suggested = GameCatalog.BOARD_TILES.firstOrNull { it.kind == TileKind.PROPERTY && it.index !in next.properties }?.index ?: 0
                return next.copy(
                    phase = MatchPhase.AWAITING_DECISION,
                    pendingDecision = PendingDecision(
                        DecisionType.TOL_LAUT,
                        suggested,
                        0L,
                        "Berlayar lewat Tol Laut langsung menuju ${GameCatalog.BOARD_TILES[suggested].name}?",
                    ),
                ).withLog("${player.name} tiba di Tol Laut!", LogTone.GOLD)
            }

            TileKind.FESTIVAL -> {
                val best = next.properties.entries
                    .filter { (i, p) -> p.ownerId == player.id && GameCatalog.BOARD_TILES[i].kind == TileKind.PROPERTY }
                    .maxByOrNull { GameCatalog.BOARD_TILES[it.key].basePrice }?.key
                return if (best == null) {
                    next.withLog("${player.name} singgah di Festival Nusantara (belum ada properti).").copy(phase = MatchPhase.TURN_DONE)
                } else {
                    next.copy(
                        phase = MatchPhase.AWAITING_DECISION,
                        pendingDecision = PendingDecision(
                            DecisionType.FESTIVAL,
                            best,
                            0L,
                            "Nyalakan Festival sewa x2 selama 3 ronde di ${GameCatalog.BOARD_TILES[best].name}?",
                        ),
                    )
                }
            }

            TileKind.PROPERTY, TileKind.HUB -> {
                val prop = next.properties[tile.index]
                if (prop == null) {
                    val cost = landBuyCost(tile.index, player)
                    return if (player.cash >= cost) {
                        next.copy(
                            phase = MatchPhase.AWAITING_DECISION,
                            pendingDecision = PendingDecision(
                                DecisionType.BUY,
                                tile.index,
                                cost,
                                "Beli ${tile.name} (${tile.regionLabel}) seharga ${formatRupiahShort(cost)}?",
                            ),
                        )
                    } else {
                        next.withLog("${player.name} singgah di ${tile.name}, kas belum cukup beli.").copy(phase = MatchPhase.TURN_DONE)
                    }
                }

                if (prop.ownerId == player.id) {
                    if (tile.kind == TileKind.PROPERTY && prop.level < 4) {
                        val cost = upgradeCost(tile.index, prop.level, player)
                        if (player.cash >= cost) {
                            return next.copy(
                                phase = MatchPhase.AWAITING_DECISION,
                                pendingDecision = PendingDecision(
                                    DecisionType.UPGRADE,
                                    tile.index,
                                    cost,
                                    "Upgrade ${tile.name} ke ${GameCatalog.LEVEL_LABELS[prop.level + 1]} (${formatRupiahShort(cost)})?",
                                ),
                            )
                        }
                    }
                    return next.withLog("${player.name} singgah di properti sendiri (${tile.name}).").copy(phase = MatchPhase.TURN_DONE)
                }

                val rent = calculateRent(next, tile.index, player)
                val owner = next.players.firstOrNull { it.id == prop.ownerId }
                if (player.freeRentShield || SimpanCardType.TAMENG in player.simpanCards) {
                    val usedCard = !player.freeRentShield
                    next = updateSelf { p ->
                        val cards = p.simpanCards.toMutableList()
                        if (usedCard) cards.remove(SimpanCardType.TAMENG)
                        p.copy(freeRentShield = false, simpanCards = cards)
                    }.withLog("${player.name} memakai Tameng Bebas Sewa di ${tile.name}! Hemat ${formatRupiahShort(rent)}.", LogTone.SKILL)
                } else if (rent > 0L && owner != null) {
                    next = chargePlayer(next, player.id, rent, owner.id, "sewa ${tile.name}")
                }
                if (next.phase == MatchPhase.GAME_OVER) return next

                val updated = next.players[playerIndex]
                if (!updated.bankrupt && tile.kind == TileKind.PROPERTY && prop.level < 4) {
                    var takeCost = propertyTotalValue(tile.index, prop.level) * 2
                    if (updated.characterId == "gendru") {
                        takeCost = (takeCost * (1.0 - (0.20 + (updated.characterLevel - 1) * 0.04))).roundToLong()
                    }
                    if (updated.cash >= takeCost) {
                        return next.copy(
                            phase = MatchPhase.AWAITING_DECISION,
                            pendingDecision = PendingDecision(
                                DecisionType.TAKEOVER,
                                tile.index,
                                takeCost,
                                "Ambil Alih ${tile.name} dari ${owner?.name ?: "lawan"} (${formatRupiahShort(takeCost)})?",
                            ),
                        )
                    }
                }
                return next.copy(phase = MatchPhase.TURN_DONE)
            }
        }
    }

    fun rollDiceAndMove(state: GameState, forcedDice: Pair<Int, Int>? = null, rng: Random = Random): GameState {
        if (state.phase != MatchPhase.READY_TO_ROLL) return state
        var next = state.copy(lastCard = null)
        val idx = next.turnIndex
        val p0 = next.players[idx]
        if (p0.bankrupt) return endTurn(next)

        // Yul passive 3% interest
        if (p0.characterId == "yul") {
            val interest = min(75_000L, (p0.cash * 0.03).roundToLong())
            if (interest > 0L) {
                next = next.copy(
                    players = next.players.mapIndexed { i, p -> if (i == idx) p.copy(cash = p.cash + interest) else p },
                ).withLog("Pasif Kantong Ajaib ${p0.name}: +${formatRupiahShort(interest)}.", LogTone.SKILL)
            }
        }

        var d1 = forcedDice?.first ?: rng.nextInt(1, 7)
        var d2 = forcedDice?.second ?: rng.nextInt(1, 7)
        val active = next.players[idx]
        if (active.diceCapNext != null && d1 + d2 > active.diceCapNext) {
            d1 = min(3, d1)
            d2 = min(3, d2)
        }
        val total = d1 + d2
        val isDouble = d1 == d2

        if (active.jailTurns > 0) {
            when {
                isDouble -> {
                    next = next.copy(
                        players = next.players.mapIndexed { i, p -> if (i == idx) p.copy(jailTurns = 0, diceCapNext = null) else p },
                        lastDice = d1 to d2,
                        rolledDoubles = false,
                    ).withLog("${active.name} dapat dadu kembar ($d1+$d2) & bebas dari Pos Ronda!", LogTone.GOLD)
                }
                SimpanCardType.BEBAS_RONDA in active.simpanCards -> {
                    next = next.copy(
                        players = next.players.mapIndexed { i, p ->
                            if (i == idx) {
                                val cards = p.simpanCards.toMutableList().apply { remove(SimpanCardType.BEBAS_RONDA) }
                                p.copy(jailTurns = 0, simpanCards = cards, diceCapNext = null)
                            } else p
                        },
                        lastDice = d1 to d2,
                        rolledDoubles = false,
                    ).withLog("${active.name} memakai Kartu Bebas Pos Ronda!", LogTone.SKILL)
                }
                active.jailTurns == 1 -> {
                    next = chargePlayer(next, active.id, GameCatalog.JAIL_BAIL, "pot", "denda keluar Pos Ronda")
                    if (next.phase == MatchPhase.GAME_OVER) return next
                    next = next.copy(
                        players = next.players.mapIndexed { i, p -> if (i == idx) p.copy(jailTurns = 0, diceCapNext = null) else p },
                        lastDice = d1 to d2,
                        rolledDoubles = false,
                    )
                }
                else -> {
                    return next.copy(
                        players = next.players.mapIndexed { i, p -> if (i == idx) p.copy(jailTurns = p.jailTurns - 1, diceCapNext = null) else p },
                        lastDice = d1 to d2,
                        rolledDoubles = false,
                        phase = MatchPhase.TURN_DONE,
                    ).withLog("${active.name} lempar $d1+$d2, masih berjaga di Pos Ronda.")
                }
            }
        }

        val cur = next.players[idx]
        val doublesCount = if (isDouble) cur.consecutiveDoubles + 1 else 0
        if (doublesCount >= 3) {
            return next.copy(
                players = next.players.mapIndexed { i, p ->
                    if (i == idx) p.copy(position = 8, jailTurns = 2, consecutiveDoubles = 0, diceCapNext = null) else p
                },
                lastDice = d1 to d2,
                rolledDoubles = false,
                phase = MatchPhase.TURN_DONE,
            ).withLog("${cur.name} dadu kembar 3x berturut-turut! Masuk Pos Ronda.", LogTone.DANGER)
        }

        val oldPos = cur.position
        val newPos = (oldPos + total) % GameCatalog.BOARD_TILES.size
        val passedStart = oldPos + total >= GameCatalog.BOARD_TILES.size
        var salary = 0L
        if (passedStart) {
            salary = GameCatalog.PASS_START_SALARY
            if (cur.characterId == "laras") salary = (salary * (1.15 + (cur.characterLevel - 1) * 0.05)).roundToLong()
            else if (cur.characterId == "garuda") salary = (salary * (1.20 + (cur.characterLevel - 1) * 0.05)).roundToLong()
        }
        val pociBonus = if (cur.characterId == "poci" && total % 2 == 1) 45_000L + (cur.characterLevel - 1) * 10_000L else 0L

        next = next.copy(
            players = next.players.mapIndexed { i, p ->
                if (i == idx) p.copy(
                    position = newPos,
                    cash = p.cash + salary + pociBonus,
                    consecutiveDoubles = doublesCount,
                    diceCapNext = null,
                ) else p
            },
            lastDice = d1 to d2,
            rolledDoubles = isDouble,
        ).withLog(
            buildString {
                append("${cur.name} lempar [$d1 + $d2 = $total] ke ${GameCatalog.BOARD_TILES[newPos].name}.")
                if (passedStart) append(" Gaji Start +${formatRupiahShort(salary)}!")
                if (pociBonus > 0L) append(" Lompat Hoki +${formatRupiahShort(pociBonus)}!")
            },
            if (passedStart) LogTone.GOLD else LogTone.INFO,
        )

        return resolveLanding(next, idx, rng)
    }

    fun resolveDecision(state: GameState, accept: Boolean, rng: Random = Random): GameState {
        val dec = state.pendingDecision ?: return state
        if (state.phase != MatchPhase.AWAITING_DECISION) return state
        val idx = state.turnIndex
        val player = state.players[idx]

        if (!accept) {
            return state.copy(pendingDecision = null, phase = MatchPhase.TURN_DONE)
                .withLog("${player.name} melewati aksi di ${GameCatalog.BOARD_TILES[dec.tileIndex].name}.")
        }

        return when (dec.type) {
            DecisionType.BUY -> {
                if (player.cash < dec.cost) return state.copy(pendingDecision = null, phase = MatchPhase.TURN_DONE)
                val props = state.properties + (dec.tileIndex to PropertyState(player.id, 0, 0))
                checkWin(
                    state.copy(
                        players = state.players.mapIndexed { i, p -> if (i == idx) p.copy(cash = p.cash - dec.cost, upgradeDiscountActive = false) else p },
                        properties = props,
                        pendingDecision = null,
                        phase = MatchPhase.TURN_DONE,
                    ).withLog("${player.name} membeli ${GameCatalog.BOARD_TILES[dec.tileIndex].name} (${formatRupiahShort(dec.cost)})!", LogTone.GOLD),
                )
            }

            DecisionType.UPGRADE -> {
                val cur = state.properties[dec.tileIndex] ?: return state.copy(pendingDecision = null, phase = MatchPhase.TURN_DONE)
                if (cur.level >= 4 || player.cash < dec.cost) return state.copy(pendingDecision = null, phase = MatchPhase.TURN_DONE)
                val nextLv = cur.level + 1
                state.copy(
                    players = state.players.mapIndexed { i, p -> if (i == idx) p.copy(cash = p.cash - dec.cost, upgradeDiscountActive = false) else p },
                    properties = state.properties + (dec.tileIndex to cur.copy(level = nextLv)),
                    pendingDecision = null,
                    phase = MatchPhase.TURN_DONE,
                ).withLog("${player.name} membangun ${GameCatalog.LEVEL_LABELS[nextLv]} di ${GameCatalog.BOARD_TILES[dec.tileIndex].name}!", LogTone.GOLD)
            }

            DecisionType.TAKEOVER -> {
                val cur = state.properties[dec.tileIndex] ?: return state.copy(pendingDecision = null, phase = MatchPhase.TURN_DONE)
                if (player.cash < dec.cost) return state.copy(pendingDecision = null, phase = MatchPhase.TURN_DONE)
                val oldOwner = cur.ownerId
                checkWin(
                    state.copy(
                        players = state.players.mapIndexed { i, p ->
                            when {
                                i == idx -> p.copy(cash = p.cash - dec.cost)
                                p.id == oldOwner -> p.copy(cash = p.cash + dec.cost)
                                else -> p
                            }
                        },
                        properties = state.properties + (dec.tileIndex to cur.copy(ownerId = player.id)),
                        pendingDecision = null,
                        phase = MatchPhase.TURN_DONE,
                    ).withLog("${player.name} MENGAMBIL ALIH ${GameCatalog.BOARD_TILES[dec.tileIndex].name}!", LogTone.GOLD),
                )
            }

            DecisionType.FESTIVAL -> {
                val cur = state.properties[dec.tileIndex]
                if (cur == null || cur.ownerId != player.id) return state.copy(pendingDecision = null, phase = MatchPhase.TURN_DONE)
                state.copy(
                    properties = state.properties + (dec.tileIndex to cur.copy(festivalRounds = 3)),
                    pendingDecision = null,
                    phase = MatchPhase.TURN_DONE,
                ).withLog("Festival x2 aktif di ${GameCatalog.BOARD_TILES[dec.tileIndex].name} selama 3 ronde!", LogTone.GOLD)
            }

            DecisionType.TOL_LAUT -> {
                val safeTarget = if (GameCatalog.BOARD_TILES[dec.tileIndex].kind == TileKind.TOL_LAUT) 0 else dec.tileIndex
                val moved = state.copy(
                    players = state.players.mapIndexed { i, p -> if (i == idx) p.copy(position = safeTarget) else p },
                    pendingDecision = null,
                ).withLog("${player.name} berlayar lewat Tol Laut ke ${GameCatalog.BOARD_TILES[safeTarget].name}!", LogTone.GOLD)
                resolveLanding(moved, idx, rng)
            }
        }
    }

    fun activateSkill(state: GameState, rng: Random = Random): GameState {
        if (state.phase == MatchPhase.GAME_OVER) return state
        val idx = state.turnIndex
        val player = state.players[idx]
        if (player.bankrupt || player.skillCooldown > 0) return state

        val charDef = GameCatalog.characterById(player.characterId)
        val cd = max(2, charDef.baseCooldown - if (player.characterLevel >= 5) 1 else 0)

        fun setCd(s: GameState = state, mutate: (PlayerState) -> PlayerState = { it }): GameState =
            s.copy(players = s.players.mapIndexed { i, p -> if (i == idx) mutate(p.copy(skillCooldown = cd)) else p })

        return when (player.characterId) {
            "cili" -> {
                val target = GameCatalog.BOARD_TILES.firstOrNull { it.index > player.position && it.kind == TileKind.PROPERTY && it.index !in state.properties }
                    ?: GameCatalog.BOARD_TILES.firstOrNull { it.kind == TileKind.PROPERTY && it.index !in state.properties }
                if (target == null) setCd { it.copy(cash = it.cash + 100_000L) }.withLog("Skill Lompat Cerdik: bonus +Rp 100 rb!", LogTone.SKILL)
                else resolveLanding(setCd { it.copy(position = target.index) }.withLog("Skill Lompat Cerdik! ${player.name} melompat ke ${target.name}.", LogTone.SKILL), idx, rng)
            }
            "aji" -> setCd { it.copy(upgradeDiscountActive = true) }.withLog("Skill Obral Bangun! Diskon 50% giliran ini.", LogTone.SKILL)
            "laras" -> setCd { it.copy(rentBoostRounds = 2) }.withLog("Skill Panggung Pesona! Sewa semua properti +50% (2R).", LogTone.SKILL)
            "poci" -> {
                val nextPos = (player.position + 2) % GameCatalog.BOARD_TILES.size
                resolveLanding(setCd { it.copy(freeRentShield = true, position = nextPos) }.withLog("Skill Lompat Kaget! Tameng sewa & maju 2 petak ke ${GameCatalog.BOARD_TILES[nextPos].name}.", LogTone.SKILL), idx, rng)
            }
            "daeng" -> {
                val hubs = GameCatalog.BOARD_TILES.filter { it.kind == TileKind.HUB }.map { it.index }
                val targetHub = hubs.firstOrNull { it > player.position } ?: hubs.first()
                resolveLanding(setCd { it.copy(position = targetHub) }.withLog("Skill Layar Terkembang ke ${GameCatalog.BOARD_TILES[targetHub].name}!", LogTone.SKILL), idx, rng)
            }
            "kirana", "melati" -> {
                val best = state.properties.entries
                    .filter { (k, v) -> v.ownerId == player.id && GameCatalog.BOARD_TILES[k].kind == TileKind.PROPERTY }
                    .maxByOrNull { GameCatalog.BOARD_TILES[it.key].basePrice }?.key
                val bonus = if (player.characterId == "melati") 60_000L else 0L
                if (best != null) {
                    setCd(state.copy(properties = state.properties + (best to state.properties[best]!!.copy(festivalRounds = 2)))) { it.copy(cash = it.cash + bonus) }
                        .withLog("Skill ${charDef.skillName}! Festival x2 di ${GameCatalog.BOARD_TILES[best].name}!", LogTone.SKILL)
                } else {
                    setCd { it.copy(cash = it.cash + 90_000L) }.withLog("Skill ${charDef.skillName}: modal +Rp 90 rb!", LogTone.SKILL)
                }
            }
            "lutung" -> {
                val up = state.properties.entries.firstOrNull { (k, v) -> v.ownerId == player.id && GameCatalog.BOARD_TILES[k].kind == TileKind.PROPERTY && v.level < 4 }?.key
                if (up != null) setCd(state.copy(properties = state.properties + (up to state.properties[up]!!.copy(level = state.properties[up]!!.level + 1))))
                    .withLog("Skill Berkah Rimba! ${GameCatalog.BOARD_TILES[up].name} naik level gratis!", LogTone.SKILL)
                else setCd { it.copy(cash = it.cash + 110_000L) }.withLog("Skill Berkah Rimba: +Rp 110 rb!", LogTone.SKILL)
            }
            "timun" -> {
                val bonus = 120_000L + (player.characterLevel - 1) * 25_000L
                setCd { it.copy(cash = it.cash + bonus, freeRentShield = true) }.withLog("Skill Biji Emas: +${formatRupiahShort(bonus)} & tameng sewa!", LogTone.SKILL)
            }
            "garuda" -> {
                val sal = (GameCatalog.PASS_START_SALARY * (1.20 + (player.characterLevel - 1) * 0.05)).roundToLong()
                setCd { it.copy(position = 0, cash = it.cash + sal) }.withLog("Skill Terbang Nusantara ke Start (+${formatRupiahShort(sal)})!", LogTone.SKILL)
            }
            "yul" -> {
                val pct = 0.06 + (player.characterLevel - 1) * 0.01
                var cur = setCd()
                cur.players.filter { it.id != player.id && !it.bankrupt }.forEach { opp ->
                    val steal = max(25_000L, (opp.cash * pct).roundToLong())
                    cur = chargePlayer(cur, opp.id, steal, player.id, "Skill Panen Koin Yul")
                }
                cur
            }
            "gendru" -> {
                val up = state.properties.entries.firstOrNull { (k, v) -> v.ownerId == player.id && GameCatalog.BOARD_TILES[k].kind == TileKind.PROPERTY && v.level < 4 }?.key
                if (up != null) setCd(state.copy(properties = state.properties + (up to state.properties[up]!!.copy(level = state.properties[up]!!.level + 1)))) { it.copy(freeRentShield = true) }
                    .withLog("Skill Benteng Beringin! Tameng + upgrade gratis ${GameCatalog.BOARD_TILES[up].name}!", LogTone.SKILL)
                else setCd { it.copy(freeRentShield = true) }.withLog("Skill Benteng Beringin! Tameng bebas sewa 1x.", LogTone.SKILL)
            }
            else -> setCd()
        }
    }

    fun useSimpanCard(state: GameState, card: SimpanCardType, rng: Random = Random): GameState {
        if (state.phase == MatchPhase.GAME_OVER) return state
        val idx = state.turnIndex
        val player = state.players[idx]
        if (card !in player.simpanCards) return state

        fun consume(mutate: (PlayerState) -> PlayerState): GameState = state.copy(
            players = state.players.mapIndexed { i, p ->
                if (i == idx) {
                    val rem = p.simpanCards.toMutableList().apply { remove(card) }
                    mutate(p.copy(simpanCards = rem))
                } else p
            },
        )

        return when (card) {
            SimpanCardType.TAMENG -> consume { it.copy(freeRentShield = true) }.withLog("${player.name} mengaktifkan Tameng Sakti!", LogTone.SKILL)
            SimpanCardType.BEBAS_RONDA -> consume { it.copy(jailTurns = 0) }.withLog("${player.name} bebas dari Pos Ronda!", LogTone.SKILL)
            SimpanCardType.DISKON_BANGUN -> consume { it.copy(upgradeDiscountActive = true) }.withLog("${player.name} memakai Diskon Bangun 50%!", LogTone.SKILL)
            SimpanCardType.DADU_EMAS -> if (state.phase == MatchPhase.READY_TO_ROLL) rollDiceAndMove(consume { it }, 3 to 3, rng) else state
        }
    }

    fun endTurn(state: GameState): GameState {
        if (state.phase == MatchPhase.GAME_OVER) return state
        val cur = state.players[state.turnIndex]
        if (state.rolledDoubles && !cur.bankrupt && cur.jailTurns == 0) {
            return state.copy(phase = MatchPhase.READY_TO_ROLL, rolledDoubles = false, pendingDecision = null)
                .withLog("Dadu kembar! ${cur.name} lempar lagi!", LogTone.GOLD)
        }

        var nextIdx = (state.turnIndex + 1) % state.players.size
        var wrapped = nextIdx <= state.turnIndex
        var guard = 0
        while (state.players[nextIdx].bankrupt && guard < state.players.size) {
            nextIdx = (nextIdx + 1) % state.players.size
            if (nextIdx == 0) wrapped = true
            guard += 1
        }

        val nextRound = if (wrapped) state.round + 1 else state.round
        val nextProps = if (wrapped) state.properties.mapValues { (_, v) -> v.copy(festivalRounds = max(0, v.festivalRounds - 1)) } else state.properties
        val nextPlayers = state.players.mapIndexed { i, p ->
            val base = if (i == state.turnIndex) p.copy(consecutiveDoubles = 0) else p
            if (wrapped) base.copy(skillCooldown = max(0, base.skillCooldown - 1), rentBoostRounds = max(0, base.rentBoostRounds - 1)) else base
        }

        val advanced = state.copy(
            round = nextRound,
            turnIndex = nextIdx,
            phase = MatchPhase.READY_TO_ROLL,
            rolledDoubles = false,
            pendingDecision = null,
            players = nextPlayers,
            properties = nextProps,
        )

        if (nextRound > state.maxRounds) {
            val richest = advanced.players.filter { !it.bankrupt }.maxByOrNull { netWorth(advanced, it.id) }
            if (richest != null) return finalizeMatch(advanced, richest.id, "Kekayaan Tertinggi Ronde ${state.maxRounds}")
        }
        return checkWin(advanced)
    }

    fun stepBot(state: GameState, rng: Random = Random): GameState {
        if (state.phase == MatchPhase.GAME_OVER) return state
        val bot = state.activePlayer
        if (!bot.isBot) return state

        return when (state.phase) {
            MatchPhase.READY_TO_ROLL -> {
                val skillProb = when (state.botDifficulty) {
                    BotDifficulty.JAGO -> 0.85
                    BotDifficulty.SEDANG -> 0.55
                    BotDifficulty.MUDAH -> 0.25
                }
                if (bot.skillCooldown == 0 && rng.nextDouble() < skillProb) {
                    val afterSkill = activateSkill(state, rng)
                    if (afterSkill.phase != MatchPhase.READY_TO_ROLL) return afterSkill
                    return rollDiceAndMove(afterSkill, rng = rng)
                }
                rollDiceAndMove(state, rng = rng)
            }
            MatchPhase.AWAITING_DECISION -> {
                val dec = state.pendingDecision ?: return endTurn(state)
                val reserve = when (state.botDifficulty) {
                    BotDifficulty.JAGO -> 180_000L
                    BotDifficulty.SEDANG -> 120_000L
                    BotDifficulty.MUDAH -> 50_000L
                }
                val accept = dec.type == DecisionType.FESTIVAL || dec.type == DecisionType.TOL_LAUT ||
                    bot.cash - dec.cost >= reserve || (dec.type == DecisionType.BUY && bot.cash >= dec.cost)
                resolveDecision(state, accept, rng)
            }
            MatchPhase.TURN_DONE -> endTurn(state)
            MatchPhase.GAME_OVER -> state
        }
    }
}
