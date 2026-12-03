"use strict";

const STORAGE_KEY = "fieldsweep-probe-v1";
const METERS_PER_DEG_LAT = 111320;

const state = {
  cycleId: 1,
  cycleStartedAt: Date.now(),
  vehicleMode: "walking",
  gpsDrops: 0,
  coveredCells: {},
  pins: [],
  cycles: [],
  zones: [],
  position: null,
  lastPosition: null,
  selectedPinCategory: null,
  activePinId: null,
  mediaRecorder: null,
  audioChunks: [],
  photoRef: null,
  watchId: null,
  viewport: null,
};

const $ = (id) => document.getElementById(id);
const canvas = $("mapCanvas");
const ctx = canvas.getContext("2d");

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return;
    Object.assign(state, saved);
  } catch (_) {}
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    cycleId: state.cycleId,
    cycleStartedAt: state.cycleStartedAt,
    vehicleMode: state.vehicleMode,
    gpsDrops: state.gpsDrops,
    coveredCells: state.coveredCells,
    pins: state.pins,
    cycles: state.cycles,
  }));
}

function meterOffsetScale(lat) {
  return { lat: 1 / METERS_PER_DEG_LAT, lon: 1 / (METERS_PER_DEG_LAT * Math.max(.1, Math.cos(lat * Math.PI / 180))) };
}

function cellKey(lat, lon) {
  const scale = meterOffsetScale(lat);
  const gridLat = 20 * scale.lat;
  const gridLon = 20 * scale.lon;
  return `${Math.round(lat / gridLat)}:${Math.round(lon / gridLon)}`;
}

function clearAround(lat, lon, radiusM = 25) {
  const scale = meterOffsetScale(lat);
  const latRadius = radiusM * scale.lat;
  const lonRadius = radiusM * scale.lon;
  const gridLat = 20 * scale.lat;
  const gridLon = 20 * scale.lon;
  for (let y = lat - latRadius; y <= lat + latRadius + gridLat; y += gridLat) {
    for (let x = lon - lonRadius; x <= lon + lonRadius + gridLon; x += gridLon) {
      const dy = (y - lat) / scale.lat;
      const dx = (x - lon) / scale.lon;
      if (dx * dx + dy * dy <= radiusM * radiusM) state.coveredCells[cellKey(y, x)] = true;
    }
  }
  saveState();
  updateStatus();
  drawMap();
}

function pointInRing(lon, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    const intersect = ((yi > lat) !== (yj > lat)) &&
      (lon < (xj - xi) * (lat - yi) / ((yj - yi) || 1e-12) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function coverageForFeature(feature) {
  const ring = feature.geometry.coordinates[0];
  const lons = ring.map((p) => p[0]);
  const lats = ring.map((p) => p[1]);
  const minLon = Math.min(...lons), maxLon = Math.max(...lons);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  let tested = 0, covered = 0;
  const cols = 28, rows = 28;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lon = minLon + (c + .5) * (maxLon - minLon) / cols;
      const lat = minLat + (r + .5) * (maxLat - minLat) / rows;
      if (!pointInRing(lon, lat, ring)) continue;
      tested++;
      if (state.coveredCells[cellKey(lat, lon)]) covered++;
    }
  }
  return tested ? Math.round(covered * 100 / tested) : 0;
}

