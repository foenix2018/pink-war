import {createM02QuaiStock} from './m02-blender-quai-stock.js';
import {createM02QuaiFret} from './m02-blender-quai-fret.js';
import {M02_QUAI_FRET} from './m02-quai-fret-plan.js';
import {createM02VaultRacks} from './m02-blender-vault-racks.js';
import {createM02TransitControl} from './m02-blender-transit-control.js';
import {createM02ClinicFitout} from './m02-blender-clinic-fitout.js';
import {createM02MarketDistribution} from './m02-blender-market-distribution.js';
import {createM02RadioRefit} from './m02-blender-enclave-radio.js';
import {createM02EnclaveArrival} from './m02-blender-enclave-arrival.js';
import {createM02MarketNooks} from './m02-market-nooks.js';
import {m02RoomsFixtures,m02FittingFor} from './m02-room-fittings.js';
import {attachM02RadioBenchKit} from './m02-radio-bench-kit.js';
import {attachM02DockFront} from './m02-quai-facade.js';
import {attachM02DockSilhouette} from './m02-dock-silhouette-plan.js';
import {buildM02DormitoryCanopies} from './m02-dormitory-canopies.js';
import {buildM02AnnexRoofs} from './m02-enclave-annex-roofs.js';
import {buildM02BuildingEnvelopes} from './m02-building-envelopes.js';
import {createVaultWorkstation} from './m02-vault-workstation.js';
import {createEnclaveReceiver} from './m02-enclave-receiver.js';
import {createMarketFitting} from './m02-market-fittings.js';
import {URBAN_ALBEDO} from './urban-surface-palette.js';
import {M02_DORMITORIES,drawCivilBuilding} from './rigid-civil-buildings.js';
import {createM02DepthPass} from './m02-depth-pass.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {installWallFinish} from './architecture-finish.js';
import {createFPSChapter} from './fps-environments.js';
import {createDispensaryDetails} from './dispensary-details.js';
import {createLightShafts} from './light-shafts.js';
import {createWorldEffects} from './webgpu-world-fx.js';
import {upgradeLightBlocks} from './industrial-light.js';
import {createEnclaveLife} from './m02-enclave-life.js';
import {createM02EnclaveEquipment,isTreatmentTable} from './m02-enclave-equipment.js';
import {createModernSwitch,switchVariant} from './modern-switch.js';
import {createLevelNeons,roundPoweredTubes} from './level-neons.js';
import { createNeonFixture } from './neon-fixture.js';
import {createLivedInDressing} from './vesper-lived-in.js';
import {detailInterior,installInteriorAssets} from './m02-interior-detail.js';
// M02 extension dressing: the enclave of the covered market (stalls turned into barricades and beds, dormitory
// dormitories, kitchen, school corner, water purifier, dispensary, radio room, the service lift from the Archives) and
// the transit tower held by HELIX Security (black, industrial white, safety red: scanner gates, data vault, loading
// dock of the convoy to the Anneau logistique). Layout in m02-extension-layout.js. Night scene, W02 palette:
// dirty cyan, amber, runoff, low cables, steam. Interiors are lit by a small pool of point lights moved to the
// nearest fixtures; the page dims its moon and sky light indoors with shelterAt(). Textures: CC0 sets already
// shipped (assets/cc0, assets/ligne9).
import {createVesperProps} from './vesper-props.js';
import {createFunctionalProp} from './functional-props.js';
import {createM01SupplyCache} from './supply-cache-details.js';
import {createFreightTruck} from './freight-truck-detail.js';
import { ROOMS, DOORS, INTERACTIONS, roomAt, MARKET_SKYLIGHT, marketRoofPanels } from './m02-extension-layout.js';
import {finishM02Floors} from './m02-floor-finish.js';
import { softCube, splitPieces } from './soft-pieces.js';

const TAU = Math.PI * 2;
const seeded = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const ROOM = Object.fromEntries(ROOMS.map(r => [r.id, r]));
const roofed = r => r && r.ceiling > 0;
// Share of the moon and sky light that still reaches the eye in each room (1 = outdoors).
const SHELTER = { street: 1, market: .7, clinic: .3, corridor: .25, radio: .28, lift: .22, lobby: .45, vault: .22, dock: .6 };

