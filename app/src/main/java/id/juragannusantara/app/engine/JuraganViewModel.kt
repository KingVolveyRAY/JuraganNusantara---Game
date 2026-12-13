package id.juragannusantara.app.engine

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import id.juragannusantara.app.data.CompleteMatchRequest
import id.juragannusantara.app.data.CreateRoomRequest
import id.juragannusantara.app.data.GameCatalog
import id.juragannusantara.app.data.JoinRoomRequest
import id.juragannusantara.app.data.LeaderboardRow
import id.juragannusantara.app.data.NeonApiClient
import id.juragannusantara.app.data.PlayerProfile
import id.juragannusantara.app.data.ProfileStore
import id.juragannusantara.app.data.RecentMatchRow
import id.juragannusantara.app.data.RoomRecord
import id.juragannusantara.app.data.SimpanCardType
import id.juragannusantara.app.data.UpdateProfileRequest
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class CloudUiState(
    val loading: Boolean = false,
    val online: Boolean = false,
    val error: String? = null,
    val rooms: List<RoomRecord> = emptyList(),
    val leaderboard: List<LeaderboardRow> = emptyList(),
    val recentMatches: List<RecentMatchRow> = emptyList(),
    val activeRoom: RoomRecord? = null,
)

class JuraganViewModel(application: Application) : AndroidViewModel(application) {
    private val store = ProfileStore(application.applicationContext)
    private val api = NeonApiClient()

    private val _profile = MutableStateFlow(PlayerProfile(id = "juragan_local"))
    val profile: StateFlow<PlayerProfile> = _profile.asStateFlow()

    private val _darkMode = MutableStateFlow(true)
    val darkMode: StateFlow<Boolean> = _darkMode.asStateFlow()

    private val _previewThemeId = MutableStateFlow("peta-nusantara")
    val previewThemeId: StateFlow<String> = _previewThemeId.asStateFlow()

    private val _matchConfig = MutableStateFlow(MatchSetupConfig())
    val matchConfig: StateFlow<MatchSetupConfig> = _matchConfig.asStateFlow()

    private val _gameState = MutableStateFlow(GameEngine.createInitialState(MatchSetupConfig()))
    val gameState: StateFlow<GameState> = _gameState.asStateFlow()

    private val _diceAnimNonce = MutableStateFlow(0)
    val diceAnimNonce: StateFlow<Int> = _diceAnimNonce.asStateFlow()

    private val _fastBot = MutableStateFlow(false)
    val fastBot: StateFlow<Boolean> = _fastBot.asStateFlow()

    private val _cloud = MutableStateFlow(CloudUiState(loading = true))
    val cloud: StateFlow<CloudUiState> = _cloud.asStateFlow()

    private val _toastMessage = MutableStateFlow<String?>(null)
    val toastMessage: StateFlow<String?> = _toastMessage.asStateFlow()

    private val _busyItemId = MutableStateFlow<String?>(null)
    val busyItemId: StateFlow<String?> = _busyItemId.asStateFlow()

    private var botJob: Job? = null
    private var matchRewardSynced = false

    init {
        viewModelScope.launch {
            _darkMode.value = store.loadDarkMode()
            val local = store.loadProfile()
            _profile.value = local
            _previewThemeId.value = local.activeThemeId
            applyProfileToDefaultMatch(local)

            // Sync profile + cloud hub from live Neon Functions Postgres
            syncProfileCloud(local)
            refreshCloudHub()
        }
    }

    private fun applyProfileToDefaultMatch(p: PlayerProfile) {
        val cfg = MatchSetupConfig(
            mode = GameMode.VS_BOT,
            ruleVariant = RuleVariant.CEPAT,
            botDifficulty = BotDifficulty.SEDANG,
            themeId = p.activeThemeId,
            playerCount = 4,
            humanNames = listOf(p.displayName, "Pemain 2", "Pemain 3", "Pemain 4"),
            humanCharacters = listOf(p.activeCharacterId, "poci", "aji", "laras"),
            humanCharacterLevels = listOf(p.characterLevels[p.activeCharacterId] ?: 1, 1, 1, 1),
        )
        _matchConfig.value = cfg
        _gameState.value = GameEngine.createInitialState(cfg)
    }