function overallCoverage() {
  if (!state.zones.length) return 0;
  const values = state.zones.map(coverageForFeature);
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function updateStatus() {
  $("cycleLabel").textContent = `#${state.cycleId}`;
  $("modeLabel").textContent = state.vehicleMode === "vehicle" ? "Vehicle" : "Walking";
  const active = activeZone();
  $("zoneLabel").textContent = active?.properties.name || "Property coverage";
  $("coverageLabel").textContent = active ? `${coverageForFeature(active)}% inspected` : `${overallCoverage()}% inspected`;
  const familiar = window.FieldSweepShared?.CityFamiliarity?.format(
    active?.properties.name,
    Object.keys(state.coveredCells).length,
  );
  if (familiar) $("familiarityLabel").textContent = familiar.caption;
  renderCycleHistory();
}

function activeZone() {
  if (!state.position || !state.zones.length) return state.zones[0] || null;
  const [lon, lat] = [state.position.lon, state.position.lat];
  return state.zones.find((zone) => pointInRing(lon, lat, zone.geometry.coordinates[0])) || state.zones[0];
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawMap();
}

function getViewport() {
  if (state.viewport) return state.viewport;
  const all = state.zones.flatMap((zone) => zone.geometry.coordinates[0]);
  if (!all.length) return { minLon: -17.85, maxLon: -17.79, minLat: 31.02, maxLat: 31.07 };
  const lons = all.map((p) => p[0]), lats = all.map((p) => p[1]);
  const padLon = (Math.max(...lons) - Math.min(...lons)) * .08;
  const padLat = (Math.max(...lats) - Math.min(...lats)) * .12;
  return { minLon: Math.min(...lons) - padLon, maxLon: Math.max(...lons) + padLon, minLat: Math.min(...lats) - padLat, maxLat: Math.max(...lats) + padLat };
}

function project(lon, lat) {
  const rect = canvas.getBoundingClientRect();
  const view = getViewport();
  return {
    x: (lon - view.minLon) / (view.maxLon - view.minLon) * rect.width,
    y: (view.maxLat - lat) / (view.maxLat - view.minLat) * rect.height,
  };
}

function unproject(x, y) {
  const rect = canvas.getBoundingClientRect();
  const view = getViewport();
  return {
    lon: view.minLon + x / rect.width * (view.maxLon - view.minLon),
    lat: view.maxLat - y / rect.height * (view.maxLat - view.minLat),
  };
}

function drawMap() {
  if (!canvas.width || !canvas.height) return;
  const rect = canvas.getBoundingClientRect();
  ctx.clearRect(0, 0, rect.width, rect.height);

  const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
  gradient.addColorStop(0, "#9fb7a4");
  gradient.addColorStop(1, "#6d806f");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, rect.width, rect.height);

  ctx.strokeStyle = "rgba(255,255,255,.10)";
  ctx.lineWidth = 1;
  const view = getViewport();
  for (let i = 0; i <= 10; i++) {
    const x = rect.width * i / 10;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, rect.height); ctx.stroke();
    const y = rect.height * i / 10;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(rect.width, y); ctx.stroke();
  }

  for (const zone of state.zones) {
    const ring = zone.geometry.coordinates[0];
    ctx.beginPath();
    ring.forEach((point, i) => {
      const p = project(point[0], point[1]);
      i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = "rgba(238, 216, 166, .34)";
    ctx.fill();
    ctx.strokeStyle = "rgba(248, 243, 232, .92)";
    ctx.lineWidth = 2;
    ctx.stroke();

    const center = ring.reduce((acc, p) => ({ lon: acc.lon + p[0], lat: acc.lat + p[1] }), { lon: 0, lat: 0 });
    const count = ring.length;
    const label = project(center.lon / count, center.lat / count);
    ctx.fillStyle = "#17202a";
    ctx.font = "800 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(zone.properties.name, label.x, label.y);
  }

  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(40, 48, 55, .78)";
  ctx.fillRect(0, 0, rect.width, rect.height);
  ctx.globalCompositeOperation = "destination-out";
  for (const key of Object.keys(state.coveredCells)) {
    const [latIndex, lonIndex] = key.split(":").map(Number);
    const scale = meterOffsetScale(31);
    const lat = latIndex * 20 * scale.lat;
    const lon = lonIndex * 20 * scale.lon;
    const p = project(lon, lat);
    const radius = Math.max(5, 20 * rect.width / (view.maxLon - view.minLon) * scale.lon);
    ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  for (const pin of state.pins) {
    if (pin.cycleId !== state.cycleId) continue;
    const p = project(pin.lon, pin.lat);
    ctx.beginPath(); ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
    ctx.fillStyle = pin.category.startsWith("Fence") ? "#f2b84b" : pin.category.startsWith("Water") ? "#65b5d9" : pin.category.startsWith("Crop") ? "#85b968" : "#c85a54";
    ctx.fill(); ctx.strokeStyle = "#17202a"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#17202a"; ctx.font = "900 13px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(pin.category.startsWith("Fence") ? "F" : pin.category.startsWith("Water") ? "W" : pin.category.startsWith("Crop") ? "C" : "L", p.x, p.y);
  }

  if (state.position) {
    const p = project(state.position.lon, state.position.lat);
    ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#f8f3e8"; ctx.fill(); ctx.strokeStyle = "#17202a"; ctx.lineWidth = 3; ctx.stroke();
  }
}

async function loadZones() {
  try {
    const response = await fetch("property-zones.json");
    if (response.ok) {
      const geojson = await response.json();
      state.zones = geojson.features;
    }
  } catch (_) {}
  if (!state.zones.length) {
    state.zones = [{ type: "Feature", properties: { id: "north-paddock", name: "North Paddock" }, geometry: { type: "Polygon", coordinates: [[[-17.835,31.050],[-17.835,31.060],[-17.820,31.060],[-17.820,31.050]]] } }];
  }
  updateStatus(); resizeCanvas();
}

function handleLocation(lat, lon, speedMps) {
  const threshold = state.vehicleMode === "vehicle" ? 35 : 15;
  if (Number.isFinite(speedMps) && speedMps * 3.6 > threshold) {
    $("mapHint").textContent = `Transit ignored · above ${threshold} km/h`;
    return;
  }
  state.lastPosition = state.position;
  state.position = { lat, lon, timestamp: Date.now() };
  state.gpsDrops++;
  clearAround(lat, lon, state.vehicleMode === "vehicle" ? 35 : 25);
  $("mapHint").textContent = "Coverage updated from GPS";
  saveState();
}

function startGeolocation() {
  if (!navigator.geolocation) {
    $("mapHint").textContent = "Geolocation unavailable · tap the map to mark coverage";
    return;
  }
  state.watchId = navigator.geolocation.watchPosition((fix) => {
    handleLocation(fix.coords.latitude, fix.coords.longitude, fix.coords.speed);
  }, () => {
    $("mapHint").textContent = "Location unavailable · tap the map or enable GPS";
  }, { enableHighAccuracy: true, maximumAge: 1500, timeout: 10000 });
}

canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  const point = unproject(event.clientX - rect.left, event.clientY - rect.top);
  clearAround(point.lat, point.lon, state.vehicleMode === "vehicle" ? 35 : 25);
  state.position = { lat: point.lat, lon: point.lon, timestamp: Date.now() };
  $("mapHint").textContent = "Manual coverage mark added";
  saveState();
});

