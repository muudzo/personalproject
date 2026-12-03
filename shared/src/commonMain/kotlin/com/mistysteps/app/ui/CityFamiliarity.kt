package com.mistysteps.app.ui

/** Shared, non-fitness copy for the calm city-familiarity HUD. */
data class CityFamiliarity(val neighborhoodName: String?, val newCorners: Int) {
    fun toPill(): PillContent = PillContent(
        value = "City Familiarity",
        caption = "$newCorners New Corners Found",
        place = neighborhoodName?.let { "$it neighborhood" },
    )
}
