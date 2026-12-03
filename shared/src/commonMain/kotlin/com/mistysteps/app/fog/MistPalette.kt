package com.mistysteps.app.fog

import com.mistysteps.app.data.toDegrees
import com.mistysteps.app.data.toRadians
import kotlin.math.asin
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin

/**
 * The colour of the mist through the day, from the sun's height where you are:
 * blue-grey at night, rosy at sunrise and sunset, white by day. Worked out from the
 * clock and your last position, so no weather service is needed.
 */
object MistPalette {

    /** [base]: the even veil (ARGB). [shadowTint], [lightTint]: multipliers for the swirl layers (RGB). */
    data class Colors(val base: Int, val shadowTint: Int, val lightTint: Int)

    private class Key(val elevation: Double, val base: Int, val shadow: Int, val light: Int)

    // Sun elevation in degrees → colours. Kept light enough that the dark status bar icons stay readable.
    // Calm city colours: warm morning cream, crisp sage at midday, and a soft slate at night.
    // Cleared silhouettes can use the teal/sage tint for a reassuring rather than punitive map.
    private val keys = listOf(
        Key(-12.0, argb(236, 40, 54, 68), rgb(84, 111, 116), rgb(152, 173, 164)), // evening slate
        Key(-6.0, argb(236, 82, 99, 107), rgb(112, 137, 134), rgb(176, 194, 179)), // calm dusk
        Key(-1.0, argb(236, 226, 214, 194), rgb(178, 184, 168), rgb(244, 232, 210)), // warm sunrise
        Key(5.0, argb(236, 238, 227, 204), rgb(169, 190, 174), rgb(248, 241, 220)), // morning sage
        Key(12.0, argb(236, 234, 239, 232), rgb(129, 164, 155), rgb(255, 251, 239)), // crisp midday
    )

    fun at(epochMs: Long, lat: Double, lon: Double): Colors = forElevation(sunElevation(epochMs, lat, lon))

    fun forElevation(elevation: Double): Colors {
        if (elevation <= keys.first().elevation) return keys.first().let { Colors(it.base, it.shadow, it.light) }
        if (elevation >= keys.last().elevation) return keys.last().let { Colors(it.base, it.shadow, it.light) }
        val hi = keys.indexOfFirst { it.elevation >= elevation }
        val a = keys[hi - 1]
        val b = keys[hi]
        val t = (elevation - a.elevation) / (b.elevation - a.elevation)
        return Colors(mix(a.base, b.base, t), mix(a.shadow, b.shadow, t), mix(a.light, b.light, t))
    }

    /** The sun's height above the horizon in degrees (low-precision formula, good to ~1°). */
    fun sunElevation(epochMs: Long, lat: Double, lon: Double): Double {
        val d = epochMs / 86_400_000.0 - 10_957.5 // days since J2000 (2000-01-01 12:00 UTC)
        val g = toRadians((357.529 + 0.98560028 * d).mod(360.0))
        val q = (280.459 + 0.98564736 * d).mod(360.0)
        val l = toRadians(q + 1.915 * sin(g) + 0.020 * sin(2 * g))
        val e = toRadians(23.439 - 0.00000036 * d)
        val ra = atan2(cos(e) * sin(l), cos(l))
        val dec = asin(sin(e) * sin(l))
        val gmstDeg = (280.46061837 + 360.98564736629 * d).mod(360.0)
        val ha = toRadians(gmstDeg + lon) - ra
        val phi = toRadians(lat)
        return toDegrees(asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(ha)))
    }

    private fun argb(a: Int, r: Int, g: Int, b: Int) = (a shl 24) or (r shl 16) or (g shl 8) or b
    private fun rgb(r: Int, g: Int, b: Int) = argb(255, r, g, b)

    private fun mix(c1: Int, c2: Int, t: Double): Int {
        fun ch(shift: Int): Int {
            val a = (c1 ushr shift) and 0xff
            val b = (c2 ushr shift) and 0xff
            return (a + (b - a) * t).toInt().coerceIn(0, 255) shl shift
        }
        return ch(24) or ch(16) or ch(8) or ch(0)
    }
}
