package id.juragannusantara.app.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AddCircle
import androidx.compose.material.icons.rounded.CloudDone
import androidx.compose.material.icons.rounded.CloudOff
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.juragannusantara.app.data.GameCatalog
import id.juragannusantara.app.data.PlayerProfile
import id.juragannusantara.app.data.RoomRecord
import id.juragannusantara.app.data.formatRupiahShort
import id.juragannusantara.app.engine.CloudUiState
import id.juragannusantara.app.ui.theme.NusantaraColors
import id.juragannusantara.app.ui.theme.SplitWordHeadline

@Composable
fun MabarScreen(
    profile: PlayerProfile,
    cloud: CloudUiState,
    onRefresh: () -> Unit,
    onUpdateName: (String) -> Unit,
    onCreateRoom: () -> Unit,
    onJoinRoom: (String) -> Unit,
    onLaunchRoom: (RoomRecord) -> Unit,
    onNotify: (String) -> Unit,
) {
    val context = LocalContext.current
    var nameInput by remember { mutableStateOf(profile.displayName) }
    var joinCode by remember { mutableStateOf("") }

    LaunchedEffect(profile.displayName) {
        nameInput = profile.displayName
    }

    Column(
        modifier = Modifier
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Icon(
                        imageVector = if (cloud.online) Icons.Rounded.CloudDone else Icons.Rounded.CloudOff,
                        contentDescription = null,
                        tint = if (cloud.online) NusantaraColors.Jade else NusantaraColors.Terracotta,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = if (cloud.online) "Neon Lakebase Postgres Aktif" else "Mode Offline Lokal",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = if (cloud.online) NusantaraColors.Jade else NusantaraColors.Terracotta,
                    )
                }
                SplitWordHeadline("Mabar Online & Peringkat", fontSize = 24.sp)
            }
            IconButton(onClick = onRefresh) {
                Icon(Icons.Rounded.Refresh, contentDescription = "Muat ulang Neon Cloud")
            }
        }

        // Offline / Error Banner (R-27)
        cloud.error?.let { err ->
            Surface(
                color = NusantaraColors.Terracotta.copy(alpha = 0.14f),
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, NusantaraColors.Terracotta.copy(alpha = 0.5f)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text(err, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface, modifier = Modifier.padding(12.dp))
            }
        }

        // Player Profile Editor
        Card(
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Profil Juragan (Level ${profile.level})", style = MaterialTheme.typography.titleMedium)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(
                        value = nameInput,
                        onValueChange = { nameInput = it.take(24) },
                        label = { Text("Nama Juragan") },
                        singleLine = true,
                        modifier = Modifier.weight(1f),
                    )
                    Button(
                        onClick = { onUpdateName(nameInput) },
                        colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.OceanDeep),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.height(52.dp),
                    ) {
                        Text("Simpan", fontWeight = FontWeight.Bold)
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    StatTile("Menang", "${profile.wins}", Modifier.weight(1f))
                    StatTile("Match", "${profile.matchesPlayed}", Modifier.weight(1f))
                    StatTile("XP", "${profile.xp}", Modifier.weight(1f))
                }
            }
        }

        // Online Room Creator & Joiner
        Card(
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Room Pribadi Mabar (Maks 4 Pemain)", style = MaterialTheme.typography.titleMedium)

                Button(
                    onClick = onCreateRoom,
                    enabled = !cloud.loading,
                    colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.Terracotta),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth().height(48.dp),
                ) {
                    Icon(Icons.Rounded.AddCircle, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Buat Room Mabar Baru (Kode + WA)", fontWeight = FontWeight.ExtraBold)
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(
                        value = joinCode,
                        onValueChange = { joinCode = it.uppercase().take(8) },
                        label = { Text("Kode Room (mis. NUSA88)") },
                        singleLine = true,
                        modifier = Modifier.weight(1f),
                    )
                    Button(
                        onClick = {
                            onJoinRoom(joinCode)
                            joinCode = ""
                        },
                        enabled = !cloud.loading,
                        colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.OceanDeep),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.height(52.dp),
                    ) {
                        Text("Gabung", fontWeight = FontWeight.Bold)
                    }
                }

                // Active Room Invite Box
                cloud.activeRoom?.let { rm ->
                    Surface(
                        color = NusantaraColors.Jade.copy(alpha = 0.14f),
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.5.dp, NusantaraColors.Jade),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Column {
                                    Text("ROOM SIAP MAIN", fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = NusantaraColors.Jade)
                                    Text(rm.code, fontSize = 24.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = 3.sp)
                                }
                                OutlinedButton(
                                    onClick = {
                                        val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                                        cm.setPrimaryClip(ClipData.newPlainText("Kode Room Juragan Nusantara", rm.code))
                                        onNotify("Kode Room ${rm.code} disalin!")
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                ) {
                                    Icon(Icons.Rounded.ContentCopy, contentDescription = null, modifier = Modifier.size(15.dp))
                                    Text(" Salin", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                }
                            }
                            Text(
                                text = "Pemain (${rm.players.size}/${rm.maxPlayers}): ${rm.players.joinToString { it.name }}",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Button(
                                    onClick = {
                                        val msg = "Ayo mabar Juragan Nusantara (Game Board 3D Low-Poly)! Masuk Room kode ${rm.code} (Tema: ${GameCatalog.themeById(rm.themeId).name}). Saldo awal Rp 1,5 juta!"
                                        val waIntent = Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/?text=${Uri.encode(msg)}"))
                                        runCatching { context.startActivity(waIntent) }.onFailure {
                                            val share = Intent(Intent.ACTION_SEND).apply {
                                                type = "text/plain"
                                                putExtra(Intent.EXTRA_TEXT, msg)
                                            }
                                            context.startActivity(Intent.createChooser(share, "Bagikan Kode Room"))
                                        }
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.Jade),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.weight(1f).height(44.dp),
                                ) {
                                    Icon(Icons.Rounded.Share, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Text(" Undang WA", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                                }
                                Button(
                                    onClick = { onLaunchRoom(rm) },
                                    colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.OceanDeep),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.weight(1f).height(44.dp),
                                ) {
                                    Icon(Icons.Rounded.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Text(" Main 3D", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                                }
                            }
                        }
                    }
                }

                // Open Waiting Rooms
                Text("Room Menunggu (${cloud.rooms.size})", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = MaterialTheme.colorScheme.onSurfaceVariant)
                if (cloud.loading && cloud.rooms.isEmpty()) {
                    CircularProgressIndicator(modifier = Modifier.size(24.dp), color = NusantaraColors.GoldRoyal)
                } else if (cloud.rooms.isEmpty()) {
                    Text("Belum ada room terbuka. Ketuk Buat Room Mabar Baru untuk mulai!", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                } else {
                    cloud.rooms.forEach { rm ->
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Row(
                                modifier = Modifier.padding(10.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("${rm.code} · ${rm.hostName}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
                                    Text("${GameCatalog.themeById(rm.themeId).name} · ${rm.players.size}/${rm.maxPlayers} pemain", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                Button(
                                    onClick = { onJoinRoom(rm.code) },
                                    colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.GoldRoyal),
                                    shape = RoundedCornerShape(10.dp),
                                ) {
                                    Text("Masuk", color = NusantaraColors.LightInk, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Global Neon Leaderboard
        Card(
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Icon(Icons.Rounded.EmojiEvents, contentDescription = null, tint = NusantaraColors.GoldRoyal)
                    Text("Papan Peringkat Juragan (Neon DB)", style = MaterialTheme.typography.titleMedium)
                }
                if (cloud.loading && cloud.leaderboard.isEmpty()) {
                    CircularProgressIndicator(modifier = Modifier.size(24.dp), color = NusantaraColors.GoldRoyal)
                } else if (cloud.leaderboard.isEmpty()) {
                    Text("Belum ada data peringkat di server. Selesaikan 1 match di Arena 3D!", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                } else {
                    cloud.leaderboard.forEachIndexed { idx, row ->
                        val isMe = row.id == profile.id
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = if (isMe) NusantaraColors.Jade.copy(alpha = 0.14f) else MaterialTheme.colorScheme.surfaceVariant,
                            border = BorderStroke(1.dp, if (isMe) NusantaraColors.Jade else MaterialTheme.colorScheme.outline),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Row(
                                modifier = Modifier.padding(10.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("#${idx + 1} ${row.displayName}" + if (isMe) " (Kamu)" else "", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
                                    Text("Lv ${row.level} · ${GameCatalog.characterById(row.activeCharacterId).name} · ${row.wins} Menang", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                Column(horizontalAlignment = Alignment.End) {
                                    Text("${row.coins} Koin", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = NusantaraColors.GoldRoyal)
                                    Text("${row.diamonds} Dm", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = NusantaraColors.Jade)
                                }
                            }
                        }
                    }
                }

                if (cloud.recentMatches.isNotEmpty()) {
                    Spacer(Modifier.height(6.dp))
                    Text("Riwayat Match Terbaru", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    cloud.recentMatches.take(5).forEach { m ->
                        Text(
                            text = "#${m.placement} ${m.displayName} (${GameCatalog.characterById(m.characterId).name}) · Aset ${formatRupiahShort(m.netWorth)} · +${m.coinsEarned}K/+${m.diamondsEarned}D",
                            fontSize = 11.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }

        Spacer(Modifier.height(10.dp))
    }
}

@Composable
private fun StatTile(label: String, value: String, modifier: Modifier = Modifier) {
    Surface(color = MaterialTheme.colorScheme.surfaceVariant, shape = RoundedCornerShape(12.dp), modifier = modifier) {
        Column(modifier = Modifier.padding(vertical = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(value, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
            Text(label, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}
