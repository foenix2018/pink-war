import {a3Colliders,a3Walkable,formerA3Slab,A3_PAD_Y,A3_OPENING} from './m03-a3-landing.js';
import {URBAN_ALBEDO} from './urban-surface-palette.js';
import {M03_LOADING_FLOORS} from './m03-loading-ramp.js';
import {createM03Fracture} from './m03-fracture.js';
import {sectorPropOffset,AREAS,isDepotHull} from './m03bis-layout.js';
import {retiredDecoration,serviceRampHeight} from './m03bis-coherence.js';
import {cityWindowAtlas} from './m03bis-city.js';
import {findBakedNeonRuns} from './baked-neons.js';
import {createNeonFixtures} from './neon-fixtures.js';
import {createM03Cleanup} from './m03bis-cleanup.js';
// Mission 03 — the night Vesper sector of the visitor map, baked by tools/bake-m03-vesper.mjs (quads quantised to the
// centimetre, one colour and one material index per quad) and rebuilt here for three.js: one mesh per material family,
// planar world UVs, CC0 surfaces, neon and lit windows emissive, sign atlas redrawn from the page's labels.
// Colliders and walkable surfaces (stairway, A3 deck) come from the same bake.
import { drawSignAtlas } from './signage.js';

// Material indices of the visitor renderer (vesper-level1-v7.html, MAT and V4_MAT).
export const MAT = Object.freeze({ CONCRETE: 0, METAL: 1, ROAD: 2, WINDOW: 3, PLANT: 4, PINK: 5, CYAN: 6, AMBER: 7, SOIL: 8, WET: 9, WHITE: 10, RIFT: 11, RED: 12, BRICK: 13, FABRIC: 14, HOLO: 15, CERAMIC: 16, SIGN: 30 });
export const EMISSIVE = new Set([MAT.PINK, MAT.CYAN, MAT.AMBER, MAT.RIFT, MAT.RED, MAT.HOLO]);

// The visitor-map hues were presentation colours, not physical albedo.
const SURFACE_TINT = {
  [MAT.CONCRETE]: [.13, 1.02, 1, .95],
  [MAT.ROAD]: [.07, 1, 1, .995],
  [MAT.WET]: [.07, 1, 1, 1.01],
  [MAT.METAL]: [.46, .97, 1, 1.01],
  [MAT.BRICK]: [.55, 1.12, .95, .83],
};
export function gradeVesperSurface(mat, r, g, b) {
  const lum = .2126 * r + .7152 * g + .0722 * b;
  if (mat === MAT.WINDOW) return [lum, lum, lum];
  const tint = SURFACE_TINT[mat];
  if (!tint) return [r, g, b]; // signage, safety colours, vegetation and emitters are not construction surfaces
  const [chroma, R, G, B] = tint;
  return [(lum + (r-lum)*chroma)*R, (lum + (g-lum)*chroma)*G, (lum + (b-lum)*chroma)*B];
}

export async function fetchSector(base = './assets/m03/') {
  const [meta, bin] = await Promise.all([fetch(base + 'vesper-sector.json').then(r => { if (!r.ok) throw new Error('vesper-sector.json ' + r.status); return r.json(); }),
    fetch(base + 'vesper-sector.bin').then(r => { if (!r.ok) throw new Error('vesper-sector.bin ' + r.status); return r.arrayBuffer(); })]);
  return decodeSector(meta, bin);
}
export function decodeSector(meta, bin) {
  const [o0, o1, o2, o3, o4, o5, o6, o7, o8] = meta.offsets, n = meta.quads, pn = meta.portalQuads, dn = meta.droneQuads;
  return { meta,
    world: { n, pos: new Int16Array(bin, o0, n * 12), col: new Uint8Array(bin, o1, n * 3), mat: new Uint8Array(bin, o2, n) },
    portal: { n: pn, pos: new Int16Array(bin, o3, pn * 12), col: new Uint8Array(bin, o4, pn * 3), mat: new Uint8Array(bin, o5, pn) },
    drone: { n: dn, pos: new Int16Array(bin, o6, dn * 12), col: new Uint8Array(bin, o7, dn * 3), mat: new Uint8Array(bin, o8, dn) } };
}

