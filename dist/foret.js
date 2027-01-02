import {mountMapProbe,animateMapProbe} from './patrol-s19-visual.js';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {createTouchOrbit, TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-edge-v56';
import {EAST_FROM,buildEastPier,detailEastWedge,eastCoping} from './m07-east-arcades.js?v=1';
import {profileLowerBank,trimDryShore,localBankWidth} from './m07-water-bank-profile.js?v=1';
import {entrySignFrame,keepEntrySignFace,offsetEntrySign} from './m07-entry-sign.js?v=1';
import {tuneExitTrees,exitUnderwood,buildExitRootFlare} from './m07-exit-woodland.js?v=1';
import {easternReach,easternBanks} from './m07-eastern-reach.js?v=1';
import {buildM07CourtWreck,compactM07Vestiges,M07_WRECK_POSE} from './m07-court-wreck.js?v=1';
import {FREIGHT_GROUPS,attachM07CourtFreight} from './m07-court-freight.js?v=1';
import {westBankTone,attachWestBankSente} from './m07-west-bank-approach.js?v=1';
import {m07GalleryAt,m07GalleryVaultCut} from './m07-lateral-gallery-plan.js?v=breach-1';
import {buildM07LateralGallery} from './m07-lateral-gallery.js?v=breach-1';
import {m07CavePerimeter,makeM07CavePropsPassive} from './m07-cave-perimeter.js?v=1';
import {buildM07BankMast} from './m07-bank-mast.js?v=1';
import {vaultRockProfile,vaultTint} from './m07-vault-bedding.js?v=1';
import {buildM07CaveRack} from './m07-cave-rack.js?v=1';
import {NORTH_FALL_CORE,northFallPlan,darkenNorthFallFoot,addNorthFallSkirt} from './m07-north-fall.js?v=1';
import {m07Fracture} from './m07-aqueduct-fractures.js?v=1';
import {attachM07BarrelDepot} from './m07-barrel-depot.js?v=1';
import {mergeIndexedM07} from './m07-indexed-static.js?v=1';
import {attachM07ForestFloor,planM07ForestFloor} from './m07-forest-floor.js?v=1';
import {attachM07Weeds,planM07Weeds} from './m07-weeds.js?v=sous-bois-2-animation-fluide-1';
import {createM07IPhoneHorizon,m07UseIPhoneHorizon} from './m07-iphone-horizon.js?v=tight-v47';
import {makeM07PlantViewGate} from './m07-render-cost.js?v=tight-v47';
import {m07AmbulanceCollider,fitM07Ambulance} from './m07-evac-metric.js?v=1';
import {mountM07CourtTriage,courtStretcherCollider,wearM07CourtWreck} from './m07-court-triage.js?v=3';
import {buildM07WestCourtGate,westGateBodies,westCourtPaved} from './m07-west-court-gate.js?v=2';
import {buildM07ServiceAnnex,isServiceApron,serviceCoolerCollider,serviceApronGrade} from './m07-service-annex.js?v=2';
import {buildM07CentreParvis} from './m07-centre-parvis.js?v=1';
import {buildM07CentreLink,isCentreLinkPaving,centreLinkColliders} from './m07-centre-link.js?v=1';
import {SERVER_BAY,serverRoomColliders,mountM07ServerRoom,isServerApron,serverRoomShade} from './m07-server-room.js?v=2';
import {mountM07MillDrive,m07MillDriveColliders,m07MillDriveApron} from './m07-mill-drive.js?v=grain-3-hf-v1';
import {m07PileFootSpec,makeM07PileFoot} from './m07-aqueduct-piles.js?v=assise-2';
import {buildMillAqueductLink,millApproachDistance,millValveApronClear} from './m07-mill-aqueduct-link.js?v=2';
import {buildM07FallenPylon,m07PylonCollision,m07PylonClearance} from './m07-fallen-pylon.js?v=2';
import {buildM07FirstWoodland,m07WoodlandLaneCore,m07DeadwoodCollisions} from './m07-first-woodland.js?v=chablis-2';
import {m07LisiereRoadClear} from './m07-lisiere-asphalt.js?v=2';
import {buildM07AegisEntry,m07GateLaneClear} from './m07-aegis-entry.js?v=lisiere-road-8';
import {attachM07WinchApron,m07WinchApronClear} from './m07-winch-apron.js?v=2';
import {buildM07Ford,createM07FordFinish,fordShorePath,fordStoneAt} from './m07-ford.js?v=raccords-4';
import {sampleCascadeImpact} from './m07-impact-water.js?v=1';
import {attachCascadeEddies} from './m07-cascade-eddies.js?v=impact-4';
import {buildM07MillSeuil} from './m07-mill-seuil.js?v=2';
import {buildMillBankTrail,millBankTrailClear} from './m07-mill-bank-trail.js?v=1';
import {bankSurfaceSampler,bankLaneContains,buildCascadeBank} from './m07-cascade-bank.js?v=humus-3';
import {M07_MOUTH,clipCaveMouthTerrain,isCaveMouthPlant,buildM07CaveMouth} from './m07-cave-mouth.js?v=1';
import {M07_MODELS,m07ModelAnchors,replaceM07Model} from './m07-blender-models.js';
import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {createGeologicalSurface} from './pw-geologic-surface.js?v=2';
import {ridge07,rockRib} from './campaign-massif-sculpt.js?v=cretes-1';
import {m07PerimeterParts} from './mid-campaign-cover-shapes.js?v=m07-portail-2';
import {buildM07Footing} from './m07-centre-footing.js';
import {buildM07ExtractionGateway,southGatewayBodies} from './m07-extraction-gateway.js?v=appuis-2';
import {createSoftShadowCoverage} from './soft-shadow-coverage.js';
import {watchShadowMode,shadowsEnabled,shadowAppearance} from './shadow-options.js';
import {gradeExteriorRock} from './campaign-exterior-profiles.js?v=1';
import {buildCentreShell} from './m07-centre-shell.js?v=service-2-veille-2';
import {MEDICAL_BAY,MEDICAL_ARCHIVE,MEDICAL_CASES,M07_DOSSIER_READER,m07DossierReachable,archiveSolids} from './m07-medical-bay-spec.js?v=lecteur-1';
import {M07_TERRAIN_KINDS,m07TerrainKind,divideTerrainIndices,installM07TerrainScans} from './m07-ground-palette.js?v=pierre-strates-1-hf-v1';
import {createRescueVehicle} from './rescue-vehicle-detail.js';
import {createPhotoResponse} from './world-material-response.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {M07_CENTRE_PLATES,M07_LISIERE,M07_AEGIS_PLATES} from './m07-route-plates.js';
import {caveRockBand,caveRoofRelief} from './m07-cave-finish.js?v=suinte-1';
import {buildM07FallenStone,m07MillRubbleOccupies,planM07MillRubble} from './m07-mill-rubble.js';
import {buildM07MillWall,createM07MillFinish,finishM07MillStone} from './m07-mill-finish.js?v=couronnement-1';
import {createM07AqueductFinish,finishM07StoneGeometry,m07MortarKey} from './m07-aqueduct-finish.js';
import {m07ArchProfile,m07ArchWedge,M07_WALK_FINISH,M07_CENTRE_THRESHOLD,m07PlantOnHardscape} from './m07-masonry.js';
import {createFunctionalProp} from './functional-props.js';
import {createCivilCar} from './civil-vehicle-detail.js';
import {createLisiereTruck,lisiereTruckPose} from './m07-lisiere-truck.js?v=1';
import { createCascadeWater,rippleNormalMap } from './water-detail.js';
import { sourceCliffRelief,shapeSourceStone,sourceWaterRibbon } from './m07-source-terrain.js';
import { createChapterHorizon } from './chapter-horizon.js?v=massifs-campagne-1';
import { TREE_FOOT_RADIUS } from './m07-living-canopy.js';
import { createM07ProcMaterials,thinM07Trees } from './m07-tree-materials.js?v=1';
import {createM07AiryTree,m07SkirtSampler} from './m07-airy-trees.js?v=1';
import { createM07PlantGrid,m07CanopyRadius,selectM07TreeLOD } from './m07-forest-visibility.js';
import {addHideoutDebrief} from './hideout-links.js';
import {inertialMove,PLAYER_SPEEDS,TOUCH_SPEED_MULTIPLIER,touchAnalogSprint} from './locomotion.js';
import {frameDelta} from './frame-timing.js';
import {createFPSMotion} from './fps-motion.js';
import {microSurfaceMaps} from './fps-environments.js';
import {createNeriticSurface} from './neritic-surface.js?v=m07-impact-2';
import {rendererLabel} from './renderer-policy.js';
// PROTOTYPE — forêt des Sources (chapitre 07 « Mémoires locales », docs/pink-wars/SCENARIO_CH07_MEMOIRES_LOCALES.md).
// Banc d'essai de performance, sans combat : un vallon de 200 × 200 m avec sous-bois, rivière et gué, moulin et
// aqueduc en ruine, cascade, bassin et entrée de grotte praticable. Tout est généré ici (aucun modèle téléchargé).
// Principes : la végétation est dessinée en série (InstancedMesh) par espèce et par niveau de détail ; toutes les
// 0,1 s, chaque instance est rangée dans le bon niveau (proche / moyen / image plate) et écartée si elle sort du
// champ de vision. Le feuillage est découpé (alphaTest), jamais transparent. L'eau défile par décalage de texture,
// sans réflexion calculée. Fonctionne avec WebGPU et avec le repli WebGL ; ?quality=low|high, ?bench=1.
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createCompatibleRenderer,graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {linesFor,lineSeconds,logFor,ENDING} from './m07-story.js';
import {softCube,softEnough} from './soft-pieces.js';
import {createM07Hud} from './m07-hud.js?v=2';
import {configureNanoForge,discoverNanoBlueprint,nanoSnapshot,collectResearchPlan} from './nano-forge.js';
import {findsForLevel,readResearch} from './research-finds.js';
import {createNanoForgeFX} from './nano-forge-fx.js?v=recherche-1';

import {woodlandPatch,woodlandHeightDelta,woodlandStones,woodlandRockGeometry,woodlandRockFootprint,woodlandRockMaterial} from './m07-woodland-relief.js?v=1';
import {planM07Riverbed,makeM07RiverbedGeometry} from './m07-riverbed.js?v=1';
import {buildM07ClinicCanopy,buildM07ClinicDoor,buildM07ClinicFloor,m07ClinicGrade,M07_CLINIC_APPROACH} from './m07-clinic-finish.js?v=fermee-1';
import {createM07RiverSound} from './m07-river-sound.js?v=1';
import {createObjectiveStation} from './physical-objectives.js';
import {buildM07LandingApron} from './m07-landing-apron.js?v=1';
import {buildM07ExitConnection,m07ExitLane} from './m07-exit-connection.js?v=4';
import {southPierGeometry,southCourseParts,southCopingGeometry,southMoellon} from './m07-south-masonry.js?v=1';
import {trackBankShape,protectTrackBank} from './m07-track-verge.js?v=1';
import {buildM07CaveService,buildM07RelayRun} from './m07-cave-service.js?v=extinction-1';
import {buildM07CaveRockwork} from './m07-cave-rocks.js?v=galerie-placee-2';
const params = new URLSearchParams(globalThis.location?.search ?? '');
if(params.has('debug'))document.body.classList.add('m07-debug');
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// Value noise (deterministic) for the terrain and the textures.
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  return lerp(lerp(hash(xi, zi), hash(xi + 1, zi), u), lerp(hash(xi, zi + 1), hash(xi + 1, zi + 1), u), v);
}
const fbm = (x, z) => noise(x, z) * .5 + noise(x * 2.1, z * 2.1) * .25 + noise(x * 4.3, z * 4.3) * .125;

// ---------------------------------------------------------------- Terrain ----------------------------------------
// Layout of the chapter 07 map (north up = −z): the AEGIS gate and the old road in the south-west, the undergrowth on
// the west side, the ford in the middle, the mill on the east bank and the aqueduct across the upper river, the
// waterfall under the northern cliff, the cave and the relay behind it to the north-east, the medical centre of the
// VEILLE team on the east bank with its extraction court, the exfiltration along a second aqueduct down to the river,
// which leaves the valley to the east. Vesper's ruins stand on the southern horizon.
export const HALF = 100, CLIFF_Z = -66, CLIFF_H = 18, POOL = { x: 18, z: -59, r: 9 };
const RIVER_CTRL = [[8, -104], [12, -88], [17, -75], [18, -66], [18, -59], [12, -46], [2, -32], [-12, -16], [-21, 0], [-22, 12], [-16, 26], [-4, 40], [16, 50], [42, 56], [70, 60], [104, 64]];
export const RIVER = (() => {
  const c = new T.CatmullRomCurve3(RIVER_CTRL.map(([x, z]) => new T.Vector3(x, 0, z))), n = 220, pts = [];
  let s = 0, prev = null;
  for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n); if (prev) s += Math.hypot(p.x - prev.x, p.z - prev.z); pts.push({ x: p.x, z: p.z, s }); prev = p; }
  return pts;
})();
// Nearest point of the river centreline: distance, and the z of that point (the water level follows it).
const riverGrid = new Map(), RG = 12;
for (let i = 0; i < RIVER.length - 1; i++) { const a = RIVER[i], b = RIVER[i + 1]; for (const p of [a, b]) for (let gx = -1; gx <= 1; gx++) for (let gz = -1; gz <= 1; gz++) { const k = `${Math.floor(p.x / RG) + gx},${Math.floor(p.z / RG) + gz}`; if (!riverGrid.has(k)) riverGrid.set(k, new Set()); riverGrid.get(k).add(i); } }
export function riverInfo(x, z) {
  const cell = riverGrid.get(`${Math.floor(x / RG)},${Math.floor(z / RG)}`);
  let best = Infinity, bz = 0, bx = 0;
  // Rank projected segments on squared distances, preserving the original grid,
  // visit order and full-scan threshold. The only hypot is for the winning point.
  const test = i => { const a = RIVER[i], b = RIVER[i + 1], dx = b.x - a.x, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1), px = a.x + dx * t, pz = a.z + dz * t, ex=x-px,ez=z-pz,d=ex*ex+ez*ez; if (d < best) { best = d; bz = pz; bx = px; } };
  if (cell?.size) for (const i of cell) test(i); else for (let i = 0; i < RIVER.length - 1; i++) test(i);
  if (best > RG * RG) for (let i = 0; i < RIVER.length - 1; i++) test(i);
  return { d: Math.hypot(x-bx,z-bz), x: bx, z: bz };
}
// x of the river at a given z on its northern, north-south stretch (waterfall, plateau).
export function riverX(z) { for (let i = 0; i < RIVER.length - 1; i++) { const a = RIVER[i], b = RIVER[i + 1]; if (z >= a.z && z <= b.z) return lerp(a.x, b.x, (z - a.z) / (b.z - a.z || 1)); } return RIVER[RIVER.length - 1].x; }
const base0 = z => 2.2 - z * .012;                         // the valley falls gently towards the south
// Water level along the river, by the z of the river point: the plateau above the cliff, then the valley.
export const waterY = z => z < CLIFF_Z - 3 ? base0(-72) + CLIFF_H - .55 : base0(Math.max(z, POOL.z)) - .6;
export const waterAt = (x, z) => waterY(riverInfo(x, z).z);
// The main route, numbered like the map: 01 gate, 02 undergrowth, 03 ford, 04 mill and aqueduct, 05 waterfall, 06 cave,
// 07 medical centre, 08 extraction court, 09 exfiltration along the aqueduct.
export const PATH = [[-84, 94], [-86, 76], [-80, 54], [-72, 34], [-62, 18], [-48, 8], [-34, 5], [-15, 8], [-6, -4], [0, -18], [8, -34], [14, -46], [24, -52], [27.5, -64.5]];
export const PATH_EAST = [[27.5, -62], [34, -52], [44, -44], [52, -12], [54, 8], [62, 22], [72, 32], [84, 42], [96, 52]];
function segDistance(list, x, z) {
  let best = 1e9;
  for (let i = 0; i < list.length - 1; i++) {
    const [ax, az] = list[i], [bx, bz] = list[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}
function pathDistance(x, z) { return Math.min(segDistance(PATH, x, z), segDistance(PATH_EAST, x, z)); }
// Cave: a curved tunnel that starts behind the waterfall, runs north-east under the plateau to the relay chamber.
export const CAVE = (() => { const x0 = POOL.x + 7.5; return [[x0, -70], [x0 + 1.5, -73.5], [x0 + 5, -80], [x0 + 10, -85], [x0 + 18, -88], [x0 + 26, -90]]; })();
export const CHAMBER = { x: CAVE[5][0] + 4, z: CAVE[5][1] - 1, r: 5.5 };
const CAVE_FLOOR = waterY(POOL.z) + .55;
function caveDistance(x, z) { return Math.min(segDistance(CAVE, x, z), Math.max(0, Math.hypot(x - CHAMBER.x, z - CHAMBER.z) - CHAMBER.r + 2)); }
// Flat platforms: the gate and the old road, the medical centre and its court.
export const MILL = { x: 12, z: -28 }, CENTRE = { x1: 30, x2: 84, z1: -44, z2: -6, y: 3.8 }, COURT = { x1: 30, x2: 80, z1: -6, z2: 32, y: 3.2 };
const PADS = [{ x1: -100, x2: -60, z1: 80, z2: 100, y: null, blend: 20 }, { ...CENTRE, blend: 10 }, { ...COURT, blend: 9 }];
const ROAD = [[-104, 84], [-70, 90], [-40, 97], [-10, 104]];
export const AQUEDUCTS = [{ x0: -44, z0: -44, x1: 44, z1: -50, piers: 11, gap: 5, top: 10.5 }, { x0: 66, z0: 36, x1: 100, z1: 52, piers: 6, gap: -1, top: 9 }];
function originalTerrainHeight(x, z) {
  const r = riverInfo(x, z), d = r.d;
  let h = base0(z) + 4.5 * smooth(28, 115, d) + (fbm(x * .045, z * .045) - .45) * 2.6;
  h += CLIFF_H * smooth(CLIFF_Z, CLIFF_Z - 6, z) + (z < CLIFF_Z - 6 ? (fbm(x * .08, z * .08) - .5) * 2 : 0);
  // Fluted granite above the plunge pool. Keep the stream, cave mouth and path cuts clear.
  const exposed=smooth(7,18,d)*smooth(8,19,Math.abs(x-CAVE[0][0]))*smooth(3.5,8,pathDistance(x,z));
  const bank=smooth(CLIFF_Z+2,CLIFF_Z-3,z)*smooth(CLIFF_Z-24,CLIFF_Z-9,z);
  h+=exposed*bank*(rockRib(x,h,z,707,4.2)*5.7+1.6);
  // Platforms (blended over their margin), before the river so the riverbed always wins near the water.
  for (const p of PADS) {
    const ox = Math.max(p.x1 - x, 0, x - p.x2), oz = Math.max(p.z1 - z, 0, z - p.z2), w = 1 - smooth(0, p.blend, Math.hypot(ox, oz));
    if (w > 0) h = lerp(h, p.y ?? base0(z) + .4, w);
  }
  if (segDistance(ROAD, x, z) < 5) h = lerp(h, base0(z) + .3, 1 - smooth(3, 5, segDistance(ROAD, x, z)));
  // Riverbed (below the waterfall) and channel on the plateau (above).
  const bed = waterY(r.z) - .85, carve = 1 - smooth(2.5, 6.5, d);
  h = lerp(h, Math.min(h, bed), carve);
  // Banks never dip below the water they hold (lower river; and on the plateau, beside the upper channel).
  if (d > 6.5 && (r.z > POOL.z || z < CLIFF_Z - 6)) h = Math.max(h, waterY(r.z) + .25 + .2 * smooth(6.5, 12, d));
  // Plunge pool.
  const pd = Math.hypot(x - POOL.x, z - POOL.z);
  if (z > CLIFF_Z - 1) h = lerp(h, Math.min(h, waterY(POOL.z) - 1.4), 1 - smooth(POOL.r - 3, POOL.r + 2, pd));
  // A cleft in the cliff leads to the cave mouth.
  if (z < CLIFF_Z + 1 && z > CLIFF_Z - 7) { h = lerp(h, Math.min(h, CAVE_FLOOR - .15), 1 - smooth(2.6, 3.6, Math.abs(x - CAVE[0][0] - 1.5 * clamp((CAVE[0][1] - z) / 5, 0, 1)))); }
  // Paths are flattened a little.
  const p = pathDistance(x, z); if (p < 2.2 && z > CLIFF_Z && d > 5) h = lerp(h, h - (fbm(x * .2, z * .2) - .5) * .5 - .1, (1 - p / 2.2) * .45);
  return h;
}
export function m07WoodlandDelta(x,z){
  const patch=woodlandPatch(x,z);
  if(patch===0)return 0;
  return woodlandHeightDelta(patch,{path:pathDistance(x,z),river:riverInfo(x,z).d,road:segDistance(ROAD,x,z),
    aqueduct:Math.min(...AQUEDUCTS.map(a=>segDistance([[a.x0,a.z0],[a.x1,a.z1]],x,z)))});
}
const trackAnchorPoints=[[-84,94],[-80,70],[-62,16],[-78,60],[-66,22],[-30,2],[6,-22],[18,-44],[30,-66],[70,36],[86,46],[94,54]];
export function m07TrailContourDelta(x,z){
  const shape=trackBankShape(x,z);
  if(shape===0)return 0;
  const exit=m07ExitLane(z);
  const nearest=b=>Math.hypot(Math.max(b.x1-x,0,x-b.x2),Math.max(b.z1-z,0,z-b.z2));
  return protectTrackBank(x,z,shape,{
    path:pathDistance(x,z),river:riverInfo(x,z).d,road:segDistance(ROAD,x,z),
    exit:exit?Math.abs(x-exit.x)-exit.half:20,
    bridge:Math.min(...AQUEDUCTS.map(a=>segDistance([[a.x0,a.z0],[a.x1,a.z1]],x,z))),
    landmark:Math.min(...trackAnchorPoints.map(([a,b])=>Math.hypot(x-a,z-b))),
    platform:Math.min(nearest(CENTRE),nearest(COURT),Math.hypot(x-MILL.x,z-MILL.z)-9,Math.hypot(x-POOL.x,z-POOL.z)-POOL.r)
  });
}
export function terrainHeight(x,z){return serviceApronGrade(x,z,m07ClinicGrade(x,z,originalTerrainHeight(x,z)+m07WoodlandDelta(x,z)+m07TrailContourDelta(x,z)));}
// Walking height: the cave floor wins inside the tunnel footprint and the relay chamber.
export function groundHeight(x, z) { return z < CLIFF_Z && (caveDistance(x,z)<2 || m07GalleryAt(CHAMBER,x,z,.23)) ? CAVE_FLOOR : terrainHeight(x, z); }
// Shared route elevation, retaining wading between the stones.
export function forestFordHeight(x,z,base=groundHeight(x,z)){
 if(x<-31||x>-12||z<3||z>9.5)return base;
 const r=riverInfo(x,z),wade=r.d<6?Math.max(base,waterY(r.z)-.45):base;
 return fordStoneAt(x,z,wade,terrainHeight,waterAt);
}
const inRect = (r, x, z, m = 0) => x > r.x1 - m && x < r.x2 + m && z > r.z1 - m && z < r.z2 + m;
export function zoneAt(x, z) {
  if (z < CLIFF_Z && (caveDistance(x,z)<2.6 || m07GalleryAt(CHAMBER,x,z,.27))) return 'La grotte';
  if (Math.hypot(x - POOL.x, z - POOL.z) < 20) return 'Derrière la cascade';
  if (inRect(CENTRE, x, z, 2)) return 'Le Centre de la Cascade';
  if (inRect(COURT, x, z, 2)) return 'La récupération';
  if (x > 64 && z > 30) return 'Par l’aqueduc';
  if (Math.hypot(x - MILL.x, z - MILL.z) < 22 || (z < -36 && z > -56 && x > -48 && x < 48)) return 'Le moulin et l’aqueduc';
  if (Math.hypot(x + 21, z - 6) < 16) return 'Le gué';
  if (x < -56 && z > 70) return 'La lisière';
  return 'Sous le couvert';
}

// ---------------------------------------------------------------- Textures --------------------------------------
function canvasTexture(w, h, draw, { repeat = 1, alpha = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat !== 1) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat, repeat); }
  if (alpha) t.premultiplyAlpha = false; return t;
}
const woodlandCover=(x,z)=>fbm(x*.109+41,z*.116-19)*.70+fbm(x*.29-15,z*.25+8)*.30;
const groundDetail = () => canvasTexture(256, 256, (g, w, h) => {
  const img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = fbm(x * .06, y * .06) * .6 + hash(x, y) * .4, v = 150 + n * 105, i = (y * w + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}, { repeat: 48 });
function plantTexture(kind) {
  return canvasTexture(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h); const r = rng(kind.length * 31);
    if (kind === 'fern') {
      for (let f = 0; f < 7; f++) {
        const a = -Math.PI / 2 + (f - 3) * .32, len = 50 + r() * 14; g.strokeStyle = '#3f6b2a'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(64, 126); const ex = 64 + Math.cos(a) * len, ey = 126 + Math.sin(a) * len; g.quadraticCurveTo(64 + Math.cos(a) * len * .5, 126 + Math.sin(a) * len * .7, ex, ey); g.stroke();
        for (let k = 1; k < 12; k++) {
          const t = k / 12, px = lerp(64, ex, t), py = lerp(126, ey, t), l = (1 - t) * 13 + 2;
          g.fillStyle = `rgb(${60 + r() * 30},${110 + r() * 40},${40 + r() * 20})`;
          for (const s of [-1, 1]) { g.beginPath(); g.ellipse(px + Math.cos(a + s * 1.3) * l * .6, py + Math.sin(a + s * 1.3) * l * .6, l * .7, 2.2, a + s * 1.3, 0, TAU); g.fill(); }
        }
      }
    }
  }, { alpha: true });
}

