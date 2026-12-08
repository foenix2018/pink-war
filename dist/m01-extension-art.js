import {M01_HALL_MODELS,M01_ARCHIVES_DESK_LAMP,m01HallContact,streamM01ArchivesHall} from './m01-blender-archives-hall.js';
import {M01_DRILL_YARD_MESH,M01_DRILL_YARD_LIGHT,m01DrillYardLightRoom,m01DrillYardFootprints,streamM01DrillYard} from './m01-blender-drill-yard.js';
import {isM01HangarWorkbench,M01_HANGAR_BENCH_LIGHT,m01WorkbenchFootprints,streamM01Workbench} from './m01-blender-workbench.js';
import {M01_HANGAR_RACKS,M01_HANGAR_PRACTICALS,m01HangarContactFootprints,m01CaserneShaftGroup,m01HangarDaylight,streamM01Hangar} from './m01-blender-hangar.js';
import {m01LockerAssembly,streamM01Lockers} from './m01-blender-lockers.js';
import {streamM01Dispatch} from './m01-blender-dispatch.js';
import {M01_LIGHT_PALETTES,M01_ROOM_PRACTICALS,m01LightingRoom,m01LocalScore} from './m01-lighting-plan.js';
import {createGroundOcclusion} from './world-shadows.js';
import {streamM01Bay} from './m01-blender-bay.js';
import {M01_SERVICE_DOORS,streamM01ServiceDoors} from './m01-blender-service-doors.js?v=vesper-service-3';
import {M01_TECH_ASSEMBLIES,streamM01Technical} from './m01-blender-technical.js?v=caserne-tech-1';
import {attachExtensionWorkstations} from './m01-extension-workstations.js';
import {attachM01RoomFitting,roomFittingAt} from './m01-room-fittings.js';
import {attachM01CasernePortals} from './m01-caserne-portails.js';
import {attachM01ArchiveWingRoofs} from './m01-archive-wing-plan.js';
import {attachM01CaserneRoofline} from './m01-caserne-roofline.js';
import {buildVesperEnvelopes} from './m01-building-envelopes.js';
import {createLastSignal} from './m01-last-signal.js';
import {M01_FLOORS,M01_PATHS} from './m01-floor-spec.js';
import {createFPSChapter} from './fps-environments.js';
import {upgradeLightBlocks} from './industrial-light.js';
import {createLightShafts} from './light-shafts.js';
import {createModernSwitch,switchVariant} from './modern-switch.js';
import {createLevelNeons,roundPoweredTubes} from './level-neons.js';
import { createNeonFixture } from './neon-fixture.js';
import {createLivedInDressing} from './vesper-lived-in.js?v=bacs-serre-20261204';
// M01 extension dressing: Caserne 07 (red-brick AEGIS rescue station of 2189: apparatus bay with the VSAV 07
// ambulance and the FPT 07 pump engine, dispatch room, lockers, generator room, drill tower) and the Archives
// végétales (stone archive building, galleries, registers, greenhouse). Layout in m01-extension-layout.js.
// Daylight scene: interiors dim the sun and the sky light (eye adaptation) and are lit by a small pool of
// point lights moved to the nearest fixtures. Textures: CC0 sets already shipped (assets/cc0, assets/ligne9).
import {createVesperProps} from './vesper-props.js?v=bacs-serre-20261204';
import {createRescueVehicle} from './rescue-vehicle-detail.js';
import {createHardSurfaceFurniture} from './realistic-furniture.js';
import {M01_CURATOR_LAMP,m01BivouacModel,m01BivouacContact,streamM01Bivouac} from './m01-blender-archives-bivouac.js';
import {M01_COPY_BAYS,M01_REGISTER_STACKS,M01_SERVER_CABLES,M01_LIFT_VISUAL} from './m01-archive-occupancy.js';
import {M01_COPY_RACK_LIGHT,isM01CopyRack,m01CopyRackContact,streamM01CopyRacks,isM01RegisterStack,streamM01RegisterStacks,streamM01Herbarium,streamM01Propagation,streamM01LiftStation} from './m01-blender-archives-copies.js';
import {createArchiveFurniture} from './m01-archive-furniture.js';
import {buildGreenhouseBasin} from './m01-greenhouse-basin.js';
import {createGreenhousePlanters} from './m01-greenhouse-planters.js';
import {buildCaserneFuelValve,buildCaserneRadio,buildVeilleLocker,veilleLockerBay,VEILLE_LOCKER_OPEN} from './m01-caserne-controls.js';
import {createStationEquipment} from './station-equipment-detail.js';
import {createM01Equipment} from './m01-equipment.js';
import {createCivilCar} from './civil-vehicle-detail.js';
import {installM01WreckedCar} from './m01-wrecked-car.js';
import {createM01SupplyCache} from './supply-cache-details.js';
import { ROOMS, DOORS, INTERACTIONS, roomAt, ARCHIVES_SKYLIGHTS, archivesHallRoof } from './m01-extension-layout.js';
import { softCube, splitPieces } from './soft-pieces.js';

const TAU = Math.PI * 2;
const seeded = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const ROOM = Object.fromEntries(ROOMS.map(r => [r.id, r]));
const roofed = r => r && r.ceiling > 0;
// How much of the daylight reaches the eye inside each room (1 = outdoors).
const DAYLIGHT = { yard: 1, forecourt: 1, greenhouse: .85, hall: .45, garage: .3, corridor: .14, technical: .12, office: .24, lockers: .12, gallery: .18, server: .12, archive: .2, lift: .12 };

