package id.juragannusantara.app.data

import id.juragannusantara.app.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

class NeonApiClient(
    private val baseUrl: String = BuildConfig.NEON_API_BASE_URL,
    private val clientToken: String = BuildConfig.NEON_CLIENT_TOKEN,
) {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        explicitNulls = false
    }

    private suspend inline fun <reified Res> request(
        path: String,
        method: String = "GET",
        bodyJson: String? = null,
    ): Res = withContext(Dispatchers.IO) {
        val url = URL("$baseUrl$path")
        val conn = (url.openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = 9_000
            readTimeout = 12_000
            setRequestProperty("Content-Type", "application/json; charset=utf-8")
            setRequestProperty("Accept", "application/json")
            setRequestProperty("x-juragan-client", clientToken)
            if (bodyJson != null) {
                doOutput = true
            }
        }
        try {
            if (bodyJson != null) {
                OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { writer ->
                    writer.write(bodyJson)
                    writer.flush()
                }
            }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val text = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() } ?: "{}"
            if (code !in 200..299) {
                val err = runCatching { json.decodeFromString<ApiErrorBody>(text).error }.getOrNull()
                throw IllegalStateException(err ?: "Gagal menghubungi server Neon (HTTP $code)")
            }
            json.decodeFromString<Res>(text)
        } finally {
            conn.disconnect()
        }
    }

    suspend fun syncProfile(id: String, displayName: String): PlayerProfile {
        val res = request<ProfileResponse>(
            path = "/profile/sync",
            method = "POST",
            bodyJson = json.encodeToString(SyncProfileRequest(id, displayName)),
        )
        return res.player
    }

    suspend fun updateProfile(id: String, req: UpdateProfileRequest): PlayerProfile {
        val res = request<ProfileResponse>(
            path = "/profile/$id",
            method = "PATCH",
            bodyJson = json.encodeToString(req),
        )
        return res.player
    }

    suspend fun completeMatch(req: CompleteMatchRequest): PlayerProfile {
        val res = request<ProfileResponse>(
            path = "/matches/complete",
            method = "POST",
            bodyJson = json.encodeToString(req),
        )
        return res.player
    }

    suspend fun unlockCharacter(playerId: String, characterId: String): PlayerProfile {
        val res = request<ProfileResponse>(
            path = "/shop/unlock-character",
            method = "POST",
            bodyJson = json.encodeToString(ShopCharacterRequest(playerId, characterId)),
        )
        return res.player
    }

    suspend fun upgradeCharacter(playerId: String, characterId: String): PlayerProfile {
        val res = request<ProfileResponse>(
            path = "/shop/upgrade-character",
            method = "POST",
            bodyJson = json.encodeToString(ShopCharacterRequest(playerId, characterId)),
        )
        return res.player
    }

    suspend fun unlockTheme(playerId: String, themeId: String): PlayerProfile {
        val res = request<ProfileResponse>(
            path = "/shop/unlock-theme",
            method = "POST",
            bodyJson = json.encodeToString(ShopThemeRequest(playerId, themeId)),
        )
        return res.player
    }

    suspend fun fetchRooms(): List<RoomRecord> = request<RoomsResponse>("/rooms").rooms

    suspend fun createRoom(req: CreateRoomRequest): RoomRecord =
        request<SingleRoomResponse>("/rooms", "POST", json.encodeToString(req)).room

    suspend fun joinRoom(code: String, req: JoinRoomRequest): RoomRecord =
        request<SingleRoomResponse>("/rooms/${code.trim().uppercase()}/join", "POST", json.encodeToString(req)).room

    suspend fun fetchLeaderboard(): LeaderboardResponse = request<LeaderboardResponse>("/leaderboard")
}
