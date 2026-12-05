import {attachRoomWorkAreas,M04_WORK_AREAS} from './m04-m05-room-work-areas.js';
import {attachIndustrialRoomObjects,M04_ROOM_OBJECTS} from './m04-m05-room-objects.js';
import {attachM04HangarBenchKit} from './m04-hangar-bench-kit.js';
import {attachM04ReactorMassing} from './m04-reactor-massing.js';
import {attachM04CourtEntryProfiles} from './m04-court-entry-profiles.js';
import {renderM04PassageCrowns} from './m04-janus-passage-crowns.js';
import {renderM04EastEnvelopes} from './m04-east-envelopes.js';
import {applyExteriorAtmosphere} from './campaign-exterior-profiles.js?v=1';
import {createM04StationDepth} from './m04-station-depth.js';
import {M04_BASE_PANELS,finishM04Floors} from './m04-floor-finish.js';
import {renderMidChapter} from './mid-chapter-spaces.js';
import {createObjectiveStation} from './physical-objectives.js';
import {installWallFinish} from './architecture-finish.js';
import {industrialFinish,installIndustrialAssets} from './industrial-cc0-art.js';
import { createChapterHorizon, extendPaving } from './chapter-horizon.js';
import {createPhotoResponse} from './world-material-response.js';
import {createFPSChapter} from './fps-environments.js';
import {createWorldEffects} from './webgpu-world-fx.js';
import {createElectricPortal,PORTAL_CLOSE_SECONDS} from './electric-portal.js';
import {createFloorRampHardware} from './stair-hardware.js';
import {createIndustrialLightBatch} from './industrial-light.js';
import {createIndustrialDoor} from './industrial-door.js';
import {createModernSwitch,switchVariant} from './modern-switch.js';
import {createLevelNeons} from './level-neons.js';
// MISSION 04 dressing: the JANUS energy station East at night (W04 palette: technical blue, maintenance yellow,
// magenta reserved to the breach and its anchors). Arrival platform and medical train, inspection lock, reactor court
// with its catwalk, drone hangar, server workshop, maintenance passage, the stabiliser ring around the violet breach
// and the guardian's gantry. Merged geometry with world UVs (CC0 sets already shipped), instanced pieces, a small pool
// of point lights moved to the nearest fixtures, the breach (beam, rings, sparks) driven by breach(v), shared signage.
import { AREAS, DOORS, INTERACTIONS, FLOORS, HEIGHTS, areaAt, midChapterSpaces } from './m04-layout.js?v=janus-securite-v1';
import { createSignage } from './signage.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {JANUS_PLATES} from './m04-sign-plates.js';
import {renderM04HangarRoof,hangarEastClosure} from './m04-hangar-roof.js';
import {m04AtelierRoofPlan,renderM04ServiceCeilings} from './m04-service-ceilings.js';
import {createFunctionalProp} from './functional-props.js';
import {createM04BadgeReader,createM04InspectionGate,M04_BADGE_READER} from './m04-inspection.js';
import {createMedicalRailcar} from './m03-industrial-models.js';
import { softCube, splitPieces } from './soft-pieces.js';
import { createStationKit } from './m04-station.js';
import { createLightShafts } from './light-shafts.js';

