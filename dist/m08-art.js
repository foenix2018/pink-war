import {createTechnicalFloorKit,isTechnicalRoom} from './campaign-technical-floor.js?v=1';
import {createJanusLabMetal,planJanusLabDeck,notchJanusPaving,renderJanusLabInlays,renderJanusLabJunctionPlates} from './m08-laboratory-floor.js?v=plaques-2';
import {partitionJanusDeck,cutJanusRect,renderJanusThresholds,renderJanusCanopies,janusRainShelterAt,JANUS_CANOPY} from './m08-junctions.js?v=2';
import {attachJanusWorkshop} from './m08-workshop-machines.js?v=2';
import {JANUS_SERVICE_LIGHTS,JANUS_WORK_LAMPS,janusServiceAim,planJanusCeilingLights,renderJanusZoneFinish,mountJanusFloor} from './m08-zone-finish.js?v=5';
import {attachJanusInterconnectionCore} from './m08-core.js?v=1';
import {refreshDoto} from './doto-canvas.js';
import {midRailParts} from './mid-campaign-cover-shapes.js';
import * as CABLE_LAYOUT from './m08-layout.js?v=janus-links-1';
import {attachServerCableLooms} from './server-cable-looms.js';
import {attachJanusRoomObjects} from './m08-room-objects.js';
import {attachDockRunoff,QUAI_DRAINS} from './m08-dock-runoff.js';
import {attachM08CommandCrown} from './m08-janus-command-crown.js';
import {m08QuayFootingProfile,renderM08QuayFooting} from './m08-quay-footings.js';
import {renderM08InterconnectionCovers} from './m08-interconnection-covers.js';
import {renderM08ServiceRoofs} from './m08-workshop-archive-roofs.js';
import {renderM08HelixEnvelope} from './m08-helix-envelope.js';
import {createM08SupervisionDisplays,paintM08SupervisionAtlas} from './m08-supervision-display.js';
import {applyExteriorAtmosphere} from './campaign-exterior-profiles.js?v=1';
import {buildExfilShell} from './m08-exfil-shell.js';
import {installJanusSky,paintJanusDepth} from './m08-janus-depth.js';
import {JANUS_FLOORS,JANUS_FLOOR_REPORT,floorSeams,rainPoolOutline} from './m08-floor-finishes.js';
import {renderMidChapter} from './mid-chapter-spaces.js';
import {createObjectiveStation} from './physical-objectives.js';
import {installWallFinish} from './architecture-finish.js';
import {createFreightTruck} from './freight-truck-detail.js';
import {createCargoContainer} from './m03-industrial-models.js';
import { createChapterHorizon, extendPaving } from './chapter-horizon.js?v=massifs-campagne-1';
import {createWorldEffects} from './webgpu-world-fx.js?v=pw-water-2';
import {createPhotoResponse} from './world-material-response.js';
import {createFPSChapter} from './fps-environments.js';
import {createElectricPortal,PORTAL_CLOSE_SECONDS} from './electric-portal.js';
import {createFloorRampHardware} from './stair-hardware.js';
import {createIndustrialDoor} from './industrial-door.js';
import {createModernSwitch} from './modern-switch.js';
import {createLevelNeons} from './level-neons.js';
// CHAPITRE 08 dressing: the JANUS / HELIX industrial complex of Vesper at night, from the level design map. Wet
// asphalt and steel, magenta neon of JANUS, cyan of the HELIX servers, sodium lamps on the dock. The centrepieces are
// Blender models (tools/blender/m08_assets.py): the JANUS tower and its glowing core, the round supervision chamber,
// the AEGIS dish, the HELIX archive racks, the assembly arms, the JANUS semi-trailers, the roof coolers. Around them:
// the HELIX building with its lit floors, the lift shaft, catwalks, rain, a city skyline and searchlights.
import { AREAS, DOORS, INTERACTIONS, OBJECTIVE_STATIONS, FLOORS, HEIGHTS, TOWER, CHAMBER, HELIX_BUILDING, LIFT, midChapterSpaces, janusServiceDoors, JANUS_DOOR_TRAVEL } from './m08-layout.js?v=janus-links-1';
import { createSignage } from './signage.js';
import {M08_ROUTE_PLATES,JANUS_FACADE_PLATE,M08_LIFT_WAYFINDING,m08ReaderArrow} from './m08-route-plates.js';
import {janusRoofBands,renderJanusOverhead,renderJanusWallLiners} from './m08-joint-roofs.js';
import { createFunctionalProp } from './functional-props.js';
import { softCube, splitPieces } from './soft-pieces.js';
import { loadBlenderModels } from './blender-models.js';