// ---------------------------------------------------------------- Geometry builders ------------------------------
function paint(geometry, color, jitter = 0, seed = 1) {
  const r = rng(seed), p = geometry.attributes.position, c = new Float32Array(p.count * 3), col = new T.Color(color);
  for (let i = 0; i < p.count; i++) { const k = 1 + (r() - .5) * jitter; c[i * 3] = col.r * k; c[i * 3 + 1] = col.g * k; c[i * 3 + 2] = col.b * k; }
  geometry.setAttribute('color', new T.BufferAttribute(c, 3)); return geometry;
}
function merge(parts) {
  const geos = parts.map(g => g.index ? g.toNonIndexed() : g);
  let n = 0; for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const g of geos) {
    if (!g.attributes.normal) g.computeVertexNormals();
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count;
  }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('color', new T.BufferAttribute(col, 3));
  out.computeBoundingSphere(); return out;
}
function lumpy(geometry, amount, seed) {
  const r = rng(seed), p = geometry.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + (noise(v.x * 2 + seed, v.y * 2 + v.z * 2) - .5) * amount + (r() - .5) * amount * .3; p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  geometry.computeVertexNormals(); return geometry;
}
function withUV(parts) {
  const geos = parts.map(g => g.toNonIndexed()); let n = 0; for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, o * 3); uv.set(g.attributes.uv.array, o * 2); const c = g.attributes.position.count; for (let i = 0; i < c; i++) nor.set([0, 1, 0], (o + i) * 3); o += c; }
  // Ground plants are lit from above whatever side is seen: no dark back faces.
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('uv', new T.BufferAttribute(uv, 2)); out.computeBoundingSphere(); return out;
}
// Rocks: a welded (indexed) sphere so the normals are smooth, displaced by coherent noise, flattened, with a flat
// sitting face, darker cracks and moss on top. The near and far versions share the same shape (no pop).
function weld(geometry) {
  // Indexed input (cylinders, cones) is walked through its own index so the triangles keep their corners.
  const p = geometry.attributes.position, map = new Map(), index = [], pos = [], src = geometry.index, total = src ? src.count : p.count;
  for (let n = 0; n < total; n++) {
    const i = src ? src.getX(n) : n;
    const key = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; let j = map.get(key);
    if (j === undefined) { j = pos.length / 3; map.set(key, j); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } index.push(j);
  }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setIndex(index); return out;
}
const rock=(seed,detail=2)=>shapeSourceStone(T,weld(new T.IcosahedronGeometry(1,detail)),{seed,noise:fbm});

// ---------------------------------------------------------------- Instanced vegetation with LOD ------------------
// Each kind keeps its instances (position, rotation, scale, tint) and three meshes (near, mid, far). update() files
// every visible instance into one of them; invisible ones are skipped entirely.
function vegetation(scene, kind, instances, meshes, { near, mid, far, radius = 4, fade = false, stableTrees = false, tight = false }) {
  const m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), tilt=new T.Euler(),localTilt=new T.Quaternion(), up = new T.Vector3(0, 1, 0), col = new T.Color(), sphere = new T.Sphere();
  const grid=createM07PlantGrid(instances,far>60?17:9),counts=new Uint32Array(meshes.length);
  const levels=stableTrees?new Int8Array(instances.length).fill(-1):null;
  // Mobile: immutable plants keep their source slot and exact scale. Avoid rewriting
  // identical instance buffers when the padded camera frustum/LOD is unchanged.
  const cache=tight?meshes.map(m=>m&&{ids:new Int32Array(m.instanceMatrix.count).fill(-1),scales:new Float64Array(m.instanceMatrix.count),matrixEnd:0,colorEnd:0}):null;
  let nearD,midD,near2,mid2,currentFrustum;
  function collect(it,index,d2){
    sphere.center.set(it.x, it.y + radius * it.s, it.z); sphere.radius = radius * 1.6 * it.s+(tight?.30:0);
    if (!currentFrustum.intersectsSphere(sphere)) return;
    let level=d2<near2?0:d2<mid2?1:2;
    if(levels){
      const spread=(.94+.12*(it.r/TAU))*(it.detailScale||1);
      level=selectM07TreeLOD(d2,nearD,midD,levels[index],spread);levels[index]=level;
    }
    const mesh=meshes[level];if(!mesh)return;
    const i=counts[level];if(i>=mesh.instanceMatrix.count)return;counts[level]++;
    // Trees disappear only in far fog. Shrinking high foliage near the camera would be visible.
    const grow=fade?clamp((far-Math.sqrt(d2))/(far*.25),0,1):1,sc=it.s*grow;
    const c=cache?.[level],same=!!c&&c.ids[i]===index;
    if(!same||c.scales[i]!==sc){
      q.setFromAxisAngle(up,it.r);
      if(it.tiltX||it.tiltZ)q.multiply(localTilt.setFromEuler(tilt.set(it.tiltX||0,0,it.tiltZ||0)));
      m4.compose(p.set(it.x,it.y,it.z),q,s.set(sc*(it.sx||1),sc*(it.sy||1),sc*(it.sz||1)));mesh.setMatrixAt(i,m4);
      if(c){c.scales[i]=sc;c.matrixEnd=i+1;}
    }
    if(!same&&mesh.instanceColor){
      mesh.setColorAt(i,it.tone?col.setRGB(...it.tone).multiplyScalar(it.tint):col.setScalar(it.tint));
      if(c)c.colorEnd=i+1;
    }
    if(c)c.ids[i]=index;
  }
  for(const m of meshes)if(m){m.frustumCulled=false;m.count=0;scene.add(m);}
  return {
    kind,count:instances.length,visible:0,scanned:0,samples:0,
    update(camera,frustum,quality){
      counts.fill(0);if(cache)for(const c of cache)if(c)c.matrixEnd=c.colorEnd=0;nearD=near*quality;midD=mid*quality;near2=nearD*nearD;mid2=midD*midD;currentFrustum=frustum;
      this.samples++;this.scanned=grid.scan(camera.position.x,camera.position.z,far,collect);
      let visible=0;
      for(let i=0;i<meshes.length;i++){
        const m=meshes[i];if(!m)continue;
        m.count=counts[i];visible+=m.count;
        if(!m.count)continue;
        const c=cache?.[i];
        if(!c){
          for(const a of [m.instanceMatrix,m.instanceColor]){
            if(!a)continue;
            a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true;
          }
          continue;
        }
        for(const [a,end] of [[m.instanceMatrix,c?.matrixEnd],[m.instanceColor,c?.colorEnd]]){
          if(!a||!end)continue;
          let n=end*a.itemSize;
          // A hidden mesh or suspended draw can still have unconsumed dirty slots.
          // Preserve the pending prefix until the renderer consumes it.
          for(const range of a.updateRanges)n=Math.max(n,range.start+range.count);
          a.clearUpdateRanges();a.addUpdateRange(0,n);a.needsUpdate=true;
        }
      }
      this.visible=visible;
    }
  };
}
function instanced(geometry, material, max, { shadow = false } = {}) {
  const m = new T.InstancedMesh(geometry, material, max); m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.setColorAt(0, new T.Color(1, 1, 1)); m.instanceColor.setUsage(T.DynamicDrawUsage); m.castShadow = shadow; m.receiveShadow = false; return m;
}

// ---------------------------------------------------------------- World ------------------------------------------
const aqueductLines=AQUEDUCTS.map(a=>[[a.x0,a.z0],[a.x1,a.z1]]);
const boxDistance=(box,x,z)=>Math.hypot(Math.max(box.x1-x,0,x-box.x2),Math.max(box.z1-z,0,z-box.z2));
export function m07TreeClearance(tree){
  const {x,z}=tree;
  const aqueduct=Math.min(...aqueductLines.map(line=>segDistance(line,x,z)));
  const structures=Math.min(boxDistance(CENTRE,x,z),boxDistance(COURT,x,z),Math.hypot(x-MILL.x,z-MILL.z)-9);
  return Math.min(pathDistance(x,z)-1.65,aqueduct-4.0,structures-.55,segDistance(ROAD,x,z)-3.4);
}
export function scatter(seed = 42, {fullCanopy = false} = {}) {
  const r = rng(seed), trees = [], ferns = [], grass = [], rocks = [];
  const free = (x, z, margin) => {
    const d = riverInfo(x, z).d;
    if (d < 7 + margin || pathDistance(x, z) < 3 + margin) return false;
    if (Math.hypot(x - POOL.x, z - POOL.z) < POOL.r + 6) return false;
    if (z > CLIFF_Z - 9 && z < CLIFF_Z + 2) return false;                         // cliff face
    if (Math.hypot(x - MILL.x, z - MILL.z) < 13) return false;                     // mill clearing
    for (const a of AQUEDUCTS) if (segDistance([[a.x0, a.z0], [a.x1, a.z1]], x, z) < 3.5 + Math.max(0, margin)) return false;   // under the aqueducts
    if (inRect(CENTRE, x, z, 4 + margin) || inRect(COURT, x, z, 4 + margin)) return false;   // the medical centre and its court
    if (x < -58 && z > 78) return false;                                           // the gate and the road
    if (segDistance(ROAD, x, z) < 6 + margin) return false;
    return true;
  };
  for (let i = 0; i < 9000 && trees.length < 2600; i++) {
    const x = (r() - .5) * 2 * (HALF - 2), z = (r() - .5) * 2 * (HALF - 2);
    if (!free(x, z, 1.5) || fbm(x * .05 + 9, z * .05) < .36) continue;
    trees.push({ x, z, y: terrainHeight(x, z) - .1, r: r() * TAU, s: .75 + r() * .7, tint: .8 + r() * .35, conifer: z < -20 ? r() < .7 : r() < .35 });
  }
  for (let i = 0; i < 14000 && ferns.length < 6000; i++) {
    const x = (r() - .5) * 2 * HALF, z = (r() - .5) * 2 * HALF; if (!free(x, z, -2.5)) continue;
    ferns.push({ x, z, y: terrainHeight(x, z) - .05, r: r() * TAU, s: .6 + r() * .7, tint: .75 + r() * .4 });
  }
  for (let i = 0; i < 26000 && grass.length < 12000; i++) {
    const x = (r() - .5) * 2 * HALF, z = (r() - .5) * 2 * HALF; if (!free(x, z, -4.5) && riverInfo(x, z).d < 4.5) continue;
    if (z < CLIFF_Z) continue;
    grass.push({ x, z, y: terrainHeight(x, z) - .03, r: r() * TAU, s: .6 + r() * .6, tint: .8 + r() * .35 });
  }
  for (let i = 0; i < 900 && rocks.length < 460; i++) {
    const rp = RIVER[Math.floor(r() * RIVER.length)], near = r() < .55, x = near ? rp.x + (r() - .5) * 15 : (r() - .5) * 2 * HALF, z = near ? rp.z + (r() - .5) * 15 : (r() - .5) * 2 * HALF, s = .4 + r() * 1.4;
    if (inRect(CENTRE, x, z, 3) || inRect(COURT, x, z, 3) || (x < -58 && z > 78)) continue;
    if (pathDistance(x, z) < 2.5 + s) continue;
    if (z > CLIFF_Z - 9 && z < CLIFF_Z + 2) continue;                                   // nothing hangs on the cliff face
    const around = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => originalTerrainHeight(x + a * s, z + b * s));
    if (Math.max(...around) - Math.min(...around) > .9 * s + .4) continue;            // too steep to sit on
    // Sunk by a third of its height on the lowest side: it rests in the ground, it never floats.
    rocks.push({ x, z, y: Math.min(terrainHeight(x, z),...[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b],i)=>around[i]+m07WoodlandDelta(x+a*s,z+b*s)+m07TrailContourDelta(x+a*s,z+b*s))) - .18 * s, r: r() * TAU, s, sx: .8 + r() * .6, sz: .8 + r() * .6, tint: .8 + r() * .3 });
  }
  // The ford: stepping stones across the river.
  for (let k = 0; k <= 7; k++) { const t = k / 7, z = lerp(4.5, 7.5, t), x = lerp(-28, -15, t); rocks.push({ x, z, y: waterAt(x, z) - .3, r: k * 1.7, s: .85, sx: 1.2, sz: 1, tint: .95, step: true }); }
  // Retain the backdrop in masses, but recess the first line along the path and water.
  const rank=({x,z})=>fbm(x*.075+27,z*.075-11)*.68+noise(x*.027-7,z*.027+33)*.30
    +Math.min(1,pathDistance(x,z)/23)*.085+Math.min(1,riverInfo(x,z).d/23)*.056;
  const clear=trees.filter(t=>m07TreeClearance(t)>=m07CanopyRadius(t));
  const selected=thinM07Trees(clear,rank,Math.floor(trees.length/2));
  const stone=woodlandStones(selected,rocks,{height:terrainHeight,clearance:(x,z)=>Math.min(pathDistance(x,z),riverInfo(x,z).d-5,segDistance(ROAD,x,z)-3)});
  return {trees:fullCanopy?trees:selected,ferns,grass,rocks,woodlandStones:stone};
}

