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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.juragannusantara.app.R
import id.juragannusantara.app.data.GameCatalog
import id.juragannusantara.app.data.PlayerProfile
import id.juragannusantara.app.data.ThemeRarity
import id.juragannusantara.app.ui.theme.NusantaraColors
import id.juragannusantara.app.ui.theme.SplitWordHeadline

@Composable
fun ThemesScreen(
    profile: PlayerProfile,
    busyId: String?,
    onUnlockTheme: (String) -> Unit,
    onEquipTheme: (String) -> Unit,
) {
    var filter by remember { mutableStateOf<ThemeRarity?>(null) }
    val themes = remember(filter) {
        if (filter == null) GameCatalog.BOARD_THEMES else GameCatalog.BOARD_THEMES.filter { it.rarity == filter }
    }

    Column(
        modifier = Modifier
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        SplitWordHeadline(
            text = "Tema Papan 3D: Gratis hingga Mythic",
            fontSize = 24.sp,
        )

        Card(
            shape = RoundedCornerShape(20.dp),
            border = BorderStroke(1.2.dp, NusantaraColors.GoldRoyal.copy(alpha = 0.6f)),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Box(modifier = Modifier.fillMaxWidth().height(175.dp)) {
                Image(
                    painter = painterResource(R.drawable.art_themes_diorama),
                    contentDescription = "Tema Daerah dan Musiman Juragan Nusantara",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxWidth().height(175.dp),
                )
                Surface(
                    color = Color(0xCC0B1A1E),
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.align(Alignment.BottomStart).padding(10.dp),
                ) {
                    Text(
                        text = "3 Tema gratis di awal · Buka Rare hingga Mythic dari grinding!",
                        color = NusantaraColors.GoldBright,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                    )
                }
            }
        }

        // Rarity Filter Tabs
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            val options = listOf(null to "Semua") + ThemeRarity.entries.map { it to it.label }
            options.forEach { (r, label) ->
                val active = filter == r
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = if (active) NusantaraColors.OceanDeep else MaterialTheme.colorScheme.surfaceVariant,
                    border = BorderStroke(1.dp, if (active) NusantaraColors.GoldRoyal else MaterialTheme.colorScheme.outline),
                    modifier = Modifier.clickable { filter = r },
                ) {
                    Text(
                        text = label,
                        color = if (active) Color.White else MaterialTheme.colorScheme.onSurface,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 13.dp, vertical = 9.dp),
                    )
                }
            }
        }

        themes.forEach { t ->
            val owned = t.id in profile.unlockedThemes
            val active = profile.activeThemeId == t.id
            val highRarity = t.rarity == ThemeRarity.LEGENDARY || t.rarity == ThemeRarity.MYTHIC
            val busy = busyId == t.id

            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = BorderStroke(
                    width = if (active || highRarity) 1.8.dp else 1.dp,
                    color = if (active) NusantaraColors.Jade else Color(t.rarity.borderHex),
                ),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(92.dp)
                            .background(
                                Brush.linearGradient(
                                    listOf(Color(t.skyHex), Color(t.oceanHex), Color(t.landHex)),
                                ),
                            )
                            .padding(12.dp),
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth().align(Alignment.TopCenter),
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Surface(color = Color(0x88000000), shape = RoundedCornerShape(6.dp)) {
                                Text(t.categoryLabel, color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                            }
                            Surface(color = Color(t.rarity.badgeBg), shape = RoundedCornerShape(6.dp)) {
                                Text(t.rarity.label.uppercase(), color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                            }
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth().align(Alignment.BottomCenter),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(t.name, color = Color.White, fontSize = 17.sp, fontWeight = FontWeight.ExtraBold)
                            Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                                listOf(t.oceanHex, t.landHex, t.particleHex).forEach { hex ->
                                    Box(modifier = Modifier.size(12.dp).clip(CircleShape).background(Color(hex)))
                                }
                            }
                        }
                    }

                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(t.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(t.atmosphereNote, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = NusantaraColors.Jade)

                        if (owned) {
                            Button(
                                onClick = { onEquipTheme(t.id) },
                                enabled = !active && !busy,
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (active) NusantaraColors.Jade else NusantaraColors.OceanDeep,
                                ),
                                modifier = Modifier.fillMaxWidth().height(44.dp),
                            ) {
                                Icon(Icons.Rounded.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                                Text(if (active) " Aktif di Papan 3D" else " Terapkan ke Papan 3D", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                            }
                        } else {
                            Button(
                                onClick = { onUnlockTheme(t.id) },
                                enabled = !busy,
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.Terracotta),
                                modifier = Modifier.fillMaxWidth().height(44.dp),
                            ) {
                                Icon(Icons.Rounded.Lock, contentDescription = null, modifier = Modifier.size(16.dp))
                                val dm = if (t.priceDiamonds > 0) " + ${t.priceDiamonds} Diamond" else ""
                                Text(" Buka Tema · ${t.priceCoins} Koin$dm", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }

        Spacer(Modifier.height(10.dp))
    }
}