    private suspend fun syncProfileCloud(local: PlayerProfile) {
        runCatching {
            val remote = api.syncProfile(local.id, local.displayName)
            _profile.value = remote
            _previewThemeId.value = remote.activeThemeId
            store.saveProfile(remote)
            _cloud.update { it.copy(online = true, error = null) }
        }.onFailure {
            _cloud.update { it.copy(online = false) }
        }
    }

    fun clearToast() {
        _toastMessage.value = null
    }

    fun showToast(message: String) {
        _toastMessage.value = message
    }

    fun toggleDarkMode() {
        val next = !_darkMode.value
        _darkMode.value = next
        viewModelScope.launch { store.saveDarkMode(next) }
    }

    fun setPreviewTheme(themeId: String) {
        _previewThemeId.value = themeId
    }

    fun toggleFastBot() {
        _fastBot.value = !_fastBot.value
    }

    fun startNewMatch(config: MatchSetupConfig) {
        botJob?.cancel()
        matchRewardSynced = false
        _matchConfig.value = config
        _previewThemeId.value = config.themeId
        _gameState.value = GameEngine.createInitialState(config)
        showToast("Match dimulai! Modal awal Rp 1.500.000 per pemain.")
        scheduleBotIfNeeded()
    }

    fun quickRematch() {
        startNewMatch(_matchConfig.value.copy(themeId = _profile.value.activeThemeId))
    }

    fun rollDice() {
        val cur = _gameState.value
        if (cur.phase != MatchPhase.READY_TO_ROLL || cur.activePlayer.isBot) return
        _diceAnimNonce.update { it + 1 }
        val next = GameEngine.rollDiceAndMove(cur)
        _gameState.value = next
        handlePostStateUpdate(next)
    }

    fun resolveDecision(accept: Boolean) {
        val cur = _gameState.value
        if (cur.phase != MatchPhase.AWAITING_DECISION || cur.activePlayer.isBot) return
        val next = GameEngine.resolveDecision(cur, accept)
        _gameState.value = next
        handlePostStateUpdate(next)
    }

    fun activateSkill() {
        val cur = _gameState.value
        if (cur.activePlayer.isBot || cur.activePlayer.skillCooldown > 0) return
        val next = GameEngine.activateSkill(cur)
        _gameState.value = next
        handlePostStateUpdate(next)
    }

    fun useSimpanCard(card: SimpanCardType) {
        val cur = _gameState.value
        if (cur.activePlayer.isBot) return
        if (card == SimpanCardType.DADU_EMAS) _diceAnimNonce.update { it + 1 }
        val next = GameEngine.useSimpanCard(cur, card)
        _gameState.value = next
        handlePostStateUpdate(next)
    }

    fun endTurn() {
        val cur = _gameState.value
        if (cur.activePlayer.isBot) return
        val next = GameEngine.endTurn(cur)
        _gameState.value = next
        handlePostStateUpdate(next)
    }

    private fun handlePostStateUpdate(state: GameState) {
        if (state.phase == MatchPhase.GAME_OVER) {
            botJob?.cancel()
            recordMatchCompletion(state)
            return
        }
        scheduleBotIfNeeded()
    }

    private fun scheduleBotIfNeeded() {
        botJob?.cancel()
        val cur = _gameState.value
        if (cur.phase == MatchPhase.GAME_OVER || !cur.activePlayer.isBot) return
        botJob = viewModelScope.launch {
            while (true) {
                val snap = _gameState.value
                if (snap.phase == MatchPhase.GAME_OVER || !snap.activePlayer.isBot) break
                delay(if (_fastBot.value) 340L else 820L)
                val latest = _gameState.value
                if (latest.phase == MatchPhase.GAME_OVER || !latest.activePlayer.isBot) break
                if (latest.phase == MatchPhase.READY_TO_ROLL) {
                    _diceAnimNonce.update { it + 1 }
                }
                val next = GameEngine.stepBot(latest)
                _gameState.value = next
                if (next.phase == MatchPhase.GAME_OVER) {
                    recordMatchCompletion(next)
                    break
                }
            }
        }
    }

