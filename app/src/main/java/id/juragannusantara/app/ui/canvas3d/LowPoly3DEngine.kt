package id.juragannusantara.app.ui.canvas3d

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import id.juragannusantara.app.data.GameCatalog
import id.juragannusantara.app.data.ParticleKind
import id.juragannusantara.app.data.PawnArchetype
import id.juragannusantara.app.data.TileKind
import id.juragannusantara.app.engine.GameState
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin

// Lightweight Pure Kotlin 3D Low-Poly Isometric Projection & Flat-Shading Engine

private data class Vec3(val x: Float, val y: Float, val z: Float)
private data class ProjPt(val sx: Float, val sy: Float, val depth: Float)

private class Camera3D(
    val width: Float,
    val height: Float,
    val yaw: Float,
    val pitch: Float,
    val scale: Float,
    val focusX: Float = 0f,
    val focusZ: Float = 0f,
) {
    private val cy = cos(yaw)
    private val sy = sin(yaw)
    private val cp = cos(pitch)
    private val sp = sin(pitch)

    fun project(v: Vec3): ProjPt {
        val dx = v.x - focusX
        val dz = v.z - focusZ
        val rx = dx * cy - dz * sy
        val rz = dx * sy + dz * cy
        val ry = v.y * cp - rz * sp
        val depth = v.y * sp + rz * cp
        val persp = 28f / (28f - depth.coerceIn(-16f, 16f))
        val sx = width * 0.5f + rx * scale * persp
        val syScreen = height * 0.52f - ry * scale * persp
        return ProjPt(sx, syScreen, depth)
    }
}

private data class DrawItem3D(
    val depth: Float,
    val draw: DrawScope.() -> Unit,
)

private fun Color.shade(factor: Float): Color = Color(
    red = (red * factor).coerceIn(0f, 1f),
    green = (green * factor).coerceIn(0f, 1f),
    blue = (blue * factor).coerceIn(0f, 1f),
    alpha = alpha,
)

private fun polyPath(pts: List<ProjPt>): Path = Path().apply {
    if (pts.isNotEmpty()) {
        moveTo(pts[0].sx, pts[0].sy)
        for (i in 1 until pts.size) lineTo(pts[i].sx, pts[i].sy)
        close()
    }
}

private fun MutableList<DrawItem3D>.addBox3D(
    cam: Camera3D,
    cx: Float,
    baseY: Float,
    cz: Float,
    w: Float,
    h: Float,
    d: Float,
    color: Color,
    strokeColor: Color? = null,
    depthBias: Float = 0f,
) {
    val hw = w * 0.5f
    val hd = d * 0.5f
    val b0 = cam.project(Vec3(cx - hw, baseY, cz - hd))
    val b1 = cam.project(Vec3(cx + hw, baseY, cz - hd))
    val b2 = cam.project(Vec3(cx + hw, baseY, cz + hd))
    val b3 = cam.project(Vec3(cx - hw, baseY, cz + hd))
    val t0 = cam.project(Vec3(cx - hw, baseY + h, cz - hd))
    val t1 = cam.project(Vec3(cx + hw, baseY + h, cz - hd))
    val t2 = cam.project(Vec3(cx + hw, baseY + h, cz + hd))
    val t3 = cam.project(Vec3(cx - hw, baseY + h, cz + hd))

    val centerDepth = cam.project(Vec3(cx, baseY + h * 0.5f, cz)).depth + depthBias
    val faces = listOf(
        Triple(listOf(b0, b1, t1, t0), color.shade(0.72f), (b0.depth + b1.depth + t1.depth + t0.depth) * 0.25f),
        Triple(listOf(b1, b2, t2, t1), color.shade(0.84f), (b1.depth + b2.depth + t2.depth + t1.depth) * 0.25f),
        Triple(listOf(b2, b3, t3, t2), color.shade(0.68f), (b2.depth + b3.depth + t3.depth + t2.depth) * 0.25f),
        Triple(listOf(b3, b0, t0, t3), color.shade(0.78f), (b3.depth + b0.depth + t0.depth + t3.depth) * 0.25f),
    ).sortedBy { it.third }.takeLast(2)

    add(
        DrawItem3D(centerDepth) {
            faces.forEach { (pts, c, _) ->
                val p = polyPath(pts)
                drawPath(p, color = c)
                if (strokeColor != null) drawPath(p, color = strokeColor, style = Stroke(width = 1.2f))
            }
            val topPath = polyPath(listOf(t0, t1, t2, t3))
            drawPath(topPath, color = color.shade(1.06f))
            drawPath(topPath, color = strokeColor ?: Color.White.copy(alpha = 0.14f), style = Stroke(width = 1.4f))
        },
    )
}