const TAU = Math.PI * 2;
const seeded = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
function canvasTexture(T, w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

export function createJanusMedicalTrain(T,o,M,S,low=false){
  const materials={...M,galva:S.galv,rubber:S.rubber,paint:S.paintWhite,red:S.pipeRed,
    neonWhite:M.ledWhite,glass:M.glass,dark:M.dark,white:M.white};
  return [[-16,'LOCO',11],[-4,'SAN',11],[9,'SAN',11],[20,'FRET',7]].map(([offset,name,length])=>{
    const vehicle=createMedicalRailcar(T,{length,width:2.5,height:4.2,
      locomotive:name==='LOCO',freight:name==='FRET',M:materials,low});
    vehicle.name='M04 / train sanitaire 7 · '+name;
    vehicle.position.set(o.x+offset,o.y||0,o.z);return vehicle;
  });
}

export function createM04Art(T, scene, { quality = 'normal', compact=false, webgpu=false, onPortalClose=()=>{}, accent = 0xff6fb4 } = {}) {
  const low = quality === 'low', rng = seeded(404);
  const worldFx=createWorldEffects(T,{webgpu,low});
  const root = new T.Group(); root.name = 'M04 / Le Protocole Interdit'; scene.add(root);
  let fpsChapter=null,cc0=null;
  const animated = [], stats = { meshes: 0, instances: 0, lights: 0 };
  const add = (o, parent = root) => { parent.add(o); stats.meshes++; return o; };

  // ---------- Night sky with the breach's glow, fog, moon and sky light ----------
  scene.background = new T.Color(0x07061a);
  scene.fog = new T.FogExp2(0x120d26, low ? .010 : .0085);applyExteriorAtmosphere(T,scene,4);
  const sky = new T.HemisphereLight(0x7479c4, 0x262030, 1.65); scene.add(sky);
  const moon = new T.DirectionalLight(0xb4bfe6, 1.5); moon.position.set(40, 70, 50); scene.add(moon);
  stats.horizon=createChapterHorizon(T,scene,{chapter:4,low,webgpu}).stats();
  const stationDepth=createM04StationDepth(T,scene);

  // ---------- Materials ----------
  const loader = new T.TextureLoader(),photo=createPhotoResponse(T,{low});
  const tex = (url, srgb = true) => { const t = loader.load(url); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = low ? 2 : 6; return t; };
  const L9 = n => `./assets/ligne9/l9-${n}_diff_512.jpg`, CC = n => `./assets/cc0/${n}_diff_512.jpg`;
  const std = (color, roughness = .6, metalness = .2, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const tiled = (url, color, roughness, metalness, tile, extra = {}) => { const m = std(color, roughness, metalness, { map: tex(url), ...extra }); m.userData.tile = tile; return photo.bind(m,url); };
  const glow = color => new T.MeshBasicMaterial({ color, toneMapped: false });
  const additive = (color, opacity = .6) => new T.MeshBasicMaterial({ color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  // Photo-scanned station surfaces and the plant equipment models (m04-station.js).
  const station = createStationKit(T, root, { low }), S = station.M;
  const M = {
    concrete: S.precast, slab: S.slab, asphalt: tiled('./assets/cc0/asphalt_03_diff_'+(low?'512':'1k')+'.jpg', 0x6c7076, .55, .025, 4),
    plate: S.plate, grid: S.tread, shutter: S.shutter,
    panel: tiled(L9('long_white_tiles'), 0xc7ced8, .4, .2, 1.6), antiSkid: S.antiSlip, corrugated: S.cladding, raised: Object.assign(S.raised, { userData: { tile: 1.2 } }),
    steel: tiled(L9('metal_plate'), 0x9aa3ad, .48, .72, 2),
    blue: tiled(CC('rusty_painted_metal'),0x365985,.72,.28,1.8), yellow: tiled(CC('rusty_painted_metal'),0xe0b21e,.72,.22,1.8), dark: std(0x161b24, .5, .6), black: std(0x0b0d10, .6, .3), white: std(0xdfe3e8, .4, .2), rust: tiled(L9('green_metal_rust'),0x8e6953,.84,.35,1.6),
    glass: std(0x6f8fb0, .05, .6, { transparent: true, opacity: .3 }),
    ledBlue: glow(0x4aa8ff), ledCyan: glow(0x5fe0f0), ledYellow: glow(0xffc23a), ledMagenta: glow(0xff3fb4), ledRed: glow(0xff3328), ledWhite: glow(0xe8f2ff), screen: glow(0x2a7fd0)
  };

  M.roofGlass=std(0x779eb9,.11,.21,{transparent:true,opacity:.27,depthWrite:false,forceSinglePass:true});
  M.platform=tiled(CC('concrete_floor'),0xb7bdc1,.87,.02,3.2);
  M.heavy=tiled(CC('concrete_floor'),0x68747a,.94,.06,2.4);
  M.resin=tiled(CC('concrete_floor'),0xafcdd6,.92,.035,3.4);
  M.trench=std(0x263039,.93,.33);
  M.safetyGrip=tiled(L9('anti_skid_tiles'),0xbe9c51,.94,.035,.94);

  const neons=createLevelNeons(T,root,{low,floorHeights:[0,...FLOORS.map(f=>f.height).filter(Number.isFinite)],metal:M.steel,back:M.dark,materials:Object.entries(M).filter(([name])=>name.startsWith('led')).map(([,m])=>m)});

  // ---------- Merged geometry with world UVs ----------
  const geos = new Map();
  const bucket = m => { if (!geos.has(m)) geos.set(m, { p: [], n: [], u: [], i: [] }); return geos.get(m); };
  function quad(m, o, U, V, triangle=false) {
    const g = bucket(m), tile = m.userData.tile || 2, lu = Math.hypot(...U), lv = Math.hypot(...V); if (lu < 1e-4 || lv < 1e-4) return;
    const uh = U.map(c => c / lu), vh = V.map(c => c / lv), n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], ln = Math.hypot(...n), base = g.p.length / 3;
    for (const [a, b] of (triangle?[[0,0],[1,0],[0,1]]:[[0, 0], [1, 0], [1, 1], [0, 1]])) { const p = [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b]; g.p.push(...p); g.n.push(n[0] / ln, n[1] / ln, n[2] / ln); g.u.push((p[0] * uh[0] + p[1] * uh[1] + p[2] * uh[2]) / tile, (p[0] * vh[0] + p[1] * vh[1] + p[2] * vh[2]) / tile); }
    if(triangle)g.i.push(base,base+1,base+2);else g.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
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

  // ---------- Grounds, roofs ----------
  const FLOOR = { quai: M.antiSkid, sas: M.panel, cour: M.slab, hangar: M.slab, atelier: M.raised, 'relais-est': M.grid, maintenance: M.grid, anneau: M.plate, portique: M.heavy };
  function buildGrounds() {
    add(extendPaving(T,M.asphalt,{radius:280,tile:M.asphalt.userData.tile,low,y:-.01,drop:.48}));
    for(const a of M04_BASE_PANELS)floorRect(FLOOR[a.id]||M.slab,a.x1,a.x2,a.z1,a.z2,.006);
    const relay=AREAS.find(a=>a.id==='relais-est');
    for(const a of AREAS)if(a.roof){
      if(a.id==='hangar'){
        stats.hangarGlazing=renderM04HangarRoof(a,M,{ceilRect,floorRect,piece,quad});
        const s=hangarEastClosure(a);
        box(M.corrugated,s.x-s.hx,s.x+s.hx,s.y,s.y+s.height,a.z1,a.z2);
        // Faceted cover at slab height, above the entire concrete wall.
        const x=s.x+s.hx,y=s.y;
        quad(M.plate,[x,y,a.z2],[0,0,a.z1-a.z2],[.52,.38,0]);
        quad(M.dark,[x+.52,y+.38,a.z2],[0,0,a.z1-a.z2],[-.52,.35,0]);
        for(let z=a.z1+2;z<a.z2;z+=4)piece(M.steel,x+.04,8.77,z,.105,3.10,.14);
      }
      else if(a.id==='atelier'){
        for(const p of m04AtelierRoofPlan(a,relay))ceilRect(M.panel,p.x1,p.x2,p.z1,p.z2,a.roof);
        for(const p of m04AtelierRoofPlan(a,relay,.2))floorRect(M.concrete,p.x1,p.x2,p.z1,p.z2,a.roof+.3);
      }else {
        ceilRect(M.panel,a.x1,a.x2,a.z1,a.z2,a.roof);
        floorRect(M.concrete,a.x1-.2,a.x2+.2,a.z1-.2,a.z2+.2,a.roof+.3);
      }
    }
    stats.eastEnvelopes=renderM04EastEnvelopes(AREAS,M,{quad,box});
    stats.passageCrowns=renderM04PassageCrowns(AREAS,M,quad);
    stats.serviceCeilings=renderM04ServiceCeilings(M,piece);
    stats.floorFinish=finishM04Floors({M,floorRect,piece,low});
    // Yellow maintenance markings frame the reactor service lane.
    for (let z = -26; z < 60; z += 4) piece(M.yellow, -6, .008, z, .14, .004, 2);
    for (let z = -26; z < 60; z += 4) piece(M.yellow, 6, .008, z, .14, .004, 2);
    for (const x of [-39.6, 39.6]) piece(M.ledBlue, x, .02, 16, .08, .03, 90);
    piece(M.ledYellow, 0, .02, 95.4, 46, .03, .1);

  }
  // Catwalk, ramps and the gantry deck.
  function buildDecks() {
    for (const f of FLOORS) {
      if (f.ramp) {
        createFloorRampHardware(T,root,f,{low,materials:{steel:M.steel,dark:M.dark,tread:M.grid}});
      } else { box(M.grid, f.x1, f.x2, f.height - .16, f.height, f.z1, f.z2, { skip: [] }); box(M.yellow, f.x1, f.x2, f.height - .3, f.height - .16, f.z1, f.z2, { skip: ['top', 'bottom'] }); }
    }
    // Railings.
    for (const [x, z1, z2] of [[-2, -24, 36], [2, -20, 36]]) { piece(M.steel, x, HEIGHTS.catwalk + 1, (z1 + z2) / 2, .06, .06, z2 - z1); for (let z = z1; z <= z2; z += 2) piece(M.steel, x, HEIGHTS.catwalk, z, .05, 1, .05); piece(M.ledCyan, x, HEIGHTS.catwalk + .02, (z1 + z2) / 2, .04, .03, z2 - z1); }
    piece(M.steel, 0, HEIGHTS.gantry + 1, -86, 40, .06, .06); piece(M.steel, -20, HEIGHTS.gantry + 1, -90.5, .06, .06, 9); piece(M.ledMagenta, 0, HEIGHTS.gantry + .02, -86, 40, .03, .04);
    for (let x = -20; x <= 20; x += 2) piece(M.steel, x, HEIGHTS.gantry, -86, .05, 1, .05);
    for (let z = -20; z <= 32; z += 8) for (const x of [-2.4, 2.4]) piece(M.dark, x, 0, z, .5, HEIGHTS.catwalk - .16, .5);
    for (const x of [-18, -6, 6, 18]) piece(M.dark, x, 0, -86.6, .6, HEIGHTS.gantry - .16, .6);
  }
  // Walls from the colliders, lintels over the doorways, technical blue LED bands.
  const WALL = { janus: M.concrete, panel: M.panel, hangar: M.corrugated, pipes: M.plate, train: null };
  function buildWalls(obstacles) {
    const lines = new Map();
    for (const o of obstacles) {
      if (o.kind !== 'wall') continue;
      const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz;
      box(WALL[o.look] || M.concrete, x1, x2, 0, o.height, z1, z2);
      if (o.look === 'janus') { box(M.blue, x1 - .01, x2 + .01, 2.6, 2.9, z1 - .01, z2 + .01, { skip: ['top', 'bottom'] }); box(M.ledBlue, x1 - .02, x2 + .02, 2.7, 2.78, z1 - .02, z2 + .02, { skip: ['top', 'bottom'] }); box(M.yellow, x1 - .01, x2 + .01, 0, .3, z1 - .01, z2 + .01, { skip: ['top', 'bottom'] }); }
      if (o.look === 'pipes') for (const y of [1.2, 2.2, 3.2]) piece(M.steel, o.x + (o.x < 0 ? .35 : -.35), y, o.z, .22, .22, o.hz * 2);
      const axis = o.hx > o.hz ? 'x' : 'z', fixed = axis === 'x' ? o.z : o.x, key = axis + ':' + fixed.toFixed(2);
      if (!lines.has(key)) lines.set(key, []); lines.get(key).push({ o, a: axis === 'x' ? x1 : z1, b: axis === 'x' ? x2 : z2 });
    }
    for (const [key, spans] of lines) {
      const [axis, f] = key.split(':'), fixed = +f; spans.sort((p, q) => p.a - q.a);
      for (let k = 0; k + 1 < spans.length; k++) {
        const left = spans[k], right = spans[k + 1]; if (right.a - left.b < .2) continue;
        const centre = (left.b + right.a) / 2, h = Math.max(left.o.height, right.o.height), d = DOORS.find(d => d.axis === axis && Math.abs(d.fixed - fixed) < .4 && Math.abs(d.centre - centre) < .6), open = d ? d.height : 4;
        const m = WALL[left.o.look] || M.concrete;
        if (open < h - .05) axis === 'x' ? box(m, left.b, right.a, open, h, fixed - .2, fixed + .2) : box(m, fixed - .2, fixed + .2, open, h, left.b, right.a);
        for (const at of [left.b, right.a]) axis === 'x' ? piece(M.yellow, at, 0, fixed, .14, open, .5) : piece(M.yellow, fixed, 0, at, .5, open, .14);
      }
    }
  }

  // ---------- Props ----------
  const breach = { level: 1, target: 1 }, relays = new Map(), stabs = [];
  function dress(o) {
    if(o.kind==='fps-cover'||o.kind==='vigie-shelf'||o.kind==='badge-reader')return;
    if(o.kind==='scanner'){add(createM04InspectionGate(T,o,M,{low}));return;}
    if(o.kind==='reactor'){stats.reactorMassing=attachM04ReactorMassing(T,o,{M,add,low});return;}
    if(!['crates'].includes(o.kind)&&station.dress(o)) return;
    const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz, w = o.hx * 2, d = o.hz * 2, h = o.height;
    // All stages share the same hard-surface silhouettes, independent of PBR palette.
    const shared={bench:'bench',transformer:'transformer',
      forklift:'forklift',generator:'generator',cabinet:'cabinet',
      rack:'rack',workbench:'workbench',batteries:'batteries',servers:'servers',
      terminal:'terminal',console:'console',crates:'crate-stack',piperack:'pipe-rack'};
    if(shared[o.kind]){
      // The old JANUS forklift mast faced -Z; local +X detailed model is
      // rotated with its footprint exchanged so collision sizes stay constant.
      const isForklift=o.kind==='forklift';
      const model=createFunctionalProp(T,shared[o.kind],{
        w:isForklift?d:w,d:isForklift?w:d,h,low,M
      });
      if(isForklift)model.rotation.y=Math.PI/2;
      model.position.set(o.x,0,o.z);add(model);
      if(o.kind==='workbench')stats.hangarBenchKit=attachM04HangarBenchKit(T,root,o,M,{low:low||compact});
      return;
    }
    switch (o.kind) {
      case 'train': {
        // Same rolling stock as the M03 medical evacuation. Dedicated locomotive,
        // passenger coaches and freight van, kept inside the existing train collider.
        for(const vehicle of createJanusMedicalTrain(T,o,M,S,low))add(vehicle);
        break;
      }
      case 'guard-post': box(M.white, x1, x2, 0, h, z1, z2); box(M.glass, x1 - .02, x2 + .02, 1.1, 2.2, z1 - .02, z1, { skip: ['top', 'bottom'] }); piece(M.ledBlue, o.x, h, o.z, w, .1, d); break;
      case 'crates': for (let k = 0; k < 4; k++) piece(k % 2 ? M.plate : M.yellow, o.x + (k % 2 - .5) * o.hx, Math.floor(k / 2) * h / 2, o.z, o.hx * .95, h / 2 - .02, d - .1); break;
      case 'bench': piece(M.steel, o.x, .45, o.z, w, .06, d); piece(M.dark, o.x - o.hx + .2, 0, o.z, .08, .45, d); piece(M.dark, o.x + o.hx - .2, 0, o.z, .08, .45, d); break;

      case 'transformer': box(M.dark, x1, x2, 0, h, z1, z2); for (let k = 0; k < 6; k++) piece(M.steel, x1 + .4 + k * (w - .8) / 5, h, o.z, .22, .9, d - .4); piece(M.ledYellow, o.x, h * .6, z2 + .01, w * .6, .1, .02); break;
      case 'tank': cylinder(M.white, o.x, h / 2, o.z, o.hx, h); cylinder(M.blue, o.x, h * .75, o.z, o.hx + .03, .3); piece(M.steel, o.x - o.hx - .4, 0, o.z, .2, h + 1, .2); break;
      case 'container': box(M.blue, x1, x2, 0, h, z1, z2); for (let k = 0; k < 9; k++) piece(M.dark, x1 - .01, .1, z1 + .3 + k * (d - .6) / 8, .02, h - .2, .05); break;
      case 'forklift': piece(M.yellow, o.x, .3, o.z, w, 1.2, d * .7); piece(M.dark, o.x, 1.5, o.z + .2, w * .9, .9, d * .4); piece(M.steel, o.x, 0, o.z - o.hz + .1, w * .8, 2.2, .1); break;
      case 'piperack': for (const y of [1.2, 2.2, 3]) piece(M.steel, o.x, y, o.z, w, .3, .3); for (let k = -1; k <= 1; k++) piece(M.dark, o.x + k * o.hx * .9, 0, o.z, .2, h, .2); piece(M.ledYellow, o.x, 3.3, o.z, w, .04, .04); break;
      case 'generator': cylinder(M.rust, o.x, h / 2, o.z, o.hz, w, { axis: 'x' }); piece(M.dark, o.x, 0, o.z, w, .3, d); break;
      case 'cabinet': box(M.panel, x1, x2, 0, h, z1, z2); piece(M.ledCyan, x2 + .01, h * .7, o.z, .02, .1, d * .7); break;
      case 'rack': {
        box(M.dark, x1, x2, 0, .2, z1, z2); for (const y of [1, 2.2]) piece(M.steel, o.x, y, o.z, w, .08, d);
        for (let k = 0; k < 5; k++) for (const y of [1.08, 2.28]) { const dx = o.x - o.hx + 1.1 + k * (w - 2.2) / 4; piece(M.white, dx, y, o.z, .9, .3, .9); piece(M.ledRed, dx, y + .3, o.z, .2, .05, .2); }
        for (const s of [-1, 1]) piece(M.dark, o.x + s * o.hx, 0, o.z, .12, h, .12); break;
      }
      case 'workbench': box(M.steel, x1, x2, .85, .95, z1, z2); piece(M.white, o.x, .95, o.z, 1, .35, 1); for (const s of [-1, 1]) piece(M.dark, o.x + s * (o.hx - .1), 0, o.z, .08, .85, d - .1); break;
      case 'batteries': for (let k = 0; k < 4; k++) piece(M.dark, o.x, 0, o.z - o.hz + .6 + k * (d - 1.2) / 3, w, h, .9); piece(M.ledYellow, o.x + o.hx + .01, h * .7, o.z, .02, .1, d * .8); break;
      case 'servers': box(M.black, x1, x2, 0, h, z1, z2); { const leds = []; for (const face of [x1 - .01, x2 + .01]) for (let k = 0; k < 18; k++) leds.push([face, .3 + (k % 6) * .34, o.z - o.hz + .6 + Math.floor(k / 6) * (d - 1.2) / 2]); for (const [x, y, z] of leds) piece(rng() < .8 ? M.ledCyan : M.ledMagenta, x, y, z, .01, .03, .4); } break;
      case 'terminal': box(M.panel, x1, x2, 0, h, z1, z2); piece(M.screen, o.x, h + .1, z2 + .02, w * .8, .5, .02); break;
      case 'stabilizer': {
        const g = new T.Group(); g.position.set(o.x, 0, o.z); add(g);
        const base = new T.Mesh(new T.CylinderGeometry(o.hx, o.hx + .2, .6, 16), M.dark); base.position.y = .3; g.add(base);
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, bar = new T.Mesh(new T.BoxGeometry(.12, h, .12), M.steel); bar.position.set(Math.cos(a) * (o.hx - .1), h / 2, Math.sin(a) * (o.hx - .1)); g.add(bar); }
        const core = new T.Mesh(new T.OctahedronGeometry(.7, 1), glow(0xff3fb4)); core.position.y = h * .55; g.add(core);
        const ring = new T.Mesh(new T.TorusGeometry(1.1, .06, 6, 32), glow(0xff3fb4)); ring.position.y = h * .55; g.add(ring);
        const top = new T.Mesh(new T.CylinderGeometry(o.hx, o.hx, .3, 16), M.dark); top.position.y = h; g.add(top);
        station.stabilizer(g, o.hx, h); stabs.push({ g, core, ring, off: 0, id: 'stab-' + (stabs.length + 1) }); break;
      }
      case 'console': box(M.dark, x1, x2, 0, h - .05, z1, z2); piece(M.screen, o.x, h, o.z - o.hz + .2, w * .8, .5, .04); piece(M.ledMagenta, o.x, h - .1, z2 + .01, w * .9, .05, .02); break;
      case 'coolant': cylinder(M.white, o.x, h / 2, o.z, o.hx, h); cylinder(M.ledCyan, o.x, h + .05, o.z, o.hx * .5, .1); break;
      case 'pillar': case 'rail': break;
      default: break;
    }
  }
  // The third stabiliser stands on the gantry deck.
  function gantryStabilizer() { dress({ kind: 'stabilizer', x: 0, z: -92.4, hx: 1.4, hz: 1.4, height: 3.6 }); stabs.at(-1).g.position.y = HEIGHTS.gantry; }
  function buildRelays() {
    for (const [id, x, z, side] of [['relais-ouest', -91.6, 28, 1], ['relais-est', 91.6, 28, -1]]) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2; add(g);
      const cab = new T.Mesh(new T.BoxGeometry(2.6, 2.6, .8), M.dark); cab.position.set(0, 1.3, .4); g.add(cab);
      const lamps = []; for (let k = 0; k < 6; k++) { const l = new T.Mesh(new T.BoxGeometry(.25, .12, .05), glow(0x3a1414)); l.position.set(-.9 + k * .36, 2.2, .83); g.add(l); lamps.push(l); }
      const coil = new T.Mesh(new T.TorusGeometry(.5, .08, 8, 24), glow(0x203040)); coil.position.set(0, 1.2, .85); g.add(coil);
      relays.set(id, { lamps, coil, on: false });
    }
  }
  // The breach: a violet column over the reactor, rotating rings, sparks rising.
  const breachParts = {};
  function buildBreach() {
    const g = new T.Group(); g.position.set(0, 0, -64); add(g);
    const column = new T.Mesh(new T.CylinderGeometry(1.4, 3.2, 90, 24, 1, true), additive(0xc23cff, .32)); column.position.y = 50; g.add(column);
    const core = new T.Mesh(new T.CylinderGeometry(.6, .9, 90, 16, 1, true), additive(0xff6ad5, .5)); core.position.y = 50; g.add(core);
    const rings = []; for (let k = 0; k < 4; k++) { const r = new T.Mesh(new T.TorusGeometry(3.4 + k * 1.3, .08, 6, 48), additive(k % 2 ? 0xff3fb4 : 0x9a5cff, .7)); r.position.y = 10 + k * 4; r.rotation.x = Math.PI / 2; g.add(r); rings.push(r); }
    const sparkGeo = new T.BufferGeometry(), N = low ? 80 : 220, pos = new Float32Array(N * 3), seeds = [];
    for (let i = 0; i < N; i++) seeds.push({ a: rng() * TAU, r: 1 + rng() * 5, y: rng() * 40, v: 2 + rng() * 5 });
    sparkGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const sparks = new T.Points(sparkGeo, new T.PointsMaterial({ color: 0xff8ae0, size: .22, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); g.add(sparks);
    const light = new T.PointLight(0xc23cff, 120, 70, 1.6); light.position.set(0, 12, 0); g.add(light);
    Object.assign(breachParts, { g, column, core, rings, sparks, seeds, pos, light });
  }
  function updateBreach(t, dt) {
    breach.level += (breach.target - breach.level) * Math.min(1, dt * .8); const v = breach.level, b = breachParts; if (!b.g) return;
    b.column.material.opacity = .06 + .28 * v * (.85 + .15 * Math.sin(t * 7)); b.core.material.opacity = .1 + .45 * v; b.light.intensity = 25 + 110 * v;
    b.rings.forEach((r, k) => { r.rotation.z += dt * (.4 + k * .2) * (k % 2 ? -1 : 1) * (.3 + v); r.scale.setScalar(1 + .06 * Math.sin(t * 2 + k)); r.material.opacity = .15 + .6 * v; });
    b.seeds.forEach((s, i) => { s.y += s.v * dt * (.3 + v); if (s.y > 44) s.y = 0; s.a += dt * .6; b.pos[i * 3] = Math.cos(s.a) * s.r; b.pos[i * 3 + 1] = s.y; b.pos[i * 3 + 2] = Math.sin(s.a) * s.r; });
    b.sparks.geometry.attributes.position.needsUpdate = true; b.sparks.material.opacity = .2 + .7 * v;
    for (const s of stabs) { s.core.rotation.y = t * 2; s.ring.rotation.x = t * 1.4; s.off += ((done.has(s.id) ? 1 : 0) - s.off) * Math.min(1, dt * 2); const c = s.off > .5 ? 0x3dff8a : 0xff3fb4; s.core.material.color.set(c); s.ring.material.color.set(c); s.core.scale.setScalar(1 - .4 * s.off); }
  }
  const done = new Set();

  // ---------- Doors ----------
  const doors = new Map();
  function buildDoors() {
    for(const d of DOORS){
      const model=createIndustrialDoor(T,root,d,{low,materials:{paint:d.style==='hazard'?M.yellow:M.plate,steel:M.steel,dark:M.dark,glass:M.glass}});
      doors.set(d.id,{d,model,state:d.open?'auto':'closed',open:0});
    }
  }
  function updateDoors(dt, p) {
    for (const door of doors.values()) {
      const { d } = door; let target = door.state === 'open' ? 1 : 0;
      if (door.state === 'auto') target = Math.hypot(p.x - (d.axis === 'x' ? d.centre : d.fixed), p.z - (d.axis === 'x' ? d.fixed : d.centre)) < 4.5 ? 1 : 0;
      door.open += Math.sign(target - door.open) * Math.min(Math.abs(target - door.open), dt * 1.4);
      door.model.update(door.open,door.state==='closed');
    }
  }

  // ---------- Interaction markers ----------
  const devices = new Map();
  function buildDevices() {
    for (const it of INTERACTIONS) {
      const g = new T.Group(); g.position.set(it.x, it.y || 0, it.z); add(g);
      const gem = new T.Mesh(new T.OctahedronGeometry(.13, 0), glow(0xffb35c)); gem.position.y = 1.9; g.add(gem);
      if (it.id.startsWith('doc-')) { const paper = new T.Mesh(new T.PlaneGeometry(.3, .4), std(0xe8e1cf, .9, 0, { side: T.DoubleSide })); paper.position.set(0, 1.15, 0); paper.rotation.x = -.3; g.add(paper); }
      let control=null;
      if(it.id==='scanner'){
        control=createM04BadgeReader(T,root,M,{low}).control;
        const D=M04_BADGE_READER,plate=createMapInfoPanel(T,{title:'BADGE',subtitle:'ACCÈS JANUS',width:.385,height:.102,
          style:'physical',sector:'NIVEAU 02',accent:'#a6dcff',wear:.31,low});
        plate.position.set(D.x,1.355,D.z+.307);add(plate);
      }else if(["relais-ouest", "relais-est", "stab-1", "stab-2", "stab-3"].includes(it.id)){
        const mount=new T.Group();mount.rotation.y=Math.abs(it.x)>40?-Math.sign(it.x)*Math.PI/2:0;g.add(mount);
        const post=new T.Mesh(new T.CylinderGeometry(.055,.085,1.12,8),M.dark);post.position.y=.56;mount.add(post);
        control=createModernSwitch(T,mount,{y:1.35,z:.06,scale:.72,variant:switchVariant(it.id),id:it.id,label:it.id.replaceAll('-',' '),onLabel:/disj|stab|balise/.test(it.id)?'CIRCUIT ISOLÉ':'VALIDÉ',low});
      }
      const station=!control?createObjectiveStation(T,g,it,{chapter:4,low,local:true}):null;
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

  // ---------- Signage (W04: technical blue, maintenance yellow, JANUS violet) ----------
  const signs = createSignage(T, { root, low });
  function buildSigns() {
    function mounted(title,subtitle,x,y,z,yaw,w,h,picto='eye',arrow=''){
      const o=createMapInfoPanel(T,{title,subtitle,width:w,height:h,picto,arrow,style:'physical',sector:'JANUS · 04',accent:'#93b9ec',wear:.36,low});
      o.position.set(x,y,z);o.rotation.y=yaw;
      for(const f of o.children)if(f.material?.map){f.material.emissive.setHex(0xffffff);f.material.emissiveMap=f.material.map;f.material.emissiveIntensity=.28;}
      add(o);
    }
    mounted('STATION JANUS', 'STATION ÉNERGÉTIQUE EST', 0,4.52,74.247,0,2.88,.53);
    for(const p of JANUS_PLATES)mounted(p.title,p.sub,p.x,p.y,p.z,p.yaw,p.w,p.h,p.picto,p.arrow);
    signs.hazard('CONTRÔLE D’IDENTITÉ', { sub: 'TOUT ACCÈS EST ENREGISTRÉ PAR ORDRE', picto: 'eye', w: 1.6, h: .8, x: -9.75, y: 2, z: 68, yaw: Math.PI / 2 });
    signs.hazard('ZONE DE SYNCHRONISATION', { sub: 'PERSONNEL JANUS UNIQUEMENT', picto: 'phase', w: 1.6, h: .8, x: -3.6, y: 2.2, z: -29.75, yaw: 0 });
    piece(M.steel,6,1.51,-86.267,.63,.24,.093);
    mounted('PORTIQUE BS01','ACCÈS INTERDIT',6,1.63,-86.178,0,.59,.22,'warn');
    signs.hazard('DRONES EN CHARGE', { sub: 'NE PAS TOUCHER LES RACKS', picto: 'bolt', w: 1.4, h: .7, x: -91.75, y: 2.4, z: 16, yaw: Math.PI / 2 });
    signs.hazard('BAIE 4', { sub: 'TECHNICIENS · ACCÈS JANUS', picto: 'eye', w: 1.2, h: .6, x: 60, y: 2.4, z: 25.75, yaw: Math.PI });
  }

  // ---------- Light pool ----------
  const sources = [];
  for (const a of AREAS) if (a.roof) for (let x = a.x1 + 6; x < a.x2; x += 12) for (let z = a.z1 + 6; z < a.z2; z += 12) sources.push({ indoor:true, x, y: a.roof - .4, z, color: new T.Color(a.id === 'hangar' ? 0xdfe8ff : 0xcfe2ff), intensity: a.id === 'hangar' ? 26 : 12, range: a.id === 'hangar' ? 22 : 13 });
  for (const [x, z] of [[-30, 50], [30, 50], [-30, 10], [30, 10], [-30, -24], [30, -24], [10, 93], [-16, 80], [16, 80], [-40, -60], [40, -60], [-12, -50]]) sources.push({ x, y: 9, z, color: new T.Color(0xffd9a0), intensity: 22, range: 24 });
  function buildFixtures() {
    const indoor=[],outdoor=[];
    for(const s of sources){
      if(!s.indoor){const pole=new T.Mesh(new T.CylinderGeometry(.09,.14,s.y,8),M.steel);pole.position.set(s.x,s.y/2,s.z);add(pole);}
      (s.indoor?indoor:outdoor).push({position:[s.x,s.y+.10,s.z],size:s.indoor?[1,.25,1]:[1.3,.24,.55],color:s.color});
    }
    createIndustrialLightBatch(T,root,indoor,{kind:'highbay',low});createIndustrialLightBatch(T,root,outdoor,{kind:'sodium',low});
    // Light shafts and dust under the hangar high-bays and the court's sodium heads.
    try { shafts = createLightShafts(T, root, sources.map(s => ({ x: s.x, y: s.y, z: s.z, color: s.color.getHex() })), { low, max: low ? 12 : 36 }); } catch (error) { console.warn('M04 / faisceaux désactivés', error); }
  }
  // Moist night air catches the wake directly above the existing extraction fans.
  // Local opacity only; no new light and nothing is emitted by the rift itself.
  const towerMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'), cooling=[];
  function buildCoolingPlumes(obstacles){
    const size=32,pixels=new Uint8Array(size*size*4);
    for(let i=0;i<size*size;i++){
      const dx=((i%size)+.5)/size*2-1,dy=(Math.floor(i/size)+.5)/size*2-1;
      const a=Math.max(0,1-Math.hypot(dx,dy));
      pixels.set([255,255,255,Math.round(a*a*210)],i*4);
    }
    const atlas=new T.DataTexture(pixels,size,size);atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearFilter;atlas.needsUpdate=true;
    for(const o of obstacles.filter(o=>o.kind==='coolant').slice(0,2)){
      const x=o.x+o.hx*.5,z=o.z-o.hz*.5,y=o.height+.35;
      for(let i=0;i<(low?2:3);i++){
        const s=new T.Sprite(new T.SpriteMaterial({map:atlas,color:0xb6b8c5,transparent:true,opacity:0,depthWrite:false}));
        s.position.set(x,y,z);s.visible=false;add(s);cooling.push({s,x,y,z,i});
      }
    }
    stats.coolingMists={sources:cooling.length/(low?2:3),cards:cooling.length};
  }
  function updateCoolingMist(t,eye){
    const fixed=towerMotion?.matches;
    for(const {s,x,y,z,i} of cooling){
      s.visible=Math.hypot(x-eye.x,y-eye.y,z-eye.z)<32;
      if(!s.visible)continue;
      const k=fixed?.34+i*.15:(t*.31+i*.39)%1;
      s.position.set(x+.8*k,y+2.2*k,z-.65*k);
      s.scale.set(1.05+2.5*k,.54+1.35*k,1);
      s.material.opacity=fixed?.11:.41*Math.sin(Math.PI*k);
    }
  }
  let shafts = null;

  const POOL = low ? 3 : 6, pool = Array.from({ length: POOL }, () => { const l = new T.PointLight(0xffffff, 0, 14, 1.6); add(l, scene); return { l, s: null, level: 0 }; });
  function updatePool(dt, e) {
    const wanted = sources.map(s => ({ s, d: Math.hypot(s.x - e.x, s.y - e.y, s.z - e.z) / Math.sqrt(s.intensity / 10) })).filter(o => o.d < 28).sort((a, b) => a.d - b.d).slice(0, POOL).map(o => o.s), set = new Set(wanted);
    for (const slot of pool) { if (slot.s && !set.has(slot.s)) slot.level = Math.max(0, slot.level - dt * 6); else if (slot.s) slot.level = Math.min(1, slot.level + dt * 5); if (slot.level <= 0) slot.s = null; }
    for (const s of wanted) if (!pool.some(p => p.s === s)) { const free = pool.find(p => !p.s); if (free) { free.s = s; free.level = 0; } }
    for (const slot of pool) { const s = slot.s; if (!s) { slot.l.intensity = 0; continue; } slot.l.position.set(s.x, s.y - .4, s.z); slot.l.color.copy(s.color); slot.l.distance = s.range; slot.l.intensity = s.intensity * slot.level; }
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


  return {
    root, M, sun:moon, openPortal,get ready(){return Promise.all([photo.ready,station.ready]);},
    build(obstacles) {
      obstacles=obstacles.filter(o=>!o.id?.startsWith('s4-'));
      stats.serviceRooms=renderMidChapter(T,root,midChapterSpaces(),{low,materials:M});
      stats.architectureFinish=installWallFinish(T,root,obstacles,{low,style:'industrial',materials:{dark:M.dark,steel:M.steel,plate:M.panel}});
      stats.industrialFinish=industrialFinish(T,root,M,4,{compact:low||compact});
      cc0=installIndustrialAssets(T,root,4,{compact:low||compact});
      buildGrounds(); buildDecks(); buildWalls(obstacles); stats.courtEntryProfiles=attachM04CourtEntryProfiles(obstacles,M,quad); stationDepth.build(obstacles,M,box,{low:low||compact}); station.walls(obstacles); station.hangar(AREAS.find(a => a.id === 'hangar')); station.plantBeyond(); for (const o of obstacles) dress(o); gantryStabilizer(); buildRelays(); buildBreach(); buildDoors(); buildDevices(); buildSigns(); buildFixtures(); buildCoolingPlumes(obstacles);
      stats.roomObjects=attachIndustrialRoomObjects(T,root,M04_ROOM_OBJECTS,M,{low}).stats;
      stats.roomWorkAreas=attachRoomWorkAreas(T,root,M04_WORK_AREAS,{low:low||compact});
      neons.meshes(); neons.build(); flushGeometry(); flushPieces(); station.finish();
      fpsChapter=createFPSChapter(T,root,{chapter:'m04',obstacles:obstacles,areas:AREAS,low,webgpu,worldFx});
    },
    update(t, dt, eye, player) {
      fpsChapter?.update(t,dt,eye.position);
      worldFx.update(t,eye.position);
      const e = eye.position; updateCoolingMist(t,e); updatePool(dt, e); updateBreach(t, dt); updatePortals(t, dt, e); updateDevices(t, dt); if (player) updateDoors(dt, player);
      for (const [, r] of relays) { r.lamps.forEach((l, k) => l.material.color.set(r.on ? (Math.sin(t * 6 + k) > 0 ? 0x3dff8a : 0x1a6a3a) : 0x3a1414)); r.coil.material.color.set(r.on ? 0x5fe0f0 : 0x203040); r.coil.rotation.z += dt * (r.on ? 4 : 0); }
      for (const f of animated) f(t, dt); station.update(t, dt); shafts?.update(dt); signs.update(t);
    },
    setDoor(id, open) { const d = doors.get(id); if (d) d.state = open ? (d.d.open ? 'auto' : 'open') : 'closed'; },
    setPower(id, on) { const r = relays.get(id); if (r) r.on = !!on; },
    breach(v) { breach.target = Math.max(0, Math.min(1, v)); },
    markDone(id, isDone = true) { const d = devices.get(id); if (d) d.done = isDone; if (id.startsWith('stab-')) { if (isDone) done.add(id); else done.delete(id); } },
    setAvailable(list) { const set = new Set(list); for (const [id, d] of devices) d.available = set.has(id); },
    stats() { return { ...stats, stationDepth:stationDepth.stats(), cc0:cc0?.stats, station: station.stats, photo:photo.stats(), fps:fpsChapter?.stats(), worldEffects:worldFx.stats(), neons:neons.stats(), portals: portals.length, breach: +breach.level.toFixed(2), signs: signs.stats().signs, doors: Object.fromEntries([...doors].map(([k, v]) => [k, +v.open.toFixed(2)])) }; }
  };
}