function terrainMesh(quality,micro,geology) {
  const seg = quality === 'low' ? 140 : 220, g = new T.PlaneGeometry(HALF * 2, HALF * 2, seg, seg).rotateX(-Math.PI / 2), p = g.attributes.position;
  const c = new Float32Array(p.count * 3), ledge=new T.Color(0x9a9280), moss = new T.Color(0x4f6340), humus = new T.Color(0x565044), duff = new T.Color(0x716352), mud = new T.Color(0x5b4a35), stone = new T.Color(0x77736a), dirt = new T.Color(0x806a4b), k = new T.Color();
  const kind=new Uint8Array(p.count), channelMud=new T.Color(0x454947),channelGrass=new T.Color(0x616d4d),lowerSilt=new T.Color(0x5c5140),lowerGravel=new T.Color(0x84775f);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = terrainHeight(x, z); p.setY(i, h);
    const slope = Math.min(1, (Math.abs(terrainHeight(x + 1, z) - h) + Math.abs(terrainHeight(x, z + 1) - h)) * .55);
    const cover=woodlandCover(x,z);
    k.copy(humus).lerp(duff,fbm(x*.17+3,z*.12)*.75).lerp(moss,smooth(.32,.68,cover)*.91);
    const r = riverInfo(x,z), rd = r.d; if (rd < 6.5) k.lerp(mud, 1 - smooth(3.5, 6.5, rd));
    if(x>55&&z>54.3&&rd<10.9){
      const lane=m07ExitLane(z);
      const q=profileLowerBank({x,z,river:r,ground:h,water:waterY(r.z),clearance:lane?Math.abs(x-lane.x)-lane.half:20});
      if(q.y!==h)p.setY(i,q.y);
      k.lerp(lowerSilt,.83*q.wet).lerp(lowerGravel,.59*q.gravel);
    }
    const built=inRect(CENTRE,x,z,1)||inRect(COURT,x,z,1),road=segDistance(ROAD,x,z)<4;
    if(built||road)k.lerp(stone,.55);
    k.lerp(stone, smooth(.35, .8, slope));
    const pd = pathDistance(x, z); if (pd < 2.2 && z > CLIFF_Z) k.lerp(dirt, (1 - pd / 2.2) * .85);
    if(z>CLIFF_Z-13&&z<CLIFF_Z+3&&slope>.48){
      const rock=sourceCliffRelief({x,z,y:h,cliff:CLIFF_Z,slope,river:rd,path:pd,cave:caveDistance(x,z),built:built||road,grain:fbm(x*.71,z*.34)});
      p.setY(i,h+rock.dy);k.lerp(ledge,rock.mix*.71);
    }
    const bank=westBankTone(x,z);
    if(bank.reach&&rd>7){k.lerp(channelMud,.66*bank.moisture).lerp(channelGrass,.53*bank.sedge);}
    kind[i]=m07TerrainKind({slope,river:rd,path:road?0:pd,built,cliff:z<CLIFF_Z&&slope>.29});
    c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b;
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals();
  const {mats,info,disposeTrail}=installM07TerrainScans(T,{low:quality==='low',fallback:groundDetail(),micro,geology});
  const kept=clipCaveMouthTerrain(p,g.index.array,CAVE_FLOOR);
  const {order,groups}=divideTerrainIndices(kept,kind);
  g.setIndex(new T.BufferAttribute(order,1));g.clearGroups();
  for(const q of groups)if(q.count){
    g.addGroup(q.start,q.count,q.materialIndex);info.groups++;info.triangles[M07_TERRAIN_KINDS[q.materialIndex]]=q.count/3;
  }
  const m=new T.Mesh(g,mats);m.receiveShadow=true;m.name='terrain / forêt, sentier, roche et dalle';m.userData.groundMaterials=info;m.userData.disposeTrail=disposeTrail;return m;
}
function riverHalfWidth(z,width=11){
  const distance=Math.abs(z-POOL.z),bowl=Math.max(0,1-(distance/(POOL.r+1.3))**2)**.67*(POOL.r+1.25);
  return z<CLIFF_Z?width*.35:Math.max(width*.5,bowl);
}
function riverMesh({webgpu=false,low=false,terrain,dusk=false}={}) {
  const reach=easternReach(RIVER),banks=terrain&&easternBanks(T,terrain,reach,waterY,terrainHeight,terrain.material[0],low);
  const shore=terrain&&bankSurfaceSampler(terrain);
  const renderedBed=(x,z)=>{
    if(x>100&&banks)return banks.ground(x,z);
    const w=smooth(52,68,x)*smooth(53,56.4,z);
    const y=terrainHeight(x,z);return w&&shore?lerp(y,shore(x,z),w):y;
  };
  // The flow follows the real banks and has a measurable depth at each cross-section.
  const impact={x:(riverX(CLIFF_Z-6)+POOL.x)*.5,z:CLIFF_Z+.60};
  const make=(from,to,width,pooled=false)=>{
   const points=(pooled?reach:RIVER).filter(p=>p.z>=from&&p.z<=to);
   const detail=[];
   for(let i=0;i<points.length;i++){
    const a=points[i],b=points[i+1];detail.push(a);
    if(!pooled||!b||a.z<CLIFF_Z-1||a.z>POOL.z+5)continue;
    const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.31);
    for(let j=1;j<n;j++)detail.push({x:lerp(a.x,b.x,j/n),z:lerp(a.z,b.z,j/n),s:lerp(a.s,b.s,j/n)});
   }
   const ribbon=sourceWaterRibbon(T,detail,{lanes:pooled?(low?25:33):(low?9:13),heightAt:waterY,groundAt:renderedBed,
     halfWidth:z=>riverHalfWidth(z,width)+(pooled?3.05*smooth(54.8,58.4,z):0)});
   return pooled&&!webgpu?trimDryShore(T,ribbon):ribbon;
  };
  const direction=SUN_DIR.toArray();
  const fx=createNeriticSurface(T,{webgpu,low,profile:'woodland',color:0x254341,shallowColor:0x5b7462,
    skyColor:dusk?0x446281:0x788987,light:direction,lightColor:dusk?0xebb994:0xe6e1d3,exposure:dusk ? .29 : .48,
    opacity:.82,flow:.97,swell:.11,refraction:false,impact});
  const group=new T.Group();group.name='Rivière · fond et berges des Sources';
  const lower=new T.Mesh(make(CLIFF_Z-.08,200,11,true),fx.material); lower.name="Rivière · surface aval";
  group.add(lower,new T.Mesh(make(-200,CLIFF_Z-4,7),fx.material)); if(banks)group.add(banks.mesh);
  return {group,fx};
}

export function planForestRiverbed(world,colliders,{low=false}={}){
  return planM07Riverbed(RIVER,{
    heightAt:terrainHeight,waterAt,infoAt:riverInfo,halfWidth:riverHalfWidth,low,
    allowed:(x,z,r)=>pathDistance(x,z)>r+2.7&&Math.abs(z-6)>4.4+r
      &&Math.hypot(x-POOL.x,z-POOL.z)>POOL.r+2+r&&!inRect(CENTRE,x,z,r)&&!inRect(COURT,x,z,r)
      &&colliders.every(c=>{
        const a=x-c.x,b=z-c.z,k=Math.cos(-(c.ry||0)),l=Math.sin(-(c.ry||0));
        return Math.abs(a*k-b*l)>c.hx+r||Math.abs(a*l+b*k)>c.hz+r;
      }),
    obstacles:world.rocks.map(r=>({x:r.x,z:r.z,radius:r.s*Math.max(r.sx,r.sz)*.88}))
  });
}