private fun MutableList<DrawItem3D>.addPyramid3D(
    cam: Camera3D,
    cx: Float,
    baseY: Float,
    cz: Float,
    radius: Float,
    height: Float,
    color: Color,
    depthBias: Float = 0f,
) {
    val p0 = cam.project(Vec3(cx - radius, baseY, cz - radius))
    val p1 = cam.project(Vec3(cx + radius, baseY, cz - radius))
    val p2 = cam.project(Vec3(cx + radius, baseY, cz + radius))
    val p3 = cam.project(Vec3(cx - radius, baseY, cz + radius))
    val apex = cam.project(Vec3(cx, baseY + height, cz))
    val centerDepth = cam.project(Vec3(cx, baseY + height * 0.45f, cz)).depth + depthBias

    val sides = listOf(
        Triple(listOf(p0, p1, apex), color.shade(0.75f), (p0.depth + p1.depth) * 0.5f),
        Triple(listOf(p1, p2, apex), color.shade(0.95f), (p1.depth + p2.depth) * 0.5f),
        Triple(listOf(p2, p3, apex), color.shade(0.82f), (p2.depth + p3.depth) * 0.5f),
        Triple(listOf(p3, p0, apex), color.shade(1.08f), (p3.depth + p0.depth) * 0.5f),
    ).sortedBy { it.third }

    add(
        DrawItem3D(centerDepth) {
            sides.forEach { (pts, c, _) ->
                val path = polyPath(pts)
                drawPath(path, color = c)
                drawPath(path, color = Color.White.copy(alpha = 0.12f), style = Stroke(width = 1f))
            }
        },
    )
}

private fun MutableList<DrawItem3D>.addBuilding3D(
    cam: Camera3D,
    cx: Float,
    baseY: Float,
    cz: Float,
    level: Int,
    ownerColor: Color,
    festival: Boolean,
    time: Float,
) {
    val cream = Color(0xFFFBF7EE)
    val gold = Color(0xFFF3C45B)
    when (level) {
        0 -> {
            addBox3D(cam, cx, baseY, cz, 0.08f, 0.45f, 0.08f, cream, depthBias = 0.2f)
            addBox3D(cam, cx + 0.12f, baseY + 0.30f, cz, 0.24f, 0.16f, 0.06f, ownerColor, depthBias = 0.25f)
        }
        1 -> { // Warung
            addBox3D(cam, cx, baseY, cz, 0.50f, 0.34f, 0.46f, cream, depthBias = 0.2f)
            addPyramid3D(cam, cx, baseY + 0.34f, cz, 0.34f, 0.28f, ownerColor, depthBias = 0.3f)
        }
        2 -> { // Rumah Adat twin-horned roof
            addBox3D(cam, cx, baseY, cz, 0.62f, 0.44f, 0.50f, cream, depthBias = 0.2f)
            addPyramid3D(cam, cx - 0.18f, baseY + 0.42f, cz, 0.24f, 0.42f, ownerColor, depthBias = 0.35f)
            addPyramid3D(cam, cx + 0.18f, baseY + 0.42f, cz, 0.24f, 0.42f, ownerColor, depthBias = 0.36f)
        }
        3 -> { // Vila Bertingkat
            addBox3D(cam, cx, baseY, cz, 0.68f, 0.40f, 0.58f, cream, depthBias = 0.2f)
            addBox3D(cam, cx, baseY + 0.40f, cz, 0.48f, 0.36f, 0.44f, cream.shade(0.95f), depthBias = 0.3f)
            addPyramid3D(cam, cx, baseY + 0.76f, cz, 0.36f, 0.34f, ownerColor, depthBias = 0.4f)
        }
        else -> { // Landmark Monument with Gold Crown!
            addBox3D(cam, cx, baseY, cz, 0.66f, 0.24f, 0.66f, ownerColor, depthBias = 0.2f)
            addBox3D(cam, cx, baseY + 0.24f, cz, 0.28f, 0.92f, 0.28f, cream, depthBias = 0.35f)
            val bob = sin(time * 3.5f) * 0.06f
            addPyramid3D(cam, cx, baseY + 1.18f + bob, cz, 0.20f, 0.34f, gold, depthBias = 0.5f)
        }
    }

    if (festival) {
        val ringCenter = cam.project(Vec3(cx, baseY + 0.06f, cz))
        val pulse = 1f + sin(time * 5f) * 0.16f
        add(
            DrawItem3D(ringCenter.depth + 0.15f) {
                drawCircle(
                    color = gold.copy(alpha = 0.72f),
                    radius = cam.scale * 0.52f * pulse,
                    center = Offset(ringCenter.sx, ringCenter.sy),
                    style = Stroke(width = 3.5f),
                )
            },
        )
    }
}