const TAU = Math.PI * 2;
const seeded = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
function canvasTexture(T, w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

export function createM08Art(T, scene, { quality = 'normal', webgpu=false, onPortalClose=()=>{}, accent = 0xff6fb4 } = {}) {
  const low = quality === 'low', rng = seeded(606);
  const rainWater=createWorldEffects(T,{webgpu,low});
  const root = new T.Group(); root.name = 'M08 / Les ordres de JANUS'; scene.add(root);
  const dockRunoff=attachDockRunoff(T,root,{low});
  let fpsChapter=null;
  const animated = [], stats = { meshes: 0, instances: 0, lights: 0 };
  const add = (o, parent = root) => { parent.add(o); stats.meshes++; return o; };

  // ---------- Night over Vesper: wet haze lit from below by the city, magenta and cyan ----------
  scene.background = new T.Color(0x07060d);
  scene.fog = new T.FogExp2(0x1a1024, low ? .0105 : .0085);applyExteriorAtmosphere(T,scene,8);
  // Blue-grey storm bounce keeps the undersides of equipment readable without
  // changing the sky, the directional moon or the scene exposure.
  const sky = new T.HemisphereLight(0xa6b8cf, 0x51484f, 1.53);
  scene.add(sky);scene.add(new T.AmbientLight(0x6a7d8d,.51));
  const sun = new T.DirectionalLight(0xc5d7fa, 1.8); sun.position.set(60, 90, -40); scene.add(sun);   // moonlight through the clouds
  stats.horizon=createChapterHorizon(T,scene,{chapter:8,low,webgpu}).stats();

  // ---------- Materials ----------
  const loader = new T.TextureLoader(),photo=createPhotoResponse(T,{low});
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
    graphite: tiled(CC('rusty_painted_metal'),0x51545b,.78,.32,1.6), aegis: tiled(CC('rusty_painted_metal'),0x82919a,.76,.32,1.6), glass: std(0x9a8a7a, .1, .5, { transparent: true, opacity: .25 }),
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
  function flushPieces() {
    const mat = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
    for (const [m, all] of pieces) for (const [geo, list] of softSplit(all)) { const mesh = new T.InstancedMesh(geo, m, list.length); list.forEach(([x, y, z, sx, sy, sz, ry], i) => mesh.setMatrixAt(i, mat.compose(p.set(x, y + sy / 2, z), q.setFromEuler(e.set(0, ry, 0)), s.set(sx, sy, sz))));
      mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); mesh.receiveShadow = true; add(mesh); stats.instances += list.length; }
    pieces.clear();
  }
  const cylinder = (m, x, y, z, r, h, { segments = 20, r2 = r, axis = 'y' } = {}) => { const c = new T.Mesh(new T.CylinderGeometry(r2, r, h, segments), m); c.position.set(x, y, z); if (axis === 'x') c.rotation.z = Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2; return add(c); };

  // ---------- Night materials ----------
  M.wet = std(0x6a6474, .26, .3, { map: tex(CC('vesper-asphalt')) }); M.wet.userData.tile = 4;
  M.concreteDark = tiled(L9('concrete_wall_006'), 0x7a7482, .88, .05, 3);
  M.panel = tiled(L9('metal_plate'), 0x8a8494, .45, .6, 2.5);
  M.window = new T.MeshBasicMaterial({ color: 0x9fc8ff, toneMapped: false, transparent: true, opacity: .55 });
  M.windowPink = new T.MeshBasicMaterial({ color: 0xff7ad0, toneMapped: false, transparent: true, opacity: .6 });
  M.screen = glow(0x3aa0ff); M.ledPink = M.ledMagenta; M.paintGrey = M.aegis; M.rubber = M.black; M.concrete = M.concreteDark;

  // ---------- Grounds, roofs ----------
  M.courtAsphalt=tiled(CC('asphalt_03'),0x777e87,.66,.01,8);
  M.quayConcrete=tiled(CC('concrete_floor'),0x979a9f,.88,.01,8.7);
  M.walkConcrete=tiled(CC('concrete_floor'),0x90989e,.87,.01,8.7);
  M.resin=tiled(CC('concrete_floor'),0x8b959e,.79,.015,8.7);
  M.agedSteel=tiled(L9('metal_plate'),0x6c808b,.56,.47,4.6);
  const labAlloy=createJanusLabMetal(T,{low});
  M.coreDeck=labAlloy.metal;
  M.routeGray=std(0x9ba6a8,.79,.09);
  M.routeCool=std(0x62909e,.77,.13);
  M.routeAmber=std(0x9a8358,.82,.04);
  M.wallJanus=tiled(L9('concrete_wall_006'),0x7d8b91,.86,.04,5.3);
  M.archiveDeck=tiled(L9('metal_plate'),0x889398,.71,.42,5.9);
  M.controlTile=tiled(CC('concrete_floor'),0x8e979e,.81,.045,8.7);
  M.roofMembrane=tiled(CC('asphalt_03'),0x555d68,.86,0,2.6);
  M.grout=std(0x50565c,.91,0);
  M.deckJoint=std(0x4c5560,.86,.20);
  M.joinStone=tiled(CC('concrete_floor'),0x8c9399,.84,.025,8.7);
  M.joinSteel=std(0x57646d,.61,.58);
  M.joinSeal=std(0x353d43,.88,.13);
  const technical=createTechnicalFloorKit(T,root,{low});
  const finishedFloors=[];
  function buildGrounds() {
    const lab=AREAS.find(a=>a.id==='centre');
    const paving=extendPaving(T,M.wet,{radius:340,tile:M.wet.userData.tile,low,y:-.01,drop:.48});
    add(notchJanusPaving(T,paving,lab));
    const deck=partitionJanusDeck(AREAS,DOORS),labDeck=planJanusLabDeck(lab,deck.spine);
    finishedFloors.push(mountJanusFloor(T,root,lab,labAlloy.vent,low,labDeck.bed,{height:-.012}));
    finishedFloors.push(mountJanusFloor(T,root,{id:'spine',x1:-108,x2:108,z1:-108,z2:108},M.joinStone,low,labDeck.outside));
    for (const a of AREAS) {
      const finish=JANUS_FLOORS[a.id];
      if(a.id!=='centre'&&isTechnicalRoom('08',a.id)){
        technical.add(a.id,a,{y:.008,exclusions:deck.spine,details:a.id==='archives'});
      }else finishedFloors.push(mountJanusFloor(T,root,a,M[finish.material],low,a.id==='centre'?labDeck.metal:deck.rooms[a.id]));
      const joint=finish.surface==='metal'?M.deckJoint:M.grout;
      for(const [x1,x2,z1,z2] of (isTechnicalRoom('08',a.id)?[]:floorSeams(a,finish))){
        let parts=[{x1,x2,z1,z2}];
        for(const cut of deck.spine)parts=parts.flatMap(r=>cutJanusRect(r,cut));
        for(const t of parts)floorRect(joint,t.x1,t.x2,t.z1,t.z2,.0075);
      }
      for(const {from,to} of janusRoofBands(a))ceilRect(M.corrugated,a.x1,a.x2,from,to,a.roof);
    }
    stats.serviceRoofs=renderM08ServiceRoofs(AREAS,M,{quad,box});
    stats.interconnectionCovers=renderM08InterconnectionCovers(AREAS,M,quad);
    stats.overhead=renderJanusOverhead({AREAS,CHAMBER,LIFT,M,piece,low});
    stats.wallLiners=renderJanusWallLiners({M,piece,low});
    // Irregular rain pooling, paint at the dock and a flush service drain at the core.
    const openAreas=AREAS.filter(a=>!a.roof),puddlesPerArea=low?6:14;
    const water=rainWater.water({puddle:true,color:0x131325,skyColor:0x8984b0,flow:.4,opacity:.56});
    const puddleGeo=new T.ShapeGeometry(new T.Shape(rainPoolOutline().map(([x,z])=>new T.Vector2(x,z))));
    const puddleUv=puddleGeo.attributes.uv;for(let i=0;i<puddleUv.count;i++)puddleUv.setXY(i,.5+.49*puddleUv.getX(i),.5+.49*puddleUv.getY(i));
    const puddles=new T.InstancedMesh(puddleGeo.rotateX(-Math.PI/2),water,openAreas.length*puddlesPerArea);
    const pose=new T.Object3D();
    let index=0;
    for(const a of openAreas)for(let k=0;k<puddlesPerArea;k++){
      const x=a.x1+3+rng()*(a.x2-a.x1-6),z=a.z1+3+rng()*(a.z2-a.z1-6),radius=1+rng()*3;
      pose.position.set(x,.025,z);
      pose.scale.set(radius,1,radius*(1+rng())*.5);
      pose.rotation.y=rng()*TAU;pose.updateMatrix();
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
      if (f.ramp) { createFloorRampHardware(T, root, { ...f, z1: f.start }, { low, materials: { steel: M.steel, dark: M.dark, tread: M.grid } }); continue; }
      box(M.grid, f.x1, f.x2, f.height - .16, f.height, f.z1, f.z2, { skip: [] }); box(M.yellow, f.x1, f.x2, f.height - .3, f.height - .16, f.z1, f.z2, { skip: ['top', 'bottom'] });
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
  const WALL = { panel: M.panel, 'janus-infill':M.wallJanus, glass: M.glass, tower: M.concreteDark, chamber: null };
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
      box(WALL[o.look] || M.concreteDark, x1, x2, 0, o.height, z1, z2);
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
  const supervisionAlarm=std(0x4c2430,.64,.15,{emissive:0xef2448,emissiveIntensity:0});
  const displaySize=low?384:512;
  const displayTexture=canvasTexture(T,displaySize,displaySize,(c,w)=>paintM08SupervisionAtlas(c,w));
  void refreshDoto(()=>{paintM08SupervisionAtlas(displayTexture.image.getContext('2d'),displaySize);displayTexture.needsUpdate=true;});
  const displayMaterial=new T.MeshBasicMaterial({map:displayTexture,toneMapped:false});
  const displayBack=std(0x111f28,.70,.18);

  const soft = (m, x, y, z, sx, sy, sz, ry = 0, parent = root) => { const o = new T.Mesh(softCube(T), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.y = ry; parent.add(o); stats.meshes++; return o; };
  const deferred = [],workshopProps=[]; let modelsReady = Promise.resolve(),workshop;
  const BLENDER = { truck: 'truck', rack: 'rack', cooling: 'cooling', dish: 'dish' };
  function fallbackModels(list) {
    for(const o of list){
      const w=o.hx*2,d=o.hz*2,h=o.height,along=w>=d;
      let p;
      if(o.kind==='truck'){p=createFreightTruck(T,{length:Math.max(w,d),width:Math.min(w,d),low,M});p.rotation.y=along?0:Math.PI/2;}
      else if(o.kind==='robot-arm'||o.kind==='dish'){
        // Articulated mechanical fallback, not a solid volume.
        p=new T.Group();const mat=M.steel,base=new T.Mesh(new T.CylinderGeometry(Math.min(w,d)*.36,Math.min(w,d)*.42,h*.12,12),M.dark);base.position.y=h*.06;p.add(base);
        const arm=new T.Mesh(new T.CylinderGeometry(Math.min(w,d)*.09,Math.min(w,d)*.12,h*.60,10),mat);arm.position.y=h*.39;arm.rotation.z=.16;p.add(arm);
        const joint=new T.Mesh(new T.SphereGeometry(Math.min(w,d)*.13,10,8),M.graphite);joint.position.set(-h*.046,h*.68,0);p.add(joint);
        if(o.kind==='dish'){const dish=new T.Mesh(new T.SphereGeometry(Math.min(w,d)*.37,16,8,0,Math.PI*2,0,Math.PI*.35),M.steel);dish.rotation.z=Math.PI*.78;dish.position.y=h*.75;p.add(dish);}
        else{const boom=new T.Mesh(new T.CylinderGeometry(Math.min(w,d)*.075,Math.min(w,d)*.10,h*.32,10),mat);boom.rotation.z=-Math.PI*.32;boom.position.set(h*.095,h*.79,0);p.add(boom);}
      }else{p=createFunctionalProp(T,o.kind==='rack'?'rack':'generator',{w,d,h,low,M});}
      p.position.set(o.x,o.y||0,o.z);add(p);
    }
  }
  function dress(o) {
    if (o.kind === 'fps-cover') return;
    if (o.kind === 'assembly')workshopProps.push(o);
    if (o.kind === 'robot-arm'){workshopProps.push(o);return;}
    const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz, w = o.hx * 2, d = o.hz * 2, h = o.height;
    if (BLENDER[o.kind]) {
      deferred.push(o);
      if(o.kind==='dish'){
        // Screen-visible inspection panels around the existing Blender pedestal.
        const y=o.y||0;
        for(const [side,q] of [[1,-1],[-1,1]]){
          const z=o.z+side*2.035;
          piece(M.graphite,o.x+q*.50,y+.09,z,1.25,.27,.15);
          piece(M.steel,o.x+q*.50,y+.352,z,1.30,.055,.20);
          for(let i=0;i<4;i++)piece(M.steel,o.x+q*.5+(i-1.5)*.24,y+.19,z+side*.082,.13,.024,.021);
        }
        for(const x of [o.x-1.06,o.x+1.06]){
          piece(M.steel,x,y+.002,o.z,.079,.011,d);
          piece(M.yellow,x,y+.008,o.z+1.81,.20,.012,.29);
        }
      }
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
        // Door panel and handle stay within the end wall.
        piece(M.dark,x1+w*.17,.13,z2-.04,w*.22,top-.13,.04);
        piece(M.steel,x1+w*.23,.92,z2-.015,.055,.15,.022);
        break;}
      case 'crates': case 'pallets': {const p=createFunctionalProp(T,'crate-stack',{w,d,h,low,M});p.position.set(o.x,0,o.z);add(p);break;}
      case 'barrier': {const p=createFunctionalProp(T,'security-barricade',{w,d,h,low,M:{...M,paintedMetal:M.yellow}});p.position.set(o.x,0,o.z);add(p);break;}
      case 'container': {const along=w>=d,p=createCargoContainer(T,{length:Math.max(w,d)-.24,width:Math.min(w,d)-.14,height:h,low,M:{...M,galva:M.steel},body:M.rust});p.rotation.y=along?0:Math.PI/2;p.position.set(o.x,0,o.z);add(p);break;}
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
        for(const x of [x1+.1,x2-.1]){
          piece(M.panel,x,.26,o.z,.16,roof-.26,d-.24);
          piece(M.graphite,x,sill+.13,o.z,.17,.76,1.74);
          piece(M.glass,x,sill+.20,o.z,.19,.61,1.60);
        }
        // Side access door, counter hatch, speaker grille, gutters and weatherproof fixture.
        piece(M.graphite,x2-.015,.23,o.z+1.10,.035,2.06,1.04);
        piece(M.steel,x2-.023,1.01,o.z+.80,.065,.09,.16);
        piece(M.steel,o.x,sill-.02,z1+.18,1.57,.12,.36);
        piece(M.graphite,o.x+.96,1.24,z1+.023,.20,.23,.09);
        for(let i=0;i<5;i++)piece(M.steel,o.x+.96,1.265+i*.032,z1+.015,.13,.012,.08);
        piece(M.dark,o.x,roof,o.z,w,.20,d);
        for(const z of [z1+.08,z2-.08])piece(M.steel,o.x,h-.12,z,w,.09,.16);
        piece(M.graphite,o.x,header+.01,z1+.19,1.60,.14,.32);
        piece(M.ledWhite,o.x,header-.02,z1+.19,1.43,.04,.16);
        break;}
      case 'bay-dock': {
        // Receiving apron with articulated loading gates and bumpers, not freestanding slabs.
        box(M.concreteDark,x1,x2,0,h,z1,z2);
        piece(M.yellow,o.x,h-.025,z1+.10,w,.027,.20);
        const bays=Math.floor(w/8), span=w/bays, back=z2-.28, front=z1+.20;
        for(let i=0;i<bays;i++){
          const x=x1+(i+.5)*span, opening=3.45;
          piece(M.plate,x,h,back,opening,3.54,.14);
          for(let slat=0;slat<(low?7:13);slat++){
            const rowH=3.54/(low?7:13);
            piece(M.steel,x,h+slat*rowH+rowH*.20,back-.08,opening-.08,.035,.075);
          }
          for(const sign of [-1,1]){
            const side=x+sign*(opening/2+.18);
            piece(M.graphite,side,h-.10,back,.31,3.96,.29);
            piece(M.steel,side,h+.02,front,.20,3.76,.24);
            piece(M.graphite,side,h-.02,front,.38,.16,.40);
            piece(M.dark,x+sign*1.28,h-.61,z1+.04,.29,.55,.13);
            piece(M.yellow,side,h+.25,front,.23,.59,.27);
          }
          piece(M.graphite,x,h+3.68,o.z,opening+.66,.29,d-.24);
          piece(M.panel,x,h+3.97,o.z,opening+.70,.12,d-.19);
          piece(M.steel,x,h+3.75,front,opening+.56,.16,.23);
          piece(M.ledWhite,x,h+3.70,front+.18,1.44,.055,.16);
          piece(M.dark,x,h-.025,z1+.67,2.96,.026,1.20);
          for(const sign of [-1,1])piece(M.yellow,x+sign*1.55,h-.020,z1+.61,.075,.025,1.02);
        }
        break;}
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
        for(let x=x1+.35;x<x2-.2;x+=low?.48:.32)cylinder(M.steel,x,.94,o.z,.105,d-.39,{segments:low?8:12,axis:'z'});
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
        for(let x=x1+3;x<x2-2;x+=6){
          piece(M.plate,x,1.045,o.z,1.6,.08,1.25);
          for(const q of [-1,1])piece(M.graphite,x+q*.55,1.125,o.z,.20,.075,1.1);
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
      case 'forklift': {const along=w>=d,p=createFunctionalProp(T,'forklift',{w:Math.max(w,d),d:Math.min(w,d),h,low,M});p.rotation.y=along?0:Math.PI/2;p.position.set(o.x,0,o.z);add(p);break;}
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
        // Flush cable-tray plates along the radial service runs; no new collider.
        for(let i=0;i<5;i++){
          const z=-d*.56-i*.61;
          part(M.coreDeck,0,.007,z,.38,.012,.57);
          for(const q of [-1,1])part(M.steel,q*.156,.020,z,.048,.009,.54);
        }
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
            piece(M.dark,sx,h*.82,o.z-d*.19,wide*.44,h*.166,.086);
            piece(M.screen,sx,h*.849,o.z-d*.145,wide*.379,h*.109,.014);
            piece(M.ledBlue,sx+wide*.157,h*.823,o.z-d*.143,.028,.012,.014);
          }
          piece(M.dark,x-wide*.35,h*.23,o.z+d*.22,wide*.25,h*.40,d*.31);
          for(let i=0;i<(low?3:6);i++)piece(M.plate,x-wide*.35,h*.40+i*.042,o.z+d*.383,wide*.17,.014,.026);
        }
        break;}
      case 'drone-rack': {
        // Frames and articulated quadrotor silhouettes instead of solid boxes.
        for(const dx of [-w*.43,w*.43])for(const dz of [-d*.46,d*.46])piece(M.steel,o.x+dx,0,o.z+dz,.09,h,.09);
        for(let k=0;k<3;k++){
          const y=.1+k*h/3;piece(M.steel,o.x,y,o.z,w,.06,d);
          for(let j=0;j<3;j++){
            const z=z1+(j+.5)*d/3,x=o.x,cy=y+.25;
            const g=new T.Group();g.position.set(x,cy,z);add(g);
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
    // Preserve the solid gameplay envelope. The outer skin is now a separately constructed facade.
    box(M.concreteDark,x1+.22,x2-.22,0,h,z1+.22,z2-.22);
    const face=(along,fixed,lo,hi,side)=>{
      const length=hi-lo,count=Math.max(2,Math.ceil(length/4.2)),step=length/count,at=(mat,u,y,span,height,depth,offset=0)=>{
        const pos=fixed+side*offset;
        piece(mat,along?u:pos,y,along?pos:u,along?span:depth,height,along?depth:span);
      };
      at(M.plate,(lo+hi)/2,0,length,2.8,.20,-.10);
      for(let y=3;y<h-2;y+=4){
        for(let i=0;i<count;i++){
          const u=lo+(i+.5)*step;
          at(M.dark,u,y,step-.12,1.38,.045,-.11);
          at((i+Math.floor(y/4))%5===0?M.windowPink:M.window,u,y+.10,step-.34,1.08,.04,-.075);
          at(M.steel,u-step/2+.08,y,.11,1.42,.16,-.02);
          at(M.steel,u,y-.06,step-.06,.10,.19,0);
          at(M.plate,u,y+1.40,step-.10,Math.min(2.48,h-y-1.4),.18,-.08);
        }
        at(M.dark,(lo+hi)/2,y+1.35,length,.15,.18,.02);
      }
      at(M.steel,(lo+hi)/2,h-.27,length,.27,.27,-.03);
    };
    face(true,z1,x1,x2,-1);face(true,z2,x1,x2,1);face(false,x1,z1,z2,-1);face(false,x2,z1,z2,1);
    for(const x of [x1+.11,x2-.11])for(const z of [z1+.11,z2-.11])piece(M.steel,x,0,z,.24,h,.24);
    piece(M.ledMagenta, (x1 + x2) / 2, h, z2 + .1, x2 - x1, .1, .1); piece(M.ledMagenta, x1 - .1, h, (z1 + z2) / 2, .1, .1, z2 - z1);
    stats.helixEnvelope=renderM08HelixEnvelope(HELIX_BUILDING,M,{quad,box,piece,low,withCommandCrown:true});
    stats.commandCrown=attachM08CommandCrown(T,root,HELIX_BUILDING,M,{low});
    for (const [x, z] of [[54, -20], [68, -20], [54, 0], [68, 0], [54, 20], [68, 20]]) deferred.push({ kind: 'cooling', x, z, y: h, yaw: 0, hx: 3, hz: 3, height: 3 });
  }

  // ---------- Effects: rain, searchlights from the tower, patrolling drones, the city skyline ----------
  function buildEffects() {
    // Rain: streaks recycled in a box around the eye.
    const N = low ? 700 : 1800, pos = new Float32Array(N * 6), seeds = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { seeds[i * 3] = rng() * 40 - 20; seeds[i * 3 + 1] = rng() * 24; seeds[i * 3 + 2] = rng() * 40 - 20; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const rain = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0x9aa8c8, transparent: true, opacity: .32, depthWrite: false })); rain.frustumCulled = false; add(rain);
    effects.rain = { rain, pos, seeds, N, roofs:AREAS.filter(a=>a.roof) };
    // Two searchlights sweeping from the top of the tower.
    for (let k = 0; k < 2; k++) { const cone = new T.Mesh(new T.ConeGeometry(14, 120, 24, 1, true), additive(k ? 0x9fd8ff : 0xffb0e0, .05)); cone.geometry.translate(0, -60, 0); cone.position.set(TOWER.x, 76, TOWER.z); add(cone); effects.searchlights.push(cone); }
    // Drones patrolling the security room and the dock.
    for (const [cx, cz, r, y, sp] of [[-70, -18, 10, 6, .4], [-62, -26, 7, 5, -.55], [40, 70, 18, 11, .25]]) {
      const g = new T.Group(); soft(M.graphite, 0, 0, 0, .9, .3, .9, 0, g); for (const s of [-1, 1]) for (const t of [-1, 1]) soft(M.dark, s * .6, .05, t * .6, .5, .05, .5, 0, g);
      const eye = new T.Mesh(new T.SphereGeometry(.1, 8, 6), M.ledRed); eye.position.set(0, -.1, .46); g.add(eye); const beam = new T.Mesh(new T.ConeGeometry(1.4, 5, 16, 1, true), additive(0xff3b4e, .06)); beam.geometry.translate(0, -2.5, 0); beam.position.y = -.2; g.add(beam);
      add(g); effects.drones.push({ g, cx, cz, r, y, sp });
    }
  }
  function updateEffects(t, dt, eye) {
    effects.core?.update(t);
    effects.searchlights.forEach((s, k) => { s.rotation.set(.55 + .12 * Math.sin(t * .3 + k), t * (.22 + k * .07) + k * Math.PI, 0, 'YXZ'); });
    for (const d of effects.drones) { const a = t * d.sp; d.g.position.set(d.cx + Math.cos(a) * d.r, d.y + Math.sin(t * 1.7 + d.cx) * .3, d.cz + Math.sin(a) * d.r); d.g.rotation.y = -a; }
    const R = effects.rain; if (R && eye) {
      const {pos,seeds,roofs}=R;
      for(let i=0;i<R.N;i++){
        const j=i*3,k=i*6;
        let y=seeds[j+1]-dt*22;if(y<0)y+=24;seeds[j+1]=y;
        const x=eye.x+seeds[j],z=eye.z+seeds[j+2],lower=eye.y-4+y,end=lower+.9;
        const roof=janusRainShelterAt(roofs,x,z);
        const start=Math.min(end,Math.max(lower,roof+.029));
        pos[k]=x+(.05/.9)*(start-lower);pos[k+1]=start;pos[k+2]=z;
        pos[k+3]=x+.05;pos[k+4]=end;pos[k+5]=z;
      }
      R.rain.geometry.attributes.position.needsUpdate = true;
    }
    learnt.level=Math.max(0,learnt.level-dt*.20);
    supervisionAlarm.emissiveIntensity=learnt.level*(.9+(.5+.5*Math.sin(t*12))*1.4);
  }
  // ---------- Blender centrepieces ----------
  function loadModels() {
    const list = deferred.splice(0);
    modelsReady = loadBlenderModels(T, { files: { tower: 'janus_tower', ring: 'supervision_ring', dish: 'dish', rack: 'server_rack', truck: 'semi_truck', cooling: 'cooling_unit' }, M:{...M,screen:displayBack}, base: './assets/m08/models/', low }).then(lib => {
      lib.place('tower', [{ x: TOWER.x, z: TOWER.z, yaw: 0 }], root); const ring=lib.place('ring', [{ x: CHAMBER.x, z: CHAMBER.z, yaw: 0 }], root);
      if(ring)createM08SupervisionDisplays(T,root,CHAMBER,displayMaterial,'outer');
      for (const [kind, key] of Object.entries(BLENDER)) lib.place(key, list.filter(o => o.kind === kind).map(o => ({ x: o.x, y: o.y || 0, z: o.z, yaw: o.yaw || 0 })), root);
      stats.blender = lib.stats;
    }).catch(error => { console.warn('M08 / modèles Blender indisponibles, volumes de repli', error); fallbackModels(list); flushGeometry(); });
  }
  // ---------- Doors ----------
  const doors = new Map();
  function buildDoors() {
    for(const d of DOORS){
      const model=createIndustrialDoor(T,root,d,{low,materials:{paint:d.style==='hazard'?M.yellow:M.plate,steel:M.steel,dark:M.dark,glass:M.glass}});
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
          o.receiveShadow=true;o.castShadow=!low;leaf.add(o);
        };
        part(M.plate,0,h/2+.025,0,w,h,.155);
        for(const y of [.23,h-.19])part(M.steel,0,y,0,w+.006,.09,.158);
        for(const q of [-1,1]){
          part(M.dark,0,h*.66,q*.087,w*.64,.21,.019);
          part(M.glass,0,h*.66,q*.101,w*.58,.15,.014);
          part(M.yellow,-sign*(w*.5-.07),.80,q*.092,.083,.32,.022);
        }
      }
      serviceDoors.set(d.id,{d,leaves,progress:0,opened:false});
    }
  }
  function updateServiceDoors(dt){
    for(const e of serviceDoors.values()){
      e.progress=e.opened?Math.min(1,e.progress+dt/JANUS_DOOR_TRAVEL):0;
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
    signs.mounted(['AEGIS','RELAIS DE TOIT'], {color:'#9fd8ff',color2:'#e5e9f2',w:1.04,h:.17,x:89.50,y:HEIGHTS.toit+.265,z:-85.872,yaw:0});
  }
  // ---------- Light pool ----------
  const sources = [
    ...[-1,1].map(s=>({x:LIFT.x+s*2.85,y:4.85,z:LIFT.z-LIFT.hz-2.80,color:new T.Color(0xffd5a5),intensity:9,range:8,fixture:false})),
    {x:12,y:2.55,z:61.94,color:new T.Color(0xffdfb8),intensity:19,range:9,fixture:false},
    ...Array.from({length:7},(_,i)=>({x:(i+.5)*60/7,y:5.21,z:94.83,color:new T.Color(0xffd5a5),intensity:24,range:10,fixture:false}))
  ];
  for(const s of planJanusCeilingLights(AREAS))
    sources.push({...s,aim:s.diffuse?null:[s.x,0,s.z],angle:.70,indoor:true,fixture:false,color:new T.Color(s.color)});
  for(const s of JANUS_WORK_LAMPS)
    sources.push({...s,aim:[s.x,1.15,s.z+.72],angle:.63,indoor:true,fixture:false,color:new T.Color(s.color)});
  for(const s of JANUS_SERVICE_LIGHTS)
    sources.push({...s,aim:['quai','galerie','ascenseur','entree'].includes(s.id)?null:janusServiceAim(s.id),angle:.68,fixture:false,color:new T.Color(s.color)});
  for(const z of [-37.19,-30,-22.22]){
    const c=JANUS_CANOPY.floor;
    sources.push({x:c.x,y:c.y-.23,z,aim:[c.x,0,z+1.1],angle:.72,color:new T.Color(0xe4deca),intensity:52,range:10});
  }
  for(const z of [-49.56,-46.58])sources.push({x:36.14,y:8.51,z,aim:[36,0,z],angle:.70,color:new T.Color(0xc9d9e3),intensity:69,range:13});
  const outside=[[-35,92,1],[9,92,-1],[30,56,1],[56,92,-1],[80,66,1],[92,50,-1]];
  function buildFixtures(){
    for(const [x,z,sign] of outside){
      const zz=z+sign*1.05,y=6.7;
      piece(M.concreteDark,x,0,z,.62,.18,.62);
      piece(M.agedSteel,x,.18,z,.46,.072,.46);
      for(const dx of [-.16,.16])for(const dz of [-.16,.16])piece(M.steel,x+dx,.244,z+dz,.052,.043,.052);
      cylinder(M.agedSteel,x,3.456,z,.112,6.42,{segments:10,r2:.082});
      piece(M.agedSteel,x,6.64,(z+zz)*.5,.15,.16,1.16);
      piece(M.dark,x,6.57,zz,.42,.13,.56);
      piece(M.steel,x,6.56,zz,.43,.045,.58);
      piece(M.ledWhite,x,6.54,zz,.29,.020,.41);
      sources.push({x,y:y-.19,z:zz,color:new T.Color(0xe4d2b4),intensity:131,range:22,aim:[x,0,zz+sign*3.4],angle:.65,fixture:false});
    }
  }

  const POOL = low ? 3 : 6, pool = Array.from({length:POOL},()=>{
    const l=new T.SpotLight(0xffffff,0,16,.68,.67,1.65);
    const fill=new T.PointLight(0xffffff,0,15,1.65);fill.visible=false;
    add(l,scene);add(fill,scene);scene.add(l.target);return {l,fill,s:null,level:0};
  });
  function updatePool(dt, e) {
    const wanted = sources.map(s => ({ s, d: Math.hypot(s.x - e.x, s.y - e.y, s.z - e.z) / Math.sqrt(s.intensity / 10) })).filter(o => o.d < 28).sort((a, b) => a.d - b.d).slice(0, POOL).map(o => o.s), set = new Set(wanted);
    for (const slot of pool) { if (slot.s && !set.has(slot.s)) slot.level = Math.max(0, slot.level - dt * 6); else if (slot.s) slot.level = Math.min(1, slot.level + dt * 5); if (slot.level <= 0) slot.s = null; }
    for (const s of wanted) if (!pool.some(p => p.s === s)) { const free = pool.find(p => !p.s); if (free) { free.s = s; free.level = 0; } }
    for(const slot of pool){
      const s=slot.s;slot.l.visible=!!s?.aim;slot.fill.visible=!!s&&!s.aim;
      if(!s){slot.l.intensity=slot.fill.intensity=0;continue;}
      const light=s.aim?slot.l:slot.fill;
      light.position.set(s.x,s.y-.035,s.z);
      if(s.aim){light.target.position.set(...s.aim);light.angle=s.angle??.72;}
      light.color.copy(s.color);light.distance=s.range;light.intensity=s.intensity*slot.level*(s.aim?1:.66);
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




  let serverLooms;
  return {
    root, M, sun, openPortal,
    dispose(){technical.dispose();finishedFloors.splice(0).forEach(f=>f.dispose());labAlloy.dispose();workshop?.dispose();effects.core?.dispose();serverLooms?.dispose();serverLooms=null;}, get ready() { return Promise.all([photo.ready, modelsReady, skyReady,effects.core?.ready,workshop?.ready]); },
    build(obstacles) {
      obstacles=obstacles.filter(o=>!o.id?.startsWith('s8-'));
      const rooms=midChapterSpaces();
      serverLooms?.dispose();serverLooms=attachServerCableLooms(T,root,8,CABLE_LAYOUT,{compact:low,machines:true});
      stats.serviceRooms=renderMidChapter(T,root,{...rooms,furniture:[],doors:rooms.doors.map(d=>({...d,movingLeaves:true}))},{low,materials:M});buildServiceDoors();updateServiceDoors(0);
      stats.roomObjects=attachJanusRoomObjects(T,root,rooms,M);
      stats.architectureFinish=installWallFinish(T,root,obstacles,{low,style:'industrial',materials:{dark:M.dark,steel:M.steel,plate:M.plate}});
      buildGrounds(); buildDecks(); buildWalls(obstacles);
      Object.assign(janusDepth,paintJanusDepth({low,obstacles,M,box,quad,piece,floorRect})); for (const o of obstacles) dress(o); loadModels();
      workshop=attachJanusWorkshop(T,root,workshopProps,{low,fallback:fallbackModels});
      buildExfilShell({LIFT,M,box,quad,low});
      stats.links=renderJanusThresholds({doors:DOORS,FLOORS,M,piece,floorRect,low});
      stats.links.canopies=renderJanusCanopies(M,piece,box);
      stats.zoneFinish=renderJanusZoneFinish({AREAS,M,box,piece,floorRect,screenMaterial:displayMaterial,low});
      buildEffects(); buildDoors(); buildDevices(); buildSigns(); buildFixtures();
      neons.meshes(); neons.build(); flushGeometry(); flushPieces();
    },
    update(t, dt, eye, player) {
      const e = eye.position; dockRunoff.update(t,e); rainWater.update(t); updatePool(dt, e); updateEffects(t, dt, e); updatePortals(t, dt, e); updateDevices(t, dt); if (player) updateDoors(dt, player);
      for (const f of animated) f(t, dt); signs.update(t);
    },
    setDoor(id, open) { const d = doors.get(id); if (d) d.state = open ? 'open' : 'closed'; const service=serviceDoors.get(id);if(service){service.opened=!!open;if(!open)updateServiceDoors(0);} },
    adapt() { learnt.level=1; },
    markDone(id, isDone = true) { const d = devices.get(id); if (d) d.done = isDone; },
    setAvailable(list) { const set = new Set(list); for (const [id, d] of devices) d.available = set.has(id); },
    stats() { return { ...stats,technicalFloor:technical.stats(),workshop:workshop?.stats(),janusCore:effects.core?.stats(),serverCables:serverLooms?.stats, drainRunoff:dockRunoff.stats(),janusDepth:{...janusDepth}, floors:JANUS_FLOOR_REPORT, adaptationSignal:'console de supervision', adaptationPulse:+learnt.level.toFixed(2), photo: photo.stats(), neons: neons.stats(), portals: portals.length, signs: signs.stats().signs, doors: Object.fromEntries([...doors].map(([k, v]) => [k, +v.open.toFixed(2)])) }; }
  };
}