function waterfall(scene, quality, webgpu) {
  const xw = (riverX(CLIFF_Z - 6) + POOL.x) / 2, top = waterY(CLIFF_Z - 6) + .2, bottom = waterY(POOL.z), h = top - bottom;
  // The curtain leaves the lip of the cliff and falls slightly outwards, in front of the rock face.
  const curtain = new T.PlaneGeometry(1,1,quality==='low'?16:24,quality==='low'?20:29), cp = curtain.attributes.position;
  for (let k = 0; k < cp.count; k++) {
    const u = cp.getX(k) + .5, t = .5 - cp.getY(k), x = xw + (u - .5) * lerp(7, 9.5, t), bow = Math.sin(u * Math.PI) * .8;
    const seam=(Math.sin(u*39+t*1.1)*.12+Math.sin(u*16-t*.9)*.18)*Math.sin(t*Math.PI*.85);
    cp.setXYZ(k,x+seam*.47,lerp(top,bottom,t),lerp(CLIFF_Z-6.6,CLIFF_Z+.2,Math.pow(t,.8))+bow+seam);
  }
  curtain.computeVertexNormals();
  const flow=createCascadeWater(T,{webgpu,low:quality==='low',color:0xc9d9d5});
  const sheet=new T.Mesh(curtain,flow.material);sheet.name='Cascade des Sources · nappe unique';scene.add(sheet);
  // A foot of irregular, water-darkened rock replaces the bare curtain edge.
  const stone=rock(227,quality==='low'?1:2);
  const wet=new T.MeshStandardMaterial({color:0xb6b8aa,vertexColors:true,roughness:.73,normalMap:microSurfaceMaps(T).normal,normalScale:new T.Vector2(.29,.29)});
  const rocks=new T.InstancedMesh(stone,wet,quality==='low'?14:22),pose=new T.Object3D(),shape=rng(293),limit=rocks.count;
  let placed=0;
  for(let i=0;i<limit*4&&placed<limit;i++){
    const side=i%2?1:-1,bank=4.4+shape()*5.4,x=xw+side*bank,z=POOL.z-6.7+shape()*5.6;
    const w=1.07+shape()*1.23,d=.64+shape()*.81,extent=Math.max(w,d);
    if(pathDistance(x,z)<extent+1.85||caveDistance(x,z)<extent+2.55)continue;
    const ground=terrainHeight(x,z);
    if(ground>bottom+.65)continue;
    pose.position.set(x,Math.min(bottom-.07,ground+.34),z);
    pose.rotation.set((shape()-.5)*.24,shape()*TAU,(shape()-.5)*.24);
    pose.scale.set(w,.52+shape()*1.1,d);pose.updateMatrix();
    rocks.setMatrixAt(placed++,pose.matrix);
  }
  rocks.count=placed;rocks.name='Cascade des Sources · blocs détachés et mouillés';rocks.computeBoundingSphere();scene.add(rocks);
  const low=quality==='low',impactZ=CLIFF_Z+.60;
  const foam=attachCascadeEddies(T,scene,{x:xw,z:impactZ,y:bottom,low,terrain:terrainHeight,water:(_x,z)=>waterY(Math.max(z,CLIFF_Z)),surfaceHeight:(x,z,t)=>sampleCascadeImpact(x,z,t,{x:xw,z:impactZ}).h});
  // Low spray shoots outward from the contact line before settling back;
  // no tall expanding clouds or particles pasted onto the banks.
  const count=low?66:132,pos=new Float32Array(count*3),seeds=new Float32Array(count*3),r=rng(219);
  for(let i=0;i<seeds.length;i++)seeds[i]=r();
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
  if(webgpu){
    // L’écume repose sur le plan d’eau. Les points WebGPU échantillonnent
    // le cœur du dégradé d’embruns avec une opacité propre à chaque goutte.
    const film=foam.mesh.geometry,up=new Float32Array(film.attributes.position.count*3);
    for(let i=1;i<up.length;i+=3)up[i]=1;
    film.setAttribute('normal',new T.BufferAttribute(up,3));
    const sprayUV=new Float32Array(count*2);
    for(let i=0;i<count;i++){
      sprayUV[2*i]=.5+.52*(seeds[3*i+1]-.5);
      sprayUV[2*i+1]=.5+.52*(seeds[3*i+2]-.5);
    }
    g.setAttribute('uv',new T.BufferAttribute(sprayUV,2));
  }
  const puff=canvasTexture(32,32,(c,w)=>{const gr=c.createRadialGradient(16,16,0,16,16,16);
   gr.addColorStop(0,'rgba(250,255,255,.82)');gr.addColorStop(.24,'rgba(230,244,240,.42)');gr.addColorStop(1,'rgba(225,244,240,0)');
   c.fillStyle=gr;c.fillRect(0,0,w,w);},{alpha:true});
  const material=new T.PointsMaterial({map:puff,size:.36,transparent:true,opacity:.38,depthWrite:false,color:0xdfede9,sizeAttenuation:true});
  const mist=new T.Points(g,material);mist.name='Cascade des Sources · embruns au pied';mist.frustumCulled=false;mist.renderOrder=11;scene.add(mist);
  const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  return {
    x:xw,z:POOL.z-7,foam,
    dispose(){foam.dispose();scene.remove(mist);g.dispose();material.dispose();puff.dispose();},
    update(t,eye) {
      flow.update(t);foam.update(t,eye);
      mist.visible=!!eye&&Math.hypot(eye.x-xw,eye.z-impactZ)<31;
      if(!mist.visible)return;
      const reduced=!!motion?.matches;
      for(let i=0;i<count;i++){
        const s=i*3,side=2*seeds[s+1]-1,v=seeds[s+2],p=reduced?seeds[s]:((t*(.96+v*.85)+seeds[s])%1);
        pos[s]=xw+side*(4.18+p*(.26+v*.66))+.19*Math.sin(i*1.72)*p;
        pos[s+1]=bottom+.021+4*p*(1-p)*(.11+v*.73);
        pos[s+2]=impactZ+.18+.37*(1-Math.abs(side))+p*(.52+v*1.55);
      }
      g.attributes.position.needsUpdate=true;
    }
  };
}
function ruins(scene, colliders,quality) {
  const group = new T.Group(); group.name = 'ruines'; scene.add(group);
  const aqFinish=createM07AqueductFinish(T),millFinish=createM07MillFinish(T,{low:quality==='low'}),stone=millFinish.material;
  // Fragments have chipped corners and uneven fracture faces, within the original bounding box.
  const fragment=(w,h,d,x,z)=>{
    const shape=new T.Shape(),outline=[[-.50,-.28],[-.32,-.50],[.29,-.47],[.50,-.21],[.46,.29],[.22,.50],[-.31,.45],[-.50,.19]];
    outline.forEach(([u,v],i)=>{const a=u*w,b=v*d;if(i)shape.lineTo(a,b);else shape.moveTo(a,b);});shape.closePath();
    const g=new T.ExtrudeGeometry(shape,{depth:h,steps:1,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,-h/2,0);
    const p=g.attributes.position;for(let i=0;i<p.count;i++){if(p.getY(i)>0){const u=p.getX(i)/w,v=p.getZ(i)/d,chip=.12+.22*hash(x+u*12,z+v*12);p.setY(i,h/2-h*chip);}}p.needsUpdate=true;g.computeVertexNormals();return g;
  };
  const block = (w, h, d, x, z, y = null, ry = 0, mat = stone, fractured=false) => {
    const aqueduct=mat===aqFinish.ashlar||mat===aqFinish.dressed;
    const seed=x*1.17+z*.51;
    const geo=typeof fractured==='string'?m07Fracture(T,fractured,w,h,d):fractured?fragment(w,h,d,x,z):aqueduct?new T.BoxGeometry(w,h,d,1,4,1):buildM07MillWall(T,w,h,d,seed);
    if(!aqueduct)finishM07MillStone(T,geo,{height:h,seed});
    const m = new T.Mesh(geo, mat); const gy = y ?? terrainHeight(x, z) - .3;
    if(aqueduct){finishM07StoneGeometry(T,geo,{ashlar:mat===aqFinish.ashlar,seed:x*1.73+z,base:mat===aqFinish.ashlar?h*.5:null});}
    m.position.set(x, gy + h / 2, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; group.add(m);
    colliders.push({ x, z, hx: w / 2 + .35, hz: d / 2 + .35, ry, top: gy + h }); return m;
  };
  // The mill: four broken walls, a fallen gable, the wheel axle.
  const mx = MILL.x, mz = MILL.z, millSolidStart=colliders.length;
  block(12, 5.5, .8, mx, mz - 5); block(5, 3.2, .8, mx - 3.5, mz + 5); block(3, 6.2, .8, mx + 4.5, mz + 5);
  block(.8, 4.4, 10, mx - 6, mz); block(.8, 2.2, 6, mx + 6, mz - 2);
  block(3, .6, 2, mx + 2, mz + 1.5, null, .4,stone,true); block(1.6, 1.2, 1.4, mx - 2, mz + 2.5, null, .9,stone,true); block(2.2, .8, 1.2, mx + 8.5, mz + 7, null, .2,stone,true);
  const rubble=planM07MillRubble(MILL,{heightAt:terrainHeight,waterAt,pathAt:pathDistance,solids:colliders.slice(millSolidStart)});
  for(const p of rubble){
    const piece=new T.Mesh(buildM07FallenStone(T,p),stone);piece.name='Moulin · moellon tombé';
    piece.position.set(p.x,p.y,p.z);piece.rotation.y=p.yaw;piece.castShadow=piece.receiveShadow=true;group.add(piece);
  }
  group.userData.millRubble=rubble;
  const wheelStart=group.children.length;
  // Mill wheel: twin timber rims, real radial spokes, paddles, iron hub and axle.
  // Keep the original radius and centre so the assembly stays at the mill wall.
  const wheelY=terrainHeight(mx-7,mz)+2,wx=mx-7.4,wz=mz+1;
  const timber=new T.MeshStandardMaterial({color:0x49392a,roughness:.94});
  const iron=new T.MeshStandardMaterial({color:0x625448,roughness:.84,metalness:.45});
  const wheelPart=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;group.add(m);return m;};
  for(const q of [-1,1]){
    wheelPart(new T.TorusGeometry(2.4,.15,6,24),timber,wx+q*.38,wheelY,wz,0,Math.PI/2);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;wheelPart(new T.BoxGeometry(.14,2.08,.14),timber,wx+q*.38,wheelY+Math.cos(a)*1.12,wz+Math.sin(a)*1.12,a);}
  }
  for(let i=0;i<16;i++){const a=i*Math.PI/8;wheelPart(new T.BoxGeometry(.91,.18,.42),timber,wx,wheelY+Math.cos(a)*2.28,wz+Math.sin(a)*2.28,a);}
  wheelPart(new T.CylinderGeometry(.35,.35,1.12,12),iron,wx,wheelY,wz,0,0,Math.PI/2);
  wheelPart(new T.CylinderGeometry(.12,.12,2.0,12),iron,wx+.18,wheelY,wz,0,0,Math.PI/2);
  const oldWheel=group.children.slice(wheelStart);
  group.remove(...oldWheel);
  const oldWheelGroup=new T.Group();oldWheelGroup.add(...mergeStatic(oldWheel));
  const anchors=m07ModelAnchors(MILL,CENTRE,COURT,terrainHeight);
  const wheel=replaceM07Model(T,scene,oldWheelGroup,M07_MODELS.wheel,anchors.wheel);
  const wheelPivot=new T.Group();wheelPivot.name='Moulin · axe de roue hydraulique';wheelPivot.position.set(wx,wheelY,wz);scene.add(wheelPivot);wheelPivot.attach(wheel.root);
  group.userData.wheelPivot=wheelPivot;
  const millDrive=mountM07MillDrive(T,scene,MILL,terrainHeight,{low:quality==='low'});
  group.userData.millDrive=millDrive;
  colliders.push(...m07MillDriveColliders(MILL,terrainHeight).map(o=>({...o,ry:0})));

  const wetPiers=[],eastPieces=[];
  const addEast=m=>{eastPieces.push(m);return m;};
  const south=AQUEDUCTS[1];
  // The aqueducts: one across the upper river near the waterfall (a span has fallen), one along the exfiltration route.
  for (const a of AQUEDUCTS) {
    const dx = a.x1 - a.x0, dz = a.z1 - a.z0, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry = -Math.atan2(dz, dx), span = L / a.piers;
    let top = 0; for (let k = 0; k <= 40; k++) { const x = a.x0 + dx * k / 40, z = a.z0 + dz * k / 40; top = Math.max(top, terrainHeight(x, z) + 3.4, waterAt(x, z) + 6.5); }
    for (let i = 0; i <= a.piers; i++) {
      const x = a.x0 + ux * span * i, z = a.z0 + uz * span * i; if (i === a.gap) continue;
      const g=terrainHeight(x,z),foot=a===AQUEDUCTS[0]?m07PileFootSpec(x,z,g,waterAt(x,z),riverInfo(x,z)):null;
      const east=a===AQUEDUCTS[0]&&i>=EAST_FROM,profile=east?m07ArchProfile(span,top):null;
      const gy=g-.6;
      if(east&&!foot){
        const h=top-g+1,shaft=new T.Mesh(buildEastPier(T,h,profile.base-gy,7.23+i*3.1),aqFinish.ashlar);
        shaft.position.set(x,gy,z);shaft.rotation.y=ry;shaft.castShadow=true;addEast(shaft);
        colliders.push({x,z,hx:1.6/2+.35,hz:2.2/2+.35,ry,top:gy+h});
      }else if(foot){
        // A continuous shaft preserves the stone courses through the water
        // line while replacing the flat prism only at the two affected piers.
        const end=g-.6+(top-g+1),y=foot.base+foot.lift;
        const shade=makeM07PileFoot(T,{...foot,seed:i*3.31,shaftHeight:end-foot.base});
        const shaft=new T.Mesh(shade,aqFinish.ashlar);shaft.position.set(x,foot.base,z);shaft.rotation.y=ry;
        shaft.castShadow=shaft.receiveShadow=true;group.add(shaft);
        colliders.push({x,z,hx:1.6/2+.35,hz:2.2/2+.35,ry,top:end});
        wetPiers.push({x,z,kind:foot.kind,y:foot.base,top:y,oldTop:end});
      }else if(a===south){
        const h=top-g+1, gy=g-.71;
        const pier=new T.Mesh(southPierGeometry(T,h+.11,i*2.1+3),aqFinish.ashlar);
        pier.position.set(x,gy,z);pier.rotation.y=ry;pier.castShadow=pier.receiveShadow=true;group.add(pier);
        colliders.push({x,z,hx:1.15,hz:1.45,ry,top:g-.6+h});
      }else block(1.6,top-g+1,2.2,x,z,g-.6,ry,aqFinish.ashlar);
      if (i < a.piers && i !== a.gap - 1) {
        const cx = x + ux * span / 2, cz = z + uz * span / 2;
        // The keys abut the underside of the deck; extrados never rises above its crown.
        const p=m07ArchProfile(span,top),n=11;
        function seat(points,depth,seed,mortar=false,k=0){
          const shape=new T.Shape();
          points.forEach(([x,y],j)=>{if(j)shape.lineTo(x,y);else shape.moveTo(x,y);});shape.closePath();
          const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:2});g.translate(0,0,-depth/2);
          finishM07StoneGeometry(T,g,{seed,mortar});
          if(east)detailEastWedge(g,k,n,mortar,seed);
          const m=new T.Mesh(g,aqFinish.dressed);m.position.set(cx,p.base,cz);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;
          if(east)addEast(m);else group.add(m);
        }
        for(let k=0;k<n;k++)seat(m07ArchWedge(p,k,n),p.depth,cx*.627+cz+k*1.19,false,k);
        for(let k=1;k<n;k++){
          const joint=m07MortarKey(p,k,n);seat(joint.points,joint.depth,cx*.627+k,true,k);
        }
        const broken=a.gap>0?(i===a.gap-2?1:i===a.gap+1?-1:0):0;
        if(!broken){
          if(east){
            const core=new T.Mesh(new T.BoxGeometry(span,1.10,2.4,1,3,1),aqFinish.ashlar);
            finishM07StoneGeometry(T,core.geometry,{ashlar:true,seed:cx*1.73+cz,base:.65});
            core.position.set(cx,top+.55,cz);core.rotation.y=ry;core.castShadow=true;addEast(core);
            for(const q of eastCoping(T,span,37+i*1.9)){
              const stone=new T.Mesh(q.g,aqFinish.ashlar);stone.position.set(cx+ux*q.u,top+1.052,cz+uz*q.u);
              stone.rotation.y=ry;stone.castShadow=true;addEast(stone);
            }
            colliders.push({x:cx,z:cz,hx:span/2+.35,hz:2.4/2+.35,ry,top:top+1.3});
          }else block(span,1.3,2.4,cx,cz,top,ry,aqFinish.ashlar);
        }
        else {
          const bite=.64, shift=broken*(span-bite)*.5;
          const part=(g,x,z,yaw,seed)=>{
            finishM07StoneGeometry(T,g,{ashlar:true,base:.65,seed});
            const m=new T.Mesh(g,aqFinish.ashlar);m.position.set(x,top+.65,z);m.rotation.y=yaw;
            m.castShadow=m.receiveShadow=true;group.add(m);
          };
          part(new T.BoxGeometry(span-bite,1.3,2.4,1,4,1),cx-broken*ux*bite*.5,cz-broken*uz*bite*.5,ry,cx*1.73+cz);
          part(m07Fracture(T,broken>0?'end0':'end1',bite+.015,1.3,2.4),cx+ux*shift,cz+uz*shift,ry+(broken<0?Math.PI:0),cx*1.73+cz);
          colliders.push({x:cx,z:cz,hx:span/2+.35,hz:2.4/2+.35,ry,top:top+1.3});
        }
        if(a===south)for(const [k,q] of southCourseParts(span,i+7).entries()){
          const cope=new T.Mesh(southCopingGeometry(T,q,i*31+k),aqFinish.dressed);
          cope.position.set(cx+ux*q.u-uz*q.z,top+1.287+q.h/2,cz+uz*q.u+ux*q.z);
          cope.rotation.y=ry;cope.castShadow=cope.receiveShadow=true;group.add(cope);
        }
      }
    }
    if (a.gap > 0) {
      const fx=a.x0+ux*span*a.gap,fz=a.z0+uz*span*a.gap;
      for(const [j,[ox,oz,s,pitch,roll,yaw]] of NORTH_FALL_CORE.entries()){
        const h=1.2*s,b=block(2*s,h,1.5*s,fx+ox,fz+oz,null,ox,aqFinish.dressed,'fall'+j);
        // Keep the original colliders. Seat the visually uneven blocks independently.
        b.rotation.set(pitch,ox+yaw,roll);
        b.position.y-=.07+j*.018;
        darkenNorthFallFoot(b.geometry,{h,seed:j*1.36});
      }
      group.userData.northFallSkirt=addNorthFallSkirt(T,group,aqFinish.dressed,
        northFallPlan(fx,fz,{heightAt:terrainHeight,waterAt,pathAt:pathDistance}));
    }
  }
  // Weathered fallen limestone skirts the approach; leave intact routes and
  // preserve stone tint from the bridge rather than adding painted indicators.
  for(const [i,[z,side,gap,w,h,d]] of [
    [38.9,1,1.10,.74,.36,.48],[40.6,-1,.49,.59,.26,.45],[41.18,-1,.82,.39,.17,.35],
    [42.11,1,.41,.69,.36,.46],[42.64,1,.66,.42,.24,.31],[43.30,1,.53,.44,.17,.35],
    [44.34,-1,.45,.75,.30,.49],[44.81,-1,.73,.45,.24,.39],[45.31,-1,1.35,.61,.38,.43],
    [46.11,1,.46,.59,.24,.37],[47.25,-1,.64,.59,.27,.39],[47.57,-1,1.09,.72,.32,.49],
    [48.82,1,.54,.67,.29,.45],[51.21,-1,.52,.52,.24,.39],[52.17,1,.58,.67,.31,.49],
    [53.22,1,.85,.58,.28,.40],[53.72,-1,.49,.46,.22,.37],[54.02,1,1.17,.77,.37,.52]
  ].entries()){
    const q=m07ExitLane(z),x=q.x+side*(q.half+gap),y=terrainHeight(x,z);
    if(waterAt(x,z)>y+.06)continue;
    const stone=new T.Mesh(southMoellon(T,81+i,w,h,d),aqFinish.dressed);
    stone.position.set(x,y+.045,z);stone.rotation.y=i*1.42;stone.castShadow=stone.receiveShadow=true;group.add(stone);
  }
  // One draw call per material instead of one per stone.
  const merged = mergeIndexedM07(T,[...group.children]); group.clear();
  for (const m of merged) {delete m.userData.m07CentreStatic;m.userData.m07RuinsStatic=true;group.add(m);}
  // Keep the entire old structure merged while isolating the east end in
  // two material batches with tight bounds for camera/frustum culling.
  const east=mergeIndexedM07(T,eastPieces);
  for(const m of east){delete m.userData.m07CentreStatic;m.name='Aqueduc · arcades est';m.userData.m07RuinsStatic=true;group.add(m);}
  for(const m of eastPieces)m.geometry.dispose();
  group.userData.eastEnd=east.map(m=>({triangles:(m.geometry.index?.count??m.geometry.attributes.position.count)/3,
     center:m.geometry.boundingSphere.center.toArray(),radius:m.geometry.boundingSphere.radius}));
  group.userData.blenderReady=Promise.all([wheel.ready,millDrive.ready,aqFinish.ready,millFinish.ready]);group.userData.aqueductFinish=aqFinish;group.userData.wetPiers=wetPiers;
  return group;
}
// The Centre de la Cascade, the VEILLE team's medical antenna, swallowed by the forest; its extraction court to the
// south (the N-08 lands there), the servers wing and the archives wing to the east, water tanks and a mast on the roof.
function medicalCentre(scene, colliders, quality='balanced',terrainMesh) {
  const concreteTex = canvasTexture(256, 256, (g, w, h) => { const img = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = fbm(x * .05, y * .05) * .55 + hash(x, y) * .25 + (y % 64 < 2 ? -.25 : 0), v = 120 + n * 110, i = (y * w + x) * 4; img.data[i] = v; img.data[i + 1] = v * .98; img.data[i + 2] = v * .93; img.data[i + 3] = 255; } g.putImageData(img, 0, 0); });
  concreteTex.wrapS = concreteTex.wrapT = T.RepeatWrapping;
  const concrete = new T.MeshStandardMaterial({ map: concreteTex, color: 0xb8b2a6, roughness: .95 }), dark = new T.MeshStandardMaterial({ color: 0x15181b, roughness: .7 }),
    moss = new T.MeshStandardMaterial({ color: 0x46622c, roughness: 1 }), metal = new T.MeshStandardMaterial({ color: 0x6d7479, roughness: .5, metalness: .6 }),
    pink = new T.MeshBasicMaterial({ color: 0xff4fa8 }), cyan = new T.MeshBasicMaterial({ color: 0x5fd8ff }), rust = new T.MeshStandardMaterial({ color: 0x6e4a2e, roughness: .9, metalness: .3 });
  // Use matching documented scan channels on the concrete and steel hospital surfaces.
  const loader=new T.TextureLoader(),photo=createPhotoResponse(T,{low:quality==='low',loader});
  const scan=(m,url)=>{const t=loader.load(url,()=>{},undefined,()=>{});t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=quality==='low'?2:4;m.map=t;photo.bind(m,url);};
  scan(concrete,'./assets/ligne9/l9-concrete_wall_006_diff_512.jpg');
  scan(metal,'./assets/ligne9/l9-metal_plate_diff_512.jpg');
  scan(rust,'./assets/cc0/rusty_painted_metal_diff_512.jpg');
  const patina=concrete.clone();patina.name='VEILLE · patine minérale';patina.vertexColors=true;photo.bind(patina,'./assets/ligne9/l9-concrete_wall_006_diff_512.jpg');
  const brokenGlass=new T.MeshStandardMaterial({color:0x56666c,roughness:.48,metalness:.20,side:T.DoubleSide});
  const parts = [], glows = [];
  const slab = (w, h, d, x, z, y, mat = concrete, ry = 0, solid = true) => {
    const geo = new T.BoxGeometry(w, h, d), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(w, d) / 4, uv.getY(i) * h / 4);
    const m = new T.Mesh(geo, mat); m.position.set(x, y + h / 2, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; parts.push(m);
    if (solid) colliders.push({ x, z, hx: w / 2 + .35, hz: d / 2 + .35, ry, top: y + h }); return m;
  };
  const Y = CENTRE.y, YC = COURT.y;
  const exteriorFloor=new T.MeshStandardMaterial({name:'dalle lavée du Centre',color:0xc1bba9,roughness:.88});
  const courtFloor=new T.MeshStandardMaterial({name:'béton fatigué du quai d’extraction',color:0xc2c5c6,roughness:.96});
  const drainage=new T.MeshStandardMaterial({name:'caillebotis de drainage',color:0x8a9393,roughness:.85,metalness:.42});
  const clinicThreshold=new T.MeshStandardMaterial({name:'Seuil extérieur antidérapant VEILLE',color:0x747e83,roughness:.98,metalness:.08});
  scan(exteriorFloor,'./assets/cc0/concrete_floor_diff_512.jpg');
  const courtReady=new Promise(resolve=>{
    loader.load('./assets/m07-cour/cour-gris.webp',t=>{
      t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=quality==='low'?2:4;courtFloor.map=t;courtFloor.needsUpdate=true;resolve();
    },undefined,resolve);
  });
  scan(drainage,'./assets/ligne9/l9-rusty_metal_grid_diff_512.jpg');
  // Every surface is a finish on the authored grade, not a floating platform.
  function skin(mat,x1,x2,z1,z2,lift,tile=2.6){
    const w=x2-x1,d=z2-z1,g=new T.PlaneGeometry(w,d,Math.max(1,Math.ceil(w/1.1)),Math.max(1,Math.ceil(d/1.1))).rotateX(-Math.PI/2);
    const uv=g.attributes.uv, pos=g.attributes.position;
    for(let i=0;i<uv.count;i++){
      const x=x1+w*uv.getX(i),z=z2-d*uv.getY(i);
      pos.setY(i,terrainHeight(x,z)+lift);uv.setXY(i,x/tile,z/tile);
    }
    g.computeVertexNormals();
    const m=new T.Mesh(g,mat);m.position.set((x1+x2)/2,0,(z1+z2)/2);m.receiveShadow=true;parts.push(m);return m;
  }
  const parvis=buildM07CentreParvis(T,{terrain:terrainHeight,parts,materials:{courtFloor},skin,threshold:M07_CENTRE_THRESHOLD,walk:M07_WALK_FINISH,low:quality==='low'});
  const centreLink=buildM07CentreLink(T,{ground:Y,terrain:terrainHeight,parts,materials:{metal,dark,courtFloor},skin,low:quality==='low'});
  colliders.push(...centreLinkColliders(Y));
  skin(courtFloor,30.76,79.26,-5.18,31.28,.022,3.1);
  for(const x of [37,44,51,58,65,72])skin(dark,x,x+.028,-5.03,31.1,.027);
  for(const z of [2,8,14,20,26])skin(dark,31.05,79.05,z,z+.027,.027);


  // Real wall openings and an overgrown, board-formed canopy. Collisions remain on the authored footprint.
  const shell=(kind,x1,x2,z1,z2,h,entryX)=>buildCentreShell(T,{
    parts,materials:{concrete,patina,metal,dark,pink,moss,rust,brokenGlass},slab,colliders,ground:Y,low:quality==='low',
    kind,x1,x2,z1,z2,h,entryX,solids:kind==='archive'?archiveSolids():null
  });
  shell('main',34,66,-42,-20,8.2,50);
  const server=SERVER_BAY;
  shell('servers',server.x1,server.x2,server.z1,server.z2,server.height,server.entry);
  colliders.push(...serverRoomColliders(Y));
  const serviceDeck=createTechnicalFloorKit(T,scene,{low:quality==='low'}).add('medical-server',{x1:68.33,x2:81.67,z1:-41.67,z2:-24.14},{y:Y+.015,approach:{axis:'x',side:1,centre:server.entry,width:server.opening}});
  for(const mesh of serviceDeck.group.children)if(mesh.material.vertexColors){
    mesh.material.roughness=.86;mesh.material.metalness=.42;mesh.material.envMapIntensity*=.58;
  }
  const serverRoom=mountM07ServerRoom(T,scene,Y,{low:quality==='low'});
  skin(courtFloor,67.74,76.49,-23.99,-21.21,.025).name='VEILLE · accès aux serveurs';
  skin(drainage,73.65,76.35,-23.78,-23.62,.037,1.30);
  const a=MEDICAL_ARCHIVE, bay=MEDICAL_BAY;
  shell('archive',a.x1,a.x2,a.z1,a.z2,a.h,bay.entrance);
  // Finish the original walk-in exam bay without moving its interactable objects.
  slab(bay.x2-bay.x1,a.h-bay.top-.4,bay.z2-bay.z1,(bay.x1+bay.x2)*.5,(bay.z1+bay.z2)*.5,Y+bay.top,concrete,0,false);
  buildM07ClinicFloor(T,scene,Y,{low:quality==='low'});
  const approach=M07_CLINIC_APPROACH;
  skin(clinicThreshold,approach.x1,approach.x2,approach.z1+.73,approach.z2,.027,2.3).name='VEILLE · raccord à la cour';
  for(const x of [73.65,75,76.35])skin(dark,x,x+.024,approach.z1+.74,approach.z2-.04,.035);
  skin(drainage,approach.x1+.10,approach.x2-.10,approach.z2-.30,approach.z2-.12,.039,1.0);
  buildM07ClinicCanopy(T,scene,Y,{low:quality==='low'});
  const clinicDoor=buildM07ClinicDoor(T,scene,Y,{low:quality==='low'});
  colliders.push(...clinicDoor.boxes);
  const dossierReader=createObjectiveStation(T,scene,{...M07_DOSSIER_READER,y:Y,id:'doc-dossier',log:'dossier',kind:'data',mount:true},{chapter:7,low:quality==='low'});
  dossierReader.root.scale.z=.62;
  dossierReader.root.userData.mount='retour de mur est';
  for(const p of MEDICAL_CASES)colliders.push({x:p.x,z:p.z,hx:p.hx,hz:p.hz,ry:0,top:Y+p.h});
  shell('store',32,42,-16,-8,4.2);
  const serviceAnnex=buildM07ServiceAnnex(T,scene,{terrain:terrainHeight,ground:Y,parts,materials:{courtFloor},terrainMesh,low:quality==='low'});
  colliders.push(serviceCoolerCollider(terrainHeight));
  buildM07Footing(T,terrainHeight,{parts,concrete,metal});
  // Roof: water tanks on legs, a lattice mast with a red light, a few solar panels.
  // Rooftop water storage: four-legged braced stands, tank end caps, flanges,
  // inspection hatch, supply and drain pipes. These are non-playable roof details.
  const roofCylinder=(r1,r2,h,x,y,z,mat=metal,rx=0,rz=0)=>{
    const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,quality==='low'?8:16),mat);
    m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=true;parts.push(m);
  };
  const tanksStart=parts.length;
  for(const [x,z] of [[40,-36],[45,-36]]){
    for(const dx of [-1,1])for(const dz of [-1,1]){
      slab(.16,2,.16,x+dx,z+dz,Y+7.8,metal,0,false);
      slab(.38,.09,.38,x+dx,z+dz,Y+7.8,metal,0,false);
    }
    for(const dz of [-1,1]){
      slab(2.3,.14,.17,x,z+dz,Y+9.6,metal,0,false);
      const brace=slab(.095,2.67,.095,x,z+dz,Y+7.47,metal,0,false);
      brace.rotation.z=dz*Math.PI/4;
    }
    roofCylinder(1.6,1.6,2.45,x,Y+11.05,z);
    roofCylinder(1.42,1.6,.22,x,Y+12.38,z);
    roofCylinder(1.6,1.32,.22,x,Y+9.72,z);
    for(const yy of [10.0,12.1])roofCylinder(1.63,1.63,.065,x,Y+yy,z,rust);
    roofCylinder(.37,.37,.11,x,Y+12.55,z,dark);
    roofCylinder(.30,.30,.075,x,Y+12.63,z,metal);
    roofCylinder(.09,.09,2.0,x+1.2,Y+8.8,z,rust);
    roofCylinder(.13,.13,.065,x+1.2,Y+9.45,z,metal);
  }
  const oldTanks=new T.Group();oldTanks.add(...mergeStatic(parts.splice(tanksStart)));
  // Reconcile the complementary mast and photovoltaic geometry from PR #71.
  const roofY=Y+8.3,segments=quality==='low'?10:18;
  const roofPart=(geometry,material,x,y,z,rx=0,ry=0,rz=0)=>{
    const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);
    mesh.rotation.set(rx,ry,rz);mesh.castShadow=mesh.receiveShadow=true;parts.push(mesh);return mesh;
  };
  const pipe=(from,to,r,mat)=>{
    const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a),mid=a.clone().add(b).multiplyScalar(.5);
    const m=roofPart(new T.CylinderGeometry(r,r,d.length(),segments,1),mat,mid.x,mid.y,mid.z);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;
  };
  // Lattice communications mast: continuous uprights, cross bracing and aerial.
  const mx=60.5,mz=-37.5,mh=5.4,span=.45;
  for(const dx of [-span,span])for(const dz of [-span,span]){
    slab(.31,.13,.31,mx+dx,mz+dz,roofY,metal,0,false);
    pipe([mx+dx,roofY,mz+dz],[mx+dx*.55,roofY+mh,mz+dz*.55],.055,metal);
  }
  for(let k=0;k<4;k++){
    const y0=roofY+k*mh/4,y1=y0+mh/4,w0=span*(1-.45*k/4),w1=span*(1-.45*(k+1)/4);
    for(const side of [-1,1]){
      pipe([mx-w0,y0,mz+side*w0],[mx+w1,y1,mz+side*w1],.035,metal);
      pipe([mx+side*w0,y0,mz-w0],[mx+side*w1,y1,mz+w1],.035,metal);
    }
  }
  pipe([mx,roofY+mh,mz],[mx,roofY+mh+.55,mz],.05,metal);
  glows.push([mx,roofY+mh+.68,mz,0xff2a2a]);
  // Tilted photovoltaic modules: frame, individual dark cells and rails.
  for(let k=0;k<4;k++){
    const x=54+k*2.6,z=-26,tilt=-.20,py=roofY+.34;
    slab(.12,.40,1.2,x-.82,z,roofY,metal,0,false);
    slab(.12,.40,1.2,x+.82,z,roofY,metal,0,false);
    roofPart(new T.BoxGeometry(2.4,.10,1.4),metal,x,py,z,tilt);
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const dz=(j-.5)*.62;
      roofPart(new T.BoxGeometry(.54,.025,.58),dark,x+(i-1.5)*.57,py+.065-dz*Math.sin(tilt),z+dz*Math.cos(tilt),tilt);
    }
  }
  // The entrance labels fit between the lintels and the upper window sills.
  for(const p of M07_CENTRE_PLATES){
    const t=p.backing;
    slab(t.w,t.h,t.depth,p.x,t.z,Y+t.y,rust,0,false);
    const plate=createMapInfoPanel(T,{title:p.title,subtitle:p.sub,sector:'VESPER / ÉQUIPE VEILLE',
      width:p.w,height:p.h,style:'physical',family:'medical',wear:.62,low:quality==='low'});
    plate.position.set(p.x,Y+p.y,p.z);scene.add(plate);
  }
  // The extraction court: low wall with two gaps (west entry, south-east towards the aqueduct), helipad, crates, a wreck.
  const wall = (x1, z1, x2, z2) => { const L = Math.hypot(x2 - x1, z2 - z1); slab(L, 1.3, .6, (x1 + x2) / 2, (z1 + z2) / 2, YC - .3, concrete, -Math.atan2(z2 - z1, x2 - x1)); };
  wall(30, -6, 30, -1); wall(30, 7, 30, 32); wall(30, 32, 66, 32); wall(76, 32, 80, 32); wall(80, 32, 80, -6);
  const westGate=buildM07WestCourtGate(T,{parts,materials:{courtFloor},terrain:terrainMesh,low:quality==='low'});
  courtReady.then(()=>{westGate.gravel.map=courtFloor.map;westGate.gravel.needsUpdate=true;});
  colliders.push(...westGateBodies(terrainHeight));
  const southGate=buildM07ExtractionGateway(T,{court:COURT,parts,materials:{metal,dark,concrete,rust},low:quality==='low'});
  colliders.push(...southGatewayBodies(COURT));
  const courtMicro=microSurfaceMaps(T).normal;
  const landing=buildM07LandingApron(T,scene,terrainHeight,{low:quality==='low',micro:courtMicro});
  const exitConnection=buildM07ExitConnection(T,scene,terrainHeight,{low:quality==='low',micro:courtMicro,terrain:terrainMesh});
  // The original footprints and cover geometry remain authoritative.
  const freight=attachM07CourtFreight(T,scene,terrainHeight,{low:quality==='low'});
  for(const [x,z,n] of FREIGHT_GROUPS)for(let k=0;k<n;k++){
    colliders.push({x:x+(k%2)*1.5,z:z+(k>1?1.5:0),hx:1.05,hz:1.05,ry:0,top:YC+1});
  }
  // A VEILLE ambulance, burnt out, nose against the wall.
  const wreck=createRescueVehicle(T,{kind:'vsav',length:5,width:2.4,low:true,burnt:true});
  // Real-world envelope and round tyres, measured on the loaded scene.
  const wreckBox=m07AmbulanceCollider(terrainHeight);
  fitM07Ambulance(T,wreck);wreck.position.set(wreckBox.x,wreckBox.y,wreckBox.z);wreck.rotation.y=wreckBox.yaw;
  wearM07CourtWreck(wreck);scene.add(wreck);colliders.push(wreckBox);
  const evac=mountM07CourtTriage(T,scene,terrainHeight,terrainMesh,{low:quality==='low'});
  colliders.push(courtStretcherCollider(terrainHeight));
  const lightsStart=parts.length;
  // Floodlight poles at the corners of the court (dead).
  for(const [x,z] of [[31.5,30.5],[78.5,30.5],[78.5,-4.5]]){
    // Weathered tubular mast, bolted pedestal and two unpowered projector heads.
    roofCylinder(.085,.14,6.8,x,YC+3.2,z,metal);
    slab(.46,.12,.46,x,z,YC-.15,metal,0,false);
    for(const dx of [-.15,.15])for(const dz of [-.15,.15])roofCylinder(.027,.027,.045,x+dx,YC-.008,z+dz,rust);
    slab(1.6,.10,.12,x,z,YC+6.55,metal,0,false);
    for(const dx of [-.48,.48]){
      slab(.18,.28,.14,x+dx,z,YC+6.56,metal,0,false);
      const heading=z>20?-1:1;
      const housing=slab(.65,.35,.32,x+dx,z,YC+6.78,dark,0,false);
      housing.rotation.x=heading*.16;
      const lens=slab(.53,.25,.045,x+dx,z+heading*.17,YC+6.82,brokenGlass,0,false);
      lens.rotation.x=heading*.16;
    }
  }
  const oldFloodlights=new T.Group();oldFloodlights.add(...mergeStatic(parts.splice(lightsStart)));
  const anchors=m07ModelAnchors(MILL,CENTRE,COURT,terrainHeight);
  const tank=replaceM07Model(T,scene,oldTanks,M07_MODELS.tank,anchors.tank);
  const floodlight=replaceM07Model(T,scene,oldFloodlights,M07_MODELS.floodlight,anchors.floodlight);
  for (const m of mergeIndexedM07(T,parts)) scene.add(m);
  const lights = glows.map(([x, y, z, c]) => { const m = new T.Mesh(new T.SphereGeometry(.12, 6, 4), new T.MeshBasicMaterial({ color: c, fog: false })); m.position.set(x, y, z); scene.add(m); return m; });
  return { freight, lights, pink, cyan, clinicDoor, dossierReader, landing, exitConnection, rustMap:rust.map, serverRoom, centreLink, parvis, serviceAnnex, westGate, evac, southGate, blenderReady:Promise.all([tank.ready,floodlight.ready,landing.ready,courtReady,exitConnection.ready,serverRoom.ready,serviceAnnex.ready,evac.ready,freight.ready]) };
}
function cave(scene,quality='balanced',geology) {
  const low=quality==='low',stats={profile:0,grains:0,cableSupports:0,loaded:0,failed:0};
  const source='./assets/cc0-m13/rocky_terrain_', loader=new T.TextureLoader(), seepageNormal=rippleNormalMap(T,64);
  let rockwork,mouth,lateral;const room=m07CavePerimeter(CHAMBER);
  const rock=new T.MeshStandardMaterial({name:'roche stratifiée du relais',vertexColors:true,side:T.BackSide,roughness:.88});gradeExteriorRock(T,7,rock);geology?.bind(rock,{wet:true});
  function scan(channel,assign,srgb=false){
    loader.load(source+channel+'_512.jpg',tex=>{
      tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;tex.anisotropy=low?2:4;
      assign(tex);stats.loaded++;rock.needsUpdate=true;
    },undefined,()=>stats.failed++);
  }
  scan('diff',tex=>{rock.map=tex;if(lateral){lateral.rock.material.map=tex;lateral.rock.material.needsUpdate=true;}if(rockwork){rockwork.mesh.material.map=tex;rockwork.mesh.material.needsUpdate=true;}if(mouth){mouth.threshold.material.map=tex;mouth.threshold.material.needsUpdate=true;}},true);
  if(!low)scan('nor',tex=>{rock.normalMap=tex;rock.normalScale.set(.56,.56);if(lateral){lateral.rock.material.normalMap=tex;lateral.rock.material.normalScale.set(.45,.45);lateral.rock.material.needsUpdate=true;}if(mouth){mouth.threshold.material.normalMap=tex;mouth.threshold.material.normalScale.set(.38,.38);mouth.threshold.material.needsUpdate=true;}});
  const mapRock=(g,scaleU,scaleV,relative,trait)=>{
    const p=g.attributes.position,uv=g.attributes.uv,c=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const [x,y,z]=relative(p.getX(i),p.getY(i),p.getZ(i)),f=fbm(x*.66,z*.54+y*.44);
      const band=caveRockBand(x,y,z,f);
      const {r,g,b}=trait?trait(band,x,y,z,f):band;
      c[3*i]=r;c[3*i+1]=g;c[3*i+2]=b;uv.setXY(i,uv.getX(i)*scaleU,uv.getY(i)*scaleV);
    }
    g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();stats.grains+=p.count;
  };
  const pts=CAVE.map(([x,z],i)=>new T.Vector3(x,CAVE_FLOOR+1.9-i*.15,z));
  const curve=new T.CatmullRomCurve3(pts),segments=low?64:82,sides=low?18:24;
  const geo=new T.TubeGeometry(curve,segments,2.3,sides,false);
  const p=geo.attributes.position,v=new T.Vector3();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    const n=fbm(v.x*.60,v.z*.60+v.y);
    const relief=caveRoofRelief(v.y-CAVE_FLOOR,(i%(sides+1))/sides*TAU,v.x,v.z,n);
    if(relief>0)stats.profile++;
    const along=Math.floor(i/(sides+1))/segments, center=curve.getPointAt(along);
    const edge=clamp((v.y-CAVE_FLOOR-2.28)*1.95,0,1);
    const bedding=Math.pow(.5+.5*Math.sin(.63*v.z+.64*v.y+.38*v.x+1.25*n),2.7);
    const inward=edge*(.10+.44*bedding);
    p.setXYZ(i,v.x+(n-.5)*.54-(v.x-center.x)*inward*.27,
      v.y+(n-.5)*.26+relief-inward,
      v.z+(noise(v.y,v.x)-.5)*.47-(v.z-center.z)*inward*.27);
  }
  mapRock(geo,16,5,(x,y,z)=>[x,y-CAVE_FLOOR,z]);
  const tube=new T.Mesh(geo,rock);tube.name='grotte · galerie stratifiée';scene.add(tube);
  mouth=buildM07CaveMouth(T,scene,rock,CAVE_FLOOR,groundHeight,{low});
  geology?.bind(mouth.threshold.material,{wet:true});
  stats.mouth={triangles:mouth.triangles};
  const service=buildM07CaveService(T,scene,tube,curve,CAVE_FLOOR,{low,geology});
  stats.service=service.stats;
  // Relay chamber: irregular stone vault, damp darker skirt and the existing water dish.
  let relayRun;
  {
    const g=new T.SphereGeometry(CHAMBER.r+1.2,low?38:52,low?26:34),q=g.attributes.position,w=new T.Vector3();
    for(let i=0;i<q.count;i++){
      w.fromBufferAttribute(q,i);const n=fbm(w.x*.5+3,w.z*.5+w.y);
      const y=Math.max(-1.2,w.y*.62+(n-.5)*.64);
      const relief=caveRoofRelief(y+1.2,Math.atan2(w.z,w.x),w.x+CHAMBER.x,w.z+CHAMBER.z,n);
      if(relief>0)stats.profile++;
      const upper=clamp((y+1.2-2.30)*.76,0,1);
      const rib=Math.pow(.5+.5*Math.sin(w.x*.94+w.z*.69+y*.74+1.42*n),2.8);
      const shape=1+(n-.5)*.23-upper*(.033+.103*rib);
      const profile=vaultRockProfile(w.x,y+1.2,w.z,n);
      const radial=Math.hypot(w.x,w.z);
      const stretch=shape-(radial>0?profile.wall/radial:0);
      q.setXYZ(i,w.x*stretch,y+relief-upper*(.16+.69*rib)-profile.down,w.z*stretch);
    }
    mapRock(g,13,6,(x,y,z)=>[x+CHAMBER.x,y+1.2,z+CHAMBER.z],
      (base,x,y,z,grain)=>vaultTint(base,vaultRockProfile(x-CHAMBER.x,y,z-CHAMBER.z,grain)));
    const opening=[];
    for(let i=0;i<g.index.count;i+=3){
      const ids=[g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2)];
      const mean=(get)=>ids.reduce((sum,id)=>sum+get.call(q,id),0)/3;
      if(!m07GalleryVaultCut(CHAMBER,CHAMBER.x+mean(q.getX),1.2+mean(q.getY),CHAMBER.z+mean(q.getZ)))opening.push(...ids);
    }
    g.setIndex(opening);g.computeVertexNormals();
    const vault=new T.Mesh(g,rock);vault.name='grotte · voûte humide';vault.position.set(CHAMBER.x,CAVE_FLOOR+1.2,CHAMBER.z);scene.add(vault);
    rockwork=buildM07CaveRockwork(T,scene,tube,curve,CAVE_FLOOR,{low,geology});
    stats.rockwork={...rockwork.stats,vaultProfile:true};
    const poolEdge=new T.Shape();
    for(let i=0;i<18;i++){
      const a=i*TAU/18,r=1.44+.21*Math.sin(3*a+.6)+.13*Math.cos(5*a-.37);
      const x=Math.cos(a)*r*1.43,z=Math.sin(a)*r*.82;i?poolEdge.lineTo(x,z):poolEdge.moveTo(x,z);
    }
    poolEdge.closePath();
    const pool=new T.Mesh(new T.ShapeGeometry(poolEdge).rotateX(-Math.PI/2),new T.MeshStandardMaterial({
      name:'eau de suintement',color:0x1d3439,roughness:.19,metalness:.12,normalMap:seepageNormal,normalScale:new T.Vector2(.21,.21)
    }));
    pool.position.set(CHAMBER.x-2.2,CAVE_FLOOR+.028,CHAMBER.z+2);scene.add(pool);
    const rack=buildM07CaveRack(T,scene,CHAMBER,CAVE_FLOOR);rack.position.set(room.rack.x,CAVE_FLOOR,room.rack.z);rack.rotation.y=room.rack.yaw;makeM07CavePropsPassive(T,rack);
    lateral=buildM07LateralGallery(T,scene,CHAMBER,CAVE_FLOOR,rock,rack,{low,
      survey:{height:terrainHeight,riverDistance:(x,z)=>riverInfo(x,z).d,river:RIVER.map(v=>[v.x,v.z]),
        route:[...PATH,...PATH_EAST],cave:CAVE,landmarks:[[MILL.x,MILL.z],[POOL.x,POOL.z],[CHAMBER.x,CHAMBER.z],[-14,9],[50,-18.5],[58,30.15]]}});
    stats.lateralGallery={racks:lateral.racks.length,batches:lateral.root.children.length,controlTriangles:lateral.control.triangles,mapTriangles:lateral.control.map.meshTriangles,mapSamples:lateral.control.map.samples};
    relayRun=buildM07RelayRun(T,scene,vault,CHAMBER,CAVE_FLOOR,{low,rack:room.rack});
    stats.cableSupports=3;stats.relayRun={triangles:relayRun.triangles,mounted:relayRun.mounted};
    // Hide the old shell lip, which otherwise clips through the new portal.
    // Keep the remaining tunnel and the service mounts in their original positions.
    const from=Math.floor(segments*.113)*(sides*6);
    geo.setDrawRange(from,geo.index.count-from);

  }
  const relay=new T.Group(),relayModel=createFunctionalProp(T,'terminal',{w:.9,d:.5,h:1.6,low:true,M:{steel:new T.MeshStandardMaterial({color:0x75828b,roughness:.55,metalness:.65}),dark:new T.MeshStandardMaterial({color:0x223038}),cyan:new T.MeshBasicMaterial({color:0x3fd0ff})}});relayModel.position.y=-.8;const fallback=new T.Group();fallback.add(relayModel);
  const end=room.turbine;relay.position.set(end.x,CAVE_FLOOR+.8,end.z);relay.rotation.y=end.yaw;scene.add(relay);
  const relayBlender=replaceM07Model(T,relay,fallback,M07_MODELS.relay,[[0,-.8,0,0]]);
  makeM07CavePropsPassive(T,relay);
  const passiveReady=relayBlender.ready.then(loaded=>{if(loaded)makeM07CavePropsPassive(T,relayBlender.root.getObjectByName('Blender'));return loaded;});
  const kit=createTechnicalFloorKit(T,scene,{low:true});
  for(const [id,p] of Object.entries(room)){
    const hx=(id==='turbine'?p.hz:p.hx)+.18,hz=(id==='turbine'?p.hx:p.hz)+.18;
    kit.add('relay',{x1:p.x-hx,x2:p.x+hx,z1:p.z-hz,z2:p.z+hz},{y:CAVE_FLOOR+.012,details:false});
  }
  return {relay,service,stats,controlDock:lateral?.control.dock,controlBarrier:lateral?.barrier,blenderReady:passiveReady,room,updateWater(t){seepageNormal.offset.set((t*.014)%1,(t*.009)%1);} };
}
// Sunset: the sun sits low in the west-north-west, behind the cliff; the light is long, orange and warm.
export const SUN_DIR = new T.Vector3(-.78, .16, -.6).normalize();
function sky(scene) {
  const m = new T.Group(); scene.add(m);
  // The sun disc and its halo, always at the same place in the sky.
  const halo = canvasTexture(128, 128, (gc, w) => { const gr = gc.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,245,220,1)'); gr.addColorStop(.12, 'rgba(255,214,150,.95)'); gr.addColorStop(.4, 'rgba(255,150,80,.28)'); gr.addColorStop(1, 'rgba(255,120,60,0)'); gc.fillStyle = gr; gc.fillRect(0, 0, w, w); }, { alpha: true });
  const disc = new T.Sprite(new T.SpriteMaterial({ map: halo, fog: false, depthWrite: false, blending: T.AdditiveBlending, transparent: true }));
  disc.scale.set(150, 150, 1); disc.position.copy(SUN_DIR).multiplyScalar(560); m.add(disc);
  return m;
}
function sunbeams(scene) {
  // Low, slanted light shafts through the canopy: additive tapered quads, very cheap.
  const beams=new T.Group();scene.add(beams);
  const tex = canvasTexture(32, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,170,90,0)'); gr.addColorStop(.3, 'rgba(255,170,90,.3)'); gr.addColorStop(.7, 'rgba(255,170,90,.12)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const edge=g.createLinearGradient(0,0,w,0); edge.addColorStop(0,'rgba(255,255,255,0)');edge.addColorStop(.33,'rgba(255,255,255,.92)');edge.addColorStop(.67,'rgba(255,255,255,.92)');edge.addColorStop(1,'rgba(255,255,255,0)');g.globalCompositeOperation='destination-in';g.fillStyle=edge;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'; }, { alpha: true });
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false, opacity: .29 });
  const tilt = Math.atan2(Math.hypot(SUN_DIR.x, SUN_DIR.z), SUN_DIR.y), heading = Math.atan2(SUN_DIR.x, SUN_DIR.z);
  for (const [x, z] of [[-70, 60], [-60, 20], [-30, 0], [8, -20], [20, -48], [40, -24], [-40, 40]]) {
    const geo = new T.PlaneGeometry(3, 34).translate(0, 17, 0).rotateX(tilt * .8);
    const m = new T.Mesh(geo, mat); m.position.set(x, terrainHeight(x, z) + 3.5, z); m.rotation.y = heading; beams.add(m);
  }
  return beams;
}
// Merge static meshes that share a material into one draw call each.
function mergeStatic(meshes) {
  const byMat = new Map();
  for (const m of meshes) { m.updateMatrixWorld(true); (byMat.get(m.material) || byMat.set(m.material, []).get(m.material)).push(m); }
  const out = [];
  for (const [mat, list] of byMat) {
    const geos = list.map(m => { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrixWorld); return g; });
    let n = 0; for (const g of geos) n += g.attributes.position.count;
    const attrs = ['position', 'normal', 'uv', 'color'].filter(a => geos.every(g => g.attributes[a]));
    const out1 = new T.BufferGeometry();
    for (const a of attrs) { const size = geos[0].attributes[a].itemSize, arr = new Float32Array(n * size); let o = 0; for (const g of geos) { arr.set(g.attributes[a].array, o); o += g.attributes[a].array.length; } out1.setAttribute(a, new T.BufferAttribute(arr, size)); }
    out1.computeBoundingSphere(); const mesh = new T.Mesh(out1, mat); mesh.castShadow = list[0].castShadow; mesh.receiveShadow = true; out.push(mesh);
  }
  return out;
}
// The world of 2089, abandoned for seven years: the old forest road, a rusted car, the AEGIS truck back from the
// foundry (chapter 06), a fallen power pylon, the sign of the Tilleuls research antenna, ORDRE's dead surveillance
// mast, and an ORDRE machine shot down in the ruins. Everything is merged into a handful of draw calls.
function remnants(scene, colliders, surface) {
  const parts = [], glow = [];
  const rust = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: .35 });
  const add = (geo, color, x, y, z, ry = 0, rz = 0, rx = 0, jitter = .25, seed = 1) => { const m = new T.Mesh(paint(geo, color, jitter, seed), rust); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parts.push(m); return m; };
  // Thick pieces are rounded (soft-pieces.js); thin bars and slabs stay plain boxes.
  const shape = (w, h, d) => softEnough(w, h, d) ? softCube(T).clone().scale(w, h, d) : new T.BoxGeometry(w, h, d);
  const box = (w, h, d, color, x, y, z, ry = 0, rz = 0, rx = 0) => add(shape(w, h, d), color, x, y, z, ry, rz, rx);
  const ground = (x, z) => terrainHeight(x, z);
  // Keep the original collision volume; only the roadside display truck changes.
  { const {x,z}=lisiereTruckPose,ry=Math.PI/2-.2;colliders.push({ x, z: z-.9, hx:1.6, hz:4.1, ry }); }
  // A rusted car swallowed by ferns, doors missing.
  { const x = -24, z = 56, y = ground(x, z); const material=(color,roughness=.85,metalness=.3)=>new T.MeshStandardMaterial({color,roughness,metalness});const car=createCivilCar(T,{length:4.2,width:1.9,low:true,M:{red:material(0x7a4a2e),glass:material(0x303b39,.35,.15),dark:material(0x292927),steel:material(0x6c655b),black:material(0x181817),white:material(0x8b8b74),redGlow:material(0x60362e),yellow:material(0x806635)}});car.position.set(x,y,z);car.rotation.set(0,Math.PI/2-.5,.06);scene.add(car); colliders.push({ x, z, hx: 1.2, hz: 2.3, ry: -.5 }); }
  // The salvaged sign keeps its original face beside the unchanged terminal.
  {
    const p=offsetEntrySign(M07_LISIERE),nx=Math.sin(p.yaw),nz=Math.cos(p.yaw);
    const y=surface(p.x,p.z)+p.panelY;
    parts.push(entrySignFrame(T,p,surface,rust));
    const plate=keepEntrySignFace(createMapInfoPanel(T,{title:'ANTENNE DES TILLEULS',subtitle:'ÉQUIPE VEILLE · 2,4 KM',
      arrow:'↑',sector:'FORÊT DES SOURCES',width:p.width,height:p.height,accent:'#72babb',style:'physical',wear:.74,low:params.get('quality')==='low'}));
    plate.position.set(p.x+nx*p.front,y,p.z+nz*p.front);plate.rotation.y=p.yaw;scene.add(plate);
  }
  // Static worn signal marker; the locator light and gameplay stay unchanged.
  { const mast=buildM07BankMast(T,ground,rust);parts.push(mast.mesh);glow.push(mast.signal); }
  // Static wreck, inside the original recovery-court collider.
  { const wreck=buildM07CourtWreck(T,ground,rust);parts.push(wreck.mesh);glow.push(wreck.signal);colliders.push({...M07_WRECK_POSE}); }
  // The AEGIS perimeter at the edge of the forest: posts, mesh panels, the gate left open, painted AEGIS panels.
  for(const p of m07PerimeterParts(ground))box(p.w,p.h,p.d,p.role,p.x,p.y+p.h/2,p.z);
  for(const x of [-88,-80.5])glow.push([x,ground(x,82)+3.5,82.2,0xff4fa3]);
  // The rust material uses only vertex colours; there is no UV consumer in this batch.
  for (const m of mergeIndexedM07(T,parts)) { m.name='Forêt · vestiges statiques'; compactM07Vestiges(T,m.geometry); m.castShadow=true;m.receiveShadow=true;scene.add(m); }
  for(const p of M07_AEGIS_PLATES){
    const plate=createMapInfoPanel(T,{title:'AEGIS',subtitle:p.id==='ouest'?'ZONE DE TRANSIT':'ACCÈS RÉSERVÉ',
      sector:'FORÊT DES SOURCES',width:p.w,height:p.h,accent:'#ff83b7',style:'physical',wear:.62,low:params.get('quality')==='low'});
    plate.position.set(p.x,ground(p.yX,p.yZ)+p.offsetY,p.z);scene.add(plate);
  }
  // Emissive dots (one small mesh each) and a blink driven from the frame loop.
  const lights = glow.map(([x, y, z, c, r=.16]) => { const m = new T.Mesh(new T.SphereGeometry(r, 8, 6), new T.MeshBasicMaterial({ color: c, fog: false })); m.position.set(x, y, z); scene.add(m); return m; });
  return { lights };
}
// ORDRE's probes patrolling above the canopy: a body, a red eye, slow loops. They cannot see under the trees.
function probes(scene) {
  const list = [], body = new T.MeshStandardMaterial({ color: 0x2a2d33, metalness: .6, roughness: .4 }), eye = new T.MeshBasicMaterial({ color: 0xff3045, fog: false });
  for (const [cx, cz, r, h, sp] of [[0, 20, 38, 24, .11], [-30, -30, 26, 28, -.14], [35, -40, 20, 30, .17]]) {
    const g = new T.Group(); g.add(new T.Mesh(new T.CylinderGeometry(.8, .5, .5, 10), body)); const e = new T.Mesh(new T.SphereGeometry(.22, 8, 6), eye); e.position.set(0, -.2, .75); g.add(e);
    const ring = new T.Mesh(new T.TorusGeometry(1.15, .08, 6, 20), body); ring.rotation.x = Math.PI / 2; g.add(ring); mountMapProbe(T,g);scene.add(g); list.push({ g, cx, cz, r, baseY: terrainHeight(cx, cz) + h, sp, a: cx });
  }
  return { update(t) { for (const p of list) { const a = p.a + t * p.sp; p.g.position.set(p.cx + Math.cos(a) * p.r, p.baseY + Math.sin(t * 1.3 + p.a) * .6, p.cz + Math.sin(a) * p.r); p.g.rotation.y = -a + (p.sp > 0 ? 0 : Math.PI); animateMapProbe(p.g,t); } } };
}
// Dust and ash in the low light, around the player only.
function motes(scene, count) {
  const pos = new Float32Array(count * 3), seed = new Float32Array(count), r = rng(31);
  const xPhase=new Float64Array(count),yPhase=new Float64Array(count),zPhase=new Float64Array(count),rise=new Float64Array(count);
  for (let i=0;i<count;i++){
    seed[i]=r();const s=seed[i],a=s*977;
    xPhase[i]=a*13.1;yPhase[i]=s*7;zPhase[i]=a*7.7;rise[i]=s+.3;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(g, new T.PointsMaterial({ color: 0xffd2a0, size: .04, transparent: true, opacity: .45, depthWrite: false })); pts.frustumCulled = false; scene.add(pts);
  return { update(t, p) {
    const tx=t*.3,ty=t*.08,tz=t*.2;
    for(let i=0;i<count;i++){
      pos[i*3]=p.x+((xPhase[i]+tx)%24)-12;pos[i*3+1]=p.y+((yPhase[i]+ty*rise[i])%6);
      pos[i*3+2]=p.z+((zPhase[i]+tz)%24)-12;
    }
    g.attributes.position.needsUpdate=true;
  } };
}

// ---------------------------------------------------------------- Player and controls ----------------------------
function controls(canvas) {
  const keys = new Set(), look = { yaw: 0, pitch: 0 }, move = { x: 0, z: 0 }, touch = new Map(), virtual = { x: 0, z: 0, run: false };let jumpPressed=false;
  const orbit=createTouchOrbit({swipe:true});
  addEventListener('keydown',e=>{
    if(['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
    keys.add(e.code);
    if(e.code==='Space'&&!e.repeat)jumpPressed=true;
   });
   addEventListener('keyup',e=>keys.delete(e.code));
   const clear=()=>{keys.clear();jumpPressed=false;touch.clear();orbit.reset();move.x=move.z=0;};
   for(const event of ['blur','pagehide','orientationchange'])addEventListener(event,clear);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
   for(const event of ['touchend','touchcancel'])document.addEventListener(event,e=>{if(e.touches?.length===0){orbit.reset();touch.clear();move.x=move.z=0;}},{passive:true,capture:true});
   canvas.addEventListener('contextmenu',e=>e.preventDefault());
   canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button===2){e.preventDefault();jumpPressed=true;canvas.requestPointerLock?.().catch?.(()=>{});}
   });
  canvas.addEventListener('click', () => { if (!matchMedia('(pointer:coarse)').matches) canvas.requestPointerLock?.(); });
  addEventListener('mousemove', e => { if (document.pointerLockElement !== canvas) return; look.yaw -= e.movementX * .0023; look.pitch = clamp(look.pitch - e.movementY * .0023, -1.3, 1.3); });
  canvas.addEventListener('pointerdown', e => {
    if(e.pointerType==='mouse')return;
    const left=e.clientX<innerWidth*.5;
    if(!left&&!orbit.start(e.pointerId,e.clientX,e.clientY,innerWidth))return;
    touch.set(e.pointerId,{sx:e.clientX,sy:e.clientY,left});
    try{canvas.setPointerCapture(e.pointerId)}catch{}
  });
  canvas.addEventListener('pointermove', e => {
    const t = touch.get(e.pointerId); if (!t) return;
    if (t.left) { move.x = clamp((e.clientX - t.sx) / 60, -1, 1); move.z = clamp((e.clientY - t.sy) / 60, -1, 1); }
    else {const d=orbit.move(e.pointerId,e.clientX,e.clientY);look.yaw-=d.fineX*TOUCH_LOOK_YAW;look.pitch=clamp(look.pitch-d.deltaY*TOUCH_LOOK_PITCH,-1.3,1.3);}
  });
  const end = e => { const t = touch.get(e.pointerId); if (t?.left) move.x = move.z = 0; orbit.end(e.pointerId);touch.delete(e.pointerId); };
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,end);
  return {
    look,resetLook:()=>orbit.reset(),stepLook:dt=>{look.yaw-=orbit.step(dt)*TOUCH_LOOK_HOLD;},
    consumeJump(){const jump=jumpPressed;jumpPressed=false;return jump;},
    setVirtualMove(x,z){virtual.x=clamp(x,-1,1);virtual.z=clamp(z,-1,1);},
    setVirtualRun(value){virtual.run=!!value;},
    input() {
      let x = move.x+virtual.x, z = move.z+virtual.z;
      if (keys.has('KeyW') || keys.has('KeyZ') || keys.has('ArrowUp')) z -= 1; if (keys.has('KeyS') || keys.has('ArrowDown')) z += 1;
      if (keys.has('KeyA') || keys.has('KeyQ') || keys.has('ArrowLeft')) x -= 1; if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      const l = Math.hypot(x, z); return { x: l > 1 ? x / l : x, z: l > 1 ? z / l : z, touchMoving:!!(move.x||move.z||virtual.x||virtual.z), run: keys.has('ShiftLeft') || keys.has('ShiftRight') || virtual.run || touchAnalogSprint(move.x+virtual.x,move.z+virtual.z) };
    }
  };
}
function blockedBy(x, z, colliders, trunks) {
  for (const c of colliders) {
    if (c.serverElevated) continue;
    const dx = x - c.x, dz = z - c.z, cos = Math.cos(-c.ry), sin = Math.sin(-c.ry), lx = dx * cos - dz * sin, lz = dx * sin + dz * cos;
    if (Math.abs(lx) < c.hx && Math.abs(lz) < c.hz) return true;
  }
  const cx = Math.floor(x / 6), cz = Math.floor(z / 6);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const cell = trunks.get(`${cx + a},${cz + b}`);
    if (cell) for (const t of cell) if (Math.hypot(x - t.x, z - t.z) < t.radius + .35) return true;
  }
  return false;
}