private fun MutableList<DrawItem3D>.addPawn3D(
    cam: Camera3D,
    px: Float,
    py: Float,
    pz: Float,
    archetype: PawnArchetype,
    primary: Color,
    secondary: Color,
    isActive: Boolean,
    time: Float,
) {
    val activeHalo = cam.project(Vec3(px, 0.28f, pz))
    if (isActive) {
        add(
            DrawItem3D(activeHalo.depth + 0.1f) {
                val r = cam.scale * (0.42f + sin(time * 5f) * 0.06f)
                drawCircle(Color(0xFFF3C45B).copy(alpha = 0.35f), radius = r, center = Offset(activeHalo.sx, activeHalo.sy))
                drawCircle(Color(0xFFF3C45B), radius = r, center = Offset(activeHalo.sx, activeHalo.sy), style = Stroke(3f))
            },
        )
    }

    // Pedestal
    addBox3D(cam, px, py, pz, 0.48f, 0.12f, 0.48f, Color(0xFF142224), depthBias = 0.6f)

    when (archetype) {
        PawnArchetype.KANCIL -> { // Si Cili Mascot: Emerald vest + warm head + gold udeng + ears!
            addBox3D(cam, px, py + 0.12f, pz, 0.36f, 0.46f, 0.34f, primary, depthBias = 0.68f)
            addBox3D(cam, px, py + 0.58f, pz, 0.34f, 0.30f, 0.34f, Color(0xFFD99B62), depthBias = 0.75f)
            addBox3D(cam, px, py + 0.80f, pz, 0.38f, 0.10f, 0.38f, secondary, depthBias = 0.80f)
            addPyramid3D(cam, px - 0.12f, py + 0.90f, pz, 0.08f, 0.22f, Color(0xFFD99B62), depthBias = 0.85f)
            addPyramid3D(cam, px + 0.12f, py + 0.90f, pz, 0.08f, 0.22f, Color(0xFFD99B62), depthBias = 0.85f)
        }
        PawnArchetype.POCONG -> { // Cute Bang Poci wrapped cloth + jade ribbon + top knot
            addBox3D(cam, px, py + 0.12f, pz, 0.34f, 0.66f, 0.34f, primary, depthBias = 0.68f)
            addBox3D(cam, px, py + 0.40f, pz, 0.38f, 0.10f, 0.38f, secondary, depthBias = 0.75f)
            addPyramid3D(cam, px, py + 0.78f, pz, 0.16f, 0.26f, primary, depthBias = 0.82f)
        }
        PawnArchetype.KUNTI -> { // Graceful Neng Melati + red jasmine accent
            addPyramid3D(cam, px, py + 0.12f, pz, 0.28f, 0.68f, primary, depthBias = 0.68f)
            addBox3D(cam, px, py + 0.72f, pz, 0.28f, 0.26f, 0.28f, Color(0xFFFDE8D8), depthBias = 0.76f)
            addBox3D(cam, px + 0.10f, py + 0.94f, pz, 0.14f, 0.12f, 0.14f, secondary, depthBias = 0.84f)
        }
        PawnArchetype.GARUDA -> { // Winged Garuda Saka
            addBox3D(cam, px, py + 0.12f, pz, 0.34f, 0.56f, 0.34f, primary, depthBias = 0.68f)
            addBox3D(cam, px - 0.32f, py + 0.42f, pz, 0.32f, 0.14f, 0.22f, secondary, depthBias = 0.74f)
            addBox3D(cam, px + 0.32f, py + 0.42f, pz, 0.32f, 0.14f, 0.22f, secondary, depthBias = 0.74f)
            addPyramid3D(cam, px, py + 0.68f, pz, 0.20f, 0.30f, secondary, depthBias = 0.82f)
        }
        PawnArchetype.TUYUL -> { // Yul Juragan + big gold coin hat
            addBox3D(cam, px, py + 0.12f, pz, 0.32f, 0.42f, 0.32f, primary, depthBias = 0.68f)
            addBox3D(cam, px, py + 0.54f, pz, 0.30f, 0.28f, 0.30f, Color(0xFFE8B892), depthBias = 0.75f)
            addBox3D(cam, px, py + 0.82f, pz, 0.44f, 0.10f, 0.44f, secondary, depthBias = 0.82f)
        }
        PawnArchetype.GENDERUWO -> { // Sturdy Mbah Gendru + horns
            addBox3D(cam, px, py + 0.12f, pz, 0.44f, 0.62f, 0.40f, primary, depthBias = 0.68f)
            addPyramid3D(cam, px - 0.14f, py + 0.74f, pz, 0.10f, 0.26f, secondary, depthBias = 0.82f)
            addPyramid3D(cam, px + 0.14f, py + 0.74f, pz, 0.10f, 0.26f, secondary, depthBias = 0.82f)
        }
        else -> {
            addBox3D(cam, px, py + 0.12f, pz, 0.36f, 0.48f, 0.36f, primary, depthBias = 0.68f)
            addBox3D(cam, px, py + 0.60f, pz, 0.30f, 0.26f, 0.30f, Color(0xFFE8B892), depthBias = 0.75f)
            addPyramid3D(cam, px, py + 0.86f, pz, 0.24f, 0.22f, secondary, depthBias = 0.82f)
        }
    }
}