$("locateButton").addEventListener("click", startGeolocation);

function openSheet(id) { $(id).classList.add("open"); $(id).setAttribute("aria-hidden", "false"); }
function closeSheet(id) { $(id).classList.remove("open"); $(id).setAttribute("aria-hidden", "true"); }

function dropPin(category) {
  const point = state.position || { lat: 31.052, lon: -17.820, timestamp: Date.now() };
  const pin = {
    id: `${Date.now()}`,
    cycleId: state.cycleId,
    lat: point.lat,
    lon: point.lon,
    time: Date.now(),
    category,
    photoRef: null,
    audioRef: null,
  };
  state.pins.push(pin);
  state.activePinId = pin.id;
  state.selectedPinCategory = category;
  state.photoRef = null;
  $("pinCategoryTitle").textContent = category;
  $("attachmentStatus").textContent = "No optional attachment";
  saveState(); drawMap(); openSheet("pinSheet");
}

[ ["fenceButton", "Fence/Gate"], ["waterButton", "Water/Irrigation"], ["cropButton", "Crop/Pest"], ["livestockButton", "Livestock/Asset"] ].forEach(([id, category]) => {
  $(id).addEventListener("click", () => dropPin(category));
});
$("closePin").addEventListener("click", () => closeSheet("pinSheet"));
$("dropPinButton").addEventListener("click", () => {
  closeSheet("pinSheet");
  $("mapHint").textContent = "Field issue pin dropped";
});

$("photoInput").addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  state.photoRef = file.name;
  const pin = state.pins.find((item) => item.id === state.activePinId);
  if (pin) pin.photoRef = file.name;
  $("attachmentStatus").textContent = `Photo reference: ${file.name}`;
  saveState();
});

$("recordButton").addEventListener("click", async () => {
  const button = $("recordButton");
  if (state.mediaRecorder && state.mediaRecorder.state === "recording") {
    state.mediaRecorder.stop();
    button.textContent = "Record Memo";
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    $("attachmentStatus").textContent = "Audio recording not supported in this browser";
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.mediaRecorder = new MediaRecorder(stream);
    state.audioChunks = [];
    state.mediaRecorder.ondataavailable = (event) => state.audioChunks.push(event.data);
    state.mediaRecorder.onstop = () => {
      const blob = new Blob(state.audioChunks, { type: "audio/webm" });
      const ref = `audio-memo-${Date.now()}.webm`;
      const pin = state.pins.find((item) => item.id === state.activePinId);
      if (pin) pin.audioRef = ref;
      $("attachmentStatus").textContent = `Audio memo: ${ref}`;
      saveState();
      stream.getTracks().forEach((track) => track.stop());
    };
    state.mediaRecorder.start();
    button.textContent = "Stop Memo";
  } catch (_) {
    $("attachmentStatus").textContent = "Microphone permission not granted";
  }
});

$("settingsButton").addEventListener("click", () => openSheet("settingsSheet"));
$("closeSettings").addEventListener("click", () => closeSheet("settingsSheet"));

$("vehicleMode").addEventListener("change", (event) => {
  state.vehicleMode = event.target.value;
  saveState(); updateStatus();
});

