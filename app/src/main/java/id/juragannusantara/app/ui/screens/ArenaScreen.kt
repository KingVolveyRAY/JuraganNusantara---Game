package id.juragannusantara.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Casino
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.FastForward
import androidx.compose.material.icons.rounded.Flag
import androidx.compose.material.icons.rounded.LocalFireDepartment
import androidx.compose.material.icons.rounded.MyLocation
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.juragannusantara.app.data.GameCatalog
import id.juragannusantara.app.data.PlayerProfile
import id.juragannusantara.app.data.SimpanCardType
import id.juragannusantara.app.data.formatRupiahFull
import id.juragannusantara.app.data.formatRupiahShort
import id.juragannusantara.app.engine.BotDifficulty
import id.juragannusantara.app.engine.GameEngine
import id.juragannusantara.app.engine.GameMode
import id.juragannusantara.app.engine.GameState
import id.juragannusantara.app.engine.LogTone
import id.juragannusantara.app.engine.MatchPhase
import id.juragannusantara.app.engine.MatchSetupConfig
import id.juragannusantara.app.engine.RuleVariant
import id.juragannusantara.app.ui.canvas3d.Board3DCanvas
import id.juragannusantara.app.ui.theme.NusantaraColors
import id.juragannusantara.app.ui.theme.rememberGoldenShimmerBrush

