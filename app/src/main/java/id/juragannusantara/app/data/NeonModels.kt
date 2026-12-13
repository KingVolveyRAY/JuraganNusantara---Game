package id.juragannusantara.app.data

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class PlayerProfile(
    val id: String,
    @SerialName("display_name") val displayName: String = "Juragan Muda",
    val coins: Int = 600,
    val diamonds: Int = 15,
    val xp: Int = 0,
    val level: Int = 1,
    val wins: Int = 0,
    @SerialName("matches_played") val matchesPlayed: Int = 0,
    @SerialName("active_character_id") val activeCharacterId: String = "cili",
    @SerialName("active_theme_id") val activeThemeId: String = "peta-nusantara",
    @SerialName("unlocked_characters") val unlockedCharacters: List<String> = listOf("cili", "aji", "laras", "poci"),
    @SerialName("character_levels") val characterLevels: Map<String, Int> = mapOf("cili" to 1, "aji" to 1, "laras" to 1, "poci" to 1),
    @SerialName("unlocked_themes") val unlockedThemes: List<String> = listOf("peta-nusantara", "bali-senja", "kemerdekaan-17"),
)

@Serializable
data class ProfileResponse(
    val player: PlayerProfile,
    val newLevel: Int? = null,
)

@Serializable
data class RoomPlayerSlot(
    val id: String,
    val name: String,
    val characterId: String = "cili",
    val isHost: Boolean = false,
)

@Serializable
data class RoomRecord(
    val code: String,
    @SerialName("host_name") val hostName: String = "Host Juragan",
    val mode: String = "cepat",
    @SerialName("theme_id") val themeId: String = "peta-nusantara",
    @SerialName("max_players") val maxPlayers: Int = 4,
    val status: String = "waiting",
    val players: List<RoomPlayerSlot> = emptyList(),
)

@Serializable
data class RoomsResponse(val rooms: List<RoomRecord> = emptyList())

@Serializable
data class SingleRoomResponse(val room: RoomRecord)

@Serializable
data class LeaderboardRow(
    val id: String,
    @SerialName("display_name") val displayName: String,
    val level: Int = 1,
    val wins: Int = 0,
    @SerialName("matches_played") val matchesPlayed: Int = 0,
    val coins: Int = 0,
    val diamonds: Int = 0,
    @SerialName("active_character_id") val activeCharacterId: String = "cili",
)

@Serializable
data class RecentMatchRow(
    val id: Int = 0,
    @SerialName("display_name") val displayName: String,
    val mode: String = "vs_bot",
    @SerialName("theme_id") val themeId: String = "peta-nusantara",
    @SerialName("character_id") val characterId: String = "cili",
    val placement: Int = 1,
    @SerialName("win_reason") val winReason: String = "",
    @SerialName("net_worth") val netWorth: Long = 0L,
    @SerialName("coins_earned") val coinsEarned: Int = 0,
    @SerialName("diamonds_earned") val diamondsEarned: Int = 0,
)

@Serializable
data class LeaderboardResponse(
    val leaderboard: List<LeaderboardRow> = emptyList(),
    val recentMatches: List<RecentMatchRow> = emptyList(),
)

@Serializable
data class SyncProfileRequest(val id: String, val displayName: String)

@Serializable
data class UpdateProfileRequest(
    val displayName: String? = null,
    val activeCharacterId: String? = null,
    val activeThemeId: String? = null,
)

@Serializable
data class CompleteMatchRequest(
    val playerId: String,
    val mode: String,
    val themeId: String,
    val characterId: String,
    val botDifficulty: String,
    val placement: Int,
    val winReason: String,
    val roundsPlayed: Int,
    val netWorth: Long,
    val islandMonopolyBonus: Boolean,
)

@Serializable
data class ShopCharacterRequest(val playerId: String, val characterId: String)

@Serializable
data class ShopThemeRequest(val playerId: String, val themeId: String)

@Serializable
data class CreateRoomRequest(
    val hostPlayerId: String,
    val hostName: String,
    val characterId: String,
    val mode: String,
    val themeId: String,
    val maxPlayers: Int,
)

@Serializable
data class JoinRoomRequest(
    val playerId: String,
    val playerName: String,
    val characterId: String,
)

@Serializable
data class ApiErrorBody(val error: String? = null)
