"use strict";

window.FieldSweepShared = window.FieldSweepShared || {};

window.FieldSweepShared.CityFamiliarity = Object.freeze({
  format(neighborhoodName, newCorners) {
    return {
      header: "City Familiarity",
      neighborhood: neighborhoodName ? `${neighborhoodName} neighborhood` : "Exploring nearby",
      caption: `${newCorners} New Corners Found`,
    };
  },
});