function canvasTexture(T, w, h, paint, { repeat = false, color = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
}

export function createM02ExtensionArt(T, scene, { quality = 'normal', compact=false, accent = 0xff6fb4, webgpu=false, onDoorMotion = () => {} } = {}) {
  let cc0Interior=null;
  const low = quality === 'low', rng = seeded(2202), worldFx=createWorldEffects(T,{webgpu,low});
  const root = new T.Group(); root.name = 'M02 / enclave du marché et tour de transit'; scene.add(root);
  const details = createVesperProps(T, root, {low});
  let depthPass=null;
  let fpsChapter=null;
  const animated = [], stats = { meshes: 0, instances: 0, textures: 0, fixtures: 0 };
  const add = (o, parent = root) => { parent.add(o); stats.meshes++; return o; };

  // ---------- Materials ----------
  const loader = new T.TextureLoader(), cache = new Map();
  const load = (url, srgb) => {
    if (cache.has(url)) return cache.get(url);
    const p = new Promise(resolve => loader.load(url, tex => { tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.anisotropy = low ? 2 : 6; if (srgb) tex.colorSpace = T.SRGBColorSpace; stats.textures++; resolve(tex); }, undefined, () => resolve(null)));
    cache.set(url, p); return p;
  };
  // WebGPU on a desktop-class device gets physically richer surfaces: a lacquer coat on painted metal and HELIX
  // enamel, a wet sheen on the floors, a fibre sheen on cloth, 1K maps where they exist. WebGL and Performance keep
  // the lean standard materials (same colours, same layout), so both look like the same place.
  const rich = webgpu && !low, HI_RES = new Set(['asphalt_03', 'concrete_floor']);
  const physical = (base, phys) => { const m = rich && phys ? new T.MeshPhysicalMaterial({ ...base, ...phys }) : new T.MeshStandardMaterial(base); if (rich && phys) m.userData.webgpuPhysical = true; return m; };
  const pbr = (maps, { tile = 2, color = 0xffffff, roughness = 1, metalness = 0, label, phys = null } = {}) => {
    const m = physical({ color, roughness, metalness, name: label }, phys); m.userData.tile = tile;
    Promise.all([maps.diff && load(maps.diff, true), maps.nor && !low && load(maps.nor, false), maps.rough && load(maps.rough, false)]).then(([d, n, r]) => {
      if (d) m.map = d; if (n) { m.normalMap = n; m.normalScale = new T.Vector2(.45, .45); } if (r) m.roughnessMap = r; m.needsUpdate = true;
    });
    return m;
  };
  const L9 = name => ({ diff: `./assets/ligne9/l9-${name}_diff_512.jpg`, nor: `./assets/ligne9/l9-${name}_nor_512.jpg`, rough: `./assets/ligne9/l9-${name}_rough_512.jpg` });
  const CC = (name, nor = 'normal') => { const r = rich && HI_RES.has(name) ? '1k' : '512'; return { diff: `./assets/cc0/${name}_diff_${r}.jpg`, nor: `./assets/cc0/${name}_${nor}_${r}.jpg`, rough: `./assets/cc0/${name}_rough_${r}.jpg` }; };
  const urbanScan = (name, diff) => ({...CC(name),diff:'./assets/'+diff});
  const flat = (color, roughness = .6, metalness = .2, extra = {}) => { const { phys = null, ...rest } = extra; return physical({ color, roughness, metalness, ...rest }, phys); };
  const glow = color => new T.MeshBasicMaterial({ color, toneMapped: false });
  const M = {
    facade: pbr(L9('concrete_wall_006'), { tile: 3, color: 0x8d969a, label: 'béton des Bas-Niveaux' }),
    concrete: pbr(L9('concrete_wall_006'), { tile: 3, color: 0xa29e96, label: 'béton' }),
    plaster: pbr(L9('concrete_wall_006'), { tile: 4, color: 0xc9cfc8, label: 'enduit' }),
    tile: pbr(L9('long_white_tiles'), { tile: 1.6, color: 0xd9e4e0, label: 'faïence', phys: { clearcoat: .55, clearcoatRoughness: .18 } }),
    dirtyTile: pbr(L9('dirty_tiles'), { tile: 1.4, color: 0xa7aea4, label: 'carrelage sale', phys: { clearcoat: .25, clearcoatRoughness: .45 } }),
    floorTile: pbr(L9('worn_tile_floor'), { tile: 2.4, color: 0x9ea4a0, roughness: .85, label: 'dallage', phys: { clearcoat: .2, clearcoatRoughness: .5 } }),
    antiSkid: pbr(L9('anti_skid_tiles'), { tile: 2, color: 0x8f9799, label: 'dalle antidérapante', phys: { clearcoat: .3, clearcoatRoughness: .35 } }),
    slab: pbr(urbanScan('concrete_floor',URBAN_ALBEDO.concrete), { tile: 3, color: 0x8b8d8a, label: 'dalle béton', phys: { clearcoat: .12, clearcoatRoughness: .6 } }),
    asphalt: pbr(urbanScan('asphalt_03',URBAN_ALBEDO.asphalt), { tile: 3, color: 0x6f7476, roughness: .55, label: 'enrobé mouillé', phys: { clearcoat: .7, clearcoatRoughness: .22 } }),
    plate: pbr(L9('metal_plate'), { tile: 2, color: 0x939ba0, metalness: .55, roughness: .7, label: 'tôle', phys: { clearcoat: .2, clearcoatRoughness: .5 } }),
    grid: pbr(L9('rusty_metal_grid'), { tile: 1.5, color: 0x9d8f80, metalness: .5, label: 'caillebotis' }),
    shutter: pbr(L9('rusted_shutter'), { tile: 3, color: 0xbfc9cc, metalness: .3, label: 'rideau métallique' }),
    rust: pbr(L9('green_metal_rust'), { tile: 2.5, color: 0x8aa59a, metalness: .45, label: 'acier vert' }),
    filterPaint: pbr(L9('green_metal_rust'), { tile: .82, color: 0xb7c7ab, roughness: .89, metalness: .32, label: 'émail industriel de l’enclave' }),
    corrugated: pbr(CC('corrugated_iron'), { tile: 2, color: 0x8e979a, metalness: .5, label: 'bac acier', phys: { clearcoat: .15, clearcoatRoughness: .55 } }),
    paintedMetal: pbr(CC('rusty_painted_metal'), { tile: 2, color: 0xb9c2c0, metalness: .4, label: 'métal peint', phys: { clearcoat: .35, clearcoatRoughness: .4 } }),
    // HELIX Security: black, industrial white, safety red.
    helixWhite: flat(0xe9ecee, .32, .25, { name: 'blanc HELIX', phys: { clearcoat: .9, clearcoatRoughness: .12 } }), helixBlack: flat(0x0b0d10, .4, .55, { name: 'noir HELIX', phys: { clearcoat: .75, clearcoatRoughness: .16 } }), helixRed: flat(0xc1121f, .4, .3, { name: 'rouge sécurité', phys: { clearcoat: .8, clearcoatRoughness: .14 } }),
    white: flat(0xdedfd8, .5, .2, { phys: { clearcoat: .4, clearcoatRoughness: .3 } }), dark: flat(0x1a1f24, .5, .6, { phys: { clearcoat: .3, clearcoatRoughness: .4 } }), steel: flat(0x737d84, .32, .85, { phys: { clearcoat: .25, clearcoatRoughness: .3 } }), black: flat(0x0c0e10, .7, .3),
    wood: flat(0x5e4630, .85, 0, { phys: { clearcoat: .12, clearcoatRoughness: .6 } }), woodDark: flat(0x392a1d, .85, 0, { phys: { clearcoat: .12, clearcoatRoughness: .6 } }), fabric: flat(0x3f5560, .95, 0, { phys: { sheen: 1, sheenRoughness: .75, sheenColor: 0x9fb4c0 } }), tarp: flat(0x2f6f78, .9, 0, { side: T.DoubleSide, phys: { clearcoat: .35, clearcoatRoughness: .45 } }), tarpAmber: flat(0x9a6a2a, .9, 0, { side: T.DoubleSide, phys: { clearcoat: .35, clearcoatRoughness: .45 } }),
    blanket: flat(0x8b3b4a, .95, 0, { phys: { sheen: 1, sheenRoughness: .7, sheenColor: 0xd99aa6 } }), cardboard: flat(0x8a7458, .95, 0), paper: flat(0xe4ddc8, .95, 0, { side: T.DoubleSide }), sheet: flat(0xd8dfdc, .95, 0, { phys: { sheen: .8, sheenRoughness: .8, sheenColor: 0xffffff } }),
    water: flat(0x13252c, .05, .2, { name: 'ruissellement', phys: { clearcoat: 1, clearcoatRoughness: .03 } }),
    glass: flat(0x8fb1bb, .06, .5, { transparent: true, opacity: .18, depthWrite: false, side: T.DoubleSide }), screenOff: flat(0x0c1216, .2, .3), transitGlazing:flat(0x41586b,.24,.28),
    amber: glow(0xffb35c), cyan: glow(0x5fe0f0), green: glow(0x3dff8a), redGlow: glow(0xff3328), helix: glow(0xff2f45), rose: glow(accent)
  };

  // Separate concrete treatments using the existing local Poly Haven scans.
  // The vault is dry and cool; the dock has worn, darker concrete. Shared texture cache, separate materials.
  M.clinicFloor=pbr(L9('worn_tile_floor'),{tile:2.35,color:0xc6cec5,roughness:.94,label:'dallage sanitaire mat'});
  M.vaultFloor=pbr(L9('anti_skid_tiles'),{tile:1.6,color:0x929a9e,roughness:.92,label:'dalles antidérapantes du coffre'});
  M.dockFloor=pbr(urbanScan('concrete_floor',URBAN_ALBEDO.concrete),{tile:2.1,color:0x777c79,roughness:.96,label:'béton industriel du quai'});
  const pavement={diff:'./assets/cc0-m17/pavement_05_diff_512.jpg',nor:'./assets/cc0-m17/pavement_05_nor_512.jpg',rough:'./assets/cc0-m17/pavement_05_rough_512.jpg'};
  M.forecourt=pbr(pavement,{tile:2.6,color:0xb8c1c3,roughness:.91,label:'pavés de basalte du parvis',phys:{clearcoat:.22,clearcoatRoughness:.65}});
  M.aggregate=pbr({diff:'./assets/cc0/gravel_embedded_concrete_diff_512.jpg'},{tile:1.55,color:0xa9a89a,roughness:.97,label:'béton de reprise du marché'});
  M.clinicEdge=flat(0x35636a,.84,.03,{name:'soudure du revêtement sanitaire'});
  M.clinicVinyl=pbr(urbanScan('concrete_floor',URBAN_ALBEDO.concrete),{tile:3.2,color:0xaab7b6,roughness:.96,label:'vinyle sanitaire gris mat'});
  M.helixFloor=pbr(L9('worn_tile_floor'),{tile:1.65,color:0xbbc5c6,roughness:.87,label:'céramique du contrôle HELIX',phys:{clearcoat:.38,clearcoatRoughness:.52}});
  M.servicePlate=pbr(L9('metal_plate'),{tile:.86,color:0x9ca7a9,roughness:.79,metalness:.48,label:'plaque de visite vissée'});
  M.trenchFrame=flat(0x20272a,.96,.29,{name:'fonte du caniveau'});
  M.trackConcrete=pbr(urbanScan('concrete_floor',URBAN_ALBEDO.concrete),{tile:2.1,color:0x4e5655,roughness:.98,label:'béton marqué par les convois'});
  M.dockSafety=flat(0x9f742f,.97,.04,{name:'peinture passée du quai'});
  // Shared physical surface channels for close-up furniture and equipment.
  for (const [keys,kind] of [
    [['wood','woodDark'],'wood'],[['fabric','blanket','sheet','tarp','tarpAmber'],'fabric'],
    [['steel'],'steel'],[['red','white','yellow','frame','helixWhite','helixBlack','helixRed'],'paint'],
    [['dark','black'],'rubber'],[['cardboard','paper'],'paper']
  ]) for (const key of keys) if (M[key]) details.surface(M[key],kind);

  const neons=createLevelNeons(T,root,{low,metal:M.steel,back:M.dark,materials:[M.amber,M.cyan,M.green,M.redGlow,M.helix,M.rose]});

  // ---------- Merged geometry (world-space UVs in metres / tile) ----------
  const geos = new Map();
  const bucket = m => { if (!geos.has(m)) geos.set(m, { p: [], n: [], u: [], i: [] }); return geos.get(m); };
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
  function triangle(m,a,b,c) {
    const g=bucket(m),tile=m.userData.tile||2,i=g.p.length/3;
    const o=new T.Vector3(...a),u=new T.Vector3(...b).sub(o),v=new T.Vector3(...c).sub(o);
    const n=u.clone().cross(v).normalize(),uh=u.normalize(),vh=n.clone().cross(uh);
    for(const P of [a,b,c]) {
      const p=new T.Vector3(...P);g.p.push(...P);g.n.push(...n.toArray());
      g.u.push(p.dot(uh)/tile,p.dot(vh)/tile);
    }
    g.i.push(i,i+1,i+2);
  }
  function box(m, x1, x2, y1, y2, z1, z2, { skip = ['bottom'], top = m } = {}) {
    const a = x2 - x1, b = y2 - y1, c = z2 - z1, s = new Set(skip);
    if(top===m&&neons.box(m,[a,b,c],[(x1+x2)/2,(y1+y2)/2,(z1+z2)/2]))return;
    if (!s.has('+x')) quad(m, [x2, y1, z2], [0, 0, -c], [0, b, 0]);
    if (!s.has('-x')) quad(m, [x1, y1, z1], [0, 0, c], [0, b, 0]);
    if (!s.has('+z')) quad(m, [x1, y1, z2], [a, 0, 0], [0, b, 0]);
    if (!s.has('-z')) quad(m, [x2, y1, z1], [-a, 0, 0], [0, b, 0]);
    if (!s.has('top')) quad(top, [x1, y2, z2], [a, 0, 0], [0, 0, -c]);
    if (!s.has('bottom')) quad(m, [x1, y1, z1], [a, 0, 0], [0, 0, c]);
  }
  const floorRect = (m, x1, x2, z1, z2, y) => quad(m, [x1, y, z2], [x2 - x1, 0, 0], [0, 0, -(z2 - z1)]);
  const ceilRect = (m, x1, x2, z1, z2, y) => quad(m, [x1, y, z1], [x2 - x1, 0, 0], [0, 0, z2 - z1]);
  function flushGeometry() {
    for (const [m, g] of geos) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(g.u, 2)); geo.setIndex(g.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(g.i, 1) : new T.Uint16BufferAttribute(g.i, 1));
      geo.computeBoundingSphere(); const mesh = new T.Mesh(geo, m); mesh.name = 'M02x / ' + (m.name || 'surface'); mesh.receiveShadow = true; mesh.castShadow = !low && !m.transparent; add(mesh);
    }
    geos.clear();
  }
  const cube = new T.BoxGeometry(1, 1, 1), pieces = new Map();
  const piece = (m, x, y, z, sx, sy, sz, ry = 0) => { if(neons.box(m,[sx,sy,sz],[x,y+sy/2,z],[0,ry,0]))return; if (!pieces.has(m)) pieces.set(m, []); pieces.get(m).push([x, y, z, sx, sy, sz, ry]); };
  // Thick pieces get rounded edges (soft-pieces.js); thin strips, rails and LEDs stay plain.
  const softSplit = all => { const { soft, plain } = splitPieces(all); return [[softCube(T), soft], [cube, plain]].filter(([, l]) => l.length); };
  function flushPieces() {
    const mat = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
    for (const [m, all] of pieces) for (const [geo, list] of softSplit(all)) {
      const mesh = new T.InstancedMesh(geo, m, list.length); mesh.name = 'M02x / ' + (m.name || 'pièces');
      list.forEach(([x, y, z, sx, sy, sz, ry], i) => mesh.setMatrixAt(i, mat.compose(p.set(x, y + sy / 2, z), q.setFromEuler(e.set(0, ry, 0)), s.set(sx, sy, sz))));
      mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); mesh.receiveShadow = true; mesh.castShadow = !low && !m.transparent; add(mesh); stats.instances += list.length;
    }
    pieces.clear();
  }
  const cylinder = (m, x, y, z, r, h, { axis = 'y', segments = 16, r2 = r } = {}) => {
    const c = new T.Mesh(new T.CylinderGeometry(r2, r, h, segments), m); c.position.set(x, y, z);
    if (axis === 'x') c.rotation.z = Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2; c.castShadow = !low; c.receiveShadow = true; return add(c);
  };

  // ---------- Canvas textures: signs, papers ----------
  const FONT = 'system-ui,"Segoe UI",Arial,sans-serif';
  const signTex = (lines, { bg = '#0d3b5e', fg = '#f2f4f2', w = 512, h = 128, border = null } = {}) => {const result=canvasTexture(T, w, h, (c, W, H) => {
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); }
    if (border) { c.strokeStyle = border; c.lineWidth = Math.max(4, H * .05); c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth); }
    const rows = Array.isArray(lines) ? lines : [lines]; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    rows.forEach((row, k) => { c.font = `${k ? 700 : 900} ${Math.round(H * (k ? .2 : .42) / Math.max(1, rows.length * .7))}px ${FONT}`; c.fillText(row, W / 2, H * (rows.length === 1 ? .52 : (k + .8) / (rows.length + .6)), W * .92); });
  });
    const rows=Array.isArray(lines)?lines:[lines];result.userData.pwInfo={title:String(rows[0]),subtitle:rows.slice(1).join(' · ')};return result;
  };
  function ageMountedSign(tex){
    const canvas=tex.image;if(!canvas?.getContext)return tex;
    const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
    let seed=(W*31+H*17)>>>0;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const pad=H*.075;
    c.save();c.strokeStyle='rgba(48,43,33,.40)';c.lineWidth=Math.max(1,H*.015);c.strokeRect(pad*.5,pad*.5,W-pad,H-pad);
    for(const x of [pad,W-pad])for(const y of [pad,H-pad]){
      c.fillStyle='#777467';c.beginPath();c.arc(x,y,Math.max(2,H*.016),0,Math.PI*2);c.fill();
      c.strokeStyle='#34342e';c.lineWidth=1;c.beginPath();c.moveTo(x-2,y+1);c.lineTo(x+2,y-1);c.stroke();
    }
    for(let i=0;i<W*H/360;i++){const x=rand()*W,y=rand()*H,edge=Math.min(x,y,W-x,H-y)<pad*1.5;c.fillStyle=edge?'rgba(50,36,25,.22)':'rgba(50,36,25,.045)';c.fillRect(x,y,1+rand()*4,1+rand()*2);}
    c.restore();tex.needsUpdate=true;return tex;
  }
  function sign(tex, x, y, z, yaw, w, h, { lit = false, see = false } = {}) {
    if(!see&&tex?.userData?.pwInfo&&w>=.65&&h>=.20){
      const board=createMapInfoPanel(T,{...tex.userData.pwInfo,sector:'VESPER / SECTEUR 02',width:w,height:h,low,style:'physical',wear:.62});board.position.set(x,y,z);board.rotation.y=yaw;root.add(board);return board;
    }
    if(!lit&&!see)ageMountedSign(tex);
    const mat = lit ? new T.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: see, alphaTest: see ? .05 : 0 }) : new T.MeshStandardMaterial({ map: tex, roughness: .7, metalness: .05, transparent: see, alphaTest: see ? .05 : 0 });
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat); mesh.position.set(x, y, z); mesh.rotation.y = yaw; mesh.receiveShadow=!lit; return add(mesh);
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
  const drawingTex = canvasTexture(T, 256, 192, (c, w, h) => {
    c.fillStyle = '#efe8d6'; c.fillRect(0, 0, w, h); c.lineWidth = 4;
    c.strokeStyle = '#d14c86'; c.strokeRect(24, 70, 40, 90); c.strokeStyle = '#2f7fd0'; c.strokeRect(80, 40, 36, 120); c.strokeStyle = '#d14c86'; c.strokeRect(130, 90, 46, 70);
    c.fillStyle = '#3f7d3c'; for (const x of [44, 98, 152]) { c.beginPath(); c.arc(x, 64, 10, 0, TAU); c.fill(); }
    c.fillStyle = '#c23a2e'; c.fillRect(186, 130, 56, 28); c.fillStyle = '#1b2a3a'; c.font = `900 18px ${FONT}`; c.fillText('07', 200, 150); c.font = `700 14px ${FONT}`; c.fillText('VESPER AVANT', 20, 24);
  });
  const glowDisc = canvasTexture(T, 64, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });

  // ---------- Fixtures and the light pool ----------
  let shafts;
  const fixtures = [], power = { enclave: false, tower: true };
  const fixture = (kind, x, y, z, { zone = 'tower', color = 0xeaf4ff, intensity = 12, range = 14, axis = 'x', flicker = 0 } = {}) => {
    const f = { kind, x, y, z, zone, color: new T.Color(color), intensity, range, axis, flicker, room: roomAt(x, z), level: 0, phase: rng() * 100 }; fixtures.push(f); return f;
  };
  function placeFixtures() {
    // Enclave: strings of bare bulbs over the stalls, amber lanterns by the dormitories, cold tubes in the annexes, the radio on batteries.
    for (const x of [-24, -14, -4, 6]) for (const z of [84, 92]) fixture('bulb', x, 4.2, z, { zone: 'enclave', color: 0xffb070, intensity: 24, range: 15, flicker: x === -4 && z === 92 ? .5 : .06 });
    for (const x of [-26, -18, -10]) fixture('lantern', x, 1.9, 95.4, { zone: 'enclave', color: 0xff9a50, intensity: 3, range: 5, flicker: .1 });
    fixture('tube', 20, 3.3, 84, { zone: 'enclave', color: 0xe4fff4, intensity: 18, range: 12 }); fixture('tube', 16, 3.3, 87, { zone: 'enclave', color: 0xe4fff4, intensity: 12, range: 10, flicker: .35 });
    for (const x of [16, 22, 28, 34]) fixture('tube', x, 2.9, 92, { zone: 'enclave', color: 0xdfe9ff, intensity: 14, range: 11, flicker: x === 24 ? .4 : .05 });
    fixture('tube', 34, 3.1, 85, { zone: 'radio', color: 0x9fe3c8, intensity: 12, range: 10 }); fixture('tube', 43, 2.9, 92, { zone: 'lift', color: 0xe8f2ff, intensity: 12, range: 9 });
    // Transit tower: HELIX white light, red security strips in the vault, high bays over the dock.
    for (const x of [-8, 0, 8]) for (const z of [-86, -91]) fixture('panel', x, 7.9, z, { color: 0xf0f6ff, intensity: 16, range: 14 });
    for (const x of [-34, -26, -18]) fixture('strip', x, 4.9, -89, { color: 0xff3a4c, intensity: 7, range: 10, axis: 'z' });
    for (const x of [20, 30, 40]) for (const z of [-86, -93]) fixture('highbay', x, 9.6, z, { color: 0xfff3dc, intensity: 34, range: 18 });
    stats.fixtures = fixtures.length;
  }
  // Before the batteries the enclave runs on its last solar cells: dimmer, flickering more.
  const fixtureLevel = f => f.zone === 'enclave' ? (power.enclave ? 1 : .8) : f.zone === 'radio' ? (power.enclave ? 1 : .25) : f.zone === 'lift' ? 1 : power.tower ? 1 : .2;
  const flickerOf = (f, t) => { if (!f.flicker) return 1; const n = Math.sin(t * 13.1 + f.phase) + Math.sin(t * 29.7 + f.phase * 1.7) * .6 + Math.sin(t * 2.1 + f.phase * .3) * 1.4; return n > 2.2 - f.flicker * 1.4 ? .08 : 1; };
  const fixtureMeshes = [];
  function buildFixtureMeshes() {
    const shapes = { bulb: [.12, .16, .12], lantern: [.18, .26, .18], tube: [1.2, .05, .14], panel: [1.8, .04, .6], strip: [.08, .04, 7.6], highbay: [.7, .2, .7] };
    const byKind = new Map(); for (const f of fixtures) { if (!byKind.has(f.kind)) byKind.set(f.kind, []); byKind.get(f.kind).push(f); }
    const m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3();
    for (const [kind, list] of byKind) {
      const mesh = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ toneMapped: false }), list.length); mesh.name = 'M02x / luminaires ' + kind;
      list.forEach((f, i) => { const [sx, sy, sz] = shapes[kind]; mesh.setMatrixAt(i, m.compose(p.set(f.x, f.y, f.z), q, f.axis === 'z' && kind !== 'strip' ? s.set(sz, sy, sx) : s.set(sx, sy, sz))); mesh.setColorAt(i, new T.Color(0x111111));
        if (kind === 'tube') {
          const alongZ = f.axis === 'z';
          for (const side of [-1, 1]) piece(M.steel, f.x + (alongZ ? 0 : side * .58), f.y - .045, f.z + (alongZ ? side * .58 : 0), alongZ ? .19 : .08, .1, alongZ ? .08 : .19);
        }
        if (kind === 'highbay') piece(M.dark, f.x, f.y + .18, f.z, .05, ROOM.quai.ceiling - f.y, .05); });
      if(kind==='tube'||kind==='strip')roundPoweredTubes(T,mesh,{low});else upgradeLightBlocks(T,mesh,kind,{low});
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.computeBoundingSphere(); add(mesh); stats.instances += list.length; fixtureMeshes.push({ mesh, list });
    }
    // Low cables sagging between the bulbs of the market.
    for (const z of [84, 92]) for (let x = -24; x < 6; x += 10) { const c = new T.Mesh(new T.CylinderGeometry(.015, .015, 10, 4), M.black); c.rotation.z = Math.PI / 2; c.position.set(x + 5, 4.3, z); add(c); }
  }
  const POOL = low ? 2 : 3;
  const pool = Array.from({ length: POOL }, () => { const l = new T.PointLight(0xffffff, 0, 14, 1.6); l.castShadow = false; add(l, scene); return { light: l, fixture: null, level: 0 }; });
  const tmp = new T.Color();
  function updateLights(t, dt, eye) {
    for (const f of fixtures) f.level = fixtureLevel(f) * flickerOf(f, t);
    for (const { mesh, list } of fixtureMeshes) { list.forEach((f, i) => { tmp.copy(f.color).multiplyScalar(Math.max(.05, f.level)); mesh.setColorAt(i, tmp); }); mesh.instanceColor.needsUpdate = true; }
    const here = roomAt(eye.x, eye.z);
    // The street keeps its own lamps: outdoors the pool only serves rooms seen through a nearby doorway.
    const inside = here && roofed(ROOM[here]);
    const scored = here ? fixtures.filter(f => inside || Math.hypot(f.x - eye.x, f.z - eye.z) < 12).filter(f => f.level > .02 && (f.room === here || Math.hypot(f.x - eye.x, f.z - eye.z) < 12))
      .map(f => ({ f, d: Math.hypot(f.x - eye.x, f.y - eye.y, f.z - eye.z) * (f.room === here ? 1 : 1.8) / Math.sqrt(f.intensity / 12) })).sort((a, b) => a.d - b.d).slice(0, POOL).map(s => s.f) : [];
    const wanted = new Set(scored);
    for (const slot of pool) { if (slot.fixture && !wanted.has(slot.fixture)) slot.level = Math.max(0, slot.level - dt * 10); else if (slot.fixture) slot.level = Math.min(1, slot.level + dt * 8); if (slot.level <= 0) slot.fixture = null; }
    for (const f of scored) if (!pool.some(s => s.fixture === f)) { const free = pool.find(s => !s.fixture); if (free) { free.fixture = f; free.level = 0; } }
    for (const slot of pool) { const f = slot.fixture, l = slot.light; if (!f) { l.intensity = 0; continue; } l.position.set(f.x, f.y - .3, f.z); l.color.copy(f.color); l.distance = f.range; l.intensity = f.intensity * f.level * slot.level; }
  }

  // ---------- Rooms: floors, ceilings, roofs ----------
  const FLOOR = { street: M.asphalt, market: M.floorTile, clinic: M.clinicFloor, corridor: M.dirtyTile, radio: M.slab, lift: M.grid, lobby: M.antiSkid, vault: M.vaultFloor, dock: M.dockFloor };
  function buildRooms() {
    for (const r of ROOMS) {
      // Street rooms lie over the street's own ground and asphalt (y ≤ .007).
      floorRect((r.id==='parvis'?M.forecourt:FLOOR[r.look]) || M.slab, r.x1, r.x2, r.z1, r.z2, r.look === 'street' ? .02 : .004);
      if (!roofed(r)) continue;
      if (r.look === 'market') {
        // Metal sheets and roof slab share the same opening, including in compact mode.
        for(const c of marketRoofPanels())ceilRect(M.corrugated,c.x1,c.x2,c.z1,c.z2,c.y);
        for(const c of marketRoofPanels(.15))floorRect(M.concrete,c.x1,c.x2,c.z1,c.z2,c.y+.3);
        const q=MARKET_SKYLIGHT,x=(q.x1+q.x2)*.5,z=(q.z1+q.z2)*.5,w=q.x2-q.x1,d=q.z2-q.z1,base=r.ceiling;
        const frame=M.frame || M.steel;
        for(const u of [q.x1,q.x2]){
          piece(M.steel,u,base,z,.103,.30,d+.12);
          piece(frame,u,base+.24,z,.19,.16,d+.23);
        }
        for(const v of [q.z1,q.z2]){
          piece(M.steel,x,base,v,w,.30,.103);
          piece(frame,x,base+.24,v,w+.23,.16,.19);
        }
        piece(M.glass,x,q.glassY,z,w-.058,q.glassThickness,d-.058);
        for(let v=q.z1+2;v<q.z2;v+=2)piece(frame,x,q.glassY-.034,v,w,.11,.11);
        piece(M.steel,x,q.glassY-.052,z,.11,.11,d);
        for(let xx=-28;xx<=10;xx+=6){
          piece(M.steel,xx,base-.6,89,.18,.18,18);
          piece(M.steel,xx,base-1.2,89,.1,.5,.1);
        }
      } else {
        ceilRect(r.look === 'dock' ? M.corrugated : r.look === 'lobby' || r.look === 'vault' ? M.helixWhite : M.plaster, r.x1, r.x2, r.z1, r.z2, r.ceiling);
        floorRect(M.concrete, r.x1 - .15, r.x2 + .15, r.z1 - .15, r.z2 + .15, r.ceiling + .3);
      }
      for (const [x1, x2, z1, z2] of [[r.x1 - .15, r.x2 + .15, r.z1 - .15, r.z1 - .14], [r.x1 - .15, r.x2 + .15, r.z2 + .14, r.z2 + .15], [r.x1 - .15, r.x1 - .14, r.z1 - .15, r.z2 + .15], [r.x2 + .14, r.x2 + .15, r.z1 - .15, r.z2 + .15]])
        box(M.concrete, x1, x2, r.ceiling, r.ceiling + .3, z1, z2, { skip: ['bottom', 'top'] });
    }
    // Low, irregular wet edges; not rectangular props across the walkable route.
    for(const [x,z,w,d] of [[-4,76,3.5,1.1],[6,78.4,2.4,.85],[-6,-78,2.6,1.1],[5,-80,2.05,.8]]){
      const shape=new T.Shape(), wetSeed=seeded(Math.floor(rng()*0xffffffff));
      for(let i=0;i<11;i++){const a=i/11*TAU,r=.74+wetSeed()*.26,u=Math.cos(a)*w*.5*r,v=Math.sin(a)*d*.5*r;i?shape.lineTo(u,v):shape.moveTo(u,v);}
      shape.closePath();const mesh=new T.Mesh(new T.ShapeGeometry(shape),M.water);
      mesh.position.set(x,.023,z);mesh.rotation.x=-Math.PI/2;mesh.receiveShadow=true;add(mesh);
    }
    stats.floorFinish=finishM02Floors({M,floorRect,piece,low});
    // Directoire lobby: removable service bays, black girder edges and a
    // separate high cable tray. Nothing projects into the floor plan.
    for(const x of [-11.2,-4.2,4.2,11.2]){
      piece(M.plate,x,7.77,-88,.12,.19,11.62);
      piece(M.helixBlack,x,7.72,-88,.32,.052,11.62);
      piece(M.helixBlack,x,7.952,-88,.32,.043,11.62);
      for(const z of [-92,-88,-84]){
        piece(M.steel,x,7.73,z,.34,.19,.075);
        piece(M.plate,x,7.74,z+.11,.39,.032,.075);
      }
    }
    for(const z of [-92.72,-88.5,-84.28]){
      piece(M.helixBlack,0,7.94,z,27.50,.028,.095);
      for(const x of [-13.48,13.48])piece(M.plate,x,7.79,z,.47,.16,.17);
    }
    for(const side of [-1,1]){
      const x=side*13.822;
      for(const [z,d] of [[-92.20,3.3],[-83.80,3.30]]){
        piece(M.plate,x,.13,z,.050,.65,d);
        piece(M.helixBlack,x-side*.026,.75,z,.073,.072,d);
        piece(M.helixBlack,x-side*.026,.13,z,.067,.08,d);
      }
    }
    stats.buildingEnvelopes=buildM02BuildingEnvelopes({M,rooms:ROOMS,quad,box,low,triangle});
    stats.enclaveAnnexRoofs=buildM02AnnexRoofs({M,rooms:ROOMS,quad,box,triangle});
    stats.dockSilhouette=attachM02DockSilhouette(T,{M,add});
  }

  // ---------- Walls from the colliders, lintels over doorways ----------
  const WALL = { facade: M.facade, helix: M.helixBlack, panel: M.helixWhite };
  const SURFACE = { tile: null, concrete: M.concrete, plaster: M.plaster, metal: M.plate };
  function wallBox(o, y1 = 0, y2 = o.height) {
    const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz;
    const m = WALL[o.look] || SURFACE[o.surface];
    if (m) { box(m, x1, x2, y1, y2, z1, z2); if (o.look === 'helix' && y1 === 0) box(M.helixRed, x1 - .01, x2 + .01, 0, .35, z1 - .01, z2 + .01, { skip: ['bottom', 'top'] }); return; }
    const band = 1.25;
    if (y1 < band) box(M.dirtyTile, x1, x2, y1, Math.min(band, y2), z1, z2, { skip: ['bottom', 'top'] });
    if (y2 > band) box(M.tile, x1, x2, Math.max(band, y1), y2, z1, z2);
  }
  function buildWalls(obstacles) {
    const lines = new Map();
    for (const o of obstacles) {
      if (o.kind !== 'wall' || !o.extension) continue; wallBox(o);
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
          const frame = d.style === 'helix' || d.style === 'vault' ? M.helixRed : M.dark;
          for (const at of [left.b, right.a]) axis === 'x' ? piece(frame, at, 0, fixed, .12, d.height, .36) : piece(frame, fixed, 0, at, .36, d.height, .12);
          axis === 'x' ? piece(frame, centre, d.height - .02, fixed, right.a - left.b + .24, .12, .36) : piece(frame, fixed, d.height - .02, centre, .36, .12, right.a - left.b + .24);
        }
      }
    }
    stats.dockFront=attachM02DockFront(T,ROOMS,DOORS,obstacles,{M,add});
    // Market facade: rusty shutters of the closed shops on both sides of the gate.
    for(const x of [-24,-16,8]){
      piece(M.shutter,x,0,79.82,5,3.4,.06);
      for(const q of [-1,1])piece(M.steel,x+q*2.47,0,79.78,.09,3.4,.14);
      piece(M.dark,x,3.40,79.82,5.08,.24,.25);
      piece(M.steel,x,.03,79.77,4.90,.12,.12);
      for(let y=.20;y<3.32;y+=.22)piece(M.steel,x,y,79.77,4.90,.021,.028);
      for(const q of [-1,1])piece(M.dark,x+q*2.19,3.46,79.66,.19,.12,.035);
    }
  }

  // ---------- Props ----------
  function vehicle(o) {
    const L=o.hx*2,W=o.hz*2;
    const g=createFreightTruck(T,{length:L,width:W,low,M});
    g.position.set(o.x,0,o.z);add(g);
    const signMaterial=new T.MeshStandardMaterial({
      map:signTex(['DIRECTOIRE · SÉCURITÉ','CONVOI 03 · ANNEAU LOGISTIQUE'],{bg:null,fg:'#c1121f',w:512,h:128}),
      transparent:true,alphaTest:.05,roughness:.82
    });
    for(const side of [-1,1]){
      const label=new T.Mesh(new T.PlaneGeometry(Math.min(3.4,L-2.6),.7),signMaterial);
      label.position.set(-1.1,2.08,side*(W/2+.014));
      if(side<0)label.rotation.y=Math.PI;
      g.add(label);
    }
  }
  const clinic=createDispensaryDetails(T,root,{M,low,webgpu});
  const equipment=createM02EnclaveEquipment(T,root,{M,low:low||compact,sign,signTex});
  const helixLogo = (bg = null) => signTex(['DIRECTOIRE', 'SÉCURITÉ'], { bg, fg: '#ff2f45', w: 512, h: 256 });
  const roomObjects=m02RoomsFixtures(T,root,M,{low:low||compact});
  let vaultWorkstation=null;
  const transitControl=createM02TransitControl(T,root,{low:low||compact});
  const dockFreight=createM02QuaiFret(T,root,{low:low||compact});
  function dress(o) {
    if(o.kind==='fps-cover')return;
    if(roomAt(o.x,o.z)==='dispensaire'&&['bed','cabinet','desk'].includes(o.kind)){clinic[o.kind](o);return;}
    const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz, w = o.hx * 2, d = o.hz * 2, h = o.height;
    if(o.kind==='terminal'&&roomAt(o.x,o.z)==='coffre'){
      const screenMaterial=new T.MeshBasicMaterial({map:signTex(['ARCHIVES HELIX','BORDEREAUX · CONVOIS 02 ET 03','ACCÈS BADGE NIVEAU 3'],{bg:'#091b20',fg:'#b6e4da',w:512,h:284}),toneMapped:false});
      vaultWorkstation=createVaultWorkstation(T,{w,d,h,low:low||compact,M,screenMaterial});
      vaultWorkstation.root.position.set(o.x,0,o.z);vaultWorkstation.root.rotation.y=Math.PI;
      add(vaultWorkstation.root);stats.vaultWorkstations=(stats.vaultWorkstations??0)+1;return;
    }
    // Reuse physically distinct functional props across the whole game.
    if(o.kind==='kitchen'||o.kind==='school'){
      const model=createMarketFitting(T,o.kind,{w,d,h,low,M});model.position.set(o.x,0,o.z);add(model);
      stats.marketFittings=(stats.marketFittings??0)+1;return;
    }
    // The obstacle/layout object remains the authority for physics and objectives.
    const replacements={bed:'bed',desk:'desk','radio-rack':'rack',
      console:'console','security-desk':'security-desk',
      servers:'servers',terminal:'terminal',crates:'crate-stack',barricade:'security-barricade'};
    const type=replacements[o.kind];
    if(type){
      const model=createFunctionalProp(T,type,{w,d,h,low,M,clearTop:o.kind==='console'&&roomAt(o.x,o.z)==='radio'});
      model.position.set(o.x,0,o.z);add(model);
      if(o.dockLoad)dockFreight.add(o,model);
      if(o.kind==='console'){
        for(const k of [-1,1])details.computer({x:o.x+k*.9,y:h,z:o.z,scale:.82,kind:'radio',power:'enclave'});
        if(roomAt(o.x,o.z)==='radio')stats.radioBenchKit=attachM02RadioBenchKit(T,root,o,M,{low:low||compact});
      }else if(o.kind==='security-desk'){
        transitControl.add('Desk',o,model);
        sign(helixLogo('#0b0d10'),o.x,h*.5+.25,z2+.02,0,1.2,.6);
        details.computer({x:o.x,y:h+.05,z:o.z,scale:.9,kind:'helix',power:'tower'});
      }else if(o.kind==='terminal'){
        const info=new T.Mesh(new T.PlaneGeometry(.9,.55),
          new T.MeshBasicMaterial({map:signTex(['BORDEREAUX · CONVOIS 02 ET 03','ACCÈS BADGE NIVEAU 3'],
          {bg:'#160307',fg:'#ff4d5e',w:512,h:300}),toneMapped:false}));
        info.position.set(x1-.02,h+.35,o.z);info.rotation.y=-Math.PI/2;add(info);
      }
      return;
    }
    switch (o.kind) {
      case 'stall': {
        // A market stall turned into a barricade bed: crates, a mattress and a hard canopy.
        const cot=createFunctionalProp(T,'cot',{w:w-.1,d:d-.1,h:Math.max(.85,h),low,M});cot.position.set(o.x,0,o.z);add(cot);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) piece(M.steel, o.x + sx * (o.hx - .05), 0, o.z + sz * (o.hz - .05), .05, 2.6, .05);
        // The narrow market counter has a fixed metal canopy, not a canvas tent.
        piece(M.corrugated,o.x,2.54,o.z,w+.38,.095,d+.38);
        for(const z of [-1,1])piece(M.steel,o.x,2.56,o.z+z*(d/2+.18),w+.42,.13,.06);
        for(const x of [-1,1])piece(M.dark,o.x+x*(w/2+.17),2.56,o.z,.065,.13,d+.35);
        break;
      }
      case 'barricade': box(M.plate, x1, x2, 0, h, z1, z2); for (let k = 0; k < 4; k++) piece(M.helixRed, x1 + .3 + k * (w - .6) / 3, h * .4, z2 + .01, .5, .12, .01); break;
      case 'bed': box(M.steel, x1, x2, .3, h - .2, z1, z2); piece(M.sheet, o.x, h - .2, o.z, w - .1, .2, d - .1); for (const sx of [-1, 1]) piece(M.steel, o.x + sx * (o.hx - .05), 0, o.z, .05, .3, d); piece(M.steel, x1 + .1, 0, z1 - .2, .04, 1.8, .04); break;
      case 'cabinet': {
        piece(M.white,x2-.035,0,o.z,.07,h,d);
        for(const side of [-1,1])piece(M.white,o.x,0,o.z+side*(o.hz-.035),w,h,.07);
        piece(M.white,o.x,0,o.z,w,.1,d);piece(M.white,o.x,h-.08,o.z,w,.08,d);
        for(let y=.5;y<h-.2;y+=.4)piece(M.steel,o.x,y-.035,o.z,w-.04,.035,d-.08);
        piece(M.glass,x1-.01,.15,o.z,.02,h-.24,d-.12);break;
      }
      case 'desk': box(M.wood, x1, x2, h - .06, h, z1, z2); for (const sx of [-1, 1]) piece(M.woodDark, o.x + sx * (o.hx - .1), 0, o.z, .08, h - .06, d - .1); break;
      case 'radio-rack': cabinet(o,w,d,'radio'); break;
      case 'console': {
        box(M.plate, x1, x2, 0, h - .05, z1, z2); piece(M.dark, o.x, h - .05, o.z, w, .05, d);
        for (const k of [-1, 1]) details.computer({x: o.x + k * .9, y: h, z: o.z, scale: .82, kind: 'radio', power: 'enclave'});
        break;
      }
      case 'transit-bollard': {
        const post=new T.Group();post.position.set(o.x,0,o.z);add(post);
        for(const [a,b,y,hh,m] of [[.205,.22,.042,.08,M.steel],[.107,.145,.43,.70,M.helixBlack],[.079,.106,.855,.20,M.plate],[.112,.116,.75,.048,M.helixRed]]){
          const mesh=new T.Mesh(new T.CylinderGeometry(a,b,hh,8),m);mesh.position.y=y;post.add(mesh);
        }
        transitControl.add('Bollard',o,post);break;
      }
      case 'scanner': {
        // Keep the animated HELIX scanner curtain and only replace the physical frame.
        const portal=createFunctionalProp(T,'scanner',{w,d,h,low,M});
        portal.position.set(o.x,0,o.z);add(portal);transitControl.add('Scanner',o,portal);
        const curtain = new T.Mesh(new T.PlaneGeometry(2.6, h - .3), worldFx.hologram({color:0xff2f45,opacity:.14,scanner:true}));
        curtain.position.set(o.x + (o.x < 0 ? 1.7 : -1.7), (h - .3) / 2, o.z); curtain.rotation.y = 0; add(curtain);
        animated.push(t => { curtain.material.opacity = power.tower ? .1 + .06 * Math.sin(t * 6 + o.x) : 0; });
        break;
      }
      case 'security-desk': box(M.helixWhite, x1, x2, 0, h, z1, z2); piece(M.helixBlack, o.x, h, o.z, w + .1, .05, d + .1); piece(M.helix, o.x, h * .5, z2 + .01, w - .4, .06, .01);
        sign(helixLogo('#0b0d10'), o.x, h * .5 + .25, z2 + .02, 0, 1.2, .6); details.computer({x: o.x, y: h + .05, z: o.z, scale: .9, kind: 'helix', power: 'tower'}); break;
      case 'planter': box(M.helixWhite, x1, x2, 0, h, z1, z2); details.planting(o); break;
      case 'servers': cabinet(o,w,d,'helix'); break;
      case 'terminal': box(M.helixWhite, x1, x2, 0, h, z1, z2); { const s = new T.Mesh(new T.PlaneGeometry(.9, .55), new T.MeshBasicMaterial({ map: signTex(['BORDEREAUX · CONVOIS 02 ET 03', 'ACCÈS BADGE NIVEAU 3'], { bg: '#160307', fg: '#ff4d5e', w: 512, h: 300 }), toneMapped: false })); s.position.set(x1 - .02, h + .35, o.z); s.rotation.y = -Math.PI / 2; add(s); piece(M.helixBlack, x1 + .1, h, o.z, .1, .7, 1); } break;
      case 'dock-jack': {
        const jackFallback=new T.Group();jackFallback.position.set(o.x,0,o.z);add(jackFallback);
        const box=(m,s,p)=>{const a=new T.Mesh(new T.BoxGeometry(...s),m);a.position.set(...p);jackFallback.add(a);};
        for(const z of [-.25,.25])box(M.dockSafety,[1.45,.085,.16],[.27,.105,z]);
        box(M.steel,[.39,.26,.70],[-.53,.168,0]);
        const arm=new T.Mesh(new T.CylinderGeometry(.026,.026,.81,8),M.steel);
        arm.position.set(-.711,.745,0);arm.rotation.z=.42;jackFallback.add(arm);
        box(M.dark,[.065,.047,.31],[-.884,1.12,0]);
        dockFreight.add(o,jackFallback);break;
      }
      case 'truck': vehicle(o); break;
      case 'crates': for (let k = 0; k < 4; k++) {
          const cx = o.x + (k % 2 - .5) * o.hx, base = Math.floor(k / 2) * h / 2, cw = o.hx * .95, ch = h / 2 - .02;
          piece(k % 2 ? M.helixWhite : M.plate, cx, base, o.z, cw, ch, d - .1);
          for (const side of [-1, 1]) piece(M.dark, cx + side * cw * .4, base + .03, z2 - .035, cw * .09, ch - .06, .025);
          piece(M.dark, cx, base + ch * .75, z2 - .03, cw * .64, .025, .025);
          piece(M.plate, cx, base + ch * .18, z2 - .025, cw * .25, .025, .025);
        }
        sign(signTex(['ARCHIVES 2189', 'FRAGILE · HELIX'], { bg: '#e9ecee', fg: '#0b0d10', w: 256, h: 128 }), o.x, h * .5, z2 + .02, 0, .8, .4); break;
      default: break;
    }
  }

  // Bolted electrical cabinets: inset rails, removable faces, distinct rack fronts
  // and a free air gap below. The cabinet stays inside its existing collision envelope.
  function cabinet(o,W,D,kind){
    const isRadio=kind==='radio', bays=isRadio?3:Math.max(3,Math.floor(D/.92));
    const {x,z,height:h}=o,side=isRadio?-1:1;
    const frame=isRadio?M.paintedMetal:M.helixBlack;
    const front=x+side*(W*.5-.035), inner=x+side*(W*.5-.082);
    const far=x-side*(W*.5-.026);
    piece(M.dark,x,.045,z,W*.90,.18,D*.91);
    piece(frame,x,h-.115,z,W,.108,D);
    piece(frame,far,.175,z,.046,h-.35,D-.04);
    piece(M.black,x,.2,z,W*.64,h-.48,D-.10);
    for(const end of [-1,1])piece(frame,x,.159,z+end*(D*.5-.043),W-.025,h-.28,.086);
    for(let i=0;i<bays;i++){
      const dz=D/bays,zz=z-D/2+dz*(i+.5);
      if(i)piece(M.steel,front,.14,zz-dz*.5,.034,h-.27,.026);
      for(let j=0;j<(isRadio?4:5);j++){
        const bottom=.34+j*(h-.55)/(isRadio?4:5), face=j%2?M.plate:M.dark;
        piece(face,inner,bottom,zz,.062,isRadio?.29:.31,dz-.11);
        piece(M.steel,front,bottom+.056,zz-dz*.32,.052,.025,Math.min(.10,dz*.17));
        piece(isRadio?M.amber:(i+j)%5?M.cyan:M.helix,front,bottom+.18,zz+dz*.30,.024,.021,.036);
        for(let vent=0;vent<(low?2:4);vent++)piece(M.black,front,bottom+.08+vent*.034,zz,.019,.013,dz*.41);
       }
    }
  }

  // ---------- Doors ----------
  const doors = new Map();
  const SPEED = { fire: 1.3, glass: 1.8, gate: .3, helix: 1.2, vault: .5, lift: .8 };
  function buildDormitories(){
    stats.dormitoryCanopies=buildM02DormitoryCanopies({M,quad,triangle,box});
    const material={wall:M.slab,metal:M.paintedMetal,frame:M.steel,roof:M.corrugated,glass:M.glass,dark:M.dark,
      floor:M.floorTile,plinth:M.concrete,linen:M.sheet,edge:M.steel,lamp:M.amber};
    return M02_DORMITORIES.map(site=>drawCivilBuilding(site,{
      box:(b,mat,id)=>{
        if(/^(cot-base|cot-mattress|cot-headrest|equipment-rail)-/.test(id))return;
        box(material[mat]||M.steel,b.x-b.w*.5,b.x+b.w*.5,b.y-b.h*.5,b.y+b.h*.5,b.z-b.d*.5,b.z+b.d*.5,{skip:[]});
      },
      sign:(title,sub,[x,y,z],yaw)=>sign(signTex([title,sub],{bg:'#17232a',fg:'#dbebea',w:512,h:144}),x,y,z,yaw,2.02,.25)
    }));
  }
  function buildDoors() {
    for (const d of DOORS) {
      const model = details.door(d, {
        paint: d.style === 'wood' ? M.woodDark : d.style === 'helix' ? M.helixWhite : M.plate,
        accent: M.helixRed || M.red, glass: M.glass
      });
      doors.set(d.id, {d, model, state: d.open ? 'auto' : 'closed', open: 0});
    }
  }
  function updateDoors(dt, player) {
    for (const door of doors.values()) {
      const { d } = door; let target = door.state === 'open' ? 1 : 0;
      if (door.state === 'auto') { const dx = d.axis === 'x' ? player.x - d.centre : player.x - d.fixed, dz = d.axis === 'x' ? player.z - d.fixed : player.z - d.centre; target = Math.hypot(dx, dz) < 3.8 ? 1 : 0; }
      door.open += Math.sign(target - door.open) * Math.min(Math.abs(target - door.open), dt * (SPEED[d.style] || 1));
      door.model.update(door.open, door.state === 'closed');
      onDoorMotion(d,door.open);
    }
  }

  // ---------- Interaction devices and documents ----------
  const devices = new Map();
  const FACES = ['wall', 'desk', 'console', 'radio-rack', 'batteries', 'security-desk', 'terminal', 'control-post', 'kitchen', 'school', 'crates', 'barricade'];
  function nearestFace(obstacles, x, z) {
    let best = null;
    for (const o of obstacles) {
      if (!o.extension || !FACES.includes(o.kind)) continue;
      const dist = Math.hypot(Math.max(Math.abs(x - o.x) - o.hx, 0), Math.max(Math.abs(z - o.z) - o.hz, 0));
      if (dist < 3 && (!best || dist < best.dist)) best = { o, dist };
    }
    if (!best) return null;
    const { o } = best, ex = x - o.x, ez = z - o.z;
    if (Math.abs(ex) - o.hx > Math.abs(ez) - o.hz) { const sx = Math.sign(ex); return { o, x: o.x + sx * (o.hx + .01), z: Math.max(o.z - o.hz + .3, Math.min(o.z + o.hz - .3, z)), yaw: sx > 0 ? Math.PI / 2 : -Math.PI / 2, top: o.height }; }
    const sz = Math.sign(ez); return { o, x: Math.max(o.x - o.hx + .3, Math.min(o.x + o.hx - .3, x)), z: o.z + sz * (o.hz + .01), yaw: sz > 0 ? 0 : Math.PI, top: o.height };
  }
  function buildDevices(obstacles) {
    let seed = 23;
    for (const it of INTERACTIONS) {
      const at = nearestFace(obstacles, it.x, it.z) || { x: it.x, z: it.z, yaw: 0, top: 1 };
      if(it.id==='manifeste'&&vaultWorkstation){
        devices.set(it.id,{it,control:vaultWorkstation,done:false,available:false,turn:0});
        continue;
      }
      if (it.id === 'commande-quai' && equipment.dockControl) {
        devices.set(it.id, { it, control: equipment.dockControl, done: false, available: false, turn: 0 });
        continue;
      }
      const g = new T.Group(); g.position.set(at.x, 0, at.z); g.rotation.y = at.yaw; root.add(g);
      const part = (m, sx, sy, sz, px, py, pz) => { const mesh = new T.Mesh(new T.BoxGeometry(sx, sy, sz), m); mesh.position.set(px, py, pz); g.add(mesh); stats.meshes++; return mesh; };
      const lamp = new T.Mesh(new T.BoxGeometry(.07, .07, .04), new T.MeshBasicMaterial({ color: 0xffb35c, toneMapped: false })); g.add(lamp);
      const table = at.o && ['desk', 'console', 'security-desk', 'terminal', 'kitchen', 'school', 'crates', 'batteries'].includes(at.o.kind);
      let moving = null, control = null;
      if (it.id === 'manivelle') { part(M.plate, .4, .5, .2, 0, 1.2, .1); const wheel = new T.Mesh(new T.TorusGeometry(.26, .03, 6, 20), M.helixRed); wheel.position.set(0, 1.2, .3); g.add(wheel); moving = wheel; part(M.steel, .04, .04, .3, .2, 1.2, .35); lamp.position.set(.25, 1.6, .22); }
      else if (it.id === 'doc-dessins') { const b = new T.Mesh(new T.PlaneGeometry(.9, .68), new T.MeshStandardMaterial({ map: drawingTex, roughness: .9 })); b.position.set(0, 1.2, .02); g.add(b); lamp.position.set(.5, .9, .03); }
      else if (it.id === 'badge') { part(M.helixWhite, .1, .02, .15, 0, at.top + .01, -.2); part(M.helix, .1, .021, .03, 0, at.top + .012, -.25); lamp.position.set(.2, at.top + .03, -.2); lamp.scale.setScalar(.5); }
      else if (it.id === 'lecteur') { control=createModernSwitch(T,g,{y:1.4,z:.06,scale:.7,variant:switchVariant(it.id),id:it.id,label:'IDENTIFICATION',onLabel:'ACCÈS VALIDÉ',low});lamp.visible=false; }
      else if (it.id === 'radio') {
        const top=at.o?.kind==='console'?Math.min(at.top,.93)+.04:at.top;
        control=createEnclaveReceiver(T,{top,low:low||compact,M});
        g.add(control.root);stats.meshes+=control.meshCount;
        lamp.position.set(...control.indicator);lamp.scale.setScalar(.24);
      }
      else if (it.id === 'batterie') {
        control=createModernSwitch(T,g,{y:.905,z:.024,scale:.38,variant:'breaker',id:it.id,label:'BANC DE BATTERIES',onLabel:'RACCORDÉ',offLabel:'HORS CIRCUIT',low});
        lamp.visible=false;
      }
      else if (it.log) {
        const paper = new T.Mesh(new T.PlaneGeometry(.34, .46), new T.MeshStandardMaterial({ map: paperTex(it.label.replace(/^(LIRE|REGARDER|CONSULTER) (LE |LA |L’|LES )?/, ''), seed++), roughness: .9, side: T.DoubleSide }));
        if(it.id==='registre-soins'&&table&&at.o.x===22&&at.o.z===82){
          const top=at.top+.0325,z=-.255;
          part(M.woodDark,.434,.020,.328,0,top+.011,z);
          part(M.dark,.026,.035,.329,0,top+.021,z);
          for(const s of [-1,1]){
            const block=part(M.paper,.194,.028,.300,s*.108,top+.027,z);
            block.rotation.z=-s*.065;
            for(let k=0;k<2;k++)part(M.wood,.173,.002,.003,s*.109,top+.022+k*.009,z+.151);
          }
          paper.scale.set(.52,.63,1);paper.rotation.x=-Math.PI/2;paper.rotateOnWorldAxis(new T.Vector3(0,0,1),-.065);
          paper.position.set(.109,top+.0421,z);
          lamp.position.set(.211,top+.056,z);lamp.scale.setScalar(.38);
        } else if (table) { paper.rotation.x = -Math.PI / 2; paper.rotation.z = rng() - .5; paper.position.set(0, at.top + .006, -.25); lamp.position.set(.22, at.top + .03, -.25); lamp.scale.setScalar(.5); }
        else { paper.position.set(0, 1.45, .012); lamp.position.set(.22, 1.62, .02); lamp.scale.setScalar(.5); }
        g.add(paper);
      }
      if(!at.o&&!moving&&it.id!=='radio'&&it.id!=='badge'){
        part(M.steel,.46,.075,.36,0,.038,0);part(M.dark,.09,1.18,.09,0,.63,-.055);
        part(M.plate,.48,.35,.075,0,1.32,-.045);
      }
      devices.set(it.id, { it, lamp, moving, control, done: false, available: false, turn: 0 });
    }
  }
  function updateDevices(t, dt, crank) {
    const blink = .5 + .5 * Math.sin(t * 5);
    for (const v of devices.values()) {
      v.control?.setState(v.done,{available:v.available,dt});
      v.lamp?.material.color.set(v.done ? 0x3dff8a : v.it.log ? (blink > .3 ? 0xfff2c8 : 0x6a6250) : v.available ? (blink > .5 ? 0xffb35c : 0x5a3a14) : 0x2a1a10);
      if (v.it.id === 'manivelle' && crank) v.moving.rotation.z -= dt * 4;
      else if (v.done && v.moving && v.turn < 1) { v.turn = Math.min(1, v.turn + dt * .8); if (v.it.id === 'manivelle') v.moving.rotation.z = -v.turn * TAU; else v.moving.material = M.green; }
    }
  }

  // ---------- Signs, posters, belongings ----------
  function buildSigns() {
    // Small enamel door plate and a separate hand-painted public-service sign.
    sign(signTex(['MARCHÉ COUVERT', 'LES ÉPARS'], { bg: '#06161b', fg: '#5fe0f0', w: 512, h: 144, border: '#5fe0f0' }), 0, 4.65, 79.815, Math.PI, 2.85, .55);
    sign(signTex(['EAU · SOINS · ÉCOLE', 'ACCUEIL DE L’ENCLAVE'], { bg:'#ded4b0', fg:'#264747', w:512, h:152 }), -4.31, 1.62, 79.815, Math.PI, 1.42, .37);
    sign(graffitiTex('ICI ON PARTAGE L’EAU', '#ffb35c'), -10, 2, 79.82, Math.PI, 3.6, 1.1, { see: true });
    sign(graffitiTex('07 · ON REVIENT', '#8fd0ff'), 8, 2.4, 80.18, 0, 3.4, 1.05, { see: true });
    sign(signTex(['DISPENSAIRE', 'SOINS GRATUITS · LES ÉPARS'], { bg: '#e8fbf4', fg: '#127a5a', w: 512, h: 160 }), 11.82, 1.63, 88.24, -Math.PI / 2, 1.16, .32);
    sign(signTex('LOCAL RADIO', { bg: '#0d3b5e', w: 512, h: 128 }), 36.12, 1.25, 90.18, 0, .86, .28);
    sign(signTex(['MONTE-CHARGE', 'ARCHIVES VÉGÉTALES ↑'], { bg: '#0f7a3e', fg: '#f4fff6', w: 512, h: 160 }), 39.82, 2.9, 92, -Math.PI / 2, 1.6, .5);
    sign(signTex(['ÉCOLE DU MARCHÉ', 'MATIN : LECTURE · SOIR : CALCUL'], { bg: '#2b2350', fg: '#ffd7f0', w: 512, h: 160 }), -29.82, 2.6, 82.6, Math.PI / 2, 1.8, .55);
    sign(signTex(['TOUR DE TRANSIT', 'DIRECTOIRE'], { bg: '#0b0d10', fg: '#ff2f45', w: 512, h: 144, border: '#ff2f45' }), 0, 4.68, -81.815, 0, 2.96, .54);
    sign(signTex(['CONTRÔLE À L’ENTRÉE', 'PRÉPAREZ VOTRE BADGE'], { bg: '#e9ecee', fg: '#962231', w: 512, h: 144 }), 4.07, 1.68, -81.815, 0, 1.42, .38);
    sign(signTex(['CONTRÔLE D’IDENTITÉ', 'SCAN OBLIGATOIRE AVANT L’EAU'], { bg: '#e9ecee', fg: '#0b0d10', w: 512, h: 160 }), 0, 3.6, -93.82, 0, 2.4, .75);
    sign(signTex(['COFFRE DE DONNÉES', 'ACCÈS NIVEAU 3 · JANUS'], { bg: '#160307', fg: '#ff4d5e', w: 512, h: 160 }), -13.815, 1.64, -85.55, Math.PI / 2, 1.42, .36);
    sign(signTex(['QUAI DE CHARGEMENT', 'ANNEAU LOGISTIQUE'], { bg: '#e9ecee', fg: '#c1121f', w: 512, h: 160 }), 13.815, 1.65, -85.22, -Math.PI / 2, 1.39, .36);
    sign(signTex(['PORTE DU CONVOI', 'DÉPART 04 H 00'], { bg: '#0b0d10', fg: '#ff2f45', w: 512, h: 160 }), 45.8, 6.8, -90, -Math.PI / 2, 2.6, .8, { lit: true });
    sign(graffitiTex('ILS PROTÈGENT LES DONNÉES', '#ff9fcd'), 12.4, 2.2, -78, -Math.PI / 2, 3.2, 1, { see: true });
    sign(graffitiTex('PAS LES GENS', '#8fd0ff'), -14, 2.2, -79, Math.PI / 2, 2.4, .9, { see: true });
    // Belongings of the enclave: water jerrycans, crates of algae, children's shoes by the school corner.
    for (const [x, z, m] of [[-20, 82.2, M.cyan], [-19.4, 82.2, M.paintedMetal], [2, 96.6, M.cardboard], [3, 96.6, M.cardboard], [-28.6, 86.2, M.rose], [-28.2, 86.4, M.cyan]]) piece(m, x, 0, z, .3, .3, .3, rng() * 3);
    // The sibling's kit, left at the dispensary: an AEGIS 07 helmet on the desk.
    { const helmet = new T.Mesh(new T.SphereGeometry(.17, 14, 10, 0, TAU, 0, Math.PI / 2), M.helixRed); helmet.material = flat(0xb5241c, .4, .3); helmet.position.set(21.2, .9, 82.1); add(helmet); }
  }

  // ---------- Vesper 2196: neon, holograms, HELIX scanners (cyberpunk layer) ----------
  const additive = (color, opacity = .6, map = null) => new T.MeshBasicMaterial({ color, map, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  const neon = (x1, y1, z1, x2, y2, z2, color) => add(createNeonFixture(T, new T.Vector3(x1, y1, z1), new T.Vector3(x2, y2, z2), color, M.steel));
  const steam = [], steamVolumes=[], steamMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  function buildCyber() {
    // Market: dirty-cyan neon outline of the gate, amber stall neons, a holographic « ÉPARS » koi over the kitchen.
    neon(-4, 4.4, 79.75, 4, 4.4, 79.75, 0x5fe0f0); neon(-4, 0, 79.75, -4, 4.4, 79.75, 0x5fe0f0); neon(4, 0, 79.75, 4, 4.4, 79.75, 0x5fe0f0);
    for (const [x, z] of [[-24, 83.1], [-14, 83.1], [4, 89.1]]) neon(x - 1.4, 2.7, z, x + 1.4, 2.7, z, rng() < .5 ? 0xffb35c : 0xff6fb4);
    const koiTex = canvasTexture(T, 256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#7fe7ff'; c.lineWidth = 6; c.beginPath(); c.ellipse(110, 64, 70, 26, 0, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(180, 64); c.lineTo(236, 30); c.lineTo(236, 98); c.closePath(); c.stroke(); c.fillStyle = '#ff6fb4'; c.beginPath(); c.arc(70, 58, 6, 0, TAU); c.fill(); });
    const koi = new T.Mesh(new T.PlaneGeometry(2.4, 1.2), worldFx.hologram({color:0xffffff,opacity:.55,map:koiTex})); koi.position.set(6, 4, 94); add(koi);
    animated.push((t, dt, eye) => { koi.position.x = 6 + Math.sin(t * .35) * 6; koi.position.y = 4 + Math.sin(t * .9) * .2; koi.lookAt(eye.position.x, koi.position.y, eye.position.z); koi.material.opacity = power.enclave ? .55 : .2; });
    // HELIX holo projector over the market skylight: the census notice in red, flickering.
    const notice = new T.Mesh(new T.PlaneGeometry(3.2, 1.6), worldFx.hologram({color:0xffffff,opacity:.5,map:signTex(['RECENSEMENT HELIX', 'PRÉSENTEZ-VOUS À LA TOUR DE TRANSIT', 'EAU · SOINS · ANNEAU LOGISTIQUE'], { bg: 'rgba(30,0,6,.4)', fg: '#ff4d5e', w: 512, h: 256, border: '#ff2f45' })}));
    notice.position.set(-8, 6.4, 81.2); add(notice);
    animated.push(t => { notice.material.opacity = (.4 + .1 * Math.sin(t * 2)) * (Math.sin(t * 19) > .94 ? .2 : 1); });
    // Vented infrastructure, not free-floating fog. Two flush trench grilles
    // are intentionally in street concrete; the other sources keep their alignment.
    const wisps=canvasTexture(T,64,96,(ctx)=>{
      for(const [x,y,r,a] of [[30,73,15,.42],[33,58,18,.48],[26,43,20,.36],[37,32,22,.30],[34,23,17,.22]]){
        const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(.52,`rgba(255,255,255,${a*.43})`);g.addColorStop(1,'rgba(255,255,255,0)');
        ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
      }
    });
    const puffMat = new T.SpriteMaterial({map:wisps,color:0xc2d6d7,transparent:true,opacity:0,depthWrite:false});
    for(const [x,z] of [[-6,-77.2],[4,-77.2]]){
      piece(M.dark,x,.007,z,.69,.022,1.05);
      for(const q of [-.42,.42])piece(M.steel,x,.025,z+q,.71,.013,.065);
      for(const q of [-.315,.315])piece(M.steel,x+q,.025,z,.042,.013,.86);
      for(let j=0;j<7;j++)piece(M.steel,x,.022,z-.37+j*.123,.61,.012,.031,.13);
    }
    const emitters=[[-1,.2,79.4],[6,.2,79.4],[-6,.07,-77.2],[4,.07,-77.2],[6,1.6,95.4]];
    for(const [x,y,z] of emitters){
      const volume=worldFx.native&&!steamMotion?.matches&&worldFx.fog(root,{x:x+.24,y:y+.8,z:z-.13,width:1.55,height:1.70,depth:1.45,color:0xc2d6d7,opacity:.18});
      if(volume){steamVolumes.push(volume);continue;}
      for(let k=0;k<(low?2:3);k++){
        const s=new T.Sprite(puffMat.clone());s.position.set(x,y+.22,z);s.visible=false;
        s.userData={x,y,z,phase:k/(low?2:3)+((Math.abs(x)*.13)%1)};add(s);steam.push(s);
      }
    }
    stats.serviceVapour={emitters:emitters.length,grates:2,cards:steam.length,volumes:steamVolumes.length};
    puffMat.dispose();
    // Transit tower: red light curtains over the doorway, a sweeping HELIX scanner on the forecourt, the vault's data glow.
    const scanner = new T.Group(); scanner.position.set(0, 6.2, -82.4); add(scanner);
    const beam = worldFx.native?worldFx.fog(scanner,{y:-3.1,width:3.6,height:6.2,depth:3.6,color:0xff2f45,opacity:.12,beam:true}):new T.Mesh(new T.ConeGeometry(1.8, 6.2, 24, 1, true), additive(0xff2f45, .12)); beam.position.y = -3.1;if(!beam.parent)scanner.add(beam);
    const spot = new T.Mesh(new T.CircleGeometry(1.8, 28), additive(0xff2f45, .35)); spot.rotation.x = -Math.PI / 2; add(spot);
    animated.push(t => { const a = Math.sin(t * .7) * .6; scanner.rotation.set(.55, a, 0); spot.position.set(Math.sin(a) * 3.4, .02, -79.2 + Math.cos(a) * .3); const on = power.tower; beam.visible = spot.visible = on; beam.material.opacity = .08 + .05 * Math.sin(t * 9); });
    for (const x of [-12, 12]) neon(x, 0, -81.85, x, 8.6, -81.85, 0xff2f45);
    neon(-14, 8.6, -81.85, 14, 8.6, -81.85, 0xff2f45);
    // Big HELIX hologram above the lobby desk, turning: the corporate helix.
    const helixHolo = new T.Group(); helixHolo.position.set(0, 4.2, -90.6); add(helixHolo);
    for (let k = 0; k < 24; k++) { const a = k / 24 * TAU * 2, y = k * .12 - 1.4; for (const s of [1, -1]) { const b = new T.Mesh(new T.SphereGeometry(.06, 6, 4), additive(s > 0 ? 0xff2f45 : 0xf0f6ff, .7)); b.position.set(Math.cos(a) * .6 * s, y, Math.sin(a) * .6 * s); helixHolo.add(b); } }
    animated.push((t, dt) => { helixHolo.rotation.y += dt * .6; helixHolo.visible = power.tower; });
    // Data streams rising in the vault aisles.
    const streams = new T.InstancedMesh(cube, additive(0x5fe0f0, .5), low ? 24 : 60), sm = new T.Matrix4(), sp = new T.Vector3(), sq = new T.Quaternion(), ss = new T.Vector3(), flows = [];
    for (let k = 0; k < streams.count; k++) flows.push({ x: [-36, -32, -28, -24][k % 4] + (rng() - .5) * .4, z: -94 + rng() * 8, y: rng() * 4.6, v: .6 + rng() * 1.2 });
    add(streams); stats.instances += streams.count;
    animated.push((t, dt) => { flows.forEach((f, k) => { f.y = (f.y + f.v * dt) % 4.6; streams.setMatrixAt(k, sm.compose(sp.set(f.x, f.y, f.z), sq, ss.set(.03, .25, .03))); }); streams.instanceMatrix.needsUpdate = true; });
    // Mounted service identification: the tower panel is fixed to a solid
    // floor spandrel, the market plaque to its existing masonry, not the roof.
    for(const x of [-3.02,1.42])piece(M.plate,x,17.67,-82.705,.16,.34,.19);
    sign(signTex(['HELIX SECURITY', 'TOUR DE TRANSIT'], { bg: '#0b0d10', fg: '#ff2f45', w: 768, h: 192, border: '#ff2f45' }), -.8, 17.86, -82.584, 0, 5.20, 1.15, { lit: true });
    piece(M.plate,-14,8.35,79.815,4.4,.15,.13);
    sign(signTex(['LES ÉPARS', 'ON NE LAISSE PERSONNE'], { bg: '#06161b', fg: '#ff6fb4', w: 768, h: 192, border: '#5fe0f0' }), -14, 8.44, 79.72, Math.PI, 4.65, 1.03, { lit: true });
  }

  const livedIn=createLivedInDressing(T,root,{chapter:2,low,materials:details.M});
  const life=createEnclaveLife(T,root,{low,webgpu});

  // ---------- Night: how much of the moon and sky reaches the eye indoors ----------
  let arrivalKit=null,radioRefit=null,marketDistribution=null,clinicFitout=null,vaultRacks=null,dockStock=null;
  let shelter = 1; const cachesById = new Map();
  function shelterAt(x, z) { const r = ROOM[roomAt(x, z)]; if (!r) return 1; return SHELTER[r.look] ?? 1; }

  return {
    root, M,
    build(obstacles) {
      stats.architectureFinish=installWallFinish(T,root,obstacles.filter(o=>o.extension),{low,style:'weathered',materials:{dark:M.dark,steel:M.steel,plate:M.plate,rust:M.rust}});
      placeFixtures(); buildRooms(); buildWalls(obstacles);stats.dormitories=buildDormitories();
      stats.roomFittings={...roomObjects.wallFittings(),...roomObjects.dormitories()};
      stats.marketNooks=createM02MarketNooks(T,root,M,{low:low||compact});
      for(const o of obstacles){const furnishing=m02FittingFor(o);if(furnishing)stats.roomFittings[furnishing]=roomObjects.onHost(furnishing);}
      depthPass=createM02DepthPass(T,root,ROOMS,obstacles,MARKET_SKYLIGHT,{low:low||compact});
      for (const o of obstacles) if (o.extension && !['clinique-reserve','clinique-lavage','radio-reserve','distribution-epars','vault-rack','dock-storage'].includes(o.kind) && !o.civilBuilding && !equipment.dress(o)) { dress(o); details.accessories(o); }
      // Faded lane paint is on the lobby slab, not a floating guide or a collider.
      for(const x of [-7.58,-5.04,5.04,7.58]){
        for(const z of [-83.57,-84.14,-84.71])piece(M.helixRed,x,.011,z,.075,.006,.42);
      }
      const jack=M02_QUAI_FRET.find(site=>site.kind==='dock-jack');
      for(const x of [jack.x-jack.hx-.13,jack.x+jack.hx+.13]){
        for(const z of [jack.z-.43,jack.z+.43])piece(M.dockSafety,x,.014,z,.06,.008,.38);
      }
      buildFixtureMeshes(); buildDoors(); buildDevices(obstacles); buildSigns(); buildCyber();
      stats.interiorDetailPieces=detailInterior({M,piece,low:low||compact});
      neons.meshes(); neons.build(); flushGeometry(); flushPieces(); details.finish(); equipment.finish(); livedIn.build(obstacles.filter(o=>!isTreatmentTable(o))); life.build();clinic.finish();
      arrivalKit=createM02EnclaveArrival(T,root,M,{low:low||compact});
      radioRefit=createM02RadioRefit(T,root,M);
      marketDistribution=createM02MarketDistribution(T,root,M);
      clinicFitout=createM02ClinicFitout(T,root,M);
      vaultRacks=createM02VaultRacks(T,root,M,{low:low||compact});
      dockStock=createM02QuaiStock(T,root,M,{low:low||compact});
      cc0Interior=installInteriorAssets(T,root,{low:low||compact});
      fpsChapter=createFPSChapter(T,root,{chapter:'m02',obstacles:obstacles,areas:ROOMS,low,webgpu,worldFx});
    },
    update(t, dt, eye, player = eye.position, { crank = false } = {}) {
      fpsChapter?.update(t,dt,eye.position);arrivalKit?.update(player);radioRefit?.update(player);marketDistribution?.update(player);clinicFitout?.update(player);transitControl.update(player);vaultRacks?.update(player);dockFreight.update(player);dockStock?.update(player);
      worldFx.update(t,eye.position);updateLights(t, dt, eye.position); updateDoors(dt, player); updateDevices(t, dt, crank);
      // Volumetric light and dust under the big fixtures (built once the fixtures exist).
      if (shafts === undefined) { try { shafts = createLightShafts(T, root, fixtures.filter(f => ['bulb','highbay','panel'].includes(f.kind)).map(f => ({ x: f.x, y: f.y - .25, z: f.z, color: f.color.getHex() })), { low }); } catch (error) { shafts = null; console.warn('light shafts skipped', error); } }
      shafts?.update(dt); details.update(power); livedIn.update(t,dt,power); life.update(t,dt,power);clinic.update(t,eye.position);
      if(steamMotion?.matches)for(const volume of steamVolumes)volume.visible=false;
      for(const s of steam){
        const {x,y,z,phase}=s.userData, fixed=steamMotion?.matches,k=fixed?.28+(phase%1)*.28:(t*.32+phase)%1;
        s.visible=Math.hypot(x-eye.position.x,y-eye.position.y,z-eye.position.z)<23;
        if(!s.visible)continue;
        s.position.set(x+.39*k,y+.31+.54*k,z-.21*k);s.scale.set(.54+1.23*k,.69+1.32*k,1);
        s.material.opacity=fixed?.18:.68*Math.pow(Math.sin(k*Math.PI),1.15);
      }
      for (const f of animated) f(t, dt, eye);
    },
    // Eased factor for the page's moon and hemisphere light (1 outdoors, lower under a roof).
    shelter(eye, dt) { shelter += (shelterAt(eye.x, eye.z) - shelter) * Math.min(1, dt * 2.5); return shelter; },
    shelterAt,
    // Supply caches: a small case with the floating medkit or cell above it (Épars crates in the enclave, HELIX cases in the tower).
    syncPickups(list, t = 0) {
      const live = new Set();
      for (const p of list) {
        live.add(p.id); let o = cachesById.get(p.id);
        if(!o){
          const asset=createM01SupplyCache(T,{heal:p.kind==='heal',M,accent,webgpu,low});
          o=asset.root;o.userData.gem=asset.token;
          o.position.set(p.x,p.y||0,p.z);
          root.add(o);cachesById.set(p.id,o);
        }
        o.userData.pulse?.(t);o.userData.gem.position.y = .75 + Math.sin(t * 2.4 + p.x) * .08; o.userData.gem.rotation.y = t * 1.8;
      }
      for (const [id, o] of cachesById) if (!live.has(id)) { o.removeFromParent(); o.userData.dispose?.(); cachesById.delete(id); }
    },
    setDoor(id, state) { const d = doors.get(id); if (!d) return; d.state = state ? (d.d.open ? 'auto' : 'open') : 'closed'; if (!state) d.open = 0; },
    syncDoors(opened=[]){const set=new Set(opened);for(const [id,door] of doors){const state=door.d.open?'auto':set.has(id)?'open':'closed';if(door.state!==state){door.state=state;if(state==='closed')door.open=0;}}},
    setPower(zone, on) {
      const active=!!on;
      if (power[zone] === active) return;
      power[zone]=active;
      if (zone === 'enclave') {equipment.setPower(active);radioRefit?.setPower(active);}
    },
    markDone(id, done = true) { const d = devices.get(id); if (d) { d.done = done; if (!done) { d.turn = 0; if (d.moving) d.moving.rotation.set(0, 0, 0); } } },
    setAvailable(list) { const set = new Set(list); for (const [id, d] of devices) d.available = set.has(id); },
    stats() { return { ...stats, blenderEnclaveArrival:arrivalKit?.stats(),blenderRadioRefit:radioRefit?.stats(),blenderMarketDistribution:marketDistribution?.stats(), blenderClinicFitout:clinicFitout?.stats(), blenderTransitControl:transitControl.stats(), blenderVaultRacks:vaultRacks?.stats(), blenderDockFreight:dockFreight.stats(), blenderDockStock:dockStock?.stats(), depthPass:depthPass?.stats(), cc0Interior:cc0Interior?.stats, fps:fpsChapter?.stats(), neons:neons.stats(), details: details.stats(), livedIn: livedIn.stats(), life: life.stats(),clinic:clinic.stats(), authoredEquipment:{...equipment.stats}, dockControl:equipment.dockControl?.root.userData.controlState, worldEffects:worldFx.stats(), power: { ...power }, shelter: +shelter.toFixed(2), lights: pool.filter(s => s.fixture).length, doors: Object.fromEntries([...doors].map(([k, v]) => [k, +v.open.toFixed(2)])) }; }
  };
}