    private fun recordMatchCompletion(state: GameState) {
        if (matchRewardSynced) return
        matchRewardSynced = true
        val humanRank = state.rankings.firstOrNull { it.playerId == "p1" } ?: state.rankings.firstOrNull() ?: return
        val islandBonus = state.winReason?.contains("Kuasai") == true
        val curProfile = _profile.value

        viewModelScope.launch {
            runCatching {
                api.completeMatch(
                    CompleteMatchRequest(
                        playerId = curProfile.id,
                        mode = state.mode.apiKey,
                        themeId = state.themeId,
                        characterId = humanRank.characterId,
                        botDifficulty = state.botDifficulty.apiKey,
                        placement = humanRank.placement,
                        winReason = state.winReason ?: "Selesai",
                        roundsPlayed = state.round,
                        netWorth = humanRank.netWorth,
                        islandMonopolyBonus = islandBonus,
                    ),
                )
            }.onSuccess { updated ->
                _profile.value = updated
                store.saveProfile(updated)
                showToast("Hadiah Juara #${humanRank.placement} (+${humanRank.coinsReward} Koin, +${humanRank.diamondsReward} Diamond) tersimpan ke Neon Cloud!")
                refreshCloudHub()
            }.onFailure {
                // Offline fallback saves locally to Android DataStore
                val nextXp = curProfile.xp + humanRank.xpReward
                val localUpd = curProfile.copy(
                    coins = curProfile.coins + humanRank.coinsReward,
                    diamonds = curProfile.diamonds + humanRank.diamondsReward,
                    xp = nextXp,
                    level = maxOf(1, nextXp / 300 + 1),
                    wins = curProfile.wins + if (humanRank.placement == 1) 1 else 0,
                    matchesPlayed = curProfile.matchesPlayed + 1,
                )
                _profile.value = localUpd
                store.saveProfile(localUpd)
                showToast("Hadiah Juara #${humanRank.placement} (+${humanRank.coinsReward} Koin, +${humanRank.diamondsReward} Diamond) disimpan offline!")
            }
        }
    }

    fun updateDisplayName(newName: String) {
        val clean = newName.trim().take(24)
        if (clean.length < 2) {
            showToast("Nama Juragan minimal 2 karakter.")
            return
        }
        val cur = _profile.value
        val optimistic = cur.copy(displayName = clean)
        _profile.value = optimistic
        viewModelScope.launch {
            store.saveProfile(optimistic)
            runCatching { api.updateProfile(cur.id, UpdateProfileRequest(displayName = clean)) }
                .onSuccess { remote ->
                    _profile.value = remote
                    store.saveProfile(remote)
                    showToast("Profil diperbarui di Neon Postgres!")
                    refreshCloudHub()
                }
                .onFailure {
                    showToast("Profil disimpan lokal (mode offline).")
                }
        }
    }

    fun equipCharacter(characterId: String) {
        val cur = _profile.value
        if (characterId !in cur.unlockedCharacters) return
        val optimistic = cur.copy(activeCharacterId = characterId)
        _profile.value = optimistic
        _matchConfig.update {
            it.copy(
                humanCharacters = listOf(characterId) + it.humanCharacters.drop(1),
                humanCharacterLevels = listOf(cur.characterLevels[characterId] ?: 1) + it.humanCharacterLevels.drop(1),
            )
        }
        viewModelScope.launch {
            store.saveProfile(optimistic)
            runCatching { api.updateProfile(cur.id, UpdateProfileRequest(activeCharacterId = characterId)) }
                .onSuccess { remote ->
                    _profile.value = remote
                    store.saveProfile(remote)
                }
            showToast("${GameCatalog.characterById(characterId).name} dipilih sebagai jagoanmu!")
        }
    }

