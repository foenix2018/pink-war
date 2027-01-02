import {createTide} from './m05-tide.js';
import {installM05Phase2,phase2Prop} from './m05-blender-phase2.js';
import {createM05Architecture} from './m05-architecture-blender.js';
import {bindLigne9Photo} from './m05-hf-materials.js?v=1';
import {registerCampaignFixture} from './campaign-optics.js?v=1';
import {finishOrmeLift} from './m05-orme-lift.js';
import {layHydraulicCell,makeFixtureSelector} from './m05-cellule-hydraulique.js?v=87';
import {CERBERE_ARENA} from './m05-cerbere-arena.js?v=m05-arena-2';
import {layCerbereSas,syncFixtureColors} from './m05-cerbere-sas.js?v=86';
import {ORME_RELAY_FIXING,finishOrmePost,finishOrmeRelay,layOrmeDeck} from './m05-orme-post.js?v=85';
import {JANUS_ARCHIVE_FIXINGS,makeJanusCoolant,finishJanusChamber,finishJanusProof} from './m05-janus-chamber.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {TROLLEY,trolleyX} from './m05-pweis.js?v=1';
import {finishM05LowTrack,m05SeepageOutline,M05_SEEPAGE} from './m05-low-track.js';
import {isM05SasWinch,buildM05SasWinches,finishM05LockRoom,m05GalleryPuddleOutline} from './m05-lock-room.js?v=82';
import {finishM05LockGallery,syncLigne9DoorPose} from './m05-lock-gallery.js?v=81';
import {buildP9Pump,updateP9PumpDrive} from './m05-p9-pumps.js?v=80';
import {attachM05P9Apron,makeM05PumpRotor} from './m05-p9-apron.js?v=79';
import {createTechnicalFloorKit,isTechnicalRoom} from './campaign-technical-floor.js?v=1';
import {m05OpenProp} from './mid-campaign-cover-shapes.js';
import {attachRoomWorkAreas,M05_WORK_AREAS} from './m04-m05-room-work-areas.js';
import {attachIndustrialRoomObjects,M05_ROOM_OBJECTS} from './m04-m05-room-objects.js';
import {Assembly,matrix} from './geo.js';
import {renderM05StreetEnd,renderM05LiftApron} from './m05-street-end-and-lift.js';
import {renderM05StreetSilhouettes} from './m05-street-silhouettes.js';
import {M05_TECH_CHAMBERS,renderM05TechnicalChamber} from './m05-technical-chambers.js';
import {buildM05StationEnvelope} from './m05-station-envelope.js';
import {CAMPAIGN_EXTERIORS} from './campaign-exterior-profiles.js?v=1';
import {createFloodSetpiece} from './m05-flood-setpiece.js?v=crue';
import {createLigne9Depth} from './m05-flooded-depth.js';
import {M05_DIRECTION_PLATES,M05_EXIT_PLATES} from './m05-direction-plates.js';
import {LIGNE9_VAULTS,ligne9VaultY,buildLigne9Vault,buildLigne9PumpGalleries} from './m05-vaults.js';
import {renderLigne9UpperSpaces} from './m05-ceiling-spaces.js';
import {finishM05Floors,subtractM05FloorRect as subtractRect} from './m05-floor-finish.js?v=p9-v89';
import {renderMidChapter} from './mid-chapter-spaces.js';
import {installWallFinish} from './architecture-finish.js';
import { createChapterHorizon } from './chapter-horizon.js?v=massifs-campagne-1';
import {createFPSChapter} from './fps-environments.js';
import {createWorldEffects} from './webgpu-world-fx.js?v=pw-water-2';
import {createElectricPortal,PORTAL_CLOSE_SECONDS} from './electric-portal.js';
import {createStairHardware} from './stair-hardware.js';
import {upgradeLightBlocks} from './industrial-light.js?v=optique-1';
import {createIndustrialDoor} from './industrial-door.js';
import {createM05P9Console} from './m05-p9-console.js';
import {createModernSwitch,switchVariant} from './modern-switch.js';
import {createLevelNeons,roundPoweredTubes} from './level-neons.js?v=optique-1';
// LIGNE 9 — dressing of « La Ligne Noyée » (ligne9-layout.js holds the playable geometry).
// A flooded 2089 metro station under the Halles-Basses: white metro tiles over a dirty lower band, worn floor
// tiles, concrete, rusted steel (Poly Haven CC0 textures, assets/ligne9). Underground lighting is a pool of a
// few point lights moved to the fixtures nearest to the camera, so that hundreds of tubes, cages and battery
// lamps light the scene with a fixed budget. Power states (off / emergency) drive tubes, ambient and fog.
// Magenta stays reserved to the phase signature of the JANUS-9 anchor (Tome II §22).
import { ROOMS, DOORS, WATER, STAIRS, LANDING, HEIGHTS, INTERACTIONS, OBJECTIVE_STATIONS, roomAt, midChapterSpaces } from './ligne9-layout.js';

import {createFunctionalProp} from './functional-props.js';
import {installP9Maintenance} from './m05-p9-maintenance.js?v=1';
import {installM05EquipmentLot2} from './m05-equipment-lot2.js?v=1';
import {installM05StationEquipmentLot3} from './m05-station-equipment-lot3.js?v=1';
import {createFareBarrier} from './m05-turnstiles.js';
import {createMapInfoPanel} from './world-info-panel.js';
import { softCube, splitPieces } from './soft-pieces.js';
const TAU = Math.PI * 2;
const seeded = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const ROOM = Object.fromEntries(ROOMS.map(r => [r.id, r]));
const ceilingOf = r => !r ? 0 : r.id === 'rue' ? Infinity : r.ceiling;