private fun MutableList<DrawItem3D>.addDice3D(
    cam: Camera3D,
    cx: Float,
    baseY: Float,
    cz: Float,
    size: Float,
    value: Int,
    bodyColor: Color,
    pipColor: Color,
) {
    addBox3D(cam, cx, baseY, cz, size, size, size, bodyColor, strokeColor = Color.White.copy(alpha = 0.25f), depthBias = 0.9f)
    val topCenter = cam.project(Vec3(cx, baseY + size + 0.02f, cz))
    val d = cam.scale * size * 0.20f
    val r = (cam.scale * size * 0.085f).coerceIn(2.5f, 6.5f)
    val pips = when (value.coerceIn(1, 6)) {
        1 -> listOf(Offset(0f, 0f))
        2 -> listOf(Offset(-d, -d * 0.6f), Offset(d, d * 0.6f))
        3 -> listOf(Offset(-d, -d * 0.6f), Offset(0f, 0f), Offset(d, d * 0.6f))
        4 -> listOf(Offset(-d, -d * 0.6f), Offset(d, -d * 0.6f), Offset(-d, d * 0.6f), Offset(d, d * 0.6f))
        5 -> listOf(Offset(-d, -d * 0.6f), Offset(d, -d * 0.6f), Offset(0f, 0f), Offset(-d, d * 0.6f), Offset(d, d * 0.6f))
        else -> listOf(Offset(-d, -d * 0.65f), Offset(0f, -d * 0.65f), Offset(d, -d * 0.65f), Offset(-d, d * 0.65f), Offset(0f, d * 0.65f), Offset(d, d * 0.65f))
    }
    add(
        DrawItem3D(topCenter.depth + 1.0f) {
            pips.forEach { off ->
                drawCircle(pipColor, radius = r, center = Offset(topCenter.sx + off.x, topCenter.sy + off.y))
            }
        },
    )
}

