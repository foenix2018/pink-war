import {mountMapProbe,animateMapProbe} from './patrol-s19-visual.js';
import {prepareM08Architecture} from './m08-architecture.js?v=arch3';
import {prepareN08Residual} from './m08-residual-authored.js?v=view-v47';
import {attachN08UtilityEquipment} from './m08-utility-equipment.js?v=1';
import {prepareN08Static} from './m08-static-authored.js?v=view-v47';
import {attachN08OperatorEquipment} from './m08-operator-equipment.js?v=1';
import {createJanusHFPhotos} from './m08-hf-materials.js?v=1';
import {registerCampaignFixture} from './campaign-optics.js?v=1';
import {JANUS_BADGE_ACCESS,JANUS_BADGE_COVER} from './m08-badge-access.js?v=2';
import {attachJanusGuards,janusGuardPosts} from './m08-augmented-guards-nano.js?v=nano-v2-1';
import {janusGuardRoster} from './m08-ordre-reinforcements.js?v=1';
import {mountWatchConsoles} from './m08-watch-console.js?v=blender-1';
import {createWatchInteriorMaterials,paintWatchInterior} from './m08-watch-interior.js?v=1';
import {createWatchLadderMaterials,renderWatchStairs} from './m08-watch-stairs.js?v=acier-1';
import {renderRelayHD,RELAY_HD_LIGHTS} from './m08-relay-hd.js?v=1';
import {renderSupervisionHD,attachSupervisionMap,SUP_HD_TASK_LIGHTS} from './m08-supervision-hd.js?v=2';
import {renderSecurityHD,SECURITY_HD_LIGHTS} from './m08-security-hd.js?v=2';
import {attachWorkshopRollers,renderWorkshopHDBed,renderWorkshopHDTaskLights,WORKSHOP_TASKS} from './m08-workshop-hd.js?v=2';
import {renderCoreCables} from './m08-core-cabling.js?v=1';
import {renderCoreHallHD} from './m08-centre-hd.js?v=1';
import {renderEastHD} from './m08-east-hd.js?v=cassettes-1';
import {attachArchiveBeams,makeArchiveGrille,renderArchiveHD} from './m08-archive-hd.js?v=1';
import {makeJanusRainQuery,partitionJanusPieces,makeJanusLightRank,janusRackClusters,archiveRackVisible} from './m08-render-cost.js?v=4';
import {planJanusWeatherRoof,rainCabinCovers,renderJanusWeatherRoof,updateJanusRainStreaks} from './m08-weatherproof.js?v=2';
import {attachVesperLowMist,JANUS_CITY_FOG} from './m08-vesper-low-mist.js?v=2';
import {attachQuayMirror,createQuayRainNormal} from './m08-quay-mirror.js?v=4-quay-view';
import {attachJanusSpecular,createJanusWetTexture,renderJanusReferenceDetails} from './m08-reference-finish.js?v=quay-doors-1';
import {createJanusNight,attachJanusBanks,attachJanusContacts,renderJanusWallPractical} from './m08-night-lighting.js?v=architecture-1';
import {createArchitecturalGlazing} from './architectural-glazing.js?v=1';
import {renderJanusHallGlass,badgeBoothSide,renderJanusHelixWindows,buildJanusServiceLeaf} from './m08-local-glazing.js?v=1';
import {createVesperGlass} from './m08-vesper-glass.js?v=1';
import {VESPER_NIGHT as VN,VESPER_PBR as VP,VESPER_NIGHT_DISTRICT} from './m08-vesper-night.js?v=1';
import {isVesperEastTower,renderVesperEastSkyline} from './m08-vesper-east.js?v=5';
import {renderEastDropCeiling,renderEastHardstanding} from './m08-east-corridor.js?v=7';
import {EXFIL_LANE,EXFIL_PRACTICALS,exfilCoverAt,planExfilDeck,renderExfilApproach} from './m08-exfil-approach.js?v=2';
import {EXFIL_LANDING_LIGHTS,renderExfilLanding} from './m08-exfil-hd.js?v=1';
import {AEGIS_DISH_SIGN,createAegisDish} from './m08-aegis-dish.js?v=2';
import {RELAY_BASE_LIGHTS,planRelayDeck,renderRelayApproach} from './m08-relay-approach.js?v=3';
import {COMMAND_LIGHTS,renderCommandChamber,commandShelterAt} from './m08-command-chamber.js?v=1';
import {SUP_ROOM_LIGHTS,createSupervisionSideScreens,renderSupervisionAntechamber,supervisionRoomShelter} from './m08-supervision-room.js?v=1';
import {GALLERY_LANE,GALLERY_CUTS,cutGalleryFloor,planGalleryDeck,renderGalleryFitout,GALLERY_PRACTICALS} from './m08-gallery-pass.js?v=1';
import {GALLERY_LINK_ZONES,GALLERY_LINK_LIGHTS,cutGalleryLink,planGalleryLink,renderGalleryLinkHD} from './m08-gallery-link-hd.js?v=1';
import {renderHelixConduits,helixConduitLights} from './m08-helix-conduits.js?v=3';
import {HELIX_LANES,planHelixLane,janusHelixLights,renderJanusHelix} from './m08-helix-pass.js?v=2';
import {partitionJanusSecurityLane,createJanusSecurityFeeds,janusSecurityLights,renderJanusSecurity} from './m08-security-pass.js?v=1';
import {renderJanusCentrePassage,centrePassageLights} from './m08-centre-passage.js?v=2';
import {SAS_HD_LIGHTS,renderSasHD} from './m08-sas-hd.js?v=1';
import {JANUS_FLOOR_PALETTE,JANUS_FLOOR_SOURCE,janusFloorPractical} from './m08-floor-palette.js?v=1';
import {M08_LOGISTICS_IDS,planJanusLogistics,logisticsLights,renderJanusLogistics} from './m08-logistics-pass.js?v=quay-apron-1';
import {dockDoorLights,renderDockDoors} from './m08-dock-doors.js?v=1';
import {cutQuayChannels,QUAY_POOL_MARKS,poolTouchesChannel,renderQuayApron} from './m08-quay-apron.js?v=1';
import {quayWatchLights,quayWatchCabinLights,renderQuayEnclosure,QUAY_WATCH_ACCESS} from './m08-quay-enclosure.js?v=5';
import {attachQuayCameras} from './m08-quay-cameras.js?v=2';
import {createTechnicalFloorKit,isTechnicalRoom} from './campaign-technical-floor.js?v=1';
import {createJanusLabMetal,planJanusLabDeck,notchJanusPaving,renderJanusLabInlays,renderJanusLabJunctionPlates} from './m08-laboratory-floor.js?v=plaques-2';
import {partitionJanusDeck,cutJanusRect,renderJanusThresholds,renderJanusCanopies,JANUS_CANOPY} from './m08-junctions.js?v=3';
import {attachJanusWorkshop} from './m08-workshop-machines.js?v=2';
import {JANUS_SERVICE_LIGHTS,JANUS_WORK_LAMPS,janusServiceAim,planJanusCeilingLights,renderJanusZoneFinish,mountJanusFloor} from './m08-zone-finish.js?v=poste-securite-hd-1';
import {attachJanusInterconnectionCore} from './m08-core.js?v=decharges-2';
import {refreshDoto} from './doto-canvas.js';
import {midRailParts} from './mid-campaign-cover-shapes.js';
import * as CABLE_LAYOUT from './m08-layout.js?v=janus-guard-access-1';
import {attachServerCableLooms} from './server-cable-looms.js';
import {attachJanusRoomObjects} from './m08-room-objects.js?v=janus-antenne-1';
import {attachDockRunoff,QUAI_DRAINS} from './m08-dock-runoff.js?v=quay-apron-1';
import {attachM08CommandCrown} from './m08-janus-command-crown.js?v=2';
import {m08QuayFootingProfile,renderM08QuayFooting} from './m08-quay-footings.js';
import {renderM08InterconnectionCovers} from './m08-interconnection-covers.js';
import {renderM08ServiceRoofs} from './m08-workshop-archive-roofs.js';
import {renderM08HelixEnvelope} from './m08-helix-envelope.js';
import {createM08SupervisionDisplays,paintM08SupervisionAtlas} from './m08-supervision-display.js';
import {applyExteriorAtmosphere} from './campaign-exterior-profiles.js?v=1';
import {buildExfilShell} from './m08-exfil-shell.js';
import {installJanusSky,paintJanusDepth} from './m08-janus-depth.js?v=janus-viaduct-1';
import {JANUS_FLOORS,JANUS_FLOOR_REPORT,floorSeams,rainPoolOutline} from './m08-floor-finishes.js?v=janus-centre-2';
import {renderMidChapter} from './mid-chapter-spaces.js';
import {createObjectiveStation} from './physical-objectives.js';
import {installWallFinish} from './architecture-finish.js';
import {createFreightTruck} from './freight-truck-detail.js';
import {createCargoContainer} from './m03-industrial-models.js';
import { createChapterHorizon, extendPaving } from './chapter-horizon.js?v=janus-neon-1';
import {createWorldEffects} from './webgpu-world-fx.js?v=pw-water-2';
import {createPhotoResponse,createWorldRadiance} from './world-material-response.js';
import {createFPSChapter} from './fps-environments.js';
import {createElectricPortal,PORTAL_CLOSE_SECONDS} from './electric-portal.js';
import {createFloorRampHardware} from './stair-hardware.js';
import {createIndustrialDoor} from './industrial-door.js?v=sas-leaf-inset-1';
import {createModernSwitch} from './modern-switch.js';
import {createLevelNeons} from './level-neons.js?v=optique-1';
// CHAPITRE 08 dressing: the JANUS / HELIX industrial complex of Vesper at night, from the level design map. Wet
// asphalt and steel, magenta neon of JANUS, cyan of the HELIX servers, sodium lamps on the dock. The centrepieces are
// Blender models (tools/blender/m08_assets.py): the JANUS tower and its glowing core, the round supervision chamber,
// the AEGIS dish, the HELIX archive racks, the assembly arms, the JANUS semi-trailers, the roof coolers. Around them:
// the HELIX building with its lit floors, the lift shaft, catwalks, rain, a city skyline and searchlights.
import { AREAS, DOORS, INTERACTIONS, OBJECTIVE_STATIONS, FLOORS, HEIGHTS, TOWER, CHAMBER, HELIX_BUILDING, LIFT, midChapterSpaces, janusServiceDoors, JANUS_DOOR_TRAVEL } from './m08-layout.js?v=janus-guard-access-1';
import { createSignage } from './signage.js';
import {M08_ROUTE_PLATES,JANUS_FACADE_PLATE,M08_LIFT_WAYFINDING,m08ReaderArrow} from './m08-route-plates.js?v=janus-centre-2';
import {janusRoofBands,renderJanusOverhead,renderJanusWallLiners} from './m08-joint-roofs.js';
import { createFunctionalProp } from './functional-props.js';
import { softCube, splitPieces } from './soft-pieces.js';
import { loadBlenderModels } from './blender-models.js';

