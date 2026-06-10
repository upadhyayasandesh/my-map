import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import "./style.css";

// --- Your Cesium ion credentials ---------------------------------
Cesium.Ion.defaultAccessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIxOGUwMTgyYy0yZmMyLTQ4YzktYTIyNS1hNDJjNmVmY2M1NjQiLCJpZCI6NDQyNzEwLCJzdWIiOiJTYW5kZXNoIFVwYWRoeWF5YSIsImlzcyI6Imh0dHBzOi8vYXBpLmNlc2l1bS5jb20iLCJhdWQiOiJUb2tlbiIsImlhdCI6MTc4MTA5ODE4MX0.UOhXapiZgU_AfnmaCL1BAck7NGsp9NFBBuvWfJTvJfI";
const BUILDINGS_ASSET_ID = 4924701;     // <- your CityGML→3D Tiles asset id
const SPLAT_ASSET_ID      = 4547222;    // <- your Gaussian Splat asset id (see Step 7)

// --- Viewer ------------------------------------------------------
const viewer = new Cesium.Viewer("cesiumContainer", {
  // We'll add our own WMS layer, so start without an imagery layer:
  baseLayer: false,
  timeline: false,
  animation: false,
  geocoder: false,
});

// === REQUIREMENT 4: Cesium World Terrain =========================
viewer.scene.setTerrain(
  new Cesium.Terrain(Cesium.CesiumTerrainProvider.fromIonAssetId(1))
);
// (Asset id 1 = Cesium World Terrain. Equivalent to createWorldTerrainAsync().)

// === REQUIREMENT 5: WMS basemap ==================================
// Public, CORS-friendly WMS (terrestris OSM-WMS). Swap for any other.
const wmsLayer = viewer.imageryLayers.addImageryProvider(
  new Cesium.WebMapServiceImageryProvider({
    url: "https://ows.terrestris.de/osm/service",
    layers: "OSM-WMS",
    parameters: { transparent: false, format: "image/png" },
  })
);

// === REQUIREMENT 4: CityGML buildings as 3D Tiles ================
let buildingTileset;
try {
  buildingTileset = await Cesium.Cesium3DTileset.fromIonAssetId(BUILDINGS_ASSET_ID);
  viewer.scene.primitives.add(buildingTileset);
  await viewer.zoomTo(buildingTileset);
} catch (e) {
  console.error("Building tileset failed to load:", e);
}

// === REQUIREMENT 7: External Gaussian Splat tileset =============
// A Gaussian-splat tileset loads exactly like any other 3D Tiles set.
let splatTileset;
try {
  splatTileset = await Cesium.Cesium3DTileset.fromIonAssetId(SPLAT_ASSET_ID);
  viewer.scene.primitives.add(splatTileset);
} catch (e) {
  console.error("Splat tileset failed to load:", e);
}

// ---------------------------------------------------------------
// INTERACTIVITY
// ---------------------------------------------------------------
const info = document.getElementById("info");

// 1) Click-to-inspect a building feature (Cesium3DTileFeature)
const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
handler.setInputAction((movement) => {
  const picked = viewer.scene.pick(movement.position);
  if (picked instanceof Cesium.Cesium3DTileFeature) {
    const names = picked.getPropertyIds();
    let html = "<b>Building attributes</b><br>";
    for (const n of names) html += `${n}: ${picked.getProperty(n)}<br>`;
    info.innerHTML = html;
    // visual feedback
    picked.color = Cesium.Color.YELLOW.withAlpha(0.7);
  } else {
    info.textContent = "No feature here. Click a building.";
  }
}, Cesium.ScreenSpaceEventType.LEFT_CLICK);

// 2) Layer toggles
document.getElementById("toggleBuildings").onchange = (e) => {
  if (buildingTileset) buildingTileset.show = e.target.checked;
};
document.getElementById("toggleSplat").onchange = (e) => {
  if (splatTileset) splatTileset.show = e.target.checked;
};
document.getElementById("toggleWms").onchange = (e) => {
  wmsLayer.show = e.target.checked;
};

// 3) Opacity slider on buildings (3D Tiles style)
document.getElementById("opacity").oninput = (e) => {
  if (!buildingTileset) return;
  const a = parseFloat(e.target.value);
  buildingTileset.style = new Cesium.Cesium3DTileStyle({
    color: `color('white', ${a})`,
  });
};

// 4) Fly-to buttons
document.getElementById("flyBuildings").onclick = () => {
  if (buildingTileset) viewer.flyTo(buildingTileset);
};
document.getElementById("flySplat").onclick = () => {
  if (splatTileset) viewer.flyTo(splatTileset);
};