    fun unlockCharacter(characterId: String) {
        val charDef = GameCatalog.characterById(characterId)
        val cur = _profile.value
        if (characterId in cur.unlockedCharacters) return
        if (cur.coins < charDef.priceCoins || cur.diamonds < charDef.priceDiamonds) {
            showToast("Koin atau Diamond belum cukup! Mainkan match untuk grinding hadiah.")
            return
        }
        _busyItemId.value = characterId
        viewModelScope.launch {
            runCatching { api.unlockCharacter(cur.id, characterId) }
                .onSuccess { remote ->
                    _profile.value = remote
                    store.saveProfile(remote)
                    showToast("${charDef.name} berhasil dibuka di Neon Cloud!")
                }
                .onFailure {
                    val localUpd = cur.copy(
                        coins = cur.coins - charDef.priceCoins,
                        diamonds = cur.diamonds - charDef.priceDiamonds,
                        unlockedCharacters = cur.unlockedCharacters + characterId,
                        characterLevels = cur.characterLevels + (characterId to 1),
                        activeCharacterId = characterId,
                    )
                    _profile.value = localUpd
                    store.saveProfile(localUpd)
                    showToast("${charDef.name} berhasil dibuka!")
                }
            _busyItemId.value = null
        }
    }

    fun upgradeCharacter(characterId: String) {
        val cur = _profile.value
        val curLv = cur.characterLevels[characterId] ?: 1
        val cost = GameCatalog.UPGRADE_COSTS[curLv + 1]
        if (cost == null) {
            showToast("Karakter sudah mencapai Level Maksimal (Lv 5)!")
            return
        }
        if (cur.coins < cost.first || cur.diamonds < cost.second) {
            showToast("Koin atau Diamond belum cukup untuk upgrade ke Lv ${curLv + 1}.")
            return
        }
        _busyItemId.value = characterId
        viewModelScope.launch {
            runCatching { api.upgradeCharacter(cur.id, characterId) }
                .onSuccess { remote ->
                    _profile.value = remote
                    store.saveProfile(remote)
                    showToast("Power-up naik ke Level ${curLv + 1}!")
                }
                .onFailure {
                    val localUpd = cur.copy(
                        coins = cur.coins - cost.first,
                        diamonds = cur.diamonds - cost.second,
                        characterLevels = cur.characterLevels + (characterId to curLv + 1),
                    )
                    _profile.value = localUpd
                    store.saveProfile(localUpd)
                    showToast("Power-up naik ke Level ${curLv + 1}!")
                }
            _busyItemId.value = null
        }
    }

    fun equipTheme(themeId: String) {
        val cur = _profile.value
        if (themeId !in cur.unlockedThemes) return
        val optimistic = cur.copy(activeThemeId = themeId)
        _profile.value = optimistic
        _previewThemeId.value = themeId
        _gameState.update { it.copy(themeId = themeId) }
        viewModelScope.launch {
            store.saveProfile(optimistic)
            runCatching { api.updateProfile(cur.id, UpdateProfileRequest(activeThemeId = themeId)) }
                .onSuccess { remote ->
                    _profile.value = remote
                    store.saveProfile(remote)
                }
            showToast("Tema ${GameCatalog.themeById(themeId).name} aktif di Papan 3D!")
        }
    }

    fun unlockTheme(themeId: String) {
        val theme = GameCatalog.themeById(themeId)
        val cur = _profile.value
        if (themeId in cur.unlockedThemes) return
        if (cur.coins < theme.priceCoins || cur.diamonds < theme.priceDiamonds) {
            showToast("Koin atau Diamond belum cukup untuk membuka tema ${theme.name}.")
            return
        }
        _busyItemId.value = themeId
        viewModelScope.launch {
            runCatching { api.unlockTheme(cur.id, themeId) }
                .onSuccess { remote ->
                    _profile.value = remote
                    store.saveProfile(remote)
                    _previewThemeId.value = themeId
                    _gameState.update { it.copy(themeId = themeId) }
                    showToast("Tema ${theme.name} terbuka dan langsung aktif!")
                }
                .onFailure {
                    val localUpd = cur.copy(
                        coins = cur.coins - theme.priceCoins,
                        diamonds = cur.diamonds - theme.priceDiamonds,
                        unlockedThemes = cur.unlockedThemes + themeId,
                        activeThemeId = themeId,
                    )
                    _profile.value = localUpd
                    store.saveProfile(localUpd)
                    _previewThemeId.value = themeId
                    _gameState.update { it.copy(themeId = themeId) }
                    showToast("Tema ${theme.name} terbuka dan langsung aktif!")
                }
            _busyItemId.value = null
        }
    }

