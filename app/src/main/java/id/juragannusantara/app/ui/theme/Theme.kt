package id.juragannusantara.app.ui.theme

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay

// Official Nusantara Royal Color System (DESIGN.md)
object NusantaraColors {
    val OceanDeep = Color(0xFF0E3B43)
    val OceanLight = Color(0xFF145963)
    val GoldRoyal = Color(0xFFD99B26)
    val GoldBright = Color(0xFFF3C45B)
    val Terracotta = Color(0xFFC8432E)
    val Jade = Color(0xFF19A974)

    val LightBg = Color(0xFFFBF7EE)
    val LightCard = Color(0xFFFFFFFF)
    val LightElevated = Color(0xFFF3ECDC)
    val LightBorder = Color(0xFFDFD5BE)
    val LightInk = Color(0xFF142224)
    val LightSubInk = Color(0xFF41595D)

    val DarkBg = Color(0xFF0B1A1E)
    val DarkCard = Color(0xFF132A30)
    val DarkElevated = Color(0xFF1B3940)
    val DarkBorder = Color(0xFF254A53)
    val DarkInk = Color(0xFFF5F1E6)
    val DarkSubInk = Color(0xFFB4C8CC)
}

private val LightColors = lightColorScheme(
    primary = NusantaraColors.Terracotta,
    onPrimary = Color.White,
    secondary = NusantaraColors.OceanDeep,
    onSecondary = Color.White,
    tertiary = NusantaraColors.GoldRoyal,
    onTertiary = NusantaraColors.LightInk,
    background = NusantaraColors.LightBg,
    onBackground = NusantaraColors.LightInk,
    surface = NusantaraColors.LightCard,
    onSurface = NusantaraColors.LightInk,
    surfaceVariant = NusantaraColors.LightElevated,
    onSurfaceVariant = NusantaraColors.LightSubInk,
    outline = NusantaraColors.LightBorder,
)

private val DarkColors = darkColorScheme(
    primary = NusantaraColors.Terracotta,
    onPrimary = Color.White,
    secondary = NusantaraColors.Jade,
    onSecondary = Color.White,
    tertiary = NusantaraColors.GoldBright,
    onTertiary = NusantaraColors.DarkBg,
    background = NusantaraColors.DarkBg,
    onBackground = NusantaraColors.DarkInk,
    surface = NusantaraColors.DarkCard,
    onSurface = NusantaraColors.DarkInk,
    surfaceVariant = NusantaraColors.DarkElevated,
    onSurfaceVariant = NusantaraColors.DarkSubInk,
    outline = NusantaraColors.DarkBorder,
)

private val NusantaraTypography = Typography(
    displaySmall = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.ExtraBold, fontSize = 30.sp, lineHeight = 35.sp, letterSpacing = (-0.5).sp),
    headlineMedium = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.ExtraBold, fontSize = 24.sp, lineHeight = 29.sp),
    headlineSmall = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.ExtraBold, fontSize = 20.sp, lineHeight = 25.sp),
    titleMedium = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 16.sp, lineHeight = 21.sp),
    bodyMedium = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Normal, fontSize = 14.sp, lineHeight = 20.sp),
    bodySmall = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Medium, fontSize = 12.sp, lineHeight = 17.sp),
    labelLarge = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp),
    labelSmall = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 11.sp),
)

@Composable
fun JuraganNusantaraTheme(
    darkTheme: Boolean,
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = NusantaraTypography,
        content = content,
    )
}

@Composable
fun rememberGoldenShimmerBrush(baseColor: Color = NusantaraColors.Terracotta, gleamColor: Color = Color(0xFFFFE5A0)): Brush {
    val infinite = rememberInfiniteTransition(label = "goldShimmer")
    val progress by infinite.animateFloat(
        initialValue = -0.6f,
        targetValue = 1.8f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2600, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "shimmerOffset",
    )
    return Brush.linearGradient(
        colors = listOf(baseColor, baseColor, gleamColor.copy(alpha = 0.55f), baseColor, baseColor),
        start = Offset(progress * 520f - 180f, 0f),
        end = Offset(progress * 520f + 180f, 220f),
    )
}

@Composable
fun KawungMotifDivider(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier.fillMaxWidth().height(10.dp)) {
        val spacing = 26.dp.toPx()
        var x = spacing / 2f
        val cy = size.height / 2f
        while (x < size.width) {
            drawCircle(color = NusantaraColors.GoldRoyal.copy(alpha = 0.42f), radius = 3.dp.toPx(), center = Offset(x, cy))
            drawCircle(color = NusantaraColors.Jade.copy(alpha = 0.32f), radius = 2.dp.toPx(), center = Offset(x + spacing * 0.5f, cy))
            x += spacing
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SplitWordHeadline(
    text: String,
    modifier: Modifier = Modifier,
    fontSize: TextUnit = 26.sp,
    color: Color = MaterialTheme.colorScheme.onBackground,
) {
    val words = remember(text) { text.split(" ") }
    var visibleCount by remember(text) { mutableStateOf(0) }
    LaunchedEffect(text) {
        visibleCount = 0
        for (i in words.indices) {
            delay(55L)
            visibleCount = i + 1
        }
    }
    FlowRow(
        modifier = modifier,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        words.forEachIndexed { idx, word ->
            val shown = idx < visibleCount
            val anim = androidx.compose.animation.core.animateFloatAsState(
                targetValue = if (shown) 1f else 0f,
                animationSpec = spring(dampingRatio = Spring.DampingRatioLowBouncy, stiffness = Spring.StiffnessMediumLow),
                label = "word_$idx",
            )
            Text(
                text = word,
                fontSize = fontSize,
                lineHeight = fontSize * 1.15f,
                fontWeight = FontWeight.ExtraBold,
                color = color,
                modifier = Modifier.graphicsLayer {
                    alpha = anim.value
                    translationY = (1f - anim.value) * 24f
                },
            )
        }
    }
}
