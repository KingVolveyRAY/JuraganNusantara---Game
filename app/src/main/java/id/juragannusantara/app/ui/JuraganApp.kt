package id.juragannusantara.app.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Casino
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.Groups
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.PersonSearch
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.juragannusantara.app.R
import id.juragannusantara.app.engine.JuraganViewModel
import id.juragannusantara.app.ui.screens.ArenaScreen
import id.juragannusantara.app.ui.screens.HomeScreen
import id.juragannusantara.app.ui.screens.LobbySetupDialog
import id.juragannusantara.app.ui.screens.MabarScreen
import id.juragannusantara.app.ui.screens.RosterScreen
import id.juragannusantara.app.ui.screens.ThemesScreen
import id.juragannusantara.app.ui.theme.JuraganNusantaraTheme
import id.juragannusantara.app.ui.theme.NusantaraColors

private enum class AppTab(val label: String, val icon: ImageVector) {
    HOME("Beranda", Icons.Rounded.Home),
    ARENA("Arena 3D", Icons.Rounded.Casino),
    ROSTER("Karakter", Icons.Rounded.PersonSearch),
    THEMES("Tema", Icons.Rounded.Palette),
    MABAR("Mabar", Icons.Rounded.Groups),
}

@Composable
fun JuraganApp(viewModel: JuraganViewModel) {
    val profile by viewModel.profile.collectAsState()
    val darkMode by viewModel.darkMode.collectAsState()
    val previewThemeId by viewModel.previewThemeId.collectAsState()
    val matchConfig by viewModel.matchConfig.collectAsState()
    val gameState by viewModel.gameState.collectAsState()
    val diceNonce by viewModel.diceAnimNonce.collectAsState()
    val fastBot by viewModel.fastBot.collectAsState()
    val cloud by viewModel.cloud.collectAsState()
    val toast by viewModel.toastMessage.collectAsState()
    val busyId by viewModel.busyItemId.collectAsState()

    var currentTab by remember { mutableStateOf(AppTab.HOME) }
    var lobbyOpen by remember { mutableStateOf(false) }
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(toast) {
        if (toast != null) {
            snackbarHostState.showSnackbar(toast!!)
            viewModel.clearToast()
        }
    }

    JuraganNusantaraTheme(darkTheme = darkMode) {
        Scaffold(
            snackbarHost = { SnackbarHost(snackbarHostState) },
            topBar = {
                Surface(
                    color = MaterialTheme.colorScheme.surface,
                    shadowElevation = 2.dp,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .statusBarsPadding()
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.weight(1f),
                        ) {
                            Image(
                                painter = painterResource(R.drawable.mascot_cili),
                                contentDescription = "Juragan Nusantara",
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.size(34.dp).clip(RoundedCornerShape(10.dp)),
                            )
                            Text(
                                text = "Juragan Nusantara",
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 15.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant,
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text("${profile.coins}K", color = NusantaraColors.GoldRoyal, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                                    Text("${profile.diamonds}D", color = NusantaraColors.Jade, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                                }
                            }

                            IconButton(
                                onClick = viewModel::toggleDarkMode,
                                modifier = Modifier.size(38.dp),
                            ) {
                                Icon(
                                    imageVector = if (darkMode) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
                                    contentDescription = if (darkMode) "Mode Terang" else "Mode Gelap",
                                    tint = NusantaraColors.GoldRoyal,
                                )
                            }
                        }
                    }
                }
            },
            bottomBar = {
                NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                    AppTab.entries.forEach { tab ->
                        NavigationBarItem(
                            selected = currentTab == tab,
                            onClick = { currentTab = tab },
                            icon = { Icon(tab.icon, contentDescription = tab.label) },
                            label = { Text(tab.label, fontSize = 11.sp, fontWeight = FontWeight.Bold, maxLines = 1) },
                        )
                    }
                }
            },
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding),
            ) {
                when (currentTab) {
                    AppTab.HOME -> HomeScreen(
                        profile = profile,
                        previewThemeId = previewThemeId,
                        onSelectPreviewTheme = viewModel::setPreviewTheme,
                        onPlayNow = { currentTab = AppTab.ARENA },
                        onOpenLobby = { lobbyOpen = true },
                        onOpenMabar = { currentTab = AppTab.MABAR },
                    )
                    AppTab.ARENA -> ArenaScreen(
                        gameState = gameState,
                        diceAnimNonce = diceNonce,
                        fastBot = fastBot,
                        onRollDice = viewModel::rollDice,
                        onDecision = viewModel::resolveDecision,
                        onSkill = viewModel::activateSkill,
                        onUseSimpan = viewModel::useSimpanCard,
                        onEndTurn = viewModel::endTurn,
                        onToggleFastBot = viewModel::toggleFastBot,
                        onOpenLobby = { lobbyOpen = true },
                        onQuickRematch = viewModel::quickRematch,
                    )
                    AppTab.ROSTER -> RosterScreen(
                        profile = profile,
                        busyId = busyId,
                        onUnlockCharacter = viewModel::unlockCharacter,
                        onUpgradeCharacter = viewModel::upgradeCharacter,
                        onEquipCharacter = viewModel::equipCharacter,
                    )
                    AppTab.THEMES -> ThemesScreen(
                        profile = profile,
                        busyId = busyId,
                        onUnlockTheme = viewModel::unlockTheme,
                        onEquipTheme = viewModel::equipTheme,
                    )
                    AppTab.MABAR -> MabarScreen(
                        profile = profile,
                        cloud = cloud,
                        onRefresh = viewModel::refreshCloudHub,
                        onUpdateName = viewModel::updateDisplayName,
                        onCreateRoom = viewModel::createOnlineRoom,
                        onJoinRoom = viewModel::joinOnlineRoom,
                        onLaunchRoom = { room ->
                            viewModel.launchRoomIntoArena(room)
                            currentTab = AppTab.ARENA
                        },
                        onNotify = viewModel::showToast,
                    )
                }
            }
        }

        if (lobbyOpen) {
            LobbySetupDialog(
                profile = profile,
                currentConfig = matchConfig,
                onDismiss = { lobbyOpen = false },
                onStartMatch = { cfg ->
                    viewModel.startNewMatch(cfg)
                    currentTab = AppTab.ARENA
                },
            )
        }
    }
}