const TAU = Math.PI * 2;
const seeded = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
function canvasTexture(T, w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

export function createM08Art(T, scene, { quality = 'normal', webgpu=false, compactMirror=false, onPortalClose=()=>{}, accent = 0xff6fb4 } = {}) {
  const low = quality === 'low', rng = seeded(606);
  const rainWater=createWorldEffects(T,{webgpu,low});
  const root = new T.Group(); root.name = 'M08 / Les ordres de JANUS'; scene.add(root);
  let architecture=null;const architectureReady=prepareM08Architecture(T,scene,{low}).then(kit=>{architecture=kit;});
  let staticKit=null;const staticReady=prepareN08Static(T,scene,{low}).then(kit=>{staticKit=kit;});
  let residualKit=null;const residualReady=prepareN08Residual(T,scene,{low}).then(kit=>{residualKit=kit;});
  const dockRunoff=attachDockRunoff(T,root,{low});
  let fpsChapter=null;
  const animated = [], stats = { meshes: 0, instances: 0, lights: 0 };
  const add = (o, parent = root) => { parent.add(o); stats.meshes++; return o; };

  // ---------- Night over Vesper: wet haze lit from below by the city, magenta and cyan ----------
  scene.background = new T.Color(0x07060d);
  scene.fog = new T.FogExp2(0x1a1024, low ? .0105 : .0085);applyExteriorAtmosphere(T,scene,8);
  // Blue-grey storm bounce keeps the undersides of equipment readable without
  // changing the sky, the directional moon or the scene exposure.
  const sky = new T.HemisphereLight(0xa6b8cf, 0x47535e, 1.53);
  const ambient=new T.AmbientLight(0x8393a4,.51);scene.add(sky);scene.add(ambient);
  const sun = new T.DirectionalLight(0xc5d7fa, 1.8); sun.position.set(60, 90, -40); scene.add(sun);   // moonlight through the clouds
  const mood=createJanusNight(T,scene,AREAS,{sky,ambient,sun});
  let contactLighting,mist,cityMist,specular,quayMirror,wallPracticals=0;
  const eastTowers=[];
  stats.horizon=createChapterHorizon(T,scene,{chapter:8,low,webgpu,cityPalette:{...VESPER_NIGHT_DISTRICT,...JANUS_CITY_FOG,neonAccents:true},excludeCity:t=>{if(!isVesperEastTower(t))return false;eastTowers.push(t);return true;}}).stats();

  // ---------- Materials ----------
  const loader = new T.TextureLoader(),photo=createPhotoResponse(T,{low}),hfPhoto=createJanusHFPhotos(T,{loader,low});
  const janusDepth={photoSky:false,photoError:false};
  const skyReady=installJanusSky(T,scene,loader,janusDepth).then(()=>{if(janusDepth.photoSky)applyExteriorAtmosphere(T,scene,8,{photo:true,baseIntensity:scene.backgroundIntensity});});
  const tex = (url, srgb = true) => { const t = loader.load(url); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = low ? 2 : 6; return t; };
  const L9 = n => `./assets/ligne9/l9-${n}_diff_512.jpg`, CC = n => `./assets/cc0/${n}_diff_512.jpg`;
  const std = (color, roughness = .6, metalness = .2, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const tiled = (url, color, roughness, metalness, tile, extra = {}) => { const m = std(color, roughness, metalness, { map: tex(url), ...extra }); m.userData.tile = tile; return photo.bind(m,url); };
  const glow = color => new T.MeshBasicMaterial({ color, toneMapped: false });
  const additive = (color, opacity = .6) => new T.MeshBasicMaterial({ color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  const M = {
    brick: tiled(L9('concrete_wall_006'), 0x8a5a48, .92, .02, 2.5), concrete: tiled(L9('concrete_wall_006'), 0x7d7670, .9, .02, 3), slab: tiled(CC('concrete_floor'), 0x6e6862, .88, .05, 3),
    asphalt: tiled('./assets/cc0/asphalt_03_diff_'+(low?'512':'1k')+'.jpg',0x77777b,.65,.025,4), plate: tiled(L9('metal_plate'), 0x7a7470, .5, .65, 2), grid: tiled(L9('rusty_metal_grid'), 0x8c7a6a, .55, .55, 1.5),
    shutter: tiled(L9('rusted_shutter'), 0x9a8270, .6, .4, 3), antiSkid: tiled(L9('anti_skid_tiles'), 0x6a6460, .75, .2, 2), corrugated: tiled(CC('corrugated_iron'), 0x7a6a5a, .5, .55, 2),
    steel: tiled(L9('metal_plate'),0x9ba5ab,.49,.72,2),
    soot: std(0x1c1816, .85, .3), yellow: std(0xd9a21e, .55, .2), dark: std(0x181614, .55, .6), black: std(0x0b0a09, .6, .3), white: std(0xbdb6ac, .5, .2), rust: tiled(L9('green_metal_rust'),0x8a6e59,.86,.35,1.8),
    graphite: tiled(CC('rusty_painted_metal'),0x51545b,.78,.32,1.6), aegis: tiled(CC('rusty_painted_metal'),0x82919a,.76,.32,1.6),
    molten: glow(0xff8a2a), moltenHot: glow(0xffd27a), ledRed: glow(0xff3328), ledYellow: glow(0xffc23a), ledWhite: glow(0xfff0d8), ledBlue: glow(0x4aa8ff), ledMagenta: glow(0xff3fb4), screen: glow(0xc04a2a)
  };

  // The missing midground uses an explicitly graded silhouette palette rather
  // than the denser gameplay fog, which would erase it against the flat horizon.
  M.districtShed=new T.MeshBasicMaterial({color:0x414253,fog:false,toneMapped:false});
  M.districtRoof=new T.MeshBasicMaterial({color:0x55516a,fog:false,toneMapped:false});
  M.districtTrim=new T.MeshBasicMaterial({color:0x353242,fog:false,toneMapped:false});
  M.janusUtility=new T.MeshBasicMaterial({color:0x9ab5bd,toneMapped:false});
  const neons=createLevelNeons(T,root,{low,floorHeights:[0,...FLOORS.map(f=>f.height).filter(Number.isFinite)],metal:M.steel,back:M.dark,materials:Object.entries(M).filter(([name])=>name.startsWith('led')).map(([,m])=>m)});

  // ---------- Merged geometry with world UVs ----------
  const geos = new Map();
  const bucket = m => { if (!geos.has(m)) geos.set(m, { p: [], n: [], u: [], i: [] }); return geos.get(m); };
  function quad(m, o, U, V, triangle=false) {
    const g = bucket(m), tile = m.userData.tile || 2, lu = Math.hypot(...U), lv = Math.hypot(...V); if (lu < 1e-4 || lv < 1e-4) return;
    const uh = U.map(c => c / lu), vh = V.map(c => c / lv), n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], ln = Math.hypot(...n), base = g.p.length / 3;
    for (const [a, b] of (triangle?[[0,0],[1,0],[0,1]]:[[0, 0], [1, 0], [1, 1], [0, 1]])) { const p = [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b]; g.p.push(...p); g.n.push(n[0] / ln, n[1] / ln, n[2] / ln); g.u.push((p[0] * uh[0] + p[1] * uh[1] + p[2] * uh[2]) / tile, (p[0] * vh[0] + p[1] * vh[1] + p[2] * vh[2]) / tile); }
    g.i.push(base,base+1,base+2); if(!triangle)g.i.push(base,base+2,base+3);
  }
  function box(m, x1, x2, y1, y2, z1, z2, { skip = ['bottom'], top = m } = {}) {
    const a = x2 - x1, b = y2 - y1, c = z2 - z1, s = new Set(skip);
    if(top===m&&neons.box(m,[a,b,c],[(x1+x2)/2,(y1+y2)/2,(z1+z2)/2]))return;
    if (!s.has('+x')) quad(m, [x2, y1, z2], [0, 0, -c], [0, b, 0]); if (!s.has('-x')) quad(m, [x1, y1, z1], [0, 0, c], [0, b, 0]);
    if (!s.has('+z')) quad(m, [x1, y1, z2], [a, 0, 0], [0, b, 0]); if (!s.has('-z')) quad(m, [x2, y1, z1], [-a, 0, 0], [0, b, 0]);
    if (!s.has('top')) quad(top, [x1, y2, z2], [a, 0, 0], [0, 0, -c]); if (!s.has('bottom')) quad(m, [x1, y1, z1], [a, 0, 0], [0, 0, c]);
  }
  const floorRect = (m, x1, x2, z1, z2, y) => quad(m, [x1, y, z2], [x2 - x1, 0, 0], [0, 0, -(z2 - z1)]);
  const ceilRect = (m, x1, x2, z1, z2, y) => quad(m, [x1, y, z1], [x2 - x1, 0, 0], [0, 0, z2 - z1]);
  function flushGeometry() {
    for (const [m, g] of geos) { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(g.u, 2));
      geo.setIndex(g.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(g.i, 1) : new T.Uint16BufferAttribute(g.i, 1)); geo.computeBoundingSphere(); const mesh = new T.Mesh(geo, m); mesh.receiveShadow = true; add(mesh); }
    geos.clear();
  }
  const cube = new T.BoxGeometry(1, 1, 1), pieces = new Map();
  const piece = (m, x, y, z, sx, sy, sz, ry = 0) => { if(neons.box(m,[sx,sy,sz],[x,y+sy/2,z],[0,ry,0]))return; if (!pieces.has(m)) pieces.set(m, []); pieces.get(m).push([x, y, z, sx, sy, sz, ry]); };
  // Thick pieces get rounded edges (soft-pieces.js); thin strips, rails and LEDs stay plain.
  const softSplit = all => { const { soft, plain } = splitPieces(all); return [[softCube(T), soft], [cube, plain]].filter(([, l]) => l.length); };
  const staticVisibility={batches:0,originalBatches:0};
  function flushPieces() {
    const mat = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
    for(const [m,all] of pieces)for(const [geo,list] of softSplit(all)){
      const division=partitionJanusPieces(list,geo.index.count/3,{low,transparent:m.transparent});
      staticVisibility.originalBatches++;
      for(const rows of division){
        const mesh=new T.InstancedMesh(geo,m,rows.length);
        rows.forEach(([x,y,z,sx,sy,sz,ry],i)=>mesh.setMatrixAt(i,mat.compose(p.set(x,y+sy/2,z),q.setFromEuler(e.set(0,ry,0)),s.set(sx,sy,sz))));
        mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.userData.campaignStaticView=true;add(mesh);
        stats.instances+=rows.length;staticVisibility.batches++;
      }
    }
    pieces.clear();
  }
  const cylinder = (m, x, y, z, r, h, { segments = 20, r2 = r, axis = 'y' } = {}) => { const c = new T.Mesh(new T.CylinderGeometry(r2, r, h, segments), m); c.position.set(x, y, z); if (axis === 'x') c.rotation.z = Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2; return add(c); };

  // One luminance texture per material family; keep the original metric UVs and scan relief.
  const neutralMaps=new Map();
  function neutralGround(name){
    const [color,family,rough,metal,tile]=JANUS_FLOOR_PALETTE[name];
    const map=neutralMaps.get(family)??neutralMaps.set(family,tex('./assets/m08/sols/'+family+'-neutre.webp')).get(family);
    const m=std(color,rough,metal,{map});m.userData.tile=tile;
    return photo.bind(m,JANUS_FLOOR_SOURCE[family]);
  }
  // ---------- Night materials ----------
  M.wet=neutralGround('wet');
  M.concreteDark = tiled(L9('concrete_wall_006'), 0x7a7482, .88, .05, 3);
  M.panel = tiled(L9('metal_plate'), 0x8a8494, .45, .6, 2.5);
  M.screen = glow(0x3aa0ff); M.ledPink = M.ledMagenta; M.paintGrey = M.aegis; M.rubber = M.black; M.concrete = M.concreteDark;

  // ---------- Grounds, roofs ----------
  M.courtAsphalt=neutralGround('courtAsphalt');
  M.quayConcrete=neutralGround('quayConcrete');
  M.walkConcrete=neutralGround('walkConcrete');
  M.resin=neutralGround('resin');
  M.agedSteel=tiled(L9('metal_plate'),0x6c808b,.56,.47,4.6);
  const labAlloy=createJanusLabMetal(T,{low});
  M.coreDeck=labAlloy.metal;
  M.routeGray=std(0x9ba6a8,.79,.09);
  M.routeCool=std(0x62909e,.77,.13);
  M.routeAmber=std(0x9a8358,.82,.04);
  M.wallJanus=tiled(L9('concrete_wall_006'),0x7d8b91,.86,.04,5.3);
  M.archiveDeck=neutralGround('archiveDeck');
  M.controlTile=neutralGround('controlTile');
  M.roofMembrane=neutralGround('roofMembrane');
  M.grout=std(0x50565c,.91,0);
  M.deckJoint=std(0x4c5560,.86,.20);
  M.joinStone=neutralGround('joinStone');
  M.joinSteel=std(0x57646d,.61,.58);
  M.joinSeal=std(0x353d43,.88,.13);
  const technical=createTechnicalFloorKit(T,root,{low});
  const finishedFloors=[];
  M.entryBase=M.courtAsphalt;
  M.deckGrid=neutralGround('deckGrid');
  M.runwayPatch=neutralGround('runwayPatch');
  M.entryConcrete=neutralGround('entryConcrete');
  M.quayConcretePass=neutralGround('quayConcretePass');
  M.loadingConcrete=neutralGround('loadingConcrete');
  M.shopConcrete=neutralGround('shopConcrete');
  M.machineBed=neutralGround('machineBed');
  M.armSteel=neutralGround('armSteel');
  M.serviceDeck=neutralGround('serviceDeck');
  const dockRadiance=createWorldRadiance(T,{low,cool:0xa8bdd8,warm:0xd9e5ee,width:64,height:32});
  for(const m of [M.armSteel,M.serviceDeck]){m.envMap=dockRadiance;m.envMapIntensity=.72;}
  M.bayBacking=std(0x515e65,.72,.37);
  const sharedCorrugated=(color,roughness,metalness,tile,extra={})=>{const m=std(color,roughness,metalness,{map:M.corrugated.map,...extra});m.userData.tile=tile;return photo.bind(m,CC('corrugated_iron'));};
  M.bayLiner=sharedCorrugated(0x8c999d,.72,.40,3.15);
  M.bayLinerAlt=sharedCorrugated(0x7d8b90,.74,.39,3.69);
  M.warmOpal=std(0xe4e9ec,.68,0,{emissive:0xe0e7eb,emissiveIntensity:1.28});
  M.coolOpal=std(0xdce9ee,.68,0,{emissive:0xd9ecff,emissiveIntensity:1.38});
  M.helixSteel=tiled(L9('metal_plate'),0xb1bdc6,.35,.77,2.4);
  M.helixSteel.envMap=dockRadiance;M.helixSteel.envMapIntensity=.83;
  M.helixCableArmored=std(0x606e79,.36,.78,{envMap:dockRadiance,envMapIntensity:.91});
  M.helixCableRubber=std(0x333b43,.36,.12,{envMap:dockRadiance,envMapIntensity:.68});
  M.helixSatin=std(0x939fa9,.43,.70,{map:tex('./assets/m08/sols/acier-helix-satine.webp?v=2'),envMap:dockRadiance,envMapIntensity:.83});
  M.helixSatin.userData.tile=2.85;
  M.supCeiling=tiled(L9('metal_plate'),0x8c9ca8,.49,.68,4.35);
  M.supAnodized=tiled(CC('rusty_painted_metal'),0x7d8c98,.54,.48,4.9);
  for(const m of [M.supCeiling,M.supAnodized]){m.envMap=dockRadiance;m.envMapIntensity=.71;}
  // The reference finish keeps the texture's joint geometry and adds material response.
  const wetMicro=createJanusWetTexture(T,'surface');
  const wetFinish=(m,hex,roughness,metalness,reflection)=>{
   m.color.setHex(hex);m.roughness=roughness;m.metalness=metalness;m.envMap=dockRadiance;
   m.envMapIntensity=reflection;m.roughnessMap=wetMicro;m.needsUpdate=true;
  };
  wetFinish(M.quayConcretePass,0x414e5c,.43,.15,.46);
  wetFinish(M.quayConcrete,0x424e5b,.44,.17,.45);
  wetFinish(M.loadingConcrete,0x3e4b54,.48,.14,.41);
  wetFinish(M.runwayPatch,0x475664,.44,.12,.65);
  wetFinish(M.coreDeck,0x34434f,.36,.33,.41);
  wetFinish(M.archiveDeck,0x657481,.40,.48,.74);
  const archiveGrille=makeArchiveGrille(T);
  M.archiveGrille=std(0xa6b8c5,.43,.51,{map:archiveGrille,envMap:dockRadiance,envMapIntensity:.91});
  M.archiveGirder=std(0x2b3741,.44,.69,{envMap:dockRadiance,envMapIntensity:.74});
  M.archiveRail=std(0x53626c,.33,.79,{envMap:dockRadiance,envMapIntensity:.89});
  M.archiveSignal=std(0xa01155,.42,.18,{emissive:0xff278d,emissiveIntensity:2.35});
  const archiveSoffit=M.corrugated.clone();archiveSoffit.color.setHex(0x424e59);
  archiveSoffit.roughness=.54;archiveSoffit.metalness=.54;archiveSoffit.envMap=dockRadiance;archiveSoffit.envMapIntensity=.38;
  const polishedLane=M.helixSatin.clone();polishedLane.name='JANUS / acier humide du couloir est';
  wetFinish(polishedLane,0x394751,.34,.33,.55);
  wetFinish(M.helixSatin,0x596875,.41,.38,.50);
  const wetMetalNormal=createQuayRainNormal(T);
  // Fine moisture tracked in from the open edge, not standing water.
  polishedLane.normalMap=wetMetalNormal;polishedLane.normalScale.set(.19,.28);
  M.eastHDDeckEdge=polishedLane.clone();M.eastHDDeckEdge.name='JANUS / rive du plancher est';
  M.eastHDDeckEdge.color.setHex(0x384753);M.eastHDDeckEdge.roughness=.53;
  M.eastHDDeckEdge.envMapIntensity=.46;
  M.eastHDCeiling=std(0x3e4d59,.41,.69,{envMap:dockRadiance,envMapIntensity:.94});
  M.eastHDRim=std(0x758594,.34,.78,{envMap:dockRadiance,envMapIntensity:1.18});
  M.eastHDRim.emissive.setHex(0x627787);M.eastHDRim.emissiveIntensity=.032;
  M.eastHDCeilingAlt=std(0x2a3945,.49,.63,{envMap:dockRadiance,envMapIntensity:.72});
  M.eastHDPipe=std(0x637682,.31,.83,{envMap:dockRadiance,envMapIntensity:1.04});
  M.eastHDCollar=std(0x7b8b94,.35,.76,{envMap:dockRadiance,envMapIntensity:.89});
  M.coreHDRadiance=dockRadiance;
  M.coreHDWall=sharedCorrugated(0x515e6b,.51,.61,2.28,{envMap:dockRadiance,envMapIntensity:.71});
  M.coreHDRoof=std(0x374652,.42,.71,{envMap:dockRadiance,envMapIntensity:.73});
  M.coreHDMatte=std(0x2d3945,.53,.58,{envMap:dockRadiance,envMapIntensity:.52});
  M.coreHDTrim=std(0x8596a4,.31,.80,{envMap:dockRadiance,envMapIntensity:1.04});
  M.coreHDWarm=std(0xdcd2ba,.61,.07,{emissive:0xffcb98,emissiveIntensity:1.98});
  M.shopHDSheet=tiled(L9('metal_plate'),0x687b89,.53,.62,1.69,{envMap:dockRadiance,envMapIntensity:.97});
  M.shopHDFrame=std(0x2d3942,.48,.58,{envMap:dockRadiance,envMapIntensity:.74});
  M.shopHDInset=std(0x1b262f,.69,.32,{envMap:dockRadiance,envMapIntensity:.71});
  M.shopHDTrim=std(0x8396a3,.36,.78,{envMap:dockRadiance,envMapIntensity:1.04});
  M.shopHDRoller=std(0x687887,.35,.82,{envMap:dockRadiance,envMapIntensity:1.04});
  M.shopHDSignal=std(0xd7952a,.45,.10,{emissive:0xffad39,emissiveIntensity:1.72});
  M.securityHDFrame=std(0x303d48,.52,.57,{envMap:dockRadiance,envMapIntensity:.72});
  M.securityHDSkin=tiled(L9('metal_plate'),0x576a78,.45,.65,2.16,{envMap:dockRadiance,envMapIntensity:.89});
  M.securityHDInset=std(0x1b2832,.77,.24,{envMap:dockRadiance,envMapIntensity:.57});
  M.securityHDTrim=std(0x778b9a,.33,.79,{envMap:dockRadiance,envMapIntensity:1.05});
  M.supHDShell=tiled(L9('metal_plate'),0x536d7c,.47,.66,1.83,{envMap:dockRadiance,envMapIntensity:.91});
  M.supHDGraphite=std(0x293a47,.51,.58,{envMap:dockRadiance,envMapIntensity:.79});
  M.supHDFrame=std(0x7b929c,.33,.78,{envMap:dockRadiance,envMapIntensity:1.02});
  M.supHDInset=std(0x192730,.68,.39,{envMap:dockRadiance,envMapIntensity:.64});
  M.supHDSignal=std(0x438493,.44,.28,{emissive:0x50c5d9,emissiveIntensity:1.49});
  M.coreCableBraid=std(0xa46e4f,.42,.76,{envMap:dockRadiance,envMapIntensity:.91});
  M.coreCableFlex=std(0x46525e,.46,.24,{envMap:dockRadiance,envMapIntensity:.82});
  M.refTruckSkin=new T.MeshPhysicalMaterial({color:0x8795a1,map:M.corrugated.map,normalMap:wetMetalNormal,normalScale:new T.Vector2(.80,.51),
   roughness:.38,metalness:.78,roughnessMap:wetMicro,clearcoat:.80,clearcoatRoughness:.20,envMap:dockRadiance,envMapIntensity:1.07});
  M.refTruckCab=new T.MeshPhysicalMaterial({color:0x323d49,roughness:.32,metalness:.64,roughnessMap:wetMicro,normalMap:wetMetalNormal,
   normalScale:new T.Vector2(.38,.29),clearcoat:.84,clearcoatRoughness:.16,envMap:dockRadiance,envMapIntensity:1.11});
  M.refTruckTrim=std(0x55646e,.31,.73,{envMap:dockRadiance,envMapIntensity:1.07});
  M.refTruckSeam=std(0x242e37,.43,.48);
  M.refCeilingMetal=std(0x323d49,.38,.59,{envMap:dockRadiance,envMapIntensity:.92});
  M.viaductConcrete=std(0x41515e,.88,0,{envMap:dockRadiance,envMapIntensity:.30});
  M.viaductSteel=std(0x465964,.48,.68,{envMap:dockRadiance,envMapIntensity:.67});
  M.viaductJoint=std(0x273440,.67,.40);
  M.viaductNeon=std(0x823658,.47,.23,{emissive:0xf53199,emissiveIntensity:1.26});
  M.watchLadder=createWatchLadderMaterials(T,dockRadiance);
  M.watchInterior=createWatchInteriorMaterials(T,dockRadiance);
  M.dockRail=std(0x46525b,.49,.69,{envMap:dockRadiance,envMapIntensity:.91});
  M.dockSeal=std(0x222a31,.86,.27);
  M.dockSlat=tiled(L9('metal_plate'),0x576473,.44,.62,2.77,{envMap:dockRadiance,envMapIntensity:.88});
  M.dockSlatAlt=std(0x60717e,.49,.67,{envMap:dockRadiance,envMapIntensity:.94});
  M.dockStatus=std(0x7d532e,.48,.26,{emissive:0xf29339,emissiveIntensity:.75});
  M.quayDrainBed=std(0x171f24,.94,.04);
  M.quayDrainCollar=tiled(CC('concrete_floor'),0x575e65,.79,.07,2.77);
  M.quayDrainSlat=std(0x424e56,.61,.61,{envMap:dockRadiance,envMapIntensity:.43});
  M.quayDrainFrame=std(0x526268,.64,.58,{envMap:dockRadiance,envMapIntensity:.49});
  M.quayWallConcrete=tiled(L9('concrete_wall_006'),0x5d6973,.86,.06,3.87,{envMap:dockRadiance,envMapIntensity:.32,emissive:0x34414b,emissiveIntensity:.31});
  M.quayWallAlt=std(0x59646c,.84,.09,{envMap:dockRadiance,envMapIntensity:.31,emissive:0x394550,emissiveIntensity:.27});
  M.quayWallSeam=std(0x303a44,.89,.06);
  M.cameraLens=std(0x274458,.19,.56,{envMap:dockRadiance,envMapIntensity:1.04});
  M.cameraStatus=std(0x243b27,.43,.13,{emissive:0x9ceb65,emissiveIntensity:.93});
  const refNewMats=[M.supHDShell,M.supHDGraphite,M.supHDFrame,M.supHDInset,M.supHDSignal,M.securityHDFrame,M.securityHDSkin,M.securityHDInset,M.securityHDTrim,M.shopHDSheet,M.shopHDFrame,M.shopHDInset,M.shopHDTrim,M.shopHDRoller,M.shopHDSignal,M.coreCableBraid,M.coreCableFlex,M.coreHDWarm,M.coreHDWall,M.coreHDRoof,M.coreHDMatte,M.coreHDTrim,M.eastHDRim,M.eastHDDeckEdge,M.eastHDCeiling,M.eastHDCeilingAlt,M.eastHDPipe,M.eastHDCollar,M.archiveGrille,archiveSoffit,M.archiveGirder,M.archiveRail,M.archiveSignal,polishedLane,M.refTruckSkin,M.refTruckCab,M.refTruckTrim,M.refTruckSeam,M.refCeilingMetal,M.viaductConcrete,M.viaductSteel,M.viaductJoint,M.viaductNeon,M.dockRail,M.dockSeal,M.dockSlat,M.dockSlatAlt,M.dockStatus,M.quayDrainBed,M.quayDrainCollar,M.quayDrainSlat,M.quayDrainFrame,M.quayWallConcrete,M.quayWallAlt,M.quayWallSeam,M.cameraLens,M.cameraStatus];
  M.commandSteel=M.helixSatin.clone();M.commandSteel.color.setHex(0x899aa7);M.commandSteel.roughness=.43;
  M.commandDark=M.commandSteel.clone();M.commandDark.color.setHex(0x5c6e7c);M.commandDark.roughness=.51;
  M.relaySatin=M.helixSatin.clone();M.relaySatin.color.setHex(0x72828c);M.relaySatin.roughness=.39;
  M.relaySatin.roughnessMap=wetMicro;M.relaySatin.envMapIntensity=.64;
  M.relaySatin.normalMap=wetMetalNormal;M.relaySatin.normalScale.set(.21,.32);
  M.relayHDHousing=std(0x4b606c,.50,.61,{envMap:dockRadiance,envMapIntensity:.91});
  M.relayHDAlloy=std(0x879ba6,.35,.77,{envMap:dockRadiance,envMapIntensity:1.04});
  M.relayHDSeal=std(0x293d4d,.55,.24,{envMap:dockRadiance,envMapIntensity:.68});
  M.relayHDWarm=std(0xdfc3a0,.52,.06,{emissive:0xffce9d,emissiveIntensity:2.0});
  M.relayHDCool=std(0xa6cde0,.49,.06,{emissive:0x82e0ff,emissiveIntensity:1.81});
  refNewMats.push(M.relayHDHousing,M.relayHDAlloy,M.relayHDSeal,M.relayHDWarm,M.relayHDCool);
  M.aegisBase=std(0x36434c,.63,.40);
  M.aegisGunmetal=std(0x576a78,.48,.66);
  M.aegisSteel=std(0x9caeb7,.33,.79);
  M.aegisFace=std(0x9caab1,.45,.59);
  M.aegisFacet=std(0x909fa7,.47,.59);
  for(const m of [M.aegisGunmetal,M.aegisSteel,M.aegisFace,M.aegisFacet]){m.envMap=dockRadiance;m.envMapIntensity=.74;}
  M.aegisSeal=std(0x181f24,.68,.10);
  M.aegisCyan=std(0x8cdaed,.47,.19,{emissive:0x42c5ed,emissiveIntensity:1.04});
  let aegisDish=null;
  M.eastDepot=std(VN.depot,.84,.09);
  M.eastOffice=std(VN.office,.83,.09);
  M.eastSkirt=std(VN.base,.89,.06);
  M.eastEdge=std(VN.edging,.70,.34);
  M.eastRoof=std(VN.roof,.77,.32);
  M.eastShutter=std(VN.shutter,.61,.52);
  const glazing=(color,emissive,emissiveIntensity)=>std(color,VP.glass.roughness,VP.glass.metalness,{envMap:dockRadiance,envMapIntensity:VP.glass.reflection,emissive,emissiveIntensity});
  M.eastGlassDark=glazing(VN.darkPane,0x0d1b20,.10);
  M.eastGlassBlue=glazing(VN.petrolPane,0x1e3940,.15);
  M.eastGlassWarm=glazing(VN.amberPane,0x915623,.19);
  const panorama=(color)=>new T.MeshBasicMaterial({color,toneMapped:false});
  M.eastYard=panorama(VN.yard);
  const weather=(color,key,tile)=>{
    const m=std(color,VP.road.roughness,VP.road.metalness,{map:tex('./assets/m08/sols/'+key+'-neutre.webp')});
    m.userData.tile=tile;return m;
  };
  M.eastRoad=weather(0x505456,'bitume',9.4);
  M.eastWalk=weather(0x626c70,'beton',6.73);
  M.eastLine=panorama(VN.paint);
  M.vesperConcrete=weather(VN.charcoal,'beton',4.70);
  M.vesperConcrete.roughness=VP.charcoal.roughness;M.vesperConcrete.metalness=VP.charcoal.metalness;
  M.vesperMetal=std(VN.zinc,VP.zinc.roughness,VP.zinc.metalness,{envMap:dockRadiance,envMapIntensity:.35});
  M.vesperDark=std(VN.deep,.79,.25);
  M.vesperTower=std(VN.tower,.80,.14,{fog:false});
  M.vesperFarConcrete=std(VN.towerConcrete,.89,.04,{fog:false});
  M.vesperFarMetal=std(VN.towerMetal,.59,.56,{fog:false});
  M.vesperFarDark=std(VN.towerBase,.83,.15,{fog:false});
  const serviceGlass=createVesperGlass(T,dockRadiance);
  const localGlass=createArchitecturalGlazing(T,dockRadiance);
  M.glass=localGlass.panels.clear;M.glassSmoked=localGlass.panels.smoked;
  M.skyGlass=M.glass.clone();M.skyGlass.name='JANUS / vitrages étanches de toiture';M.skyGlass.side=T.DoubleSide;
  refNewMats.push(M.skyGlass);
  stats.localGlazing={reflection:'reflet de secours',hall:0,boothSides:0,helix:0,serviceLeaves:0,blender:0};
  const glazingReady=skyReady.then(()=>{
    if(!janusDepth.photoSky)return;
    serviceGlass.bindSky(scene.background);localGlass.bindEnvironment(scene.background);
    if(scene.background?.isTexture){M.skyGlass.envMap=scene.background;M.skyGlass.needsUpdate=true;}
    stats.localGlazing.reflection='ciel de JANUS';
  });
  M.vesperUseGlass=true;M.localDepotGlazing=true;
  M.vesperClear=serviceGlass.panels.clear;M.vesperPetrol=serviceGlass.panels.petrol;
  M.vesperInner=std(0x596062,.83,.03);
  M.vesperRoomLight=std(0xe3b486,.72,.03,{emissive:0xbe8048,emissiveIntensity:1.04});
  const farGlass=color=>new T.MeshBasicMaterial({color,toneMapped:false,fog:false});
  const cityM={...M,vesperMetal:M.vesperFarMetal,vesperConcrete:M.vesperFarConcrete,vesperDark:M.vesperFarDark,
    eastGlassDark:farGlass(VN.farDark),eastGlassBlue:farGlass(VN.farPetrol),eastGlassWarm:farGlass(VN.farAmber),vesperAccent:farGlass(0xa93677)};
  refNewMats.push(cityM.vesperAccent);
  const supervisionSide=createSupervisionSideScreens(T);
  const floorsToSync=[],securityFeeds=createJanusSecurityFeeds(T);
  const labRooms=new Set(M08_LOGISTICS_IDS);
  const fixedLogistics={panels:0,batches:0};
  const weatherRoof=planJanusWeatherRoof(AREAS,LIFT);
  let rainRoofQuery;
  function buildGrounds(obstacles) {
    const lab=AREAS.find(a=>a.id==='centre');
    const paving=extendPaving(T,M.wet,{radius:340,tile:M.wet.userData.tile,low,y:-.01,drop:.48});
    add(notchJanusPaving(T,paving,lab));
    const deck=partitionJanusDeck(AREAS,DOORS),labDeck=planJanusLabDeck(lab,deck.spine);
    finishedFloors.push(mountJanusFloor(T,root,lab,labAlloy.vent,low,labDeck.bed,{height:-.012}));
    const lane=partitionJanusSecurityLane(labDeck.outside), corridor=AREAS.find(a=>a.id==='couloir');
    const helix=planHelixLane(lane.out),archives=AREAS.find(a=>a.id==='archives');
    const helixDeck=mountJanusFloor(T,root,archives,M.helixSatin,low,helix.panels,{height:.007});
    floorsToSync.push(helixDeck);
    finishedFloors.push(helixDeck,mountJanusFloor(T,root,archives,M.grout,low,helix.bed,{height:.001}));
    stats.helixDeck={panels:helix.panels.length};
    const gallery=AREAS.find(a=>a.id==='galerie'),galleryPlan=planGalleryDeck(helix.spine);
    const galleryDeck=mountJanusFloor(T,root,gallery,M.helixSatin,low,galleryPlan.panels,{height:.007});
    floorsToSync.push(galleryDeck);
    finishedFloors.push(galleryDeck,mountJanusFloor(T,root,gallery,M.grout,low,[GALLERY_LANE],{height:.001}));
    stats.galleryDeck={panels:galleryPlan.panels.length};
    const linkDeck=mountJanusFloor(T,root,gallery,M.helixSatin,low,planGalleryLink(),{height:.007});
    floorsToSync.push(linkDeck);
    finishedFloors.push(linkDeck,mountJanusFloor(T,root,gallery,M.grout,low,GALLERY_LINK_ZONES,{height:.001}));

    const exfil=planExfilDeck(cutGalleryLink(galleryPlan.spine)),liftArea=AREAS.find(a=>a.id==='ascenseur');
    const exfilDeck=mountJanusFloor(T,root,liftArea,polishedLane,low,exfil.panels,{height:.007});
    floorsToSync.push(exfilDeck);
    finishedFloors.push(exfilDeck,mountJanusFloor(T,root,liftArea,M.grout,low,[EXFIL_LANE],{height:.001}));
    stats.exfilDeck={panels:exfil.panels.length};
    const spineFloor=mountJanusFloor(T,root,{id:'spine',x1:-108,x2:108,z1:-108,z2:108},M.joinStone,low,exfil.spine);
    const securityLane=mountJanusFloor(T,root,corridor,M.walkConcrete,low,lane.deck,{height:.007});
    floorsToSync.push(spineFloor,securityLane);
    finishedFloors.push(spineFloor,securityLane,mountJanusFloor(T,root,corridor,M.grout,low,lane.bed,{height:.001}));
    stats.securityDeck={panels:lane.deck.length};
    for (const a of AREAS) {
      const finish=JANUS_FLOORS[a.id];
      if(labRooms.has(a.id)){
        const regions=deck.rooms[a.id],panels=planJanusLogistics(a,regions,obstacles),groups=new Map();
        for(const p of panels)(groups.get(p.type)??groups.set(p.type,[]).get(p.type)).push(p);
        // Visible joints have a real lower bed instead of a line over a continuous top face.
        const bed=mountJanusFloor(T,root,a,M.grout,low,a.id==='quai'?cutQuayChannels(regions):regions,{height:.001});finishedFloors.push(bed);
        for(const [type,rows] of groups){
          const m=mountJanusFloor(T,root,a,M[type],low,rows,{height:.009});finishedFloors.push(m);floorsToSync.push(m);
        }
        fixedLogistics.panels+=panels.length;fixedLogistics.batches+=groups.size+1;
      }else if(a.id!=='centre'&&isTechnicalRoom('08',a.id)){
        technical.add(a.id,a,{y:.008,exclusions:a.id==='archives'?[...deck.spine,...HELIX_LANES]:a.id==='supervision'?[...deck.spine,...GALLERY_CUTS,...GALLERY_LINK_ZONES]:deck.spine,details:a.id==='archives'});
      }else {
        const f=mountJanusFloor(T,root,a,M[finish.material],low,a.id==='centre'?labDeck.metal:(a.id==='ascenseur'||a.id==='antenne')?deck.rooms[a.id].flatMap(p=>cutJanusRect(p,EXFIL_LANE)):a.id==='galerie'?cutGalleryFloor(deck.rooms[a.id].flatMap(p=>HELIX_LANES.reduce((v,r)=>v.flatMap(q=>cutJanusRect(q,r)),[p]))):deck.rooms[a.id]);
        finishedFloors.push(f); floorsToSync.push(f);
      }
      const joint=finish.surface==='metal'?M.deckJoint:M.grout;
      for(const [x1,x2,z1,z2] of ((labRooms.has(a.id)||isTechnicalRoom('08',a.id))?[]:floorSeams(a,finish))){
        let parts=[{x1,x2,z1,z2}];
        for(const cut of (a.id==='galerie'?[...deck.spine,...HELIX_LANES,...GALLERY_CUTS]:(a.id==='ascenseur'||a.id==='antenne')?[...deck.spine,EXFIL_LANE]:deck.spine))parts=parts.flatMap(r=>cutJanusRect(r,cut));
        for(const t of parts)floorRect(joint,t.x1,t.x2,t.z1,t.z2,.0075);
      }
      for(const {from,to} of janusRoofBands(a))ceilRect(a.id==='archives'?archiveSoffit:M.corrugated,a.x1,a.x2,from,to,a.roof);
    }
    stats.serviceRoofs=renderM08ServiceRoofs(AREAS,M,{quad,box});
    stats.weatherRoof=renderJanusWeatherRoof({plan:weatherRoof,M,box,piece,quad,low});
    stats.interconnectionCovers=renderM08InterconnectionCovers(AREAS,M,quad);
    stats.overhead=renderJanusOverhead({AREAS,CHAMBER,LIFT,M,piece,low});
    stats.wallLiners=renderJanusWallLiners({M,piece,low});
    // Irregular rain pooling, paint at the dock and a flush service drain at the core.
    const openAreas=AREAS.filter(a=>!a.roof),puddlesPerArea=low?6:14;
    const water=rainWater.water({puddle:true,color:0x151b23,skyColor:0x7b8797,flow:.4,opacity:.56});
    const puddleGeo=new T.ShapeGeometry(new T.Shape(rainPoolOutline().map(([x,z])=>new T.Vector2(x,z))));
    const puddleUv=puddleGeo.attributes.uv;for(let i=0;i<puddleUv.count;i++)puddleUv.setXY(i,.5+.49*puddleUv.getX(i),.5+.49*puddleUv.getY(i));
    const puddles=new T.InstancedMesh(puddleGeo.rotateX(-Math.PI/2),water,openAreas.length*puddlesPerArea);
    const pose=new T.Object3D();
    let index=0;
    for(const a of openAreas)for(let k=0;k<puddlesPerArea;k++){
      // Consume the same seeds as before so the exterior dressing stays fixed.
      const x0=a.x1+3+rng()*(a.x2-a.x1-6),z0=a.z1+3+rng()*(a.z2-a.z1-6),r0=1+rng()*3;
      const d0=r0*(1+rng())*.5,a0=rng()*TAU;
      const seeded=a.id==='quai'?QUAY_POOL_MARKS[k]:null;
      const mark=seeded??{x:x0,z:z0,r:r0,d:d0,a:a0};
      const {x,z,r,d,a:rot}=mark;
      const underCanopy=rainRoofQuery.intersectsCover(x,z,seeded?d:Math.max(r,d));
      const omit=underCanopy||(a.id==='quai'&&poolTouchesChannel(mark));
      pose.position.set(x,seeded?.029:.025,z);
      pose.scale.set(omit?0:r,1,omit?0:d);
      pose.rotation.y=seeded?-rot:rot;pose.updateMatrix();
      puddles.setMatrixAt(index++,pose.matrix);
    }
    puddles.computeBoundingSphere();puddles.name='Flaques des cours et du quai';add(puddles);stats.instances+=puddles.count;
    for (let x = 0; x < 92; x += 4) piece(M.yellow, x, .01, 46, 2.2, .004, .14);
    for (const x of [28, 52]) for (let z = 50; z < 96; z += 4) piece(M.yellow, x, .01, z, .14, .004, 2.2);
    stats.labFloor={...renderJanusLabInlays({M,alloy:labAlloy,piece,box,floorRect,low}),
      panels:labDeck.panelCount,junctionPlates:renderJanusLabJunctionPlates(labDeck,{alloy:labAlloy,floorRect,low})};
    for(const [x,z] of QUAI_DRAINS){
      floorRect(M.dark,x-1.35,x+1.35,z-.24,z+.24,.008);
      for(let dx=-1.24;dx<=1.24;dx+=.16)floorRect(M.grid,x+dx,x+dx+.075,z-.19,z+.19,.01);
    }
  }
  // Catwalk of the workshops and the antenna roof, with their ramps.
  function buildDecks() {
    for (const f of FLOORS) {
      if (f.ramp) { createFloorRampHardware(T, root, { ...f, z1: f.start }, { low, materials: { steel: M.steel, dark: M.dark, tread: M.deckGrid } }); continue; }
      box(f.id==='toit'?M.graphite:M.deckGrid, f.x1, f.x2, f.height - .16, f.height, f.z1, f.z2, { skip: [] });
      if(f.id==='toit'){
        const deck=planRelayDeck(f);
        const installed=mountJanusFloor(T,root,{...f,id:'antenne'},M.relaySatin,low,deck,{height:f.height+.006});
        finishedFloors.push(installed);
        stats.relayDeck={panels:deck.length};
      } box(M.yellow, f.x1, f.x2, f.height - .3, f.height - .16, f.z1, f.z2, { skip: ['top', 'bottom'] });
      for(let x=f.x1+1.35;x<f.x2-1.35;x+=6.1)
        piece(M.routeCool,x,f.height-.243,f.z2+.018,.46,.067,.041);
    }
    for (let x = -76; x <= -28; x += 8) piece(M.dark, x, 0, 41.5, .5, HEIGHTS.passerelle - .16, .5);
    for (const [x, z] of [[81, -96], [96, -96], [81, -75], [96, -75], [88, -86]]) piece(M.dark, x, 0, z, .6, HEIGHTS.toit - .16, .6);
    piece(M.steel, -52, HEIGHTS.passerelle + 1, 42.1, 56, .06, .06); for (let x = -80; x <= -24; x += 2) piece(M.steel, x, HEIGHTS.passerelle, 42.1, .05, 1, .05);
    // Decorative catwalks high in the workshops (as on the map), not walkable.
    for (const z of [18, 62]) { box(M.grid, -96, -8, 7.8, 8, z - 1, z + 1, { skip: [] }); piece(M.yellow, -52, 8.6, z + 1, 88, .05, .05); piece(M.yellow, -52, 8.6, z - 1, 88, .05, .05); }
  }
  // Walls from the colliders (sooty brick, chain-link fences), lintels over the openings.
  const WALL = { panel: M.panel, 'janus-infill':M.wallJanus, tower: M.concreteDark, chamber: null };
  function buildWalls(obstacles) {
    const lines = new Map();let quayFootings=0,quayFootingTris=0;
    for (const o of obstacles) {
      if (o.kind !== 'wall') continue; if (o.look === 'chamber') continue;
      const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz;
      if (o.look === 'fence') {
        // Security perimeter: galvanized mesh in a real frame, anchored inside the collision envelope.
        const len = Math.max(o.hx, o.hz) * 2, along = o.hx > o.hz, h = o.height;
        const bays = Math.ceil(len / 3), span = len / bays, railHalf = .055;
        const alongFence = (m, at, y, width, height, depth) =>
          piece(m, o.x + (along ? at : 0), y, o.z + (along ? 0 : at),
            along ? width : depth, height, along ? depth : width);
        for (const y of [.15, h * .49, h - .39]) {
          alongFence(M.steel, 0, y, len, .085, .11);
        }
        for (let k = 0; k <= bays; k++) {
          const at = Math.max(-len / 2 + .17, Math.min(len / 2 - .17, -len / 2 + k * span));
          alongFence(M.concreteDark, at, 0, .34, .13, .32);
          alongFence(M.steel, at, .13, .13, h - .19, .13);
          alongFence(M.graphite, at, h - .06, .16, .06, .16);
          for (const y of [.17, h*.49, h - .39]) alongFence(M.graphite, at, y - .025, .17, .135, .17);
        }
        const bottom = .15, top = h - .30, netHeight = top - bottom;
        const geometry = new T.PlaneGeometry(len - 2*railHalf, netHeight);
        const uv = geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (len - 2*railHalf) / .64, uv.getY(i) * netHeight / .64);
        const net = new T.Mesh(geometry, fenceMaterial);
        net.name = 'JANUS · grillage galvanisé de l’entrée';
        net.position.set(o.x, (bottom + top) / 2, o.z);
        if (!along) net.rotation.y = Math.PI / 2;
        add(net);
        for (const y of [h - .22, h - .06]) alongFence(M.rust, 0, y, len, .022, .022);
        continue;
      }
      if(o.look==='glass')stats.localGlazing.hall+=renderJanusHallGlass(o,M,{box,piece});
      else box(WALL[o.look] || M.concreteDark, x1, x2, 0, o.height, z1, z2);
      const footing=m08QuayFootingProfile(o);
      box(M.dark, x1 - .01, x2 + .01, 0, .9, z1 - .01, z2 + .01, { skip: ['top', 'bottom',...(footing?[footing==='hall'?'+z':'+x']:[])] });
      if(footing){quayFootings++;quayFootingTris+=renderM08QuayFooting(o,footing,M,quad);}
      if(o.look==='janus-infill'){
        const along=o.hx>o.hz,len=2*Math.max(o.hx,o.hz),bays=Math.ceil(len/6.75);
        for(let i=0;i<bays;i++){
          const u=(-.5+(i+.5)/bays)*len,span=len/bays;
          for(const direction of [-1,1]){
            const p=(m,u,y,w,h,d)=>piece(m,along?o.x+u:o.x+.25*direction,y,along?o.z+.25*direction:o.z+u,along?w:d,h,along?d:w);
            p(M.agedSteel,u,o.height-1.42,span-.24,.08,.096);
            p(M.steel,u-span*.46,1.07,.15,o.height-2.52,.149);
            if(i%3===0)p(M.agedSteel,u,2.4,span*.43,.87,.105);
          }
        }
      }
      const axis = o.hx > o.hz ? 'x' : 'z', fixed = axis === 'x' ? o.z : o.x, key = axis + ':' + fixed.toFixed(2);
      if (!lines.has(key)) lines.set(key, []); lines.get(key).push({ o, a: axis === 'x' ? x1 : z1, b: axis === 'x' ? x2 : z2 });
    }
    stats.quayFootings={runs:quayFootings,triangles:quayFootingTris};
    for (const [key, spans] of lines) {
      const [axis, f] = key.split(':'), fixed = +f; spans.sort((p, q) => p.a - q.a);
      for (let k = 0; k + 1 < spans.length; k++) {
        const left = spans[k], right = spans[k + 1]; if (right.a - left.b < .2) continue;
        const centre = (left.b + right.a) / 2, h = Math.max(left.o.height, right.o.height), d = DOORS.find(d => d.axis === axis && Math.abs(d.fixed - fixed) < .4 && Math.abs(d.centre - centre) < .6), open = d ? d.height : 6;
        if (open < h - .05) axis === 'x' ? box(M.concreteDark, left.b, right.a, open, h, fixed - .2, fixed + .2) : box(M.concreteDark, fixed - .2, fixed + .2, open, h, left.b, right.a);
        for(const [side,at] of [[-1,left.b],[1,right.a]]){
          const u=at+side*.195;
          const P=(m,y,w,h,dp)=>axis==='x'?piece(m,u,y,fixed,w,h,dp):piece(m,fixed,y,u,dp,h,w);
          P(M.agedSteel,.09,.30,open-.13,.58);P(M.steel,.12,.366,.12,.64);
          P(M.routeAmber,.58,.15,.46,.61);
        }
      }
    }
  }
  const fenceTex = canvasTexture(T, 64, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (const [stroke, width, offset] of [['#556170', 3.2, 0], ['#b2bac2', 1.15, -.7]]) {
      c.strokeStyle = stroke; c.lineWidth = width;
      c.beginPath();
      for (let k = -64; k < 128; k += 16) {
        c.moveTo(k + offset, 0); c.lineTo(k + 64 + offset, 64);
        c.moveTo(k + 64 + offset, 0); c.lineTo(k + offset, 64);
      }
      c.stroke();
    }
  });
  fenceTex.wrapS = fenceTex.wrapT = T.RepeatWrapping;
  const fenceMaterial = new T.MeshStandardMaterial({map:fenceTex,alphaTest:.30,side:T.DoubleSide,roughness:.72,metalness:.50});


  // ---------- Props ----------
  const effects = { core: null, drones: [], searchlights: [], rain: null }, learnt = { level: 0 };
  const truckPaint=(color,roughness,metalness,grain)=>new T.MeshPhysicalMaterial({
   color,roughness,metalness,roughnessMap:wetMicro,normalMap:wetMetalNormal,normalScale:new T.Vector2(grain,grain*.63),
   clearcoat:.73,clearcoatRoughness:.22,envMap:dockRadiance,envMapIntensity:1.04});
  Object.assign(M,{
   truckCab:truckPaint(0x415869,.34,.48,.175),truckBody:truckPaint(0x73828b,.48,.41,.09),
   truckBand:std(0x2d3f52,.50,.29,{envMap:dockRadiance,envMapIntensity:.91}),
   truckRail:std(0x66747a,.45,.72,{envMap:dockRadiance,envMapIntensity:1.0}),
   truckRim:std(0x899aa7,.31,.80,{envMap:dockRadiance,envMapIntensity:1.22}),
   truckDark:std(0x192125,.72,.16),truckRubber:std(0x191c1e,.93,.01),truckTread:std(0x111517,.98,.01),
   truckMirror:std(0x9caab5,.11,.99,{envMap:dockRadiance,envMapIntensity:1.2}),
   truckMark:std(0xb5c4c9,.68,.11),
   truckWhite:std(0xcee2f5,.24,.21,{emissive:0xd9edff,emissiveIntensity:1.7}),
   truckRed:std(0x6a1914,.26,.18,{emissive:0xff2e24,emissiveIntensity:.75}),
   truckAmber:std(0x593a1b,.38,.16,{emissive:0xff910c,emissiveIntensity:.48})
  });
  // Actual scan on structural steel and machine rollers. Keep the existing rain/clearcoat normals on painted vehicles.
  hfPhoto.bind('viaduct',[M.viaductConcrete],{normal:.46});
  hfPhoto.bind('steel',[M.archiveGirder,M.archiveRail,M.viaductSteel,M.shopHDRoller,M.eastHDPipe,M.eastHDCollar,M.truckRail],{normal:.23});
  hfPhoto.bind('steel',[M.truckCab,M.truckBody,M.refTruckCab],{albedoOnly:true});
  refNewMats.push(...Object.entries(M).filter(([k])=>k.startsWith('truck')).map(([,v])=>v));
  const supervisionAlarm=std(0x4c2430,.64,.15,{emissive:0xef2448,emissiveIntensity:0});
  const displaySize=low?384:512;
  const displayTexture=canvasTexture(T,displaySize,displaySize,(c,w)=>paintM08SupervisionAtlas(c,w));
  void refreshDoto(()=>{paintM08SupervisionAtlas(displayTexture.image.getContext('2d'),displaySize);displayTexture.needsUpdate=true;});
  const displayMaterial=new T.MeshBasicMaterial({map:displayTexture,toneMapped:false});
  const displayBack=std(0x111f28,.70,.18);

  const soft = (m, x, y, z, sx, sy, sz, ry = 0, parent = root) => { const o = new T.Mesh(softCube(T), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.y = ry; parent.add(o); stats.meshes++; return o; };
  const deferred = [],workshopProps=[]; let modelsReady = Promise.resolve(),workshop;
  const BLENDER = { truck: 'truck', rack: 'rack', cooling: 'cooling' };
  function fallbackModels(list) {
    for(const o of list){
      const w=o.hx*2,d=o.hz*2,h=o.height,along=w>=d;
      let p;
      if(o.kind==='truck'){p=createFreightTruck(T,{length:Math.max(w,d),width:Math.min(w,d),low,M});p.rotation.y=along?0:Math.PI/2;}
      else if(o.kind==='robot-arm'){
        // Articulated mechanical fallback, not a solid volume.
        p=new T.Group();const mat=M.steel,base=new T.Mesh(new T.CylinderGeometry(Math.min(w,d)*.36,Math.min(w,d)*.42,h*.12,12),M.dark);base.position.y=h*.06;p.add(base);
        const arm=new T.Mesh(new T.CylinderGeometry(Math.min(w,d)*.09,Math.min(w,d)*.12,h*.60,10),mat);arm.position.y=h*.39;arm.rotation.z=.16;p.add(arm);
        const joint=new T.Mesh(new T.SphereGeometry(Math.min(w,d)*.13,10,8),M.graphite);joint.position.set(-h*.046,h*.68,0);p.add(joint);
        const boom=new T.Mesh(new T.CylinderGeometry(Math.min(w,d)*.075,Math.min(w,d)*.10,h*.32,10),mat);boom.rotation.z=-Math.PI*.32;boom.position.set(h*.095,h*.79,0);p.add(boom);
      }else{p=createFunctionalProp(T,o.kind==='rack'?'rack':'generator',{w,d,h,low,M});}
      p.position.set(o.x,o.y||0,o.z);add(p);
    }
  }
  function dress(o) {
    if (o.kind === 'fps-cover'||(o.kind.startsWith('sup-room-')||o.kind==='sup-command-ceiling'||o.kind==='relay-service-cabinet'||o.kind.startsWith('exfil-extension-')||o.kind==='exfil-terrestrial-cabinet')) return;
    if (o.kind === 'assembly')workshopProps.push(o);
    if (o.kind === 'robot-arm'){workshopProps.push(o);return;}
    const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz, w = o.hx * 2, d = o.hz * 2, h = o.height;
    if(o.kind==='dish'){aegisDish=createAegisDish(T,root,o,{low,M});return;}
    if (BLENDER[o.kind]) {
      deferred.push(o);
      if(o.kind==='rack'&&o.look==='archive'){
        // Keep the authored Blender cabinet. Mark the service ends with frame-mounted plates.
        for(const side of [-1,1]){
          const z=o.z+side*(o.hz-.07);
          piece(M.graphite,o.x,h-.31,z,w*.89,.21,.17);
          piece(M.steel,o.x,h-.095,z,w*.92,.065,.19);
          piece(M.ledBlue,o.x,h-.267,z+side*.085,w*.48,.055,.033);
          for(const q of [-1,1]){
            piece(M.steel,o.x+q*w*.41,.05,z,.11,h-.22,.13);
            piece(M.graphite,o.x+q*w*.40,0,z,.24,.055,.20);
          }
        }
        // Floor flush: this guide follows the full rack edge and never blocks the aisle.
        for(const side of [-1,1]){
          const x=o.x+side*(o.hx+.28);
          piece(M.steel,x,.010,o.z,.077,.009,d-.15);
          for(const q of [-1,1])piece(M.yellow,x,.010,o.z+q*(o.hz-.20),.153,.010,.31);
        }
      }
      return;
    }
    switch (o.kind) {
      case 'guardhouse': {
        // Four separately framed facade elevations; the original collision envelope remains unchanged.
        const sill=h*.30,top=h*.73,post=.12;
        piece(M.concreteDark,o.x,0,o.z,w,.13,d);
        for(const sx of [-1,1])for(const sz of [-1,1])piece(M.steel,o.x+sx*(w/2-post),.13,o.z+sz*(d/2-post),post*2,h-.16,post*2);
        for(const sz of [-1,1]){
          const z=o.z+sz*(d/2-.08);
          piece(M.plate,o.x,.13,z,w-.24,sill-.13,.12);
          piece(M.plate,o.x,top,z,w-.24,h-top,.12);
          for(const k of [-1,0,1])piece(M.steel,o.x+k*w*.23,sill,z,.075,top-sill,.12);
          piece(M.glass,o.x,sill+.055,z,w-.30,top-sill-.11,.035);
        }
        for(const sx of [-1,1]){
          const x=o.x+sx*(w/2-.08);
          piece(M.plate,x,.13,o.z,.12,sill-.13,d-.24);
          piece(M.plate,x,top,o.z,.12,h-top,d-.24);
          piece(M.glass,x,sill+.055,o.z,.035,top-sill-.11,d-.30);
          for(const k of [-1,0,1])piece(M.steel,x,sill,o.z+k*d*.23,.12,top-sill,.075);
        }
        piece(M.dark,o.x,h-.12,o.z,w+.06,.12,d+.06);
        piece(M.steel,o.x,h-.22,o.z,w+.10,.065,d+.10);
        piece(M.ledWhite,o.x,top+.09,z2-.03,w*.50,.04,.04);
        // Entrance desk is supplied by the single Blender operator asset, not a second intersecting table.
        piece(M.vesperRoomLight,o.x,2.98,o.z,1.42,.045,.112);
        // Door panel and handle stay within the end wall.
        piece(M.dark,x1+w*.17,.13,z2-.04,w*.22,top-.13,.04);
        piece(M.steel,x1+w*.23,.92,z2-.015,.055,.15,.022);
        break;}
      case 'crates': case 'pallets': {const p=createFunctionalProp(T,'crate-stack',{w,d,h,low,M});p.position.set(o.x,0,o.z);p.userData.n08UtilityFallback=true;add(p);break;}
      case 'barrier': {const p=createFunctionalProp(T,'security-barricade',{w,d,h,low,M:{...M,paintedMetal:M.yellow}});p.position.set(o.x,0,o.z);p.userData.n08UtilityFallback=true;add(p);break;}
      case 'container': {const along=w>=d,p=createCargoContainer(T,{length:Math.max(w,d)-.24,width:Math.min(w,d)-.14,height:h,low,M:{...M,galva:M.steel},body:M.rust});p.rotation.y=along?0:Math.PI/2;p.position.set(o.x,0,o.z);p.userData.n08UtilityFallback=true;add(p);break;}
      case 'booth': {
        // Badge inspection cabin: glass at eye level, a transaction hatch facing the badge station.
        const sill=1.02, header=2.28, jamb=.12, roof=h-.22;
        piece(M.concreteDark,o.x,0,o.z,w,.13,d);
        piece(M.concreteDark,o.x,.13,o.z,w-.16,.13,d-.16);
        for(const x of [x1+jamb,x2-jamb])for(const z of [z1+jamb,z2-jamb]){
          piece(M.steel,x,.13,z,2*jamb,roof-.13,2*jamb);
          piece(M.graphite,x,.13,z,.30,.15,.29);
        }
        for(const z of [z1+.1,z2-.1]){
          piece(M.panel,o.x,.26,z,w-.25,sill-.26,.14);
          piece(M.graphite,o.x,header,z,w-.24,roof-header,.30);
          piece(M.steel,o.x,sill-.04,z,w-.18,.12,.32);
          piece(M.steel,o.x,header-.07,z,w-.18,.11,.17);
          const north=z<o.z;
          for(const k of [-1,0,1]){
            const x=o.x+k*1.50;
            const bottom=north&&k===0?1.50:sill+.08;
            piece(M.glass,x,bottom,z,1.42,header-.07-bottom,.035);
          }
          for(const x of [o.x-.75,o.x+.75])piece(M.steel,x,sill,z,.075,header-sill,.18);
        }
        badgeBoothSide(M,piece,{x:x1+.1,z:o.z,depth:d,sill,roof});
        const entry=JANUS_BADGE_ACCESS,westEnd=62.12,sideLen=entry.z1-westEnd;
        badgeBoothSide(M,piece,{x:entry.x,z:(entry.z1+westEnd)/2,depth:sideLen+.24,sill,roof});
        stats.localGlazing.boothSides+=2;
        piece(M.panel,entry.x,.26,(entry.z2+65.90)/2,.16,roof-.26,65.90-entry.z2);
        piece(M.panel,entry.x,2.29,(entry.z1+entry.z2)/2,.19,roof-2.29,entry.z2-entry.z1);
        for(const z of [entry.z1,entry.z2])piece(M.graphite,entry.x,.26,z,.22,2.03,.095);
        // Same articulated frame around an open service access. The two
        // small thresholds are reflected in the playable floor map.
        piece(M.steel,entry.x,2.28,(entry.z1+entry.z2)/2,.25,.082,entry.z2-entry.z1+.12);
        piece(M.steel,14.415,.00,65.145,.21,.17,1.21);
        piece(M.steel,14.635,.00,65.145,.23,.085,1.21);
        piece(M.plate,o.x-.40,.89,o.z+.80,2.54,.085,.59);
        for(const x of [o.x-1.52,o.x+.76])piece(M.graphite,x,.26,o.z+.80,.085,.63,.40);
        piece(M.vesperRoomLight,o.x,2.72,o.z+.29,1.26,.041,.105);
        piece(M.steel,o.x,sill-.02,z1+.18,1.57,.12,.36);
        const locker=JANUS_BADGE_COVER;
        piece(M.graphite,locker.x,locker.y,locker.z,locker.w,locker.h,locker.d);
        piece(M.steel,locker.x,locker.y+.025,locker.z,locker.w+.016,.076,locker.d+.013);
        piece(M.steel,locker.x,locker.y+locker.h-.045,locker.z,locker.w+.016,.06,locker.d+.012);
        for(const lane of [-1,0,1]){
          const z=locker.z+lane*.438,front=locker.x+locker.w*.5+.011;
          piece(M.plate,front,locker.y+.098,z,.024,locker.h-.164,.409);
          piece(M.steel,front+.023,locker.y+.98,z+.08,.029,.028,.113);
          for(let j=0;j<4;j++)piece(M.concreteDark,front+.014,locker.y+.24+j*.032,z,.008,.012,.21);
        }

        piece(M.graphite,o.x+.96,1.24,z1+.023,.20,.23,.09);
        for(let i=0;i<5;i++)piece(M.steel,o.x+.96,1.265+i*.032,z1+.015,.13,.012,.08);
        piece(M.dark,o.x,roof,o.z,w,.20,d);
        for(const z of [z1+.08,z2-.08])piece(M.steel,o.x,h-.12,z,w,.09,.16);
        piece(M.graphite,o.x,header+.01,z1+.19,1.60,.14,.32);
        piece(M.ledWhite,o.x,header-.02,z1+.19,1.43,.04,.16);
        break;}
      case 'bay-dock': stats.dockDoors=renderDockDoors(o,M,{box,quad,piece,low});break;
      case 'assembly': {
        // Roller line with grounded portals, drive on the service side and physically linked stops.
        const endGap=.30, sideGap=.16;
        for(const z of [z1+sideGap,z2-sideGap]){
          piece(M.graphite,o.x,.68,z,w,.22,.24);
          piece(M.steel,o.x,.90,z,w-.08,.058,.17);
          for(let x=x1+.55;x<x2;x+=3.0){
            piece(M.steel,x,.09,z,.14,.59,.14);
            piece(M.plate,x,0,z,.38,.085,.34);
            piece(M.graphite,x,.08,z,.27,.12,.20);
            for(const q of [-1,1])piece(M.steel,x+q*.135,.077,z,.048,.045,.045);
          }
          for(let x=x1+.6;x<x2-.8;x+=3.0)piece(M.plate,x,.29,z,.085,.10,.15);
        }
        for(let x=x1+.55;x<x2;x+=3.0){
          piece(M.graphite,x,.27,o.z,.11,.14,d-.28);
          piece(M.plate,x,.41,o.z,.18,.035,d-.32);
        }
        const roll=attachWorkshopRollers(T,M.shopHDRoller,o,add,low);
        const details=renderWorkshopHDBed(o,{M,piece,low});
        const m=stats.workshopHD??={lines:0,rollers:0,batches:0,accessPanels:0,tooling:0,drives:0};
        m.lines++;
        for(const [key,value] of Object.entries({...roll,...details}))m[key]+=value;
        for(let x=x1+2;x<x2-1;x+=8){
          cylinder(M.graphite,x,.46,z1+.49,.28,.66,{segments:12,axis:'z'});
          for(let k=0;k<4;k++)piece(M.steel,x-.19+k*.12,.43,z1+.36,.055,.12,.34);
          piece(M.yellow,x,.72,z1+.17,.52,.16,.12);
          piece(M.dark,x,.59,z1+.16,.93,.055,.105);
          piece(M.graphite,x+.60,.78,z1+.20,.31,.16,.22);
          cylinder(M.ledRed,x+.60,.951,z1+.20,.072,.07,{segments:low?8:12});
        }
        for(const sign of [-1,1]){
          const x=o.x+sign*(w/2-endGap);
          piece(M.graphite,x,.78,o.z,.41,.19,d-.26);
          piece(M.yellow,x,1.015,o.z,.23,.09,d-.33);
          piece(M.steel,x,.70,o.z,.17,.13,d-.40);
        }
        // Flush routing stripes indicate the two faces for inspection; not interaction markers.
        for(const side of [-1,1]){
          const z=o.z+side*(d/2+.24);
          piece(M.yellow,o.x,.007,z,w-1.10,.004,.052);
          for(const sign of [-1,1]){
            const x=o.x+sign*(w/2-.63);
            for(let k=0;k<4;k++)piece(M.yellow,x+sign*k*.19,.007,z+side*.20,.115,.004,.33,-sign*side*.54);
          }
        }
        break;}
      case 'parts': {
        const p=createFunctionalProp(T,'rack',{w:d,d:w,h,low,M});p.rotation.y=Math.PI/2;p.position.set(o.x,0,o.z);add(p);break;
      }
      case 'forklift': {const along=w>=d,p=createFunctionalProp(T,'forklift',{w:Math.max(w,d),d:Math.min(w,d),h,low,M});p.rotation.y=along?0:Math.PI/2;p.position.set(o.x,0,o.z);p.userData.n08UtilityFallback=true;add(p);break;}
      case 'core': {
        effects.core=attachJanusInterconnectionCore(T,root,o,{low,materials:M});break;
      }
      case 'cabinet': {
        // Network distribution bays: the service face points toward the walking aisle, not the core.
        const yaw=Math.atan2(o.x-20,o.z), c=Math.cos(yaw), sn=Math.sin(yaw);
        const fit=1/(Math.abs(c)+Math.abs(sn));
        const part=(m,x,y,z,sx,sy,sz)=>piece(m,o.x+(c*x+sn*z)*fit,y,o.z+(-sn*x+c*z)*fit,sx*fit,sy,sz*fit,yaw);
        part(M.graphite,0,.06,0,w,.17,d);
        part(M.steel,0,h-.12,0,w,.12,d);
        part(M.panel,0,.21,-d*.33,w-.11,h-.33,.14);
        for(const q of [-1,1]){
          part(M.steel,q*w*.43,.21,0,.13,h-.33,d-.14);
          part(M.graphite,q*w*.29,0,d*.27,.26,.07,.29);
          part(M.graphite,q*w*.29,0,-d*.27,.26,.07,.29);
          part(M.steel,q*w*.38,.36,d*.38,.075,h-.54,.09);
        }
        part(M.graphite,0,.24,d*.25,w*.72,h-.49,.13);
        const modules=low?4:6;
        for(let i=0;i<modules;i++){
          const y=.42+i*(h-1.10)/modules;
          part(M.panel,0,y,d*.39,w*.72,.16,.18);
          part(M.dark,-w*.16,y+.045,d*.467,w*.32,.055,.034);
          part(M.ledBlue,w*.25,y+.064,d*.477,.044,.024,.024);
          for(let k=0;k<4;k++)part(M.steel,-w*.25+k*w*.078,y+.051,d*.482,.038,.038,.024);
        }
        part(M.dark,0,h-.55,d*.407,w*.62,.25,.115);
        part(M.screen,0,h-.493,d*.470,w*.44,.119,.022);
        part(M.steel,w*.28,h-.50,d*.468,.055,.18,.029);
        break;}
      case 'console-row': case 'desk': {
        // Video-surveillance workstations face open aisles. All structural pieces stay inside the given hull.
        const count=o.kind==='desk'?3:Math.max(1,Math.round(w/2.4)),span=w/count;
        for(let k=0;k<count;k++){
          const x=x1+(k+.5)*span,wide=span*.90;
          for(const side of [-1,1]){
            piece(M.steel,x+side*wide*.39,.04,o.z,.095,h*.68,d*.63);
            piece(M.graphite,x+side*wide*.39,0,o.z,.24,.055,d*.73);
          }
          piece(M.graphite,x,h*.23,o.z-d*.34,wide*.81,h*.50,.16);
          piece(M.panel,x,h*.68,o.z,wide,h*.067,d*.87);
          piece(M.steel,x,h*.70,o.z+d*.42,wide,.045,.086);
          piece(M.graphite,x,h*.745,o.z+d*.20,wide*.54,.043,d*.23);
          for(let i=0;i<5;i++)piece(M.steel,x+(i-2)*wide*.082,h*.781,o.z+d*.22,wide*.043,.013,.047);
          for(const side of [-1,1]){
            const sx=x+side*wide*.235;
            piece(M.steel,sx,h*.746,o.z-d*.17,.08,h*.08,.14);
            const front=o.z-d*.19+.044, channel=(k+(side===1?2:0)+(o.z<-25?1:0))%4;
            piece(M.bayBacking,sx,h*.751,o.z-d*.19,wide*.44,h*.249,.087);
            piece(securityFeeds.materials[channel],sx,h*.783,front+.004,wide*.394,h*.187,.008);
            piece(M.steel,sx,h*.758,front+.013,wide*.413,.020,.030);
            piece(M.ledBlue,sx+wide*.157,h*.755,front+.021,.028,.012,.014);
          }
          piece(M.dark,x-wide*.35,h*.23,o.z+d*.22,wide*.25,h*.40,d*.31);
          for(let i=0;i<(low?3:6);i++)piece(M.plate,x-wide*.35,h*.40+i*.042,o.z+d*.383,wide*.17,.014,.026);
        }
        break;}
      case 'drone-rack': {
        // Existing display fallback retained until the Blender rack and nine static drones load.
        const rackFallback=new T.Group();rackFallback.name='N08 drone storage fallback';rackFallback.userData.n08UtilityFallback=true;add(rackFallback);
        const stockPiece=(mat,x,y,z,w,h,d)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y+h/2,z);rackFallback.add(mesh);};
        for(const dx of [-w*.43,w*.43])for(const dz of [-d*.46,d*.46])stockPiece(M.steel,o.x+dx,0,o.z+dz,.09,h,.09);
        for(let k=0;k<3;k++){
          const y=.1+k*h/3;stockPiece(M.steel,o.x,y,o.z,w,.06,d);
          for(let j=0;j<3;j++){
            const z=z1+(j+.5)*d/3,x=o.x,cy=y+.25;
            const g=new T.Group();g.position.set(x,cy,z);rackFallback.add(g);
            const core=new T.Mesh(new T.SphereGeometry(.23,12,8),M.graphite);core.scale.set(1.3,.52,1);g.add(core);
            for(const ax of [-1,1])for(const az of [-1,1]){
              const px=ax*.36,pz=az*.36;
              const arm=new T.Mesh(new T.CylinderGeometry(.034,.034,.52,6),M.steel);arm.position.set(px*.5,0,pz*.5);arm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(px,0,pz).normalize());g.add(arm);
              const motor=new T.Mesh(new T.CylinderGeometry(.10,.10,.10,10),M.dark);motor.position.set(px,0,pz);g.add(motor);
              const ring=new T.Mesh(new T.TorusGeometry(.15,.016,5,12),M.steel);ring.rotation.x=-Math.PI/2;ring.position.set(px,.065,pz);g.add(ring);
            }
            const lens=new T.Mesh(new T.SphereGeometry(.055,8,6),M.ledRed);lens.position.set(.22,0,0);g.add(lens);
          }
        }break;}
      case 'console-ring': {
        // Keep the Blender console. Add a faceplate and support assembly for each existing screen.
        for(let i=0;i<12;i++){
          const t=TAU*i/12, nx=Math.cos(t), nz=Math.sin(t), yaw=Math.atan2(nx,nz);
          const pane=(m,r,y,w,h,d)=>piece(m,o.x+r*nx,y,o.z+r*nz,w,h,d,yaw);
          pane(M.graphite,4.21,.17,1.12,.84,.09);
          pane(M.steel,4.30,1.23,.29,.12,.25);
          pane(M.graphite,4.19,1.30,1.19,.73,.079);
          pane(displayBack,4.245,1.385,1.033,.55,.024);
          pane(M.steel,4.28,1.345,1.10,.026,.072);
          pane(supervisionAlarm,4.316,1.31,.12,.035,.02);
          for(let k=0;k<4;k++)pane(M.plate,4.266,.30+k*.105,.60,.028,.023);
        }
        createM08SupervisionDisplays(T,root,o,displayMaterial,'inner');
        break;}
      case 'helix-building': helixBuilding(o); break;
      case 'lift-shaft': {
        // Retain every shaft segment and doorway; split the skin into steel panels with flush joints.
        const y=o.y||0,H=Math.min(h,22),axis=w>=d;
        box(M.graphite,x1,x2,y,y+H,z1,z2);
        const length=axis?w:d, depth=axis?d:w;
        const skin=(m,at,level,span,height,offset,thick)=>{
          piece(m,o.x+(axis?at:offset),y+level,o.z+(axis?offset:at),
            axis?span:thick,height,axis?thick:span);
        };
        for(const face of [-1,1]){
          const outer=face*(depth*.5-.035);
          for(let k=.22;k<H-.1;k+=1.75)skin(M.panel,0,k,length-.06,Math.min(1.63,H-k),outer,.07);
          for(const k of [.105,Math.min(3.62,H-.18)])skin(M.steel,0,k,length,.11,outer,.07);
          for(const q of [-1,1])skin(M.graphite,q*(length*.5-.044),.16,.088,H-.16,outer,.07);
        }
        break;}

      case 'pillar': piece(M.dark, o.x, 0, o.z, w, h, d); break;
      case 'rail': {
        const y=o.y||0;
        if(o.look!=='roof-rail'){piece(M.steel,o.x,y,o.z,w,h,d);break;}
        for(const p of midRailParts(8,o))piece(M[p.role],p.x,p.y,p.z,p.w,p.h,p.d);
        break;
      }
      default: break;
    }
  }
  // The HELIX building: dark concrete, lit floors behind ribbon windows, magenta trims, roof coolers, the big sign.
  function helixBuilding(o) {
    const { x1, x2, z1, z2, h } = HELIX_BUILDING;
    // The collider is unchanged. Open ribbon bays look into the shallow lit floor behind.
    stats.localGlazing.helix=renderJanusHelixWindows(HELIX_BUILDING,M,{box,piece,low});
    for(const x of [x1+.11,x2-.11])for(const z of [z1+.11,z2-.11])piece(M.steel,x,0,z,.24,h,.24);
    piece(M.ledMagenta, (x1 + x2) / 2, h, z2 + .1, x2 - x1, .1, .1); piece(M.ledMagenta, x1 - .1, h, (z1 + z2) / 2, .1, .1, z2 - z1);
    stats.helixEnvelope=renderM08HelixEnvelope(HELIX_BUILDING,M,{quad,box,piece,low,withCommandCrown:true});
    stats.commandCrown=attachM08CommandCrown(T,root,HELIX_BUILDING,M,{low,glass:M.glassSmoked});
    for (const [x, z] of [[54, -20], [68, -20], [54, 0], [68, 0], [54, 20], [68, 20]]) deferred.push({ kind: 'cooling', x, z, y: h, yaw: 0, hx: 3, hz: 3, height: 3 });
  }

  // ---------- Effects: rain, searchlights from the tower, patrolling drones, the city skyline ----------
  function buildEffects() {
    // Rain: streaks recycled in a box around the eye.
    const N = low ? 1050 : 2450, pos = new Float32Array(N * 6), seeds = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { seeds[i * 3] = rng() * 40 - 20; seeds[i * 3 + 1] = rng() * 24; seeds[i * 3 + 2] = rng() * 40 - 20; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage));
    const rain = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0x879aaf, transparent: true, opacity: .23, depthWrite: false })); rain.frustumCulled = false; rain.name='JANUS / pluie extérieure';add(rain);
    effects.rain={rain,pos,seeds,N,roofAt:rainRoofQuery,cache:new Float64Array(N),x:Infinity,z:Infinity,visible:0};
    // Two searchlights sweeping from the top of the tower.
    for (let k = 0; k < 2; k++) { const cone = new T.Mesh(new T.ConeGeometry(14, 120, 24, 1, true), additive(k ? 0x9fd8ff : 0xffb0e0, .05)); cone.geometry.translate(0, -60, 0); cone.position.set(TOWER.x, 76, TOWER.z); add(cone); effects.searchlights.push(cone); }
    // Drones patrolling the security room and the dock.
    for (const [cx, cz, r, y, sp] of [[-70, -18, 10, 6, .4], [-62, -26, 7, 5, -.55], [40, 70, 18, 11, .25]]) {
      const g = new T.Group(); soft(M.graphite, 0, 0, 0, .9, .3, .9, 0, g); for (const s of [-1, 1]) for (const t of [-1, 1]) soft(M.dark, s * .6, .05, t * .6, .5, .05, .5, 0, g);
      const eye = new T.Mesh(new T.SphereGeometry(.1, 8, 6), M.ledRed); eye.position.set(0, -.1, .46); g.add(eye); const beam = new T.Mesh(new T.ConeGeometry(1.4, 5, 16, 1, true), additive(0xff3b4e, .06)); beam.geometry.translate(0, -2.5, 0); beam.position.y = -.2; g.add(beam);
      mountMapProbe(T,g,{fallback:g.children.filter(o=>o!==beam)});add(g); effects.drones.push({ g, cx, cz, r, y, sp });
    }
  }
  function updateEffects(t, dt, eye) {
    effects.core?.update(t,eye);
    effects.searchlights.forEach((s, k) => { s.rotation.set(.55 + .12 * Math.sin(t * .3 + k), t * (.22 + k * .07) + k * Math.PI, 0, 'YXZ'); });
    for (const d of effects.drones) { const a = t * d.sp; d.g.position.set(d.cx + Math.cos(a) * d.r, d.y + Math.sin(t * 1.7 + d.cx) * .3, d.cz + Math.sin(a) * d.r); d.g.rotation.y = -a; animateMapProbe(d.g,t); }
    const R = effects.rain; if (R && eye) {
      const visible=updateJanusRainStreaks(R,eye,dt);
      R.rain.geometry.setDrawRange(0,visible*2);
      if(visible){
        const a=R.rain.geometry.attributes.position;
        a.clearUpdateRanges();a.addUpdateRange(0,visible*6);a.needsUpdate=true;
      }
    }
    learnt.level=Math.max(0,learnt.level-dt*.20);
    supervisionAlarm.emissiveIntensity=learnt.level*(.9+(.5+.5*Math.sin(t*12))*1.4);
  }
  // ---------- Blender centrepieces ----------
  const archiveRackGroups=[];let archiveFullBatch=null;
  function loadModels() {
    const list = deferred.splice(0);
    modelsReady = loadBlenderModels(T, { files: { tower: 'janus_tower', ring: 'supervision_ring', rack: 'server_rack', truck: low?'semi_truck_janus_compact':'semi_truck_janus_hd', cooling: 'cooling_unit' }, M:{...M,screen:displayBack,white:M.refTruckSkin,paintGrey:M.refTruckCab}, base: './assets/m08/models/', low }).then(lib => {
      const tower=lib.place('tower', [{ x: TOWER.x, z: TOWER.z, yaw: 0 }], root); const ring=lib.place('ring', [{ x: CHAMBER.x, z: CHAMBER.z, yaw: 0 }], root);
      return glazingReady.then(()=>{
        for(const model of [tower,ring])model?.traverse(mesh=>{
          if(!mesh.name.endsWith(' / glass'))return;
          mesh.material.envMap=M.glass.envMap;mesh.material.needsUpdate=true;
          mesh.userData.noWorldShadow=true;stats.localGlazing.blender++;
        });
      }).then(()=>{if(ring)createM08SupervisionDisplays(T,root,CHAMBER,displayMaterial,'outer');
      for (const [kind,key] of Object.entries(BLENDER)){
        const placements=list.filter(o=>o.kind===kind);
        if(kind==='rack'){
          archiveFullBatch=lib.place(key,placements,root);
          if(archiveFullBatch){archiveFullBatch.name='JANUS / archives groupées';archiveFullBatch.visible=false;}
          for(const {list:rows,bounds} of janusRackClusters(placements)){
            const group=lib.place(key,rows,root);
            if(group){group.name='JANUS / rangées des archives';archiveRackGroups.push({group,bounds,n:rows.length});}
          }
          continue;
        }
        const asset=lib.place(key,placements.map(o=>({x:o.x,y:o.y||0,z:o.z,yaw:o.yaw||0})),root);
        if(kind==='truck')asset?.traverse(mesh=>{
          if(!mesh.isMesh)return;
          if(mesh.name.endsWith(' / glass')){
            mesh.material.envMap=M.glass.envMap;mesh.material.side=T.DoubleSide;mesh.material.opacity=.32;mesh.material.needsUpdate=true;
            mesh.userData.noWorldShadow=true;
          }else if(/ \/ truck(?:Cab|Body|Mirror|Rim|Rail)$/.test(mesh.name)){
            mesh.material.envMap=janusDepth.photoSky?scene.background:dockRadiance;mesh.material.needsUpdate=true;
          }
        });
      }
      stats.blender = lib.stats;});
    }).catch(error => { console.warn('M08 / modèles Blender indisponibles, volumes de repli', error); fallbackModels(list); flushGeometry(); });
  }
  // ---------- Doors ----------
  const doors = new Map();
  function buildDoors() {
    for(const d of DOORS){
      const model=createIndustrialDoor(T,root,d,{low,materials:{paint:d.style==='hazard'?M.yellow:M.plate,steel:M.steel,dark:M.dark,glass:M.glass,leafInset:d.id==='sas'?M.commandDark:null}});
      doors.set(d.id,{d,model,state:d.open?'auto':'closed',open:0});
    }
  }
  const serviceDoors=new Map();
  function buildServiceDoors(){
    for(const d of janusServiceDoors()){
      const g=new T.Group();g.name='Accès de service / '+d.title;g.position.set(d.x,d.y,d.z);
      g.rotation.y=d.axis==='x'?0:Math.PI*.5;root.add(g);const leaves=[];
      const w=d.gap/2-.022,h=d.h-.105;
      for(const sign of [-1,1]){
        const leaf=new T.Group();g.add(leaf);leaves.push({leaf,sign});
        const part=(material,x,y,z,width,height,depth)=>{
          const o=new T.Mesh(new T.BoxGeometry(width,height,depth),material);o.position.set(x,y,z);
          o.receiveShadow=true;o.castShadow=!low&&!material.transparent;leaf.add(o);
        };
        buildJanusServiceLeaf(M,part,w,h,sign);
        stats.localGlazing.serviceLeaves++;
      }
      serviceDoors.set(d.id,{d,leaves,progress:0,opened:false,appliedProgress:null});
    }
  }
  function updateServiceDoors(dt){
    for(const e of serviceDoors.values()){
      e.progress=e.opened?Math.min(1,e.progress+dt/JANUS_DOOR_TRAVEL):0;
      if(e.progress===e.appliedProgress)continue;
      e.appliedProgress=e.progress;
      const t=e.progress*e.progress*(3-2*e.progress);
      for(const {leaf,sign} of e.leaves){
       leaf.position.x=sign*(e.d.gap*.25+t*(e.d.gap*.5+.03));
       leaf.visible=t<.999;
      }
    }
  }
  function updateDoors(dt, p) {
    updateServiceDoors(dt);
    for (const door of doors.values()) {
      const { d } = door; let target = door.state === 'open' ? 1 : 0;
      if (door.state === 'auto') target = Math.hypot(p.x - (d.axis === 'x' ? d.centre : d.fixed), p.z - (d.axis === 'x' ? d.fixed : d.centre)) < 4.5 ? 1 : 0;
      door.open += Math.sign(target - door.open) * Math.min(Math.abs(target - door.open), dt * 1.4);
      door.model.update(door.open,door.state==='closed');
    }
  }


  const devices = new Map();
  function buildDevices() {
    for (const it of INTERACTIONS) {
      const g = new T.Group(); g.position.set(it.x, it.y || 0, it.z); add(g);
      const gem = new T.Mesh(new T.OctahedronGeometry(.13, 0), glow(0xffb35c)); gem.position.y = 1.9; g.add(gem);
      if (it.id.startsWith('doc-')) { const paper = new T.Mesh(new T.PlaneGeometry(.3, .4), std(0xe8e1cf, .9, 0, { side: T.DoubleSide })); paper.position.set(0, 1.15, 0); paper.rotation.x = -.3; g.add(paper); }
      let control=null;
      if(["badge", "atelier", "surveillance", "appel"].includes(it.id)){
        const face=OBJECTIVE_STATIONS.find(s=>s.id===it.id);
        const mount=new T.Group();mount.name='Fixation / '+face.support;
        mount.position.set(face.x-it.x,face.y-(it.y||0),face.z-it.z);
        mount.rotation.y=face.yaw;g.add(mount);
        const height=it.id==='surveillance'?.91:1.35;
        const bracket=new T.Mesh(new T.BoxGeometry(.37,.31,.095),M.dark);bracket.position.set(0,height,.014);mount.add(bracket);
        control=createModernSwitch(T,mount,{y:height,z:.06,scale:it.id==='surveillance'?.56:.72,variant:it.id==='surveillance'?'breaker':'access',id:it.id,label:it.id.replaceAll('-',' '),onLabel:it.id==='surveillance'?'SURVEILLANCE COUPÉE':'VALIDÉ',low});
      }
      const station=!control?createObjectiveStation(T,g,it,{chapter:8,low,local:true}):null;
      devices.set(it.id, { it, g, gem, control, station, done: false, available: false });
    }
  }
  function updateDevices(t, dt) {
    const blink = .5 + .5 * Math.sin(t * 5);
    for (const d of devices.values()) {
      d.control?.setState(d.done,{available:d.available,dt});
      const doc = !!d.it.log, color = d.done ? 0x3dff8a : doc ? 0xe8f6ff : d.available ? 0xffb35c : 0x3a2a1a;
      d.gem.material.color.set(color); d.gem.visible = false; d.station?.setState(d.done,d.available);
      d.gem.position.y = 1.9 + Math.sin(t * 2 + d.it.x) * .08; d.gem.rotation.y = t * 1.6;
    }
  }


  // ---------- Signage (JANUS magenta, HELIX cyan, AEGIS) ----------
  const signs = createSignage(T, { root, low });
  function buildSigns() {
    signs.mounted(['JANUS','PROGRAMME INDUSTRIEL HELIX'],{...JANUS_FACADE_PLATE,kanji:'ヤヌス',familySector:'HELIX / PRODUCTION'});
    for(const p of M08_ROUTE_PLATES)
      signs.mounted([p.label,p.sub],{x:p.x,y:p.y,z:p.z,yaw:p.yaw,w:p.w,h:p.h,familySector:'JANUS / ACCÈS'});
    const liftWay=M08_LIFT_WAYFINDING;
    signs.mounted(['ASCENSEUR DE SERVICE','EXFILTRATION '+m08ReaderArrow(liftWay)],{...liftWay,familySector:'JANUS / SORTIE'});
    signs.hazard('ZONE CONTRÔLÉE',{sub:'BADGE OBLIGATOIRE',picto:'eye',w:1.48,h:.34,x:12,y:2.55,z:66.072,yaw:0});
    signs.mounted(['CONTRÔLE JANUS','BADGES · MANIFESTE'], {color:'#ffc890',color2:'#f3f5f9',w:2.55,h:.37,x:12,y:2.60,z:61.96,yaw:Math.PI});
    for(const [i,x] of [30-60*2/7,30-60/7,30,30+60/7,30+60*2/7].entries()){
      signs.mounted(['QUAI '+String(i+2).padStart(2,'0')], {color:'#ffc890',w:1.55,h:.26,x,y:5.27,z:94.71,yaw:Math.PI});
    }
    signs.hazard('HAUTE TENSION',{sub:'NŒUD JANUS',picto:'bolt',w:1.24,h:.52,x:44.714,y:1.75,z:9.2,yaw:-Math.PI/2});
    signs.mounted(['SURVEILLANCE','CONSOLE CHEF DE SALLE'], {color:'#6fd8ff',color2:'#e5e9f2',w:1.55,h:.20,x:-82,y:.58,z:-28.77,yaw:0});
    // The fascia is cylindrical; short folded brackets bridge the gap to a flat plate.
    for(const side of [-1,1])piece(M.graphite,CHAMBER.x+side*.91,.711,CHAMBER.z+4.477,.13,.158,.245);
    signs.mounted(['SUPERVISION','POSTE D’OBSERVATION'], {w:2.34,h:.32,x:CHAMBER.x,y:.79,z:CHAMBER.z+4.604,yaw:0});
    signs.mounted(['AEGIS','RELAIS DE TOIT'], {...AEGIS_DISH_SIGN,color:'#9fd8ff',color2:'#e5e9f2'});
  }
  // ---------- Light pool ----------
  const sources = [
    ...[-1,1].map(s=>({x:LIFT.x+s*2.85,y:4.85,z:LIFT.z-LIFT.hz-2.80,color:new T.Color(0xffd5a5),intensity:9,range:8,fixture:false})),
    {x:12,y:2.55,z:61.94,color:new T.Color(0xffdfb8),intensity:19,range:9,fixture:false},
    ...Array.from({length:7},(_,i)=>({x:(i+.5)*60/7,y:5.21,z:94.83,color:new T.Color(0xffd5a5),intensity:24,range:10,fixture:false}))
  ];
  for(const s of planJanusCeilingLights(AREAS)){
    const directional=['couloir','securite','archives'].includes(s.area);
    sources.push({...s,intensity:s.area==='archives'?s.intensity*.54:directional?s.intensity*.78:s.intensity,
      aim:s.diffuse&&!directional?null:[s.x,0,s.z],angle:.70,indoor:true,fixture:false,color:new T.Color(s.color)});
  }
  for(const s of JANUS_WORK_LAMPS)
    sources.push({...s,aim:[s.x,1.15,s.z+.72],angle:.63,indoor:true,fixture:false,color:new T.Color(s.color)});
  for(const s of JANUS_SERVICE_LIGHTS)
    sources.push({...s,aim:['quai','galerie','ascenseur','entree'].includes(s.id)?null:janusServiceAim(s.id),angle:.68,fixture:false,color:new T.Color(s.color)});
  for(const z of [-37.19,-30,-22.22]){
    const c=JANUS_CANOPY.floor;
    sources.push({x:c.x,y:c.y-.23,z,aim:[c.x,0,z+1.1],angle:.72,color:new T.Color(0xe4deca),intensity:52,range:10});
  }
  for(const z of [-49.56,-46.58])sources.push({x:36.14,y:8.51,z,aim:[36,0,z],angle:.70,color:new T.Color(0xc9d9e3),intensity:69,range:13});
  for(const s of [...planJanusCeilingLights(AREAS),...JANUS_WORK_LAMPS,...JANUS_SERVICE_LIGHTS])registerCampaignFixture(root,{position:[s.x,s.y,s.z],color:s.color,size:[.40,.10,.25],kind:s.area==='couloir'||s.area==='archives'?'ceiling':'bulb'});
  const outside=[[-35,92,1],[9,92,-1],[30,56,1],[56,92,-1],[80,66,1],[92,50,-1]];
  function buildFixtures(obstacles){
    for(const l of [...dockDoorLights(),...quayWatchLights(),...quayWatchCabinLights(),...QUAY_WATCH_ACCESS.map(({p,Y})=>({x:p.x+.99,y:Y*.49+.17,z:p.z+1.27,aim:[p.x-.52,Y*.44,p.z-.81],intensity:17,range:4.7,angle:.59,color:0xffe6c6,area:"quai"}))])sources.push({...l,color:new T.Color(l.color)});
    stats.quayApron=renderQuayApron(M,{floorRect,quad,low});
    const lighting=renderJanusReferenceDetails(T,M,obstacles,{box,piece,cylinder,low});
    const {sources:fixtureSources,...meta}=lighting;stats.refModels=meta;sources.push(...fixtureSources);
    const wallLights=renderJanusWallPractical(T,M,piece);
    wallPracticals=wallLights.length;sources.push(...wallLights);for(const q of [...fixtureSources,...wallLights])registerCampaignFixture(root,{position:[q.x,q.y,q.z],color:q.color,size:[.28,.15,.28],kind:"bulb"});
    for(const s of [...logisticsLights(),...WORKSHOP_TASKS,...centrePassageLights(),...SAS_HD_LIGHTS,...janusSecurityLights(),...SECURITY_HD_LIGHTS,...janusHelixLights(),...helixConduitLights(),...GALLERY_PRACTICALS,...GALLERY_LINK_LIGHTS,...SUP_ROOM_LIGHTS,...COMMAND_LIGHTS,...SUP_HD_TASK_LIGHTS,...RELAY_BASE_LIGHTS,...RELAY_HD_LIGHTS,...EXFIL_PRACTICALS,...EXFIL_LANDING_LIGHTS])sources.push({...s,color:new T.Color(s.color),fixture:false});
    for(const [x,z,sign] of outside){
      const zz=z+sign*1.05,y=6.7,dockSide=z===92&&x>0;
      piece(M.concreteDark,x,0,z,.62,.18,.62);
      piece(M.agedSteel,x,.18,z,.46,.072,.46);
      for(const dx of [-.16,.16])for(const dz of [-.16,.16])piece(M.steel,x+dx,.244,z+dz,.052,.043,.052);
      cylinder(M.agedSteel,x,3.456,z,.112,6.42,{segments:10,r2:.082});
      piece(M.agedSteel,x,6.64,(z+zz)*.5,.15,.16,1.16);
      piece(M.dark,x,6.57,zz,.42,.13,.56);
      piece(M.steel,x,6.56,zz,.43,.045,.58);
      piece(M.ledWhite,x,6.54,zz,.29,.020,.41);registerCampaignFixture(root,{position:[x,6.54,zz],color:0xdde8f3,size:[.29,.020,.41],kind:"projector",aim:[x,0,zz+sign*3.4]});
      sources.push({x,y:y-.19,z:zz,color:new T.Color(0xdde8f3),intensity:dockSide?134:117,range:22,aim:dockSide?[x,2.65,95.3]:[x,0,zz+sign*3.4],angle:.65,fixture:false});
    }
  }

  const POOL = low ? 3 : 6, pool = Array.from({length:POOL},()=>{
    const l=new T.SpotLight(0xffffff,0,16,.68,.67,1.65);
    const fill=new T.PointLight(0xffffff,0,15,1.65);fill.visible=false;
    add(l,scene);add(fill,scene);scene.add(l.target);return {l,fill,s:null,level:0};
  });
  const rankLights=makeJanusLightRank(POOL);
  function updatePool(dt, e) {
    const zone=mood.stats().zone;
    const wanted=rankLights.update(sources,zone,e,dt);
    for (const slot of pool) { if (slot.s && !wanted.includes(slot.s)) slot.level = Math.max(0, slot.level - dt * 6); else if (slot.s) slot.level = Math.min(1, slot.level + dt * 5); if (slot.level <= 0) slot.s = null; }
    for (const s of wanted) if (!pool.some(p => p.s === s)) { const free = pool.find(p => !p.s); if (free) { free.s = s; free.level = 0; } }
    for(const slot of pool){
      const s=slot.s;slot.l.visible=!!s?.aim;slot.fill.visible=!!s&&!s.aim;
      if(!s){slot.l.intensity=slot.fill.intensity=0;continue;}
      const light=s.aim?slot.l:slot.fill;
      light.position.set(s.x,s.y-.035,s.z);
      if(s.aim){light.target.position.set(...s.aim);light.angle=s.angle??.72;}
      light.color.setHex(s.warmDock?s.color.getHex():janusFloorPractical(s.color.getHex()));light.distance=s.range;light.intensity=s.intensity*slot.level*mood.practical()*(s.aim?1:.59);
    }
    stats.lights = pool.filter(p => p.s).length;
  }

  // ---------- ORDRE tactical portals ----------
  const portals = [];
  function openPortal(x,y,z,{charge=3.2,hold=2.2}={}){
    const effect=createElectricPortal(T,{height:3.6,low,webgpu}),group=effect.group;
    group.position.set(x,y,z);add(group);
    const p={effect,group,age:0,charge,hold,closing:false};portals.push(p);return p;
  }
  function updatePortals(t,dt,eye){
    for(let i=portals.length-1;i>=0;i--){
      const p=portals[i];p.age+=dt;const end=p.charge+p.hold,closingAge=p.age>=end?p.age-end:null;
      if(closingAge!==null&&!p.closing){p.closing=true;onPortalClose(p.group.position);}
      if(eye)p.group.lookAt(eye.x,p.group.position.y,eye.z);
      p.effect.update(t,{age:p.age,closingAge});
      if(closingAge!==null&&closingAge>=PORTAL_CLOSE_SECONDS){p.effect.dispose();portals.splice(i,1);}
    }
  }




  let utilityKit;let operatorKit;let serverLooms,archiveBeams,supervisionMap,quayCameras,watchAccessArt,watchConsoles,augmentedGuards;
  return {
    root, M, sun, openPortal,
    dispose(){architecture?.dispose();residualKit?.dispose();utilityKit?.dispose();staticKit?.dispose();operatorKit?.dispose();hfPhoto.dispose();augmentedGuards?.dispose();watchConsoles?.dispose();watchAccessArt?.dispose();M.watchLadder.dispose();M.watchInterior.dispose();quayCameras?.dispose();supervisionMap?.dispose();archiveBeams?.dispose();archiveGrille.dispose();contactLighting?.dispose();mist?.dispose();cityMist?.dispose();specular?.dispose();quayMirror?.dispose();wetMicro.dispose();wetMetalNormal.dispose();refNewMats.forEach(m=>m.dispose());serviceGlass.dispose();localGlass.dispose();aegisDish?.dispose();M.relaySatin.dispose();M.commandSteel.dispose();M.commandDark.dispose();supervisionSide.dispose();securityFeeds.dispose();dockRadiance.dispose();neutralMaps.forEach(t=>t.dispose());technical.dispose();finishedFloors.splice(0).forEach(f=>f.dispose());labAlloy.dispose();workshop?.dispose();effects.core?.dispose();serverLooms?.dispose();serverLooms=null;}, get ready() { return Promise.all([photo.ready.then(()=>floorsToSync.forEach(f=>f.sync?.())), modelsReady,watchConsoles?.ready,augmentedGuards?.ready,aegisDish?.ready, glazingReady, skyReady,effects.core?.ready,workshop?.ready,operatorKit?.ready,utilityKit?.ready,staticReady,residualReady,architectureReady]).then(()=>{staticKit?.apply();residualKit?.apply();architecture?.apply(M);}); },
    build(obstacles) {
      obstacles=obstacles.filter(o=>!o.id?.startsWith('s8-'));
      const rooms=midChapterSpaces();
      serverLooms?.dispose();serverLooms=attachServerCableLooms(T,root,8,CABLE_LAYOUT,{compact:low,machines:true});
      stats.serviceRooms=renderMidChapter(T,root,{...rooms,furniture:[],doors:rooms.doors.map(d=>({...d,movingLeaves:true}))},{low,materials:M});buildServiceDoors();updateServiceDoors(0);
      stats.roomObjects=attachJanusRoomObjects(T,root,rooms,M);
      operatorKit?.dispose();operatorKit=attachN08OperatorEquipment(T,root,rooms,{low,fallback:stats.roomObjects});stats.roomObjects.blender=operatorKit.report;
      stats.architectureFinish=installWallFinish(T,root,obstacles,{low,style:'industrial',materials:{dark:M.dark,steel:M.steel,plate:M.plate}});
      stats.workshopHD=null;
      rainRoofQuery=makeJanusRainQuery(AREAS,8,[...weatherRoof,...rainCabinCovers(obstacles,HELIX_BUILDING)]);
      buildGrounds(obstacles); buildDecks(); buildWalls(obstacles);
      stats.quayEnclosure=renderQuayEnclosure(M,{box,piece,low});
      watchAccessArt?.dispose();watchAccessArt=renderWatchStairs(T,root,M,QUAY_WATCH_ACCESS,{piece,box,low});
      stats.watchAccess=watchAccessArt.stats;
      stats.watchInterior=QUAY_WATCH_ACCESS.map(a=>paintWatchInterior(M.watchInterior,a,{quad,floorRect,ceilRect,piece,low}));
      watchConsoles?.dispose();watchConsoles=mountWatchConsoles(T,root,M,QUAY_WATCH_ACCESS,{low});
      const guardRoster=janusGuardRoster(janusGuardPosts(QUAY_WATCH_ACCESS),QUAY_WATCH_ACCESS,
        {obstacles,traversal:CABLE_LAYOUT.createTraversal()},CABLE_LAYOUT.STAGES.map(s=>s.id));
      augmentedGuards?.dispose();augmentedGuards=attachJanusGuards(T,root,QUAY_WATCH_ACCESS,{low,...guardRoster});
      quayCameras?.dispose();quayCameras=attachQuayCameras(T,M,root,{piece,low});
      Object.assign(janusDepth,paintJanusDepth({low,obstacles,M,box,quad,piece,floorRect,enhanceEast:true})); for (const o of obstacles) dress(o); utilityKit?.dispose();utilityKit=attachN08UtilityEquipment(T,root,obstacles,{low});stats.utilityBlender=utilityKit.report;loadModels();
      workshop=attachJanusWorkshop(T,root,workshopProps,{low,fallback:fallbackModels});
      buildExfilShell({LIFT,M,box,quad,low});
      stats.links=renderJanusThresholds({doors:DOORS,FLOORS,M,piece,floorRect,low,customLiftLanding:true});
      stats.links.canopies=renderJanusCanopies(M,piece,box);
      stats.zoneFinish=renderJanusZoneFinish({AREAS,M,box,piece,floorRect,screenMaterial:displayMaterial,low});
      stats.logistics={...fixedLogistics,...renderJanusLogistics({obstacles,M,piece,box,floorRect,low})};
      stats.centrePassage=renderJanusCentrePassage({T,M,obstacles,piece,box,quad,floorRect,low});
      stats.sasHD=renderSasHD({T,M,add,piece,quad,floorRect,low});
      stats.relayApproach=renderRelayApproach({M,piece,floorRect,low});
      stats.relayHD=renderRelayHD({T,M,add,piece,quad,floorRect,low});
      stats.eastSkyline=renderVesperEastSkyline(cityM,eastTowers,piece,floorRect,low);
      stats.eastHardstanding=renderEastHardstanding(M,floorRect,piece);
      if(stats.workshopHD)stats.workshopHD.taskLights=renderWorkshopHDTaskLights(M,piece);
      stats.coreFinishHD={...renderCoreHallHD({M,obstacles,areas:AREAS,piece,quad}),
       cables:renderCoreCables({T,M,core:obstacles.find(o=>o.kind==='core'),piece,add,low})};
      stats.eastCorridor={...renderEastDropCeiling({T,M,add,piece,quad,low}),finishHD:renderEastHD({T,M,add,piece,quad,floorRect,low})};
      stats.exfilApproach=renderExfilApproach({M,piece,box,quad,floorRect,low});
      stats.exfilLanding=renderExfilLanding({LIFT,M,piece,floorRect,low});
      stats.commandChamber=renderCommandChamber({M,piece,box,quad,floorRect,low});
      supervisionMap?.dispose();supervisionMap=attachSupervisionMap(T,root,CHAMBER,low);
      stats.supervisionHD={...renderSupervisionHD({M,center:CHAMBER,piece,quad,cylinder,floorRect,low}),mapSegments:supervisionMap.segments};
      stats.supervisionSide=renderSupervisionAntechamber({M,piece,box,quad,floorRect,screens:supervisionSide.media,low});
      stats.galleryFinish=renderGalleryFitout({M,piece,floorRect,low});
      stats.galleryLinkHD=renderGalleryLinkHD({T,M,add,piece,quad,floorRect,low});
      stats.helixConduits=renderHelixConduits({T,M,add,piece,low});
      stats.helixFinish=renderJanusHelix({M,piece,floorRect,obstacles,low});
      stats.securityFinish=renderJanusSecurity({M,piece,floorRect,obstacles,low});
      stats.securityHD=renderSecurityHD({M,piece,quad,floorRect,feeds:securityFeeds.materials,areas:AREAS,low});
      stats.zoneFinish.securite=stats.securityHD.banks;
      stats.archiveHD=renderArchiveHD(T,M,obstacles.filter(o=>o.kind==='rack'&&o.look==='archive'),piece);
      archiveBeams?.dispose();archiveBeams=attachArchiveBeams(T,root,low);
      stats.archiveHD={...stats.archiveHD,lightVolumes:archiveBeams.count,triangles:archiveBeams.triangles};
      buildEffects(); buildDoors(); buildDevices(); buildSigns(); buildFixtures(obstacles);
      contactLighting?.dispose();mist?.dispose();
      contactLighting=attachJanusContacts(T,root,obstacles,low);
      mist=attachJanusBanks(T,root,low);
      cityMist?.dispose();cityMist=attachVesperLowMist(T,root,{low});
      specular?.dispose();specular=attachJanusSpecular(T,root,low);
      quayMirror?.dispose();quayMirror=attachQuayMirror(T,root,{low,webgpu,compact:compactMirror});
      neons.meshes(); neons.build(); flushGeometry(); flushPieces();
    },
    update(t, dt, eye, player) {
      const e = eye.position;architecture?.update(eye);
      const isOpen=id=>{const d=doors.get(id);return !!d&&(d.open>.015||d.state==='open'||d.state==='auto');};
      const portalState={south:isOpen('archives'),east:isOpen('galerie')};
      let activeRacks=0;
      for(const row of archiveRackGroups){
        row.group.visible=archiveRackVisible(e,row.bounds,portalState);
        if(row.group.visible)activeRacks+=row.n;
      }
      const grouped=!!archiveFullBatch&&activeRacks>0&&archiveRackGroups.every(row=>row.group.visible);
      if(archiveFullBatch)archiveFullBatch.visible=grouped;
      if(grouped)for(const row of archiveRackGroups)row.group.visible=false;
      staticVisibility.activeRacks=activeRacks;staticVisibility.archiveGrouped=grouped;
      mood.update(dt,e); augmentedGuards?.update(t,e); quayCameras?.update(t,e);supervisionMap?.update(t,mood.stats().zone); archiveBeams?.update(mood.stats().zone); specular?.update(mood.stats().zone,e); dockRunoff.update(t,e); rainWater.update(t); updatePool(dt, e); updateEffects(t, dt, e); updatePortals(t, dt, e); updateDevices(t, dt); if (player) updateDoors(dt, player);
      for (const f of animated) f(t, dt); signs.update(t);
    },
    stepGuardDefense(dt,t,ctx){augmentedGuards?.stepDefense(dt,t,ctx);},
    setGuardView(view){augmentedGuards?.setView(view);},
    guardBodies(){return augmentedGuards?.bodies()??[];},
    guardHitbox(a,b,max){return augmentedGuards?.hitbox(a,b,max);},
    neutralizeGuard(hit,bullet,time,random){return augmentedGuards?.impact(hit,bullet,time,random);},
    collectNeutralizedGuardParts(parts){return augmentedGuards?.collectNeutralized(parts)??0;},
    guardLootNear(player,blocked,parts){return augmentedGuards?.near(player,blocked,parts);},
    collectGuardParts(id,parts){return augmentedGuards?.collect(id,parts);},
    resetGuards(){augmentedGuards?.reset();},
    updateWatchAccess(states){watchAccessArt?.update(states);},
    needsQuayReflection(renderer,eye,t){return quayMirror?.willRender(renderer,eye,t)??false;},
    prepareQuayReflection(renderer,eye,t){
      const reflect=quayMirror?.render(renderer,scene,eye,t);
      specular?.update(mood.stats().zone,eye.position,reflect?.44:1);
    },
    setDoor(id, open) { const d = doors.get(id); if (d) d.state = open ? 'open' : 'closed'; const service=serviceDoors.get(id);if(service){service.opened=!!open;if(!open)updateServiceDoors(0);} },
    adapt() { learnt.level=1; },
    markDone(id, isDone = true) { const d = devices.get(id); if (d) d.done = isDone; if(id==='surveillance'){securityFeeds.setOffline(isDone);quayCameras?.setOffline(isDone);watchConsoles?.setOffline(isDone);augmentedGuards?.setOffline(isDone);} },
    setAvailable(list) { const set = new Set(list); for (const [id, d] of devices) d.available = set.has(id); },
    stats() { return { ...stats,architecture:architecture?.report||null,residualAuthored:residualKit?.report||null,staticAuthored:staticKit?.report||null,quayCameras:quayCameras?.stats(),watchConsoles:watchConsoles?.stats(),augmentedGuards:augmentedGuards?.stats(),staticVisibility:{...staticVisibility,rain:effects.rain?.visible??0,roofClipped:effects.rain?.roofClipped??0,roof:effects.rain?.roofAt.stats()},cityMist:cityMist?.stats(),quayMirror:quayMirror?.stats(),referenceFinish:{...stats.refModels,...specular?.stats()},mood:{...mood.stats(),contacts:contactLighting?.count??0,mist:mist?.count??0,wallPracticals},aegisDish:aegisDish?.stats(),vesperGlass:serviceGlass.facts(),technicalFloor:technical.stats(),workshop:workshop?.stats(),janusCore:effects.core?.stats(),serverCables:serverLooms?.stats, drainRunoff:dockRunoff.stats(),janusDepth:{...janusDepth}, floors:JANUS_FLOOR_REPORT, adaptationSignal:'console de supervision', adaptationPulse:+learnt.level.toFixed(2), photo: photo.stats(),hfPhoto:hfPhoto.stats(), neons: neons.stats(), portals: portals.length, signs: signs.stats().signs, doors: Object.fromEntries([...doors].map(([k, v]) => [k, +v.open.toFixed(2)])) }; }
  };
}