@Composable
fun HeroDiorama3DCanvas(
    themeId: String,
    modifier: Modifier = Modifier,
) {
    val theme = GameCatalog.themeById(themeId)
    var userYaw by remember { mutableFloatStateOf(0.55f) }
    var userPitch by remember { mutableFloatStateOf(0.62f) }

    val infinite = rememberInfiniteTransition(label = "dioramaClock")
    val time by infinite.animateFloat(
        initialValue = 0f,
        targetValue = (2 * PI).toFloat(),
        animationSpec = infiniteRepeatable(tween(9000, easing = LinearEasing), RepeatMode.Restart),
        label = "t",
    )

    Canvas(
        modifier = modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                detectDragGestures { change, dragAmount ->
                    change.consume()
                    userYaw += dragAmount.x * 0.008f
                    userPitch = (userPitch + dragAmount.y * 0.005f).coerceIn(0.38f, 1.05f)
                }
            },
    ) {
        val sky = Color(theme.skyHex)
        val ocean = Color(theme.oceanHex)
        val deep = Color(theme.oceanDeepHex)
        val land = Color(theme.landHex)
        val accent = Color(theme.accentHex)
        val particleColor = Color(theme.particleHex)

        drawRect(Brush.verticalGradient(listOf(sky, deep)))

        val cam = Camera3D(
            width = size.width,
            height = size.height,
            yaw = userYaw + sin(time) * 0.22f,
            pitch = userPitch,
            scale = minOf(size.width, size.height) / 10.5f,
        )
        val items = mutableListOf<DrawItem3D>()
        val bob = sin(time * 2f) * 0.14f

        // Floating Island Base
        items.addBox3D(cam, 0f, -0.55f + bob, 0f, 6.2f, 0.45f, 6.2f, ocean, depthBias = -2f)
        items.addBox3D(cam, 0f, -0.10f + bob, 0f, 4.9f, 0.28f, 4.9f, Color(0xFFE8CFA2), depthBias = -1.4f)
        items.addBox3D(cam, 0f, 0.18f + bob, 0f, 4.3f, 0.36f, 4.3f, land, depthBias = -1.0f)

        // Volcano Mountain
        items.addPyramid3D(cam, -1.35f, 0.54f + bob, -1.0f, 1.0f, 1.55f, Color(0xFF2F6F54), depthBias = 0.1f)
        items.addPyramid3D(cam, -1.35f, 1.62f + bob, -1.0f, 0.32f, 0.48f, Color(0xFFF5EFE0), depthBias = 0.2f)

        // Monas Landmark + Rotating Golden Flame
        items.addBox3D(cam, 0.1f, 0.54f + bob, -0.1f, 0.92f, 0.28f, 0.92f, Color(0xFFF5EFE0), depthBias = 0.2f)
        items.addBox3D(cam, 0.1f, 0.82f + bob, -0.1f, 0.32f, 1.75f, 0.32f, Color(0xFFFBF7EE), depthBias = 0.35f)
        items.addPyramid3D(cam, 0.1f, 2.58f + bob + sin(time * 4f) * 0.06f, -0.1f, 0.24f, 0.48f, Color(0xFFF3C45B), depthBias = 0.5f)

        // Rumah Gadang (Sumatera)
        items.addBox3D(cam, 1.35f, 0.54f + bob, 0.85f, 0.98f, 0.50f, 0.62f, Color(0xFF7A3E2C), depthBias = 0.2f)
        items.addPyramid3D(cam, 1.05f, 1.04f + bob, 0.85f, 0.34f, 0.68f, Color(0xFFC8432E), depthBias = 0.35f)
        items.addPyramid3D(cam, 1.65f, 1.04f + bob, 0.85f, 0.34f, 0.68f, Color(0xFFC8432E), depthBias = 0.35f)

        // Pura Candi Bentar (Bali)
        items.addPyramid3D(cam, -1.25f, 0.54f + bob, 1.15f, 0.25f, 1.05f, Color(0xFF9E6240), depthBias = 0.25f)
        items.addPyramid3D(cam, -0.65f, 0.54f + bob, 1.15f, 0.25f, 1.05f, Color(0xFF9E6240), depthBias = 0.25f)

        // Sailing Pinisi Ship
        val sx = cos(time) * 2.85f
        val sz = sin(time) * 2.85f
        items.addBox3D(cam, sx, -0.10f + bob, sz, 0.42f, 0.20f, 0.72f, Color(0xFF783C26), depthBias = 0.4f)
        items.addPyramid3D(cam, sx, 0.10f + bob, sz, 0.22f, 0.68f, Color(0xFFFBF7EE), depthBias = 0.5f)

        // Two Orbiting 3D Dice
        items.addDice3D(cam, -2.3f, 2.0f + sin(time * 2f) * 0.26f, 1.5f, 0.68f, 6, Color(0xFFC8432E), Color(0xFFF3C45B))
        items.addDice3D(cam, 2.3f, 1.9f + cos(time * 2f) * 0.26f, -1.0f, 0.62f, 5, Color(0xFFD99B26), Color(0xFF142224))

        // Render sorted back-to-front
        items.sortedBy { it.depth }.forEach { it.draw(this) }

        // Shimmering Theme Particles
        for (i in 0 until 26) {
            val angle = i * 0.48f + time * 0.6f
            val px = size.width * (0.12f + ((i * 37) % 76) / 100f) + cos(angle) * 14f
            val py = size.height * (0.10f + ((i * 53) % 78) / 100f) + sin(angle * 1.4f) * 14f
            drawCircle(
                color = if (i % 3 == 0) accent.copy(alpha = 0.75f) else particleColor.copy(alpha = 0.75f),
                radius = if (i % 4 == 0) 4.2f else 2.6f,
                center = Offset(px, py),
            )
        }
    }
}

