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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Casino
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Groups
import androidx.compose.material.icons.rounded.Lightbulb
import androidx.compose.material.icons.rounded.Tune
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
import androidx.compose.runtime.mutableIntStateOf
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
import id.juragannusantara.app.data.GameCatalog
import id.juragannusantara.app.data.PlayerProfile
import id.juragannusantara.app.ui.canvas3d.HeroDiorama3DCanvas
import id.juragannusantara.app.ui.theme.KawungMotifDivider
import id.juragannusantara.app.ui.theme.NusantaraColors
import id.juragannusantara.app.ui.theme.SplitWordHeadline
import id.juragannusantara.app.ui.theme.rememberGoldenShimmerBrush

private val MASCOT_TIPS = listOf(
    "Halo Juragan! Modal awal di papan Rp 1.500.000. Kuasai 3 petak dalam 1 pulau supaya sewa naik 1,5x lipat!",
    "Grinding lawan Bot Jago memberi pengali hadiah Koin & Diamond 1,35x untuk membuka karakter Dedemit & tema Mythic!",
    "Aktifkan Skill Karakter saat indikatornya SIAP. Skill Si Cili langsung melompat ke tanah kosong terdekat!",
    "Ajak 4 teman mabar lewat menu Mabar: buat kode room 6 huruf lalu bagikan langsung ke WhatsApp!",
)

@Composable
fun HomeScreen(
    profile: PlayerProfile,
    previewThemeId: String,
    onSelectPreviewTheme: (String) -> Unit,
    onPlayNow: () -> Unit,
    onOpenLobby: () -> Unit,
    onOpenMabar: () -> Unit,
) {
    val scroll = rememberScrollState()
    var tipIndex by remember { mutableIntStateOf(0) }
    val shimmerBrush = rememberGoldenShimmerBrush()
    val previewThemes = remember { GameCatalog.BOARD_THEMES.take(4) }

    Column(
        modifier = Modifier
            .verticalScroll(scroll)
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        // Mascot Greeting Strip
        Card(
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.2.dp, NusantaraColors.GoldRoyal.copy(alpha = 0.55f)),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier.padding(12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Image(
                    painter = painterResource(R.drawable.mascot_cili),
                    contentDescription = "Si Cili Maskot Juragan Nusantara",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .size(54.dp)
                        .clip(RoundedCornerShape(14.dp)),
                )
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Hai, ${profile.displayName}! (Lv ${profile.level})",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    Text(
                        text = "Modal awal papan Rp 1.500.000 · 100% Gratis dimainkan",
                        style = MaterialTheme.typography.bodySmall,
                        color = NusantaraColors.Jade,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }
        }

        // Animated Word-by-Word Headline
        SplitWordHeadline(
            text = "Kuasai Pulau Nusantara, Menangkan Papan 3D Berempat",
            fontSize = 27.sp,
        )

        // Interactive 3D Low-Poly Archipelago Diorama Stage
        Card(
            shape = RoundedCornerShape(24.dp),
            border = BorderStroke(1.5.dp, NusantaraColors.GoldRoyal.copy(alpha = 0.45f)),
            colors = CardDefaults.cardColors(containerColor = NusantaraColors.DarkBg),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(275.dp),
                ) {
                    HeroDiorama3DCanvas(themeId = previewThemeId)
                    Surface(
                        color = Color(0xCC0B1A1E),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .padding(10.dp),
                    ) {
                        Text(
                            text = "Geser untuk putar 3D",
                            color = NusantaraColors.GoldBright,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                        )
                    }
                }

                // Live Theme Preview Pills
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color(0xFF0B1A1E))
                        .padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Text(
                        text = "Pratinjau Pencahayaan 3D Low-Poly:",
                        color = NusantaraColors.GoldBright,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                    )
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        previewThemes.forEach { t ->
                            val selected = previewThemeId == t.id
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = if (selected) NusantaraColors.GoldRoyal else Color(0xFF1A353C),
                                modifier = Modifier.clickable { onSelectPreviewTheme(t.id) },
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(10.dp)
                                            .clip(CircleShape)
                                            .background(Color(t.oceanHex)),
                                    )
                                    Text(
                                        text = t.name.split(" ").take(2).joinToString(" "),
                                        color = if (selected) NusantaraColors.LightInk else Color.White,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Primary Shimmer CTA + Secondary Actions
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(shimmerBrush)
                .clickable(onClick = onPlayNow),
            contentAlignment = Alignment.Center,
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Icon(Icons.Rounded.Casino, contentDescription = null, tint = Color.White)
                Text(
                    text = "Lempar Dadu di Arena 3D",
                    color = Color.White,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.ExtraBold,
                )
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Button(
                onClick = onOpenLobby,
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = NusantaraColors.OceanDeep),
                modifier = Modifier
                    .weight(1f)
                    .height(48.dp),
            ) {
                Icon(Icons.Rounded.Tune, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text("Atur 4P / Bot", fontWeight = FontWeight.Bold, fontSize = 13.sp)
            }
            OutlinedButton(
                onClick = onOpenMabar,
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.2.dp, NusantaraColors.Jade),
                modifier = Modifier
                    .weight(1f)
                    .height(48.dp),
            ) {
                Icon(Icons.Rounded.Groups, contentDescription = null, tint = NusantaraColors.Jade, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text("Room Mabar", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = NusantaraColors.Jade)
            }
        }

        KawungMotifDivider()

        // Grinding Reward Ladder Card (Real rules from GameEngine)
        Card(
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier.padding(14.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Image(
                    painter = painterResource(R.drawable.art_victory_trophy),
                    contentDescription = "Piala Grinding Koin dan Diamond",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .size(92.dp)
                        .clip(RoundedCornerShape(16.dp)),
                )
                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Rounded.EmojiEvents, contentDescription = null, tint = NusantaraColors.GoldRoyal, modifier = Modifier.size(18.dp))
                        Text("Hadiah Grinding Juara 1-4", style = MaterialTheme.typography.titleMedium)
                    }
                    Text("Juara 1: +500 Koin · +25 Diamond", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = NusantaraColors.GoldRoyal)
                    Text("Juara 2: +320K/+12D · Juara 3: +180K/+6D · Juara 4: +90K/+2D", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text("Pengali Bot Jago 1,35x · Mabar Online 1,25x", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = NusantaraColors.Jade)
                }
            }
        }

        // Interactive Si Cili Mascot Tips Card
        Card(
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier
                .fillMaxWidth()
                .clickable { tipIndex = (tipIndex + 1) % MASCOT_TIPS.size },
        ) {
            Row(
                modifier = Modifier.padding(14.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.Top,
            ) {
                Icon(Icons.Rounded.Lightbulb, contentDescription = null, tint = NusantaraColors.GoldRoyal, modifier = Modifier.size(22.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Tips Si Cili (Ketuk untuk tips berikutnya)",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = NusantaraColors.GoldRoyal,
                    )
                    Spacer(Modifier.height(3.dp))
                    Text(
                        text = MASCOT_TIPS[tipIndex],
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                }
            }
        }

        Spacer(Modifier.height(12.dp))
    }
}