// ---------------------------------------------------------------- The N-08 in the extraction court ------------------
// Chapter 07 is still played unarmed: the SY-05 (N-08) landing is staged. It drops into the court on its thrusters,
// scans, and is brought down by the AEGIS charge (Tomas): sparks, legs folding, eye going out.
function createN08(scene) {
  const g = new T.Group(); g.visible = false; scene.add(g);
  const body = new T.MeshStandardMaterial({ color: 0x2b2f36, metalness: .7, roughness: .35 }), trim = new T.MeshStandardMaterial({ color: 0x8a1f2c, metalness: .4, roughness: .5 }), eyeMat = new T.MeshBasicMaterial({ color: 0xff2a3a });
  const torso = new T.Mesh(new T.CapsuleGeometry(1.2, 1.6, 6, 14), body); torso.rotation.z = Math.PI / 2; torso.position.y = 3.2; g.add(torso);
  const head = new T.Mesh(new T.BoxGeometry(1.1, .8, 1.2), body); head.position.set(1.9, 3.6, 0); g.add(head);
  const eye = new T.Mesh(new T.SphereGeometry(.22, 10, 8), eyeMat); eye.position.set(2.48, 3.62, 0); g.add(eye);
  const band = new T.Mesh(new T.TorusGeometry(1.25, .08, 6, 24), trim); band.rotation.y = Math.PI / 2; band.position.y = 3.2; g.add(band);
  const legs = []; for (const [x, z] of [[1, 1.1], [1, -1.1], [-1, 1.1], [-1, -1.1]]) { const l = new T.Group(); l.position.set(x, 3, z); const up = new T.Mesh(new T.BoxGeometry(.3, 2.2, .3), body); up.position.y = -1.1; up.rotation.z = Math.sign(x) * .35; l.add(up); const lo = new T.Mesh(new T.BoxGeometry(.25, 2, .25), trim); lo.position.set(Math.sign(x) * .75, -2.6, Math.sign(z) * .2); l.add(lo); g.add(l); legs.push(l); }
  const flame = new T.Mesh(new T.ConeGeometry(.6, 2.4, 10), new T.MeshBasicMaterial({ color: 0xff7a3a, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false })); flame.rotation.x = Math.PI; flame.position.y = 1.2; g.add(flame);
  const sparks = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(120 * 3), 3)), new T.PointsMaterial({ color: 0xffc46a, size: .14, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sparks.visible = false; g.add(sparks);
  const at = { x: 55, z: 12 }, ground = COURT.y; let state = 'idle', t0 = 0, now = 0;
  const api = {
    get down() { return state === 'down'; },
    land() { if (state === 'idle') { state = 'landing'; t0 = now; g.visible = true; } return state !== 'landing'; },
    update(t, dt) {
      now = t; if (state === 'idle') return;
      const k = t - t0;
      if (state === 'landing') { const u = Math.min(1, k / 5); g.position.set(at.x, ground + 28 * (1 - u) * (1 - u), at.z); g.rotation.y = 1.2 + u * .6; flame.visible = true; flame.scale.y = .8 + .3 * Math.sin(t * 30); if (u >= 1) { state = 'scan'; t0 = t; } }
      else if (state === 'scan') { flame.visible = false; g.rotation.y = 1.8 + Math.sin(k * .8) * .9; eye.scale.setScalar(1 + .3 * Math.sin(t * 9)); if (k > 18) { state = 'falling'; t0 = t; sparks.visible = true; } }
      else if (state === 'falling') { const u = Math.min(1, k / 1.6); g.rotation.z = u * .5; g.position.y = ground - u * 1.2; for (const l of legs) l.rotation.x = u * .9; eye.material.color.setRGB(1 - u * .8, .16 * (1 - u), .2 * (1 - u));
        const p = sparks.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const a = i * 2.4 + t * 6, r = (k * 3 + i % 7) % 4; p.setXYZ(i, Math.cos(a) * r * .6, 3 + Math.sin(a * 1.3) * r * .5, Math.sin(a) * r * .6); } p.needsUpdate = true;
        if (u >= 1) { state = 'down'; sparks.visible = false; } }
    }
  };
  return api;
}