@Composable
fun Board3DCanvas(
    gameState: GameState,
    diceAnimNonce: Int,
    selectedTile: Int?,
    followPawn: Boolean,
    zoom: Float,
    onSelectTile: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val theme = GameCatalog.themeById(gameState.themeId)
    var orbitYaw by remember { mutableFloatStateOf(0.55f) }
    var orbitPitch by remember { mutableFloatStateOf(0.76f) }
    var clockTime by remember { mutableFloatStateOf(0f) }
    var diceAnimProgress by remember { mutableFloatStateOf(1f) }

    // Smooth animated pawn coordinates per playerId
    val pawnX = remember { mutableStateMapOf<String, Float>() }
    val pawnZ = remember { mutableStateMapOf<String, Float>() }
    val pawnHop = remember { mutableStateMapOf<String, Float>() }
    val tileScreenCenters = remember { mutableMapOf<Int, Offset>() }

    LaunchedEffect(diceAnimNonce) {
        if (diceAnimNonce > 0) diceAnimProgress = 0f
    }

    LaunchedEffect(Unit) {
        var lastNanos = 0L
        while (true) {
            withFrameNanos { frameNanos ->
                val dt = if (lastNanos == 0L) 0.016f else ((frameNanos - lastNanos) / 1_000_000_000f).coerceIn(0.001f, 0.05f)
                lastNanos = frameNanos
                clockTime += dt
                if (diceAnimProgress < 1f) {
                    diceAnimProgress = (diceAnimProgress + dt * 1.55f).coerceAtMost(1f)
                }
                gameState.players.forEachIndexed { idx, p ->
                    val tile = GameCatalog.BOARD_TILES[p.position]
                    val a = (idx.toFloat() / maxOf(1, gameState.players.size)) * (2f * PI.toFloat())
                    val tx = tile.x + cos(a) * 0.28f
                    val tz = tile.z + sin(a) * 0.28f
                    val cx = pawnX[p.id] ?: tx
                    val cz = pawnZ[p.id] ?: tz
                    val dist = hypot((tx - cx).toDouble(), (tz - cz).toDouble()).toFloat()
                    if (dist > 0.08f) {
                        pawnX[p.id] = cx + (tx - cx) * (dt * 7.5f).coerceAtMost(1f)
                        pawnZ[p.id] = cz + (tz - cz) * (dt * 7.5f).coerceAtMost(1f)
                        pawnHop[p.id] = (dist * 0.45f).coerceIn(0.15f, 1.0f)
                    } else {
                        pawnX[p.id] = tx
                        pawnZ[p.id] = tz
                        pawnHop[p.id] = (pawnHop[p.id] ?: 0f) * 0.85f
                    }
                }
            }
        }
    }

    Canvas(
        modifier = modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                detectDragGestures { change, drag ->
                    change.consume()
                    orbitYaw += drag.x * 0.0068f
                    orbitPitch = (orbitPitch + drag.y * 0.005f).coerceIn(0.45f, 1.20f)
                }
            }
            .pointerInput(Unit) {
                detectTapGestures { tap ->
                    var bestTile = -1
                    var bestDist = 72f
                    tileScreenCenters.forEach { (idx, pos) ->
                        val d = hypot((pos.x - tap.x).toDouble(), (pos.y - tap.y).toDouble()).toFloat()
                        if (d < bestDist) {
                            bestDist = d
                            bestTile = idx
                        }
                    }
                    if (bestTile != -1) onSelectTile(bestTile)
                }
            },
    ) {
        val sky = Color(theme.skyHex)
        val ocean = Color(theme.oceanHex)
        val oceanDeep = Color(theme.oceanDeepHex)
        val land = Color(theme.landHex)
        val tileBase = Color(theme.tileBaseHex)
        val particleColor = Color(theme.particleHex)

        drawRect(Brush.verticalGradient(listOf(sky, oceanDeep)))

        val activeP = gameState.activePlayer
        val focusX = if (followPawn) (pawnX[activeP.id] ?: 0f) * 0.42f else 0f
        val focusZ = if (followPawn) (pawnZ[activeP.id] ?: 0f) * 0.42f else 0f

        val cam = Camera3D(
            width = size.width,
            height = size.height,
            yaw = orbitYaw,
            pitch = orbitPitch,
            scale = (minOf(size.width, size.height) / 16.4f) * zoom.coerceIn(0.75f, 1.55f),
            focusX = focusX,
            focusZ = focusZ,
        )

        val items = mutableListOf<DrawItem3D>()

        // Animated Low-Poly Ocean Pedestal & Central Archipelago Islands
        val wave = sin(clockTime * 1.8f) * 0.08f
        items.addBox3D(cam, 0f, -0.70f + wave, 0f, 14.4f, 0.56f, 14.4f, oceanDeep, depthBias = -5f)
        items.addBox3D(cam, 0f, -0.14f, 0f, 9.8f, 0.16f, 9.8f, ocean, depthBias = -4f)

        // Sculpted Nusantara Center Islands
        val islands = listOf(
            Triple(-2.3f, 0.6f, 1.6f),
            Triple(-0.3f, 1.5f, 1.45f),
            Triple(0.7f, -1.2f, 1.7f),
            Triple(2.2f, -0.3f, 1.45f),
            Triple(2.6f, 1.7f, 1.25f),
            Triple(-2.0f, -1.8f, 1.15f),
        )
        islands.forEach { (ix, iz, sz) ->
            items.addBox3D(cam, ix, 0.02f, iz, sz, 0.28f, sz * 0.85f, land, depthBias = -3f)
        }

        // Golden Compass Center Emblem
        val compass = cam.project(Vec3(0f, 0.12f, 0f))
        items.add(
            DrawItem3D(compass.depth - 2.2f) {
                drawCircle(
                    color = Color(0xFFD99B26).copy(alpha = 0.7f),
                    radius = cam.scale * 2.0f,
                    center = Offset(compass.sx, compass.sy),
                    style = Stroke(width = 3.5f),
                )
            },
        )

        // All 32 Interactive 3D Low-Poly Tiles
        GameCatalog.BOARD_TILES.forEach { tile ->
            val isCorner = tile.index % 8 == 0
            val w = if (isCorner) 1.38f else 1.26f
            val h = if (isCorner) 0.34f else 0.24f
            val baseCol = when (tile.kind) {
                TileKind.START -> Color(0xFF19A974)
                TileKind.JAIL -> Color(0xFF64748B)
                TileKind.POT -> Color(0xFFD99B26)
                TileKind.TOL_LAUT -> Color(0xFF0284C7)
                TileKind.REZEKI -> Color(0xFF10B981)
                TileKind.TAKDIR -> Color(0xFFC8432E)
                TileKind.FESTIVAL -> Color(0xFFEAB308)
                TileKind.TAX -> Color(0xFF9F1239)
                TileKind.HUB -> Color(0xFF1E40AF)
                TileKind.PROPERTY -> tileBase
            }
            val isSel = selectedTile == tile.index
            items.addBox3D(
                cam = cam,
                cx = tile.x,
                baseY = 0f,
                cz = tile.z,
                w = w,
                h = h,
                d = w,
                color = baseCol,
                strokeColor = if (isSel) Color(0xFFF3C45B) else Color.Black.copy(alpha = 0.18f),
            )
            val screenCenter = cam.project(Vec3(tile.x, h, tile.z))
            tileScreenCenters[tile.index] = Offset(screenCenter.sx, screenCenter.sy)

            // Island color strip bar
            if (tile.kind == TileKind.PROPERTY && tile.island != null) {
                items.addBox3D(
                    cam = cam,
                    cx = tile.x,
                    baseY = h,
                    cz = tile.z,
                    w = w * 0.86f,
                    h = 0.08f,
                    d = w * 0.30f,
                    color = Color(tile.island.colorHex),
                    depthBias = 0.08f,
                )
            }

            // Golden Gerbang Nusantara archway on Start tile
            if (tile.kind == TileKind.START) {
                items.addBox3D(cam, tile.x - 0.38f, h, tile.z - 0.36f, 0.16f, 0.72f, 0.16f, Color(0xFFD99B26), depthBias = 0.3f)
                items.addBox3D(cam, tile.x + 0.38f, h, tile.z - 0.36f, 0.16f, 0.72f, 0.16f, Color(0xFFD99B26), depthBias = 0.3f)
                items.addBox3D(cam, tile.x, h + 0.70f, tile.z - 0.36f, 0.96f, 0.18f, 0.22f, Color(0xFFF3C45B), depthBias = 0.35f)
            }
        }

        // Owned 3D Low-Poly Buildings & Landmarks
        gameState.properties.forEach { (idx, prop) ->
            val tile = GameCatalog.BOARD_TILES[idx]
            val owner = gameState.players.firstOrNull { it.id == prop.ownerId } ?: return@forEach
            items.addBuilding3D(
                cam = cam,
                cx = tile.x,
                baseY = 0.28f,
                cz = tile.z,
                level = prop.level,
                ownerColor = Color(owner.colorHex),
                festival = prop.festivalRounds > 0,
                time = clockTime,
            )
        }

        // 3D Animated Tumbling Dice in Center
        val bounce = if (diceAnimProgress < 1f) sin(diceAnimProgress * PI.toFloat()) * 2.1f else 0f
        val d1Val = if (diceAnimProgress < 0.8f) ((clockTime * 18).toInt() % 6) + 1 else gameState.lastDice.first
        val d2Val = if (diceAnimProgress < 0.8f) ((clockTime * 21 + 2).toInt() % 6) + 1 else gameState.lastDice.second
        items.addDice3D(cam, -0.78f, 0.34f + bounce, 0f, 0.82f, d1Val, Color(0xFFC8432E), Color(0xFFF3C45B))
        items.addDice3D(cam, 0.78f, 0.34f + bounce * 0.9f, 0.15f, 0.82f, d2Val, Color(0xFFFBF7EE), Color(0xFF142224))

        // Distinct 3D Low-Poly Pawns with Parabolic Hop
        gameState.players.forEachIndexed { idx, p ->
            if (p.bankrupt) return@forEachIndexed
            val tile = GameCatalog.BOARD_TILES[p.position]
            val px = pawnX[p.id] ?: tile.x
            val pz = pawnZ[p.id] ?: tile.z
            val hop = pawnHop[p.id] ?: 0f
            val isAct = idx == gameState.turnIndex && gameState.phase != id.juragannusantara.app.engine.MatchPhase.GAME_OVER
            val idleBob = if (isAct) abs(sin(clockTime * 4.5f)) * 0.22f else 0f
            val charDef = GameCatalog.characterById(p.characterId)
            items.addPawn3D(
                cam = cam,
                px = px,
                py = 0.26f + hop * 0.75f + idleBob,
                pz = pz,
                archetype = charDef.archetype,
                primary = Color(p.colorHex),
                secondary = Color(charDef.secondaryColor),
                isActive = isAct,
                time = clockTime,
            )
        }

        // Painter's depth-sort draw pass
        items.sortedBy { it.depth }.forEach { it.draw(this) }

        // Ambient Theme Particles
        for (i in 0 until 24) {
            val seedX = ((i * 41) % 94) / 100f + 0.03f
            val speedY = when (theme.particleKind) {
                ParticleKind.RAIN -> 0.55f
                ParticleKind.LANTERNS -> -0.10f
                else -> 0.06f
            }
            val rawY = (((i * 29) % 100) / 100f + clockTime * speedY)
            val normY = ((rawY % 1f) + 1f) % 1f
            val sx = size.width * seedX + sin(clockTime * 1.4f + i) * (if (theme.particleKind == ParticleKind.RAIN) 2f else 12f)
            val sy = size.height * normY
            if (theme.particleKind == ParticleKind.RAIN) {
                drawLine(particleColor.copy(alpha = 0.55f), Offset(sx, sy), Offset(sx - 3f, sy + 14f), strokeWidth = 2f)
            } else {
                drawCircle(
                    color = particleColor.copy(alpha = 0.72f),
                    radius = if (theme.particleKind == ParticleKind.LANTERNS) 5.5f else if (i % 3 == 0) 4f else 2.5f,
                    center = Offset(sx, sy),
                )
            }
        }
    }
}
