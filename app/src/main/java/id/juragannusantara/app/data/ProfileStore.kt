package id.juragannusantara.app.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.first
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.util.UUID

private val Context.juraganDataStore by preferencesDataStore(name = "juragan_nusantara_prefs")

class ProfileStore(private val context: Context) {
    private val json = Json { ignoreUnknownKeys = true; encodeDefaults = true }
    private val profileKey = stringPreferencesKey("player_profile_json")
    private val darkModeKey = booleanPreferencesKey("dark_mode_enabled")

    suspend fun loadProfile(): PlayerProfile {
        val prefs = context.juraganDataStore.data.first()
        val raw = prefs[profileKey]
        if (raw != null) {
            runCatching { return json.decodeFromString<PlayerProfile>(raw) }
        }
        val fresh = PlayerProfile(
            id = "juragan_${UUID.randomUUID().toString().take(8)}",
            displayName = "Juragan Muda",
        )
        saveProfile(fresh)
        return fresh
    }

    suspend fun saveProfile(profile: PlayerProfile) {
        context.juraganDataStore.edit { prefs ->
            prefs[profileKey] = json.encodeToString(profile)
        }
    }

    suspend fun loadDarkMode(): Boolean {
        val prefs = context.juraganDataStore.data.first()
        return prefs[darkModeKey] ?: true
    }

    suspend fun saveDarkMode(dark: Boolean) {
        context.juraganDataStore.edit { prefs ->
            prefs[darkModeKey] = dark
        }
    }
}