// ---------- Collision and walkable surfaces (game-logic obstacle format) ----------
export function sectorObstacles(meta, extra = []) {
  const cleanup=createM03Cleanup(meta);
  const out = [...meta.colliders, ...(meta.physicalSolids || [])].filter(c=>!retiredDecoration(c)&&!isDepotHull(c)&&!cleanup.retiredSolid(c)&&!formerA3Slab(c)).map(c => ({ x: (c.x1 + c.x2) / 2 + sectorPropOffset(c).x, z: (c.z1 + c.z2) / 2 + sectorPropOffset(c).z, hx: (c.x2 - c.x1) / 2, hz: (c.z2 - c.z1) / 2, y: Math.max(0, c.y1), height: c.y2 - Math.max(0, c.y1),
    surface: [0,13,16].includes(c.mat) || c.label === 'barrière béton' ? 'concrete' : 'metal', sector: true, kind: c.label, stairBody: !!c.stairBody, walkableSurface: !!c.walkableSurface, blocksInteraction: c.source === 'page' || /paroi|dalle/.test(c.label),
    // Thin walls, barriers and posts keep a narrower margin in the machines' navigation grid (doorways stay open).
    navPad: Math.min(c.x2 - c.x1, c.z2 - c.z1) < 1.4 ? .7 : 1.3 }));
  return [...out, ...a3Colliders(), ...extra];
}
// Height of the walkable surfaces: the stairway rises towards −z, the decks are reached from the stairway.
export function sectorTraversal(meta, extraFloors = []) {
  const stairs = meta.stairs.map((s, k) => ({ id: 'escalier-' + k, ...s })), decks = meta.decks.map((d, k) => ({ id: 'pont-' + k, x1: d.x1, x2: d.x2, z1: d.z1, z2: d.z2, height: d.h }));
  const floors = [...decks, ...(meta.physicalFloors || []).filter(f=>!createM03Cleanup(meta).retiredFloor(f)), ...extraFloors, ...M03_LOADING_FLOORS];
  const onStair = (s, x, z) => x >= s.x1 && x <= s.x2 && z <= s.zStart && z >= s.zEnd;
  const stairHeight = (s, z) => {
    const f=Math.min(1,Math.max(0,(s.zStart-z)/(s.zStart-s.zEnd)));
    // A small tapered transition joins the last tread to the new deck.
    const transition=s.id==='escalier-0'&&Math.abs(s.zEnd-A3_OPENING.z1)<.01
      ?(A3_PAD_Y-s.height)*Math.max(0,Math.min(1,(s.zEnd+.61-z)/.61)):0;
    return s.height*f+transition;
  };
  const onFloor = (f, x, z) => x >= f.x1 && x <= f.x2 && z >= f.z1 && z <= f.z2 && a3Walkable(f,x,z);
  const rampHeight = (f, x, z) => f.ramp ? f.from + (f.to - f.from) * Math.min(1, Math.max(0, f.ramp === 'x' ? (x - f.x1) / (f.x2 - f.x1) : (z - f.z1) / (f.z2 - f.z1))) : f.height;
  return {
    maxMoveStep: .12,
    routes: stairs.map(s => ({ id: s.id, x: (s.x1 + s.x2) / 2, halfWidth: (s.x2 - s.x1) / 2, bottomZ: s.zStart, topZ: s.zEnd, height: s.height, base: 0 })), lifts: [],
    surfaces(x, z) { const h=serviceRampHeight(x,z);return [...floors.filter(f => onFloor(f, x, z)).map(f => ({ id: f.id, height: rampHeight(f, x, z), ...(f.surface?{surface:f.surface}:{}) })), ...stairs.filter(s => onStair(s, x, z)).map(s => ({ id: s.id, height: stairHeight(s, z) })),...(h===null?[]:[{id:'bretelle-est',height:h}])]; },
    height(x, z, time = 0, max = Infinity) {
      let h = 0;
      for (const f of floors) if (onFloor(f, x, z)) { const v = rampHeight(f, x, z); if (v <= max + .01) h = Math.max(h, v); }
      for (const s of stairs) if (onStair(s, x, z)) { const v = stairHeight(s, z); if (v <= max + .01) h = Math.max(h, v); }
      const road=serviceRampHeight(x,z);if(road!==null&&road<=max+.01)h=Math.max(h,road);
      return h;
    },
    routeForSurface(id) { return id && (id.startsWith('escalier') || id.startsWith('pont')) ? 'escalier-0' : null; }
  };
}