@Composable
fun ArenaScreen(
    gameState: GameState,
    diceAnimNonce: Int,
    fastBot: Boolean,
    onRollDice: () -> Unit,
    onDecision: (Boolean) -> Unit,
    onSkill: () -> Unit,
    onUseSimpan: (SimpanCardType) -> Unit,
    onEndTurn: () -> Unit,
    onToggleFastBot: () -> Unit,
    onOpenLobby: () -> Unit,
    onQuickRematch: () -> Unit,
) {
    val haptic = LocalHapticFeedback.current
    val scroll = rememberScrollState()
    var selectedTile by remember { mutableStateOf<Int?>(null) }
    var followPawn by remember { mutableStateOf(false) }
    var zoom by remember { mutableFloatStateOf(1.0f) }

    val activePlayer = gameState.activePlayer
    val activeChar = GameCatalog.characterById(activePlayer.characterId)
    val themeDef = GameCatalog.themeById(gameState.themeId)
    val shimmer = rememberGoldenShimmerBrush()

    Column(
        modifier = Modifier
            .verticalScroll(scroll)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        // 3D Low-Poly Board Stage Card
        Card(
            shape = RoundedCornerShape(22.dp),
            border = BorderStroke(1.2.dp, NusantaraColors.GoldRoyal.copy(alpha = 0.5f)),
            colors = CardDefaults.cardColors(containerColor = NusantaraColors.DarkBg),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column {
                // Top HUD strip inside board card
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color(0xFF0B1A1E))
                        .padding(horizontal = 10.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Surface(color = NusantaraColors.GoldRoyal, shape = RoundedCornerShape(8.dp)) {
                            Text(
                                text = "R${gameState.round}/${gameState.maxRounds}",
                                color = NusantaraColors.LightInk,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.ExtraBold,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                        }
                        Text(
                            text = "Pot ${formatRupiahShort(gameState.potAmount)}",
                            color = NusantaraColors.GoldBright,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    }

                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        IconButton(
                            onClick = { zoom = (zoom + 0.15f).coerceAtMost(1.5f) },
                            modifier = Modifier.size(32.dp),
                        ) {
                            Icon(Icons.Rounded.Add, contentDescription = "Perbesar", tint = Color.White, modifier = Modifier.size(18.dp))
                        }
                        IconButton(
                            onClick = { zoom = (zoom - 0.15f).coerceAtLeast(0.75f) },
                            modifier = Modifier.size(32.dp),
                        ) {
                            Icon(Icons.Rounded.Remove, contentDescription = "Perkecil", tint = Color.White, modifier = Modifier.size(18.dp))
                        }
                        IconButton(
                            onClick = { followPawn = !followPawn },
                            modifier = Modifier.size(32.dp),
                        ) {
                            Icon(
                                Icons.Rounded.MyLocation,
                                contentDescription = "Ikuti Pion",
                                tint = if (followPawn) NusantaraColors.Jade else Color.White.copy(alpha = 0.7f),
                                modifier = Modifier.size(18.dp),
                            )
                        }
                        IconButton(onClick = onToggleFastBot, modifier = Modifier.size(32.dp)) {
                            Icon(
                                Icons.Rounded.FastForward,
                                contentDescription = "Kecepatan Bot",
                                tint = if (fastBot) NusantaraColors.GoldBright else Color.White.copy(alpha = 0.7f),
                                modifier = Modifier.size(18.dp),
                            )
                        }
                        IconButton(onClick = onOpenLobby, modifier = Modifier.size(32.dp)) {
                            Icon(Icons.Rounded.Tune, contentDescription = "Atur Meja", tint = Color.White, modifier = Modifier.size(18.dp))
                        }
                    }
                }

                // Interactive Hardware-Accelerated 3D Low-Poly Board Canvas
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(320.dp),
                ) {
                    Board3DCanvas(
                        gameState = gameState,
                        diceAnimNonce = diceAnimNonce,
                        selectedTile = selectedTile,
                        followPawn = followPawn,
                        zoom = zoom,
                        onSelectTile = { selectedTile = it },
                    )

                    // Bottom-left Dice Badge
                    Surface(
                        color = Color(0xD90B1A1E),
                        shape = RoundedCornerShape(10.dp),
                        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.15f)),
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .padding(10.dp),
                    ) {
                        Text(
                            text = "Dadu: ${gameState.lastDice.first} + ${gameState.lastDice.second} = ${gameState.lastDice.first + gameState.lastDice.second}" +
                                if (gameState.rolledDoubles) " (Kembar!)" else "",
                            color = Color.White,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                        )
                    }

                    // Bottom-right Theme Label
                    Surface(
                        color = Color(0xCC0B1A1E),
                        shape = RoundedCornerShape(8.dp),
                        modifier = Modifier
                            .align(Alignment.BottomEnd)
                            .padding(10.dp),
                    ) {
                        Text(
                            text = themeDef.name,
                            color = Color.White.copy(alpha = 0.85f),
                            fontSize = 10.sp,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                        )
                    }

                    // Tap-to-Inspect Tile Popover
                    selectedTile?.let { idx ->
                        val tile = GameCatalog.BOARD_TILES[idx]
                        val prop = gameState.properties[idx]
                        val owner = prop?.let { pr -> gameState.players.firstOrNull { it.id == pr.ownerId } }
                        Card(
                            shape = RoundedCornerShape(14.dp),
                            colors = CardDefaults.cardColors(containerColor = Color(0xF00B1A1E)),
                            border = BorderStroke(1.dp, NusantaraColors.GoldRoyal),
                            modifier = Modifier
                                .align(Alignment.TopEnd)
                                .padding(10.dp)
                                .width(220.dp),
                        ) {
                            Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text(tile.regionLabel.uppercase(), color = NusantaraColors.GoldBright, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                    IconButton(onClick = { selectedTile = null }, modifier = Modifier.size(22.dp)) {
                                        Icon(Icons.Rounded.Close, contentDescription = "Tutup", tint = Color.White, modifier = Modifier.size(14.dp))
                                    }
                                }
                                Text(tile.name, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                                Text("Landmark: ${tile.landmarkName}", color = Color.White.copy(alpha = 0.8f), fontSize = 11.sp)
                                if (tile.basePrice > 0L) {
                                    Text("Harga: ${formatRupiahFull(tile.basePrice)}", color = Color.White.copy(alpha = 0.9f), fontSize = 11.sp)
                                }
                                if (prop != null && owner != null) {
                                    val rent = GameEngine.calculateRent(gameState, idx, activePlayer)
                                    Text("Milik ${owner.name} (${GameCatalog.LEVEL_LABELS[prop.level]})", color = Color(owner.colorHex), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    Text("Sewa: ${formatRupiahFull(rent)}", color = NusantaraColors.GoldBright, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                } else if (tile.basePrice > 0L) {
                                    Text("Tersedia untuk dibeli", color = NusantaraColors.Jade, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Active Turn Command Deck
        Card(
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Box(
                            modifier = Modifier
                                .size(16.dp)
                                .clip(CircleShape)
                                .background(Color(activePlayer.colorHex)),
                        )
                        Column {
                            Text("Giliran Sekarang", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.Bold)
                            Text(activePlayer.name, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text("Saldo Kas", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(formatRupiahShort(activePlayer.cash), fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = NusantaraColors.Jade)
                    }
                }

                // Pending Buy / Upgrade / Takeover / Festival / Tol Laut Decision
                if (gameState.phase == MatchPhase.AWAITING_DECISION && gameState.pendingDecision != null && !activePlayer.isBot) {
                    Surface(
                        color = NusantaraColors.GoldRoyal.copy(alpha = 0.14f),
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.2.dp, NusantaraColors.GoldRoyal),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text(
                                text = gameState.pendingDecision.description,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Button(
                                    onClick = {
                                        haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                        onDecision(true)
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.Jade),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.weight(1f).height(44.dp),
                                ) {
                                    Text("Ya, Ambil!", fontWeight = FontWeight.ExtraBold)
                                }
                                OutlinedButton(
                                    onClick = { onDecision(false) },
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.weight(1f).height(44.dp),
                                ) {
                                    Text("Lewati", fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }

                // Main Roll / End Turn Button
                if (gameState.phase == MatchPhase.READY_TO_ROLL) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(if (activePlayer.isBot) androidx.compose.ui.graphics.SolidColor(NusantaraColors.OceanLight) else shimmer)
                            .clickable(enabled = !activePlayer.isBot) {
                                haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                onRollDice()
                            },
                        contentAlignment = Alignment.Center,
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Rounded.Casino, contentDescription = null, tint = Color.White)
                            Text(
                                text = if (activePlayer.isBot) "${activePlayer.name} mengocok dadu..." else "Lempar Dadu 3D",
                                color = Color.White,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 15.sp,
                            )
                        }
                    }
                } else if (gameState.phase == MatchPhase.TURN_DONE && !activePlayer.isBot) {
                    Button(
                        onClick = onEndTurn,
                        colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.OceanDeep),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                    ) {
                        Icon(Icons.Rounded.Flag, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(
                            text = if (gameState.rolledDoubles) "Lempar Lagi (Dadu Kembar!)" else "Akhiri Giliran",
                            fontWeight = FontWeight.ExtraBold,
                        )
                    }
                }

                // Character Active Skill Button
                val skillReady = !activePlayer.isBot && activePlayer.skillCooldown == 0 && gameState.phase != MatchPhase.GAME_OVER
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant,
                    border = BorderStroke(1.dp, if (skillReady) NusantaraColors.GoldRoyal else MaterialTheme.colorScheme.outline),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(enabled = skillReady) {
                            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                            onSkill()
                        },
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Row(
                            modifier = Modifier.weight(1f),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Icon(Icons.Rounded.LocalFireDepartment, contentDescription = null, tint = NusantaraColors.GoldRoyal, modifier = Modifier.size(20.dp))
                            Column {
                                Text("Skill: ${activeChar.skillName}", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                                Text(activeChar.skillDesc, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                        Surface(
                            color = if (skillReady) NusantaraColors.Jade else NusantaraColors.OceanDeep,
                            shape = RoundedCornerShape(8.dp),
                        ) {
                            Text(
                                text = if (activePlayer.skillCooldown > 0) "CD ${activePlayer.skillCooldown}R" else "SIAP",
                                color = Color.White,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.ExtraBold,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                        }
                    }
                }

                // Kartu Simpan Chips
                if (!activePlayer.isBot && activePlayer.simpanCards.isNotEmpty()) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        activePlayer.simpanCards.forEach { card ->
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = NusantaraColors.Jade.copy(alpha = 0.16f),
                                border = BorderStroke(1.dp, NusantaraColors.Jade),
                                modifier = Modifier.clickable { onUseSimpan(card) },
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    Icon(Icons.Rounded.Shield, contentDescription = null, tint = NusantaraColors.Jade, modifier = Modifier.size(14.dp))
                                    Text("Pakai ${card.title}", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }

                // Drawn Rezeki / Takdir Card Fact Box
                gameState.lastCard?.let { card ->
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = NusantaraColors.OceanDeep,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("Kartu ${card.deckLabel}: ${card.title}", color = NusantaraColors.GoldBright, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                            Text(card.description, color = Color.White, fontSize = 12.sp)
                            Text(card.fact, color = Color(0xFFB4C8CC), fontSize = 11.sp)
                        }
                    }
                }
            }
        }

        // 4-Player Status Cards (Rp 1,5 jt starting cash)
        Card(
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Pemain (${gameState.players.size})", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text("Modal Awal Rp 1,5 jt", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = NusantaraColors.GoldRoyal)
                }
                gameState.players.forEachIndexed { idx, p ->
                    val isTurn = idx == gameState.turnIndex && gameState.phase != MatchPhase.GAME_OVER
                    val islCount = GameEngine.ownedIslands(gameState, p.id).size
                    val hubCount = GameEngine.ownedHubCount(gameState, p.id)
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = if (isTurn) NusantaraColors.Jade.copy(alpha = 0.12f) else MaterialTheme.colorScheme.surfaceVariant,
                        border = BorderStroke(1.dp, if (isTurn) NusantaraColors.Jade else MaterialTheme.colorScheme.outline),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Row(
                                modifier = Modifier.weight(1f),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .width(6.dp)
                                        .height(30.dp)
                                        .clip(RoundedCornerShape(4.dp))
                                        .background(Color(p.colorHex)),
                                )
                                Column {
                                    Text(
                                        text = p.name + if (p.bankrupt) " (Bangkrut)" else "",
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                    Text(
                                        text = "${GameCatalog.BOARD_TILES[p.position].name} · $islCount Pulau · $hubCount Hub",
                                        fontSize = 11.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text(formatRupiahShort(p.cash), fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                                Text("Aset ${formatRupiahShort(GameEngine.netWorth(gameState, p.id))}", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                }
            }
        }

        // Live Match Event Log
        Card(
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Catatan Pertandingan", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = MaterialTheme.colorScheme.onSurfaceVariant)
                gameState.logs.take(6).forEach { log ->
                    val bg = when (log.tone) {
                        LogTone.GOLD -> NusantaraColors.GoldRoyal.copy(alpha = 0.14f)
                        LogTone.DANGER -> NusantaraColors.Terracotta.copy(alpha = 0.14f)
                        LogTone.SKILL -> NusantaraColors.Jade.copy(alpha = 0.14f)
                        LogTone.INFO -> Color.Transparent
                    }
                    Text(
                        text = "[R${log.round}] ${log.text}",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(8.dp))
                            .background(bg)
                            .padding(horizontal = 8.dp, vertical = 4.dp),
                    )
                }
            }
        }

        Spacer(Modifier.height(10.dp))
    }

    // Victory Podium Dialog (Rank 1-4 Grinding Rewards)
    if (gameState.phase == MatchPhase.GAME_OVER) {
        AlertDialog(
            onDismissRequest = {},
            icon = { Icon(Icons.Rounded.EmojiEvents, contentDescription = null, tint = NusantaraColors.GoldRoyal, modifier = Modifier.size(36.dp)) },
            title = { Text("Pertandingan Selesai!", fontWeight = FontWeight.ExtraBold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Menang lewat: ${gameState.winReason}", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = NusantaraColors.Jade)
                    gameState.rankings.forEach { r ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = if (r.placement == 1) NusantaraColors.GoldRoyal.copy(alpha = 0.16f) else MaterialTheme.colorScheme.surfaceVariant,
                            border = BorderStroke(1.dp, if (r.placement == 1) NusantaraColors.GoldRoyal else MaterialTheme.colorScheme.outline),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Row(
                                modifier = Modifier.padding(10.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("#${r.placement} ${r.name}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
                                    Text("Aset: ${formatRupiahFull(r.netWorth)}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                Column(horizontalAlignment = Alignment.End) {
                                    Text("+${r.coinsReward} Koin", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = NusantaraColors.GoldRoyal)
                                    Text("+${r.diamondsReward} Diamond", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = NusantaraColors.Jade)
                                }
                            }
                        }
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = onQuickRematch,
                    colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.Terracotta),
                ) {
                    Text("Main Lagi (Grinding)", fontWeight = FontWeight.ExtraBold)
                }
            },
            dismissButton = {
                OutlinedButton(onClick = onOpenLobby) {
                    Text("Atur Ulang")
                }
            },
        )
    }
}

@Composable
fun LobbySetupDialog(
    profile: PlayerProfile,
    currentConfig: MatchSetupConfig,
    onDismiss: () -> Unit,
    onStartMatch: (MatchSetupConfig) -> Unit,
) {
    var mode by remember { mutableStateOf(currentConfig.mode) }
    var rule by remember { mutableStateOf(currentConfig.ruleVariant) }
    var diff by remember { mutableStateOf(currentConfig.botDifficulty) }
    var playerCount by remember { mutableIntStateOf(currentConfig.playerCount) }
    var themeId by remember { mutableStateOf(profile.activeThemeId) }
    val names = remember {
        mutableStateListOf(
            profile.displayName,
            currentConfig.humanNames.getOrElse(1) { "Pemain 2" },
            currentConfig.humanNames.getOrElse(2) { "Pemain 3" },
            currentConfig.humanNames.getOrElse(3) { "Pemain 4" },
        )
    }
    val chars = remember {
        mutableStateListOf(
            profile.activeCharacterId,
            "poci",
            "aji",
            "laras",
        )
    }
    val unlockedThemes = GameCatalog.BOARD_THEMES.filter { it.id in profile.unlockedThemes }
    val unlockedChars = GameCatalog.CHARACTERS.filter { it.id in profile.unlockedCharacters }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Atur Meja Pertandingan", fontWeight = FontWeight.ExtraBold) },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text("Saldo awal tiap pemain Rp 1.500.000.", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)

                // Mode
                Text("Mode Bermain", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(GameMode.VS_BOT, GameMode.MABAR_LOKAL).forEach { m ->
                        val sel = mode == m
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = if (sel) NusantaraColors.Jade else MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier.weight(1f).clickable { mode = m },
                        ) {
                            Text(
                                text = m.label,
                                color = if (sel) Color.White else MaterialTheme.colorScheme.onSurface,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(10.dp),
                            )
                        }
                    }
                }

                // Player Count & Rule
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Pemain", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf(2, 3, 4).forEach { n ->
                                val sel = playerCount == n
                                Surface(
                                    shape = RoundedCornerShape(8.dp),
                                    color = if (sel) NusantaraColors.OceanDeep else MaterialTheme.colorScheme.surfaceVariant,
                                    modifier = Modifier.weight(1f).clickable { playerCount = n },
                                ) {
                                    Text(
                                        text = "${n}P",
                                        color = if (sel) Color.White else MaterialTheme.colorScheme.onSurface,
                                        fontWeight = FontWeight.ExtraBold,
                                        fontSize = 12.sp,
                                        modifier = Modifier.padding(vertical = 8.dp).padding(horizontal = 6.dp),
                                    )
                                }
                            }
                        }
                    }
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Aturan", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            RuleVariant.entries.forEach { rv ->
                                val sel = rule == rv
                                Surface(
                                    shape = RoundedCornerShape(8.dp),
                                    color = if (sel) NusantaraColors.Terracotta else MaterialTheme.colorScheme.surfaceVariant,
                                    modifier = Modifier.weight(1f).clickable { rule = rv },
                                ) {
                                    Text(
                                        text = if (rv == RuleVariant.CEPAT) "12R" else "Klasik",
                                        color = if (sel) Color.White else MaterialTheme.colorScheme.onSurface,
                                        fontWeight = FontWeight.ExtraBold,
                                        fontSize = 12.sp,
                                        modifier = Modifier.padding(vertical = 8.dp, horizontal = 6.dp),
                                    )
                                }
                            }
                        }
                    }
                }

                // Bot difficulty
                if (mode == GameMode.VS_BOT) {
                    Text("Level Bot AI", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        BotDifficulty.entries.forEach { d ->
                            val sel = diff == d
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = if (sel) NusantaraColors.GoldRoyal else MaterialTheme.colorScheme.surfaceVariant,
                                modifier = Modifier.weight(1f).clickable { diff = d },
                            ) {
                                Text(
                                    text = d.label,
                                    color = if (sel) NusantaraColors.LightInk else MaterialTheme.colorScheme.onSurface,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp,
                                    modifier = Modifier.padding(8.dp),
                                )
                            }
                        }
                    }
                }

                // Theme picker
                Text("Tema Papan Terbuka", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    unlockedThemes.forEach { t ->
                        val sel = themeId == t.id
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = if (sel) NusantaraColors.GoldRoyal.copy(alpha = 0.2f) else MaterialTheme.colorScheme.surfaceVariant,
                            border = BorderStroke(1.dp, if (sel) NusantaraColors.GoldRoyal else MaterialTheme.colorScheme.outline),
                            modifier = Modifier.fillMaxWidth().clickable { themeId = t.id },
                        ) {
                            Text(
                                text = "${t.name} (${t.rarity.label})",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(10.dp),
                            )
                        }
                    }
                }

                // Human Names & Characters
                if (mode == GameMode.MABAR_LOKAL) {
                    Text("Nama Pemain Lokal", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                    for (i in 0 until playerCount) {
                        OutlinedTextField(
                            value = names[i],
                            onValueChange = { names[i] = it.take(18) },
                            label = { Text("Pemain ${i + 1}") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }
                } else {
                    Text("Karaktermu", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        unlockedChars.forEach { ch ->
                            val sel = chars[0] == ch.id
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = if (sel) NusantaraColors.Jade.copy(alpha = 0.2f) else MaterialTheme.colorScheme.surfaceVariant,
                                border = BorderStroke(1.dp, if (sel) NusantaraColors.Jade else MaterialTheme.colorScheme.outline),
                                modifier = Modifier.fillMaxWidth().clickable { chars[0] = ch.id },
                            ) {
                                Text(
                                    text = "${ch.name} (${ch.faction.label})",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.padding(8.dp),
                                )
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    onStartMatch(
                        MatchSetupConfig(
                            mode = mode,
                            ruleVariant = rule,
                            botDifficulty = diff,
                            themeId = themeId,
                            playerCount = playerCount,
                            humanNames = names.take(playerCount),
                            humanCharacters = chars.take(playerCount),
                            humanCharacterLevels = chars.take(playerCount).map { profile.characterLevels[it] ?: 1 },
                        ),
                    )
                    onDismiss()
                },
                colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.Terracotta),
            ) {
                Text("Mulai Match 3D", fontWeight = FontWeight.ExtraBold)
            }
        },
        dismissButton = {
            OutlinedButton(onClick = onDismiss) { Text("Batal") }
        },
    )
}