// Beyond the playable square: low-detail 3D sapins and hêtres on the surrounding hills.
function skirt(scene, terrain, treeGeometry, treeMaterial, quality, iphone=false) {
  const shade = new T.Color(), nearColor = new T.Color(), rangeColor = new T.Color();
  const dark = new T.Color(0x2e4424), light = new T.Color(0x4a5a34);
  const outer = (x, z) => {
    const e = Math.max(Math.abs(x), Math.abs(z)), cx = clamp(x,-HALF,HALF), cz = clamp(z,-HALF,HALF);
    const edge = terrainHeight(cx,cz), u = smooth(HALF,HALF+140,e);
    return edge+u*(8+fbm(x*.012,z*.012)*15+ridge07(x,z)*.82);
  };
  // Reuse the exact edge vertices of the playable terrain, with the same UVs
  // and normals, then gradually open their ring into the surrounding valley.
  const src=terrain.geometry.attributes, stride=Math.sqrt(src.position.count), last=stride-1;
  const border=[];
  for(let i=0;i<last;i++)border.push(i);
  for(let i=0;i<last;i++)border.push(i*stride+last);
  for(let i=0;i<last;i++)border.push(last*stride+last-i);
  for(let i=0;i<last;i++)border.push((last-i)*stride);
  const position=[],color=[],uv=[],indices=[],perimeter=border.length,rings=quality==='low'?12:18;
  for(let ring=0;ring<=rings;ring++){
    const t=(ring/rings)**1.6;
    for(let j=0;j<perimeter;j++){
      const b=border[j], edgeX=src.position.getX(b), edgeZ=src.position.getZ(b), edgeR=Math.hypot(edgeX,edgeZ);
      const scale=1+t*(740/edgeR-1),x=edgeX*scale,z=edgeZ*scale;
      const y=ring===0?src.position.getY(b):outer(x,z);
      nearColor.fromBufferAttribute(src.color,b);
      shade.copy(nearColor).lerp(rangeColor.copy(dark).lerp(light,fbm(x*.02,z*.02)),smooth(0,.18,t));
      position.push(x,y,z);color.push(shade.r,shade.g,shade.b);
      uv.push(src.uv.getX(b)+(x-edgeX)/(2*HALF),src.uv.getY(b)-(z-edgeZ)/(2*HALF));
      if(ring){
        const a=(ring-1)*perimeter,c=ring*perimeter,next=(j+1)%perimeter;
        indices.push(a+j,a+next,c+j,a+next,c+next,c+j);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  const normal=geometry.attributes.normal;
  border.forEach((b,i)=>normal.setXYZ(i,src.normal.getX(b),src.normal.getY(b),src.normal.getZ(b)));
  const ground=new T.Mesh(geometry,Array.isArray(terrain.material)?terrain.material[0]:terrain.material);
  ground.name='Forêt · vallon continu';scene.add(ground);
  const sampleGround=m07SkirtSampler(position,indices);
  const r=rng(404),count=quality==='low'?760:1680, candidates=[];
  const m4=new T.Matrix4(),q=new T.Quaternion(),sc=new T.Vector3(),pos=new T.Vector3(),up=new T.Vector3(0,1,0),tint=new T.Color(),used=[0,0];
  for(let i=0;i<count*4&&candidates.length<count;i++){
    const x=(r()-.5)*560,z=(r()-.5)*560;
    if(Math.max(Math.abs(x),Math.abs(z))<HALF+4||(z>160&&Math.abs(x)<200))continue;
    const s=1.04+r()*1.23,spec=r()<(z<-18?.74:.53)?0:1,angle=r()*TAU,sy=s*(.83+r()*.34),shade=.79+r()*.30;
    candidates.push({x,z,s,spec,angle,sy,shade});
  }
  const chosen=thinM07Trees(candidates,({x,z})=>fbm(x*.046+55,z*.046-18));
  const trees=treeGeometry.map((g,i)=>new T.InstancedMesh(g,treeMaterial[i],chosen.filter(t=>t.spec===i).length));
  for(const {x,z,s,spec,angle,sy,shade} of chosen){
    const mesh=trees[spec],k=used[spec]++;
    mesh.setMatrixAt(k,m4.compose(pos.set(x,(sampleGround(x,z)??outer(x,z))-.12,z),q.setFromAxisAngle(up,angle),sc.set(s,sy,s)));
    mesh.setColorAt(k,tint.setScalar(shade));
  }
  for(const [i,t] of trees.entries()){t.name='Forêt vivante / versant / '+i;t.count=used[i];t.instanceMatrix.needsUpdate=true;t.instanceColor.needsUpdate=true;t.computeBoundingSphere();scene.add(t);}
  return iphone?createM07IPhoneHorizon(T,trees):null;
}

// ---------------------------------------------------------------- Story layer --------------------------------------
// The chapter 07 scenes (m07-story.js) play where they happen; documents are read on the spot (E or the button).
function createStory(characterId, relay, n08 = { land: () => true, down: true }) {
  const sub = $('sub'), prompt = $('prompt'), doc = $('doc'), queue = [], seen = new Set();
  let line = null, left = 0, near = null;
  const say = id => { if (seen.has(id)) return; seen.add(id); queue.push(...linesFor(id, characterId)); };
  const cave0 = CAVE[0];
  const SCENES = [
    ['lisiere', () => true],
    ['sousBois', (x, z) => x < -50 && z < 76],
    ['traqueur', (x, z) => x < -46 && z < 40 && seen.has('sousBois')],
    ['gue', (x, z) => Math.hypot(x + 21, z - 6) < 16],
    ['treuil', (x, z) => Math.hypot(x + 15, z - 8) < 5 && seen.has('gue')],
    ['ruines', (x, z) => Math.hypot(x - MILL.x, z - MILL.z) < 20],
    ['vanne', (x, z) => Math.hypot(x - MILL.x, z - MILL.z) < 9 && seen.has('ruines')],
    ['vanneOk', (x, z) => z < -40 && seen.has('vanne')],
    ['cascade', (x, z) => Math.hypot(x - POOL.x, z - POOL.z) < 22],
    ['toise', (x, z) => Math.hypot(x - cave0[0], z - cave0[1]) < 6],
    ['grotte', (x, z) => z < CAVE[1][1] && caveDistance(x, z) < 2.6],
    ['rampants', (x, z) => Math.hypot(x - CAVE[3][0], z - CAVE[3][1]) < 4],
    ['turbine', (x, z) => Math.hypot(x - CHAMBER.x, z - CHAMBER.z) < CHAMBER.r + 1],
    ['turbineOk', (x, z) => Math.hypot(x - relay.position.x, z - relay.position.z) < 5],
    ['centre', (x, z) => inRect(CENTRE, x, z, 6) && seen.has('turbineOk')],
    ['dossier', (x, z) => m07DossierReachable(x,z) && seen.has('centre')],
    ['protection', (x, z) => seen.has('dossier') && Math.hypot(x - 50, z + 18.5) < 5],
    ['recuperation', (x, z) => inRect(COURT, x, z, -2) && seen.has('protection')],
    ['liaison', () => seen.has('recuperation') && !queue.length],
    ['n08', () => seen.has('liaison') && !queue.length && n08.land()],
    ['n08Ok', () => seen.has('n08') && n08.down],
    ['fin', (x, z) => seen.has('n08Ok') && x > 86 && z > 46]
  ];
  const DOCS = [
    { id: 'sentier', x: -80, z: 70 }, { id: 'epars', x: -62, z: 16 }, { id: 'moulin', x: MILL.x - 3, z: MILL.z + 4.6 },
    { id: 'toise', x: M07_MOUTH.docX, z: M07_MOUTH.docZ }, { id: 'relais-grotte', x: m07CavePerimeter(CHAMBER).journal.x, z: m07CavePerimeter(CHAMBER).journal.z },
    { id: 'journal', x: 50, z: -18.5 }, { id: 'dossier', x: M07_DOSSIER_READER.approachX, z: M07_DOSSIER_READER.z }
  ];
  const open = id => {
    const d = logFor(id, characterId); if (!d) return;
    doc.querySelector('small').textContent = d.stamp; doc.querySelector('h2').textContent = d.title;
    doc.querySelector('.lines').replaceChildren(...d.lines.map(t => Object.assign(document.createElement('p'), { textContent: t })));
    doc.querySelector('.foot').textContent = d.footer; doc.hidden = false; document.exitPointerLock?.();
  };
  doc.querySelector('button').onclick = () => { doc.hidden = true; };
  prompt.onclick = () => near && open(near.id);
  addEventListener('keydown', e => { if (e.code === 'KeyE' && near && doc.hidden) open(near.id); else if (e.code === 'Escape' || (e.code === 'KeyE' && !doc.hidden)) doc.hidden = true; });
  let ended = false;
  return {
    seen,
    update(p, dt) {
      for (const [id, test] of SCENES) if (!seen.has(id) && test(p.x, p.z)) say(id);
      if (!ended && seen.has('fin') && !queue.length && !line) { ended = true; $('fin').hidden = false; $('fin').querySelector('p').textContent = ENDING.next;addHideoutDebrief($('fin'),{level:7,characterId}); }
      if (line && (left -= dt) <= 0) line = null;
      if (!line && queue.length) { line = queue.shift(); left = lineSeconds(line.text); sub.hidden = false; sub.querySelector('b').textContent = line.speaker.name; sub.querySelector('b').style.color = line.speaker.color; sub.querySelector('span').textContent = line.text; }
      if (!line) sub.hidden = true;
      near = DOCS.find(d => d.id==='dossier'?m07DossierReachable(p.x,p.z):Math.hypot(p.x - d.x, p.z - d.z) < 3.2) || null;
      prompt.hidden = !near || !doc.hidden; if (near) prompt.textContent = 'E · LIRE : ' + logFor(near.id, characterId).title;
    }
  };
}

// The whole forest world (sky, light, terrain, water, ruins, medical centre, cave, remnants, vegetation, hills), shared by
// the exploration prototype (boot below) and the combat chapter (niveau7.js). update() animates it and culls the vegetation.
export function buildForestWorld(scene, { quality = 'balanced', webgpu = false, shadows = false, fog = null, dusk = false, iphone = false } = {}) {
  const FOG = fog ?? (quality === 'low' ? .016 : .012);
  if (!scene.fog) scene.fog = new T.FogExp2(0x8caaa4, FOG);
  const exteriorFog=scene.fog.color.clone();
  const horizon = createChapterHorizon(T,scene,{chapter:7,low:quality==='low',webgpu});
  const skyDome = sky(scene);
  const hemi = new T.HemisphereLight(0xc3d7d4, 0x42483d, 1.62); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffe0b9, 2.60); sun.position.copy(SUN_DIR).multiplyScalar(120); scene.add(sun, sun.target);
  if (shadows) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 }); sun.shadow.bias = -.0006; }
  const geology=createGeologicalSurface(T,7,{compact:quality==='low'});
  const micro=microSurfaceMaps(T),terrain=terrainMesh(quality,micro.normal,geology);scene.add(terrain);
  const radiance=new Uint8Array(64*32*4);for(let y=0;y<32;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4,k=y/31;radiance.set([Math.round(70+60*k),Math.round(91+9*k),Math.round(113-37*k),255],i);}const env=new T.DataTexture(radiance,64,32);env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;scene.environment=env;scene.environmentIntensity=.4;
  const river = riverMesh({webgpu,low:quality==='low',terrain,dusk}); scene.add(river.group);
  const fall = waterfall(scene, quality, webgpu), colliders = [];
  const cascadeBank=buildCascadeBank(T,scene,terrain,{water:waterAt,low:quality==='low',geology});
  const oldMill=ruins(scene, colliders,quality); const centre = medicalCentre(scene, colliders,quality,terrain); const grotte = cave(scene,quality,geology);grotte.stats.cascadeBank=cascadeBank.stats; const beams=sunbeams(scene);
  const relics = remnants(scene, colliders,bankSurfaceSampler(terrain));
  const aegisTruck=createLisiereTruck(T,{ground:terrainHeight,mapReady:centre.exitConnection.gravelMap});
  scene.add(aegisTruck.root);grotte.stats.aegisTruck=aegisTruck.stats;
  const barrelDepot=attachM07BarrelDepot(T,scene,bankSurfaceSampler(terrain),{map:centre.rustMap,footingMap:centre.exitConnection.gravelMap});
  grotte.stats.barrelDepot=barrelDepot.stats;
  const westApproach=attachWestBankSente(T,scene,bankSurfaceSampler(terrain),waterAt,terrain.material[1],{low:quality==='low'});
  grotte.stats.westBankSente=westApproach.stats;
  const fallenPylon=buildM07FallenPylon(T,scene,terrainHeight);
  colliders.push(...m07PylonCollision(terrainHeight).bodies.map(o=>({...o,ry:-o.yaw})));
  const entry=buildM07AegisEntry(T,scene,ROAD.map(([x,z],i)=>i===0?[-100,z+.7]:[x,z]),terrain,{low:quality==='low',micro:micro.normal});
  grotte.stats.entry=entry.stats;
  const millLink=buildMillAqueductLink(T,scene,terrain,{water:waterAt,low:quality==='low'});
  grotte.stats.millLink=millLink.stats;
  grotte.stats.wetPiers=oldMill.userData.wetPiers;
  grotte.stats.eastArcades=oldMill.userData.eastEnd;
  const millDrive=oldMill.userData.millDrive;let millOn=false,millSpeed=0;
  const millState=()=>({on:millOn,speed:millSpeed,angle:oldMill.userData.wheelPivot.rotation.x});
  const firstWoodland=buildM07FirstWoodland(T,scene,terrain,{low:quality==='low'});
  colliders.push(...m07DeadwoodCollisions(terrainHeight).map(o=>({...o,ry:-o.yaw})));
  // The valley horizon now comes from its actual terrain, not unfogged boxes beyond it.
  const drones = probes(scene), dust = motes(scene, quality === 'low' ? 120 : 260);

  // Vegetation.
  const world = scatter(42), millRubble=oldMill.userData.millRubble;
  const outcrops=world.woodlandStones;
  const remainsClear=({x,z})=>!m07MillDriveApron(x,z)&&!millValveApronClear(x,z)&&millApproachDistance(x,z)>1.05&&m07PylonClearance(x,z,-.20)&&!m07WoodlandLaneCore(x,z)&&!m07GateLaneClear(x,z)&&!fordShorePath(x,z)&&!m07WinchApronClear(x,z)&&!millBankTrailClear(x,z)&&!isCaveMouthPlant(x,z)&&!bankLaneContains(x,z,-.20)&&(Math.abs(x-MILL.x)>9||Math.abs(z-MILL.z)>8||!m07MillRubbleOccupies(millRubble,x,z))
     &&!outcrops.some(r=>woodlandRockFootprint(r,x,z));
  const Q = { low: .65, balanced: 1, high: 1.35 }[quality];
  // Same silhouette at all distances, simplified to cutout twig sprays on the outer slopes.
  const treeMaterials=[];
  const plant=kind=>new T.MeshStandardMaterial({map:plantTexture(kind),alphaTest:.45,roughness:1});
  const livingTrunks=world.trees.filter(t=>m07PylonClearance(t.x,t.z,1.52));
  const renderedGround=bankSurfaceSampler(terrain);
  const living=tuneExitTrees(livingTrunks,renderedGround);
  const con=living.filter(t=>t.conifer),brd=living.filter(t=>!t.conifer);
  const treeReady=[];
  const treeArea=(species,points)=>{
    const {materials,ready}=createM07ProcMaterials(T,species,{airy:true});treeReady.push(ready);treeMaterials.push(materials);
    const mid=createM07AiryTree(T,species,'mid');
    return [quality==='low'?null:createM07AiryTree(T,species,'near'),mid,createM07AiryTree(T,species,'far')].map((g,i)=>{
      if(!g)return null;
      const m=instanced(g,materials,points.length,{shadow:shadows&&i<2});m.name=g.name;return m;
    });
  };
  const sapins=treeArea('sapin',con),hetres=treeArea('hetre',brd);
  const roots=buildExitRootFlare(T,living,renderedGround,treeMaterials[1][0]);if(roots)scene.add(roots);
  const treeNear=quality==='low'?0:21,treeMid=quality==='low'?36:49;
  const forestRockSurface=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,normalMap:micro.normal,normalScale:new T.Vector2(.2,.2)});gradeExteriorRock(T,7,forestRockSurface);geology.bind(forestRockSurface);
  const bed=planForestRiverbed(world,colliders,{low:quality==='low'});
  const outcropSurface=woodlandRockMaterial(T);
  const fordFinish=createM07FordFinish(T,{low:quality==='low'});treeReady.push(fordFinish.ready);
  const ford=buildM07Ford(T,scene,{terrain:terrainHeight,water:waterAt,material:fordFinish.material,low:quality==='low'});
  grotte.stats.ford=ford.stats;
  const sharedGravel=centre.exitConnection.gravelMap;
  const winchApron=attachM07WinchApron(T,scene,terrainHeight,{low:quality==='low',mapReady:sharedGravel});
  const millBankTrail=buildMillBankTrail(T,scene,bankSurfaceSampler(terrain),{low:quality==='low',mapReady:sharedGravel});
  treeReady.push(winchApron.ready,millBankTrail.ready);
  grotte.stats.millBankTrail=millBankTrail.stats;
  grotte.stats.millSeuil=buildM07MillSeuil(T,scene,bankSurfaceSampler(terrain),sharedGravel,{low:quality==='low'}).stats;
  grotte.stats.winchApron=winchApron.stats;
  treeReady.push(outcropSurface.ready);
  if(bed.stones.length){
    const material=new T.MeshStandardMaterial({name:'Pierre roulée humide',vertexColors:true,roughness:.78,envMapIntensity:.35,normalMap:micro.normal,normalScale:new T.Vector2(.35,.35)});
    treeReady.push(outcropSurface.ready.then(()=>{
      material.map=outcropSurface.material.map;material.normalMap=outcropSurface.material.normalMap;
      material.needsUpdate=true;
    }));
    const m=new T.Mesh(makeM07RiverbedGeometry(T,bed.stones),material);
    m.name='Rivière · galets et blocs du lit';m.receiveShadow=true;
    m.userData.placementCount=bed.stones.length;scene.add(m);
  }
  if(outcrops.length){
    const rockBatch=new T.Mesh(woodlandRockGeometry(T,outcrops,terrainHeight),outcropSurface.material);
    rockBatch.name='Sous-bois · affleurements érodés';rockBatch.receiveShadow=true;rockBatch.castShadow=shadows;
    scene.add(rockBatch);
  }
  for(const r of outcrops)if(r.solid)colliders.push({x:r.x,z:r.z,hx:r.a*.78,hz:r.b*.78,ry:r.yaw,top:r.y+r.h});

  const disallowBase=(x,z)=>m07PlantOnHardscape(x,z)||isServerApron(x,z)||isCentreLinkPaving(x,z)||isServiceApron(x,z)||westCourtPaved(x,z)||
    (x>MEDICAL_BAY.x1-.27&&x<MEDICAL_BAY.x2+.27&&z>MEDICAL_BAY.z1-.32&&z<MEDICAL_BAY.z2+.48)||!remainsClear({x,z});
  const safePlants=(x,z,r)=>!m07LisiereRoadClear(x,z,ROAD,r)&&!disallowBase(x,z)&&colliders.every(o=>{
    if(!Number.isFinite(o.hx)||!Number.isFinite(o.hz))return true;
    const dx=x-o.x,dz=z-o.z,co=Math.cos(o.ry||0),si=Math.sin(o.ry||0),m=r*.55+.08;
    return Math.abs(dx*co-dz*si)>o.hx+m||Math.abs(dx*si+dz*co)>o.hz+m;
  });
  const plantsContext={terrain:terrainHeight,path:pathDistance,river:riverInfo,water:waterAt,low:quality==='low',trees:livingTrunks,allowed:safePlants};
  const weedsPlan=planM07Weeds(plantsContext);
  const weeds=attachM07Weeds(T,scene,weedsPlan,{low:quality==='low'});
  const weedsCrowns=weedsPlan.flatMap(g=>g.plants);
  const floor=attachM07ForestFloor(T,scene,planM07ForestFloor({...plantsContext,cover:woodlandCover,crowns:weedsCrowns}),{low:quality==='low'});
  const shoreFerns=exitUnderwood(renderedGround,(x,z,r)=>safePlants(x,z,r)&&riverInfo(x,z).d>7.23&&!livingTrunks.some(t=>Math.hypot(t.x-x,t.z-z)<.44),quality==='low');
  const oldFernClear=p=>woodlandCover(p.x,p.z)>.51&&hash(p.x*3,p.z*3)<.38&&!weedsCrowns.some(v=>Math.hypot(p.x-v.x,p.z-v.z)<.55+v.footprint);
  const kinds = [
    vegetation(scene, 'conifères', con, sapins, { near: treeNear, mid: treeMid, far: dusk?(iphone?78:95):260, radius: 5.2, fade:true, stableTrees:true, tight:iphone }),
    vegetation(scene, 'feuillus', brd, hetres, { near: treeNear, mid: treeMid, far: dusk?(iphone?78:95):260, radius: 5.0, fade:true, stableTrees:true, tight:iphone }),
    vegetation(scene, 'fougères', shoreFerns.concat(world.ferns.filter(p=>oldFernClear(p)&&!m07PlantOnHardscape(p.x,p.z)&&!isServerApron(p.x,p.z)&&!isCentreLinkPaving(p.x,p.z)&&!isServiceApron(p.x,p.z)&&!westCourtPaved(p.x,p.z)&&remainsClear(p))), [instanced(withUV([0, 1, 2, 3, 4, 5].map(i => new T.PlaneGeometry(1.4, 1.1).translate(0, .55, 0).rotateY(i * Math.PI / 3 + (i > 2 ? Math.PI : 0)))), plant('fern'), 3500), null, null], { near: 34, mid: 34, far: 34, radius: .7, fade: true, tight:iphone }),
    vegetation(scene, 'rochers', world.rocks, [instanced(rock(3,quality==='low'?1:2), forestRockSurface, world.rocks.length), instanced(rock(3, 1), forestRockSurface, world.rocks.length), null], { near: 50, mid: 160, far: dusk?78:160, radius: 1.2, tight:iphone })
  ];
  const horizonTrees=skirt(scene,terrain,[sapins[2].geometry,hetres[2].geometry],treeMaterials,quality,iphone);
  // Trunks and rocks block the player (the stepping stones of the ford stay walkable).
  const trunks = new Map();
  for (const t of [...livingTrunks.map(t => ({ x: t.x, z: t.z, radius: TREE_FOOT_RADIUS * t.s + .15 })), ...world.rocks.filter(r => !r.step && r.s > .55).map(r => ({ x: r.x, z: r.z, radius: .82 * r.s * Math.max(r.sx, r.sz) }))]) { const k = `${Math.floor(t.x / 6)},${Math.floor(t.z / 6)}`; (trunks.get(k) || trunks.set(k, []).get(k)).push(t); }

  const cull=new T.PerspectiveCamera(100,1.6,.1,650),frustum=new T.Frustum(),pv=new T.Matrix4(),plantGate=makeM07PlantViewGate({tight:iphone});
  function updateVegetation(camera,dt,aspect,force=false){
    horizonTrees?.update(camera);
    if(!plantGate.shouldRefresh(camera,dt,aspect,force))return;
    const exact=iphone&&camera.isPerspectiveCamera&&!camera.isArrayCamera;
    const fov=exact?Math.min(camera.getEffectiveFOV()+8,165):100,ratio=aspect*(exact?1.10:1.25);
    if(cull.aspect!==ratio||cull.fov!==fov){cull.aspect=ratio;cull.fov=fov;cull.updateProjectionMatrix();}
    cull.position.copy(camera.position);cull.quaternion.copy(camera.quaternion);cull.updateMatrixWorld();
    pv.multiplyMatrices(cull.projectionMatrix,cull.matrixWorldInverse);frustum.setFromProjectionMatrix(pv);
    for(const k of kinds)k.update(camera,frustum,Q);
  }

  return {
    blenderReady:Promise.all([weeds.ready,oldMill.userData.blenderReady,centre.blenderReady,grotte.blenderReady,entry.ready,millLink.ready,aegisTruck.ready,barrelDepot.ready,millDrive.ready.then(()=>{grotte.stats.millDrive=millDrive.stats();}),fallenPylon.ready.then(()=>{grotte.stats.fallenPylon=fallenPylon.stats();}),firstWoodland.ready.then(()=>{grotte.stats.firstWoodland=firstWoodland.stats();}),...treeReady]),updateVegetation,aqueductFinish:oldMill.userData.aqueductFinish,
    setMillFlow:on=>{millOn=!!on;},millState,skyDome, horizon, horizonTrees, hemi, sun, terrain, river, fall, colliders,exitWoodland:{visual:living.filter(t=>t.tone),hidden:livingTrunks.length-living.length,ferns:shoreFerns.length,roots:roots?.geometry.attributes.position.count/3||0},disposeGeology:()=>geology.dispose(),disposeWaterfall:()=>fall.dispose(),disposeHFMaterials:()=>{terrain.userData.disposeTrail?.();millDrive.disposePhoto?.();}, centre, grotte, relics, drones, dust, world, kinds, trunks, Q, FOG,weeds,floor,
    // Per frame: water, waterfall, beacons, probes, dust, cave darkness, vegetation levels of detail.
    update({ time, dt, camera, player, aspect = 1.6, worldVisible = true }) {
      const target=millOn?.38:0,step=Math.max(0,Math.min(.1,dt))*.35;millSpeed+=Math.sign(target-millSpeed)*Math.min(Math.abs(target-millSpeed),step);oldMill.userData.wheelPivot.rotation.x=(oldMill.userData.wheelPivot.rotation.x+millSpeed*dt)%(Math.PI*2);
      const inCave=zoneAt(player.x,player.z)==='La grotte';
      // A blacked-out cave renders a separate empty scene. Keep the
      // physical mill and local service animation clocks, but skip GPU
      // buffer updates, vegetation packing, outdoor water and dust while
      // the actual world is not displayed at all.
      if(!worldVisible){grotte.service.update(time,player,inCave);return inCave;}
      river.fx.update(time, camera.position); skyDome.position.copy(camera.position);
      updateVegetation(camera,dt,aspect);weeds.update(time,camera);floor.update(camera);
      fall.update(time,camera.position);
      drones.update(time); dust.update(time, camera.position);
      let k=0;
      for(const l of relics.lights){l.visible=Math.sin(time*(2+k)+k)>-.2;k++;}
      for(const l of centre.lights){l.visible=Math.sin(time*(2+k)+k)>-.2;k++;}
      if(inCave)grotte.updateWater(time); grotte.service.update(time,player,inCave); scene.fog.density = inCave ? .06 : FOG; horizon.setOutside(!inCave); skyDome.visible=!inCave;beams.visible=!inCave;dust.visible=!inCave;
      scene.environmentIntensity=inCave?0:.4;scene.fog.color.copy(exteriorFog);if(inCave)scene.fog.color.setHex(0x000000);
      const indoors=serverRoomShade(camera.position.x,camera.position.z);
      hemi.intensity=inCave?0:lerp(1.62,.95,indoors);
      sun.intensity=inCave?0:lerp(2.60,.12,indoors);
      if (shadows) { sun.position.set(player.x + SUN_DIR.x * 120, SUN_DIR.y * 120, player.z + SUN_DIR.z * 120); sun.target.position.set(player.x, 0, player.z); }
      return inCave;
    }
  };
}