function canvasTexture(T, w, h, paint, { repeat = false, color = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
}

export function createM01ExtensionArt(T, scene, { quality = 'normal', camera, renderer, webgpu=false, characterId='ghju', onDoorMotion=()=>{} } = {}) {
  const low = quality === 'low', rng = seeded(707);
  const root = new T.Group(); root.name = 'M01 / Station 07 et Archives végétales'; scene.add(root);
  const details = createVesperProps(T, root, {low});
  let fpsChapter=null,workstations=null,bayKit=null,serviceKit=null,technicalKit=null,technicalScope=null,dispatchKit=null,lockerKit=null,hangarKit=null,benchKit=null,yardKit=null,hallKit=null,bivouacKit=null,copyRackKit=null,registerKit=null,herbariumKit=null,propagationKit=null,liftStationKit=null;
  const dispatchSlots={};
  const baySurround=[],serviceSurround=[];
  const animated = [], stats = { meshes: 0, instances: 0, textures: 0, fixtures: 0 };
  const add = (o, parent = technicalScope?.root??root) => { parent.add(o); stats.meshes++; return o; };

  // ---------- Materials ----------
  const loader = new T.TextureLoader(), cache = new Map();
  const load = (url, srgb) => {
    if (cache.has(url)) return cache.get(url);
    const p = new Promise(resolve => loader.load(url, tex => { tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.anisotropy = low ? 2 : 6; if (srgb) tex.colorSpace = T.SRGBColorSpace; stats.textures++; resolve(tex); }, undefined, () => resolve(null)));
    cache.set(url, p); return p;
  };
  const pbr = (maps, { tile = 2, color = 0xffffff, roughness = 1, metalness = 0, label } = {}) => {
    const m = new T.MeshStandardMaterial({ color, roughness, metalness, name: label }); m.userData.tile = tile;
    Promise.all([maps.diff && load(maps.diff, true), maps.nor && !low && load(maps.nor, false), maps.rough && load(maps.rough, false)]).then(([d, n, r]) => {
      if (d) m.map = d; if (n) { m.normalMap = n; m.normalScale = new T.Vector2(.48, .48); } if (r) m.roughnessMap = r; m.needsUpdate = true;
    });
    return m;
  };
  const localScan=(dir,name)=>({diff:`./assets/${dir}/${name}_diff_512.jpg`,nor:`./assets/${dir}/${name}_nor_512.jpg`,rough:`./assets/${dir}/${name}_rough_512.jpg`});
  const L9 = name => ({ diff: `./assets/ligne9/l9-${name}_diff_512.jpg`, nor: `./assets/ligne9/l9-${name}_nor_512.jpg`, rough: `./assets/ligne9/l9-${name}_rough_512.jpg` });
  const CC = (name, nor = 'normal') => { const size=!low&&['concrete_floor','asphalt_03'].includes(name)?'1k':'512';return {diff:`./assets/cc0/${name}_diff_${size}.jpg`,nor:`./assets/cc0/${name}_${nor}_${size}.jpg`,rough:`./assets/cc0/${name}_rough_${size}.jpg`};};
  const flat = (color, roughness = .6, metalness = .2, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const glow = color => new T.MeshBasicMaterial({ color, toneMapped: false });
  const M = {
    brick: pbr({ diff: './assets/cc0/m01-brick-diff_512.jpg', nor: './assets/cc0/m01-brick-normal_512.jpg', rough: './assets/cc0/m01-brick-orm_512.jpg' }, { tile: 2, color: 0xffe2d2, label: 'brique' }),
    concrete: pbr(L9('concrete_wall_006'), { tile: 3, color: 0xaaa69f, label: 'béton' }),
    stone: pbr(L9('concrete_wall_006'), { tile: 2.4, color: 0xd4c8ad, label: 'pierre des Archives' }),
    plaster: pbr(L9('concrete_wall_006'), { tile: 4, color: 0xe6e0d2, label: 'enduit' }),
    tile: pbr(L9('long_white_tiles'), { tile: 1.6, color: 0xe3e0d6, label: 'faïence' }),
    dirtyTile: pbr(L9('dirty_tiles'), { tile: 1.4, color: 0xbab2a4, label: 'carrelage sale' }),
    floorTile: pbr(L9('worn_tile_floor'), { tile: 2.4, color: 0xaea89e, roughness: .9, label: 'dallage' }),
    corridorFloor: pbr(L9('worn_tile_floor'), { tile: 2.4, color: 0xa4a69d, roughness: .95, label: 'Dalle de circulation AEGIS' }),
    machineFloor: pbr(L9('anti_skid_tiles'), { tile: 1.65, color: 0x909c94, roughness: .98, label: 'Dalle antidérapante du local technique' }),
    officeFloor: pbr(L9('worn_tile_floor'), { tile: 2.4, color: 0xb5aa91, roughness: .91, label: 'Sol de veille' }),
    lockerFloor: pbr(L9('dirty_tiles'), { tile: 1.4, color: 0xc6c0ac, roughness: .92, label: 'Carrelage des vestiaires' }),
    bayFloor: pbr(CC('concrete_floor'), { tile: 2.55, color: 0x7d888d, roughness: .91, label: 'Béton de la remise des véhicules' }),
    archivePaving: pbr(localScan('cc0-m17','pavement_05'), { tile: 3.4, color: 0xb7ada0, roughness: .97, label: 'Pavés du parvis et de la serre' }),
    hallFloor: pbr(L9('worn_tile_floor'), { tile: 2.4, color: 0xd0c0a7, roughness: .89, label: 'Dallage du hall des archives' }),
    serverDeck: pbr(L9('metal_plate'), { tile: 1.75, color: 0x95a3a9, roughness: .83, metalness: .4, label: 'Plancher du local des copies' }),
    archiveFloor: pbr(CC('concrete_floor'), { tile: 2.55, color: 0xa09385, roughness: .94, label: 'Béton des registres' }),
    gardenGravel: pbr(localScan('cc0-m15','forest_ground_04'), { tile: 3.15, color: 0xc2b1a0, roughness: .98, label: 'Gravier de la serre' }),
    slab: pbr(CC('concrete_floor'), { tile: 3, color: 0x9a9890, label: 'dalle béton' }),
    asphalt: pbr(CC('asphalt_03'), { tile: 3, color: 0x8a8a86, label: 'enrobé' }),
    plate: pbr(L9('metal_plate'), { tile: 2, color: 0x9aa0a4, metalness: .55, roughness: .8, label: 'tôle' }),
    grid: pbr(L9('rusty_metal_grid'), { tile: 1.5, color: 0x9d8f80, metalness: .5, label: 'caillebotis' }),
    shutter: pbr(L9('rusted_shutter'), { tile: 3, color: 0xe8ddd0, metalness: .25, label: 'tablier' }),
    rust: pbr(L9('green_metal_rust'), { tile: 2.5, color: 0x9fb0a0, metalness: .45, label: 'acier vert' }),
    corrugated: pbr(CC('corrugated_iron'), { tile: 2, color: 0xa7aaa6, metalness: .5, label: 'bac acier' }),
    paintedMetal: pbr(CC('rusty_painted_metal'), { tile: 2, color: 0xc9c2b4, metalness: .4, label: 'métal peint' }),
    floorStripe: pbr(CC('concrete_floor'), { tile: .55, color: 0xbb9b54, roughness: .99, label: 'peinture de circulation AEGIS' }),
    machineEnamel: pbr(L9('green_metal_rust'), { tile: .72, color: 0xc5d7bc, roughness: .86, metalness: .33, label: 'émail industriel AEGIS usé' }),
    red: flat(0xa3241c, .45, .35), white: flat(0xe8e6df, .5, .2), yellow: flat(0xd8a91f, .55, .2), dark: flat(0x1c2126, .5, .6), steel: flat(0x7a838a, .32, .85),
    black: flat(0x0c0e10, .7, .3), wood: flat(0x6a4c33, .85, 0), woodDark: flat(0x3d2a1c, .85, 0), fabric: flat(0x55603e, .95, 0), blanket: flat(0xb0402e, .95, 0),
    foliage: flat(0x2f4a2c, .9, 0, { side: T.DoubleSide }), soil: flat(0x2b211a, 1, 0), frame: flat(0x2b3a33, .5, .6), cardboard: flat(0x9b8263, .95, 0), paper: flat(0xe4ddc8, .95, 0, { side: T.DoubleSide }),
    glass: flat(0x8fa9b4, .06, .5, { transparent: true, opacity: .2, depthWrite: false, side: T.DoubleSide }), screenOff: flat(0x0c1216, .2, .3),
    amber: glow(0xffb35c), cyan: glow(0x7fe7ff), green: glow(0x3dff8a), redGlow: glow(0xff3328), helix: glow(0xff3a4c)
  };
  M.foliage.name = 'feuillage';
  const furnishings=createHardSurfaceFurniture(T,root,{M,low});
  const greenhousePlanters=createGreenhousePlanters(T,root,{M,low});
  const archiveFurniture=createArchiveFurniture(T,root,M,low);
  const counterFallback=new T.Group();counterFallback.name='Archives / comptoir de secours';root.add(counterFallback);
  const counterFurniture=createArchiveFurniture(T,counterFallback,M,low);
  const hangarFallback=new T.Group();hangarFallback.name='Hangar / équipement de secours';root.add(hangarFallback);
  const workbenchFallback=new T.Group();workbenchFallback.name='Hangar / établi de secours';root.add(workbenchFallback);
  const stationGear=createStationEquipment(T,hangarFallback,{M,low});

  // Shared physical surface channels for close-up furniture and equipment.
  for (const [keys,kind] of [
    [['wood','woodDark'],'wood'],[['fabric','blanket','sheet','tarp','tarpAmber'],'fabric'],
    [['steel'],'steel'],[['red','white','yellow','frame','helixWhite','helixBlack','helixRed'],'paint'],
    [['dark','black'],'rubber'],[['cardboard','paper'],'paper']
  ]) for (const key of keys) if (M[key]) details.surface(M[key],kind);

  const neons=createLevelNeons(T,root,{low,metal:M.steel,back:M.dark,materials:[M.amber,M.cyan,M.green,M.redGlow,M.helix]});

  // ---------- Merged geometry (world-space UVs in metres / tile) ----------
  const geos = new Map();
  const bucket = m => {
    const target=technicalScope?.geos??geos;
    if (!target.has(m)) target.set(m, {p:[], n:[], u:[], i:[]});
    return target.get(m);
  };
  function quad(m, o, U, V) {
    const g = bucket(m), tile = m.userData.tile || 2, lu = Math.hypot(...U), lv = Math.hypot(...V); if (lu < 1e-4 || lv < 1e-4) return;
    const uh = U.map(c => c / lu), vh = V.map(c => c / lv);
    const n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], ln = Math.hypot(...n), base = g.p.length / 3;
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const p = [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
      g.p.push(...p); g.n.push(n[0] / ln, n[1] / ln, n[2] / ln);
      g.u.push((p[0] * uh[0] + p[1] * uh[1] + p[2] * uh[2]) / tile, (p[0] * vh[0] + p[1] * vh[1] + p[2] * vh[2]) / tile);
    }
    g.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  function box(m, x1, x2, y1, y2, z1, z2, { skip = ['bottom'], top = m } = {}) {
    const a = x2 - x1, b = y2 - y1, c = z2 - z1, s = new Set(skip);
    if(!technicalScope&&top===m&&neons.box(m,[a,b,c],[(x1+x2)/2,(y1+y2)/2,(z1+z2)/2]))return;
    if (!s.has('+x')) quad(m, [x2, y1, z2], [0, 0, -c], [0, b, 0]);
    if (!s.has('-x')) quad(m, [x1, y1, z1], [0, 0, c], [0, b, 0]);
    if (!s.has('+z')) quad(m, [x1, y1, z2], [a, 0, 0], [0, b, 0]);
    if (!s.has('-z')) quad(m, [x2, y1, z1], [-a, 0, 0], [0, b, 0]);
    if (!s.has('top')) quad(top, [x1, y2, z2], [a, 0, 0], [0, 0, -c]);
    if (!s.has('bottom')) quad(m, [x1, y1, z1], [a, 0, 0], [0, 0, c]);
  }
  const floorRect = (m, x1, x2, z1, z2, y) => quad(m, [x1, y, z2], [x2 - x1, 0, 0], [0, 0, -(z2 - z1)]);
  const ceilRect = (m, x1, x2, z1, z2, y) => quad(m, [x1, y, z1], [x2 - x1, 0, 0], [0, 0, z2 - z1]);
  function flushGeometry(target=geos) {
    for (const [m, g] of target) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(g.u, 2)); geo.setIndex(g.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(g.i, 1) : new T.Uint16BufferAttribute(g.i, 1));
      geo.computeBoundingSphere(); const mesh = new T.Mesh(geo, m); mesh.name = 'M01x / ' + (m.name || 'surface'); mesh.receiveShadow = true; mesh.castShadow = !low && !m.transparent; add(mesh);
    }
    target.clear();
  }
  const cube = new T.BoxGeometry(1, 1, 1), pieces = new Map();
  const piece = (m, x, y, z, sx, sy, sz, ry = 0) => {
    if(!technicalScope&&neons.box(m,[sx,sy,sz],[x,y+sy/2,z],[0,ry,0]))return;
    const target=technicalScope?.pieces??pieces;
    if(!target.has(m))target.set(m,[]);
    target.get(m).push([x,y,z,sx,sy,sz,ry]);
  };
  // Thick pieces get rounded edges (soft-pieces.js); thin strips, rails and LEDs stay plain.
  const softSplit = all => { const { soft, plain } = splitPieces(all); return [[softCube(T), soft], [cube, plain]].filter(([, l]) => l.length); };
  function flushPieces(target=pieces) {
    const mat = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
    for (const [m, all] of target) for (const [geo, list] of softSplit(all)) {
      const mesh = new T.InstancedMesh(geo, m, list.length); mesh.name = 'M01x / ' + (m.name || 'pièces');
      list.forEach(([x, y, z, sx, sy, sz, ry], i) => mesh.setMatrixAt(i, mat.compose(p.set(x, y + sy / 2, z), q.setFromEuler(e.set(0, ry, 0)), s.set(sx, sy, sz))));
      mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); mesh.receiveShadow = true; mesh.castShadow = !low && !m.transparent; add(mesh); stats.instances += list.length;
    }
    target.clear();
  }
  const cylinder = (m, x, y, z, r, h, { axis = 'y', segments = 16, r2 = r } = {}) => {
    const c = new T.Mesh(new T.CylinderGeometry(r2, r, h, segments), m); c.position.set(x, y, z);
    if (axis === 'x') c.rotation.z = Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2; c.castShadow = !low; c.receiveShadow = true; return add(c);
  };

  // ---------- Canvas textures: signs, papers, boards ----------
  const FONT = 'system-ui,"Segoe UI",Arial,sans-serif';
  const signTex = (lines, { bg = '#0d3b5e', fg = '#f2f4f2', w = 512, h = 128, border = null } = {}) => canvasTexture(T, w, h, (c, W, H) => {
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); }
    if (border) { c.strokeStyle = border; c.lineWidth = Math.max(4, H * .05); c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth); }
    const rows = Array.isArray(lines) ? lines : [lines];
    // AEGIS and the municipal archive use different historic design languages.
    // Weathering is painted into the face, not an expensive extra shader.
    const title=rows.join(' '), civic=/ARCHIVES|REGISTRES|HERBIERS|SERRE/.test(title);
    const rescue=/AEGIS|STATION|SECOURS|VESTIAIRES|HANGAR|VEILLE/.test(title);
    if(bg && !bg.startsWith('rgba')){
      const pad=H*.07;
      c.fillStyle=civic?'rgba(42,61,38,.16)':'rgba(24,22,19,.17)';
      c.fillRect(0,H-pad,W,pad);
      if(civic||rescue){
        c.strokeStyle=fg;c.lineWidth=Math.max(1,H*.012);
        c.strokeRect(pad,pad,W-pad*2,H-pad*2);
      }
      // Four fastener heads and a scratched, irregular edge.
      for(const x of [pad*.55,W-pad*.55])for(const y of [pad*.55,H-pad*.55]){
        c.fillStyle='rgba(80,74,64,.62)';c.beginPath();c.arc(x,y,Math.max(2,H*.017),0,TAU);c.fill();
        c.strokeStyle='rgba(20,18,15,.6)';c.lineWidth=1;c.beginPath();c.moveTo(x-2,y+1);c.lineTo(x+2,y-1);c.stroke();
      }
      const wear=seeded(Array.from(title).reduce((n,l)=>Math.imul(n^l.charCodeAt(0),16777619),2166136261)>>>0);
      for(let i=0;i<W*H/330;i++){const x=wear()*W,y=wear()*H;c.fillStyle=Math.min(x,y,W-x,H-y)<H*.12?'rgba(69,48,29,.20)':'rgba(69,48,29,.04)';c.fillRect(x,y,1+wear()*4,1+wear()*2);}
    }
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    rows.forEach((row, k) => { c.font = `${k ? 700 : 900} ${Math.round(H * (k ? .2 : .42) / Math.max(1, rows.length * .7))}px ${FONT}`; c.fillText(row, W / 2, H * (rows.length === 1 ? .52 : (k + .8) / (rows.length + .6)), W * .92); });
  });
  function sign(tex, x, y, z, yaw, w, h, { lit = false, see = false, backlight = 0 } = {}) {
    const mat = lit ? new T.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: see, alphaTest: see ? .05 : 0 }) : new T.MeshStandardMaterial({ map: tex, roughness: .7, metalness: .05, ...(backlight ? { emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: backlight } : {}), transparent: see, alphaTest: see ? .05 : 0 });
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat); mesh.position.set(x, y, z); mesh.rotation.y = yaw; mesh.receiveShadow=!lit;
    // Shared instanced backing plates are recessed behind the sign face.
    // Translucent graffiti, lettering and holograms must stay flat.
    if(!see && !lit){
      const depth=.028,offset=depth*.5+.006;
      piece(M.dark,x-Math.sin(yaw)*offset,y-h*.5,z-Math.cos(yaw)*offset,w,h,depth,yaw);
    }
    return add(mesh);
  }
  const paperTex = (title, seed) => canvasTexture(T, 128, 180, (c, w, h) => {
    const r = seeded(seed); c.fillStyle = '#e8e1cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2b2b'; c.font = `800 11px ${FONT}`; c.fillText(title, 8, 16, w - 16);
    c.fillStyle = 'rgba(40,40,40,.65)'; for (let y = 28; y < h - 10; y += 8) c.fillRect(8, y, (w - 16) * (.55 + r() * .45), 2);
  });
  const graffitiTex = (text, color) => canvasTexture(T, 512, 160, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = color; c.font = `900 64px "Marker Felt","Comic Sans MS",${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.save(); c.translate(w / 2, h / 2); c.rotate(-.04); c.fillText(text, 0, 0, w - 30); c.restore();
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(0,0,0,${rng() * .6})`; c.fillRect(rng() * w, rng() * h, 2, 2); }
  });
  const boardTex = canvasTexture(T, 512, 320, (c, w, h) => {
    c.fillStyle = '#eef0ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2a3a'; c.font = `900 26px ${FONT}`; c.fillText('SERVICE · NUIT DU 17/11/2189', 18, 36);
    c.strokeStyle = '#7b8791'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.strokeRect(18 + k * 122, 56, 112, 240); }
    const cols = [['AMBULANCE 07', 'SOREL', 'QUENTIN', 'AUBRY'], ['CAMION 07', 'DELCOURT', 'LENOIR', 'HADDAD', 'PETIT', 'ROSSI'], ['TECHNIQUE', 'VARENNE', 'KIM', 'LENOIR'], ['VEILLE', 'GHJU', 'LYLU']];
    cols.forEach((col, k) => col.forEach((name, i) => { if (!name) return; c.fillStyle = i ? (name === 'GHJU' ? '#d14c86' : name === 'LYLU' ? '#2f7fd0' : '#c23a2e') : '#1b2a3a'; if (i) c.fillRect(26 + k * 122, 70 + i * 32, 96, 24); c.fillStyle = i ? '#fff' : '#1b2a3a'; c.font = `${i ? 700 : 900} ${i ? 14 : 15}px ${FONT}`; c.fillText(name, 32 + k * 122, (i ? 87 : 76) + i * 32, 90); }));
  });
  const mapTex = canvasTexture(T, 512, 512, (c, w, h) => {
    c.fillStyle = '#e8e2cc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9a9076'; c.lineWidth = 2;
    for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(rng() * w, 0); c.lineTo(rng() * w, h); c.stroke(); c.beginPath(); c.moveTo(0, rng() * h); c.lineTo(w, rng() * h); c.stroke(); }
    c.strokeStyle = '#2a9bd6'; c.lineWidth = 6; c.beginPath(); c.moveTo(40, 470); c.bezierCurveTo(160, 380, 300, 420, 470, 300); c.stroke();
    c.fillStyle = '#c23a2e'; c.font = `900 22px ${FONT}`; c.fillText('07', 120, 120); c.beginPath(); c.arc(110, 112, 22, 0, TAU); c.strokeStyle = '#c23a2e'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#1b2a3a'; c.font = `700 16px ${FONT}`; c.fillText('LIGNE 9', 300, 400); c.fillText('BAS-NIVEAUX', 330, 250); c.fillText('ORME', 440, 330);
  });
  const glowDisc = canvasTexture(T, 64, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  // ---------- Fixtures and the light pool ----------
  let shafts;
  const fixtures = [], power = { caserne: false };
  const fixture = (kind, x, y, z, { zone = 'caserne', color = 0xfff1d8, intensity = 12, range = 14, len = 1.2, axis = 'x', flicker = 0, backup = 0, room = roomAt(x, z), integrated = false } = {}) => {
    const f = { kind, x, y, z, zone, color: new T.Color(color), intensity, range, len, axis, flicker, backup, room, integrated, level: 0, phase: zone === 'guide' || room === 'cour' || (room === 'hall'&&kind === 'lamp') ? 0 : rng() * 100 }; fixtures.push(f); return f;
  };
  function placeFixtures() {
    const tow=M01_DRILL_YARD_LIGHT;
    fixture('emergency',tow.x,tow.y,tow.z,tow);
    piece(M.dark,tow.x-.043,tow.y,tow.z,.105,.17,.22);
    for(const light of M01_ROOM_PRACTICALS){
      fixture('tube',light.x,light.y,light.z,{...light,zone:'local'});
      if(light.room==='serre'){
        const side=light.x<28?14.16:41.84,span=Math.abs(side-light.x);
        piece(M.frame,(side+light.x)/2,light.y+.09,light.z,span,.09,.13);
        piece(M.dark,light.x,light.y+.02,light.z,.21,.17,.96);
      }
    }
    // Dispatch task light and a separately fused bank over the lockers.
    fixture('lamp',-88.31,1.31,62.91,{zone:'battery',color:0xffe2b5,intensity:9,range:4.15});
    piece(M.dark,-88.31,.932,63.02,.27,.06,.22);
    piece(M.steel,-88.31,1.11,63.02,.046,.33,.046);
    piece(M.dark,-88.31,1.408,62.95,.19,.04,.24);
    fixture('tube',-94.4,2.95,69,{color:0xc2e0f6,intensity:20,range:6.4,axis:'z',backup:.26});
    for (let z = 47; z <= 71; z += 4) fixture('tube', -82, 2.95, z, { axis: 'z', color:z%8===7?0xc2dcf2:0xe6e9dc, intensity:16, range:5.7, backup:z%8===7?.22:0, flicker:z===63?.22:0 });
    fixture('tube', -90.5, 3.35, 48.8, { color:0xffe2b4, intensity: 30, range:8.2, backup: .55 }); fixture('tube', -90.5, 2.95, 55, { color:0xd9f4ff, intensity: 23, range:7.8, backup: .46 }); fixture('tube', -90.5, 2.95, 61, {color:0xd3ebff,intensity:18,range:6.8,flicker:.15}); fixture('tube', -90.5, 2.95, 69, {color:0xf0e3c9,intensity:19,range:6.5});
    for (const [x, z] of [[-91, 79], [-85, 79], [-91, 89], [-85, 89]]) fixture('highbay', x, 6.9, z, { color:x===-91?0xffead1:0xd5e7ff,intensity:52,range:13.6,backup:x===-85?.18:0 });
    const benchLamp=M01_HANGAR_BENCH_LIGHT;
    fixture('tube',benchLamp.x,benchLamp.y,benchLamp.z,benchLamp);
    // Two recessed work strips illuminate the storage faces with the same
    // existing light pool. The backplates and short brackets are merged.
    for(const f of M01_HANGAR_PRACTICALS){
      fixture('tube',f.x,f.y,f.z,f);
      piece(M.dark,(f.x-96.88)/2,f.y+.035,f.z,f.x+96.88,.056,.255);
      piece(M.steel,-96.86,f.y,f.z,.075,.18,.26);
    }
    for (const [x, z] of [[-81.6, 45], [-81.6, 73], [-79.6, 92]]) fixture('emergency', x, 2.6, z, { zone: 'battery', color: 0x3dff8a, intensity: 2.5, range: 6 });
    // Battery-backed wall lights keep controls and thresholds readable during the blackout.
    for(const [x,y,z,energy] of [[-96.77,1.38,50.7,16],[-84.23,1.22,70.30,15],[-80.26,1.38,79.2,19],[-80.26,1.38,91.55,19]]){
      fixture('emergency',x,y,z,{zone:'battery',color:0xffdaaa,intensity:energy,range:8.6,axis:'z'});
      piece(M.dark,x,y,z,.15,.20,.41);
    }
    // On the station’s backup circuit, indicator lamps mark the
    // thresholds. Emissive lenses leave the direct-light pool untouched.
    const guidancePositions=[['x',-84.08,1.98,43.76],['z',-80.24,2.1,49.70],['z',-80.24,2.1,59.70],['z',-80.24,2.1,69.70],['x',-84.08,1.98,73.75]];
    for (const [axis,x,y,z] of guidancePositions) {
      fixture('emergency',x,y,z,{zone:'guide',axis,color:0xffe6bc,intensity:0,range:0});
      const alongZ=axis==='z';
      piece(M.dark,x+(alongZ?.041:0),y,z+(alongZ?0:.041),alongZ?.13:.40,.22,alongZ?.40:.13);
      piece(M.steel,x,y+.095,z,alongZ?.143:.44,.042,alongZ?.44:.143);
    }
    // Archives: skylight shafts in the hall, a daylight slit in the gallery, the greenhouse is sunlit.
    const taskLamp=M01_ARCHIVES_DESK_LAMP;
    fixture('lamp',taskLamp.x,taskLamp.y,taskLamp.z,taskLamp);
    piece(M.dark,taskLamp.x,1.15,taskLamp.z,.24,.029,.19);
    piece(M.steel,taskLamp.x,1.173,taskLamp.z-.036,.028,.365,.030);
    piece(M.dark,taskLamp.x,1.625,taskLamp.z,.28,.052,.23);
    for (const z of [-71, -77]) fixture('skylight', 6, 5.95, z, { zone: 'day', color: 0xfff1df, intensity: 39, range: 12 });
    for (const x of [-26, -16, -6]) fixture('slit', x, 3.3, -78, { zone: 'day', color: 0xfff1df, intensity: 18, range: 7 });
    for (const [x, z] of [[-22, -88], [-8, -88], [-23, -72]]) fixture('slit', x, z > -76 ? 3.1 : 4.9, z, { zone: 'day', color:z>-76?0xffedd7:(x===-8?0xe1edcb:0xf3ecd8), intensity:29, range:8.8 });
    const copyLamp=M01_COPY_RACK_LIGHT;
    fixture('tube',copyLamp.x,copyLamp.y,copyLamp.z,copyLamp);
    fixture('tube',-9.78,3.112,-73.25,{...copyLamp,color:0xbbd8e6,intensity:12,range:5.7});
    fixture('tube',-11.60,4.876,-83.58,{room:'herbiers',zone:'day',axis:'x',color:0xffe6bc,intensity:14,range:6.7});
    // High cable tray terminates behind the cabinets and never hangs in the aisle.
    const cable=M01_SERVER_CABLES,mid=(cable.x1+cable.x2)/2,span=cable.x2-cable.x1;
    for(const z of [cable.z-.10,cable.z+.10])piece(M.dark,mid,cable.y,z,span,.06,.035);
    for(const {x,z,yaw} of M01_COPY_BAYS)if(!yaw){
      piece(M.steel,x,cable.y-.02,cable.z,.042,.032,.24);
      piece(M.dark,x,2.185,z+.30,.077,.385,.074);
      piece(M.paintedMetal,x,cable.y+.065,cable.z,.071,.48,.079);
    }
    // Rail strips recessed into the archive aisle, directly under the rolling frames.
    for(const x of M01_REGISTER_STACKS)for(const d of [-.227,.227])
      piece(M.steel,x+d,.006,-91.5,.04,.012,9.12);
    const curator=M01_CURATOR_LAMP;
    fixture('lamp',curator.x,curator.y,curator.z,curator);
    fixture('tube', 45, 2.95, -80, { zone: 'lift', color: 0xe8f2ff, intensity: 22, range: 5.8 });
    stats.fixtures = fixtures.length;
  }
  const fixtureLevel = (f, t) => {
    if (f.zone === 'day') return 1;
    if (f.zone === 'local') return f.room==='serre'?.58:.88;
    if (f.zone === 'battery') return power.caserne ? .3 : 1;
    if (f.zone === 'guide') return power.caserne ? .46 : .66;
    if (f.zone === 'camp') return .9 + .1 * Math.sin(t * 9 + f.phase);
    if (f.zone === 'lift') return liftLit ? 1 : 0;
    return power.caserne ? .85 : f.backup;
  };
  const flickerOf = (f, t) => { if (!f.flicker) return 1; const n = Math.sin(t * 13.1 + f.phase) + Math.sin(t * 29.7 + f.phase * 1.7) * .6 + Math.sin(t * 2.1 + f.phase * .3) * 1.4; return n > 2.2 - f.flicker * 1.4 ? .08 : 1; };
  let liftLit = false;
  const fixtureMeshes = [];
  function buildFixtureMeshes() {
    const shapes = { tube: [1.2, .05, .14], highbay: [.7, .2, .7], emergency: [.3, .12, .1], slit: [.4, .04, 2.4], lamp: [.12, .2, .12] };
    // A daylight anchor feeds the light pool and shaft, not an opaque panel across the opening.
    const byKind = new Map(); for (const f of fixtures) { if (f.kind === 'skylight' || f.integrated) continue; if (!byKind.has(f.kind)) byKind.set(f.kind, []); byKind.get(f.kind).push(f); }
    const m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3();
    for (const [kind, list] of byKind) {
      const mesh = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ toneMapped: false }), list.length); mesh.name = 'M01x / luminaires ' + kind;
      list.forEach((f, i) => { const [sx, sy, sz] = shapes[kind]; mesh.setMatrixAt(i, m.compose(p.set(f.x, f.y, f.z), q, f.axis === 'z' ? s.set(sz, sy, sx) : s.set(sx, sy, sz))); mesh.setColorAt(i, new T.Color(0x111111));
        if (kind === 'tube') piece(M.dark, f.x, f.y + .025, f.z, f.axis === 'z' ? .2 : 1.3, .06, f.axis === 'z' ? 1.3 : .2);
        if (kind === 'tube') {
          const alongZ = f.axis === 'z';
          for (const side of [-1, 1]) piece(M.steel, f.x + (alongZ ? 0 : side * .58), f.y - .045, f.z + (alongZ ? side * .58 : 0), alongZ ? .19 : .08, .1, alongZ ? .08 : .19);
        }
        if (kind === 'highbay') piece(M.dark, f.x, f.y + .18, f.z, .05, ROOM.remise.ceiling - f.y, .05); });
      if(kind==='tube')roundPoweredTubes(T,mesh,{low});else upgradeLightBlocks(T,mesh,kind,{low});
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.computeBoundingSphere(); add(mesh); stats.instances += list.length; fixtureMeshes.push({ mesh, list });
    }
  }
  const POOL = low ? 2 : 3;
  const pool = Array.from({ length: POOL }, () => { const l = new T.PointLight(0xffffff, 0, 14, 1.6); l.castShadow = false; add(l, scene); return { light: l, fixture: null, level: 0 }; });
  const tmp = new T.Color();
  let activeLightingRoom=null;
  function updateLights(t, dt, eye) {
    for (const f of fixtures) f.level = fixtureLevel(f, t) * flickerOf(f, t);
    for (const { mesh, list } of fixtureMeshes) {
      let changed=false;
      list.forEach((f,i)=>{
        const level=Math.round(Math.max(.05,f.level)*48)/48;
        if(f.display===level)return;
        f.display=level;tmp.copy(f.color).multiplyScalar(level);mesh.setColorAt(i,tmp);changed=true;
      });
      if(changed)mesh.instanceColor.needsUpdate=true;
    }
    const here=m01DrillYardLightRoom(eye,m01LightingRoom(eye.x,eye.y,eye.z));
    activeLightingRoom=here?.id??null;
    const scored=fixtures.filter(f=>f.level>.02).map(f=>({f,d:m01LocalScore(f,here,eye)*(pool.some(s=>s.fixture===f)?.82:1)}))
      .filter(s=>Number.isFinite(s.d)).sort((a,b)=>a.d-b.d).slice(0,POOL).map(s=>s.f);
    const wanted=new Set(scored);
    for(const slot of pool){
      if(slot.fixture?.room!==activeLightingRoom){slot.fixture=null;slot.level=0;}
      if(slot.fixture&&!wanted.has(slot.fixture))slot.level=Math.max(0,slot.level-dt*7);
      if(slot.level<=0&&!wanted.has(slot.fixture))slot.fixture=null;
    }
    for(const f of scored){
      if(pool.some(s=>s.fixture===f))continue;
      const slot=pool.find(s=>!s.fixture);
      if(slot){slot.fixture=f;slot.level=0;}
    }
    for(const slot of pool){
      const f=slot.fixture,l=slot.light;
      if(!f){l.intensity=0;continue;}
      if(wanted.has(f))slot.level=Math.min(1,slot.level+dt*6.5);
      l.position.set(f.x,f.y-.22,f.z);l.color.copy(f.color);l.distance=f.range;
      l.intensity=f.intensity*f.level*slot.level;
    }
  }

  // ---------- Rooms: floors, ceilings, roofs ----------
  function buildRooms() {
    for (const r of ROOMS) {
      floorRect(M[M01_FLOORS[r.id]?.mat] || M.slab, r.x1, r.x2, r.z1, r.z2, .004);
      if (!roofed(r) || r.look === 'greenhouse') continue;
      if(r.id==='hall'){
        for(const p of archivesHallRoof())ceilRect(M.plaster,p.x1,p.x2,p.z1,p.z2,p.y);
        for(const p of archivesHallRoof(.15))floorRect(M.concrete,p.x1,p.x2,p.z1,p.z2,p.y+.3);
      }else{
        ceilRect(r.look === 'garage' ? M.corrugated : M.plaster, r.x1, r.x2, r.z1, r.z2, r.ceiling);
        if(r.id!=='remise')floorRect(M.concrete, r.x1 - .15, r.x2 + .15, r.z1 - .15, r.z2 + .15, r.ceiling + .3);
      }
      // Roof edges seen from the quarter and the relay terrace.
      if(r.id!=='remise')for (const [x1, x2, z1, z2] of [[r.x1 - .15, r.x2 + .15, r.z1 - .15, r.z1 - .14], [r.x1 - .15, r.x2 + .15, r.z2 + .14, r.z2 + .15], [r.x1 - .15, r.x1 - .14, r.z1 - .15, r.z2 + .15], [r.x2 + .14, r.x2 + .15, r.z1 - .15, r.z2 + .15]])
        box(M.concrete, x1, x2, r.ceiling, r.ceiling + .3, z1, z2, { skip: ['bottom', 'top'] });
    }
    stats.buildingEnvelopes=buildVesperEnvelopes(T,ROOMS,{M,quad,box,add,low});
    stats.caserneRoofline=attachM01CaserneRoofline(T,ROOMS,{M,add});
    stats.archiveWingRoofs=attachM01ArchiveWingRoofs(T,{M,add});
    for(const f of M01_PATHS)floorRect(M[f.mat],f.x1,f.x2,f.z1,f.z2,.010);
    const joints=flat(0x53595b,.95,0);joints.name='Joints de retrait / remise';
    for(const z of [77.8,84.5,91.2])floorRect(joints,-96.6,-80.4,z-.013,z+.013,.008);
    for(const q of [-1,1])floorRect(M.dark,-85.76+q*.15-.018,-85.76+q*.15+.018,76.15,93.85,.011);
    // Skylight reveals, four curbs and glazing rails connect the cut to the exterior.
    for(const {x,z,w,d,bottom} of ARCHIVES_SKYLIGHTS){
      for(const q of [-1,1]){
        piece(M.concrete,x+q*w/2,6,z,.055,.32,d+.06);
        piece(M.concrete,x,6,z+q*d/2,w,.32,.055);
        piece(M.frame,x+q*w/2,6.20,z,.13,.18,d+.24);
        piece(M.frame,x,6.20,z+q*d/2,w+.24,.18,.13);
        piece(M.plate,x+q*.53,6.294,z,.064,.08,d-.10);
      }
      piece(M.glass,x,bottom,z,w-.08,.038,d-.08);
      piece(M.plate,x,6.318,z,w-.10,.043,.073);
    }
    // Durable wall lining only against continuous faces, around (not across) the passages.
    for(let i=0;i<8;i++){
      const x=-1.05+i*2.00;
      piece(M.stone,x,.09,-79.82,1.94,.76,.045);
      piece(M.frame,x,.92,-79.788,1.94,.046,.048);
    }
    for (let x = -95; x <= -82; x += 4.3) piece(M.yellow, x, .006, 36, .12, .004, 14);
    // Closed storeroom behind the hall: roofed over.
    floorRect(M.concrete, -2, 14, -97, -80, 6.4);
  }

  // ---------- Walls from the colliders, lintels over doorways ----------
  const WALL = { facade: M.brick, yard: M.brick, stone: M.stone, low: M.stone, glass: null };
  const SURFACE = { tile: null, concrete: M.concrete, plaster: M.plaster, metal: M.plate };
  function wallBox(o, y1 = 0, y2 = o.height) {
    const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz;
    if (o.look === 'glass') {
      // Greenhouse: stone plinth, mullions, glazing, transom.
      box(M.stone, x1, x2, 0, Math.min(.9, y2), z1, z2); if (y2 <= .9) return;
      piece(M.glass, o.x, .9, o.z, x2 - x1, y2 - .9, z2 - z1);
      const long = Math.max(x2 - x1, z2 - z1), along = x2 - x1 > z2 - z1;
      for (let t = 0; t <= long + 1e-6; t += 2.2) piece(M.frame, along ? x1 + t : o.x, .9, along ? o.z : z1 + t, .12, y2 - .9, .12);
      for (const yy of [3.6, 6.8]) piece(M.frame, o.x, yy, o.z, along ? long : .1, .08, along ? .1 : long);
      return;
    }
    const m = WALL[o.look] || SURFACE[o.surface];
    if (m) { box(m, x1, x2, y1, y2, z1, z2); return; }
    const band = 1.25;
    if (y1 < band) box(M.dirtyTile, x1, x2, y1, Math.min(band, y2), z1, z2, { skip: ['bottom', 'top'] });
    if (y2 > band) box(M.tile, x1, x2, Math.max(band, y1), y2, z1, z2);
  }
  function buildWalls(obstacles) {
    const lines = new Map();
    for (const o of obstacles) {
      if (o.kind !== 'wall') continue; wallBox(o);
      const axis = o.hx > o.hz ? 'x' : 'z', fixed = axis === 'x' ? o.z : o.x, key = axis + ':' + fixed.toFixed(2);
      if (!lines.has(key)) lines.set(key, []); lines.get(key).push({ o, a: axis === 'x' ? o.x - o.hx : o.z - o.hz, b: axis === 'x' ? o.x + o.hx : o.z + o.hz });
    }
    for (const [key, spans] of lines) {
      const [axis, fixedText] = key.split(':'), fixed = +fixedText; spans.sort((p, q) => p.a - q.a);
      for (let k = 0; k + 1 < spans.length; k++) {
        const left = spans[k], right = spans[k + 1]; if (right.a - left.b < .2) continue;
        const centre = (left.b + right.a) / 2, height = Math.max(left.o.height, right.o.height);
        const d = DOORS.find(d => d.axis === axis && Math.abs(d.fixed - fixed) < .3 && Math.abs(d.centre - centre) < .5);
        const probe = s => axis === 'x' ? ROOM[roomAt(centre, fixed + s)] : ROOM[roomAt(fixed + s, centre)];
        const ceil = r => !r || !roofed(r) ? Infinity : r.ceiling;
        const opening = d ? d.height : Math.min(ceil(probe(.6)), ceil(probe(-.6)));
        if (opening < height - .05) wallBox({ ...left.o, ...(axis === 'x' ? { x: centre, hx: (right.a - left.b) / 2 } : { z: centre, hz: (right.a - left.b) / 2 }) }, opening, height);
        if (d) {
          for (const at of [left.b, right.a]) axis === 'x' ? piece(M.dark, at, 0, fixed, .12, d.height, .36) : piece(M.dark, fixed, 0, at, .36, d.height, .12);
          axis === 'x' ? piece(M.dark, centre, d.height - .02, fixed, right.a - left.b + .24, .12, .36) : piece(M.dark, fixed, d.height - .02, centre, .36, .12, right.a - left.b + .24);
        }
      }
    }
    // Station and botanical archive: architectural fittings mounted on the
    // actual solid facade segments. All protrusions are above head height.
    // Never bridge door gaps or alter colliders.
    for(const o of obstacles){
      if(o.kind!=='wall'||!['facade','stone'].includes(o.look)||o.height<3.4)continue;
      const station=o.look==='facade',alongX=o.hx>o.hz,len=2*(alongX?o.hx:o.hz);
      if(len<2.6)continue;
      const side=station?(alongX?(o.z<70?-1:1):(o.x<-88?-1:1)):(alongX?(o.z<-82?-1:1):(o.x<0?-1:1));
      const face=(alongX?o.z:o.x)+side*((alongX?o.hz:o.hx)+.045);
      const fitting=(t,y,w,h,d,m)=>alongX?piece(m,o.x+t,y,face,w,h,d):piece(m,face,y,o.z+t,d,h,w);
      // Rain cap and recessed fascia, contrasted with the original brick or stone.
      const top=o.height-.22;
      fitting(0,top,len-.16,.13,.18,station?M.concrete:M.stone);
      if(o.height>=6){
        fitting(0,top-.32,len-.32,.085,.12,station?M.dark:M.concrete);
        // Downpipe segments stay above the player and terminate at the cornice.
        for(const offset of [-len*.38,len*.38]){
          fitting(offset,3.05,.085,Math.max(.15,top-3.05),.12,station?M.steel:M.paintedMetal);
          for(let yy=3.4;yy<top-.15;yy+=1.35)fitting(offset,yy,.15,.055,.15,M.dark);
        }
      }
    }
    // Caserne: white cornices above the two shaped door surrounds.
    piece(M.white, -80.2, 3.4, 59, .12, .3, 30); piece(M.white, -80.2, 7.6, 85, .12, .35, 22);
    stats.casernePortals=attachM01CasernePortals(T,DOORS,obstacles,{M,add:o=>{if(o.userData.portalId==='portail')baySurround.push(o);
      if(o.userData.portalId==='service')serviceSurround.push(o);add(o);}});
    // Archives: cornice, stone pilasters on the north facade.
    piece(M.stone, -8, 6.4, -68, 44.6, .4, .7); for (let x = -28; x <= 12; x += 5) if (Math.abs(x - 6) > 2.4) piece(M.stone, x, 0, -67.75, .6, 6.4, .3);
  }

  // ---------- Props ----------
  const equipment = createM01Equipment(T, root, { M, low, sign, signTex, computer: details.computer,workbenchFallback });
  const rotors = [];
  function vehicle(o, kind) {
    const along=o.hx>o.hz,L=(along?o.hx:o.hz)*2,W=(along?o.hz:o.hx)*2;
    // Keep exactly the authored visual centre and collider envelope. The cab
    // faces the bay opening in its original world orientation.
    const g=createRescueVehicle(T,{
      kind,length:L,width:W,low,M,livery:'aegis-worn',
      signTexture:(id)=>signTex([id,'AEGIS · VESPER'],{bg:null,fg:kind==='vsav'?'#a3241c':'#e9e3d7',w:512,h:128})
    });
    g.position.set(o.x,0,o.z);
    if(!along)g.rotation.y=Math.PI/2;
    root.add(g);
    stats.meshes+=g.children.length;
    stats.vehicles=(stats.vehicles||0)+1;
  }
  let veilleLocker=null;
  const veilleAction=INTERACTIONS.find(i=>i.id==='casier');
  const veillePhoto=canvasTexture(T,96,116,(c,w,h)=>{
    c.fillStyle='#ded1b5';c.fillRect(0,0,w,h);
    const g=c.createLinearGradient(0,0,0,95);g.addColorStop(0,'#747c81');g.addColorStop(1,'#293943');
    c.fillStyle=g;c.fillRect(7,7,82,87);
    for(const [x,y,s] of [[28,53,1.05],[62,49,.92],[42,72,.72],[67,74,.62]]){
      c.fillStyle='#bba695';c.beginPath();c.arc(x,y,7*s,0,TAU);c.fill();
      c.fillStyle='#534d47';c.beginPath();c.ellipse(x,y-3*s,7.6*s,5.6*s,0,Math.PI,TAU);c.fill();
      c.fillStyle='#4b4c52';c.beginPath();c.ellipse(x,y+13*s,11*s,10*s,0,Math.PI,TAU);c.fill();
    }
    c.font='8px monospace';c.fillStyle='#40352f';c.fillText('VESPER / 2189',13,108);
  });
  const veillePhotoMat = new T.MeshStandardMaterial({map:veillePhoto,roughness:.89});
  function dress(o) {
    const furnishing=roomFittingAt(o);
    if(furnishing){stats.roomFittings??={};stats.roomFittings[furnishing]=attachM01RoomFitting(T,(furnishing==='vestiaires'||furnishing==='bureau')?root:(technicalScope?.root??root),o,M,furnishing,{low});}

    if(o.kind==='fps-cover')return;
    const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz, w = o.hx * 2, d = o.hz * 2, h = o.height, along = w >= d;
    if(['terminal-desk','workbench'].includes(o.kind)&&equipment.dress(o))return;
    // Furniture gets authored, recognizable geometry instead of collision proxies.
    // Greenhouse 'bed' remains a PLANT BED, not a sleeping mattress.
    if(!['rack','cabinet','lockers','radio-table','map-table','display','bench','reception','desk'].includes(o.kind)&&(furnishings.dress(o)||stationGear.dress(o)))return;
    switch (o.kind) {
      case 'drill-tower': {
        // Non-traversable training tower: actual facade openings with shallow dark recesses,
        // continuous collision core retained; rail assemblies stay inside the footprint.
        const inset=.22,core=x2-inset;
        box(M.concrete,x1,core,0,h,z1,z2);
        const opening=1.15,baseZ=o.z-opening/2;
        for(let level=0;level<4;level++){
          const floor=level*3,lo=floor+.75,hi=floor+2.20;
          box(M.concrete,core,x2,floor,lo,z1,z2);
          box(M.concrete,core,x2,hi,floor+3,z1,z2);
          box(M.concrete,core,x2,lo,hi,z1,baseZ);
          box(M.concrete,core,x2,lo,hi,baseZ+opening,z2);
          piece(M.black,core+.014,lo,o.z,.022,hi-lo,opening);
          for(const zz of [baseZ+.035,baseZ+opening-.035])piece(M.steel,x2-.04,lo,zz,.07,hi-lo,.06);
          piece(M.steel,x2-.05,lo,o.z,.14,.075,opening);
          piece(M.stone,x2-.06,hi-.05,o.z,.13,.085,opening+.16);
          for(let k=0;k<3;k++)piece(M.steel,x2-.035,lo+.09,o.z-.43+k*.43,.035,.66,.025);
          piece(M.steel,x2-.03,lo+.75,o.z,.035,.045,opening);
          if(level>0){piece(M.plate,x2-.10,floor+.12,o.z,.16,.12,1.66);piece(M.dark,x2-.05,floor+.20,o.z,.06,.05,1.66);}
        }
        for(const xx of [x1+.13,x2-.13])for(const zz of [z1+.13,z2-.13])piece(M.steel,xx,h-.66,zz,.055,.66,.055);
        for(const zz of [z1+.13,z2-.13])piece(M.steel,o.x,h-.055,zz,w-.20,.055,.055);
        for(const xx of [x1+.13,x2-.13])piece(M.steel,xx,h-.055,o.z,.055,.055,d-.20);
        break;
      }
      case 'fuel-tank': {
        // Horizontal diesel tank with dished ends, two saddles and a service manifold.
        const r=Math.min(o.hx-.11,.78),cy=r+.37,span=d-.28;
        cylinder(M.paintedMetal,o.x,cy,o.z,r,span-.44,{axis:'z',segments:low?14:24});
        for(const s of [-1,1]){
          const cap=new T.Mesh(new T.SphereGeometry(r,low?12:20,low?8:12),M.paintedMetal);
          cap.scale.z=.22/r;cap.position.set(o.x,cy,o.z+s*(span-.44)/2);add(cap);
          piece(M.dark,o.x,.035,o.z+s*d*.30,w-.09,.12,.43);
          piece(M.steel,o.x,.12,o.z+s*d*.30,w-.33,.26,.23);
          const band=new T.Mesh(new T.TorusGeometry(r+.015,.035,6,low?16:28),M.dark);band.position.set(o.x,cy,o.z+s*d*.24);add(band);
        }
        cylinder(M.steel,o.x,cy+r+.045,o.z-.65,.085,.09,{segments:12});
        cylinder(M.dark,o.x,cy+r+.11,o.z-.65,.11,.06,{segments:12});
        cylinder(M.steel,o.x+.34,cy+r-.04,o.z+.65,.035,.28,{axis:'x',segments:10});
        cylinder(M.steel,o.x+.46,cy+r+.06,o.z+.65,.035,.19,{segments:10});
        const vent=new T.Mesh(new T.CylinderGeometry(.065,.065,.045,12),M.dark);vent.position.set(o.x+.46,cy+r+.17,o.z+.65);add(vent);
        const portZ=o.z+.95;
        cylinder(M.steel,o.x+r-.02,.53,portZ,.055,.26,{axis:'x',segments:10});
        const valve=new T.Mesh(new T.TorusGeometry(.105,.022,6,14),M.red);valve.rotation.y=Math.PI/2;valve.position.set(o.x+r+.07,.66,portZ);add(valve);
        for(const i of [0,1,2]){const spoke=new T.Mesh(new T.BoxGeometry(.02,.17,.018),M.red);spoke.rotation.x=i*Math.PI/3;spoke.position.copy(valve.position);add(spoke);}
        break;
      }
      case 'car': {
        const along=w>d;
        const vehicle=createCivilCar(T,{length:Math.max(w,d),width:Math.min(w,d),low,M});
        vehicle.position.set(o.x,0,o.z);
        if(!along)vehicle.rotation.y=Math.PI/2;
        add(vehicle);
        if(o.x===-91&&o.z===40){
          stats.cc0Car='loading';
          void installM01WreckedCar(T,vehicle,{length:Math.max(w,d),width:Math.min(w,d),height:h,low,renderer}).then(ok=>{stats.cc0Car=ok?'loaded':'fallback';});
        }
        break;
      }
      case 'generator': {
        // Acoustic enclosure with skid, separate access leaves, radiator grille and silencer.
        const base=.19,top=h-.15,front=z2-.075;
        piece(M.dark,o.x,0,o.z,w-.04,.15,d-.04);
        for(const z of [z1+.13,z2-.13])piece(M.steel,o.x,.025,z,w-.12,.17,.15);
        const face=x2-.012,fanY=h*.53,fanR=.43,well=x2-.22;
        // Recess the end wall. A fan must not be drawn over an opaque panel.
        box(M.rust,x1+.055,well,base,top,z1+.075,z2-.075);
        box(M.rust,well,x2-.052,base,fanY-fanR,z1+.075,z2-.075);
        box(M.rust,well,x2-.052,fanY+fanR,top,z1+.075,z2-.075);
        box(M.rust,well,x2-.052,fanY-fanR,fanY+fanR,z1+.075,o.z-fanR);
        box(M.rust,well,x2-.052,fanY-fanR,fanY+fanR,o.z+fanR,z2-.075);
        piece(M.plate,o.x,top,o.z,w-.02,.12,d-.02);
        const bay=(w-.28)/3;
        for(let i=0;i<3;i++){
          const xx=x1+.14+(i+.5)*bay;
          piece(M.dark,xx,.27,front+.011,bay-.036,top-.32,.026);
          piece(M.paintedMetal,xx,.31,front+.033,bay-.09,top-.40,.029);
          for(const y of [.48,top-.22])piece(M.steel,xx-bay*.39,y,front+.054,.065,.10,.018);
          piece(M.dark,xx+bay*.29,.94,front+.066,.15,.035,.026);
          if(i!==1){
            for(let k=0;k<(low?7:13);k++)piece(M.dark,xx, .44+k*(top-.78)/(low?6:12),front+.053,bay*.60,.036,.014);
          }else{
            piece(M.dark,xx,1.21,front+.056,.43,.32,.034);
            piece(M.screenOff,xx-.04,1.37,front+.078,.22,.11,.008);
            for(const j of [-1,0,1])piece(j===1?M.redGlow:M.green,xx+j*.10,1.27,front+.083,.035,.035,.011);
          }
        }
        // AXIAL EXTRACTION: intake/motor at -X; guard and discharge at +X (accessible aisle).
        // Everything including the protective grille remains inside the existing end-wall envelope.
        cylinder(M.dark,well+.015,fanY,o.z,fanR-.025,.030,{axis:'x',segments:low?20:32});
        cylinder(M.steel,well+.052,fanY,o.z,.115,.075,{axis:'x',segments:16});
        const fan=new T.Group();fan.name='AEGIS07 / ventilateur axial - face couloir +X';
        fan.position.set(face-.105,fanY,o.z);
        const hub=new T.Mesh(new T.CylinderGeometry(.10,.10,.065,16),M.steel);
        hub.rotation.z=-Math.PI/2;fan.add(hub);
        // Seven discrete swept, pitched blades. Local rotor axis +X.
        const bladeMat=M.plate.clone();bladeMat.side=T.DoubleSide;
        const bladeGeo=new T.BufferGeometry(),pts=[[-.024,.095,-.026],[.020,.19,-.058],[.037,.39,-.108],[.007,.395,-.023],[-.019,.22,.036],[-.027,.10,.037]];
        bladeGeo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));bladeGeo.setIndex([0,1,5,1,4,5,1,2,4,2,3,4]);bladeGeo.computeVertexNormals();
        for(let k=0;k<7;k++){const b=new T.Mesh(bladeGeo,bladeMat);b.rotation.x=k*2*Math.PI/7;fan.add(b);}
        add(fan);rotors.push(fan);
        const cap=new T.Mesh(new T.SphereGeometry(.070,12,8),M.steel);cap.scale.x=.40;cap.position.set(face-.065,fanY,o.z);add(cap);
        for(const rr of [.18,.31,.42]){const guard=new T.Mesh(new T.TorusGeometry(rr,.012,6,low?18:32),M.steel);guard.rotation.y=Math.PI/2;guard.position.set(face,fanY,o.z);add(guard);}
        for(let k=0;k<8;k++){const t=k*Math.PI/4,bar=new T.Mesh(new T.BoxGeometry(.013,.39,.018),M.steel);bar.position.set(face,fanY+Math.cos(t)*.205,o.z+Math.sin(t)*.205);bar.rotation.x=t;add(bar);}
        for(const sy of [-1,1])for(const sz of [-1,1])cylinder(M.steel,face-.008,fanY+sy*.40,o.z+sz*.40,.018,.018,{axis:'x',segments:8});
        cylinder(M.steel,x1+.48,h-.10,o.z,.11,.36,{segments:14});
        cylinder(M.dark,x1+.48,h+.09,o.z,.17,.18,{segments:14});
        sign(signTex(['GROUPE ÉLECTROGÈNE','125 kVA · STATION 07'],{bg:'#d8a91f',fg:'#16181a',w:512,h:128}),o.x,1.47,z1-.003,Math.PI,1.52,.38);
        break;
      }
      case 'day-tank': {
        // Bunded day tank with a real fill neck, level indicator, drain and support feet.
        piece(M.dark,o.x,0,o.z,w-.03,.15,d-.03);
        for(const sx of [-1,1])for(const sz of [-1,1])piece(M.steel,o.x+sx*(o.hx-.18),.13,o.z+sz*(o.hz-.18),.17,.23,.17);
        const shell=new T.Mesh(new T.CapsuleGeometry(.36,.44,low?5:8,low?10:16),M.paintedMetal);
        shell.scale.set((w-.16)/.72,(h-.44)/1.16,(d-.18)/.72);shell.position.set(o.x,(h-.44)/2+.35,o.z);add(shell);
        cylinder(M.steel,o.x,h-.13,o.z-.35,.06,.22,{segments:12});
        cylinder(M.dark,o.x,h-.025,o.z-.35,.085,.055,{segments:12});
        piece(M.steel,x2-.034,.45,o.z+.31,.055,.77,.13);
        piece(M.screenOff,x2+.002,.51,o.z+.31,.012,.65,.064);
        piece(M.amber,x2+.013,.53,o.z+.31,.013,.32,.030);
        for(let k=0;k<5;k++)piece(M.white,x2+.014,.55+k*.135,o.z+.36,.014,.014,.025);
        cylinder(M.steel,o.x+.25,.32,z2-.14,.036,.23,{axis:'z',segments:10});
        break;
      }
      case 'switchboard': {
        // Separate electrical enclosures, door seam, hinges, breaker handles, pilot lamps.
        box(M.plate,x1+.025,x2-.055,.10,h-.06,z1+.03,z2-.03);
        piece(M.dark,o.x,0,o.z,w-.08,.10,d-.08);
        const bz=(d-.13)/2;
        for(let i=0;i<2;i++){
          const zz=z1+.065+(i+.5)*bz;
          piece(M.dark,x2-.036,.18,zz,.032,h-.28,bz-.023);
          piece(M.paintedMetal,x2-.010,.22,zz,.025,h-.36,bz-.055);
          for(const y of [.36,h-.36])piece(M.steel,x2+.006,y,zz-bz*.38,.026,.13,.046);
          piece(M.dark,x2+.018,.93,zz+bz*.30,.036,.19,.042);
          piece(M.black,x2+.014,1.41,zz,.026,.34,.45);
          for(let k=0;k<3;k++){
            piece(k===0?M.redGlow:M.green,x2+.034,1.64,zz+(k-1)*.12,.025,.048,.048);
            piece(M.steel,x2+.029,1.46,zz+(k-1)*.12,.025,.095,.064);
            piece(M.dark,x2+.046,1.49,zz+(k-1)*.12,.035,.047,.049);
          }
          sign(signTex(['AEGIS 07',i===0?'ARRIVÉE BT':'DÉPARTS'],{bg:'#d8a91f',fg:'#16181a',w:256,h:128}),x2+.024,1.91,zz,Math.PI/2,.49,.21);
        }
        break;
      }
      case 'console': {
        // Dispatch workstation along west wall: leg clearance, integrated cable tray and displays.
        piece(M.plate,o.x,h-.075,o.z,w,.075,d);
        for(const z of [z1+.13,o.z,z2-.13])for(const x of [x1+.12,x2-.12])piece(M.steel,x,.03,z,.075,h-.105,.075);
        piece(M.dark,x1+.095,.23,o.z,.10,.46,d-.15);
        for(let k=-1;k<=1;k++){
          const zz=o.z+k*2.15;
          piece(M.dark,x2-.34,h+.012,zz,.28,.022,.47);
          for(let ix=0;ix<4;ix++)for(let iz=0;iz<9;iz++)piece(M.steel,x2-.44+ix*.06,h+.035,zz-.19+iz*.047,.042,.008,.036);
          piece(M.dark,x2-.32,h+.015,zz+.36,.18,.018,.14);
          const mouse=new T.Mesh(new T.SphereGeometry(.062,10,6),M.black);mouse.scale.set(1,.44,.78);mouse.position.set(x2-.32,h+.035,zz+.36);add(mouse);
        }
        break;
      }
      case 'radio-table': {
        piece(M.wood,o.x,h-.07,o.z,w,.07,d);
        for(const sx of [-1,1])for(const sz of [-1,1])piece(M.steel,o.x+sx*(o.hx-.12),.03,o.z+sz*(o.hz-.10),.07,h-.10,.07);
        const rx=o.x-.64,rz=o.z+.10;
        piece(M.dark,rx,h,rz,.67,.26,.38);
        piece(M.plate,rx,h+.035,rz-.198,.64,.20,.025);
        piece(M.screenOff,rx-.11,h+.15,rz-.213,.25,.07,.012);
        piece(M.amber,rx-.11,h+.174,rz-.222,.16,.022,.008);
        for(const dx of [.16,.26])cylinder(M.dark,rx+dx,h+.14,rz-.22,.039,.037,{axis:'z',segments:12});
        for(let k=0;k<6;k++)piece(M.black,rx-.23+k*.082,h+.057,rz-.214,.043,.026,.008);
        cylinder(M.steel,rx+.25,h+.49,rz+.11,.012,.48,{segments:8});
        piece(M.dark,o.x+.40,h+.012,o.z-.12,.16,.04,.22);
        cylinder(M.black,o.x+.40,h+.112,o.z-.12,.039,.15,{segments:10});
        cylinder(M.steel,o.x+.40,h+.192,o.z-.12,.051,.035,{segments:12});
        break;
      }
      case 'map-table': {
        piece(M.wood,o.x,h-.075,o.z,w,.075,d);
        for(const sx of [-1,1])for(const sz of [-1,1])piece(M.steel,o.x+sx*(o.hx-.12),.03,o.z+sz*(o.hz-.12),.075,h-.105,.075);
        piece(M.steel,o.x,.16,o.z,w-.17,.04,d-.16);
        const mp=new T.Mesh(new T.PlaneGeometry(w-.23,d-.23),new T.MeshStandardMaterial({map:mapTex,roughness:.91}));mp.rotation.x=-Math.PI/2;mp.position.set(o.x,h+.008,o.z);add(mp);
        for(const sx of [-1,1])for(const sz of [-1,1])piece(M.dark,o.x+sx*(o.hx-.18),h+.013,o.z+sz*(o.hz-.18),.10,.025,.10);
        cylinder(M.red,o.x+.44,h+.025,o.z+.34,.009,.19,{axis:'x',segments:8});
        break;
      }
      case 'lockers': {
        // Room-facing doors on correct axes, with structural side walls and an individual name holder.
        const span=along?w:d,depth=along?d:w,n=Math.round(span/.6),bay=span/n;
        const veille=veilleLockerBay(o,veilleAction);
        const world=(u,v)=>along?[o.x+u,o.z-v]:[o.x+v,o.z+u];
        const panel=(m,u,y,v,su,sy,sv)=>{const [xx,zz]=world(u,v);piece(m,xx,y,zz,along?su:sv,sy,along?sv:su);};
        panel(M.plate,0,.065,-depth/2+.03,span-.04,h-.11,.05);
        panel(M.dark,0,0,0,span-.04,.085,depth-.04);
        panel(M.plate,0,h-.065,0,span-.025,.065,depth-.025);
        for(let i=0;i<=n;i++)panel(M.steel,-span/2+.025+i*(span-.05)/n,.08,0,.045,h-.15,depth-.07);
        for(let i=0;i<n;i++){
          const u=-span/2+(i+.5)*bay,v=depth/2-.025;
          if(veille?.index===i){veilleLocker=buildVeilleLocker(T,root,{M,low,bay:veille,photoMaterial:veillePhotoMat});continue;}
          panel(M.dark,u,.11,v-.02,bay-.038,h-.20,.027);
          panel(M.paintedMetal,u,.13,v,bay-.065,h-.24,.028);
          for(let k=0;k<5;k++)panel(M.dark,u,h-.36-k*.036,v+.018,bay*.55,.012,.011);
          panel(M.dark,u+bay*.29,.94,v+.025,.045,.16,.04);
          panel(M.steel,u,h-.20,v+.021,.16,.064,.012);
          panel(M.paper,u,h-.19,v+.029,.13,.042,.006);
          for(const y of [.35,h-.30])panel(M.steel,u-bay*.44,y,v+.018,.025,.10,.025);
        }
        break;
      }
      case 'bench': {
        const span=along?w:d,depth=along?d:w;
        for(let k=0;k<4;k++){
          const pos=(k-1.5)*depth/4;
          piece(M.wood,o.x+(along?0:pos),h-.065,o.z+(along?pos:0),along?span-.06:depth/4-.018,.065,along?depth/4-.018:span-.06);
        }
        for(const u of [-span*.36,span*.36])for(const v of [-depth*.33,depth*.33]){
          const xx=o.x+(along?u:v),zz=o.z+(along?v:u);
          piece(M.steel,xx,.025,zz,.055,h-.09,.055);
          piece(M.black,xx,0,zz,.085,.025,.085);
        }
        for(const v of [-depth*.33,depth*.33])piece(M.steel,o.x+(along?0:v),.15,o.z+(along?v:0),along?span*.74:.04,.04,along?.04:span*.74);
        break;
      }
      case 'vsav': case 'fpt': vehicle(o, o.kind); break;
      case 'ari-rack': box(M.steel, x1, x2, 0, h, z1, z2, { skip: ['bottom', '+x'] }); for (let k = 0; k < 6; k++) for (const y of [.35, 1.15]) cylinder(M.yellow, o.x + .1, y + .35, z1 + .35 + k * (d - .7) / 5, .1, .6); break;
      case 'hose-rack': box(M.steel, x1, x2, 0, h, z1, z2, { skip: ['bottom', '+x'] }); for (let k = 0; k < 4; k++) for (const y of [.5, 1.3]) { const c = cylinder(M.white, o.x + .15, y, z1 + .5 + k * (d - 1) / 3, .28, .12, { axis: 'x', segments: 14 }); c.material = M.white; } break;
      case 'workbench': {
        // Steel bench with separate legs, braces, drawer bank, perforated toolboard and tools.
        piece(M.wood,o.x,h-.07,o.z,w,.07,d);
        for(const sx of [-1,1])for(const sz of [-1,1])piece(M.steel,o.x+sx*(o.hx-.095),.025,o.z+sz*(o.hz-.09),.075,h-.095,.075);
        piece(M.steel,o.x,.18,z2-.08,w-.12,.06,.06);
        for(const side of [-1,1])piece(M.steel,o.x+side*(o.hx-.10),.18,o.z,.06,.06,d-.15);
        const drawerX=x2-.49,front=z1+.025;
        piece(M.plate,drawerX,.16,o.z,.82,h-.24,d-.13);
        for(let i=0;i<3;i++){const y=.20+i*.22;piece(M.dark,drawerX,y,front,.77,.193,.026);piece(M.steel,drawerX,y+.136,front-.022,.33,.027,.035);}
        piece(M.paintedMetal,o.x,h+.10,z2-.04,w-.12,.69,.045);
        for(let col=0;col<(low?16:24);col++)for(let row=0;row<4;row++)piece(M.dark,x1+.15+col*(w-.3)/(low?15:23),h+.17+row*.16,z2-.07,.023,.023,.005);
        for(let k=0;k<5;k++){
          const xx=x1+.35+k*.40,yy=h+.31+(k%2)*.12,zz=z2-.12;
          const shaft=new T.Mesh(new T.CylinderGeometry(.013,.013,.21,8),M.steel);shaft.position.set(xx,yy,zz);add(shaft);
          if(k%2===0){const jaw=new T.Mesh(new T.TorusGeometry(.045,.013,6,12,Math.PI*1.55),M.steel);jaw.position.set(xx,yy+.12,zz);add(jaw);}
          else cylinder(M.red,xx,yy-.10,zz,.029,.10,{segments:8});
        }
        // Bench vice: fixed jaw, slide, moving jaw and screw handle.
        const vx=x1+.42,vz=o.z-.22;piece(M.dark,vx,h,vz,.32,.045,.30);
        piece(M.red,vx,h+.044,vz,.20,.13,.26);
        for(const s of [-1,1])piece(M.steel,vx+s*.10,h+.174,vz,.055,.085,.19);
        cylinder(M.steel,vx+.20,h+.112,vz,.025,.32,{axis:'x',segments:10});
        cylinder(M.dark,vx+.34,h+.112,vz,.014,.20,{axis:'z',segments:8});
        break;
      }
      case 'planter': {
        // Recessed soil bed, separate masonry courses and capstones.
        const t=.17,b=.13;
        box(M.stone,x1,x2,0,b,z1,z2);
        for(const [a,c] of [[x1,x1+t],[x2-t,x2]])box(M.stone,a,c,b,h-.10,z1,z2);
        for(const [a,c] of [[z1,z1+t],[z2-t,z2]])box(M.stone,x1+t,x2-t,b,h-.10,a,c);
        for(const side of [-1,1]){
          piece(M.stone,o.x+side*(o.hx-t/2),h-.11,o.z,t+.04,.11,d-.03);
          piece(M.stone,o.x,h-.11,o.z+side*(o.hz-t/2),w-2*t,.11,t+.04);
          for(let k=0;k<3;k++)piece(M.dark,o.x+side*(o.hx-.005),.18,o.z-d*.25+k*d*.25,.015,.055,.065);
        }
        details.planting({...o,hx:o.hx-t+.10,hz:o.hz-t+.10,height:h-.20},low?4:7);
        break;
      }
      case 'reception': counterFurniture.reception(o); break;
      case 'display': {
        const plinth=.61;
        piece(M.woodDark,o.x,.07,o.z,w-.05,plinth-.10,d-.05);
        piece(M.dark,o.x,0,o.z,w-.12,.07,d-.12);
        piece(M.wood,o.x,plinth-.03,o.z,w,.06,d);
        for(const sx of [-1,1])for(const sz of [-1,1])piece(M.steel,o.x+sx*(o.hx-.035),plinth+.03,o.z+sz*(o.hz-.035),.05,h-plinth-.08,.05);
        for(const yy of [plinth+.05,h-.05]){
          for(const sz of [-1,1])piece(M.steel,o.x,yy,o.z+sz*(o.hz-.04),w-.07,.04,.04);
          for(const sx of [-1,1])piece(M.steel,o.x+sx*(o.hx-.04),yy,o.z,.04,.04,d-.07);
        }
        for(const sx of [-1,1])piece(M.glass,o.x+sx*(o.hx-.04),plinth+.09,o.z,.010,h-plinth-.16,d-.12);
        for(const sz of [-1,1])piece(M.glass,o.x,plinth+.09,o.z+sz*(o.hz-.04),w-.12,h-plinth-.16,.010);
        piece(M.glass,o.x,h-.044,o.z,w-.12,.012,d-.12);
        // Archived field log resting on an individual inclined support.
        piece(M.woodDark,o.x-.24,plinth+.06,o.z,.34,.06,.26);
        const book=new T.Mesh(new T.BoxGeometry(.32,.038,.24),M.paper);book.rotation.x=-.18;book.position.set(o.x-.24,plinth+.16,o.z);add(book);
        piece(M.plate,o.x+.24,plinth+.06,o.z,.22,.045,.14);
        piece(M.paper,o.x+.24,plinth+.107,o.z,.19,.008,.11);
        break;
      }
      case 'desk': {
        if(technicalScope&&m01BivouacModel(o)){
          const fallbackDesk=createArchiveFurniture(T,technicalScope.root,M,low);
          fallbackDesk.desk(o);fallbackDesk.finish();
        }else archiveFurniture.desk(o);
        break;
      }
      case 'shelves': {
        // Open bays: books sit on real shelves, visible in front of a thin back.
        piece(M.woodDark,o.x,0,z2-.025,w,h,.05);
        for(const side of [-1,1])piece(M.wood,o.x+side*(o.hx-.035),0,o.z,.07,h,d);
        for(let y=.1;y<h-.1;y+=.45){piece(M.wood,o.x,y,o.z,w,.045,d);
          for(let k=0;k<20;k++){const xx=x1+.25+k*(w-.5)/19,bh=.26+rng()*.09;
            piece(k%3?M.woodDark:M.cardboard,xx,y+.05,z1+.20,.12+rng()*.07,bh,.28);
            piece(M.paper,xx,y+.10,z1+.054,.07,.025,.008);
          }
        }break;
      }
      case 'stove': {
        // Compact field heater: foot ring, combustion enclosure, service door and flue stub.
        cylinder(M.dark,o.x,.055,o.z,.255,.11,{segments:low?12:20});
        cylinder(M.paintedMetal,o.x,.275,o.z,.225,.33,{segments:low?12:20});
        cylinder(M.steel,o.x,.45,o.z,.242,.045,{segments:16});
        piece(M.black,o.x,.175,z2-.055,.26,.18,.022);
        piece(M.plate,o.x,.194,z2-.036,.22,.132,.02);
        piece(M.dark,o.x+.092,.24,z2-.015,.035,.025,.045);
        for(let i=0;i<4;i++)piece(M.dark,o.x-.066+i*.045,.19,z2-.021,.022,.047,.006);
        cylinder(M.steel,o.x,.48,o.z-.085,.06,.04,{segments:10});
        break;
      }
      case 'rack': {
        // Room-facing server rack, with U-rails, independent chassis, grills and patch leads.
        // In the copy room the rear wall is +Z, therefore the equipment faces -Z.
        const face=z1+.045;
        piece(M.dark,o.x,0,o.z,w-.04,.10,d-.04);
        piece(M.plate,o.x,h-.065,o.z,w-.02,.065,d-.02);
        piece(M.plate,o.x,.10,z2-.034,w-.04,h-.19,.05);
        for(const sx of [-1,1])for(const zz of [z1+.055,z2-.055])piece(M.steel,o.x+sx*(o.hx-.055),.10,zz,.064,h-.18,.064);
        for(const sx of [-1,1])piece(M.plate,o.x+sx*(o.hx-.026),.15,o.z,.033,h-.25,d-.15);
        for(let k=0;k<4;k++){
          const y=.18+k*(h-.32)/4,hh=(h-.32)/4-.028;
          piece(M.dark,o.x,y,o.z,w-.22,hh,d-.18);
          piece(M.plate,o.x,y+.018,face,w-.16,hh-.04,.045);
          for(let l=0;l<4;l++)piece(M.black,x1+.19+l*(w-.38)/3,y+.07,face-.027,.035,hh*.31,.008);
          for(const sx of [-1,1])piece(M.steel,o.x+sx*(o.hx-.12),y+.035,face-.035,.027,hh-.07,.025);
          piece(M.screenOff,x2-.22,y+hh*.57,face-.028,.09,.04,.013);
          piece(k%3?M.cyan:M.amber,x2-.27,y+hh*.66,face-.036,.018,.018,.012);
        }
        // Distinct patch panel and short cable loops at upper rail.
        for(let i=0;i<2;i++){
          const xx=x1+.24+i*(w-.48);
          const cable=new T.Mesh(new T.TorusGeometry(.060,.009,5,12,Math.PI),i%2?M.red:M.dark);cable.rotation.z=Math.PI;cable.position.set(xx,h-.21,face-.037);add(cable);
        }
        sign(signTex(['ARCHIVES','COPIE LOCALE'],{bg:'#243139',w:256,h:128}),o.x,h-.115,z1-.002,Math.PI,.72,.16);
        break;
      }
      case 'stack': {
        // Mobile double-sided archival shelving: no solid metal block behind the folders.
        const bayN=4,bay=d/bayN,levels=5;
        piece(M.steel,o.x,.035,o.z,w-.03,.11,d-.04);
        for(let i=0;i<=bayN;i++)for(const sx of [-1,1])piece(M.plate,o.x+sx*(o.hx-.033),.14,z1+.035+i*(d-.07)/bayN,.054,h-.20,.065);
        piece(M.plate,o.x,h-.048,o.z,w-.02,.048,d-.02);
        piece(M.woodDark,o.x,.16,o.z,.04,h-.26,d-.10);
        for(let l=0;l<levels;l++){
          const y=.16+l*(h-.30)/levels;
          piece(M.steel,o.x,y,o.z,w-.06,.04,d-.05);
          for(let b=0;b<bayN;b++){
            const bz=z1+(b+.5)*bay;
            for(const sx of [-1,1]){
              const n=isM01RegisterStack(o)?2:(low?5:8);
              for(let k=0;k<n;k++){
                if((k+b+l)%7===0)continue;
                const zz=bz-bay*.43+(k+.5)*bay*.86/n,fw=bay*.86/n-.024,bh=.26+.055*((k+l)%3);
                piece(k%4===0?M.woodDark:k%3===0?M.fabric:M.cardboard,o.x+sx*.17,y+.042,zz,.26,bh,fw);
                piece(M.paper,o.x+sx*.306,y+.085,zz,.011,.09,fw*.63);
              }
            }
          }
        }
        for(const zz of [z1+.09,z2-.09]){
          piece(M.plate,o.x,.15,zz,w-.04,h-.22,.048);
          const wheel=new T.Mesh(new T.TorusGeometry(.105,.014,5,14),M.steel);wheel.position.set(o.x,1.10,zz+(zz<o.z?-.034:.034));add(wheel);
          cylinder(M.dark,o.x,1.10,zz,.026,.13,{axis:'z',segments:10});
        }
        break;
      }
      case 'terminal-desk':
        box(M.steel, x1, x2, 0, h, z1, z2);
        piece(M.dark, o.x, h, o.z, w + .02, .035, d + .02);
        for (const side of [-1, 1]) {
          piece(M.dark, o.x + side * w * .35, .14, z2 + .012, w * .25, h * .55, .025);
          piece(M.steel, o.x + side * w * .35, h * .46, z2 + .03, w * .12, .025, .015);
        }
        break;
      case 'cabinet': {
        // Herbarium flat files: shallow independent drawers with label holders, not full-height lockers.
        const cols=5,rows=7,bay=(w-.13)/cols,rh=(h-.22)/rows;
        piece(M.woodDark,o.x,0,o.z,w-.035,.12,d-.035);
        piece(M.wood,o.x,h-.055,o.z,w-.016,.055,d-.02);
        piece(M.woodDark,o.x,.12,o.z,w-.05,h-.23,.065);
        for(let i=0;i<=cols;i++)piece(M.woodDark,x1+.065+i*bay,.11,o.z,.05,h-.18,d-.05);
        for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
          const xx=x1+.065+(i+.5)*bay,y=.14+j*rh;
          for(const side of [-1,1]){
            const zz=o.z+side*(o.hz-.055);
            piece(M.wood,xx,y,zz,bay-.065,rh-.027,.065);
            piece(M.dark,xx,y+rh*.50,zz+side*.039,.19,.026,.036);
            piece(M.steel,xx,y+rh*.19,zz+side*.037,.13,.061,.012);
            piece(M.paper,xx,y+rh*.20,zz+side*.046,.106,.039,.006);
          }
        }
        break;
      }
      case 'bed':
        greenhousePlanters.dress(o);
        details.planting({...o,hx:o.hx-.26,hz:o.hz-.26,height:h-.24},low?7:12,{soil:false});
        break;
      case 'basin': buildGreenhouseBasin(T,root,o,{M,low}); break;
      case 'trunk': details.tree(o); break;
      default: break;
    }
  }
  // ---------- Doors ----------
  const doors = new Map();
  const SPEED = { fire: 1.3, glass: 1.8, wood: 1.4, sectional: .22, lift: .8 };
  function buildDoors() {
    const service=[];
    for (const d of DOORS) {
      const model = details.door(d, {
        paint: d.style === 'wood' ? M.woodDark : d.style === 'helix' ? M.helixWhite : M.plate,
        accent: M.helixRed || M.red, glass: M.glass
      },{batchFixed:d.id!=='portail'&&!M01_SERVICE_DOORS.includes(d.id)});
      // Swing into the room, not across the longitudinal corridor.
      if(d.id==='technique')model.root.rotation.y=-Math.PI/2;
      if(d.id==='portail')bayKit=streamM01Bay(d,model,baySurround,{low});
      if(M01_SERVICE_DOORS.includes(d.id))service.push({d,model,surround:d.id==='service'?serviceSurround:[]});
      doors.set(d.id, {d, model, state: d.open ? 'auto' : 'closed', open: 0});
    }
    serviceKit=streamM01ServiceDoors(service,{low,finishes:{paint:M.paintedMetal,concrete:M.concrete,steel:M.plate}});
  }
  function updateDoors(dt, player) {
    bayKit?.update(player);serviceKit?.update(player);
    for (const door of doors.values()) {
      const { d } = door; let target = door.state === 'open' ? 1 : 0;
      if (door.state === 'auto') { const dx = d.axis === 'x' ? player.x - d.centre : player.x - d.fixed, dz = d.axis === 'x' ? player.z - d.fixed : player.z - d.centre; target = Math.hypot(dx, dz) < 3.8 ? 1 : 0; }
      door.open += Math.sign(target - door.open) * Math.min(Math.abs(target - door.open), dt * (SPEED[d.style] || 1));
      door.model.update(door.open, door.state === 'closed');
      onDoorMotion(d, door.open);
    }
  }

  // ---------- Interaction devices and documents ----------
  const devices = new Map();let lastSignal=null,signalProgress={};
  function nearestFace(obstacles, x, z) {
    let best = null;
    for (const o of obstacles) {
      if (!['wall', 'console', 'radio-table', 'map-table', 'reception', 'desk', 'terminal-desk', 'lockers', 'generator', 'cabinet'].includes(o.kind)) continue;
      const dist = Math.hypot(Math.max(Math.abs(x - o.x) - o.hx, 0), Math.max(Math.abs(z - o.z) - o.hz, 0));
      if (dist < 3 && (!best || dist < best.dist)) best = { o, dist };
    }
    if (!best) return null;
    const { o } = best, ex = x - o.x, ez = z - o.z;
    if (Math.abs(ex) - o.hx > Math.abs(ez) - o.hz) { const sx = Math.sign(ex); return { o, x: o.x + sx * (o.hx + .01), z: Math.max(o.z - o.hz + .3, Math.min(o.z + o.hz - .3, z)), yaw: sx > 0 ? Math.PI / 2 : -Math.PI / 2, top: o.height }; }
    const sz = Math.sign(ez); return { o, x: Math.max(o.x - o.hx + .3, Math.min(o.x + o.hx - .3, x)), z: o.z + sz * (o.hz + .01), yaw: sz > 0 ? 0 : Math.PI, top: o.height };
  }
  function buildDevices(obstacles) {
    let seed = 11;
    for (const it of INTERACTIONS) {
      if (it.core) continue;
      const at = nearestFace(obstacles, it.x, it.z) || { x: it.x, z: it.z, yaw: 0, top: 1 }, g = new T.Group(); g.position.set(at.x, 0, at.z); g.rotation.y = at.yaw; root.add(g);
      const lamp = new T.Mesh(new T.BoxGeometry(.07, .07, .04), new T.MeshBasicMaterial({ color: 0xffb35c, toneMapped: false })); g.add(lamp);
      const table = at.o && ['console', 'radio-table', 'map-table', 'reception', 'desk', 'terminal-desk'].includes(at.o.kind);
      let moving = null, control = null;
      if (it.id === 'doc-tableau') { const b = new T.Mesh(new T.PlaneGeometry(1.6, 1), new T.MeshStandardMaterial({ map: boardTex, roughness: .6 })); b.position.set(0, 1.6, .02); g.add(b); lamp.position.set(.85, 1.1, .03); }
      else if (it.id === 'doc-radio') {
        const fallback=new T.Group();g.add(fallback);
        buildCaserneRadio(T,fallback,{top:at.top,M,low});lamp.position.set(.224,at.top+.263,.018);lamp.scale.setScalar(.28);
        dispatchSlots[it.id]={parent:g,fallback,x:0,y:at.top,z:0,lamp};
      }
      else if (it.id === 'casier') { moving=veilleLocker; lamp.position.set(0,1.80,.04); lamp.scale.setScalar(.45); lamp.visible=!!moving; }
      else if (it.id === 'gazole') { moving=buildCaserneFuelValve(T,g,{M,low}); lamp.position.set(.145,1.42,.117); lamp.scale.setScalar(.44); }
      else if (it.id === 'copie') { lastSignal=createLastSignal(T,g,{top:at.top,M,low,characterId});lamp.visible=false; }
      else if (it.log) {
        const paper = new T.Mesh(new T.PlaneGeometry(.34, .46), new T.MeshStandardMaterial({ map: paperTex(it.label.replace(/^(LIRE|OUVRIR|EXAMINER|ÉCOUTER) (LE |LA |L’|LES )?/, ''), seed++), roughness: .9, side: T.DoubleSide }));
        if (table) { paper.rotation.x = -Math.PI / 2; paper.rotation.z = rng() - .5; paper.position.set(0, at.top + .006, -.25); lamp.position.set(.22, at.top + .03, -.25); lamp.scale.setScalar(.5); }
        else { paper.position.set(0, 1.45, .012); lamp.position.set(.22, 1.62, .02); lamp.scale.setScalar(.5); }
        g.add(paper);
      } else {
        control=createModernSwitch(T,g,{y:1.4,z:.08,scale:.75,variant:switchVariant(it.id),id:it.id,label:it.id.replaceAll('-',' '),low});lamp.visible=false;
      }
      devices.set(it.id, { it, lamp, moving, control, done: false, available: false, turn: 0 });
    }
  }
  function updateDevices(t, dt) {
    const blink = .5 + .5 * Math.sin(t * 5);
    for (const v of devices.values()) {
      v.control?.setState(v.done,{available:v.available,dt});
      v.lamp.material.color.set(v.done ? 0x3dff8a : v.it.log ? (blink > .3 ? 0xfff2c8 : 0x6a6250) : v.available ? (blink > .5 ? 0xffb35c : 0x5a3a14) : 0x2a1a10);
      if (v.done && v.moving && v.turn < 1) { v.turn = Math.min(1, v.turn + dt * .8); if (v.it.id === 'gazole') v.moving.rotation.z = -v.turn * TAU * 2; else if(v.it.id==='casier') v.moving.rotation.y=VEILLE_LOCKER_OPEN*(v.turn*v.turn*(3-2*v.turn)); }
    }
  }

  // ---------- Signs, posters, belongings ----------
  function buildSigns() {
    sign(signTex(['AEGIS · STATION 07', 'QUARTIER DES SECOURS · VESPER'], { bg: '#e8e6df', fg: '#a3241c', w: 1024, h: 192, border: '#a3241c' }), -79.80, 5.25, 86, Math.PI / 2, 3.8, .67);
    sign(signTex('SORTIE DE SECOURS · NE PAS STATIONNER', { bg: '#a3241c', fg: '#fff', w: 1024, h: 96 }), -79.76, 4.72, 86, Math.PI / 2, 2.8, .24);
    sign(graffitiTex('07 · ON REVIENT', '#e8e2d0'), -79.83, 1.8, 62, Math.PI / 2, 3.4, 1.05, { see: true });
    sign(signTex('ENTRÉE DE SERVICE', { bg: '#0d3b5e', w: 512, h: 128 }), -84.08, 1.67, 43.827, Math.PI, .92, .23, { backlight: .35 });
    sign(signTex('01 · GROUPE', { bg: '#d8a91f', fg:'#16181a', w: 512, h: 128 }), -83.827, 1.66, 50.12, Math.PI/2, .88, .22, { backlight: .35 });
    sign(signTex('02 · VEILLE', { bg: '#0d3b5e', w: 512, h: 128 }), -83.827, 1.28, 60.12, Math.PI/2, .88, .22, { backlight: .35 });
    sign(signTex('03 · VESTIAIRES', { bg: '#0d3b5e', w: 512, h: 128 }), -83.827, 1.66, 70.12, Math.PI/2, .92, .23, { backlight: .35 });
    sign(signTex('04 · HANGAR', { bg: '#a3241c', fg: '#fff', w: 512, h: 128 }), -84.08, 1.66, 73.827, Math.PI, .88, .22, { backlight: .35 });
    sign(signTex(['RESPIRATEURS · CONTRÔLE AVANT DÉPART', 'PRESSION > 280 BAR'], { bg: '#d8a91f', fg: '#16181a', w: 512, h: 160 }), -96.82, 2.4, 77.5, Math.PI / 2, 1.6, .5);
    sign(signTex(['ARCHIVES VÉGÉTALES', 'DE VESPER · ENTRÉE PUBLIQUE'], { bg: '#e6dcc4', fg: '#2d4a2a', w: 1024, h: 192, border: '#2d4a2a' }), 6, 4.42, -67.76, 0, 4.4, .76);
    sign(signTex(['SALLE DES REGISTRES', 'COPIE DES DISPARUS DE 2189'], { bg: '#2d4a2a', fg: '#e6dcc4', w: 512, h: 160 }), -22, 3.3, -79.83, 0, 1.8, .55);
    sign(signTex('HERBIERS', { bg: '#2d4a2a', fg: '#e6dcc4', w: 512, h: 128 }), -8, 3.3, -79.83, 0, 1.4, .35);
    sign(signTex('GRANDE SERRE', { bg: '#2d4a2a', fg: '#e6dcc4', w: 512, h: 128 }), 13.79, 1.68, -71.20, -Math.PI / 2, 1.20, .30);
    sign(signTex('GALERIE DES HERBIERS', { bg: '#2d4a2a', fg: '#e6dcc4', w: 512, h: 128 }), -1.79, 1.68, -75.15, Math.PI / 2, 1.37, .30);
    sign(signTex(['MONTE-CHARGE', 'BAS-NIVEAUX ↓'], { bg: '#0f7a3e', fg: '#f4fff6', w: 512, h: 160 }), 41.82, 3.1, -80, -Math.PI / 2, 1.6, .5);
    sign(graffitiTex('PAS LE RÉSEAU PRINCIPAL', '#8fd0ff'), -29.82, 1.6, -78, Math.PI / 2, 3.2, 1, { see: true });
    // Belongings left in 2189, and the bivouac of three days ago.
    for (const [x, z, m] of [[-95.5, 66, M.yellow], [-94.8, 72.7, M.red], [-86.6, 64.6, M.paintedMetal], [-83, 93.5, M.yellow]]) piece(m, x, 0, z, .45, .35, .35, rng() * 3);
    piece(M.blanket, -25.2, 0, -73.4, 1.9, .08, .8); piece(M.fabric, -25.1, .08, -73.4, 1.8, .06, .7); piece(M.cardboard, -23.6, 0, -74.8, .3, .2, .25); piece(M.steel, -23.2, 0, -74.6, .12, .12, .12);
    const map = new T.Mesh(new T.PlaneGeometry(.9, .9), new T.MeshStandardMaterial({ map: mapTex, roughness: .9 })); map.rotation.x = -Math.PI / 2; map.position.set(-27.2, .81, -70); add(map);
    // Leaves on the greenhouse floor.
    for (let k = 0; k < (low ? 40 : 90); k++) piece(rng() < .5 ? M.foliage : M.soil, 15 + rng() * 26, 0, -96 + rng() * 27, .3, .01, .2, rng() * 3);

  }

  // ---------- Vesper 2196: neon, holograms, ORDRE scanners (cyberpunk layer) ----------
  const additive = (color, opacity = .6, map = null) => new T.MeshBasicMaterial({ color, map, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  const neon = (x1, y1, z1, x2, y2, z2, color) => add(createNeonFixture(T, new T.Vector3(x1, y1, z1), new T.Vector3(x2, y2, z2), color, M.steel));
  function buildCyber() {
    // The station stays recognizably AEGIS. ORDRE's intervention is told in dialogue
    // and in the original operational notes, not by a faction mark on the facade.
    // AEGIS neon on the station: a cyan « 07 » and a vertical « SECOURS » blade.
    const sevenTex = signTex(['07'], { bg: null, fg: '#7fe7ff', w: 256, h: 256 });
    sign(sevenTex, -79.8, 6.4, 79.6, Math.PI / 2, 1.6, 1.6, { lit: true, see: true });
    neon(-79.75, 3.8, 78.6, -79.75, 3.8, 80.6, 0x7fe7ff); neon(-79.75, 7.2, 78.6, -79.75, 7.2, 80.6, 0x7fe7ff);
    const blade = sign(signTex(['SECOURS'], { bg: '#160606', fg: '#ff4d3d', w: 128, h: 512 }), -79.2, 4.6, 92.5, Math.PI / 2, .6, 2.6, { lit: true }); piece(M.dark, -79.45, 3.2, 92.5, .3, 2.8, .7);
    animated.push(t => { blade.material.color.setScalar(Math.sin(t * 17) > .93 ? .35 : 1); });
    // Floor LED guide strips in the corridor (green on batteries, cyan on mains).
    const strip = new T.Mesh(new T.BoxGeometry(.04, .02, 29.4), M.green); strip.position.set(-83.7, .03, 59); add(strip);
    const strip2 = strip.clone(); strip2.position.x = -80.3; add(strip2);
    animated.push(() => { const c = power.caserne ? 0x7fe7ff : 0x3dff8a; strip.material.color.set(c); });
    // Holographic city table at the dispatch room: Vesper's blocks over the paper map, live when the station has power.
    const holo = new T.Group(); holo.position.set(-90, 1.05, 55.6); add(holo);
    const blocks = new T.InstancedMesh(cube, additive(0x7fe7ff, .35), 46), mm = new T.Matrix4(), pp = new T.Vector3(), qq = new T.Quaternion(), ss = new T.Vector3();
    for (let k = 0; k < 46; k++) { const h = .08 + rng() * .5; blocks.setMatrixAt(k, mm.compose(pp.set((rng() - .5) * 2, h / 2, (rng() - .5) * 1.4), qq, ss.set(.08 + rng() * .12, h, .08 + rng() * .12))); }
    blocks.instanceMatrix.needsUpdate = true; holo.add(blocks);
    const ping = new T.Mesh(new T.RingGeometry(.05, .08, 24), additive(0xff4d3d, .9)); ping.rotation.x = -Math.PI / 2; ping.position.set(-.6, .02, -.3); holo.add(ping);
    animated.push(t => { holo.visible = power.caserne; holo.rotation.y = Math.sin(t * .2) * .2; ping.scale.setScalar(1 + (t * 1.5 % 1) * 4); ping.material.opacity = .9 * (1 - t * 1.5 % 1); });
    // Archives: green neon of the building, ORDRE scanner sweeping the forecourt, HELIX status ribbons on the copy racks.
    neon(-1.8, 5.9, -67.75, 13.8, 5.9, -67.75, 0x6dff9c); neon(-1.8, 3.6, -67.75, 13.8, 3.6, -67.75, 0x6dff9c);
    const scanner = new T.Group(); scanner.position.set(6, 6.2, -67.4); add(scanner);
    piece(M.dark, 6, 6, -67.6, .5, .4, .5);
    const beam = new T.Mesh(new T.ConeGeometry(1.6, 6, 24, 1, true), additive(0xff3b4e, .12)); beam.position.y = -3; scanner.add(beam);
    const spot = new T.Mesh(new T.CircleGeometry(1.6, 28), additive(0xff3b4e, .35)); spot.rotation.x = -Math.PI / 2; add(spot);
    animated.push(t => { const a = Math.sin(t * .7) * .55; scanner.rotation.set(-.55, a, 0); spot.position.set(6 + Math.sin(a) * 3.4, .02, -64.6 + Math.cos(a) * .4); beam.material.opacity = .08 + .05 * Math.sin(t * 9); });
    // Greenhouse: floating botanical catalogue tags (old HELIX-made holograms, still on batteries).
    for (const [x, z, name] of [[20, -91, 'FOUGÈRE DES TOITS'], [36, -91, 'MOUSSE DE VESPER'], [20, -75, 'LIERRE DES QUAIS'], [36, -75, 'ORCHIDÉE GRISE'], [30.5, -88.5, 'CHÊNE DE LA SERRE · 1998']]) {
      // A real botanical accession label, with a steel stake and enamel face.
      // Keep it within the existing planter footprint; no floating billboards.
      const tag = new T.Mesh(new T.PlaneGeometry(.56,.22),new T.MeshStandardMaterial({map:signTex([name,'HERBIER · VESPER'],{bg:'#d8d4bc',fg:'#344538',w:512,h:192,border:'#747c56'}),roughness:.86,side:T.DoubleSide}));
      const baseY=name.startsWith('CHÊNE')?1.2:.85;
      tag.name='M01 / catalogue botanique '+name;tag.position.set(x,baseY,z);tag.rotation.x=-Math.PI*.22;tag.receiveShadow=true;add(tag);
      piece(M.frame,x,0,z,.035,baseY,.035);
    }
    // Vesper beyond the walls: neon advertising on the Archives' blind side wall, seen from the relay terrace.
    sign(signTex(['HELIX', 'LA MÉMOIRE DE VESPER EST EN SÉCURITÉ'], { bg: '#06121a', fg: '#ff4d5e', w: 1024, h: 256, border: '#ff4d5e' }), -30.2, 8.2, -84, -Math.PI / 2, 9, 2.25, { lit: true });
    piece(M.dark, -30.4, 6.4, -84, .3, 4, 9.6);
  }

  const livedIn=createLivedInDressing(T,root,{chapter:1,low,materials:details.M});

  // ---------- Daylight adaptation inside the buildings ----------
  let adapt = 1; const cachesById = new Map();
  function daylightAt(x,z,y=1.68) {
    const r=m01LightingRoom(x,y,z);
    if(!r)return 1;
    if(r.id==='remise')return m01HangarDaylight(doors.get('portail')?.open);
    return M01_LIGHT_PALETTES[r.id]?.daylight??DAYLIGHT[r.look]??1;
  }
  const shadeTint=new T.Color(0xffffff),roomTint=new T.Color();
  let tintStrength=0;
  let softContacts=[];


  return {
    root, M,
    build(obstacles) {
      // Only fixed footprints. A moving or open leaf never leaves a dark rectangle.
      const fixed=obstacles.filter(o=>o.extension&&!o.door&&!o.fence&&o.look!=='glass'&&o.surface!=='glass');
      softContacts=['caserne','archives'].map(zone=>createGroundOcclusion(T,root,
        fixed.filter(o=>zone==='caserne'?o.z>0:o.z<0).flatMap(m01HangarContactFootprints).flatMap(m01WorkbenchFootprints).flatMap(m01DrillYardFootprints).flatMap(m01HallContact).flatMap(m01BivouacContact).flatMap(m01CopyRackContact).map(o=>o.kind==='herbarium-prep'?{...o,hx:.90,hz:.385,shadowStrength:.14}:o.kind==='propagation-bench'?{...o,hx:.39,hz:1.37,shadowStrength:.17}:o),{compact:true}));

      placeFixtures(); buildRooms(); buildWalls(obstacles);
      // Fixed surround: all motion stays on the canonical lift door.
      const liftFallback=new T.Group();liftFallback.name='Archives / entrée de monte-charge de secours';root.add(liftFallback);
      liftFallback.position.set(M01_LIFT_VISUAL.x,0,M01_LIFT_VISUAL.z);
      liftFallback.rotation.y=M01_LIFT_VISUAL.yaw;
      technicalScope={root:liftFallback,geos:new Map(),pieces:new Map()};
      try {
        for(const x of [-1.63,1.63]){
          piece(M.paintedMetal,x,.05,-.055,.23,2.55,.31);
          piece(M.steel,x,.09,-.218,.068,2.45,.045);
          piece(M.yellow,x,1.76,-.246,.091,.34,.026);
        }
        piece(M.paintedMetal,0,2.62,-.058,3.50,.24,.347);
        piece(M.paintedMetal,2.63,.18,2.78,.70,1.20,.56);
        piece(M.dark,2.63,.91,2.464,.43,.20,.034);
        piece(M.steel,2.84,.55,2.446,.041,.19,.038);
        flushGeometry(technicalScope.geos);flushPieces(technicalScope.pieces);
      }finally {technicalScope=null;}
      const technical=[],lockerSlots=[],hangarSlots=[],yardSlots=[],hallSlots=[],bivouacSlots=[],copyRackSlots=[],registerSlots=[],herbariumSlots=[],propagationSlots=[];let benchSlot=null;
      for (const o of obstacles) if (o.extension) {
        if(Object.hasOwn(M01_HANGAR_RACKS,o.kind))hangarSlots.push(o);
        if(isM01HangarWorkbench(o))benchSlot=o;
        const lockerAnchor=m01LockerAssembly(o);
        if(Object.hasOwn(M01_HALL_MODELS,o.kind)){
          const fallback=o.kind==='reception'?counterFallback:new T.Group();
          if(fallback!==counterFallback){fallback.name='Archives / vitrine de secours';root.add(fallback);}
          technicalScope={root:fallback,geos:new Map(),pieces:new Map()};
          try { dress(o);flushGeometry(technicalScope.geos);flushPieces(technicalScope.pieces); }
          finally { technicalScope=null; }
          hallSlots.push({o,fallback});
        }else if(isM01CopyRack(o)){
          const fallback=new T.Group();fallback.name='Archives / baie de secours';root.add(fallback);
          fallback.position.set(o.x,o.y||0,o.z);fallback.rotation.y=o.yaw||0;
          technicalScope={root:fallback,geos:new Map(),pieces:new Map()};
          try { dress({...o,x:0,z:0,hx:.6,hz:.5});flushGeometry(technicalScope.geos);flushPieces(technicalScope.pieces); }
          finally { technicalScope=null; }
          copyRackSlots.push({o,fallback});
        }else if(o.kind==='propagation-bench'){
          const fallback=new T.Group();fallback.name='Archives / semis de secours';root.add(fallback);
          fallback.position.set(o.x,o.y||0,o.z);fallback.rotation.y=o.yaw;
          technicalScope={root:fallback,geos:new Map(),pieces:new Map()};
          try {
            piece(M.paintedMetal,0,.724,0,3.18,.134,.95);
            for(const x of [-1.35,1.35])for(const z of [-.359,.359])piece(M.steel,x,.012,z,.088,.725,.088);
            piece(M.paintedMetal,0,.29,.06,2.69,.048,.60);
            piece(M.dark,0,.861,.365,2.88,.032,.042);
            for(const x of [-1,-.345,.31,.968]){
              piece(M.dark,x,.836,-.041,.574,.062,.64);
              piece(M.soil,x,.891,-.041,.54,.026,.55);
              for(const dx of [-.14,0,.14])piece(M.foliage,x+dx,.914,-.03,.095,.105,.17,dx);
            }
            flushGeometry(technicalScope.geos);flushPieces(technicalScope.pieces);
          }finally { technicalScope=null; }
          propagationSlots.push({o,fallback});
        }else if(o.kind==='herbarium-prep'){
          const fallback=new T.Group();fallback.name='Archives / presse de secours';root.add(fallback);
          fallback.position.set(o.x,o.y||0,o.z);fallback.rotation.y=o.yaw;
          technicalScope={root:fallback,geos:new Map(),pieces:new Map()};
          try {
            piece(M.wood,0,.82,0,2.08,.12,.98);
            for(const x of [-.88,.88])for(const z of [-.36,.36])piece(M.steel,x,.012,z,.078,.81,.078);
            piece(M.wood,0,.30,.06,1.62,.043,.60);
            for(const y of [.96,1.09])piece(M.wood,-.54,y,.03,.64,.04,.42);
            for(const x of [-.81,-.28])for(const z of [-.12,.185])piece(M.steel,x,.98,z,.026,.186,.026);
            piece(M.paper,.43,.941,-.12,.59,.010,.34);
            flushGeometry(technicalScope.geos);flushPieces(technicalScope.pieces);
          }finally { technicalScope=null; }
          herbariumSlots.push({o,fallback});
        }else if(isM01RegisterStack(o)){
          const fallback=new T.Group();fallback.name='Archives / rayonnage de secours';root.add(fallback);
          technicalScope={root:fallback,geos:new Map(),pieces:new Map()};
          try { dress(o);flushGeometry(technicalScope.geos);flushPieces(technicalScope.pieces); }
          finally { technicalScope=null; }
          registerSlots.push({o,fallback});
        }else if(m01BivouacModel(o)){
          const fallback=new T.Group();fallback.name='Archives / bureau de secours / '+o.kind;root.add(fallback);
          technicalScope={root:fallback,geos:new Map(),pieces:new Map()};
          try { dress(o);flushGeometry(technicalScope.geos);flushPieces(technicalScope.pieces); }
          finally { technicalScope=null; }
          bivouacSlots.push({o,fallback});
        }else if(Object.hasOwn(M01_DRILL_YARD_MESH,o.kind)){
          const fallback=new T.Group();fallback.name='Cour / décor de secours / '+o.kind;root.add(fallback);
          technicalScope={root:fallback,geos:new Map(),pieces:new Map()};
          try { dress(o);flushGeometry(technicalScope.geos);flushPieces(technicalScope.pieces); }
          finally { technicalScope=null; }
          yardSlots.push({o,fallback});
          if(o.kind==='drill-tower')sign(signTex('07',{bg:'#a3241c',w:256,h:256}),o.x+o.hx+.012,o.height-.47,o.z,Math.PI/2,.64,.64);
          else {
            const r=Math.min(o.hx-.11,.78);
            sign(signTex(['GAZOLE','CUVE 07'],{bg:'#d8a91f',fg:'#16181a',w:256,h:128}),o.x+r+.026,r+.37,o.z-.13,Math.PI/2,.83,.37);
          }
        }else if(lockerAnchor){
          const fallback=new T.Group();fallback.name='Vestiaires / décor de secours / '+lockerAnchor.name;root.add(fallback);
          technicalScope={root:fallback,geos:new Map(),pieces:new Map()};
          // dress() keeps the live Veille niche/leaf and the personal effects on root.
          try { dress(o);flushGeometry(technicalScope.geos);flushPieces(technicalScope.pieces); }
          finally { technicalScope=null; }
          lockerSlots.push({anchor:lockerAnchor,fallback,y:o.y||0});
        }else if(Object.hasOwn(M01_TECH_ASSEMBLIES,o.kind)){
          const fallback=new T.Group();fallback.name='Caserne 07 / décor de secours / '+o.kind;root.add(fallback);
          technicalScope={root:fallback,geos:new Map(),pieces:new Map()};
          try { dress(o);flushGeometry(technicalScope.geos);flushPieces(technicalScope.pieces); }
          finally { technicalScope=null; }
          technical.push({o,fallback});
        }else if(o.kind==='console'||o.kind==='radio-table'){
          const fallback=new T.Group();fallback.name='Salle de veille / décor de secours / '+o.kind;root.add(fallback);
          technicalScope={root:fallback,geos:new Map(),pieces:new Map()};
          try { dress(o);flushGeometry(technicalScope.geos);flushPieces(technicalScope.pieces); }
          finally { technicalScope=null; }
          dispatchSlots[o.kind]={parent:root,fallback,x:o.x,y:o.y||0,z:o.z};
          // The existing power-controlled displays are shared by both versions.
          if(o.kind==='console')for(let k=-1;k<=1;k++)details.computer({x:o.x-o.hx+.55,y:o.height,z:o.z+k*2.15,yaw:Math.PI/2,scale:.82,power:'caserne'});
        }else dress(o);
        // New cupboard faces already include all their own locks, vents and handles;
        // avoid intersecting the legacy accessory strips behind those doors.
        if (!Object.hasOwn(M01_TECH_ASSEMBLIES,o.kind)&&!['bed','lockers','cabinet','rack','ari-rack','hose-rack','radio-table'].includes(o.kind)) details.accessories(o.kind==='reception'?{...o,height:o.height+.05}:o);
      }
      technicalKit=streamM01Technical(root,technical,{low,scan:M.paintedMetal});
      lockerKit=streamM01Lockers(root,lockerSlots,{low,scan:M.paintedMetal});
      hangarKit=streamM01Hangar(root,hangarSlots,hangarFallback,{low,scan:M.paintedMetal});
      benchKit=streamM01Workbench(root,benchSlot,workbenchFallback,{low,scan:M.paintedMetal});
      yardKit=streamM01DrillYard(root,yardSlots,{low,concrete:M.concrete,paint:M.paintedMetal});
      workstations=attachExtensionWorkstations(T,root,M,{low});stats.workstations=workstations.stats();
      buildFixtureMeshes(); buildDoors(); buildDevices(obstacles); buildSigns(); buildCyber();
      dispatchKit=streamM01Dispatch(root,dispatchSlots,{low,scan:M.paintedMetal});
      neons.meshes(); neons.build(); flushGeometry(); flushPieces(); furnishings.finish(); archiveFurniture.finish(); counterFurniture.finish(); greenhousePlanters.finish(); stationGear.finish(); equipment.finish(); details.finish(); livedIn.build(obstacles);
      hallKit=streamM01ArchivesHall(root,hallSlots,{low,scan:M.paintedMetal});
      bivouacKit=streamM01Bivouac(root,bivouacSlots,{low,scan:M.paintedMetal});
      copyRackKit=streamM01CopyRacks(T,root,copyRackSlots,{low,scan:M.paintedMetal});
      registerKit=streamM01RegisterStacks(T,root,registerSlots,{low,scan:M.paintedMetal});
      herbariumKit=streamM01Herbarium(T,root,herbariumSlots,{low,scan:M.paintedMetal});
      propagationKit=streamM01Propagation(T,root,propagationSlots,{low,scan:M.paintedMetal});
      liftStationKit=streamM01LiftStation(T,root,[{o:M01_LIFT_VISUAL,fallback:liftFallback}],{low,scan:M.paintedMetal});
      fpsChapter=createFPSChapter(T,root,{chapter:'m01',obstacles:obstacles,areas:ROOMS,low,webgpu});
    },
    update(t, dt, eye, player = eye.position) {
      fpsChapter?.update(t,dt,eye.position);workstations?.update(eye.position);
      technicalKit?.update(player,power.caserne);dispatchKit?.update(player,power.caserne);lockerKit?.update(player);hangarKit?.update(player);benchKit?.update(player);yardKit?.update(player);hallKit?.update(player);bivouacKit?.update(player);copyRackKit?.update(player);registerKit?.update(player);herbariumKit?.update(player);propagationKit?.update(player);liftStationKit?.update(player);
      updateLights(t, dt, eye.position); updateDoors(dt, player); updateDevices(t, dt); lastSignal?.update(signalProgress,t);
      // Never draw the transparent garage cones during a blackout or from
      // outside; the Archives keep their own daylight shaft batch.
      if(shafts===undefined){
        try {
          const build=kind=>createLightShafts(T,root,fixtures.filter(f=>f.kind===kind).map(f=>
            ({x:f.x,y:f.y-.25,z:f.z,color:f.color.getHex()})),{low});
          shafts={hangar:build('highbay'),archives:build('skylight')};
        }catch(error){shafts=null;console.warn('light shafts skipped',error);}
      }
      const shaftGroup=m01CaserneShaftGroup(activeLightingRoom,power.caserne);
      if(shafts)for(const [id,pass] of Object.entries(shafts)){
        pass.group.visible=id===shaftGroup;if(pass.group.visible)pass.update(dt);
      }
      details.update(power); livedIn.update(t,dt,power);
      equipment.update(dt,power.caserne);
      for (const r of rotors) r.rotation.x -= (power.caserne ? 14 : 0) * dt;
      for (const f of animated) f(t, dt, eye);
    },
    // Scale the sun and sky light after the atmosphere has set them for the frame.
    adapt(atmosphere, eye, dt, shadows = true) {
      for(const pass of softContacts)pass.root.visible=shadows;
      const target = daylightAt(eye.x,eye.z,eye.y); adapt += (target - adapt) * Math.min(1, dt * 2.5);
      atmosphere.sun.intensity *= adapt; atmosphere.ambient.intensity *= .25 + .75 * adapt;
      return adapt;
    },
    tint(atmosphere,dt){
      const palette=M01_LIGHT_PALETTES[activeLightingRoom],f=Math.min(1,dt*4.5);
      roomTint.setHex(palette?.tint??0xffffff);
      shadeTint.lerp(roomTint,f);tintStrength+=((palette?.mix??0)-tintStrength)*f;
      atmosphere.ambient.color.lerp(shadeTint,tintStrength*.6);
      atmosphere.ambient.groundColor.lerp(roomTint.setHex(0x42424b),tintStrength*.29);
    },
    // AEGIS supply caches: a small case with the floating medkit or cell above it.
    syncPickups(list, t = 0, accent = 0xff6fb4) {
      const live = new Set();
      for (const p of list) {
        live.add(p.id); let o = cachesById.get(p.id);
        if (!o) {
          const asset=createM01SupplyCache(T,{heal:p.kind==='heal',M,accent,webgpu,low});
          o=asset.root;o.userData.gem=asset.token;
          o.position.set(p.x,p.y||0,p.z);
          root.add(o);cachesById.set(p.id,o);
        }
        o.userData.pulse?.(t);o.userData.gem.position.y = .75 + Math.sin(t * 2.4 + p.x) * .08; o.userData.gem.rotation.y = t * 1.8;
      }
      for (const [id, o] of cachesById) if (!live.has(id)) { o.removeFromParent(); o.userData.dispose?.(); cachesById.delete(id); }
    },
    setDoor(id, state, immediate = false) { const d = doors.get(id); if (!d) return; d.state = state ? (d.d.open ? 'auto' : 'open') : 'closed'; if (!state) d.open = 0; if (immediate && d.state==='open') { d.open=1; d.model.update(1,false); } if (id === 'monte-charge' && state) liftLit = true; },
    restoreLocker(read) { if (!read || !veilleLocker) return; const d=devices.get('casier'); if(d){d.done=true;d.turn=1;veilleLocker.rotation.y=VEILLE_LOCKER_OPEN;} },
    setPower(on) { power.caserne = !!on; },
    setSignal(hold,restored) { signalProgress={hold,restored}; },
    markDone(id, done = true) { const d = devices.get(id); if (d) { d.done = done; if (!done) { d.turn = 0; if (d.moving) d.moving.rotation.set(0, 0, 0); } } },
    setAvailable(list) { const set = new Set(list); for (const [id, d] of devices) d.available = set.has(id); },
    daylightAt,
    stats() { return { ...stats, blenderBay:bayKit?.stats(), blenderService:serviceKit?.stats(), blenderTechnical:technicalKit?.stats(), blenderDispatch:dispatchKit?.stats(), blenderLockers:lockerKit?.stats(),blenderHangar:hangarKit?.stats(),blenderWorkbench:benchKit?.stats(),blenderDrillYard:yardKit?.stats(),blenderArchivesHall:hallKit?.stats(),blenderBivouac:bivouacKit?.stats(),blenderCopyRacks:copyRackKit?.stats(),blenderRegisterStacks:registerKit?.stats(),blenderHerbarium:herbariumKit?.stats(),blenderPropagation:propagationKit?.stats(),blenderLiftStation:liftStationKit?.stats(),equipment:equipment.stats,shaftsVisible:shafts?Object.values(shafts).reduce((n,s)=>n+(s.group.visible?s.count:0),0):0, veilleAngle:veilleLocker?.rotation.y, fps:fpsChapter?.stats(), neons:neons.stats(), furniture: {...furnishings.stats}, stationEquipment: {...stationGear.stats}, details: details.stats(), livedIn: livedIn.stats(), lastSignal:lastSignal?.stats(), power: power.caserne, adapt: +adapt.toFixed(2), lightingRoom:activeLightingRoom,contacts:softContacts.map(x=>x.stats()),lights: pool.filter(s => s.light.intensity>.01).length, doors: Object.fromEntries([...doors].map(([k, v]) => [k, +v.open.toFixed(2)])) }; }
  };
}