    fun refreshCloudHub() {
        viewModelScope.launch {
            _cloud.update { it.copy(loading = true, error = null) }
            runCatching {
                val rooms = api.fetchRooms()
                val lb = api.fetchLeaderboard()
                _cloud.update {
                    it.copy(
                        loading = false,
                        online = true,
                        error = null,
                        rooms = rooms,
                        leaderboard = lb.leaderboard,
                        recentMatches = lb.recentMatches,
                    )
                }
            }.onFailure {
                _cloud.update {
                    it.copy(
                        loading = false,
                        online = false,
                        error = "Tidak tersambung ke internet/Neon Cloud. Mode Vs Bot & Mabar Lokal tetap berjalan 100% normal!",
                    )
                }
            }
        }
    }

    fun createOnlineRoom() {
        val cur = _profile.value
        viewModelScope.launch {
            _cloud.update { it.copy(loading = true) }
            runCatching {
                api.createRoom(
                    CreateRoomRequest(
                        hostPlayerId = cur.id,
                        hostName = cur.displayName,
                        characterId = cur.activeCharacterId,
                        mode = "cepat",
                        themeId = cur.activeThemeId,
                        maxPlayers = 4,
                    ),
                )
            }.onSuccess { room ->
                _cloud.update { it.copy(loading = false, online = true, activeRoom = room) }
                showToast("Room Mabar ${room.code} dibuat! Bagikan kode ke WhatsApp temanmu.")
                refreshCloudHub()
            }.onFailure { err ->
                _cloud.update { it.copy(loading = false) }
                showToast(err.message ?: "Gagal membuat room online. Periksa koneksi internet.")
            }
        }
    }

    fun joinOnlineRoom(code: String) {
        val clean = code.trim().uppercase()
        if (clean.length < 4) {
            showToast("Masukkan kode room 6 karakter yang valid.")
            return
        }
        val cur = _profile.value
        viewModelScope.launch {
            _cloud.update { it.copy(loading = true) }
            runCatching {
                api.joinRoom(
                    clean,
                    JoinRoomRequest(
                        playerId = cur.id,
                        playerName = cur.displayName,
                        characterId = cur.activeCharacterId,
                    ),
                )
            }.onSuccess { room ->
                _cloud.update { it.copy(loading = false, online = true, activeRoom = room) }
                showToast("Berhasil bergabung ke Room ${room.code}!")
                refreshCloudHub()
            }.onFailure { err ->
                _cloud.update { it.copy(loading = false) }
                showToast(err.message ?: "Kode room tidak ditemukan atau penuh.")
            }
        }
    }

    fun launchRoomIntoArena(room: RoomRecord) {
        val names = room.players.map { it.name }
        val chars = room.players.map { it.characterId }
        val count = maxOf(2, minOf(4, if (room.players.size < 2) 4 else room.players.size))
        startNewMatch(
            MatchSetupConfig(
                mode = if (room.players.size >= 2) GameMode.MABAR_LOKAL else GameMode.VS_BOT,
                ruleVariant = if (room.mode == "klasik") RuleVariant.KLASIK else RuleVariant.CEPAT,
                botDifficulty = BotDifficulty.SEDANG,
                themeId = room.themeId,
                playerCount = count,
                humanNames = names + listOf("Pemain 2", "Pemain 3", "Pemain 4"),
                humanCharacters = chars + listOf("poci", "aji", "laras"),
            ),
        )
    }
}
