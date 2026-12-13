package id.juragannusantara.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ArrowUpward
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.juragannusantara.app.R
import id.juragannusantara.app.data.CharacterFaction
import id.juragannusantara.app.data.GameCatalog
import id.juragannusantara.app.data.PlayerProfile
import id.juragannusantara.app.ui.theme.NusantaraColors
import id.juragannusantara.app.ui.theme.SplitWordHeadline

@Composable
fun RosterScreen(
    profile: PlayerProfile,
    busyId: String?,
    onUnlockCharacter: (String) -> Unit,
    onUpgradeCharacter: (String) -> Unit,
    onEquipCharacter: (String) -> Unit,
) {
    var filter by remember { mutableStateOf<CharacterFaction?>(null) }
    val chars = remember(filter) {
        if (filter == null) GameCatalog.CHARACTERS else GameCatalog.CHARACTERS.filter { it.faction == filter }
    }

    Column(
        modifier = Modifier
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        SplitWordHeadline(
            text = "12 Karakter: Fabel, Dedemit & Pahlawan",
            fontSize = 24.sp,
        )

        // Real 3D Low-Poly Fabel & Dedemit Showcase Banner
        Card(
            shape = RoundedCornerShape(20.dp),
            border = BorderStroke(1.2.dp, NusantaraColors.GoldRoyal.copy(alpha = 0.6f)),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Box(modifier = Modifier.fillMaxWidth().height(175.dp)) {
                Image(
                    painter = painterResource(R.drawable.art_fabel_dedemit),
                    contentDescription = "Karakter Fabel dan Dedemit Nusantara",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxWidth().height(175.dp),
                )
                Surface(
                    color = Color(0xCC0B1A1E),
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.align(Alignment.BottomStart).padding(10.dp),
                ) {
                    Text(
                        text = "Buka & Upgrade Lv 1-5 pakai Koin & Diamond grinding!",
                        color = NusantaraColors.GoldBright,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                    )
                }
            }
        }

        // Faction Filter Tabs
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            val options = listOf(null to "Semua (12)") + CharacterFaction.entries.map { it to it.label }
            options.forEach { (faction, label) ->
                val active = filter == faction
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = if (active) NusantaraColors.OceanDeep else MaterialTheme.colorScheme.surfaceVariant,
                    border = BorderStroke(1.dp, if (active) NusantaraColors.GoldRoyal else MaterialTheme.colorScheme.outline),
                    modifier = Modifier.clickable { filter = faction },
                ) {
                    Text(
                        text = label,
                        color = if (active) Color.White else MaterialTheme.colorScheme.onSurface,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp),
                    )
                }
            }
        }

        // Character Cards
        chars.forEach { ch ->
            val owned = ch.id in profile.unlockedCharacters
            val equipped = profile.activeCharacterId == ch.id
            val lv = profile.characterLevels[ch.id] ?: 1
            val upCost = GameCatalog.UPGRADE_COSTS[lv + 1]
            val busy = busyId == ch.id

            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = BorderStroke(
                    width = if (equipped || ch.isMascot) 1.8.dp else 1.dp,
                    color = when {
                        equipped -> NusantaraColors.Jade
                        ch.isMascot -> NusantaraColors.GoldRoyal
                        else -> MaterialTheme.colorScheme.outline
                    },
                ),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        if (ch.isMascot) {
                            Image(
                                painter = painterResource(R.drawable.mascot_cili),
                                contentDescription = ch.name,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.size(54.dp).clip(RoundedCornerShape(14.dp)),
                            )
                        } else {
                            val lightBg = ch.primaryColor == 0xFFE8E4D9 || ch.primaryColor == 0xFFF8FAFC
                            Box(
                                modifier = Modifier
                                    .size(50.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color(ch.primaryColor)),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(
                                    text = ch.name.take(2).uppercase(),
                                    color = if (lightBg) NusantaraColors.LightInk else Color.White,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 17.sp,
                                )
                            }
                        }

                        Column(modifier = Modifier.weight(1f)) {
                            Text(ch.faction.label.uppercase(), fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = NusantaraColors.GoldRoyal)
                            Text(ch.name, style = MaterialTheme.typography.titleMedium)
                            Text(ch.title, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }

                        if (owned) {
                            Surface(color = NusantaraColors.OceanDeep, shape = RoundedCornerShape(8.dp)) {
                                Text(
                                    text = "Lv $lv/5",
                                    color = Color.White,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                )
                            }
                        }
                    }

                    Surface(color = MaterialTheme.colorScheme.surfaceVariant, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("Pasif (${ch.passiveName}): ${ch.passiveDesc}", fontSize = 12.sp, color = NusantaraColors.Jade, fontWeight = FontWeight.SemiBold)
                            Text("Skill (${ch.skillName} · CD ${ch.baseCooldown}R): ${ch.skillDesc}", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface)
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        if (owned) {
                            Button(
                                onClick = { onEquipCharacter(ch.id) },
                                enabled = !equipped && !busy,
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (equipped) NusantaraColors.Jade else NusantaraColors.OceanDeep,
                                ),
                                modifier = Modifier.weight(1f).height(44.dp),
                            ) {
                                if (equipped) Icon(Icons.Rounded.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                                Text(if (equipped) " Dipakai" else "Pakai", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                            }
                            if (upCost != null) {
                                OutlinedButton(
                                    onClick = { onUpgradeCharacter(ch.id) },
                                    enabled = !busy,
                                    shape = RoundedCornerShape(12.dp),
                                    border = BorderStroke(1.dp, NusantaraColors.GoldRoyal),
                                    modifier = Modifier.weight(1.3f).height(44.dp),
                                ) {
                                    Icon(Icons.Rounded.ArrowUpward, contentDescription = null, tint = NusantaraColors.GoldRoyal, modifier = Modifier.size(16.dp))
                                    Text(" Lv ${lv + 1}: ${upCost.first}K/${upCost.second}D", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold)
                                }
                            } else {
                                Surface(color = NusantaraColors.GoldRoyal.copy(alpha = 0.2f), shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f).height(44.dp)) {
                                    Box(contentAlignment = Alignment.Center) {
                                        Text("MAX LV 5", color = NusantaraColors.GoldRoyal, fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                                    }
                                }
                            }
                        } else {
                            Button(
                                onClick = { onUnlockCharacter(ch.id) },
                                enabled = !busy,
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.Terracotta),
                                modifier = Modifier.fillMaxWidth().height(44.dp),
                            ) {
                                Icon(Icons.Rounded.Lock, contentDescription = null, modifier = Modifier.size(16.dp))
                                val dm = if (ch.priceDiamonds > 0) " + ${ch.priceDiamonds} Diamond" else ""
                                Text(" Buka Karakter · ${ch.priceCoins} Koin$dm", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }

        Spacer(Modifier.height(10.dp))
    }
}