function canvasTexture(T, w, h, paint, { repeat = false, color = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4; return t;
}

// Ambient (hemisphere) level per room look, with station power on (emergency regime) and off.
const AMBIENT = { street: [.55, .55], stairwell: [.3, .12], hall: [.36, .05], technical: [.24, .04], corridor: [.22, .04], aid: [.26, .04], market: [.36, .05],
  shelter: [.26, .07], platform: [.34, .05], service: [.16, .015], pumps: [.32, .04], lock: [.24, .04], lowtrack: [.18, .03], anchor: [.3, .3], control: [.22, .04], lift: [.2, .04] };

export function createLigne9Art(T, scene, { quality = 'normal', webgpu=false, onPortalClose=()=>{}, camera, assets = 'assets/ligne9/' } = {}) {
  const low = quality === 'low', rng = seeded(905);
  const worldFx=createWorldEffects(T,{webgpu,low,reflections:true});
  const root = new T.Group(); root.name = 'LIGNE 9'; scene.add(root);let p9MaintenanceReady=Promise.resolve(null);if(worldFx.reflectionTarget)root.add(worldFx.reflectionTarget);
 const technical=createTechnicalFloorKit(T,root,{low});
 let trolleyModel=null,trolleyActive=false,trolleyState='idle',trolleyProgress=0;
 async function installTrolley(){
  try{const asset=await new GLTFLoader().loadAsync(new URL('./assets/pweis/n05-trolley.glb',import.meta.url).href);
   trolleyModel=asset.scene; trolleyModel.name='PWEIS · chariot entretien'; trolleyModel.position.set(TROLLEY.from,0,TROLLEY.z); trolleyModel.visible=false;root.add(trolleyModel);
  }catch(error){console.warn('Chariot PWEIS indisponible',error);}
 }
 function updateTrolley(eye){
  if(!trolleyModel)return;const x=trolleyX(trolleyProgress);trolleyModel.visible=trolleyActive&&Math.hypot(x-eye.x,TROLLEY.z-eye.z)<35;
  if(!trolleyModel.visible)return;
  trolleyModel.position.x=x;
  for(const name of ['Axle-0.76','Axle0.76']){const axle=trolleyModel.getObjectByName(name);if(axle)axle.rotation.z=-(x-TROLLEY.from)/.198;}
  const brake=trolleyModel.getObjectByName('Brake');if(brake)brake.rotation.z=trolleyState==='idle'?0:-.7;
 }

  const tide=createTide(T,root,ROOMS,low);
  let fpsChapter=null;
  const animated = [], stats = { meshes: 0, instances: 0, textures: 0, fixtures: 0 };
  let propCapture=false;const add = (o, parent = propCapture?propFallback:root) => { parent.add(o); stats.meshes++; return o; };

  // ---------- Materials (textures stream in; colours stand in meanwhile) ----------
  const loader = new T.TextureLoader(), cache = new Map();
  const loadMap = (name, channel, srgb) => {
    const key = name + channel; if (cache.has(key)) return cache.get(key);
    const p = new Promise(resolve => loader.load(name==='asphalt_03'?'./assets/cc0/asphalt_03_'+(channel==='nor'?'normal':channel)+'_'+(low?'512':'1k')+'.jpg':assets + 'l9-' + name + '_' + channel + '_512.jpg', tex => {
      tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.anisotropy = low ? 2 : 8; if (srgb) tex.colorSpace = T.SRGBColorSpace; stats.textures++; resolve(tex);
    }, undefined, () => resolve(null)));
    cache.set(key, p); return p;
  };
  const pbr = (name, { tile = 2, color = 0xffffff, roughness = 1, metalness = 0, normal = .45, label } = {}) => {
    const m = new T.MeshStandardMaterial({ color, roughness, metalness, name: label || name });
    m.userData.tile = tile;
    Promise.all([loadMap(name, 'diff', true), loadMap(name, 'nor', false), loadMap(name, 'rough', false)]).then(([d, n, r]) => {
      if (d) m.map = d; if (n) { m.normalMap = n; m.normalScale = new T.Vector2(normal, normal); } if (r) m.roughnessMap = r; m.needsUpdate = true;
    });
    return m;
  };
  const flat = (color, roughness = .6, metalness = .2, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const glow = (color, extra = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...extra });
  const additive = (color, opacity = .6, map = null) => new T.MeshBasicMaterial({ color, map, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  const M = {
    whiteTile: pbr('long_white_tiles', { tile: 1.6, color: 0xe4e0d6, label: 'carrelage métro' }),
    dirtyTile: pbr('dirty_tiles', { tile: 1.4, color: 0xb9b2a4, label: 'carrelage sale' }),
    floorTile: pbr('worn_tile_floor', { tile: 2.4, color: 0xb0aba2, roughness: .9, label: 'dallage usé' }),
    skid: pbr('anti_skid_tiles', { tile: 1.2, color: 0xd8c27a, label: 'bande d’éveil' }),
    plate: pbr('metal_plate', { tile: 2, color: 0x9aa0a4, metalness: .55, roughness: .8, label: 'tôle' }),
    grid: pbr('rusty_metal_grid', { tile: 1.5, color: 0x9d8f80, metalness: .5, label: 'caillebotis' }),
    shutter: pbr('rusted_shutter', { tile: 3, color: 0xb8aea0, metalness: .4, label: 'rideau rouillé' }),
    rust: pbr('green_metal_rust', { tile: 2.5, color: 0x9fb0a0, metalness: .45, label: 'acier vert rouillé' }),
    concrete: pbr('concrete_wall_006', { tile: 3, color: 0xa7a59f, label: 'béton' }),
    ceiling: pbr('concrete_wall_006', { tile: 4, color: 0x7d7b77, label: 'voûte' }),
    asphalt: pbr('asphalt_03', { tile: 3, color: 0x777d82, roughness: .5, metalness: .025, label: 'chaussée mouillée' }),
    trackbed: flat(0x3a3631,.96,0,{name:'ballast'}),
    dark: flat(0x1c2126, .5, .6), steel: pbr('metal_plate',{tile:1.6,color:0x9ba5ab,roughness:.48,metalness:.7,normal:.35}), black: flat(0x0b0d10, .7, .3), rail: pbr('metal_plate',{tile:1.1,color:0xa8aaa8,roughness:.36,metalness:.82,normal:.22}),
    wood: flat(0x5d4532, .85, 0), fabric: flat(0x4e5640, .95, 0), canvasRed: flat(0x7a3530, .95, 0, { side: T.DoubleSide }), canvasBlue: flat(0x2f4a63, .95, 0, { side: T.DoubleSide }),
    orange: flat(0xc05a26, .8, 0), yellow: flat(0xc9a227, .6, .1), glass: flat(0x7f98a8, .05, .6, { transparent: true, opacity: .22, depthWrite: false }),
    paper: flat(0xd9d2bf, .95, 0, { side: T.DoubleSide }), screenOff: flat(0x0c1216, .2, .3),
    helix: glow(0xff3a4c), cyan: glow(0x7fe7ff), amber: glow(0xffb35c), green: glow(0x3dff8a), red: glow(0xff3328), white: glow(0xf1f4f6), sodium: glow(0xffa64a), phase: glow(0xff46b9)
  };

  // ---------- Merged world geometry (one mesh per material, UVs in metres / material tile) ----------
  const neons=createLevelNeons(T,root,{low,metal:M.steel,back:M.dark,materials:[M.helix,M.cyan,M.amber,M.green]});
  let geos = new Map();
  const technicalFallbacks=[];const surfaceGeos=new Map(),propGeos=new Map(),propBoxes=new Map(),machineBoxes=new Map();const surfaceFallback=new T.Group(),propFallback=new T.Group(),machineFallback=new T.Group();surfaceFallback.name="Repli sols et voûtes";propFallback.name="Repli objets physiques";machineFallback.name="Repli machines et voie";root.add(surfaceFallback,propFallback,machineFallback);
  const wallFallback=new T.Group();wallFallback.name="M05 / maçonnerie précédente (repli)";root.add(wallFallback);
  const bucket = m => { if (!geos.has(m)) geos.set(m, { p: [], n: [], u: [], i: [] }); return geos.get(m); };
  // Quad from corner o along edges U and V (normal U × V); UVs are the world position along U and V.
  function quad(m, o, U, V, tri=false) {
    const g = bucket(m), tile = m.userData.tile || 2, lu = Math.hypot(...U), lv = Math.hypot(...V); if (lu < 1e-4 || lv < 1e-4) return;
    const uh = U.map(c => c / lu), vh = V.map(c => c / lv);
    const n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], ln = Math.hypot(...n);
    const base = g.p.length / 3;
    for (const [a, b] of (tri?[[0,0],[1,0],[0,1]]:[[0,0],[1,0],[1,1],[0,1]])) {
      const p = [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
      g.p.push(...p); g.n.push(n[0] / ln, n[1] / ln, n[2] / ln);
      g.u.push((p[0] * uh[0] + p[1] * uh[1] + p[2] * uh[2]) / tile, (p[0] * vh[0] + p[1] * vh[1] + p[2] * vh[2]) / tile);
    }
    if(tri)g.i.push(base,base+1,base+2);else g.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  // Axis-aligned box; `skip` lists faces left out ('top', 'bottom', '+x', ...); `top` overrides the top material.
  function box(m, x1, x2, y1, y2, z1, z2, { skip = ['bottom'], top = m } = {}) {
    const a = x2 - x1, b = y2 - y1, c = z2 - z1, s = new Set(skip);
    if (!s.has('+x')) quad(m, [x2, y1, z2], [0, 0, -c], [0, b, 0]);
    if (!s.has('-x')) quad(m, [x1, y1, z1], [0, 0, c], [0, b, 0]);
    if (!s.has('+z')) quad(m, [x1, y1, z2], [a, 0, 0], [0, b, 0]);
    if (!s.has('-z')) quad(m, [x2, y1, z1], [-a, 0, 0], [0, b, 0]);
    if (!s.has('top')) quad(top, [x1, y2, z2], [a, 0, 0], [0, 0, -c]);
    if (!s.has('bottom')) quad(m, [x1, y1, z1], [a, 0, 0], [0, 0, c]);
  }
  const floorRect=(m,x1,x2,z1,z2,y)=>{const prev=geos;geos=surfaceGeos;quad(m,[x1,y,z2],[x2-x1,0,0],[0,0,-(z2-z1)]);geos=prev;};
  const ceilRect=(m,x1,x2,z1,z2,y)=>{const prev=geos;geos=surfaceGeos;quad(m,[x1,y,z1],[x2-x1,0,0],[0,0,z2-z1]);geos=prev;};
  function flushGeometry(parent=root) {
    for (const [m, g] of geos) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(g.u, 2)); geo.setIndex(g.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(g.i, 1) : new T.Uint16BufferAttribute(g.i, 1));
      geo.computeBoundingSphere();
      const mesh = new T.Mesh(geo, m); mesh.name = 'Ligne 9 / ' + (m.name || 'surface'); mesh.receiveShadow = true; add(mesh,parent);
    }
    geos.clear();
  }

  // Instanced unit boxes for small repeated dressing: [x, y(bottom), z, sx, sy, sz, rotY].
  const cube = new T.BoxGeometry(1, 1, 1);let boxes = new Map();
  // Only legacy pieces of surveyed N05 station props are held separately for atomic swap.
  let lot3Visibility=null,architecture=null,phase2=null;
  const lot3Boxes=new Map(),lot3Records=[],lot3Legacy=new T.Group();
  lot3Legacy.name='N05 / équipement de repli lot 3';root.add(lot3Legacy);
  const lot3Piece=(m,x,y,z,sx,sy,sz,ry=0)=>{if(!lot3Boxes.has(m))lot3Boxes.set(m,[]);lot3Boxes.get(m).push([x,y,z,sx,sy,sz,ry]);};
  const lot3Record=(kind,x,y,z,yaw,old=[])=>lot3Records.push({kind,x,y,z,yaw,old});

  const machinePiece=(...args)=>{const prev=boxes;boxes=machineBoxes;piece(...args);boxes=prev;};
  const piece = (m, x, y, z, sx, sy, sz, ry = 0) => { if(neons.box(m,[sx,sy,sz],[x,y+sy/2,z],[0,ry,0]))return; if (!boxes.has(m)) boxes.set(m, []); boxes.get(m).push([x, y, z, sx, sy, sz, ry]); };
  // Thick pieces get rounded edges (soft-pieces.js); thin strips, rails and LEDs stay plain.
  const softSplit = all => { const { soft, plain } = splitPieces(all); return [[softCube(T), soft], [cube, plain]].filter(([, l]) => l.length); };
  function flushPieces(parent=root,includeLot3=true) {
    const mat = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
    for (const [m, all] of boxes) for (const [geo, list] of softSplit(all)) {
      const mesh = new T.InstancedMesh(geo, m, list.length); mesh.name = 'Ligne 9 / ' + (m.name || 'pièces');
      list.forEach(([x, y, z, sx, sy, sz, ry], i) => mesh.setMatrixAt(i, mat.compose(p.set(x, y + sy / 2, z), q.setFromEuler(e.set(0, ry, 0)), s.set(sx, sy, sz))));
      mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); mesh.receiveShadow = true; add(mesh,parent); stats.instances += list.length;
      if(parent===root)tide.batch(mesh,list);
    }
    boxes.clear();
    if(!includeLot3)return;
    for(const [m,all] of lot3Boxes)for(const [geo,list] of softSplit(all)){
      const mesh=new T.InstancedMesh(geo,m,list.length);
      list.forEach(([x,y,z,sx,sy,sz,ry],i)=>mesh.setMatrixAt(i,mat.compose(p.set(x,y+sy/2,z),q.setFromEuler(e.set(0,ry,0)),s.set(sx,sy,sz))));
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;lot3Legacy.add(mesh);
    }
    lot3Boxes.clear();
  }
  const cylinder = (m, x, y, z, r, h, { axis = 'y', segments = 18, r2 = r } = {}) => {
    const c = new T.Mesh(new T.CylinderGeometry(r2, r, h, segments), m);
    c.position.set(x, y, z); if (axis === 'x') c.rotation.z = Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2; return add(c);
  };

  // ---------- Canvas textures: signs, posters, papers, screens ----------
  const SIGN_FONT = 'system-ui,"Segoe UI",Arial,sans-serif';
  const signTex = (lines, { bg = '#0d3b5e', fg = '#f2f4f2', w = 512, h = 128, border = null, align = 'center', size = .42 } = {}) => {const result=canvasTexture(T, w, h, (c, W, H) => {
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); } else c.clearRect(0, 0, W, H);
    if (border) { c.strokeStyle = border; c.lineWidth = Math.max(4, H * .05); c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth); }
    const rows = Array.isArray(lines) ? lines : [lines]; c.fillStyle = fg; c.textAlign = align; c.textBaseline = 'middle';
    rows.forEach((row, k) => {
      const px = Math.round(H * (k ? size * .5 : size) / Math.max(1, rows.length * .7)); c.font = `${k ? 700 : 900} ${px}px ${SIGN_FONT}`;
      c.fillText(row, align === 'left' ? W * .05 : W / 2, H * (rows.length === 1 ? .52 : (k + .8) / (rows.length + .6)), W * .92);
    });
  });
    result.userData.pwInfo={title:Array.isArray(lines)?String(lines[0]):String(lines),subtitle:Array.isArray(lines)?String(lines[1]||''):'',accent:bg&&/(#0f7a3e|#0d3b5e|#120c24)/i.test(bg)?'#60e5ff':'#ff4fac'};
    return result;};
  const signs = [];
  // Signs are opaque unless see-through (graffiti): transparent planes would draw over the XR reading panel.
  function sign(tex, x, y, z, yaw, w, h, { lit = false, material = null, see = false } = {}) {
    if(!see&&!material&&tex?.userData?.pwInfo&&w>=1.55&&h>=.35){
      const info=tex.userData.pwInfo,board=createMapInfoPanel(T,{...info,sector:'LIGNE 9 / RÉSEAU DE VESPER',width:w,height:h,low,style:'physical',wear:.62});
      board.position.set(x,y,z);board.rotation.y=yaw;add(board,root);signs.push(board);return board;
    }
    const mat = material || (lit ? new T.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: see, alphaTest: see ? .05 : 0 })
      : new T.MeshStandardMaterial({ map: tex, roughness: .7, metalness: .05, transparent: see, alphaTest: see ? .05 : 0 }));
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat); mesh.position.set(x, y, z); mesh.rotation.y = yaw; add(mesh,root); signs.push(mesh); return mesh;
  }
  const paperTex = (title, seed) => canvasTexture(T, 128, 180, (c, w, h) => {
    const r = seeded(seed); c.fillStyle = '#e8e1cf'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2b2b2b'; c.font = `800 11px ${SIGN_FONT}`; c.fillText(title, 8, 16, w - 16);
    c.fillStyle = 'rgba(40,40,40,.65)'; for (let y = 28; y < h - 10; y += 8) c.fillRect(8, y, (w - 16) * (.55 + r() * .45), 2);
    c.fillStyle = 'rgba(110,80,40,.25)'; c.beginPath(); c.arc(w * .75, h * .8, 18, 0, TAU); c.fill();
  });
  const lineMap = canvasTexture(T, 1024, 256, (c, w, h) => {
    c.fillStyle = '#efeae0'; c.fillRect(0, 0, w, h); c.fillStyle = '#123'; c.font = `900 34px ${SIGN_FONT}`; c.fillText('VESPER TRANSIT · LIGNE 9', 28, 46);
    c.strokeStyle = '#2a9bd6'; c.lineWidth = 14; c.beginPath(); c.moveTo(60, 150); c.lineTo(w - 60, 150); c.stroke();
    const stops = ['COURONNE', 'VESPER-CENTRE', 'TANNEURS', 'HALLES-BASSES', 'ORME', 'BAS-NIVEAUX'];
    stops.forEach((s, i) => {
      const x = 60 + i * (w - 120) / (stops.length - 1); c.fillStyle = s === 'HALLES-BASSES' ? '#d23' : '#fff'; c.strokeStyle = '#2a9bd6'; c.lineWidth = 6;
      c.beginPath(); c.arc(x, 150, 15, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#123'; c.font = `800 ${s === 'HALLES-BASSES' ? 22 : 18}px ${SIGN_FONT}`; c.textAlign = 'center'; c.fillText(s, x, 200); c.textAlign = 'left';
    });
    c.fillStyle = '#d23'; c.font = `800 18px ${SIGN_FONT}`; c.fillText('VOUS ÊTES ICI', 60 + 3 * (w - 120) / 5 - 62, 112);
    c.fillStyle = 'rgba(30,30,30,.55)'; c.font = `700 16px ${SIGN_FONT}`; c.fillText('Fermée par arrêté ORDRE du 17/11/2089', 28, 240);
  });
  const posterTex = (title, sub, bg, fg, mark) => canvasTexture(T, 256, 384, (c, w, h) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.globalAlpha = .18; for (let i = 0; i < 9; i++) c.fillRect(0, i * 46, w, 22); c.globalAlpha = 1;
    if (mark) { c.strokeStyle = fg; c.lineWidth = 10; c.beginPath(); c.arc(w / 2, h * .38, 62, 0, TAU); c.stroke(); c.fillStyle = mark; c.fillRect(w / 2 - 40, h * .38 - 6, 80, 12); }
    c.fillStyle = fg; c.textAlign = 'center'; c.font = `900 38px ${SIGN_FONT}`; c.fillText(title, w / 2, h * .72, w - 20);
    c.font = `700 17px ${SIGN_FONT}`; c.fillText(sub, w / 2, h * .82, w - 20);
    c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 26; i++) c.fillRect(rng() * w, rng() * h, 2 + rng() * 30, 1 + rng() * 3);
  });
  const graffitiTex = (text, color) => canvasTexture(T, 512, 160, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = color; c.font = `900 66px "Marker Felt","Comic Sans MS",${SIGN_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.save(); c.translate(w / 2, h / 2); c.rotate(-.05); c.fillText(text, 0, 0, w - 30); c.restore();
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(0,0,0,${rng() * .6})`; c.fillRect(rng() * w, rng() * h, 2, 2); }
  });
  const hazardTex = canvasTexture(T, 128, 128, (c, w, h) => {
    c.fillStyle = '#d6a11c'; c.fillRect(0, 0, w, h); c.fillStyle = '#16181a';
    for (let k = -4; k < 8; k++) { c.beginPath(); c.moveTo(k * 32, 0); c.lineTo(k * 32 + 16, 0); c.lineTo(k * 32 + 16 + h, h); c.lineTo(k * 32 + h, h); c.fill(); }
  }, { repeat: true });
  const hazard = new T.MeshStandardMaterial({ map: hazardTex, roughness: .7, metalness: .2, name: 'hachures' });
  const windowTex = canvasTexture(T, 128, 256, (c, w, h) => {
    c.fillStyle = '#07090c'; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) if (rng() < .3) { c.fillStyle = rng() < .7 ? '#ffc780' : '#9fd8ff'; c.globalAlpha = .4 + rng() * .5; c.fillRect(k * 32 + 6, r * 32 + 7, 20, 18); }
    c.globalAlpha = 1;
  }, { repeat: true });
  const waterNormal = canvasTexture(T, 256, 256, (c, w, h) => {
    const height = new Float32Array(w * h), r = seeded(77);
    for (let k = 0; k < 60; k++) { const cx = r() * w, cy = r() * h, rad = 6 + r() * 34, amp = r() - .5;
      for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) { const d = Math.hypot(x, y) / rad; if (d > 1) continue; const px = (Math.floor(cx + x) + w) % w, py = (Math.floor(cy + y) + h) % h; height[py * w + px] += amp * (1 + Math.cos(d * Math.PI)) * .5; } }
    const img = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const hx = height[y * w + (x + 1) % w] - height[y * w + (x - 1 + w) % w], hy = height[((y + 1) % h) * w + x] - height[((y - 1 + h) % h) * w + x];
      const nx = -hx * 2, ny = -hy * 2, nz = 1, l = Math.hypot(nx, ny, nz), i = (y * w + x) * 4;
      img.data[i] = (nx / l * .5 + .5) * 255; img.data[i + 1] = (ny / l * .5 + .5) * 255; img.data[i + 2] = (nz / l * .5 + .5) * 255; img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  }, { repeat: true, color: false });
  const glowDisc = canvasTexture(T, 64, 64, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });

  // ---------- Fixtures and the light pool ----------
  // zone: 'station' (emergency regime after the switchboard), 'tunnel' (cut by ORDRE), 'battery' (always on,
  // weak), 'street', 'helix' (the anchor chamber has its own supply), 'spark' (live water), 'alarm' (escape).
  const fixtures = [], power = { station: 'off', tunnel: 'secours' };
  let liveWater = true, flooding = false, floodStart = 0, floodCuts=null, floodProgress=0;
  const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
  const fixture = (kind, x, y, z, { zone = 'station', color = 0xfff1d8, intensity = 9, range = 15, len = 1.2, axis = 'x', flicker = 0, room = roomAt(x, z) } = {}) => {
    const f = { kind, x, y, z, zone, color: new T.Color(color), intensity, range, len, axis, flicker, room, level: 0, phase: rng() * 100 }; fixtures.push(f);
    if(['sodium','tube','hanging','bulb','cage','highbay','flood','helixStrip'].includes(kind))registerCampaignFixture(root,{position:[x,y,z],color,size:kind==='tube'||kind==='helixStrip'?(axis==='x'?[len,.05,.12]:[.12,.05,len]):[.34,.24,.34],kind:kind==='flood'?'projector':kind==='tube'||kind==='helixStrip'?'ceiling':'bulb',active:()=>f.level>.12});
    return f;
  };
  const tubeLine = (room, axis, fixed, from, to, step, y, opts = {}) => { for (let v = from; v <= to + 1e-6; v += step) fixture('tube', axis === 'x' ? v : fixed, y, axis === 'x' ? fixed : v, { axis, ...opts, room }); };
  function placeFixtures() {
    // Street: sodium lamps and the metro totem.
    for (const [x, z] of [[-6.6, -94], [6.6, -89]]) fixture('sodium', x, 10.5, z, { zone: 'street', color: 0xffa64a, intensity: 46, range: 24, room: 'rue' });
    fixture('neon', 0, 9.6, -86.6, { zone: 'street', color: 0x9fd8ff, intensity: 10, range: 10, room: 'rue' });
    // Stairwell and ticket hall.
    tubeLine('escalier', 'z', 0, -82, -73, 3, 8.9, { axis: 'z', flicker: .15, intensity: 40, range: 20 });
    for (const x of [-10, 0, 10]) tubeLine('hall', 'z', x, -69, -51, 4.5, ligne9VaultY(ROOM.hall,x)-.22, { axis: 'z', flicker: x === 10 ? .5 : .06, intensity: 28, range: 20 });
    fixture('tube', 21, 3.52, -61, { room: 'local', axis: 'x' });
    tubeLine('couloir1', 'z', 0, -45, -21, 4, 3.33, { axis: 'z', flicker: .08 });
    fixture('tube', 8, 3.12, -36, { room: 'secours', axis: 'x', color: 0xf2fff6 }); fixture('tube', 8, 3.12, -32, { room: 'secours', axis: 'x', color: 0xf2fff6 });
    tubeLine('couloir2', 'x', -20, 6, 38, 4, 3.33, { flicker: .1 });
    for (const z of [-38, -26, -14, -2]) for (const x of [48, 60, 72, 84]) fixture('hanging', x, 6.4, z, { room: 'halles', intensity: 46, range: 26, color: 0xffe2b8, flicker: (x + z) % 24 === 0 ? .45 : .04 });
    tubeLine('couloirE', 'z', 84, 5, 24, 4, 3.33, { axis: 'z', flicker: .3 });
    fixture('bulb', 91, 2.8, 15, { room: 'abri', zone: 'battery', color: 0xffc27a, intensity: 11, range: 11 });
    tubeLine('quai', 'x', 36, 34, 92, 6, ligne9VaultY(ROOM.quai,36)-.48, { intensity: 42, range: 24 }); tubeLine('quai', 'x', 58, 36, 90, 9, ligne9VaultY(ROOM.quai,58)-.48, { intensity: 34, range: 22, flicker: .2 });
    for (let x = 26; x >= -58; x -= 7) fixture('cage', x, 2.7, 34.35, { zone: 'tunnel', room: 'tunnel', color: 0xffd9a0, intensity: 14, range: 12, flicker: x < -30 ? .25 : .05 });
    fixture('tube', -18, 3.92, 42, { room: 'ventilation', axis: 'x', flicker: .4 });
    for (const x of [-86, -72]) for (const z of [26, 36, 46]) fixture('highbay', x, 13.2, z, { room: 'pompes', intensity: 90, range: 32, color: 0xfff0d6 });
    tubeLine('couloirEcluse', 'z', -76, 54, 62, 4, 3.33, { axis: 'z' });
    fixture('flood', -89.6, 7.5, 67, { room: 'sas', intensity: 40, range: 24, color: 0xffe6c0 });
    fixture('flood', -62.43, 4.65, 77.0, { room: 'sas', intensity: 44, range: 24, color: 0xffe6c0 });
    for (const x of [-58, -50, -42]) fixture('cage', x, 3.64, 68.36, { room: 'voie', color: 0xffd9a0, intensity: 21, range: 13 });
    for (const [x, z] of [[-30, 66], [-30, 90], [10, 66], [10, 90]]) fixture('helixStrip', x, 11.6, z, { zone: 'helix', room: 'chambre', color: 0x9fefff, intensity: 70, range: 32 });
    fixture('tube',22.26,3.43,92.9,{room:'orme',axis:'z',len:1.75,intensity:24,range:10,color:0xe9f3ff});
    fixture('tube',32.0,3.49,84.2,{room:'orme',axis:'x',len:1.85,intensity:25,range:14,color:0xe3ecf1});
    for(const x of [45.70,49.33])fixture('tube',x,3.58,78,{room:'cerbere-corridor',axis:'x',len:1.55,intensity:24,range:8,color:0xefefdc});
    fixture('tube', 47, 2.95, 86, { room: 'cabine', axis: 'z', intensity: 22, color: 0xe8f2ff });
    // Battery emergency lamps (red) and live-water sparks.
    for (const [x, y, z] of [[0, 5.6, -71.6], [-15.6, 5.6, -60], [15.6, 5.6, -52], [0, 3.1, -30], [20, 3.1, -21.6], [40.4, 8, -20], [91.6, 8, -20], [84, 3.1, 4], [84, 7.4, 26.4],
      [31, 7.4, 30], [-59.6, 13, 36], [-93.6, 13, 30], [-76, 3.1, 58], [-61.6, 8.5, 66], [-41, 5.20, 72], [19.6, 10, 66], [32, 3.3, 77]])
      fixture('emergency', x, y, z, { zone: 'battery', color: 0xff3322, intensity: 3.2, range: 9 });
    for (const x of [-34, -24, -12, -4]) fixture('spark', x, 1.45, 36, { zone: 'spark', room: 'tunnel', color: 0x9fd8ff, intensity: 12, range: 9, flicker: 1 });
    for (const [x, z] of [[-60, 72], [-20, 62], [0, 94], [18, 74], [-78, 66]]) fixture('beacon', x, x === -78 ? 9 : z === 72 ? 5.25 : 11.3, z, { zone: 'alarm', color: 0xff2a1a, intensity: 18, range: 18 });
    stats.fixtures = fixtures.length;
  }
  // Is a fixture lit, and how strongly (before flicker)?
  function fixtureLevel(f, t) {
    if (f.zone === 'street' || f.zone === 'helix') return 1;
    if (f.zone === 'battery') return f.kind === 'emergency' ? (power.station === 'off' || f.room === 'tunnel' || flooding ? 1 : .35) : 1;
    if (f.zone === 'spark') return liveWater ? (Math.sin(t * 37 + f.phase) > .82 || Math.sin(t * 5.3 + f.phase * 3) > .97 ? 1 : 0) : 0;
    if (f.zone === 'alarm') return flooding ? .5 + .5 * Math.sin(t * 6 + f.phase) : 0;
    const state = f.zone === 'tunnel' ? power.tunnel : power.station;
    if (state !== 'secours') return 0;
    if (flooding && (f.room === 'chambre' || f.room === 'voie' || f.room === 'sas')) return .4;
    return f.zone === 'tunnel' ? .9 : .78;
  }
  const flickerOf = (f, t) => {
    if (!f.flicker) return 1;
    const n = Math.sin(t * 13.1 + f.phase) + Math.sin(t * 29.7 + f.phase * 1.7) * .6 + Math.sin(t * 2.1 + f.phase * .3) * 1.4;
    return n > 2.2 - f.flicker * 1.4 ? .08 : 1;
  };
  // Emissive bodies of the fixtures, instanced by shape.
  const fixtureMeshes = [];
  function buildFixtureMeshes() {
    const shapes = { tube: [1, .05, .12], hanging: [.7, .14, .7], cage: [.22, .22, .22], bulb: [.18, .18, .18], highbay: [.9, .2, .9], flood: [.25, .6, .9], helixStrip: [12, .08, .3],
      sodium: [.7, .14, .35], neon: [.1, .1, .1], emergency: [.3, .12, .12], spark: [.05, .05, .05], beacon: [.32, .26, .32] };
    const byKind = new Map();
    for (const f of fixtures) { if (!byKind.has(f.kind)) byKind.set(f.kind, []); byKind.get(f.kind).push(f); }
    const m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3();
    for (const [kind, list] of byKind) {
      if (kind === 'spark' || kind === 'neon') continue;
      const mesh = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ toneMapped: false }), list.length); mesh.name = 'Ligne 9 / luminaires ' + kind;
      list.forEach((f, i) => {
        const [sx, sy, sz] = shapes[kind] || [.3, .1, .3], len = kind === 'tube' ? f.len : sx;
        mesh.setMatrixAt(i, m.compose(p.set(f.x, f.y, f.z), q, f.axis === 'z' && kind !== 'helixStrip' ? s.set(sz, sy, len) : s.set(len, sy, sz)));
        mesh.setColorAt(i, new T.Color(0x111111));
        // Housing above each tube / lamp.
        if (kind === 'tube') piece(M.dark, f.x, f.y + .025, f.z, f.axis === 'z' ? .2 : f.len + .1, .06, f.axis === 'z' ? f.len + .1 : .2);
        if (kind === 'tube') {
          const alongZ = f.axis === 'z';
          for (const side of [-1, 1]) piece(M.steel, f.x + (alongZ ? 0 : side * (f.len / 2 - .03)), f.y - .045, f.z + (alongZ ? side * (f.len / 2 - .03) : 0), alongZ ? .18 : .07, .1, alongZ ? .07 : .18);
        }
        if (kind === 'hanging') { piece(M.dark, f.x, f.y + .1, f.z, .9, .18, .9); piece(M.dark, f.x, f.y + .26, f.z, .03, ROOM.halles.ceiling - f.y - .26, .03); }
        if (kind === 'cage') piece(M.dark, f.x, f.y - .14, f.z, .3, .05, .3);
        if (kind === 'highbay') piece(M.dark, f.x, f.y + .18, f.z, .5, ROOM.pompes.ceiling - f.y - .18, .5);
        if (kind === 'sodium') { piece(M.dark, f.x + (f.x < 0 ? -.6 : .6), f.y, f.z, 1.3, .12, .14); }
      });
      if(kind==='tube'||kind==='helixStrip')roundPoweredTubes(T,mesh,{low});else upgradeLightBlocks(T,mesh,kind,{low});
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.computeBoundingSphere(); add(mesh); stats.instances += list.length;
      fixtureMeshes.push({ mesh, list });
    }
    // Street lamp posts.
    for (const f of fixtures.filter(f => f.kind === 'sodium')) piece(M.dark, f.x + (f.x < 0 ? -1.2 : 1.2), HEIGHTS.rue, f.z, .16, f.y - HEIGHTS.rue + .1, .16);
  }
  const POOL = low ? 4 : 7;
  const pool = Array.from({ length: POOL }, () => { const l = new T.PointLight(0xffffff, 0, 14, 1.6); l.castShadow = false; add(l, scene); return { light: l, fixture: null, level: 0 }; });
  const tmpColor = new T.Color();
  const selectFixtures=makeFixtureSelector(POOL),fixtureRanking={updates:0,considered:0,temporaryRecords:0};
  const fixtureColors={updates:0,colorWrites:0,uploads:0};
  const lightPoolWrites={updates:0,transformWrites:0,active:0};
  function updateLights(t, dt, eye) {
    for (const f of fixtures) f.level = fixtureLevel(f, t) * flickerOf(f, t);
    fixtureColors.updates++;
    for (const {mesh,list} of fixtureMeshes)syncFixtureColors(mesh,list,tmpColor,fixtureColors);
    // Choose the lit fixtures nearest to the eye (behind walls count less: same room first).
    const here = roomAt(eye.x, eye.z);
    fixtureRanking.updates++;
    const scored=selectFixtures(fixtures,eye,here,fixtureRanking);
    for (const slot of pool) {
      if (slot.fixture && !scored.includes(slot.fixture)) slot.level = Math.max(0, slot.level - dt * 10);
      else if (slot.fixture) slot.level = Math.min(1, slot.level + dt * 8);
      if (slot.level <= 0) { slot.fixture = null; }
    }
    for (const f of scored) if (!pool.some(s => s.fixture === f)) { const free = pool.find(s => !s.fixture); if (free) { free.fixture = f; free.level = 0; } }
    lightPoolWrites.updates++;
    for (const slot of pool) {
      const f = slot.fixture, l = slot.light;
      if (!f) { l.intensity = 0; continue; }
      lightPoolWrites.active++;
      // Fixture geometry, chroma and range are immutable. Reapply them only
      // when this light changes source; continue updating flicker every frame.
      if(slot.bound!==f){
        l.position.set(f.x, f.y - .25, f.z); l.color.copy(f.color);
        if(f.kind==='tube'||f.kind==='highbay')l.color.lerp(tmpColor.set(0x67d9ff),.67); l.distance = f.range;
        slot.bound=f; lightPoolWrites.transformWrites++;
      }
      l.intensity = f.intensity * f.level * slot.level * (f.kind==='tube' ? .53 : .86);
    }
  }

  // ---------- Ambient, fog ----------
  const hemi = new T.HemisphereLight(0x9fb2c4, 0x2a2622, .2); add(hemi, scene);
  scene.background = new T.Color(0x040507);
  const streetStair=STAIRS[0];
  const horizon=createChapterHorizon(T,scene,{chapter:5,low,webgpu,opening:{
    x1:streetStair.x-streetStair.halfWidth-.32,x2:streetStair.x+streetStair.halfWidth+.32,
    z1:streetStair.topZ-.15,z2:streetStair.bottomZ+.18,
  }});
  const depthPass=createLigne9Depth(T);
  scene.fog = new T.Fog(0x07090b, 4, 60);
  let ambient = .2, fogFar = 60;
  function updateAmbient(dt, eye) {
    const r = ROOM[roomAt(eye.x, eye.z)] || ROOM.hall, look = r.look, state = r.id === 'tunnel' ? power.tunnel : r.id === 'chambre' || r.id === 'rue' ? 'secours' : power.station;
    const [on, off] = AMBIENT[look] || [.15, .03];
    const target = (state === 'secours' ? on : off) * (flooding && ['chambre', 'voie', 'sas'].includes(r.id) ? .7 : 1);
    ambient += (target - ambient) * Math.min(1, dt * 2.2); hemi.intensity = ambient*.78;
    const red = flooding && ['chambre', 'voie', 'sas', 'orme'].includes(r.id);
    hemi.color.lerp(tmpColor.set(red ? 0xff8a7a : r.id === 'rue' ? 0x8ea4c8 : r.id === 'chambre' ? 0xc8a8d8 : 0x9fb2c4), Math.min(1, dt * 2));
    const far = r.id === 'rue' ? 80 : state === 'secours' ? 62 : 34; fogFar += (far - fogFar) * Math.min(1, dt * 1.5); scene.fog.far = fogFar;
    scene.fog.color.lerp(tmpColor.set(r.id === 'rue' ? 0x162832 : red ? 0x371219 : r.id==='chambre' ? 0x22132c : r.id==='halles'?0x203439:0x102935), Math.min(1, dt * 2));
  }

  // ---------- Rooms: floors, ceilings ----------
  const pits = WATER.filter(w => !w.drainable);
  M.floorConcrete=pbr('concrete_wall_006',{tile:2.5,color:0x9ca6a6,roughness:.94,label:'béton de service'});
  M.marketFloor=pbr('worn_tile_floor',{tile:1.55,color:0xb8a897,roughness:.93,label:'carreaux réparés des Halles'});
  M.walkTile=pbr('dirty_tiles',{tile:1.6,color:0x9caaa8,roughness:.95,label:'dalles de correspondance'});
  M.aidFloor=pbr('worn_tile_floor',{tile:2.0,color:0x93aaad,roughness:.96,label:'sol mat du poste AEGIS'});
  M.quayFloor=pbr('anti_skid_tiles',{tile:1.9,color:0x9aaab0,roughness:.86,label:'dalles du quai'});
  M.shelterFloor=flat(0x765d46,.96,.01,{name:'planches de récupération'});
  M.floorBallast=flat(0x70665b,.99,0,{name:'ballast compact des rails'});
  M.lowTrackBallast=flat(0x62686c,.94,.015,{name:"granulat gris de la voie basse"});
  const photoOptions={low,onLoad:()=>{stats.textures++;}};
  bindLigne9Photo(T,loader,assets,'boards',[M.shelterFloor,M.wood],photoOptions);
  bindLigne9Photo(T,loader,assets,'ballast',[M.trackbed,M.floorBallast,M.lowTrackBallast],photoOptions);
  bindLigne9Photo(T,loader,assets,'linen',[M.fabric,M.canvasRed,M.canvasBlue],photoOptions);
  M.metroGlazing=flat(0x779a99,.14,.35,{transparent:true,opacity:.235,depthWrite:false,forceSinglePass:true});
  M.floorJoint=flat(0x283034,.96,.20);

  const FLOOR = { street: M.asphalt, stairwell: M.floorTile, hall: M.floorTile, technical: M.plate, corridor: M.floorTile, aid: M.floorTile, market: M.floorTile, shelter: M.concrete,
    platform: M.floorTile, service: M.concrete, pumps: M.concrete, lock: M.plate, lowtrack: M.trackbed, anchor: M.plate, control: M.floorTile, lift: M.grid };
  const CEIL = { hall: M.ceiling, corridor: M.whiteTile, platform: M.whiteTile, lift: M.plate };
  function buildRooms() {
    stats.vaults={};
    for (const r of ROOMS) {
      if (r.id === 'rue') continue;
      let parts = [{ x1: r.x1, x2: r.x2, z1: r.z1, z2: r.z2 }];
      if (r.id === 'escalier') parts = [{ x1: r.x1, x2: r.x2, z1: STAIRS[0].bottomZ, z2: r.z2 }];
      for (const w of pits) parts = parts.flatMap(p => subtractRect(p, w));
      if(r.id==='cabine')stats.ormeLift=finishOrmeLift(r,M,{floorRect,ceilRect,piece},low);
      else if(r.id===CERBERE_ARENA.room)stats.hydraulicCell=layHydraulicCell(r,M,{floorRect,piece},CERBERE_ARENA.cover,low);
      else if(r.id==='cerbere-corridor')stats.cerbereSas=layCerbereSas(M,{floorRect,ceilRect,piece},low);
      else if(r.id==='orme')layOrmeDeck(M,r,floorRect);
      else if(isTechnicalRoom('05',r.id)){const result=technical.add(r.id,r,{y:.009,exclusions:pits,details:true});if(result&&['local','ventilation','chambre'].includes(r.id))technicalFallbacks.push(result.group);}
      else for (const p of parts) floorRect(FLOOR[r.look] || M.concrete, p.x1, p.x2, p.z1, p.z2, 0);
      if(LIGNE9_VAULTS[r.id]){const prev=geos;geos=surfaceGeos;stats.vaults[r.id]=buildLigne9Vault(r,{M,quad,piece,low});geos=prev;}
      else if(M05_TECH_CHAMBERS.includes(r.id)){
        const prev=geos;geos=surfaceGeos;(stats.technicalChambers??={})[r.id]=renderM05TechnicalChamber(r,{M,quad});geos=prev;
      }else if(r.id!=='cabine')ceilRect(CEIL[r.look] || M.ceiling, r.x1, r.x2, r.z1, r.z2, r.ceiling);
      // Architectural expansion joints and suspended metal channels sit against the ceiling.
      if(!LIGNE9_VAULTS[r.id]&&!M05_TECH_CHAMBERS.includes(r.id)&&r.id!=='escalier'&&r.id!=='cabine'&&r.ceiling>=3.2){
        const w=r.x2-r.x1,d=r.z2-r.z1,y=r.ceiling-.085;
        for(const x of [r.x1+.22,r.x2-.22])piece(M.dark,x,y,(r.z1+r.z2)/2,.11,.08,d-.44);
        for(const z of [r.z1+.22,r.z2-.22])piece(M.steel,(r.x1+r.x2)/2,y,z,w-.44,.08,.11);
        if(r.ceiling>=6)for(let z=r.z1+3;z<r.z2-2;z+=low?7:4.5)piece(M.steel,(r.x1+r.x2)/2,y-.06,z,w-.48,.14,.12);
      }
    }
    stats.stationEntrance=buildM05StationEnvelope(T,ROOMS.find(r=>r.id==='escalier'),{M,quad,piece,add,low});
    {const prev=geos;geos=surfaceGeos;stats.pumpGalleries=buildLigne9PumpGalleries(M,quad,piece);geos=prev;}
    stats.upperSpaces=renderLigne9UpperSpaces(M,piece,{low});
    // Platform edge: tactile strip and the white edge line along the flooded tracks.
    floorRect(M.skid, 30, 94, 43.1, 44, .004); piece(M.white, 62, 0, 43.05, 64, .006, .08);
    floorRect(M.skid, 30, 94, 52, 52.9, .004);
    // Street: wet asphalt on the slab, kerbs, the slab's front face behind the stair shaft.
    const s = STAIRS[0];
    for (const p of subtractRect({ x1: -8, x2: 8, z1: -97, z2: -84 }, { x1: s.x - s.halfWidth - .3, x2: s.x + s.halfWidth + .3, z1: s.topZ - LANDING, z2: s.topZ })) floorRect(M.asphalt, p.x1, p.x2, p.z1, p.z2, HEIGHTS.rue);
    for (const side of [-1, 1]) box(M.concrete, side < 0 ? -8 : 6.6, side < 0 ? -6.6 : 8, HEIGHTS.rue, HEIGHTS.rue + .16, -97, -84, { skip: ['bottom'] });
    floorRect(M.floorTile, s.x - s.halfWidth, s.x + s.halfWidth, s.topZ - LANDING, s.topZ, HEIGHTS.rue);
    stats.floorFinish=finishM05Floors({M,floorRect,low});
  }

  // ---------- Walls from the colliders, lintels over the doorways ----------
  const SURFACE = { tile: null, concrete: M.concrete, metal: M.plate };
  function wallBox(o, y1 = o.y || 0, y2 = (o.y || 0) + o.height) {
    const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz;
    if (o.look === 'facade') { box(M.concrete, x1, x2, y1, y2, z1, z2); return; }
    const m = SURFACE[o.surface];
    if (m) { box(m, x1, x2, y1, y2, z1, z2); return; }
    // Metro tiles: dirty lower band, white tiles above, a dark trim line between.
    const band = 1.25;
    if (y1 < band) box(M.dirtyTile, x1, x2, y1, Math.min(band, y2), z1, z2, { skip: ['bottom', 'top'] });
    if (y2 > band) box(M.whiteTile, x1, x2, Math.max(band, y1), y2, z1, z2, { skip: ['bottom'] });
    if (y1 < band && y2 > band) box(M.dark, x1 - .012, x2 + .012, band - .04, band + .04, z1 - .012, z2 + .012, { skip: ['bottom', 'top'] });
  }
  function buildWalls(collisions) {
    const wallFallbackGeos=new Map();
    const lines = new Map();
    for (const o of collisions) {
      if (o.kind !== 'wall') continue; const live=geos;geos=wallFallbackGeos;wallBox(o);geos=live;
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
        const opening = d ? d.height : Math.min(ceilingOf(probe(.6)) || Infinity, ceilingOf(probe(-.6)) || Infinity);
        if (opening < height - .05) {
          const lintel = { ...left.o, ...(axis === 'x' ? { x: centre, hx: (right.a - left.b) / 2 } : { z: centre, hz: (right.a - left.b) / 2 }) };
          wallBox(lintel, opening, height);
        }
        // Door frame: steel jambs and head.
        if (d) {
          for (const at of [left.b, right.a]) axis === 'x' ? piece(M.dark, at, 0, fixed, .12, d.height, .36) : piece(M.dark, fixed, 0, at, .36, d.height, .12);
          axis === 'x' ? piece(M.dark, centre, d.height - .02, fixed, right.a - left.b + .24, .12, .36) : piece(M.dark, fixed, d.height - .02, centre, .36, .12, right.a - left.b + .24);
        }
      }
    }
    const live=geos;geos=wallFallbackGeos;flushGeometry(wallFallback);geos=live;
    // Shaft cap above the hall ceiling, and the facade behind the street parapet.
    box(M.whiteTile, -3.3, 3.3, 6, 9, -72.15, -71.85);
    box(M.concrete, -8, -3.3, HEIGHTS.rue, 22, -83.8, -83.5); box(M.concrete, 3.3, 8, HEIGHTS.rue, 22, -83.8, -83.5); box(M.concrete, -3.3, 3.3, 9, 22, -83.8, -83.5);
    box(M.concrete, -3.45, 3.45, 9, 9.35, -86.2, -72); box(M.concrete, -3.3, 3.3, 7.2, 9, -86.2, -85.9);
    // Upper storeys of the street (beyond the colliders) with lit windows.
    const win = new T.MeshStandardMaterial({ color: 0x1a1d22, roughness: .5, metalness: .3, emissiveMap: windowTex, emissive: new T.Color(1, 1, 1), emissiveIntensity: .9 });
    const facade = (x1, z1, x2, z2, y1, y2) => {
      const len = Math.hypot(x2 - x1, z2 - z1), g = new T.PlaneGeometry(len, y2 - y1), uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 8, uv.getY(i) * (y2 - y1) / 16);
      windowTex.wrapS = windowTex.wrapT = T.RepeatWrapping;
      const mesh = new T.Mesh(g, win); mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); mesh.rotation.y = Math.atan2(-(z2 - z1), x2 - x1); add(mesh);
    };
    facade(-7.84, -84, -7.84, -97, 8, 11.92); facade(7.84, -97, 7.84, -84, 8, 11.92);
    facade(-8, -96.84, 8, -96.84, 8, 11.92); facade(8, -83.84, -8, -83.84, 11, 34);
    M.streetTint=flat(0x24373f,.29,.45);
    M.streetWarm=flat(0x677075,.33,.32,{emissive:0xd19c63,emissiveIntensity:.28});
    stats.streetSilhouettes=renderM05StreetSilhouettes(ROOM.rue,M,quad);
    stats.streetEnd=renderM05StreetEnd(ROOM.rue,M,quad);
    stats.liftApron=renderM05LiftApron(T,ROOMS,DOORS,collisions,M,quad);
  }

  // ---------- Stairs ----------
  function buildStairs() {
    const s = STAIRS[0], length = s.bottomZ - s.topZ, count = Math.round(length / .3), run = length / count;
    for (let i = 0; i < count; i++) {
      const z = s.bottomZ - (i + .5) * run, top = s.base + (s.height - s.base) * (i + 1) / count;
      box(M.floorTile, s.x - s.halfWidth, s.x + s.halfWidth, 0, top, z - run / 2, z + run / 2, { skip: ['bottom', '-x', '+x'] });
      piece(M.yellow, s.x, top - .015, z + run / 2 - .04, s.halfWidth * 2 - .1, .02, .06);
    }
    box(M.floorTile, s.x - s.halfWidth, s.x + s.halfWidth, 0, HEIGHTS.rue, s.topZ - LANDING, s.topZ, { skip: ['bottom', 'top', '-x', '+x'] });
    createStairHardware(T,root,s,{low,steps:count,wall:true,railInset:.12,materials:{steel:M.steel,dark:M.dark,tread:M.floorTile}});
  }

  // ---------- Props from the colliders ----------
  const fans = [], pumpRotors = [], racks = [];let p9Console=null, sasDrive=null;
  function dress(o) {
    if(o.kind==='fps-cover'||isM05SasWinch(o))return;
    if(o.kind==='desk'&&o.x===32&&o.z===84)return; // fitted Orme desk shares the original collider
    if(o.desk==='p9'){p9Console=createM05P9Console(T,root,M,{low,signTex});return;}
    const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz, w = o.hx * 2, d = o.hz * 2, y = o.y || 0, h = o.height, along = w >= d;
    // Functional silhouettes replace previous heavy box-based station props.
    // Machines with animation (pump motor, dynamic rack LEDs) remain specialized.
    const replacement={booth:'booth','ticket-machine':'ticket-machine',stretcher:'stretcher',cot:'cot',
      cabinet:'cabinet',table:'desk',desk:'desk',bench:'bench',kiosk:'kiosk',
      vending:'vending',winch:'winch',crates:'crate-stack',barrier:'jersey-barrier','cable-drum':'cable-reel'};
    if(replacement[o.kind]){
      const model=createFunctionalProp(T,replacement[o.kind],{w,d,h,low,M:o.kind==='barrier'?{...M,paintedMetal:M.concrete}:M});
      model.position.set(o.x,y,o.z);add(model);
      if(o.kind==='ticket-machine')lot3Record('TICKET',o.x,y,o.z,Math.PI/2,[model]);
      if(o.kind==='stretcher')lot3Record('STRETCHER',o.x,y,o.z,w>d?0:Math.PI/2,[model]);
      if(o.kind==='kiosk')lot3Record('KIOSK',o.x,y,o.z,o.z<-20?0:Math.PI,[model]);
      if(o.kind==='cable-drum')lot3Record('REEL',o.x,y,o.z,Math.PI/2,[model]);
      if(o.kind==='crates'&&o.x===11&&o.z===-51)lot3Record('HALL_CRATES',o.x,y,o.z,0,[model]);
      if(o.kind==='booth')sign(signTex('GUICHET',{bg:'#0d3b5e'}),
        x2+.02,y+h-.45,o.z,Math.PI/2,Math.min(2.6,d*.9),.5);
      if(o.kind==='vending'){const oldSign=sign(signTex(['NOVA-KAÏ','PROTÉINES · 2 CR'],
        {bg:'#2a1408',fg:'#ffb35c',w:256,h:384}),o.x,y+h*.79,z2+.035,0,
        Math.min(1.25,w*.7),Math.min(.42,h*.21),{lit:true});lot3Record('VENDING',o.x,y,o.z,0,[model,oldSign]);}
      return;
    }
    switch (o.kind) {
      case 'bollard': cylinder(M.dark, o.x, y + h / 2, o.z, .14, h); piece(M.yellow, o.x, y + h - .2, o.z, .3, .06, .3); break;
      case 'parapet': for (let x = x1; x <= x2 + 1e-6; x += 1.2) piece(M.steel, x, y, o.z, .06, h, .06); piece(M.steel, o.x, y + h - .05, o.z, w, .06, .08); piece(M.steel, o.x, y + .5, o.z, w, .04, .04); break;
      case 'booth': {
        box(M.dark, x1, x2, 0, 1.1, z1, z2, { skip: ['bottom'] }); box(M.dark, x1, x2, h - .2, h, z1, z2);
        piece(M.glass, o.x, 1.1, z2 - .02, w, h - 1.3, .03); piece(M.glass, o.x, 1.1, z1 + .02, w, h - 1.3, .03); piece(M.glass, x2 - .02, 1.1, o.z, .03, h - 1.3, d); piece(M.glass, x1 + .02, 1.1, o.z, .03, h - 1.3, d);
        for (const [px, pz] of [[x1, z1], [x2, z1], [x1, z2], [x2, z2]]) piece(M.steel, px, 1.1, pz, .08, h - 1.3, .08);
        sign(signTex('GUICHET', { bg: '#0d3b5e' }), x2 + .02, h - .45, o.z, Math.PI / 2, 2.6, .5); piece(M.wood, o.x - .6, 0, o.z + 1, .5, .55, .5);
        break;
      }
      case 'turnstiles': add(createFareBarrier(T,o,M,low)); break;
      case 'ticket-machine':
        box(M.steel, x1, x2, 0, h, z1, z2);
        piece(M.dark, x2 + .006, .92, o.z, .035, .72, .82);
        piece(M.screenOff, x2 + .025, 1.08, o.z, .018, .42, .6);
        piece(M.yellow, x2 + .01, 1.65, o.z, .03, .12, .8);
        piece(M.black, x2 + .015, .52, o.z, .025, .09, .38);
        for (const side of [-1, 1]) piece(M.dark, x2 + .015, .12, o.z + side * d * .4, .025, .22, .08);
        break;
      case 'stretcher':
        piece(M.steel, o.x, h * .35, o.z, w, .08, d);
        piece(M.orange, o.x, h - .12, o.z, w - .1, .1, d - .05);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          piece(M.steel, o.x + sx * (o.hx - .12), .06, o.z + sz * (o.hz - .12), .07, h - .18, .07);
          piece(M.dark, o.x + sx * (o.hx - .12), 0, o.z + sz * (o.hz - .12), .14, .12, .14);
        }
        break;
      case 'crates': if (o.surface === 'wood') { piece(M.wood, o.x, 0, o.z, w, h * .55, d); piece(M.wood, o.x + .1, h * .55, o.z - .05, w * .8, h * .45, d * .8, .3); }
        else {
          piece(M.rust, o.x, 0, o.z, w, h, d);
          piece(M.yellow, o.x, h * .6, o.z, w + .02, .06, d + .02);
          for (const side of [-1, 1]) {
            piece(M.dark, o.x + side * w * .42, .05, z2 + .015, w * .1, h - .1, .03);
            piece(M.steel, o.x + side * w * .25, h * .22, z2 + .03, .04, h * .25, .025);
          }
          piece(M.dark, o.x, h - .1, o.z, w + .02, .1, d + .02);
        } break;
      case 'cabinet': box(M.plate, x1, x2, 0, h, z1, z2); for (let k = -1; k <= 1; k++) piece(k ? M.amber : M.red, along ? o.x + k * .5 : x1 - .01, h * .8, along ? z2 + .01 : o.z + k * .5, .05, .05, .05); break;
      case 'cot': piece(M.steel, o.x, 0, o.z, w, h - .15, d); piece(M.fabric, o.x, h - .15, o.z, w - .05, .1, d - .05); piece(M.canvasBlue, o.x + .3, h - .05, o.z, w * .55, .06, d - .02); break;
      case 'table': piece(M.steel, o.x, h - .05, o.z, w, .05, d); for (const sx of [-1, 1]) for (const sz of [-1, 1]) piece(M.steel, o.x + sx * (o.hx - .06), 0, o.z + sz * (o.hz - .06), .05, h - .05, .05);
        piece(M.dark, o.x - .4, h, o.z, .6, .3, .35); piece(M.amber, o.x - .2, h + .2, o.z + .18, .05, .03, .01); break;
      case 'stall': {
        const counter=createFunctionalProp(T,'counter',{w,d,h,low,M});
        counter.position.set(o.x,y,o.z);add(counter);
        const awning = rng() < .5 ? M.canvasRed : M.canvasBlue;
        lot3Record(awning===M.canvasRed?'STALL_RED':'STALL_BLUE',o.x,y,o.z,0,[counter]);
        for (const sx of [-1, 1]) lot3Piece(M.steel, o.x + sx * (o.hx - .05), h, o.z + o.hz - .05, .05, 1.4, .05);
        lot3Piece(awning, o.x, h + 1.4, o.z + .25, w + .5, .04, d + 1); for (let k = 0; k < 4; k++) lot3Piece(rng() < .5 ? M.orange : M.wood, o.x - o.hx + .4 + k * .6, h + .05, o.z, .4, .2 + rng() * .25, .35, rng());
        break;
      }
      case 'kiosk': box(M.dark, x1, x2, 0, h, z1, z2); box(M.shutter, x1 - .02, x2 + .02, .1, h - .5, z1 - .02, z1, { skip: ['bottom', 'top'] }); piece(M.dark, o.x, h, o.z, w + .4, .12, d + .4); break;
      case 'pillar':
        if (o.surface === 'tile') {
          const top=roomAt(o.x,o.z)==='quai'?ligne9VaultY(ROOM.quai,o.z):h;
          box(M.dirtyTile,x1,x2,0,.62,z1,z2,{skip:['bottom','top']});
          box(M.whiteTile,x1+.055,x2-.055,.63,top-.58,z1+.055,z2-.055,{skip:['bottom','top']});
          box(M.rust,x1+.020,x2-.020,.58,.69,z1+.020,z2-.020);
          // Flared capital reaches the real curved intrados without protruding beyond the column.
          const k=.055,r=top-.60,f=.60;
          quad(M.concrete,[x2-k,r,z2-k],[0,0,-(d-2*k)],[k,f,0]);
          quad(M.concrete,[x1+k,r,z1+k],[0,0,d-2*k],[-k,f,0]);
          quad(M.concrete,[x1+k,r,z2-k],[w-2*k,0,0],[0,f,k]);
          quad(M.concrete,[x2-k,r,z1+k],[-(w-2*k),0,0],[0,f,-k]);
          box(M.concrete,x1,x2,top-.004,h+.02,z1,z2);
        }
        else box(M.concrete, x1, x2, 0, h, z1, z2, { skip: ['bottom', 'top'] });
        break;
      case 'bench': for(const p of m05OpenProp(o))piece(M[p.role],p.x,p.y,p.z,p.w,p.h,p.d); break;
      case 'vending': box(M.dark, x1, x2, 0, h, z1, z2); sign(signTex(['NOVA-KAÏ', 'PROTÉINES · 2 CR'], { bg: '#2a1408', fg: '#ffb35c', w: 256, h: 384 }), o.x, 1.15, z2 + .01, 0, 1.3, 1.6, { lit: true }); break;
      case 'barrier': box(hazard, x1, x2, 0, h, z1, z2); break;
      case 'cable-drum': { const c = cylinder(M.wood, o.x, .7, o.z, .75, .9, { axis: 'z' }); c.rotation.set(Math.PI / 2, 0, 0); cylinder(M.dark, o.x, .7, o.z, .45, .92, { axis: 'z' }); break; }
      case 'fan': {
        const r=Math.min(o.hx,h*.5)*.83,depth=Math.min(d*.80,.85),cy=y+h*.5;
        // Annular duct with a genuine opening; rear motor and front protective cage.
        const casing=new T.Mesh(new T.CylinderGeometry(r*1.09,r*1.09,depth,low?20:36,1,true),M.rust);
        casing.rotation.x=Math.PI/2;casing.position.set(o.x,cy,o.z);add(casing,machineFallback);
        for(const z of [o.z-depth/2,o.z+depth/2]){
          const ring=new T.Mesh(new T.TorusGeometry(r*1.04,r*.045,6,low?20:36),M.steel);ring.position.set(o.x,cy,z);add(ring,machineFallback);
          for(let k=0;k<8;k++){const q=k*TAU/8;const bolt=new T.Mesh(new T.CylinderGeometry(r*.022,r*.022,.045,6),M.dark);bolt.rotation.x=Math.PI/2;bolt.position.set(o.x+Math.cos(q)*r*1.025,cy+Math.sin(q)*r*1.025,z);add(bolt,machineFallback);}
        }
        const motor=new T.Mesh(new T.CylinderGeometry(r*.23,r*.27,depth*.6,12),M.dark);motor.rotation.x=Math.PI/2;motor.position.set(o.x,cy,o.z);add(motor,machineFallback);
        for(const sx of [-1,1])piece(M.steel,o.x+sx*r*.66,y,o.z,r*.19,h*.14,depth*.88);
        const blades=new T.Group();blades.position.set(o.x,cy,o.z-depth*.31);
        const shape=new T.Shape();shape.moveTo(-r*.07,r*.14);shape.quadraticCurveTo(-r*.27,r*.64,-r*.12,r*.90);shape.quadraticCurveTo(r*.27,r*.82,r*.18,r*.46);shape.lineTo(r*.07,r*.14);shape.closePath();
        const blade=new T.ExtrudeGeometry(shape,{depth:.045,steps:1,bevelEnabled:false});
        for(let k=0;k<5;k++){const p=new T.Mesh(blade,M.steel);p.rotation.z=k*TAU/5;blades.add(p);}add(blades);fans.push(blades);
        for(const fraction of [-.6,-.3,0,.3,.6]){const x=r*fraction,len=2*Math.sqrt(r*r-x*x);piece(M.dark,o.x+x,cy-len/2,o.z-depth*.54,.024,len,.024);}
        break;
      }
      case 'pump': {
        box(M.concrete,x1,x2,0,.4,z1,z2);
        const model=buildP9Pump(T,M,{low});
        model.group.position.set(o.x,y,o.z);add(model.group,machineFallback);
        stats.pumpFinish??={features:model.stats.features,pumps:0,staticBatches:0,previousCylinderDraws:0,triangles:0};
        stats.pumpFinish.pumps++;
        stats.pumpFinish.staticBatches+=model.stats.staticDraws;
        stats.pumpFinish.previousCylinderDraws+=17;
        stats.pumpFinish.triangles+=model.stats.triangles;
        const fanCap=makeM05PumpRotor(T,M.steel);fanCap.position.set(o.x,4.5,o.z);add(fanCap);
        const panel=new T.Group();panel.position.set(o.x+2.04,2.14,o.z+.54);panel.rotation.y=Math.PI/2;add(panel);
        const plate=new T.Mesh(new T.BoxGeometry(.74,.37,.11),M.dark);panel.add(plate);
        const rail=new T.Mesh(new T.BoxGeometry(.54,.054,.03),M.steel);rail.position.set(0,-.045,.066);panel.add(rail);
        const indicator=new T.Mesh(new T.BoxGeometry(.21,.045,.02),new T.MeshBasicMaterial({color:0xbe7b5d,toneMapped:false}));
        indicator.position.set(-.15,-.044,.092);panel.add(indicator);
        pumpRotors.push({cap:fanCap,indicator});
        sign(signTex('P9 · GROUPE '+(pumpRotors.length),{bg:'#22312b',fg:'#e5dfb4',w:256,h:96}),o.x+2.108,2.228,o.z+.54,Math.PI/2,.61,.16);
        break;
      }
      case 'desk': box(M.steel, x1, x2, 0, h - .1, z1, z2); piece(M.dark, o.x, h - .1, o.z, w, .1, d); break;
      case 'header-pipe': cylinder(M.rust, o.x, 1.2, o.z, .62, w, { axis: 'x', segments: 20 }); for (let x = x1 + .5; x <= x2; x += 2.6) { cylinder(M.steel, x, 1.2, o.z, .72, .12, { axis: 'x', segments: 20 }); piece(M.dark, x, 0, o.z, .3, .6, 1); } break;
      case 'winch': box(M.rust, x1, x2, 0, h * .6, z1, z2); cylinder(M.dark, o.x, h * .6 + .4, o.z, .4, w - .2, { axis: 'x' }); piece(M.yellow, o.x, h * .6, o.z, w + .02, .05, d + .02); break;
      case 'rack': {
        const oldRack=new T.Mesh(new T.BoxGeometry(w,h,d),M.black);oldRack.position.set(o.x,h/2,o.z);add(oldRack);lot3Record('JANUS_RACK',o.x,y,o.z,0,[oldRack]);
        const leds = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ toneMapped: false }), 24), m = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(.05, .03, .01);
        for (let i = 0; i < 24; i++) { const face = i % 2 ? z2 + .01 : z1 - .01; m.compose(p.set(o.x - o.hx + .2 + (i % 12) * (w - .4) / 11, .4 + Math.floor(i / 2) % 6 * .32, face), q, s); leds.setMatrixAt(i, m); leds.setColorAt(i, new T.Color(i % 5 ? 0x7fe7ff : 0xff3a4c)); }
        leds.instanceMatrix.needsUpdate = true; leds.instanceColor.needsUpdate = true; add(leds); racks.push(leds);
        piece(M.helix, o.x, h - .25, z2 + .01, w * .4, .05, .01); break;
      }
      case 'scaffold': for(const p of m05OpenProp(o))piece(M[p.role],p.x,p.y,p.z,p.w,p.h,p.d); break;
      case 'anchor': buildAnchor(o); break;
      default: break;
    }
  }

  // ---------- The JANUS-9 anchor (revealed when the lock opens) ----------
  let anchorPower = .15, anchorTarget = .15, anchorParts = null;
  const anchorLight = new T.PointLight(0xff46b9, 0, 34, 1.4); anchorLight.position.set(-10, 6, 80); add(anchorLight, scene);
  function buildAnchor(o) {
    const g = new T.Group(); g.position.set(o.x, 0, o.z); root.add(g);
    const cylinderShell=(material,y,top,bottom,h,segments=12)=>{
      const mesh=new T.Mesh(new T.CylinderGeometry(top,bottom,h,segments),material);mesh.position.y=y;mesh.receiveShadow=true;g.add(mesh);
    };
    cylinderShell(M.concrete,.24,2.41,2.52,.48);
    cylinderShell(M.steel,.55,2.40,2.43,.14);
    cylinderShell(M.dark,.80,2.07,2.35,.38);
    for(const [height,r] of [[1.14,2.11],[4.99,2.09],[8.49,2.09],[10.61,1.88]])cylinderShell(M.steel,height,r,r,.155);
    for(let k=0;k<8;k++){const a=k/8*TAU;piece(M.steel,o.x+2.28*Math.cos(a),.62,o.z+2.28*Math.sin(a),.16,.11,.14,-a);}
    const seamTex = canvasTexture(T, 32, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { const gr = c.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, 'rgba(255,70,185,0)'); gr.addColorStop(.8, 'rgba(255,110,210,1)'); gr.addColorStop(1, 'rgba(255,70,185,0)'); c.fillStyle = gr; c.fillRect(w / 2 - 3, y, 6, 32); } }, { repeat: true });
    seamTex.repeat.set(8, 3);
    const core = new T.Mesh(new T.CylinderGeometry(o.hx * .62, o.hx * .9, o.height - 1.15, 16, 1, true), new T.MeshStandardMaterial({ color: 0x1b1f26, roughness: .35, metalness: .75, emissiveMap: seamTex, emissive: new T.Color(1, .28, .72), emissiveIntensity: .4, side: T.DoubleSide }));
    core.position.y = .8 + (o.height - .8) / 2; g.add(core);
    for (let k = 0; k < 4; k++) { const fin = new T.Mesh(new T.BoxGeometry(.25, o.height - 1.6, 1.4), M.steel); const a = k / 4 * TAU + Math.PI / 4; fin.position.set(Math.cos(a) * o.hx * .95, o.height / 2 + .2, Math.sin(a) * o.hx * .95); fin.rotation.y = -a; g.add(fin); }
    const heart = new T.Mesh(new T.CapsuleGeometry(.8, 3.2, 6, 14), M.phase); heart.position.y = 6; g.add(heart);
    const halo = new T.Mesh(new T.PlaneGeometry(9, 9), additive(0xff4fbf, .4, glowDisc)); halo.position.y = 6; g.add(halo);
    const rings = [2.2, 5.2, 8.6].map((yy, k) => { const r = new T.Mesh(new T.TorusGeometry(2.33, .045, 6, low?24:48), M.phase); r.position.y = yy; r.rotation.x = Math.PI / 2; r.userData.speed = .4 + k * .3; g.add(r); return r; });
    const coolant=makeJanusCoolant(T,root,M,{low});
    stats.janus={...coolant.stats,features:finishJanusChamber(M,{floorRect,piece},coolant.fixtures,{low})};
    stats.meshes+=coolant.group.children.length;
    sign(signTex(['JANUS-9', 'HELIX · NŒUD JANUS-9 · MAINTENU'], { bg: '#e8ebee', fg: '#1a1d22', border: '#ff3a4c', w: 512, h: 160 }), o.x, 1.6, o.z + 2.16, 0, 2.4, .75);
    g.traverse(m => { if (m.isMesh) stats.meshes++; });
    anchorParts = { core, heart, halo, rings, seamTex };
  }
  animated.push((t, dt, eye) => {
    if (!anchorParts) return;
    anchorPower += (anchorTarget - anchorPower) * Math.min(1, dt * .8);
    const { core, heart, halo, rings, seamTex } = anchorParts;
    seamTex.offset.y = -t * .3 * (.3 + anchorPower);
    core.material.emissiveIntensity = .15 + 1.6 * anchorPower * (.9 + .1 * Math.sin(t * 2.3));
    heart.scale.setScalar(.6 + .4 * anchorPower); halo.material.opacity = .45 * anchorPower * (.8 + .2 * Math.sin(t * 3)); halo.quaternion.copy(eye.quaternion);
    for (const r of rings) r.rotation.z += r.userData.speed * dt * (.2 + anchorPower);
    anchorLight.intensity = 40 * anchorPower * (.85 + .15 * Math.sin(t * 2.3));
  });

  // ---------- Doors ----------
  const doors = new Map();
  const doorPose={considered:0,skipped:0,writes:0};
  const SPEED = { fire: 1.3, glass: 1.8, shutter: .45, grille: .7, lock: 1 / 45, lift: 1 };
  function buildDoors() {
    for(const d of DOORS){
      const model=createIndustrialDoor(T,root,d,{low,materials:{paint:d.style==='lock'?M.rust:d.style==='shutter'?M.shutter:M.plate,steel:M.steel,dark:M.dark,glass:M.glass}});
      doors.set(d.id,{d,model,state:d.open?'auto':'closed',open:0});
    }
  }
  function updateDoors(dt, player) {
    for (const door of doors.values()) {
      const { d } = door;
      let target = 0;
      if (door.state === 'open') target = 1;
      else if (door.state === 'opening') target = 1;
      else if (door.state === 'auto') { const dx = d.axis === 'x' ? player.x - d.centre : player.x - d.fixed, dz = d.axis === 'x' ? player.z - d.fixed : player.z - d.centre; target = Math.hypot(dx, dz) < 4.2 ? 1 : 0; }
      const speed = door.state === 'opening' ? SPEED.lock : (SPEED[d.style] || 1) * (d.style === 'lock' ? 12 : 1);
      door.open += Math.sign(target - door.open) * Math.min(Math.abs(target - door.open), dt * speed);
      syncLigne9DoorPose(door,doorPose);
      if(d.id==='ecluse'&&!reducedMotion&&sasDrive?.setProgress(door.open))stats.lockRoom.driveWrites++;
    }
  }

  // ---------- Water ----------
  const waters = new Map();
  let residualTrackWater=null;
  let waterTransformWrites=0;
  function buildWater() {
    waterNormal.repeat.set(1, 1);
    for (const w of WATER) {
      const mat = worldFx.water({color:w.live?0x243f42:0x192c36,shallowColor:0x557777,
        skyColor:w.live?0x778373:0x829cae,profile:'cavern',flow:w.drainable?1.06:.61,opacity:.91,normalMap:waterNormal,shore:{x:(w.x1+w.x2)/2,z:(w.z1+w.z2)/2,rx:(w.x2-w.x1)*.71,rz:(w.z2-w.z1)*.71},foam:w.id==='bassin'?{x:w.x1+1.6,z:(w.z1+w.z2)/2,radius:2.1}:null});
      const geo = new T.PlaneGeometry(w.x2-w.x1,w.z2-w.z1,worldFx.native?Math.min(24,Math.ceil((w.x2-w.x1)/2)):1,worldFx.native?Math.min(24,Math.ceil((w.z2-w.z1)/2)):1), uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w.x2 - w.x1) / 6, uv.getY(i) * (w.z2 - w.z1) / 6);
      const mesh = new T.Mesh(geo, mat); mesh.rotation.x = -Math.PI / 2; mesh.position.set((w.x1 + w.x2) / 2, w.level, (w.z1 + w.z2) / 2); add(mesh);
      // Planes are static between water-level changes; skip the local matrix compose in every render.
      mesh.updateMatrix(); mesh.matrixAutoUpdate=false;
      waters.set(w.id, { w, mesh, level: w.level, target: w.level, hideBelow: w.drainable ? -.05 : -Infinity });
      if (!w.drainable) {
        // A pit: walls down to the bed, debris or rails on the bed.
        const bed = w.id === 'voies' ? -1.45 : -w.depth;
        for (const [ax1, ax2, az1, az2] of [[w.x1, w.x2, w.z1 - .02, w.z1], [w.x1, w.x2, w.z2, w.z2 + .02], [w.x1 - .02, w.x1, w.z1, w.z2], [w.x2, w.x2 + .02, w.z1, w.z2]]) box(M.concrete, ax1, ax2, bed, 0, az1, az2, { skip: ['top', 'bottom'] });
        floorRect(M.trackbed, w.x1, w.x2, w.z1, w.z2, bed);
        if (w.id === 'voies') {
          for (const z of [46.3, 47.8, 48.6, 50.1]) machinePiece(M.rail, (w.x1 + w.x2) / 2, bed + .14, z, w.x2 - w.x1, .14, .08);
          for (let x = w.x1 + .4; x < w.x2; x += .65) { piece(M.wood, x, bed, 47.05, .22, .14, 2.4); piece(M.wood, x, bed, 49.35, .22, .14, 2.4); }
          piece(M.dark, (w.x1 + w.x2) / 2, bed, 44.7, w.x2 - w.x1, .5, .5);
          // Separate running heads and clamps remain readable through shallow water.
          for(const z of [46.3,47.8,48.6,50.1]){
            machinePiece(M.steel,(w.x1+w.x2)/2,bed+.224,z,w.x2-w.x1,.042,.097);
            for(let x=w.x1+.28;x<w.x2-.2;x+=1.3)machinePiece(M.dark,x,bed+.09,z,.19,.082,.28);
          }
          for(let x=w.x1+1.5;x<w.x2-1;x+=4.1){
            const shingle=new T.Mesh(new T.DodecahedronGeometry(.38,0),M.trackbed);
            shingle.position.set(x+(rng()-.5),bed+.01,47.9+(rng()-.5)*.82);
            shingle.scale.set(1.4,.41,1.05);shingle.rotation.y=rng()*6.28;add(shingle);
          }
        } else {
          for (let k = 0; k < 18; k++) machinePiece(k % 3 ? M.concrete : M.floorTile, w.x1 + 1 + rng() * (w.x2 - w.x1 - 2), bed, w.z1 + 1 + rng() * (w.z2 - w.z1 - 2), .8 + rng() * 2.6, .3 + rng() * 1.6, .8 + rng() * 2.2, rng() * 3);
          // Broken slab edges leaning into the collapse and hazard tape posts around it.
          for (let k = 0; k < 6; k++) { const s = new T.Mesh(new T.BoxGeometry(2.4, .25, 1.6), M.floorTile); s.position.set(w.x1 + 2 + k * 3.2, -.5, k % 2 ? w.z1 + .9 : w.z2 - .9); s.rotation.set((k % 2 ? 1 : -1) * .5, rng(), 0); add(s,machineFallback); }
          for (let x = w.x1; x <= w.x2; x += 2.5) for (const z of [w.z1 - .6, w.z2 + .6]) piece(M.yellow, x, 0, z, .06, 1, .06);
          for (const z of [w.z1 - .6, w.z2 + .6]) piece(hazard, (w.x1 + w.x2) / 2, .9, z, w.x2 - w.x1, .08, .01);
          for (let z = w.z1; z <= w.z2; z += 2.5) for (const x of [w.x1 - .6, w.x2 + .6]) piece(M.yellow, x, 0, z, .06, 1, .06);
          for (const x of [w.x1 - .6, w.x2 + .6]) piece(hazard, x, .9, (w.z1 + w.z2) / 2, .01, .08, w.z2 - w.z1);
          // The pink glow under the slabs the market woman saw: a phase leak from the anchor's conduit.
          const leak = new T.Mesh(new T.PlaneGeometry(9, 9), additive(0xff46b9, .14, glowDisc)); leak.rotation.x = -Math.PI / 2; leak.position.set(66, w.level - .35, -22); add(leak);
          animated.push(t => { leak.material.opacity = .08 + .07 * (.5 + .5 * Math.sin(t * .9)); });
        }
      }
    }
  }
  // A leaking platform drain drips into permanent standing water, not through
  // a walkable floor. One card per low-profile source or zero in reduced motion.
  let platformDrips=null;
  function buildPlatformDrips(){
    const basin=waters.get('voies');
    if(!basin)return;
    const {w}=basin, count=low?2:4, geo=new T.BufferGeometry(),positions=new Float32Array(count*6);
    geo.setAttribute('position',new T.BufferAttribute(positions,3));
    const drop=new T.LineSegments(geo,new T.LineBasicMaterial({color:0x9acae3,transparent:true,opacity:.45,depthWrite:false}));
    drop.frustumCulled=false;drop.visible=false;add(drop);
    const ripples=[],points=[];
    const fixtures=new T.Group(),plumbing=new Assembly();
    const outlet=(geo,mat,x,y,z)=>{plumbing.add(geo,mat,matrix([x,y,z]),false);geo.dispose();};
    const ringGeo=new T.RingGeometry(.24,.27,20);ringGeo.rotateX(-Math.PI/2);
    for(let i=0;i<count;i++){
      const x=w.x1+5+i*3.2,z=w.z1+1.2+(i%2)*.24;
      const mat=new T.MeshBasicMaterial({color:0x9bc7dc,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
      const ring=new T.Mesh(ringGeo,mat);ring.visible=false;add(ring);ripples.push(ring);
      const top=5.96-(i%2)*.28, ceiling=ligne9VaultY(ROOM.quai,z)-.06;
      outlet(new T.CylinderGeometry(.13,.095,ceiling-top,8,1,true),M.rail,x,(ceiling+top)/2,z);
      for(const [y,r,h] of [[ceiling-.12,.19,.16],[top+.14,.147,.13],[top+.022,.108,.045]]){
        outlet(new T.CylinderGeometry(r,r,h,8,1,true),M.steel,x,y,z);
      }
      points.push({x,z,top:top-.025});
    }
    plumbing.build(fixtures,{name:'L9 / descentes de condensats du quai'});add(fixtures);
    platformDrips={basin,positions,drop,ripples,points,count};
    stats.platformDrips={sources:count,draws:count+1,outletPieces:count*4,outletBatches:fixtures.children.length,addedLights:0};
  }
  function updatePlatformDrips(t,eye){
    if(!platformDrips)return;
    const {basin,positions,drop,ripples,points}=platformDrips,level=basin.level;
    let visible=false;
    for(const [i,{x,z,top}] of points.entries()){
      const age=((t*.70+i*.63)%1+1)%1,near=Math.hypot(x-eye.x,z-eye.z)<22;
      const dropOn=near&&!reducedMotion&&basin.mesh.visible&&age<.57;
      const u=Math.min(1,age/.57),y=dropOn?level+.035+(top-level-.035)*(1-u*u):level-.7;
      positions.set([x,y,z,x,y+(dropOn?.13:0),z],i*6);
      const ring=ripples[i],p=Math.max(0,(age-.57)/.43);
      ring.visible=near&&!reducedMotion&&basin.mesh.visible&&age>=.57;
      ring.position.set(x,level+.031,z);
      ring.scale.setScalar(.40+p*1.7);
      ring.material.opacity=.32*Math.sin(Math.PI*p);
      visible=visible||dropOn;
    }
    drop.visible=visible;
    if(visible)drop.geometry.attributes.position.needsUpdate=true;
  }
  function updateWater(t, dt) {
    waterNormal.offset.set(t * .012, t * .007);
    for (const v of waters.values()) {
      // Drainable bodies empty in about five seconds; the flooded tracks drop slowly while the P9 pumps run.
      const speed = v.w.drainable ? .36 : .12; v.level += Math.sign(v.target - v.level) * Math.min(Math.abs(v.target - v.level), dt * speed);
      if(v.mesh.position.y!==v.level){v.mesh.position.y=v.level;v.mesh.updateMatrix();waterTransformWrites++;}
      v.mesh.visible = v.level > v.hideBelow && !(flooding && v.w.id==='voie');
    }
    if(residualTrackWater)residualTrackWater.visible=!flooding&&!waters.get('voie')?.mesh.visible;
  }

  // ---------- Escape flood: water rising over the chamber, the low track and the lock ----------
  const floodPlanes = [];
  function buildFlood() {
    for (const id of ['chambre', 'voie', 'sas']) {
      const r = ROOM[id], mat = worldFx.water({color:0x1b373d,shallowColor:0x668079,skyColor:0x6a888d,profile:'cavern',
        opacity:.88,flow:1.44,normalMap:waterNormal});
      const mesh = new T.Mesh(new T.PlaneGeometry(r.x2-r.x1,r.z2-r.z1,worldFx.native?Math.min(24,Math.ceil((r.x2-r.x1)/2)):1,worldFx.native?Math.min(24,Math.ceil((r.z2-r.z1)/2)):1), mat); mesh.rotation.x = -Math.PI / 2; mesh.position.set((r.x1 + r.x2) / 2, -.05, (r.z1 + r.z2) / 2); mesh.visible = false; add(mesh);
      mesh.userData.floodRoom=id;floodPlanes.push(mesh);
    }
  }
  function updateFlood(t,escape) {
    if(!flooding)floodProgress=0;
    else if(Number.isFinite(escape?.left)&&escape.total>0)floodProgress=Math.max(0,Math.min(1,1-escape.left/escape.total));
    else if(!escape)floodProgress=Math.max(0,Math.min(1,(t-floodStart)/150));
    floodCuts?.update(t,flooding,floodProgress,reducedMotion);
    const phases=floodCuts?.stats().stages;
    for(const p of floodPlanes){
      const phase=phases?.[p.userData.floodRoom];
      p.visible=!!phase?.visible;p.position.y=phase?.y??0;
    }
  }

  // ---------- Interaction devices and documents ----------
  const devices = new Map();
  const indicatorStats={count:0,updates:0,colorWrites:0};
  function nearestWall(collisions, x, z) {
    let best = null;
    for (const o of collisions) {
      if (!['wall', 'desk', 'table', 'booth', 'stall'].includes(o.kind)) continue;
      const dx = Math.max(Math.abs(x - o.x) - o.hx, 0), dz = Math.max(Math.abs(z - o.z) - o.hz, 0), dist = Math.hypot(dx, dz);
      if (dist < 3.2 && (!best || dist < best.dist)) best = { o, dist, dx, dz };
    }
    if (!best) return null;
    const { o } = best, ex = x - o.x, ez = z - o.z;
    // Face of the box the point looks at, and the yaw that faces out of it.
    if (Math.abs(ex) - o.hx > Math.abs(ez) - o.hz) { const sx = Math.sign(ex); return { o, x: o.x + sx * (o.hx + .01), z: Math.max(o.z - o.hz + .3, Math.min(o.z + o.hz - .3, z)), yaw: sx > 0 ? Math.PI / 2 : -Math.PI / 2, top: o.y + o.height }; }
    const sz = Math.sign(ez); return { o, x: Math.max(o.x - o.hx + .3, Math.min(o.x + o.hx - .3, x)), z: o.z + sz * (o.hz + .01), yaw: sz > 0 ? 0 : Math.PI, top: o.y + o.height };
  }
  function buildDevices(collisions) {
    let seed = 1;
    for (const it of INTERACTIONS) {
      if(it.id==='pupitre-p9')continue;
      const fixed=(it.id==='relais-orme'?ORME_RELAY_FIXING:JANUS_ARCHIVE_FIXINGS[it.id])||OBJECTIVE_STATIONS.find(s=>s.id===it.id);
      const at = fixed || nearestWall(collisions, it.x, it.z) || { x: it.x, z: it.z, yaw: 0, top: 1 }, g = new T.Group();
      if(fixed)g.name='Fixation / '+fixed.support;
      g.position.set(at.x, 0, at.z); g.rotation.y = at.yaw; root.add(g);
      const part = (m, sx, sy, sz, px, py, pz) => { const mesh = new T.Mesh(new T.BoxGeometry(sx, sy, sz), m); mesh.position.set(px, py, pz); g.add(mesh); stats.meshes++; return mesh; };
      const lamp = new T.Mesh(new T.BoxGeometry(.07, .07, .04), new T.MeshBasicMaterial({ color: 0xffb35c, toneMapped: false })); g.add(lamp);
      let moving = null, control = null;
      const onTable = at.o && ['desk', 'table', 'stall'].includes(at.o.kind);
      if (it.log) {
        const paper = new T.Mesh(new T.PlaneGeometry(.34, .46), new T.MeshStandardMaterial({ map: paperTex(it.label.replace(/^LIRE (L’|LE |LA )?/, ''), seed++), roughness: .9, side: T.DoubleSide }));
        if (onTable) { paper.rotation.x = -Math.PI / 2; paper.rotation.z = rng() - .5; paper.position.set(0, at.top + .005, -.25); }
        else { paper.position.set(0, 1.45, .012); paper.rotation.z = (rng() - .5) * .12; part(M.red, .03, .03, .02, 0, 1.66, .02); }
        g.add(paper); lamp.position.set(.22, onTable ? at.top + .03 : 1.62, onTable ? -.25 : .02); lamp.scale.setScalar(.5);
      } else if (it.id.startsWith('vanne')) {
        cylinderIn(g, M.rust, 0, 1.8, .35, .22, 3.6); const wheel = new T.Mesh(new T.TorusGeometry(.32, .035, 6, 20), M.red); wheel.position.set(0, 1.25, .6); g.add(wheel);
        for (let k = 0; k < 3; k++) { const spoke = new T.Mesh(new T.BoxGeometry(.6, .03, .03), M.red); spoke.rotation.z = k / 3 * Math.PI; wheel.add(spoke); }
        part(M.steel, .1, .1, .3, 0, 1.25, .42); moving = wheel; lamp.position.set(.3, 1.7, .25);
        const plate = new T.Mesh(new T.PlaneGeometry(.5, .18), new T.MeshStandardMaterial({ map: signTex(it.id.replace('vanne-', 'VANNE '), { bg: '#c9a227', fg: '#16181a', w: 256, h: 96 }) })); plate.position.set(0, 2.1, .02); g.add(plate);
      } else if (it.id.startsWith('preuve')) {
        finishJanusProof(M,part,low);
        const first=it.id==='preuve-1',screen=new T.Mesh(new T.PlaneGeometry(.72,.40),new T.MeshBasicMaterial({
          map:signTex([first?'HELIX · JOURNAL':'ORDRE · JOURNAL',first?'NŒUD 9-B · ARCHIVES':'ORDRES DE MAINTIEN'],
            {bg:'#05171d',fg:first?'#7fe7ff':'#ffaf92',w:512,h:290}),toneMapped:false}));
        screen.position.set(0,1.486,.438);g.add(screen);lamp.position.set(.35,1.09,.476);lamp.scale.setScalar(.60);
      } else if (it.id === 'relais-orme') {
        finishOrmeRelay(M,part,low);
        const display=new T.Mesh(new T.PlaneGeometry(.76,.39),new T.MeshBasicMaterial({
          map:signTex(['POSTE ORME','RELAIS DE TRANSMISSION'],{bg:'#09242a',fg:'#a6e9e9',w:512,h:256}),toneMapped:false}));
        display.position.set(-.017,1.442,.410);g.add(display);
        lamp.position.set(.366,1.155,.522);lamp.scale.setScalar(.68);
      } else {
        // Wall boxes: switchboard, relays, pump A panel, lock control.
        control=createModernSwitch(T,g,{y:1.4,z:.08,scale:.82,variant:switchVariant(it.id),id:it.id,label:it.id.replaceAll('-',' '),low});lamp.visible=false;
        if (it.id.startsWith('relais')) { piece(M.dark, at.x, 0, at.z, .08, 1.0, .08); }
        if (it.id === 'pompe-a') {
          cylinderIn(g, M.rust, -.9, 1.5, .25, .3, 3);
          const plate = new T.Mesh(new T.PlaneGeometry(.6, .22), new T.MeshStandardMaterial({ map: signTex('POMPE A', { bg: '#c9a227', fg: '#16181a', w: 256, h: 96 }) })); plate.position.set(0, 2.05, .23); g.add(plate);
        }
      }
      if(!fixed&&!at.o&&!moving&&it.id!=='relais-orme'){
        // Free-standing mount for controls/documents that have no existing wall or table.
        part(M.steel,.46,.075,.36,0,.038,0);part(M.dark,.09,1.18,.09,0,.63,-.055);
        part(M.plate,.48,.35,.075,0,1.32,-.045);
      }
      indicatorStats.count++;
      devices.set(it.id, { it, g, lamp, moving, control, done: false, available: false, turn: 0 });
    }
  }
  function cylinderIn(g, m, x, y, z, r, h) { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 14), m); c.position.set(x, y, z); g.add(c); stats.meshes++; return c; }
  function updateDevices(t, dt) {
    const blink=.5+.5*Math.sin(t*5);
    indicatorStats.updates++;
    for (const v of devices.values()) {
      v.control?.setState(v.done,{available:v.available,dt});
      const color=v.done?0x3dff8a:v.it.log?(blink>.3?0xfff2c8:0x6a6250):v.available?(blink>.5?0xffb35c:0x5a3a14):0x2a1a10;
      if(v.lamp.visible&&v.color!==color){v.lamp.material.color.set(color);v.color=color;indicatorStats.colorWrites++;}
      if (v.done && v.moving && v.turn < 1) { v.turn = Math.min(1, v.turn + dt * .8); if (v.it.id.startsWith('vanne')) v.moving.rotation.z = -v.turn * TAU * 2; else v.moving.rotation.x = -v.turn * 1.1; }
    }
  }

  // ---------- Signage, posters, graffiti, scattered belongings ----------
  function buildSigns() {
    const blue = (lines, w = 1024, h = 160) => signTex(lines, { bg: '#0d3b5e', fg: '#f2f4f2', w, h });
    // Street entrance: metro frieze and totem, ORDRE closure barrier.
    // The station marker sits on a steel lintel between the two stair walls.
    piece(M.steel,0,6.53,-85.91,6.64,.155,.238);
    piece(M.dark,0,6.60,-86.072,2.96,.586,.17);
    sign(signTex(['MÉTRO · LIGNE 9','HALLES-BASSES'],{bg:'#0d3b5e',w:768,h:160}),0,6.89,-86.19,Math.PI,2.83,.47);
    sign(signTex(['ZONE FERMÉE','ARRÊTÉ ORDRE 17/11/2089'],{bg:'#c9a227',fg:'#16181a',w:512,h:144}),-7.80,5.83,-87.65,Math.PI/2,1.31,.36);
    // The ORDRE closure barrier, pushed aside against the facade.
    piece(hazard, -6.2, HEIGHTS.rue + .8, -88.5, 2.6, .14, .06, .5); for (const x of [-7.3, -5.1]) piece(M.dark, x, HEIGHTS.rue, -88.5 + (x + 6.2) * -.5, .1, 1, .1);
    sign(graffitiTex('ILS ONT NOYÉ LA 9', '#e8e2d0'), 7.82, HEIGHTS.rue + 1.7, -89, -Math.PI / 2, 3.2, 1, { see: true });
    for(const p of [...M05_DIRECTION_PLATES,...M05_EXIT_PLATES]){
      const bg=p.id==='secours'?'#f4f2ee':p.id==='p9'?'#1d2a22':p.id==='local'||p.id==='tunnel'?'#c9a227':'#0d3b5e';
      const fg=p.id==='secours'?'#9b1c1c':p.id==='local'||p.id==='tunnel'?'#16181a':'#f2f4f2';
      const tex=signTex(p.lines,{bg,fg,w:512,h:144});
      const o=createMapInfoPanel(T,{...tex.userData.pwInfo,width:p.w,height:p.h,style:'physical',wear:.52,low,sector:'LIGNE 9'});
      o.position.set(p.x,p.y,p.z);o.rotation.y=p.yaw;
      for(const f of o.children)if(f.material?.map){f.material.emissive.setHex(0xffffff);f.material.emissiveMap=f.material.map;f.material.emissiveIntensity=.24;}
      add(o);signs.push(o);
      tex.dispose();
    }
    // Ticket hall.
    sign(blue(['HALLES-BASSES','SALLE DES BILLETS'],512,144), -15.80, 2.45, -60, Math.PI / 2, 2.9, .51);
    sign(lineMap, 15.82, 2.1, -52, -Math.PI / 2, 4, 1);
    sign(signTex(['↑ SORTIE', 'RUE DES TANNEURS'], { bg: '#0f7a3e', fg: '#f4fff6', w: 512, h: 160 }), 0, 5.4, -71.8, 0, 3, .9, { lit: true });
    sign(posterTex('ORDRE', 'LA SÉCURITÉ EST UN DEVOIR', '#1a1d22', '#e7c45a', null), 15.82, 1.8, -68, -Math.PI / 2, 1.2, 1.8);
    // Corridors and the aid post.
    sign(graffitiTex('LES ANCIENS RELAIS →', '#8fd0ff'), 20, 1.6, -21.82, 0, 3, .95, { see: true });
    // Market and its collapse.
    sign(signTex(['DANGER', 'EFFONDREMENT · NE PAS FRANCHIR'], { bg: '#c9a227', fg: '#16181a', w: 512, h: 160 }), 66, 1.2, -11.38, 0, 1.6, .5);
    sign(graffitiTex('ABRI ÉPARS →', '#ffd27a'), 85.82, 1.8, 10, -Math.PI / 2, 2.4, .75, { see: true });
    // Platform.
    sign(blue(['HALLES-BASSES · QUAI 9','DIRECTION ORME · BAS-NIVEAUX'],768,156), 62, 2.55, 63.80, Math.PI, 4.25, .66);
    for (const x of [44, 80]) sign(signTex(['DANGER', 'EAU SOUS TENSION'], { bg: '#c9a227', fg: '#16181a', w: 512, h: 160 }), x, 1.4, 26.18, 0, 1.4, .45);
    // Pump hall, lock and chamber.
    sign(lineMap, 32, 2.5, 95.82, Math.PI, 5, 1.25);
    // Scattered evacuation leaflets and belongings, flat on the floor.
    const leaflet = new T.MeshStandardMaterial({ map: paperTex('ÉVACUATION', 999), roughness: .95, side: T.DoubleSide });
    const leaves = new T.InstancedMesh(new T.PlaneGeometry(.21, .29), leaflet, low ? 60 : 140), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3(1, 1, 1);
    let n = 0;
    const scatter = (x1, x2, z1, z2, count) => { for (let k = 0; k < count && n < leaves.count; k++) leaves.setMatrixAt(n++, m.compose(p.set(x1 + rng() * (x2 - x1),.019 + rng() * .004, z1 + rng() * (z2 - z1)), q.setFromEuler(e.set(-Math.PI / 2, 0, rng() * TAU)), s)); };
    scatter(-14, 14, -70, -50, 50); scatter(-1.6, 1.6, -46, -20, 20); scatter(4, 38, -21.6, -18.4, 25); scatter(42, 90, -44, 0, 45);
    leaves.count = n; leaves.instanceMatrix.needsUpdate = true; leaves.computeBoundingSphere(); add(leaves);
    for (const [x, z, c] of [[-14.6, -58, M.canvasBlue], [-14.2, -57.2, M.orange], [14.6, -70.6, M.canvasRed], [1.4, -27, M.canvasBlue], [38.6, -18.6, M.wood], [91, 19.3, M.canvasBlue], [95.3, 11, M.canvasRed]])
      piece(c, x, 0, z, .55, .35, .3, rng() * 3);
    // The Épars shelter: mattresses, a stove, chalk tally on the wall.
    for (const [x, z] of [[88.4, 11.2], [88.4, 18.8], [94.6, 18.8]]) { piece(M.fabric, x, 0, z, 1.9, .16, .85); piece(M.canvasBlue, x + .3, .16, z, 1, .06, .8); }
    piece(M.dark, 95.2, 0, 13, .4, .5, .4); piece(M.amber, 95.2, .5, 13, .18, .04, .18);
    sign(graffitiTex('IIII IIII II · NIRA', '#e8e2d0'), 91, 1.9, 19.82, Math.PI, 2, .62, { see: true });
    // Puddles on the floors near the water.
    const puddle = new T.MeshStandardMaterial({ color: 0x0b1114, roughness: .03, metalness: .2, transparent: true, opacity: .72, depthWrite: false });
    for (const [x, z, sx, sz] of [[0, -26, 2.6, 4], [24, -20, 5, 2.4], [54, -14, 4, 3], [80, -26, 3, 5], [84, 20, 2.4, 3.2], [60, 40, 6, 2], [-8, 36, 6, 2.6], [-66, 42, 4, 4], [-76, 60, 2.4, 3]]) {
      const outline=new T.Shape(),phase=(x+z)*.27, rounded=x===-76&&z===60;
      if(rounded)m05GalleryPuddleOutline(low).forEach(([u,v],i)=>i?outline.lineTo(u,v):outline.moveTo(u,v));
      else for(let i=0;i<18;i++){
        const a=i/18*TAU,r=.48+.08*Math.sin(3*a+phase)+.055*Math.cos(5*a-phase);
        const u=Math.cos(a)*r*sx,v=Math.sin(a)*r*sz;
        if(i)outline.lineTo(u,v);else outline.moveTo(u,v);
      }
      outline.closePath();const pd=new T.Mesh(new T.ShapeGeometry(outline),puddle);
      pd.rotation.x=-Math.PI/2;pd.position.set(x,.023,z);add(pd);
    }
    // One static residual-water draw for five rounded shapes, beyond the rail crossings.
    const pos=[], idx=[];
    M05_SEEPAGE.forEach(([x,z,sx,sz],k)=>{
      const start=pos.length/3, ring=m05SeepageOutline(k*.79,low);
      pos.push(x,.022,z);
      for(const [u,v] of ring)pos.push(x+u*sx,.022,z+v*sz);
      ring.forEach((_,i)=>idx.push(start,start+1+(i+1)%ring.length,start+1+i));
    });
    const wetGeo=new T.BufferGeometry();
    wetGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    wetGeo.setIndex(idx);wetGeo.computeVertexNormals();wetGeo.computeBoundingSphere();
    residualTrackWater=add(new T.Mesh(wetGeo,puddle));residualTrackWater.visible=false;
    // Cable trays and pipes along the service tunnel, cables hanging under the market vault.
    for (const z of [34.25, 37.75]) { piece(M.dark, -15, 2.5, z, 90, .08, .3); piece(M.rust, -15, 2.95, z, 90, .16, .16); }
    for (let k = 0; k < 9; k++) { const x = 44 + k * 5.5, sag = new T.Mesh(new T.TorusGeometry(3, .025, 4, 24, Math.PI), M.black); sag.position.set(x, 8.6, -22 + (k % 3 - 1) * 10); sag.rotation.set(0, Math.PI / 2, Math.PI); add(sag); }
    // Pump hall: wall pipes, gantry crane rail, valve pipes are in the devices.
    for (const z of [20.3, 51.7]) piece(M.rust, -77, 9, z, 34, .5, .5);
    piece(M.yellow, -77, 12.2, 36, 34, .6, .5); piece(M.dark, -77, 12.8, 21, 34, .3, .3); piece(M.dark, -77, 12.8, 51, 34, .3, .3);
    // Low track: rails on the floor, towards the glow of the chamber.
    const trackPiece=(m,x,y,z,sx,sy,sz,ry=0)=>{
      if([-55.86,-46.79].some(v=>Math.abs(v-x)<.001)&&((Math.abs(y-1.18)<.001&&Math.abs(z-68.28)<.001)||(Math.abs(y-1.22)<.001&&Math.abs(z-68.42)<.001))){
        lot3Piece(m,x,y,z,sx,sy,sz,ry);if(Math.abs(y-1.18)<.001)lot3Record('TRACK_JUNCTION',x,y,z,0);return;
      }piece(m,x,y,z,sx,sy,sz,ry);
    };
    stats.lowTrack=finishM05LowTrack(M,{box,piece:trackPiece,floorRect},{low});
  }

  // ---------- Particles: drips, ripples, rain, splashes ----------
  const DRIPS = low ? 14 : 30;
  const drips = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ color: 0x9fb8c4, transparent: true, opacity: .7, toneMapped: false }), DRIPS);
  drips.frustumCulled = false; add(drips);
  const dripState = Array.from({ length: DRIPS }, () => ({ x: 0, y: -10, z: 0, v: 0, floor: 0 }));
  const rippleMap=canvasTexture(T,64,64,(ctx)=>{
    const gradient=ctx.createRadialGradient(32,32,0,32,32,32);
    for(const [offset,alpha] of [[0,0],[.55,0],[.62,.24],[.68,0],[.78,0],[.855,.7],[.94,0],[1,0]])
      gradient.addColorStop(offset,`rgba(255,255,255,${alpha})`);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  });
  const rippleGeometry=new T.CircleGeometry(.1,20).rotateX(-Math.PI/2);
  const ripples=Array.from({length:low?6:12},()=>{
    const mesh=new T.Mesh(rippleGeometry,additive(0xb2cbd6,0,rippleMap));mesh.visible=false;add(mesh);
    return {mesh,age:9};
  });
  const ripple=(x,y,z,size=1)=>{
    const r=ripples.find(r=>r.age>1.2)||ripples[0];
    r.age=0;r.size=size;r.mesh.position.set(x,y+(webgpu?.037:.012),z);r.mesh.visible=true;
  };
  const levelAt=(x,z)=>{
    for(const v of waters.values())if(v.mesh.visible&&x>=v.w.x1&&x<=v.w.x2&&z>=v.w.z1&&z<=v.w.z2)return v.level;
    return null;
  };
  const RAIN = low ? 220 : 520, rain = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ color: 0x9fb2c8, transparent: true, opacity: .35, toneMapped: false, depthWrite: false }), RAIN);
  rain.frustumCulled = false; add(rain);
  const rainDrops = Array.from({ length: RAIN }, () => ({ x: -8 + rng() * 16, y: HEIGHTS.rue + rng() * 18, z: -97 + rng() * 11, v: 9 + rng() * 4 }));
  const splashes = [];
  function emerge(x, z) {
    const y = levelAt(x, z + 1.6) ?? levelAt(x, z) ?? 0, g = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ color: 0xcfe3ec, transparent: true, opacity: .8, toneMapped: false }), 16);
    g.frustumCulled = false; add(g); splashes.push({ g, age: 0, x, y, z, parts: Array.from({ length: 16 }, () => ({ vx: (rng() - .5) * 3, vy: 2 + rng() * 3, vz: (rng() - .5) * 3 })) });
    ripple(x, y, z + 1, 3); ripple(x + .6, y, z + .5, 2);
  }
  const mm = new T.Matrix4(), pp = new T.Vector3(), qq = new T.Quaternion(), ss = new T.Vector3();
  function updateParticles(t, dt, eye) {
    const here = ROOM[roomAt(eye.x, eye.z)];
    dripState.forEach((d, i) => {
      if (d.y < d.floor) {
        if (d.y > -9 && levelAt(d.x,d.z)!==null) ripple(d.x, d.floor, d.z, .6);
        if (here && here.id !== 'rue' && rng() < dt * 3) { d.x = eye.x + (rng() - .5) * 14; d.z = eye.z + (rng() - .5) * 14; const r = ROOM[roomAt(d.x, d.z)]; if (r && r.id !== 'rue') { d.y = r.ceiling - .05; d.v = 0; d.floor = levelAt(d.x, d.z) ?? 0; } else d.y = -10; }
        else d.y = -10;
      } else { d.v += 9.8 * dt; d.y -= d.v * dt; }
      drips.setMatrixAt(i, mm.compose(pp.set(d.x, d.y, d.z), qq, ss.set(.015, .07 + d.v * .01, .015)));
    });
    drips.instanceMatrix.needsUpdate = true;
    for (const r of ripples) { r.age += dt; const k = r.age / 1.2; r.mesh.visible = k < 1; if (k < 1) { r.mesh.scale.setScalar(1 + k * 8 * r.size); r.mesh.material.opacity = .33 * (1 - k)**2; } }
    const showRain = eye.z < -80;
    rain.visible = showRain;
    if (showRain) rainDrops.forEach((d, i) => {
      d.y -= d.v * dt; if (d.y < HEIGHTS.rue) { d.y = HEIGHTS.rue + 18; d.x = -8 + rng() * 16; d.z = -97 + rng() * 11; }
      rain.setMatrixAt(i, mm.compose(pp.set(d.x, d.y, d.z), qq, ss.set(.012, .45, .012)));
    });
    if (showRain) rain.instanceMatrix.needsUpdate = true;
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i]; s.age += dt;
      s.parts.forEach((p, k) => { const a = s.age; s.g.setMatrixAt(k, mm.compose(pp.set(s.x + p.vx * a, s.y + p.vy * a - 4.9 * a * a, s.z + 1 + p.vz * a), qq, ss.set(.05, .05, .05))); });
      s.g.instanceMatrix.needsUpdate = true; s.g.material.opacity = Math.max(0, .8 - s.age * .7);
      if (s.age > 1.2) { root.remove(s.g); splashes.splice(i, 1); }
    }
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


  // ---------- Machines: fans, pumps ----------
  let pumpsTarget = 0, pumpsSpeed = 0;
  function updateMachines(t, dt) {
    const fanSpeed = power.tunnel === 'secours' || power.station === 'secours' ? 6 : .6;
    for (const f of fans) f.rotation.z += fanSpeed * dt;
    p9Console?.update(dt);
    pumpsSpeed=updateP9PumpDrive(pumpRotors,pumpsSpeed,pumpsTarget,dt,reducedMotion);
    if (racks.length && Math.floor(t * 4) % 3 === 0) for (const r of racks) { r.setColorAt(Math.floor(rng() * r.count), new T.Color(rng() < .8 ? 0x7fe7ff : 0xff3a4c)); r.instanceColor.needsUpdate = true; }
  }

  return {
    root, M, get watch(){return tide.watch;}, get objectUpgradeReady(){return p9MaintenanceReady;},
    build(collisions) {
      collisions=collisions.filter(o=>!o.id?.startsWith('s5-'));
      stats.serviceRooms=renderMidChapter(T,root,midChapterSpaces(),{low,materials:M});
      stats.architectureFinish=installWallFinish(T,root,collisions,{low,style:'metro',materials:{dark:M.dark,steel:M.steel,plate:M.plate}});
      placeFixtures(); buildRooms(); buildWalls(collisions); depthPass.build(collisions,M,box,quad,{low}); buildStairs();
      const expectedProps=[];for(const o of collisions){if(!phase2Prop(o)){dress(o);continue;}expectedProps.push([o.kind,o.x,o.z]);const live=geos,original=boxes;geos=propGeos;boxes=propBoxes;propCapture=true;dress(o);propCapture=false;boxes=original;geos=live;}
      stats.p9=attachM05P9Apron(T,root,M,{floorRect,box,piece},{low});
      stats.lockGallery=finishM05LockGallery(M,{floorRect,piece},{low});
      sasDrive=buildM05SasWinches(T,root,M,collisions,{low});
      stats.lockRoom={...sasDrive.stats,features:finishM05LockRoom(M,{floorRect,piece}),driveWrites:0};
      stats.ormePost=finishOrmePost(M,{floorRect,piece},low);
      buildFixtureMeshes(); buildDoors(); buildWater(); buildPlatformDrips(); buildFlood(); floodCuts=createFloodSetpiece(T,root,M,ROOM,{low}); buildDevices(collisions); buildSigns();
      stats.roomObjects=attachIndustrialRoomObjects(T,root,M05_ROOM_OBJECTS,M,{low}).stats;
      stats.roomWorkAreas=attachRoomWorkAreas(T,root,M05_WORK_AREAS,{low});
      neons.meshes();neons.build();{const live=geos,original=boxes;geos=surfaceGeos;flushGeometry(surfaceFallback);geos=propGeos;flushGeometry(propFallback);geos=live;boxes=propBoxes;flushPieces(propFallback,false);boxes=machineBoxes;flushPieces(machineFallback,false);boxes=original;}flushGeometry(); flushPieces();
      fpsChapter=createFPSChapter(T,root,{chapter:'ligne9',obstacles:collisions,areas:ROOMS,low,webgpu,worldFx});
      architecture=createM05Architecture(T,root,M,{low});
      phase2=installM05Phase2(T,root,M,doors,{low,fallbacks:[surfaceFallback,propFallback,machineFallback,...technicalFallbacks],expectedProps});
      p9MaintenanceReady=Promise.all([installTrolley(),phase2.ready,architecture.ready.then(()=>{if(!architecture.reports.errors.length&&architecture.reports.rooms===ROOMS.length)wallFallback.visible=false;}),installP9Maintenance(T,root,{low,consoleModel:p9Console}).then(r=>{stats.p9Maintenance=r;return r;}),installM05EquipmentLot2(T,root,{low,devices}).then(r=>{stats.m05EquipmentLot2=r;return r;}),installM05StationEquipmentLot3(T,root,{low,records:lot3Records,legacy:lot3Legacy}).then(r=>{const {updateVisibility,...report}=r;lot3Visibility=updateVisibility||null;stats.m05StationEquipmentLot3=report;return report;})]);
      p9MaintenanceReady=tide.install(p9MaintenanceReady).then(()=>{if(!tide.watch)floodCuts.fallbackCars();});
    },
    update(t, dt, eye = camera, player = eye.position, escape) {
      tide.update(eye.position);phase2?.update(eye.position,player);architecture?.update(eye.position,player);
      lot3Visibility?.(roomAt(eye.position.x,eye.position.z),roomAt(player.x,player.z));
      const outside=roomAt(player.x,player.z)==='rue' && eye.position.y>=HEIGHTS.rue;
      horizon.setOutside(outside);depthPass.sky(scene,outside);
      fpsChapter?.update(t,dt,eye.position);
      worldFx.update(t,eye.position);

      updateLights(t, dt, eye.position); updateAmbient(dt, eye.position); updateDoors(dt, player); updateWater(t, dt); updatePlatformDrips(t,eye.position); updateDevices(t, dt);updateTrolley(eye.position);
      updateParticles(t, dt, eye.position); updatePortals(t, dt, eye.position); updateMachines(t, dt);updateFlood(t,escape);
      for (const f of animated) f(t, dt, eye);
      let distance=Infinity,height=0;for(const v of waters.values()){const mesh=v.mesh;if(mesh.visible){const d=(mesh.position.x-eye.position.x)**2+(mesh.position.z-eye.position.z)**2;if(d<distance){distance=d;height=mesh.position.y;}}}for(const mesh of floodPlanes)if(mesh.visible){const d=(mesh.position.x-eye.position.x)**2+(mesh.position.z-eye.position.z)**2;if(d<distance){distance=d;height=mesh.position.y;}}worldFx.setReflectionHeight(height);
    },
    openPortal, emerge,
    setDoor(id, state) { const d = doors.get(id); if (!d) return; d.state = state === 'opening' ? 'opening' : state ? (d.d.open ? 'auto' : 'open') : 'closed'; if (!state) d.open = 0; },
    setWater(id, state, progress=0) {
      const v = waters.get(id); if (!v) return;
      if(state==='progress'){
        v.level=v.w.level+((v.w.drainTo??-.25)-v.w.level)*Math.max(0,Math.min(1,progress));v.target=v.level;
        v.mesh.position.y=v.level;v.mesh.updateMatrix();v.mesh.visible=v.level>v.hideBelow;
        return;
      }
      v.target = state === 'drained' ? v.w.drainTo ?? -.25 : state === 'low' ? v.w.drainTo ?? v.w.level : v.w.level;
      if (state === 'flooded') v.level = v.w.level;
      if(state==='drained'){v.level=v.target;v.mesh.position.y=v.level;v.mesh.updateMatrix();v.mesh.visible=v.level>v.hideBelow;}
      if (id === 'tunnel') liveWater = state !== 'drained';
    },
    setPower(zone, state) { power[zone] = state; },
    setPumps(state) { p9Console?.setMode(state);pumpsTarget = state === 'running' ? 1 : state === 'starting' ? .45 : 0; },
    reveal(on) { anchorTarget = on ? 1 : .15; },
    flood(on, t = 0) { if (on && !flooding) floodStart = t; flooding = !!on; },
    hasTrolley(){return !!trolleyModel;},
    setTrolley(enabled,state,progress){trolleyActive=enabled;trolleyState=state;trolleyProgress=progress;},
    setValve(id,progress){const d=devices.get(id);if(!d)return;d.turn=progress;if(d.moving)d.moving.rotation.z=-progress*TAU*2;},
    markDone(id, done = true) { const d = devices.get(id); if(d){d.done=done;if(!done&&!d.it.id.startsWith('vanne')){d.turn=0;if(d.moving)d.moving.rotation.set(0,0,0);}} },
    setAvailable(list) { const set = new Set(list); for (const [id, d] of devices) d.available = set.has(id); },
    // Is the place dark enough to want the head lamp?
    dark(x, z) { const r = ROOM[roomAt(x, z)]; if (!r) return true; if (r.id === 'rue' || r.id === 'chambre') return false; return (r.id === 'tunnel' ? power.tunnel : power.station) !== 'secours'; },
    stats() { return { ...stats, tide:tide.stats, architectureBlender:architecture?.reports,phase2:phase2?.reports, fixtureRanking:{...fixtureRanking}, fixtureColors:{...fixtureColors}, lightPoolWrites:{...lightPoolWrites}, indicatorStats:{...indicatorStats}, waterTransformWrites,pweisTrolley:{loaded:!!trolleyModel,enabled:trolleyActive,state:trolleyState,progress:trolleyProgress},residualTrackWater:!!residualTrackWater?.visible,doorPose:{...doorPose,total:doors.size}, depthPass:depthPass.stats(), horizon:horizon.stats(), fps:fpsChapter?.stats(), worldEffects:worldFx.stats(), neons:neons.stats(), power: { ...power }, lights: pool.filter(s => s.fixture).length, portals: portals.length, anchor: +anchorPower.toFixed(2), flooding, floodScene:floodCuts?.stats(), pumpsProgress:+pumpsSpeed.toFixed(2), doors: Object.fromEntries([...doors].map(([k, v]) => [k, +v.open.toFixed(2)])), water: Object.fromEntries([...waters].map(([k, v]) => [k, +v.level.toFixed(2)])) }; }
  };
}