$("startCycleButton").addEventListener("click", () => {
  if (!confirm("Archive this cycle and reset uninspected land?")) return;
  state.cycles.unshift({
    cycleId: state.cycleId,
    archivedAt: Date.now(),
    coveragePct: overallCoverage(),
    durationSec: Math.round((Date.now() - state.cycleStartedAt) / 1000),
    vehicleMode: state.vehicleMode,
    pinsDropped: state.pins.filter((pin) => pin.cycleId === state.cycleId).length,
    gpsDropCount: state.gpsDrops,
  });
  state.cycleId++;
  state.cycleStartedAt = Date.now();
  state.gpsDrops = 0;
  state.coveredCells = {};
  saveState();
  updateStatus(); drawMap();
  $("mapHint").textContent = "New inspection cycle started";
});

function renderCycleHistory() {
  $("cycleHistory").innerHTML = state.cycles.length
    ? state.cycles.slice(0, 8).map((cycle) => `<div class="cycle-row"><span>Cycle #${cycle.cycleId}</span><strong>${cycle.coveragePct}%</strong></div>`).join("")
    : `<div class="cycle-row"><span>No archived cycles</span><strong>—</strong></div>`;
}

function telemetryRows() {
  return state.zones.map((zone) => ({
    cycle_id: state.cycleId,
    zone_id: zone.properties.id,
    coverage_pct: coverageForFeature(zone),
    duration_sec: Math.round((Date.now() - state.cycleStartedAt) / 1000),
    vehicle_mode: state.vehicleMode,
    pins_dropped: state.pins.filter((pin) => pin.cycleId === state.cycleId).length,
    gps_drop_count: state.gpsDrops,
  }));
}

function download(name, type, content) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

$("exportJsonButton").addEventListener("click", () => {
  download(`fieldsweep-cycle-${state.cycleId}.json`, "application/json", JSON.stringify({ cycle_id: state.cycleId, generated_at: new Date().toISOString(), zones: telemetryRows(), pins: state.pins.filter((pin) => pin.cycleId === state.cycleId) }, null, 2));
});

$("exportCsvButton").addEventListener("click", () => {
  const rows = telemetryRows();
  const keys = ["cycle_id", "zone_id", "coverage_pct", "duration_sec", "vehicle_mode", "pins_dropped", "gps_drop_count"];
  const csv = [keys.join(","), ...rows.map((row) => keys.map((key) => JSON.stringify(row[key])).join(","))].join("\n");
  download(`fieldsweep-cycle-${state.cycleId}.csv`, "text/csv", csv);
});

function drawSummary() {
  const summary = $("summaryCanvas");
  const sctx = summary.getContext("2d");
  sctx.fillStyle = "#17202a"; sctx.fillRect(0, 0, 1080, 1080);
  sctx.fillStyle = "#f8f3e8"; sctx.fillRect(42, 42, 996, 996);
  sctx.fillStyle = "#17202a"; sctx.textAlign = "left";
  sctx.font = "800 58px Arial"; sctx.fillText("FieldSweep Inspection", 88, 145);
  sctx.fillStyle = "#a16b20"; sctx.font = "800 34px Arial"; sctx.fillText(`Cycle #${state.cycleId} · ${new Date().toLocaleDateString()}`, 88, 205);

  let y = 300;
  for (const zone of state.zones) {
    const coverage = coverageForFeature(zone);
    sctx.fillStyle = "#263444"; sctx.font = "700 32px Arial";
    sctx.fillText(zone.properties.name, 88, y);
    sctx.fillStyle = "#d4d9d6"; sctx.fillRect(88, y + 24, 680, 22);
    sctx.fillStyle = coverage >= 80 ? "#6f9b79" : coverage >= 40 ? "#d69b3f" : "#c85a54";
    sctx.fillRect(88, y + 24, 680 * coverage / 100, 22);
    sctx.fillStyle = "#17202a"; sctx.textAlign = "right"; sctx.font = "900 34px Arial";
    sctx.fillText(`${coverage}%`, 990, y + 12); sctx.textAlign = "left";
    y += 145;
  }

  const pins = state.pins.filter((pin) => pin.cycleId === state.cycleId);
  sctx.fillStyle = "#263444"; sctx.font = "700 32px Arial";
  sctx.fillText(`Issue pins: ${pins.length}`, 88, 905);
  sctx.fillText(`GPS drops: ${state.gpsDrops}`, 88, 955);
  sctx.fillStyle = "#a16b20"; sctx.font = "800 26px Arial";
  sctx.fillText("Amber/slate areas = uninspected land", 88, 1010);
}

$("summaryButton").addEventListener("click", () => {
  drawSummary();
  $("summaryDialog").showModal();
});
$("closeSummary").addEventListener("click", () => $("summaryDialog").close());
$("downloadSummary").addEventListener("click", () => {
  $("summaryCanvas").toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = `fieldsweep-cycle-${state.cycleId}.png`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }, "image/png");
});

window.addEventListener("resize", resizeCanvas);
loadState();
$("vehicleMode").value = state.vehicleMode;
loadZones();
updateStatus();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