// ---------- Rendering ----------
function canvasTexture(T, w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
// The visitor page's sign atlas (16 slots), redrawn in the shared Vesper signage style (signage.js).
function signAtlas(T, labels) { return canvasTexture(T, 1024, 1024, g => drawSignAtlas(g, labels)); }
// Lit windows at night retain their brightness variation with neutral white interiors.
// Window bays of the baked facades: the detailed city atlas (frames, mullions, blinds, lit interiors).
function windowTextures(T, low = false) { return cityWindowAtlas(T, low ? 512 : 1024); }

export function createSectorMeshes(T, sector, { quality = 'normal', tile = {}, webgpu = false, drop = null } = {}) {
  const low = quality === 'low', group = new T.Group(); group.name = 'M03 / Vesper, secteur 03 (carte de visite cuite)';
  const loader = new T.TextureLoader(), textures = new Map();
  const tex = (url, srgb = true) => {
    if (textures.has(url)) return textures.get(url);
    const t = loader.load(url, () => {}, undefined, () => {}); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = low ? 2 : 6; if (srgb) t.colorSpace = T.SRGBColorSpace;
    textures.set(url, t); return t;
  };
  const cc = name => './assets/cc0/' + name, l9 = (name, ch) => `./assets/ligne9/l9-${name}_${ch}_512.jpg`;
  const win = windowTextures(T, low), signs = signAtlas(T, sector.meta.signLabels || []);
  // WebGPU outside Performance: the same surfaces, physically richer (a lacquer on metal and paint, rain on the road,
  // glazed windows and tiles, a fibre sheen on cloth). WebGL and Performance keep the standard material.
  const rich = webgpu && !low;
  const scanRes=low?'512':'1k';
  // Relief maps (normal + roughness) only on the rich tier: the flat baked faces get grain, joints and wear.
  const relief = (nor, rough, scale = .6) => rich ? { normalMap: tex(nor, false), roughnessMap: rough ? tex(rough, false) : null, normalScale: new T.Vector2(scale, scale) } : {};
  const std = (o, phys = null) => { const base = { vertexColors: true, roughness: .85, metalness: .05, ...o };
    if (!rich || !phys) return new T.MeshStandardMaterial(base);
    const m = new T.MeshPhysicalMaterial({ ...base, ...phys }); m.userData.webgpuPhysical = true; return m; };
  // Vertex colours of the visitor page are a paint tint; textures carry the surface. Tile = metres per texture repeat.
  const FAMILY = {
    [MAT.CONCRETE]: { m: std({ map: tex(l9('concrete_wall_006','diff')), roughness: .92, ...relief(l9('concrete_wall_006', 'nor'), l9('concrete_wall_006', 'rough'), .7) }), tile: 3.2, lift: 1.9 },
    [MAT.METAL]: { m: std({ map: tex(l9('metal_plate','diff')), roughness: .42, metalness: .62, normalMap: low ? null : tex(l9('metal_plate', 'nor'), false), ...(rich ? { roughnessMap: tex(l9('metal_plate', 'rough'), false) } : {}) }, { clearcoat: .3, clearcoatRoughness: .35 }), tile: 2.4, lift: 1.8 },
    [MAT.ROAD]: { m: std({ map: tex('./assets/'+URBAN_ALBEDO.asphalt), roughness: .67, metalness: .025, ...relief(cc('asphalt_03_normal_'+scanRes+'.jpg'), cc('asphalt_03_rough_'+scanRes+'.jpg'), .55) }, { clearcoat: .30, clearcoatRoughness: .35 }), tile: 4, lift: 2.2 },
    [MAT.WINDOW]: { m: std({ map: win.color, emissiveMap: win.emissive, emissive: 0xffffff, emissiveIntensity: .82, roughness: .29, metalness: .55 }, { clearcoat: .8, clearcoatRoughness: .08 }), tile: 5.6, lift: 1.4 },
    [MAT.PLANT]: { m: std({ roughness: 1, metalness: 0 }), tile: 2, lift: 1.25 },
    [MAT.SOIL]: { m: std({ roughness: 1, metalness:0 }), tile: 2.5, lift: 1.5 },
    [MAT.WET]: { m: std({ map: tex('./assets/'+URBAN_ALBEDO.asphalt), roughness: .34, metalness: .025, ...relief(cc('asphalt_03_normal_'+scanRes+'.jpg'), null, .3) }, { clearcoat: .66, clearcoatRoughness: .23 }), tile: 3, lift: 1.6 },
    [MAT.WHITE]: { m: std({ map: tex(cc('vesper-paint_diff_512.jpg')), roughness: .6, ...relief(cc('rusty_painted_metal_normal_512.jpg'), null, .35) }, { clearcoat: .35, clearcoatRoughness: .4 }), tile: 2, lift: 1.35 },
    [MAT.BRICK]: { m: std({ map: tex(cc('m01-brick-diff_512.jpg')), normalMap: low ? null : tex(cc('m01-brick-normal_512.jpg'), false), roughness: .9 }), tile: 2.2, lift: 2.1 },
    [MAT.FABRIC]: { m: std({ roughness: 1, side: T.DoubleSide }, { sheen: 1, sheenRoughness: .7, sheenColor: 0xbfc6cc }), tile: 1, lift: 1.4 },
    [MAT.CERAMIC]: { m: std({ map: tex(l9('long_white_tiles', 'diff')), roughness: .35, ...relief(l9('long_white_tiles', 'nor'), l9('long_white_tiles', 'rough'), .6) }, { clearcoat: .6, clearcoatRoughness: .15 }), tile: 1.6, lift: 1.5 },
    [MAT.SIGN]: { m: new T.MeshBasicMaterial({ map: signs, toneMapped: false }), tile: 1, lift: 1, signs: true }
  };
  const neon = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const indoorGlass=new T.MeshStandardMaterial({color:0x585858,vertexColors:true,metalness:.15,roughness:.28});
  const interiorPanel=q=>{const p=sector.world.pos,b=q*12,x=(p[b]+p[b+3]+p[b+6]+p[b+9])*sector.meta.scale/4,z=(p[b+2]+p[b+5]+p[b+8]+p[b+11])*sector.meta.scale/4,y=(p[b+1]+p[b+4]+p[b+7]+p[b+10])*sector.meta.scale/4;return AREAS.some(a=>a.roof&&x>=a.x1&&x<=a.x2&&z>=a.z1&&z<=a.z2&&y<a.roof);};
  const stats = { quads: 0, meshes: 0, emissiveQuads: 0 };
  const signUv = new Map((sector.meta.signs || []).map(([i, u0, v0, u1, v1]) => [i, [u0, v0, u1, v1]]));

  const tubes=createNeonFixtures(T,group,{low,distantThreshold:Infinity});
  const replaced=new Set();
  for(const [id,color] of [[MAT.PINK,0xff4fa1],[MAT.CYAN,0x5fe0f0],[MAT.AMBER,0xffb35c],[MAT.RED,0xff2f45]]){
    const ids=[],faces=[],src=sector.world;
    for(let i=0;i<src.n;i++)if(src.mat[i]===id&&!drop?.has(i)){ids.push(i);faces.push([0,1,2,3].map(v=>[0,1,2].map(a=>src.pos[i*12+v*3+a]*sector.meta.scale)));}
    for(const run of findBakedNeonRuns(faces)){
      const [rx,ry,rz]=run.position,[sx,sy,sz]=run.size;
      const off=sectorPropOffset({x1:rx-sx/2,x2:rx+sx/2,y1:ry-sy/2,y2:ry+sy/2,z1:rz-sz/2,z2:rz+sz/2});
      tubes.bar(run.size,[rx+off.x,ry,rz+off.z],[0,0,0],color);
      for(const i of run.indices)replaced.add(ids[i]);
    }
  }
  tubes.build();stats.neons=tubes.stats();

  function build(src, filter, material, { tile: t = 2, lift = 1, emissive = false, signsUv = false, dropEvery = 0 }) {
    const idx = []; for (let i = 0; i < src.n; i++) if (!(src===sector.world&&(replaced.has(i)||drop?.has(i))) && filter(src.mat[i],i) && !(dropEvery && i % dropEvery === 0)) idx.push(i);
    if (!idx.length) return null;
    const P = new Float32Array(idx.length * 12), N = new Float32Array(idx.length * 12), C = new Float32Array(idx.length * 12), U = new Float32Array(idx.length * 8), I = new Uint32Array(idx.length * 6);
    const s = sector.meta.scale;
    idx.forEach((q, k) => {
      const p = src.pos, b = q * 12;
      const ax = p[b], ay = p[b + 1], az = p[b + 2], ux = p[b + 3] - ax, uy = p[b + 4] - ay, uz = p[b + 5] - az, vx = p[b + 6] - ax, vy = p[b + 7] - ay, vz = p[b + 8] - az;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const len = Math.hypot(nx, ny, nz) || 1; nx /= len; ny /= len; nz /= len;
      const [cr,cg,cb] = gradeVesperSurface(src.mat[q], src.col[q*3]/255*lift, src.col[q*3+1]/255*lift, src.col[q*3+2]/255*lift);
      const off = src===sector.world?sectorFaceOffset(src,q,s):{x:0,z:0};
      for (let v = 0; v < 4; v++) {
        const x = p[b + v * 3] * s + off.x, y = p[b + v * 3 + 1] * s, z = p[b + v * 3 + 2] * s + off.z, o = k * 12 + v * 3;
        P[o] = x; P[o + 1] = y; P[o + 2] = z; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz; C[o] = Math.min(1, cr); C[o + 1] = Math.min(1, cg); C[o + 2] = Math.min(1, cb);
        const uvo = k * 8 + v * 2;
        if (signsUv) { const r = signUv.get(q) || [0, 0, 1, 1]; U[uvo] = v === 1 || v === 2 ? r[2] : r[0]; U[uvo + 1] = 1 - (v >= 2 ? r[3] : r[1]); }
        else if (Math.abs(ny) > .65) { U[uvo] = x / t; U[uvo + 1] = z / t; }
        else if (Math.abs(nz) > .6) { U[uvo] = x / t; U[uvo + 1] = y / t; }
        else { U[uvo] = z / t; U[uvo + 1] = y / t; }
      }
      const base = k * 4; I.set([base, base + 1, base + 2, base, base + 2, base + 3], k * 6);
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('normal', new T.BufferAttribute(N, 3));
    geo.setAttribute('color', new T.BufferAttribute(C, 3)); geo.setAttribute('uv', new T.BufferAttribute(U, 2)); geo.setIndex(new T.BufferAttribute(I, 1));
    geo.computeBoundingSphere();
    const mesh = new T.Mesh(geo, material); mesh.matrixAutoUpdate = false; mesh.updateMatrix(); mesh.receiveShadow = !emissive; mesh.castShadow = false;
    group.add(mesh); stats.meshes++; stats.quads += idx.length; if (emissive) stats.emissiveQuads += idx.length; return mesh;
  }
  for (const [m, f] of Object.entries(FAMILY)) build(sector.world, (x,q) => x === +m&&(+m!==MAT.WINDOW||!interiorPanel(q)), f.m, { tile: f.tile, lift: f.lift, signsUv: f.signs, dropEvery: low && +m === MAT.PLANT ? 3 : 0 });
  const panels=build(sector.world,(m,q)=>m===MAT.WINDOW&&interiorPanel(q),indoorGlass,{lift:1.4});if(panels)panels.name='vitres et écrans éteints des intérieurs';
  // Neon tubes, signs and holograms: unlit, slightly brightened so they read as light sources.
  const neonMesh = build(sector.world, x => EMISSIVE.has(x), neon, { lift: 1.45, emissive: true });
  const fracture=createM03Fracture(T,low),portal=fracture.root;
  portal.position.set(sector.meta.portal.x,sector.meta.portal.y,sector.meta.portal.z);group.add(portal);
  const rebuildInto = (parent, src) => { const before = group.children.length; build(src, x => !EMISSIVE.has(x), FAMILY[MAT.METAL].m, { lift: 1.6 }); build(src, x => EMISSIVE.has(x), neon, { lift: 1.6, emissive: true });
    for (const child of group.children.slice(before)) { group.remove(child); parent.add(child); } };
  // Drones of the visitor page circle over the avenue.
  const droneTemplate = new T.Group(); rebuildInto(droneTemplate, sector.drone);
  const drones = (sector.meta.drones || []).slice(0, low ? 4 : 7).map(d => { const o = droneTemplate.clone(); group.add(o); return { o, ...d }; });
  return { group, stats, neonMesh, portal, drones, FAMILY,
    update(t) {
      fracture.update(t);
      for (const d of drones) d.o.position.set(d.x + Math.sin(t * .65 + d.phase) * d.r, d.y + Math.sin(t * 2 + d.phase) * .35, d.z + Math.cos(t * .65 + d.phase) * d.r);
    } };
}

// Points along neon geometry, for light halos and the light pool: centres of large emissive quads.
export function neonSpots(sector, { minArea = .35, max = 220,drop=null } = {}) {
  const out = [], s = sector.meta.scale, src = sector.world;
  for (let q = 0; q < src.n; q++) {
    if (!EMISSIVE.has(src.mat[q])||drop?.has(q)) continue;
    const b = q * 12, p = src.pos;
    const ux = (p[b + 3] - p[b]) * s, uy = (p[b + 4] - p[b + 1]) * s, uz = (p[b + 5] - p[b + 2]) * s, vx = (p[b + 6] - p[b]) * s, vy = (p[b + 7] - p[b + 1]) * s, vz = (p[b + 8] - p[b + 2]) * s;
    const area = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); if (area < minArea) continue;
    const off=sectorFaceOffset(src,q,s);
    const x = (p[b] + p[b + 6]) / 2 * s+off.x, y = (p[b + 1] + p[b + 7]) / 2 * s, z = (p[b + 2] + p[b + 8]) / 2 * s+off.z;
    if (out.some(o => Math.hypot(o.x - x, o.y - y, o.z - z) < 4)) continue;
    out.push({ x, y, z, area, r: src.col[q * 3] / 255, g: src.col[q * 3 + 1] / 255, b: src.col[q * 3 + 2] / 255, mat: src.mat[q] });
  }
  return out.sort((a, b) => b.area - a.area).slice(0, max);
}

// Move complete small faces of the sign/lamp/bench cluster together with its hull.
export function sectorFaceOffset(src,q,s){
 const c={x1:Infinity,x2:-Infinity,y1:Infinity,y2:-Infinity,z1:Infinity,z2:-Infinity};
 for(let v=0;v<4;v++)for(const[a,k]of [['x',0],['y',1],['z',2]]){const n=src.pos[q*12+v*3+k]*s;c[a+'1']=Math.min(c[a+'1'],n);c[a+'2']=Math.max(c[a+'2'],n);}
 return sectorPropOffset(c);
}