// ---------------------------------------------------------------- Boot -------------------------------------------
export async function boot({onProgress=()=>{}}={}) {
  onProgress(.08,"Préparation du moteur…");
  const quality = ['low', 'balanced', 'high'].includes(params.get('quality')) ? params.get('quality') : (matchMedia('(pointer:coarse)').matches ? 'low' : 'balanced');
  const profile = graphicsProfile({ userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints, platform: navigator.platform, gpu: !!navigator.gpu, rendererHint: params.get('renderer') }, quality);
  const { renderer, canvas } = await createCompatibleRenderer({ canvas: $('game'), WebGPU: T.WebGPURenderer, WebGL: WebGLRenderer, profile });
  const backend = rendererLabel(renderer);onProgress(.24,"Construction de la forêt…");
  renderer.setPixelRatio(renderPixelRatio(profile, devicePixelRatio, innerWidth, innerHeight)); renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const shadows = quality === 'high'; renderer.shadowMap.enabled = shadows&&shadowsEnabled(); renderer.shadowMap.type = T.PCFShadowMap;
  const FOG = quality === 'low' ? .016 : .012; const scene = new T.Scene(); scene.fog = new T.FogExp2(0x8caaa4, FOG);
  const camera = new T.PerspectiveCamera(70, innerWidth / innerHeight, .1, 900);
  const W = buildForestWorld(scene, { quality, webgpu: backend === 'WebGPU', shadows, fog: FOG, iphone:m07UseIPhoneHorizon(profile,navigator.userAgent) });
  await W.blenderReady;onProgress(.72,"Décor Blender prêt · équipements…");
  const { skyDome, horizon, hemi, sun, river, fall, colliders, centre, grotte, relics, drones, dust, world, kinds, trunks } = W;
  sun.shadow.intensity=.42;const unwatchShadows=watchShadowMode(()=>{
   const {intensity,radius}=shadowAppearance();
   sun.shadow.intensity=intensity;sun.shadow.radius=radius;
   sun.castShadow=renderer.shadowMap.enabled=shadows&&shadowsEnabled();
   if(sun.castShadow)renderer.shadowMap.needsUpdate=sun.shadow.needsUpdate=true;
  });
  window.addEventListener('pagehide',e=>{if(!e.persisted)unwatchShadows();});
  // Player.
  const planarVelocity={x:0,z:0},motion=createFPSMotion();let actualVelocity={x:0,z:0};
  const ctl = controls(canvas), player = { x: -84, z: 95, y: 0 }; ctl.look.yaw = 0;
   let terrainY=forestFordHeight(player.x,player.z),jumpOffset=0,jumpVelocity=0;
  const characterId = params.get('character') === 'lylu' ? 'lylu' : 'ghju', n08 = createN08(scene), story = createStory(characterId, grotte.relay, n08);
  // This chapter remains unarmed exploration. Its recovered schematic travels
  // with the same hero to the next combat chapter, where the workshop is available.
  const nanoEvents=[],nanoGame={characterId,mode:'campaign',missionLevel:7,time:0,state:'playing',player:{x:player.x,z:player.z,elevation:0,hp:100},ownedWeapons:new Set(),isWeaponAvailable:()=>false,event:(type,data)=>nanoEvents.push({type,...data})};
  configureNanoForge(nanoGame);nanoGame.nano.placed=true;
  const nanoPoint={x:grotte.relay.position.x+.8,y:CAVE_FLOOR,z:grotte.relay.position.z+1.3};
  if(!nanoGame.nano.profile.discovered.includes('spectral'))nanoGame.nano.plans.push({id:'spectral',name:'Filtre de récupération spectral',blueprints:['spectral'],...nanoPoint});
  // Recherche (research-finds.js) : les deux trouvailles du chapitre 7 sont posées dans la chambre du relais, à côté du plan spectral.
  if(nanoGame.nano.storage&&!nanoGame.nano.creator){
   const got=new Set(readResearch(nanoGame.nano.storage).found);
   findsForLevel(7).filter(f=>!got.has(f.id)).forEach((f,i)=>nanoGame.nano.plans.push({id:'research:'+f.id,research:f.id,kind:f.kind,blueprints:[],name:f.title,x:nanoPoint.x+(i?1.5:-1),y:nanoPoint.y,z:nanoPoint.z+(i?-.3:.35)}));
  }
  const nanoFx=createNanoForgeFX(T,{scene,camera,workshopAvailable:false});
  const nanoStyle=document.createElement('link');nanoStyle.rel='stylesheet';nanoStyle.href=new URL('./nano-forge.css',import.meta.url).href;document.head.append(nanoStyle);
  const gameplayHud=createM07Hud({characterId,onMove:(x,z)=>ctl.setVirtualMove(x,z),onRun:value=>ctl.setVirtualRun(value),onInteract:()=>{const button=$('prompt');if(button&&!button.hidden&&$('doc').hidden)button.click();}});
  let audio = null;
  const shadowCoverage=createSoftShadowCoverage(T,scene,{compact:quality==='low'}),shadowGame={
    time:0,player:{x:player.x,z:player.z,elevation:terrainY},surfaceHeight:groundHeight,
    obstacles:colliders.filter(b=>!b.passageDoor).map(b=>{const y=b.serverElevated?b.y:groundHeight(b.x,b.z);return {...b,y,height:Math.max(.35,(b.top??y+1.6)-y)};}),
  };
  window.addEventListener('pagehide',e=>{if(!e.persisted){shadowCoverage.dispose();audio?.river.dispose();}});
  function startAudio() {
    if (audio) return; try {
      if(JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound===false)return;
      const ctx = new (window.AudioContext || window.webkitAudioContext)(), buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
      const gain = ctx.createGain(); gain.gain.value = 0; src.connect(f).connect(gain).connect(ctx.destination);
      const leaves=ctx.createBiquadFilter(),leafGain=ctx.createGain();leaves.type='bandpass';leaves.frequency.value=2400;leaves.Q.value=.8;leafGain.gain.value=0;
      src.connect(leaves).connect(leafGain).connect(ctx.destination);src.start();void ctx.resume?.().catch(()=>{});audio={ctx,gain,f,leafGain,src,river:createM07RiverSound(ctx,riverInfo,waterY)};
    } catch {}
  }
  addEventListener('pointerdown', startAudio, { once: true }); addEventListener('keydown', startAudio, { once: true });

  // Bench: an automatic walk along the path, frame times recorded.
  const bench = params.get('bench') ? { t: 0, frames: [], done: false, duration: Number(params.get('bench')) > 1 ? Number(params.get('bench')) : 40 } : null;
  const route = new T.CatmullRomCurve3([...PATH, ...CAVE.slice(1), [CHAMBER.x, CHAMBER.z], ...CAVE.slice(1).reverse(), ...PATH_EAST].map(([x, z]) => new T.Vector3(x, 0, z)));

  let debugView = null;
  let last = performance.now(), forceVegetation = true, fpsAcc = 0, fpsN = 0, fps = 0, time = 0;
  const hud = $('hud'), zone = $('zone');
  const stats = () => ({ backend, quality, fps: Math.round(fps), calls: renderer.info.render.drawCalls ?? renderer.info.render.calls, triangles: renderer.info.render.triangles,
    fpsUpgrade:{inertia:true,water:river.fx.stats?.()??null,microSurfaces:true},instances: Object.fromEntries(kinds.map(k => [k.kind, k.visible])), total: Object.fromEntries(kinds.map(k => [k.kind, k.count])), zone: zoneAt(player.x, player.z), player: { ...player } });
  function frame(now) {
    const raw = now - last, dt = frameDelta(raw / 1000); last = now;
    if(gameplayHud.paused){ctl.resetLook();if(audio){audio.river.mute();audio.gain.gain.setTargetAtTime(0,audio.ctx.currentTime,.1);audio.leafGain.gain.setTargetAtTime(0,audio.ctx.currentTime,.1);}requestAnimationFrame(frame);return;}
    time += dt;
    if (bench && !bench.done) {
      bench.t += dt; const u = clamp(bench.t / bench.duration, 0, 1), p = route.getPointAt(u), q = route.getPointAt(Math.min(1, u + .01));
      player.x = p.x; player.z = p.z; ctl.look.yaw = Math.atan2(-(q.x - p.x), -(q.z - p.z)); ctl.look.pitch = -.05; if (bench.t > .5) bench.frames.push(raw);
      if (u >= 1) { bench.done = true; const f = [...bench.frames].sort((a, b) => a - b); bench.result = { frames: f.length, avgMs: f.reduce((a, b) => a + b, 0) / f.length, p95Ms: f[Math.floor(f.length * .95)], ...stats(), calls: bench.maxCalls, triangles: bench.maxTris, avgTriangles: Math.round(bench.sumTris / bench.n), updateMs: bench.cpuUpdate / bench.n, renderMs: bench.cpuRender / bench.n }; }
    } else {
      ctl.stepLook(dt);
      const inp = ctl.input(), sp = (inp.run ? PLAYER_SPEEDS.sprint : PLAYER_SPEEDS.walk) * (riverInfo(player.x, player.z).d < 4 && player.z > CLIFF_Z ? .55 : 1);
      const sideSpeed=inp.x*Math.min(sp*PLAYER_SPEEDS.side,PLAYER_SPEEDS.strafeMax),forwardSpeed=inp.z*sp*(inp.z>0?PLAYER_SPEEDS.back:1);
      const sin = Math.sin(ctl.look.yaw), cos = Math.cos(ctl.look.yaw),previous={x:player.x,z:player.z},travel=inertialMove(planarVelocity,(sideSpeed*cos+forwardSpeed*sin)*(inp.touchMoving?TOUCH_SPEED_MULTIPLIER:1),(-sideSpeed*sin+forwardSpeed*cos)*(inp.touchMoving?TOUCH_SPEED_MULTIPLIER:1),dt,{grounded:jumpOffset<=.015}),dx=travel.x,dz=travel.z;
      centre.clinicDoor.update(dt,player);
      const tryMove = (nx, nz) => {
        if (Math.abs(nx) > HALF - 1 || Math.abs(nz) > HALF - 1) return false;
        const inCave = nz < CLIFF_Z && caveDistance(nx, nz) < 2, gh = forestFordHeight(nx, nz);
        if (!inCave && gh - terrainY > 1.2 && terrainY > 0) return false;     // the cliff is not climbable
        if (nz < CLIFF_Z - 1 && !inCave && player.z >= CLIFF_Z - 1 && caveDistance(player.x, player.z) >= 2) return false;
        if (blockedBy(nx, nz, colliders, trunks)) return false; player.x = nx; player.z = nz; return true;
      };
      const moveSteps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15));
      for(let i=0;i<moveSteps;i++){
        if (!tryMove(player.x + dx/moveSteps, player.z + dz/moveSteps)) { tryMove(player.x + dx/moveSteps, player.z); tryMove(player.x, player.z + dz/moveSteps); }
      }
      actualVelocity={x:(player.x-previous.x)/Math.max(dt,.001),z:(player.z-previous.z)/Math.max(dt,.001)};
      if(Math.abs(player.x-previous.x)<Math.abs(dx)*.35)planarVelocity.x=0;if(Math.abs(player.z-previous.z)<Math.abs(dz)*.35)planarVelocity.z=0;
    }
    const gy = forestFordHeight(player.x, player.z), ri = riverInfo(player.x, player.z), wy = ri.d < 6 ? waterY(ri.z) - .45 : -1e9;
    terrainY=lerp(terrainY,Math.max(gy,wy),Math.min(1,dt*12));
    // Chapter 07 is an exploration map without weapons; keep the requested PC
    // jump physics while retaining its original terrain-following controller.
    if(ctl.consumeJump()&&jumpOffset<=.015)jumpVelocity=6.2;
    if(jumpOffset>0||jumpVelocity>0){
      jumpOffset+=jumpVelocity*dt;jumpVelocity-=17.5*dt;
      if(jumpOffset<=0){jumpOffset=0;jumpVelocity=0;}
    }
    player.y=terrainY+jumpOffset;
    Object.assign(nanoGame.player,{x:player.x,z:player.z,elevation:player.y});nanoGame.time=time;
    if(zoneAt(player.x,player.z)==='La grotte'&&Math.hypot(player.x-nanoPoint.x,player.z-nanoPoint.z)<1.8&&Math.abs(player.y-nanoPoint.y)<1.2&&discoverNanoBlueprint(nanoGame,'spectral'))nanoGame.nano.plans=nanoGame.nano.plans.filter(p=>p.research);
    for(const d of nanoGame.nano.plans.filter(p=>p.research))if(Math.hypot(player.x-d.x,player.z-d.z)<1.8&&Math.abs(player.y-d.y)<1.2&&collectResearchPlan(nanoGame,d))nanoGame.nano.plans.splice(nanoGame.nano.plans.indexOf(d),1);
    for(const event of nanoEvents.splice(0))nanoFx.handle(event);nanoFx.update(nanoGame,dt);
    camera.position.set(player.x, player.y + 1.65, player.z); camera.rotation.set(ctl.look.pitch, ctl.look.yaw, 0, 'YXZ');
    if(!bench){const pose=motion.update({time,dt,velocity:actualVelocity,yaw:ctl.look.yaw,pitch:ctl.look.pitch,grounded:jumpOffset<=.015,verticalSpeed:jumpVelocity});camera.position.y+=pose.cameraY;camera.rotation.z+=pose.cameraRoll;}
    if (debugView) { camera.position.set(debugView[0], debugView[1], debugView[2]); camera.lookAt(debugView[3], debugView[4], debugView[5]); }
    river.fx.update(time,camera.position);
    skyDome.position.copy(camera.position);
    camera.updateMatrixWorld();
    const t0 = performance.now(); W.updateVegetation(camera,dt,camera.aspect,forceVegetation);forceVegetation=false;const t1=performance.now();
    fall.update(time,camera.position);
    drones.update(time); dust.update(time, camera.position);
    for (const [k, l] of [...relics.lights, ...centre.lights].entries()) l.visible = Math.sin(time * (2 + k) + k) > -.2;
    n08.update(time, dt);
    story.update(player, dt);
    gameplayHud.update({zone:zoneAt(player.x,player.z),canInteract:!$('prompt').hidden&&!$('doc').hidden,finished:!$('fin').hidden});
    shadowGame.time=now*.001;Object.assign(shadowGame.player,{x:player.x,z:player.z,elevation:player.y});shadowCoverage.update(shadowGame);
    if (shadows) { sun.position.set(player.x + SUN_DIR.x * 120, SUN_DIR.y * 120, player.z + SUN_DIR.z * 120); sun.target.position.set(player.x, 0, player.z); }
    const inCave = zoneAt(player.x, player.z) === 'La grotte'; if(inCave)grotte.updateWater(time); grotte.service.update(time,player,inCave); scene.fog.density = debugView ? .0025 : inCave ? .06 : FOG; horizon.setOutside(!inCave || debugView);skyDome.visible=!inCave;dust.visible=!inCave;
    scene.environmentIntensity=inCave?0:.4;scene.fog.color.setHex(inCave?0:0x8caaa4);
    // Inside the cave the sky no longer lights the rock: only the relay does.
    const indoors=serverRoomShade(camera.position.x,camera.position.z);
    hemi.intensity=inCave?0:lerp(1.62,.95,indoors);
    sun.intensity=inCave?0:lerp(2.60,.12,indoors);
    if(audio){
      const waterfall=clamp(1-Math.hypot(player.x-fall.x,player.z-fall.z)/70,0,1),cave=zoneAt(player.x,player.z)==='La grotte',t=audio.ctx.currentTime;
      const enabled=!document.hidden;audio.river.update(dt,player,ctl.look.yaw,{active:enabled,sheltered:cave});audio.gain.gain.setTargetAtTime(enabled?(.035+.17*waterfall)*(cave?.52:1):0,t,.28);
      audio.f.frequency.setTargetAtTime(cave?350:650+waterfall*700,t,.35);
      audio.leafGain.gain.setTargetAtTime(enabled&&!cave?(.013+.009*Math.sin(time*.44))*(1-waterfall*.6):0,t,.4);
    }
    updateCampaignOptics(T,renderer,scene,camera,{enabled:!debugView&&$('doc').hidden&&$('fin').hidden&&!renderer.xr?.isPresenting,walls:shadowGame.obstacles,floor:player.y});renderer.render(scene, camera); const t2 = performance.now();
    if (bench && !bench.done) { bench.cpuUpdate = (bench.cpuUpdate || 0) + t1 - t0; bench.cpuRender = (bench.cpuRender || 0) + t2 - t1; const c = renderer.info.render.drawCalls ?? renderer.info.render.calls, t3 = renderer.info.render.triangles; bench.maxCalls = Math.max(bench.maxCalls || 0, c); bench.maxTris = Math.max(bench.maxTris || 0, t3); bench.sumTris = (bench.sumTris || 0) + t3; bench.n = (bench.n || 0) + 1; }
    fpsAcc += dt; fpsN++; if (fpsAcc > .5) { fps = fpsN / fpsAcc; fpsAcc = fpsN = 0; const s = stats(); hud.textContent = `${s.backend} · qualité ${quality} · ${s.fps} i/s · ${s.calls} appels · ${(s.triangles / 1000).toFixed(0)} k triangles · arbres ${s.instances['conifères'] + s.instances['feuillus']}/${world.trees.length}`; zone.textContent = s.zone; }
    requestAnimationFrame(frame);
  }
  addEventListener('resize', () => { renderer.setPixelRatio(renderPixelRatio(profile, devicePixelRatio, innerWidth, innerHeight)); renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); forceVegetation=true; });
  window.__FORET = { scene, stats, story, view(v) { debugView = v; }, nano:()=>nanoSnapshot(nanoGame), hud: gameplayHud, get bench() { return bench?.result || null; }, teleport(x, z, yaw = 0) { player.x = x; player.z = z; terrainY=groundHeight(x,z);player.y=terrainY;jumpOffset=0;jumpVelocity=0;ctl.look.yaw=yaw; forceVegetation=true; }, look(yaw, pitch = 0) { ctl.look.yaw = yaw; ctl.look.pitch = pitch; forceVegetation=true; } };
  onProgress(.88,"Premier rendu…");
  await new Promise((resolve,reject)=>requestAnimationFrame(now=>{try{frame(now);resolve();}catch(e){reject(e);}}));
  return window.__FORET;
}
