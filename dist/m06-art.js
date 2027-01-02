import {createM06AssetQueue} from './m06-asset-queue.js?v=87';
import {createBraise} from './m06-braise.js?v=mobile-2';
import {prepareM06Tail} from './m06-tail-authored.js?v=1';
import {prepareM06Exterior} from './m06-exterior-authored.js?v=1';
import {prepareM06Finish} from './m06-finish-authored.js?v=1';
import {prepareM06Residual} from './m06-residual-authored.js?v=1';
import {prepareM06Fixtures} from './m06-fixtures-authored.js?v=1';
import {prepareM06Architecture} from './m06-architecture-authored.js?v=1';
import {prepareM06IndustrialAuthored} from './m06-industrial-authored.js?v=1';
import {prepareM06NarrativeProps} from './m06-narrative-props.js?v=1';
import {prepareM06Equipment} from './m06-foundry-equipment.js?v=1';
import {createFoundryHF} from './m06-hf-materials.js?v=2';
import {loadM06CraneTrolley} from './m06-crane-trolley.js?v=124-pweis1';
import {loadM06SlagBasin} from './m06-slag-basin.js?v=123';
import {loadM06HotPlant} from './m06-hot-plant.js?v=122';
import {paintMolten} from './m06-molten-look.js?v=122';
import {loadM06CoreBack} from './m06-core-back.js?v=121';
import {loadM06HeartCore} from './m06-heart-core.js?v=120';
import {loadM06HeartLane} from './m06-heart-lane.js?v=119';
import {loadM06HeartEntry} from './m06-heart-entry.js?v=118';
import {loadM06KimCab} from './m06-kim-cab.js?v=117';
import {loadM06KimAccess} from './m06-kim-access.js?v=116b';
import {loadM06ChainConveyor} from './m06-chain-conveyor.js?v=115';
import {loadM06ChainParts,m06ChainRackIndex,CHAIN_RACK_LIGHTS} from './m06-chain-parts.js?v=114';
import {loadM06ChainAccess} from './m06-chain-access.js?v=113';
import {loadM06VarenneControl} from './m06-varenne-control.js?v=112';
import {loadM06VarenneAccess} from './m06-varenne-access.js?v=111';
import {loadM06CastingEntry,CASTING_ENTRY_LIGHTS} from './m06-casting-entry.js?v=110';
import {loadM06YardFreight} from './m06-yard-freight.js?v=109';
import {loadM06YardLogistics} from './m06-yard-logistics.js?v=108';
import {loadM06ServiceLink} from './m06-service-link.js?v=107';
import {loadScrapYard} from './m06-scrap-blender.js?v=exterieur-99';
import {Assembly,matrix} from './geo.js';
import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
import {midRailParts,midFenceParts,paintChainLinkMask} from './mid-campaign-cover-shapes.js';
import {attachServerCableLooms} from './server-cable-looms.js';
import * as CABLE_LAYOUT from './m06-layout.js?v=foundry-sols-v5-veille-1-pweis1-braise-1';
import {FOUNDRY_OBJECT_EDITS,SHOP_ROLES,createFoundryRoomObjects} from './m06-room-objects.js';
import {createLocalAtmosphere} from './local-atmosphere-fx.js';
import {attachM06CastingLadle} from './m06-casting-ladle.js?v=122';
import {renderM06ServiceFlanks} from './m06-service-flanks.js';
import {renderM06FoundryAnnexes} from './m06-foundry-annexes.js';
import {renderM06FoundryEnvelope} from './m06-foundry-envelope.js';
import {createM06N08Archive} from './m06-n08-archive.js?v=narrative-lot2';
import {applyExteriorAtmosphere} from './campaign-exterior-profiles.js?v=1';
import {buildM06CastingShell,m06HotMetalVertex} from './m06-hot-metal.js';
import {createM06Assembly, approachMachine, conveyorTarget,assemblyMotion} from './m06-assembly.js?v=blender-industrial-lot4-pweis1';
import {createM06FoundryDepth} from './m06-foundry-depth.js?v=blender-100';
import {finishM06Floors,SCRAP_ACCESS_SECTIONS} from './m06-floor-finish.js?v=120';
import {renderMidChapter} from './mid-chapter-spaces.js';
import {createObjectiveStation} from './physical-objectives.js';
import {installWallFinish} from './architecture-finish.js';
import {createCargoContainer} from './m03-industrial-models.js';
import { createChapterHorizon, extendPaving } from './chapter-horizon.js?v=massifs-campagne-1';
import {directionToSun,mountDaylightBays,planFoundryDaylight} from './campaign-aperture-daylight.js';
import {createPhotoResponse} from './world-material-response.js';
import {createFPSChapter} from './m06-fps-environments.js?v=1';
import {createElectricPortal,PORTAL_CLOSE_SECONDS} from './electric-portal.js';
import {createFloorRampHardware} from './stair-hardware.js';
import {createIndustrialLightBatch} from './industrial-light.js?v=optique-1';
import {createIndustrialDoor} from './industrial-door.js?v=118';
import {createModernSwitch,switchVariant} from './modern-switch.js';
import {createLevelNeons} from './level-neons.js';
// CHAPITRE 06 dressing: the automated foundry of Vesper-Nord, late afternoon (the same day ends at sunset in the
// forest of chapter 07). Rail spur and arrival platform, the scrap yard of the civilian machines of 2089 (welding arms,
// site quadrupeds, farm drones: the P-0 prototypes of chapter 05), the gate, the casting hall (furnace, molten metal,
// ladles, the control booth), the heavy chain (Brutes on the line, robot arms, the crane deck), the core of the N-08,
// the loading dock. Palette: sooty brick and steel, molten orange, ORDRE red. Same building blocks as chapter 04
// (merged geometry with world UVs, instanced pieces, pooled point lights, doors, markers, portals, shared signage).
import { AREAS, DOORS, INTERACTIONS, OBJECTIVE_STATIONS, FLOORS, HEIGHTS, midChapterSpaces } from './m06-layout.js?v=foundry-sols-v5-veille-1-pweis1-braise-1';
import { createSignage } from './signage.js';
import { M06_THRESHOLD_PLATES } from './m06-threshold-plates.js';
import { m06RoofSpans, renderM06RoofTrim } from './m06-roof-spans.js';
import { createFunctionalProp } from './functional-props.js?v=voie-quai-v91';
import { softCube, splitPieces } from './soft-pieces.js';
import { loadFoundryModels, M06_BUNDLES, M06_YAW } from './m06-models.js';
import { createFoundryHorizon } from './m06-horizon.js?v=pylones-106';
import { buildDressing } from './m06-dressing.js?v=industrial-lot3';

const TAU = Math.PI * 2;
const seeded = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
function canvasTexture(T, w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

export function createM06Art(T, scene, { quality = 'normal', webgpu=false, compactFixtures=false, onPortalClose=()=>{}, accent = 0xff6fb4 } = {}) {
  const low = quality === 'low', rng = seeded(606);
  const root = new T.Group(); root.name = 'M06 / Le Cœur d’Acier'; scene.add(root);
  const coolantFX=createLocalAtmosphere(T,root,[
   {kind:'steam',label:'Vapeur du circuit de refroidissement',at:[-24,2.69,13.43],wind:[1.55,.53],size:1.28,count:4,opacity:.46},
   {kind:'smoke',label:'Panache au-dessus de la tête du four',at:[-12,10.45,4.52],wind:[2.0,2.1],rise:2.55,size:2.38,count:3,opacity:.39},
   {kind:'flame',label:'Languettes chaudes dans la bouche du four',at:[-12,3.10,7.83],size:.68,spread:.56,count:3,opacity:.81}
  ],{low});
  let fpsChapter=null,blenderYard=null;
  const insideYard=o=>o.x<-30&&o.z>=30&&o.z<=96;
  const yardFence=o=>o.look==='fence'&&(insideYard(o)||Math.abs(o.x+30)<.01&&o.z>66);
  const animated = [], stats = { meshes: 0, instances: 0, lights: 0 };
  const add = (o, parent = root) => { parent.add(o); stats.meshes++; return o; };

  // ---------- Late afternoon: low sun through smoke, sooty haze ----------
  scene.background = new T.Color(0x252b38);
  scene.fog = new T.FogExp2(0x4d4650, low ? .0043 : .0035);applyExteriorAtmosphere(T,scene,6); // light haze: the skyline and the ridges beyond the fence stay readable
  const sky = new T.HemisphereLight(0xaebfdb, 0x38251d, 1.1); scene.add(sky);
  const sun = new T.DirectionalLight(0xffd2a9, 2.1); sun.position.set(-70, 45, 40); scene.add(sun);
  stats.horizon=createChapterHorizon(T,scene,{chapter:6,low,webgpu}).stats();
  let horizon = null; try { horizon = createFoundryHorizon(T, { scene: root, low:low||compactFixtures, sun: [sun.position.x, sun.position.y, sun.position.z] }); } catch (error) { console.warn('M06 / horizon simplifié', error); }

  const foundryDepth=createM06FoundryDepth(T,scene,horizon);

  // ---------- Materials ----------
  const loader = new T.TextureLoader(),photo=createPhotoResponse(T,{low}),hfPhoto=createFoundryHF(T,{loader,low});
  const tex = (url, srgb = true) => { const t = loader.load(url); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = low ? 2 : 6; return t; };
  const L9 = n => `./assets/ligne9/l9-${n}_diff_512.jpg`, CC = n => `./assets/cc0/${n}_diff_512.jpg`;
  const std = (color, roughness = .6, metalness = .2, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const tiled = (url, color, roughness, metalness, tile, extra = {}) => { const m = std(color, roughness, metalness, { map: tex(url), ...extra }); m.userData.tile = tile; return photo.bind(m,url); };
  const glow = color => new T.MeshBasicMaterial({ color, toneMapped: false });
  const additive = (color, opacity = .6) => new T.MeshBasicMaterial({ color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  const M = {
    brick: tiled('./assets/cc0/m01-brick-diff_512.jpg', 0x9c8074, .94, 0, 2.5), concrete: tiled(L9('concrete_wall_006'), 0x7d7670, .9, .02, 3), slab: tiled(CC('concrete_floor'), 0x6e6862, .88, .05, 3),
    asphalt: tiled('./assets/cc0/asphalt_03_diff_'+(low?'512':'1k')+'.jpg',0x77716b,.65,.025,4), plate: tiled(L9('metal_plate'), 0x7a7470, .5, .65, 2), grid: tiled(L9('rusty_metal_grid'), 0x8c7a6a, .55, .55, 1.5),
    shutter: tiled(L9('rusted_shutter'), 0x9a8270, .6, .4, 3), antiSkid: tiled(L9('anti_skid_tiles'), 0x6a6460, .75, .2, 2), corrugated: tiled(CC('corrugated_iron'), 0x7a6a5a, .5, .55, 2),
    steel: tiled(L9('metal_plate'),0x8a8a8a,.52,.7,2),
    soot: std(0x1c1816, .85, .3), yellow: std(0xd9a21e, .55, .2), dark: std(0x181614, .55, .6), black: std(0x0b0a09, .6, .3), white: std(0xbdb6ac, .5, .2), rust: tiled(L9('green_metal_rust'),0x917159,.87,.32,1.8),
    graphite: std(0x3a3f45, .55, .7), aegis: std(0x55616a, .6, .4), glass: std(0x9a8a7a, .1, .5, { transparent: true, opacity: .25 }),
    molten: glow(0xff8a2a), moltenHot: glow(0xffd27a), ledRed: glow(0xff3328), ledYellow: glow(0xffc23a), ledWhite: glow(0xfff0d8), ledBlue: glow(0x4aa8ff), ledMagenta: glow(0xff3fb4), screen: glow(0xc04a2a)
  };

  // Foundry-specific oxidised shell, refractory brick and hot-metal texture.
  M.oxidised=tiled(CC('rusty_painted_metal'),0x66544b,.86,.46,2.1);
  M.refractory=tiled('./assets/cc0/m01-brick-diff_512.jpg',0x9b8270,.98,0,1.4);
  // Brick scan has a dedicated Quaternius normal, not a concrete relief alias.
  const brickNormal=tex('./assets/cc0/m01-brick-normal_512.jpg',false);
  if(!low)for(const m of [M.brick,M.refractory]){m.normalMap=brickNormal;m.normalScale.set(.38,.38);}
  M.enamel=std(0x723a53,.49,.45);M.grease=std(0x27282b,.31,.58);
  const hotTex=canvasTexture(T,low?128:256,low?256:512,(c,w,h)=>paintMolten(c,w,h,'strip'));
  hotTex.wrapS=hotTex.wrapT=T.RepeatWrapping;hotTex.repeat.set(1,1.4);
  M.hotFlow=new T.MeshBasicMaterial({map:hotTex,color:0xffffff,toneMapped:false,side:T.DoubleSide});
  const bowlTex=canvasTexture(T,low?128:256,low?128:256,(c,w,h)=>paintMolten(c,w,h,'bowl'));
  M.hotBowl=new T.MeshBasicMaterial({map:bowlTex,color:0xffffff,toneMapped:false,side:T.DoubleSide});
  M.walkSlab=tiled(CC('concrete_floor'),0x9d9790,.86,.025,2.8);
  M.wornFloor=tiled(CC('concrete_floor'),0x625d58,.96,.04,2.5);
  M.ballast=std(0x9a8b76,1,0,{name:'Ballast photographique'});M.ballast.userData.tile=2;
  M.refractoryFloor=tiled('./assets/cc0/m01-brick-diff_512.jpg',0x93786b,.97,0,1.66);
  M.seal=std(0x282e30,.9,.20);M.servicePaint=std(0xbd903a,.96,.02);
  // The park borrows scans already in the scene. The size of the grain
  // differs from the clean hall floor, and only the press uses weathered ochre.
  M.scrapBallast=M.ballast.clone();M.scrapBallast.color.setHex(0x7e7b72);M.scrapBallast.userData.tile=1.38;
  M.scrapLane=M.wornFloor.clone();M.scrapLane.color.setHex(0x747e88);M.scrapLane.userData.tile=2.35;
  // Weathered exterior objects borrow existing scans; no extra texture downloads.
  M.scrapBlue=M.oxidised.clone();M.scrapBlue.color.setHex(0x758c9b);M.scrapBlue.roughness=.66;
  M.scrapRed=M.oxidised.clone();M.scrapRed.color.setHex(0xa34b38);M.scrapRed.roughness=.75;
  M.scrapGrey=M.plate.clone();M.scrapGrey.color.setHex(0x8c9798);M.scrapGrey.roughness=.74;
  M.rubberSalvage=std(0x31343a,.93,0,{name:'Caoutchouc de récupération'});
  M.scrapGlass=std(0x9ab8c3,.3,.2,{transparent:true,opacity:.43,side:T.DoubleSide});
  if(low)M.scrapGrey=M.plate;
  const foundryConcreteRelief=tex(CC('concrete_floor').replace('_diff_','_normal_'),false);
  for(const [m,strength] of [[M.scrapLane,.68]]){
    m.normalMap=foundryConcreteRelief;m.normalScale.set(strength,strength);
  }
  M.pressPaint=std(0xc69e42,.83,.24,{name:'Presse / acier jaune patiné'});
  M.pressPaint.userData.tile=1.4;
  hfPhoto.bind('ballast',[{material:M.ballast,normal:.70},{material:M.scrapBallast,normal:.62}]);
  hfPhoto.bind('press',[{material:M.pressPaint,normal:.48}]);
  const neons=createLevelNeons(T,root,{low,floorHeights:[0,...FLOORS.map(f=>f.height).filter(Number.isFinite)],metal:M.steel,back:M.dark,materials:Object.entries(M).filter(([name])=>name.startsWith('led')).map(([,m])=>m)});

  // ---------- Merged geometry with world UVs ----------
  const geos = new Map();
  const bucket = m => { if (!geos.has(m)) geos.set(m, { p: [], n: [], u: [], i: [] }); return geos.get(m); };
  function quad(m, o, U, V, triangle=false, reverse=false) {
    if(architectureKit?.intercept('quad',m,[...o,...U,...V,+triangle,+reverse],()=>quad(m,o,U,V,triangle,reverse)))return;
    if(reverse)[U,V]=[V,U];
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
  const piece = (m, x, y, z, sx, sy, sz, ry = 0) => { if(neons.box(m,[sx,sy,sz],[x,y+sy/2,z],[0,ry,0]))return; if(architectureKit?.intercept('piece',m,[x,y,z,sx,sy,sz,ry],()=>piece(m,x,y,z,sx,sy,sz,ry)))return; if (!pieces.has(m)) pieces.set(m, []); pieces.get(m).push([x, y, z, sx, sy, sz, ry]); };
  // Thick pieces get rounded edges (soft-pieces.js); thin strips, rails and LEDs stay plain.
  const softSplit = all => { const { soft, plain } = splitPieces(all); return [[softCube(T), soft], [cube, plain]].filter(([, l]) => l.length); };
  function flushPieces() {
    const mat = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
    for (const [m, all] of pieces) for (const [geo, list] of softSplit(all)) { const mesh = new T.InstancedMesh(geo, m, list.length); list.forEach(([x, y, z, sx, sy, sz, ry], i) => mesh.setMatrixAt(i, mat.compose(p.set(x, y + sy / 2, z), q.setFromEuler(e.set(0, ry, 0)), s.set(sx, sy, sz))));
      mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); mesh.receiveShadow = true;mesh.userData.m06FixedBatch=true;add(mesh); stats.instances += list.length; }
    pieces.clear();
  }
  const braceBatches=new Map(),braceCube=new T.BoxGeometry(1,1,1);
  function brace(m,a,b,width=.20,depth=width){if(architectureKit?.intercept('brace',m,[...a,...b,width,depth],()=>brace(m,a,b,width,depth)))return;const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),len=v.length();if(len<.01)return;const matrix=new T.Matrix4().compose(A.add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()),new T.Vector3(width,len,depth));if(!braceBatches.has(m))braceBatches.set(m,[]);braceBatches.get(m).push(matrix);}
  function flushBraces(){for(const [m,list] of braceBatches){const o=new T.InstancedMesh(braceCube,m,list.length);list.forEach((v,i)=>o.setMatrixAt(i,v));o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;o.userData.m06FixedBatch=true;add(o);stats.instances+=list.length;}braceBatches.clear();}
  const cylinder = (m, x, y, z, r, h, { segments = 20, r2 = r, axis = 'y' } = {}) => { const c = new T.Mesh(new T.CylinderGeometry(r2, r, h, segments), m); c.position.set(x, y, z); if (axis === 'x') c.rotation.z = Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2; return add(c); };

  // ---------- Grounds, roofs (skylights broken: light shafts come through) ----------
  const FLOOR = { voie: M.asphalt, ferraille: M.asphalt, coulee: M.slab, chaine: M.antiSkid, coeur: M.plate, quai: M.slab, cabine: M.grid };
  const technical=createTechnicalFloorKit(T,root,{low});
  function buildGrounds() {
    const paving=extendPaving(T,M.asphalt,{radius:128,tile:M.asphalt.userData.tile,low,y:-.01,drop:.48});paving.name='M06 pavement périphérique';add(paving);
    for (const a of AREAS) {
      if(a.id==='ferraille'&&blenderYard)continue;
      if(a.id==='coeur')technical.add('coeur',a,{y:.009,details:false});
      else if (a.id !== 'cabine') floorRect(FLOOR[a.id] || M.slab, a.x1, a.x2, a.z1, a.z2, .006);
      for(const {from,to} of m06RoofSpans(a)){
        if(a.id==='cabine')box(M.corrugated,a.x1,a.x2,a.roof,a.roof+.08,from,to,{skip:[]});
        else ceilRect(M.corrugated,a.x1,a.x2,from,to,a.roof);

      }
      if(a.roof&&a.id!=='cabine')for(let x=a.x1+6;x<a.x2;x+=12)piece(M.rust,x,a.roof-1.2,(a.z1+a.z2)/2,.3,.3,a.z2-a.z1);
    }
    stats.foundryEnvelope=renderM06FoundryEnvelope({AREAS,M,quad,box,brace,low});
    stats.foundryAnnexes=renderM06FoundryAnnexes({areas:AREAS,M,quad,box});
    stats.serviceFlanks=renderM06ServiceFlanks({areas:AREAS,M,quad});
    stats.roofTrim=renderM06RoofTrim({AREAS,M,low,piece,floorRect});
    // Cast hall maintenance lanes, grating and worn hazard paint flush with the existing floor.
    for(const x of [-17.5,-6.5]){floorRect(M.grid,x-.44,x+.44,9.3,24,.012);for(let z=10;z<23;z+=2.4)piece(M.yellow,x,.015,z,.10,.006,1.15);}
    for(const x of [-26,35])for(let z=-13;z<62;z+=7){if(chainAccessLoaded&&x===35&&z===29)continue;piece(M.grease,x,.012,z,1.6,.004,2.2);piece(M.plate,x,.017,z,1.45,.008,1.8);for(const q of [-1,1])piece(M.dark,x+q*.56,.027,z,.11,.01,1.5);}
    stats.arrivalYard=buildArrivalYard();stats.gateFinish=finishFoundryGate();if(!blenderYard)stats.scrapAccess=finishScrapAccess();
    for (let z = -16; z < 62; z += 4) piece(M.yellow, 60, .008, z, .14, .004, 2), piece(M.yellow, 76, .008, z, .14, .004, 2);
    stats.floorFinish=finishM06Floors({M,floorRect,piece,low,skipScrap:!!blenderYard,heartLane:heartLaneLoaded,heartCore:heartCoreLoaded});
  }
  // Cosmetic only: no obstacle, raised threshold or new material/texture.
  function buildArrivalYard(){
    let sleepers=0,seats=0,joints=0,drains=0,slots=0,plates=0;
    floorRect(M.ballast,-29.7,39.6,95.87,99.62,.012);
    for(const z of [97,98.4]){
      // Web and foot share weathered steel; only the rolling face catches light.
      for(let x=-30;x<40;x+=10){
        const x2=Math.min(x+10-.019,40);
        box(M.oxidised,x,x2,.056,.076,z-.102,z+.102);
        box(M.oxidised,x,x2,.076,.137,z-.032,z+.032,{skip:['bottom','top']});
        box(M.steel,x,x2,.13,.159,z-.064,z+.064);
        if(x>-30){box(M.dark,x-.2,x+.2,.085,.133,z-.056,z+.056,{skip:['bottom']});joints++;}
      }
    }
    for(let i=0;i<56;i++){
      const x=-28+i*1.2;
      const offset=[-.04,.02,0,.03][i%4];
      box(i%5===1?M.wornFloor:M.walkSlab,x-.145,x+.145,.013,.055,96.45+offset,98.95+offset,{skip:['bottom']});sleepers++;
      for(const z of [97,98.4]){
        box(M.dark,x-.102,x+.102,.054,.072,z-.135,z+.135);
        for(const direction of [-1,1])box(M.oxidised,x-.045,x+.045,.069,.085,z+.126*direction-.019,z+.126*direction+.019);
        seats++;
      }
    }
    // Sectioned quay slab: the seams stop at the edge paint and do not cross the opening.
    const bands=[69.22,74.62,80.14,85.66,91.19];
    for(const z of bands.slice(1,-1))floorRect(M.seal,-24.86,37.86,z,z+.019,.015);
    for(let k=0;k<bands.length-1;k++)for(let x=-21+(k%2?3.5:0);x<37.8;x+=7)
      floorRect(M.seal,x,x+.019,bands[k],bands[k+1],.015);
    for(const x of [-21.8,-13.6,-5.7,4.2,12.85,23.1,33.85]){
      const z=91.82;
      floorRect(M.seal,x-.45,x+.45,z-.185,z+.185,.017);
      floorRect(M.grid,x-.415,x+.415,z-.145,z+.145,.02);
      for(let i=0;i<8;i++){const a=x-.357+i*.101;floorRect(M.seal,a,a+.022,z-.119,z+.119,.022);slots++;}
      drains++;
    }
    // Flush plates at the maintenance edge, not in the west breach or gate lane.
    for(const [x,z] of [[-21.75,90.68],[12.85,90.68],[33.85,90.68]]){
      floorRect(M.seal,x-.49,x+.49,z-.36,z+.36,.017);
      floorRect(M.plate,x-.46,x+.46,z-.33,z+.33,.02);
      for(const u of [-.36,.36])for(const v of [-.235,.235])floorRect(M.steel,x+u-.026,x+u+.026,z+v-.026,z+v+.026,.021);
      plates++;
    }
    return {sleepers,seats,joints,drains,slots,plates};
  }
  function finishScrapAccess(){
    // Flush service lane linked to the existing repair apron, threaded between scrap and barrels.
    const sections=SCRAP_ACCESS_SECTIONS;
    // Existing finish lies at 0.017: new painted seams and patches never collide.
    const tri=(m,[a,b,c],y)=>quad(m,[a[0],y,a[1]],[b[0]-a[0],0,b[1]-a[1]],[c[0]-a[0],0,c[1]-a[1]],true,(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0);
    for(const [a,b,c,d,e] of sections){tri(M.scrapLane,[a,b,c],.019);tri(M.scrapLane,[a,c,d],.019);if(e)tri(M.scrapLane,[a,d,e],.019);}
    // Two repairs have their own irregular edges, skidding traces and a darker expansion joint.
    for(const [x,z,r] of [[-34.4,83.37,1],[-45.1,83.95,.8],[-51.05,71.72,.42]]){
      const shape=[[-1.10,-.38],[-.32,-.62],[.77,-.47],[1.21,.08],[.43,.45],[-.91,.37]].map(([u,v])=>[x+u*r,z+v*r]);
      for(let j=1;j<shape.length-1;j++)tri(M.wornFloor,[shape[0],shape[j],shape[j+1]],.021);
    }
    for(const x of [-32.2,-37.4,-42.25,-46.69])floorRect(M.seal,x,x+.033,82.04,85.94,.022);
    for(const z of [82.098,85.81])for(const x of [-33.25,-39.8,-44.85])
      floorRect(M.servicePaint,x,x+1.23,z,z+.09,.023);
    // Paired collars attach to the existing end posts on the solid side of the fence.
    for(const z of [80.76,87.24]){
      box(M.wornFloor,-30.33,-29.67,.008,.17,z-.22,z+.22);
      box(M.oxidised,-30.20,-29.80,.16,.53,z-.114,z+.114);
      for(const y of [.205,.425])box(M.steel,-30.224,-29.777,y,y+.036,z-.129,z+.129);
    }
    for(const x of [-52.6,-53.4,-54.1]){
      floorRect(M.seal,x-.25,x+.25,67.48,67.91,.023);
      floorRect(M.grid,x-.219,x+.219,67.51,67.88,.025);
      for(const z of [67.57,67.65,67.73,67.80])floorRect(M.seal,x-.183,x+.183,z,z+.017,.027);
    }
    return {sections:sections.length,joints:4,postCollars:4,grilles:3};
  }
  function createPressKey(g){
    g.name='Presse / porte-clé de chantier';
    const a=new Assembly(), key=new T.Group();key.name='Clé de chantier';g.add(key);
    const block=(b,m,w,h,d,x,y,z)=>b.add(new T.BoxGeometry(w,h,d),m,matrix([x,y,z]),false);
    block(a,M.plate,.48,.08,.42,0,.045,0);
    for(const x of [-.146,.146]){
      block(a,M.oxidised,.065,.96,.08,x,.533,-.058);
      block(a,M.steel,.12,.038,.12,x,.111,-.055);
    }
    block(a,M.dark,.53,.071,.38,0,1.016,-.024);
    block(a,M.plate,.49,.024,.33,0,1.060,-.024);
    for(const x of [-.232,.232])block(a,M.oxidised,.025,.039,.327,x,1.077,-.024);
    block(a,M.dark,.25,.012,.16,0,1.075,-.022);
    a.build(g);
    const badge=new Assembly();
    block(badge,M.steel,.12,.016,.063,0,1.090,-.063);
    block(badge,M.yellow,.104,.024,.085,0,1.091,-.008);
    block(badge,M.dark,.065,.006,.048,0,1.105,-.009);
    block(badge,M.ledYellow,.041,.004,.013,0,1.110,.002);
    badge.build(key);
    return {setState(done){key.visible=!done;}};
  }
  function finishFoundryGate(){
    const d=DOORS.find(d=>d.id==='portail'),hw=d.width/2,z=d.fixed;
    // The rolling assembly, its rails, indicators and lintel sign retain their
    // own space; add only flush paving and details outboard of the guide.
    let seams=0,anchors=0,slots=0,guards=0;
    for(const [a,b] of [[z+.29,z+1.30],[z+1.30,z+2.42],[z+2.42,z+3.18]]){
      floorRect(M.scrapLane,-hw-.86,hw+.88,a,b,.023);
      floorRect(M.seal,-hw-.84,hw+.86,b-.018,b,.026);seams++;
    }
    floorRect(M.scrapLane,-hw+.01,hw-.01,z-.91,z-.17,.020);
    for(const x of [-1.47,.65,2.38]){
      floorRect(M.seal,x,x+.019,z+.32,z+3.14,.026);seams++;
    }
    for(const side of [-1,1]){
      const x=side*(hw+.58);
      function B(mat,u0,u1,y0,y1,z0,z1){
        const p=x+u0*side,q=x+u1*side;
        box(mat,Math.min(p,q),Math.max(p,q),y0,y1,z0,z1);
      }
      // Split backing plates stay on the masonry, away from sliding panels.
      B(M.oxidised,-.195,.25,.17,2.88,z+.17,z+.29);
      B(M.plate,-.195,.25,2.92,5.75,z+.17,z+.29);
      B(M.steel,-.19,.25,.19,.28,z+.29,z+.35);
      B(M.steel,-.19,.25,2.78,2.87,z+.29,z+.35);
      B(M.steel,-.19,.25,5.64,5.73,z+.29,z+.35);
      for(const y of [.37,1.53,2.66,3.14,4.52,5.5]){
        for(const u of [-.135,.19]){
          B(M.dark,u-.028,u+.028,y,y+.056,z+.29,z+.327);anchors++;
        }
      }
      // Angled striker markings and a flush catchment strip guide the feet.
      B(M.oxidised,-.17,.23,.012,.16,z+.19,z+.445);guards++;
      for(const u of [-.09,.12])B(M.plate,u-.027,u+.027,.159,.178,z+.27,z+.36);
      for(let i=0;i<5;i++){
        const s0=(i-2)*.072;
        quad(M.servicePaint,[x+s0,.027,z+.53],[.038,0,0],[.07,0,-.17]);
      }
      const a=side>0?1.12:-2.76,b=side>0?2.76:-1.12;
      floorRect(M.seal,a,b,z+2.01,z+2.35,.028);
      floorRect(M.grid,a+.024,b-.024,z+2.039,z+2.321,.030);
      for(let i=0;i<10;i++){
        const u=a+.079+i*.151;floorRect(M.seal,u,u+.024,z+2.07,z+2.289,.032);slots++;
      }
    }
    // A real, wall-mounted conduit skirts the original switch housing.
    const c=OBJECTIVE_STATIONS.find(o=>o.id==='commande');
    box(M.oxidised,c.x+.293,c.x+.347,.32,1.49,z+.167,z+.312);
    box(M.steel,c.x+.307,c.x+.338,1.47,2.67,z+.20,z+.31);
    box(M.plate,c.x+.17,c.x+.475,2.64,2.91,z+.174,z+.302);
    for(const y of [.46,1.10,1.73,2.41]){
      box(M.steel,c.x+.267,c.x+.369,y,y+.043,z+.186,z+.337);
    }
    box(M.oxidised,c.x-.22,c.x+.33,1.77,1.84,z+.178,z+.31);
    return {seams,anchors,slots,guards,gateWidth:d.width};
  }
  let daylight;

  function buildFoundryStructure(){
    for(const r of AREAS.filter(r=>r.roof&&r.roof>=14)){const y=r.roof-1.35,span=r.x2-r.x1;
      for(let z=r.z1+6;z<r.z2-3;z+=12){brace(M.oxidised,[r.x1,y,z],[r.x2,y,z],.38,.48);brace(M.steel,[r.x1,y+1,z],[r.x2,y+1,z],.23,.25);const n=Math.ceil(span/5);for(let k=0;k<n;k++){const x=r.x1+k*span/n,xx=r.x1+(k+1)*span/n;brace(M.rust,[x,y,z],[xx,y+1,z],.18,.19);brace(M.rust,[x,y+1,z],[xx,y,z],.18,.19);}}
      for(const x of [r.x1+1,r.x2-1]){brace(M.steel,[x,y-.7,r.z1],[x,y-.7,r.z2],.28,.34);for(let z=r.z1+8;z<r.z2;z+=16){piece(M.dark,x,y-1.1,z,.4,.18,.7);piece(M.ledMagenta,x,y-1.22,z,.13,.12,.58);}}
    }
    // Crane runway above the casting hall, suspended ladle well above the player's head.
    for(const z of [20,24]){brace(M.oxidised,[-29,10.8,z],[39,10.8,z],.52,.48);brace(M.steel,[-29,12.2,z],[39,12.2,z],.26,.32);for(let x=-28;x<36;x+=4){brace(M.rust,[x,10.8,z],[x+4,12.2,z],.21,.24);brace(M.rust,[x,12.2,z],[x+4,10.8,z],.21,.24);}}
    for(let x=-27;x<39;x+=5)brace(M.steel,[x,11.4,20],[x,11.4,24],.22);
    if(!craneTrolleyLoaded){piece(M.yellow,16,11.1,22,3.2,.65,4.3);piece(M.dark,16,10.8,22,1.6,.32,1.9);}
    const hoist=new T.Group();hoist.position.set(16,10.75,22);add(hoist);craneMotion.hoist=hoist;const bucket=new T.Group();bucket.position.y=-3.0;hoist.add(bucket);
    stats.castingLadle=attachM06CastingLadle(T,bucket,M,{low});
    animated.push(t=>{bucket.rotation.z=craneMotion.parked?0:Math.sin(t*.32)*.025;});
    if(!industrialKit?.place('COOLANT_OUTLET',-24,2.51,13.43)){const collar=new T.CylinderGeometry(.156,.238,.38,low?10:16);
    const outlet=new T.Mesh(collar,M.steel);outlet.position.set(-24,2.51,13.43);add(outlet);
    const tip=new T.Mesh(new T.TorusGeometry(.144,.032,5,low?10:16),M.plate);
    tip.rotation.x=Math.PI/2;tip.position.set(-24,2.70,13.43);add(tip);
    const darkCap=new T.Mesh(new T.CircleGeometry(.114,low?10:16),M.soot);
    darkCap.rotation.x=-Math.PI/2;darkCap.position.set(-24,2.683,13.43);add(darkCap);}
    stats.foundryStructure=true;
  }
  // Booth deck, crane deck, ramps.
  const roomObjects=createFoundryRoomObjects(T,root,M,{low});
  let equipmentKit=null,narrativeKit=null,industrialKit=null,architectureKit=null,fixturesKit=null,residualKit=null,finishKit=null,exteriorKit=null,tailKit=null;
  function buildDecks(obstacles) {
    for (const f of FLOORS) {
      if (f.ramp) {
        if(varenneAccessLoaded&&f.id==='rampe-cabine')continue;
        if(kimAccessLoaded&&f.id==='rampe-pont')continue;
        createFloorRampHardware(T,root,{...f,z1:f.id==='rampe-pont'?-12:f.z1},{low,materials:{steel:M.steel,dark:M.dark,tread:M.grid}});
        // palier-pont owns the flat section; emitting it here too caused z-fighting.
      } else { if(kimAccessLoaded&&f.id==='palier-pont')continue; box(M.grid, f.x1, f.x2, f.height - .16, f.height, f.z1, f.z2, { skip: [] });
        if(f.id==='cabine')technical.add('cabine',f,{y:f.height+.009,details:true,approach:{axis:'z',side:1,centre:(f.z1+f.z2)*.5,width:4}}); box(M.yellow, f.x1, f.x2, f.height - .3, f.height - .16, f.z1, f.z2, { skip: ['top', 'bottom'] }); }
    }
    // Booth: glass front, consoles. Crane: the bridge beams and the cab where Kim hides.
    if(!varenneAccessLoaded)box(M.glass, -28, -18, HEIGHTS.cabine, HEIGHTS.cabine + 2.4, 43.9, 44, { skip: ['top', 'bottom'] });
    if(!varenneControl)roomObjects.build({x:-23,y:HEIGHTS.cabine,z:51.4,w:8,d:.8,h:1.42},'booth');
    if(!varenneAccessLoaded)piece(M.steel, -18, HEIGHTS.cabine + 1, 48, .06, .06, 8);
    for(const z of [-18.6,-11.4])piece(M.yellow,69,12.6,z,44,.6,.6);
    for(const o of obstacles.filter(c=>c.kind==='rail'))
     for(const p of midRailParts(6,o))piece(M[p.role],p.x,p.y,p.z,p.w,p.h,p.d);
    if(!kimCab){
    box(M.oxidised,56,64,HEIGHTS.pont+2.5,HEIGHTS.pont+2.7,-18,-15.2);
    box(M.yellow,56,64,HEIGHTS.pont,HEIGHTS.pont+.48,-18,-17.83);
    box(M.glass,56.15,63.85,HEIGHTS.pont+.50,HEIGHTS.pont+2.42,-18,-17.90,{skip:['top','bottom']});
    for(const x of [56.15,59.9,63.85])piece(M.steel,x,HEIGHTS.pont,-17.93,.18,2.55,.18);
    for(const x of [56.15,63.85])piece(M.steel,x,HEIGHTS.pont,-15.25,.18,2.55,.18);
    roomObjects.build({x:60,y:HEIGHTS.pont,z:-17.48,w:3.5,d:.56,h:1.20},'crane');
    }
    for (const [x, z] of [[-27.4, 44.6], [-18.6, 44.6], [-27.4, 51.4], [-18.6, 51.4]]) piece(M.dark, x, 0, z, .5, HEIGHTS.cabine - .16, .5);
    for (let x = 52; x <= 86; x += 8.5) piece(M.dark, x, 0, -12.6, .6, HEIGHTS.pont - .16, .6);
  }
  // Walls from the colliders (sooty brick, chain-link fences), lintels over the openings.
  const WALL = { brick: M.brick, fence: null, wagons: null };
  function buildWalls(obstacles) {
    const lines = new Map();
    for (const o of obstacles) {
      if (o.kind !== 'wall') continue;
      const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz;
      if (o.look === 'fence') {
        if(blenderYard&&yardFence(o))continue;
        const len=Math.max(o.hx,o.hz)*2,along=o.hx>o.hz,ht=o.height-.4;
        for(const p of midFenceParts(o))piece(M[p.role],p.x,p.y,p.z,p.w,p.h,p.d);
        const tile=fenceTex.clone();fenceTiles.push(tile);tile.repeat.set(len/2,ht/2);tile.needsUpdate=true;
        const net=new T.Mesh(new T.PlaneGeometry(len,ht),new T.MeshStandardMaterial({map:tile,transparent:true,alphaTest:.4,side:T.DoubleSide,roughness:.6,metalness:.6}));
        net.name='M06 grillage physique';net.position.set(o.x,(o.y??0)+ht/2,o.z);if(!along)net.rotation.y=Math.PI/2;add(net);continue;

      }
      const along=o.hx>o.hz,len=2*Math.max(o.hx,o.hz),height=o.height,window=height>=12,base=window?height-3.3:height;
      box(M.refractory,x1,x2,0,Math.min(base,2.4),z1,z2);
      if(base>2.4)box(M.corrugated,x1,x2,2.4,base,z1,z2);
      if(window){box(M.steel,x1,x2,height-.35,height,z1,z2);const pane=new T.Mesh(new T.PlaneGeometry(len,2.85),std(0xa2b2c3,.27,.15,{transparent:true,opacity:.35,side:T.DoubleSide}));pane.name='M06 vitrage haut';pane.position.set(o.x,height-1.83,o.z);if(!along)pane.rotation.y=Math.PI/2;add(pane);}
      const P=(u,y,v,w,h,d,m)=>piece(m,o.x+(along?u:v),y,o.z+(along?v:u),along?w:d,h,along?d:w);
      const count=Math.max(1,Math.ceil(len/5)),step=len/count;
      for(let i=0;i<count;i++){const u=-len/2+(i+.5)*step,edge=u-step/2+.13;
       P(edge,0,0,.26,height,.42,M.oxidised);P(edge,.15,0,.40,.32,.43,M.steel);
       for(const side of [-1,1]){P(u,.35,side*.204,step-.34,1.72,.045,M.plate);P(u,2.12,side*.21,step-.23,.16,.045,M.steel);
        P(u,base-.48,side*.20,step-.20,.22,.065,M.oxidised);
        if(i%3===0){P(u,3.05,side*.211,step*.68,1.15,.05,M.soot);for(let k=0;k<6;k++)P(u,3.12+k*.16,side*.24,step*.61,.052,.028,M.steel);}
        if(i%3===1){P(u,1.05,side*.23,step*.52,.12,.04,M.yellow);}
        if(window){P(edge,base,side*.19,.13,3.05,.06,M.steel);P(u,base+1.4,side*.20,step,.09,.06,M.oxidised);}
        if(i%2===0){P(edge+.20,2.45,side*.23,.12,.12,.045,M.steel);P(edge+.20,base-.72,side*.23,.12,.12,.045,M.rust);}
       }
       if(i%3===0&&height>9){P(u,base-2.2,0,.25,1.78,.41,M.dark);P(u,base-2.04,.22,.10,1.44,.035,M.ledMagenta);P(u,base-2.04,-.22,.10,1.44,.035,M.ledMagenta);}
      }
      box(M.soot, x1 - .01, x2 + .01, 0, .9, z1 - .01, z2 + .01, { skip: ['top', 'bottom'] });
      const axis = o.hx > o.hz ? 'x' : 'z', fixed = axis === 'x' ? o.z : o.x, key = axis + ':' + fixed.toFixed(2);
      if (!lines.has(key)) lines.set(key, []); lines.get(key).push({ o, a: axis === 'x' ? x1 : z1, b: axis === 'x' ? x2 : z2 });
    }
    for (const [key, spans] of lines) {
      const [axis, f] = key.split(':'), fixed = +f; spans.sort((p, q) => p.a - q.a);
      for (let k = 0; k + 1 < spans.length; k++) {
        const left = spans[k], right = spans[k + 1]; if (right.a - left.b < .2) continue;
        const centre = (left.b + right.a) / 2, h = Math.max(left.o.height, right.o.height), d = DOORS.find(d => d.axis === axis && Math.abs(d.fixed - fixed) < .4 && Math.abs(d.centre - centre) < .6), open = d ? d.height : 6;
        if (open < h - .05) axis === 'x' ? box(M.brick, left.b, right.a, open, h, fixed - .2, fixed + .2) : box(M.brick, fixed - .2, fixed + .2, open, h, left.b, right.a);
        if(d?.id==='portail'||(chainAccessLoaded&&axis==='z'&&fixed===40&&centre===30))continue;
        for (const at of [left.b, right.a]) axis === 'x' ? piece(M.yellow, at, 0, fixed, .14, open, .5) : piece(M.yellow, fixed, 0, at, .5, open, .14);
      }
    }
  }
  const fenceTiles=[];
  const fenceTex=canvasTexture(T,64,64,paintChainLinkMask);
  fenceTex.wrapS = fenceTex.wrapT = T.RepeatWrapping;

  // ---------- Props ----------
  const line = { running: true, chassis: [], cuts:new Set(), snapshot:null, transport:1 }, forge = {}, learnt = { level: 0 };
  const assembly=createM06Assembly(T,root,M,{low});
  const craneMotion={trolley:null,hoist:null,parked:false,x:0};
  const lessMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
  // Rounded volumes (soft-pieces.js) for the vehicles and machines, so nothing reads as a raw cube.
  const soft = (m, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, parent = root) => { const o = new T.Mesh(softCube(T), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz); o.castShadow = !low; parent.add(o); stats.meshes++; return o; };
  const tube = (m, a, b, r, parent = root, segs = 10) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), len = A.distanceTo(B), o = new T.Mesh(new T.CylinderGeometry(r, r, len, segs), m); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); parent.add(o); stats.meshes++; return o; };
  const joint = (m, p, r, parent = root) => { const o = new T.Mesh(new T.SphereGeometry(r, 12, 8), m); o.position.set(...p); parent.add(o); stats.meshes++; return o; };
  function aegisTruck(x, z, w, d) {
    // AEGIS truck back from the Ligne 9 run: cab with windscreen, box body with faded pink and blue bands, wheels with hubs.
    const g = new T.Group(); g.position.set(x, 0, z); add(g); const cabZ = -d / 2 + .9;
    soft(M.graphite, 0, 1.75, cabZ, w * .96, 1.9, 1.8, 0, 0, 0, g); soft(M.glass, 0, 2.25, cabZ - .9, w * .8, .8, .08, -.12, 0, 0, g);
    soft(M.aegis, 0, 2.05, .85, w, 2.5, d - 1.9, 0, 0, 0, g); soft(M.ledMagenta, 0, 2.55, .85, w + .04, .14, d - 2, 0, 0, 0, g); soft(M.ledBlue, 0, 2.25, .85, w + .04, .08, d - 2, 0, 0, 0, g);
    soft(M.dark, 0, .7, 0, w * .9, .4, d - .2, 0, 0, 0, g); soft(M.steel, 0, .8, -d / 2 - .05, w * .9, .3, .2, 0, 0, 0, g);
    for (const s of [-1, 1]) { soft(M.ledWhite, s * w * .32, 1.3, -d / 2 - .12, .3, .16, .06, 0, 0, 0, g); soft(M.ledRed, s * w * .4, 1.2, d / 2 + .02, .2, .3, .05, 0, 0, 0, g); }
    for (const [s, zz] of [[-1, cabZ], [1, cabZ], [-1, d / 2 - 1], [1, d / 2 - 1], [-1, d / 2 - 2.1], [1, d / 2 - 2.1]]) {
      const wheel = new T.Mesh(new T.CylinderGeometry(.52, .52, .42, 20), M.black); wheel.rotation.z = Math.PI / 2; wheel.position.set(s * (w / 2 - .12), .52, zz); g.add(wheel);
      const hub = new T.Mesh(new T.CylinderGeometry(.24, .24, .44, 12), M.steel); hub.rotation.z = Math.PI / 2; hub.position.copy(wheel.position); g.add(hub);
    }
  }
  // The P-0 prototypes, thrown away: a welding arm on its base, a site quadruped's leg, a farm drone with its rotors.
  function weldingArm(px, py, pz, ry, tilt) {
    const g = new T.Group(); g.position.set(px, py, pz); g.rotation.set(tilt, ry, tilt * .5); scrapModels.add(g);
    const base = new T.Mesh(new T.CylinderGeometry(.55, .65, .45, 16), M.yellow); base.position.y = .22; g.add(base);
    joint(M.graphite, [0, .55, 0], .28, g); tube(M.yellow, [0, .55, 0], [.35, 1.9, .2], .16, g); joint(M.graphite, [.35, 1.9, .2], .22, g);
    tube(M.yellow, [.35, 1.9, .2], [1.6, 2.2, .5], .12, g); joint(M.graphite, [1.6, 2.2, .5], .14, g); tube(M.steel, [1.6, 2.2, .5], [1.9, 1.8, .6], .05, g);
    for (const s of [-1, 1]) tube(M.dark, [.1 * s, .7, .15], [.4, 1.7, .3 + .1 * s], .03, g, 6);
  }
  function quadrupedLeg(px, py, pz, ry) {
    const g = new T.Group(); g.position.set(px, py, pz); g.rotation.y = ry; scrapModels.add(g);
    soft(M.rust, 0, .35, 0, .9, .5, .7, 0, 0, .2, g); joint(M.graphite, [.4, .55, 0], .2, g); tube(M.yellow, [.4, .55, 0], [1.4, 1.2, .1], .14, g); joint(M.graphite, [1.4, 1.2, .1], .17, g);
    tube(M.yellow, [1.4, 1.2, .1], [2.3, .2, .2], .11, g); soft(M.dark, 2.35, .12, .2, .5, .16, .4, 0, 0, 0, g);
    tube(M.steel, [.5, .7, .15], [1.3, 1.3, .2], .04, g, 6);
  }
  function farmDrone(px, py, pz, ry, roll) {
    const g = new T.Group(); g.position.set(px, py, pz); g.rotation.set(roll, ry, roll * .6); scrapModels.add(g);
    soft(M.white, 0, 0, 0, .9, .32, .9, 0, 0, 0, g); soft(M.graphite, 0, -.25, 0, .5, .25, .5, 0, 0, 0, g);
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + Math.PI / 4, ex = Math.cos(a) * 1.05, ez = Math.sin(a) * 1.05; tube(M.graphite, [0, 0, 0], [ex, .05, ez], .05, g, 6); const ring = new T.Mesh(new T.TorusGeometry(.38, .03, 6, 20), M.graphite); ring.rotation.x = Math.PI / 2; ring.position.set(ex, .08, ez); g.add(ring); if (k !== 2) { const blade = new T.Mesh(new T.BoxGeometry(.7, .01, .06), M.dark); blade.position.set(ex, .1, ez); blade.rotation.y = rng() * TAU; g.add(blade); } }
    tube(M.steel, [-.3, -.35, 0], [-.3, -.35, .9], .03, g, 6); tube(M.steel, [.3, -.35, 0], [.3, -.35, .9], .03, g, 6);
  }
  // The Brutes on the heavy chain are the game's own Brute model (enemies.js), inert, given by the page.
  let lineDetailFactory=null;
  const lineLodEye=new T.Vector3(),lineLodReport={enabled:false,compact:0,full:0,loading:0};
  function updateLineDetail(eye){
    if(!lineDetailFactory||!eye)return;
    lineLodReport.compact=lineLodReport.full=lineLodReport.loading=0;
    const ranked=[];
    for(const c of line.chassis){if(!c.real||!c.compactDetail)continue;c.g.getWorldPosition(lineLodEye);ranked.push({c,distance:lineLodEye.distanceTo(eye)});}
    // Inert scenery, not combat enemies. Use the approved high-detail models only
    // for the two closest carriages; the remaining five keep their authentic Lite silhouette.
    const fullSlots=new Set(ranked.filter(({c,distance})=>distance<(c.wantFull?28:20)).sort((a,b)=>(a.distance-(a.c.wantFull?3:0))-(b.distance-(b.c.wantFull?3:0))).slice(0,2).map(({c})=>c));
    for(const {c,distance} of ranked){
      // The exact approved Lite GLB shares the same skeleton and silhouette.
      // Keep high geometry while near; avoid churning the asset at the boundary.
      c.wantFull=fullSlots.has(c);
      if(c.wantFull&&!c.fullDetail&&!c.fullPending&&!c.fullFailed){
        try{
          const high=lineDetailFactory.create(false,false,'brute');
          high.scale.copy(c.real.scale);high.rotation.copy(c.real.rotation);high.position.copy(c.real.position);high.visible=false;
          c.g.add(high);c.fullDetail=high;c.fullPending=true;
          Promise.resolve(high.userData.ready).then(ok=>{c.fullPending=false;c.fullReady=!!ok;if(!ok)c.fullFailed=true;}).catch(()=>{c.fullPending=false;c.fullFailed=true;});
        }catch{c.fullFailed=true;}
      }
      const showFull=!!(c.wantFull&&c.fullReady);
      c.real.visible=!showFull;if(c.fullDetail)c.fullDetail.visible=showFull;
      if(showFull)lineLodReport.full++;else lineLodReport.compact++;
      if(c.fullPending)lineLodReport.loading++;
    }
  }
  function dressLine(factory, { count = 7, compactFactory=null } = {}) {
    if (!factory?.create) return 0; let made = 0;lineDetailFactory=compactFactory?factory:null;lineLodReport.enabled=!!compactFactory;
    for (const c of line.chassis) {
      if (made >= count) break;
      if(c.stage!==2)continue;
      let model = null; try { model = (compactFactory||factory).create(false, false, 'brute'); } catch { model = null; }
      if (!model) continue;
      model.traverse?.(o => { if (o.isMesh) { o.castShadow = !low; o.frustumCulled = true; } });
      model.scale.setScalar(.95); model.rotation.y = Math.PI; model.position.set(0, 0, 0);
      for (const child of [...c.g.children]) if(child!==c.cradle)child.visible = false; c.g.add(model); c.real = model;c.compactDetail=!!compactFactory; made++;
    }
    stats.realBrutes = made; return made;
  }
  const scrapModels=new T.Group(),scrapBatches=[new Assembly(),new Assembly()],scrapTerrain=new Assembly();
  function scrapMound(x,z,r){
    stats.reliefMounds=(stats.reliefMounds||0)+1;
    const random=seeded(Math.round(1009+x*379+z*541)),n=low?16:24;
    const peak=.62+r*.165,rotation=random()*TAU;
    const flare=Array.from({length:n},()=>.83+random()*.15);
    const at=(i,t,height)=>{const a=i/n*TAU+rotation,d=r*t*flare[i%n];return [x+Math.cos(a)*d,height,z+Math.sin(a)*d];};
    const xy=[x+r*.07,z-r*.04],verts=[xy[0],peak,xy[1]],uv=[xy[0]/1.38,xy[1]/1.38],indices=[];
    const ring=(radius,y)=>{for(let i=0;i<n;i++){const p=at(i,radius,y(i));verts.push(...p);uv.push(p[0]/1.38,p[2]/1.38);}};
    ring(.23,i=>peak*(.84+random()*.14));
    ring(.55,i=>peak*(.38+random()*.23));
    ring(.98,i=>.012+random()*.012);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;indices.push(0,1+j,1+i);
      for(let k=0;k<2;k++){
        const a=1+k*n,b=a+n;indices.push(a+i,a+j,b+j,a+i,b+j,b+i);
      }
    }
    const relief=new T.BufferGeometry();
    relief.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    relief.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    relief.setIndex(indices);relief.computeVertexNormals();
    scrapTerrain.add(relief,M.scrapBallast,null,false);
    const a=scrapBatches[x<-66?0:1],plate=new T.BoxGeometry(1,1,1),chip=new T.DodecahedronGeometry(1,0);
    for(let i=0;i<(low?19:31);i++){
      const ii=i%n,radial=.27+random()*.60,sz=.15+random()*.42;
      const ground=radial<.54?peak*(1-(radial/.54)*.5):peak*.5*(1-(radial-.54)/.45);
      const p=at(ii,radial,ground+.05),metal=i%3===0;
      if(metal)a.add(plate,i%2?M.oxidised:M.plate,matrix(p,[.28+random()*.35,random()*TAU,(random()-.5)*.8],[sz*1.7,.095,sz*.79]),false);
      else a.add(chip,i%2?M.scrapBallast:M.oxidised,matrix(p,[random(),random()*TAU,random()],[sz*.56,sz*.40,sz*.68]),false);
    }
    // Parts are set into the new banks, not suspended above the old flat ground.
    weldingArm(x-r*.11,peak-.23,z,rng()*TAU,(rng()-.5)*.16);
    quadrupedLeg(x+r*.075,peak-.64,z+r*.10,rotation+1.4);
    if(!low)farmDrone(x,peak+.19,z-r*.13,rotation+.55,.18);
  }
  function finishScrapModels(){
    scrapModels.updateMatrixWorld(true);
    let count=0;
    for(const pile of scrapModels.children){
      const a=scrapBatches[pile.position.x<-66?0:1];
      pile.traverse(o=>{if(o.isMesh){a.add(o.geometry,o.material,o.matrixWorld,false);count++;}});
    }
    scrapTerrain.build(root);
    stats.scrapPartsBatched=count;
    stats.scrapMeshes=scrapBatches.reduce((n,a)=>n+a.build(root).length,0);
  }
  function addPressDetails(o){
    const x=o.x,z=o.z;
    // Supports and fasteners remain inside the original press envelope.
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const u=x+sx*1.81,v=z+sz*1.62;
      box(M.steel,u-.25,u+.25,.13,.20,v-.26,v+.26);
      for(const d of [-1,1])box(M.oxidised,u+d*.185-.036,u+d*.185+.036,.20,.263,v-.052,v+.052);
      for(const y of [.68,.82,2.98])box(M.plate,u-.30,u+.30,y,y+.056,v-.27,v+.27);
    }
    for(const q of [-1,1]){
      box(M.oxidised,x+q*2.00-.10,x+q*2.00+.10,.52,3.54,z-1.92,z-1.84);
      for(const y of [1.23,1.66,2.1])box(M.steel,x+q*1.79-.09,x+q*1.79+.09,y,y+.06,z-1.95,z-1.90);
    }
  }
  function chassis(x, z, stage) {
    // A Brute in assembly: legs, torso frame, and (from stage 2) armour and the red reactor.
    const g = new T.Group(); g.position.set(x, 1.2, z); add(g);
    if(hotPlant){
      hotPlant.attachChassis(g,stage);hotPlant.stats.clones++;
      const cradle=assembly.cradle(g);line.chassis.push({g,z0:z,stage,cradle});return;
    }
    const body=new Assembly();
    const mount=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{
      body.add(geo,mat,matrix([x,y,z],[rx,ry,rz]),false);geo.dispose();
    };
    // Mechanical joints, hydraulic pistons and shaped armour follow the original chassis envelope.
    for(const side of [-1,1]){
      const x=side*.6;
      mount(new T.CylinderGeometry(.24,.32,.81,low?8:12),M.graphite,x,1.30,0);
      mount(new T.SphereGeometry(.25,10,8),M.steel,x,.83,0);
      mount(new T.CylinderGeometry(.18,.27,.64,low?8:12),M.graphite,x,.40,.025);
      mount(new T.CylinderGeometry(.073,.073,.65,8),M.steel,x+side*.23,.5,.10);
      mount(new T.CylinderGeometry(.17,.20,.22,10),M.dark,x,.11,.12);
      mount(new T.SphereGeometry(.27,10,8),M.steel,side*1.12,2.64,0);
      mount(new T.CylinderGeometry(.18,.24,.60,10),M.graphite,side*1.30,2.32,0,0,0,side*.13);
      mount(new T.SphereGeometry(.20,10,8),M.dark,side*1.36,1.99,0);
      mount(new T.CylinderGeometry(.16,.22,.56,10),M.steel,side*1.36,1.64,0);
    }
    mount(new T.CylinderGeometry(.52,.69,1.05,8),stage>0?M.graphite:M.steel,0,2.35,0,0,Math.PI/8);
    for(const side of [-1,1])mount(new T.CylinderGeometry(.23,.39,.88,6),M.graphite,side*.48,2.45,.15,0,0,side*.23);
    if(stage>1){
      mount(new T.CylinderGeometry(.43,.58,.20,8),M.dark,0,2.47,.46,Math.PI/2);
      mount(new T.TorusGeometry(.28,.045,6,18),M.steel,0,2.47,.58);
      mount(new T.SphereGeometry(.22,12,8),M.ledRed,0,2.47,.62);
    }
    body.build(g);
    for(const item of body.items)item.geometry.dispose();body.items.length=0;
    const cradle=assembly.cradle(g);
    line.chassis.push({g,z0:z,stage,cradle});
  }
  const deferredModels = []; let logisticsLoaded=false,freightLoaded=false,castingEntryLoaded=false,varenneAccessLoaded=false,varenneControl=null,chainAccessLoaded=false,chainPartsLoaded=false,chainConveyorLoaded=false,kimAccessLoaded=false,kimCab=null,heartEntryLoaded=false,heartLaneLoaded=false,heartCoreLoaded=false,coreBackLoaded=false,hotPlant=null,slagBasinLoaded=false,craneTrolleyLoaded=false; let modelsReady = Promise.resolve();
  // Blender centrepieces (pump, valve, relay cabinets, pipe bundles); the code-built boxes are the fallback.
  function fallbackModels(list) { for(const o of list){const p=createFunctionalProp(T,o.kind==='pump'?'pump':o.kind==='valve'?'pipe-rack':'cabinet',{w:o.hx*2,d:o.hz*2,h:o.height,low,M});p.position.set(o.x,o.y||0,o.z);add(p);} }
  function loadModels() {
    if (!deferredModels.length) return;
    const list = deferredModels.splice(0);
    modelsReady = loadFoundryModels(T, { M, low }).then(lib => {
      for (const kind of ['pump', 'valve', 'relay']) lib.place(kind, list.filter(o => o.kind === kind).map(o => ({ x: o.x, z: o.z, yaw: M06_YAW[kind] })), root);
      lib.place('bundle', M06_BUNDLES.map(([x, z, yaw]) => ({ x, z, yaw })), root);
      stats.blender = lib.stats;
    }).catch(error => { console.warn('M06 / modèles Blender indisponibles, volumes de repli', error); fallbackModels(list); flushGeometry(); });
  }
  function dress(o) {
    if(chainPartsLoaded&&m06ChainRackIndex(o)>=0)return;
    if(o.kind==='fps-cover')return;
    if(o.kind==='moulds'&&castingEntryLoaded&&o.z===50&&(o.x===-4||o.x===8))return;
    if(logisticsLoaded&&o.kind==='sleepers'&&o.x===8&&o.z===76)return;
    if(o.kind==='mould-block'&&heartLaneLoaded&&((o.x===0&&o.z===-36)||(o.x===-22&&o.z===-40)||(o.x===22&&o.z===-44)))return;
    if(FOUNDRY_OBJECT_EDITS.includes(o.kind)){if(!equipmentKit?.place(o,o.kind))roomObjects.build(o,o.kind);return;}
    const x1 = o.x - o.hx, x2 = o.x + o.hx, z1 = o.z - o.hz, z2 = o.z + o.hz, w = o.hx * 2, d = o.hz * 2, h = o.height;
    switch (o.kind) {
      case 'wagons': if(freightLoaded)break; for (const [x, c] of [[-20, M.rust], [-4, M.graphite], [12, M.rust], [28, M.corrugated]]) { const car = createFunctionalProp(T, 'railcar', { w: 14, d: 2.6, h: 3.84, low, railGauge:1.4, M: { ...M, paintedMetal: c, white: c, glass: M.glass, ledCyan: M.ledYellow } }); car.position.set(x, .159, 97.7); add(car); } break;
      case 'truck': if(logisticsLoaded&&o.x===-18&&o.z===84)break; aegisTruck(o.x, o.z, w, d); break;
      case 'container': {if(freightLoaded&&o.x===24&&o.z===80)break;if(industrialKit?.container(o))break;const along=w>=d,p=createCargoContainer(T,{length:Math.max(w,d)-.24,width:Math.min(w,d)-.14,height:h,low,M:{...M,galva:M.steel},body:M.rust});p.rotation.y=along?0:Math.PI/2;p.position.set(o.x,0,o.z);add(p);break;}
      case 'sleepers': for (let k = 0; k < 6; k++) piece(M.rust, o.x, k * .16, o.z, w, .15, d * (.6 + (k % 2) * .3)); break;
      case 'crates': case 'pallets': {if(logisticsLoaded&&o.kind==='crates'&&o.x===-8&&o.z===74)break;if(industrialKit?.crates(o))break;const p=createFunctionalProp(T,'crate-stack',{w,d,h,low,M});p.position.set(o.x,0,o.z);add(p);break;}
      case 'scrap': if(!blenderYard)scrapMound(o.x, o.z, o.mound); break;
      case 'press': {if(blenderYard)break;const p=createFunctionalProp(T,'industrial-press',{w,d,h,low,M:{...M,paintedMetal:M.pressPaint}});p.position.set(o.x,0,o.z);add(p);addPressDetails(o);break;}
      case 'furnace': {
        const x=o.x,z=o.z;
        const built=industrialKit?.place('FURNACE',x,0,z);
        if(!built){box(M.refractory,x1+.18,x2-.18,0,.42,z1+.18,z2-.18);stats.castingShell=buildM06CastingShell(T,o,{M,add,box,piece,brace,low});}else stats.castingShell={blender:true,rings:13,catwalkPanels:26,ventReturns:2};
        // Lined mouth and cast refractory runner: the visible liquid starts inside
        // the opening and meets the channel below its lip.
        const mouth=new T.Mesh(new T.PlaneGeometry(2.15,1.05),M.hotFlow);mouth.position.set(x,3.54,z+3.46);add(mouth);
        if(!built)for(const q of [-1,1]){
          const A=[x+q*.80,3.30,z+3.52],B=[x+q*.94,3.47,z+4.74];
          brace(M.refractory,A,B,.19,.24);
          brace(M.oxidised,[x+q*.76,3.12,z+3.71],[x+q*.82,3.22,z+4.9],.19,.17);
          brace(M.steel,[x+q*1.35,2.52,z+4.84],[x+q*1.04,3.10,z+4.59],.19,.19);
        }
        quad(M.hotFlow,[x-.75,3.587,z+4.681],[1.50,0,0],[0,-.045,-1.16]);
        const positions=[],uvs=[],indices=[],rows=24,cols=12;
        for(let i=0;i<=rows;i++){const t=i/rows;for(let k=0;k<=cols;k++){const [u,y,v]=m06HotMetalVertex(t,k/cols*2-1);positions.push(x+u,y,z+v);uvs.push(k/cols,t*1.8);}}
        for(let i=0;i<rows;i++)for(let k=0;k<cols;k++){const b=i*(cols+1)+k;indices.push(b,b+cols+1,b+1,b+1,b+cols+1,b+cols+2);}
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();const cascade=new T.Mesh(g,M.hotFlow);add(cascade);
        const light=new T.PointLight(0xff781e,160,32,1.5);light.position.set(x,2.8,z+6);add(light);
        Object.assign(forge,{mouth,light,cascade,hotTex});break;
      }
      case 'molten-trough': {
        const built=industrialKit?.place('MOLTEN_TROUGH',o.x,0,o.z);
        if(!built){box(M.refractory,x1+.07,x2-.07,0,.44,z1,z2);
        for(const q of [-1,1]){
          const xx=o.x+q*(o.hx-.115),zi=q>0?z2:z1,len=q>0?-d:d;
          const xi=o.x+q*(o.hx-.29);
          quad(M.refractory,[xx,1.00,zi],[0,0,len],[xi-xx,-.56,0]);
          quad(M.oxidised,[xx,.19,zi],[0,0,len],[0,.81,0]);
          piece(M.steel,xx,.981,o.z,.16,.09,d-.1);
          for(let zz=z1+.52;zz<z2-.12;zz+=1.55){
            const sx=o.x+q*(o.hx-.03);
            brace(M.plate,[sx,.12,zz],[xx,.92,zz-.19],.13,.14);
          }
          // Visitor side rail is at collider height and physically bolted to the cap.
          for(let zz=z1+.9;zz<z2-.45;zz+=2.8)piece(M.dark,xx,1.01,zz,.07,.45,.07);
          piece(M.yellow,xx,1.416,(z1+z2)/2,.072,.062,d-1.6);
        }}
        const channel=new T.Mesh(new T.PlaneGeometry(w-.60,d-.05),M.hotFlow);channel.rotation.x=-Math.PI/2;channel.position.set(o.x,.485,o.z);add(channel);
        if(!built){box(M.refractory,x1+.08,x2-.08,.37,1.07,z2-.34,z2);
        piece(M.plate,o.x,.99,z2-.15,w-.19,.092,.23);
        for(const [side,zp,len] of [[-1,z1+2.01,2.52],[1,z1+3.89,2.11],[-1,z1+6.84,1.58],[1,z1+7.86,2.43]]){
          const xx=o.x+side*(o.hx-.354);
          quad(M.oxidised,[xx,.493,zp],[side*.071,0,0],[.045,.008,len],false,side>0);
        }
        }forge.channel=channel;break;
      }
      case 'ladle': if(hotPlant&&((o.x===10&&o.z===16)||(o.x===24&&o.z===36))){
        const surface=new T.Mesh(new T.CircleGeometry(1.70,low?20:36),M.hotBowl);
        surface.rotation.x=-Math.PI/2;surface.position.set(o.x,3.215,o.z);surface.name='M06 / bain sous le rebord de la poche';add(surface);break;
      } cylinder(M.soot, o.x, h / 2, o.z, o.hx, h, { r2: o.hx * 1.15 }); { const top = new T.Mesh(new T.CircleGeometry(o.hx * 1.05, 24), M.molten); top.rotation.x = -Math.PI / 2; top.position.set(o.x, h + .01, o.z); add(top); } for(let k=0;k<10;k++){const t=k*TAU/10;piece(M.oxidised,o.x+Math.cos(t)*o.hx*.93,.25,o.z+Math.sin(t)*o.hx*.93,.19,h-.45,.19);}for(const yy of [.28,h-.18]){const r=new T.Mesh(new T.TorusGeometry(o.hx*(yy>.5?1.13:1),.10,6,32),M.steel);r.rotation.x=Math.PI/2;r.position.set(o.x,yy,o.z);add(r);}piece(M.steel, o.x, h, o.z, w + .2, .3, .3); break;
      case 'moulds': {for(let k=0;k<3;k++){const p=createFunctionalProp(T,'casting-mould',{w:w*.27,d:d*.94,h,low,M:{...M,paintedMetal:M.soot}});p.position.set(o.x+(k-1)*w/3,0,o.z);add(p);}break;}
      case 'slag': if(slagBasinLoaded&&o.x===28&&o.z===4)break;box(M.soot, x1, x2, 0, h, z1, z2); piece(M.molten, o.x, h, o.z, w - 1, .02, d - 1); break;
      case 'pump': case 'valve': case 'relay': deferredModels.push(o); break;
      case 'cabinet': case 'terminal': { if(o.archive==='n08')break;if(o.kind==='cabinet'&&equipmentKit?.place(o,'cabinet'))break;const prop = createFunctionalProp(T, o.kind, { w, d, h, low, M }); prop.position.set(o.x, 0, o.z); add(prop); break; }
      case 'conveyor': {
        if(!chainConveyorLoaded){
          box(M.dark, x1+.26, x2-.26, .31, h - .1, z1, z2);
          box(M.black, x1 + .14, x2 - .14, h - .14, h, z1, z2, { skip: ['bottom'] });
          for (let z = z1; z < z2; z += 1.5) piece(M.steel, o.x, h, z, w, .02, .08);
        }
        assembly.rail(o);
        for (let k = 0; k < 7; k++) chassis(o.x, z1 + 3 + k * (d - 6) / 6, k<2?0:k<4?1:2);
        break;
      }
      case 'robot-arm': assembly.arm(o,((o.z+9)*.39+(o.x<68?0:1.75))%9); break;
      case 'parts': { const rack = createFunctionalProp(T, 'rack', { w: d, d: w, h, low, M }); rack.rotation.y = Math.PI / 2; rack.position.set(o.x, 0, o.z); add(rack); }
        break;
      case 'core': {
        if(!heartCoreLoaded){
        cylinder(M.dark, o.x, 1.5, o.z, o.hx, 3, { segments: 32 }); cylinder(M.graphite, o.x, 8, o.z, o.hx - 1.6, 10, { segments: 24, r2: o.hx - 2.4 });
        for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; piece(M.yellow, o.x + Math.cos(a) * (o.hx + .2), 0, o.z + Math.sin(a) * (o.hx + .2), .5, 3.2, .5, -a); }
        for(let k=0;k<12;k++){const t=k*TAU/12;const xx=o.x+Math.cos(t)*3.65,zz=o.z+Math.sin(t)*3.65;piece(M.oxidised,xx,3,zz,.45,9,.45);piece(M.ledMagenta,xx,5.8,zz,.11,2.3,.11);tube(M.steel,[xx,1.0,zz],[xx,3.4,zz],.15);}
        }
        const eye = new T.Mesh(new T.SphereGeometry(1.1, 20, 14), M.ledRed); eye.position.set(o.x, 9, o.z); add(eye);
        const rings = []; for (let k = 0; k < 3; k++) { const r = new T.Mesh(new T.TorusGeometry(3.6 + k, .07, 6, 48), additive(0xff3b4e, .55)); r.position.set(o.x, 5 + k * 3, o.z); r.rotation.x = Math.PI / 2; add(r); rings.push(r); }
        Object.assign(forge, { eye, rings }); break;
      }
      case 'mould-block': {const p=createFunctionalProp(T,'casting-mould',{w,d,h,low,M:{...M,paintedMetal:M.soot}});p.position.set(o.x,0,o.z);add(p);break;}
      default: break;
    }
  }
  // Forge sparks, the line moving, the N-08 core breathing, the warning pulse on the N-08 column.
  function buildEffects() {
    const sparkTex=canvasTexture(T,32,32,(c)=>{const g=c.createRadialGradient(16,16,1,16,16,15);
      g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.42,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,32,32);});
    const N = low ? 64 : 160, pos = new Float32Array(N * 3), seeds = []; for (let i = 0; i < N; i++) seeds.push({ x: -12 + (rng() - .5) * 8, z: 9 + rng() * 14, y: rng() * 4, v: 1 + rng() * 3, a: rng() * TAU });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const sparks = new T.Points(geo, new T.PointsMaterial({ color: 0xffb050, size: .15, map:sparkTex, alphaTest:.03, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); add(sparks);
    Object.assign(forge, { sparks, seeds, pos });
  }
  function updateEffects(t, dt) {
    const f = forge;
    if (f.mouth) { const k = .85 + .15 * Math.sin(t * 9) * Math.sin(t * 3.1); f.light.intensity = 118 + 42 * k; }
    if(f.hotTex)f.hotTex.offset.y=-(t*.41%1);

    if (f.sparks) { f.sparks.visible=!lessMotion;if(!lessMotion)f.seeds.forEach((s, i) => { s.y += s.v * dt; s.a += dt; if (s.y > 6) s.y = 0; f.pos[i * 3] = s.x + Math.cos(s.a) * .4; f.pos[i * 3 + 1] = s.y; f.pos[i * 3 + 2] = s.z + Math.sin(s.a) * .4; }); f.sparks.geometry.attributes.position.needsUpdate = true; }
    learnt.level=Math.max(0,learnt.level-dt*.24);
    if(f.eye){
      f.eye.scale.setScalar(1+.08*Math.sin(t*4)+learnt.level*(.17+.12*Math.sin(t*9)));
      const opacity=.55+learnt.level*.25;
      const faded=f.ringOpacity!==opacity;
      for(let k=0;k<f.rings.length;k++){
        const r=f.rings[k];r.rotation.z+=dt*(.5+k*.3)*(k%2?-1:1);
        if(faded)r.material.opacity=opacity;
      }
      f.ringOpacity=opacity;
    }
    const target=conveyorTarget(line.running,line.cuts);line.transport=lessMotion?target:approachMachine(line.transport,target,dt,.7);
    if(!lessMotion&&dt>0&&line.transport>0)for(const c of line.chassis)c.g.position.z=assemblyMotion(c.g.position.z,dt*line.transport,true);
    if(craneMotion.trolley&&craneMotion.hoist){const target=craneMotion.parked?14:0;craneMotion.x=lessMotion?target:approachMachine(craneMotion.x,target,dt,2.1);craneMotion.trolley.position.x=craneMotion.x;craneMotion.hoist.position.x=16+craneMotion.x;}
    line.snapshot=assembly.update(t,line.running,line.cuts,lessMotion,dt);

  }

  // ---------- Doors ----------
  const doors = new Map();
  function buildDoors() {
    for(const d of DOORS){
      const model=createIndustrialDoor(T,root,d,{low,statusOffset:d.id==='coeur'&&heartEntryLoaded ? .64 : .27,materials:{paint:d.id==='coeur'&&heartEntryLoaded?M.steel:d.style==='hazard'?M.yellow:M.plate,steel:M.steel,dark:M.dark,glass:M.glass,...(d.id==='coeur'&&heartEntryLoaded?{leafInset:M.plate}:{})}});
      fixturesKit?.door(model,d);
      doors.set(d.id,{d,model,state:d.open?'auto':'closed',open:0});
    }
  }
  function updateDoors(dt, p) {
    for (const door of doors.values()) {
      const { d } = door; let target = door.state === 'open' ? 1 : 0;
      if (door.state === 'auto') target = Math.hypot(p.x - (d.axis === 'x' ? d.centre : d.fixed), p.z - (d.axis === 'x' ? d.fixed : d.centre)) < 4.5 ? 1 : 0;
      door.open += Math.sign(target - door.open) * Math.min(Math.abs(target - door.open), dt * 1.4);
      const locked=door.state==='closed';
      if(door.appliedOpen!==door.open||door.appliedLocked!==locked){
        door.model.update(door.open,locked);door.appliedOpen=door.open;door.appliedLocked=locked;
      }
    }
  }

  // ---------- Interaction markers ----------
  const devices = new Map();
  // Débris de NOX-1 : des pièces de robot noires aux néons verts, éparpillées sur le quai ; une diode clignote encore sur la tête.
  function createNoxDebris(g) {
    const pile = new T.Group();pile.name="NOX / débris à recueillir";g.add(pile);
    const upgraded=narrativeKit?.clone("NOX_DEBRIS");let diode=null;
    if(upgraded){pile.add(upgraded);diode=upgraded.getObjectByName("NOX_DIODE");}else{
    const black = std(0x15191e, .7, .4), neon = glow(0x39ff8a), scrapMat = M.oxidised || std(0x4a3a30, .6, .6);
    const part = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); pile.add(m); return m; };
    part(new T.SphereGeometry(.24, 14, 10), black, -.35, .22, .1);                                          // tête
    diode = part(new T.SphereGeometry(.035, 8, 6), neon, -.36, .43, .1);
    part(new T.BoxGeometry(.5, .3, .32), black, .3, .17, -.15, 0, .5, .1);                                  // torse
    part(new T.CylinderGeometry(.06, .06, .62, 8), black, -.1, .06, .65, 0, 0, Math.PI / 2 - .3);           // bras
    part(new T.CylinderGeometry(.07, .07, .7, 8), black, .9, .07, .35, 0, 0, Math.PI / 2 + .5);             // jambe
    part(new T.BoxGeometry(.3, .16, .24), black, .55, .1, .75, .2, .8, 0);                                  // bassin
    for (const [x, z, r] of [[-.2, -.5, .3], [.1, .55, .9], [-.7, .6, .4], [.7, -.6, 1.2], [1.2, .05, .2]]) part(new T.BoxGeometry(.25 + r * .1, .08, .12), scrapMat, x, .05, z, 0, r, .1);
    part(new T.TorusGeometry(.3, .012, 6, 20), neon, .3, .06, -.15, Math.PI / 2, 0, 0);
    }
    // Le marquage de refonte est peint sur le quai. La tête reste le seul signal mobile.
    return {setState(done){pile.visible=!done;if(diode)diode.visible=Math.sin(performance.now()/180)>-.2;}};
  }
  function buildDevices() {
    for (const it of INTERACTIONS) {
      const g = new T.Group(); g.name='M06 objectif / '+it.id;g.position.set(it.x, it.y || 0, it.z); add(g);
      let docPaper=null;if (it.id.startsWith('doc-')) { const paper = new T.Mesh(new T.PlaneGeometry(.3, .4), std(0xe8e1cf, .9, 0, { side: T.DoubleSide })); paper.position.set(0, 1.15, 0); paper.rotation.x = -.3; g.add(paper);docPaper=paper; }
      let control=null;
      if(["commande", "disj-1", "disj-2", "disj-3"].includes(it.id)){
        const face=OBJECTIVE_STATIONS.find(s=>s.id===it.id);
        const mount=new T.Group();mount.name='Fixation / '+face.support;
        mount.position.set(face.x-it.x,face.y-(it.y||0),face.z-it.z);
        mount.rotation.y=face.yaw;g.add(mount);
        const bracket=new T.Mesh(new T.BoxGeometry(.37,.31,.095),M.dark);bracket.position.set(0,1.35,.014);mount.add(bracket);
        control=createModernSwitch(T,mount,{y:1.35,z:.06,scale:.72,variant:switchVariant(it.id),id:it.id,label:it.id.replaceAll('-',' '),onLabel:/disj|stab|balise/.test(it.id)?'CIRCUIT ISOLÉ':'VALIDÉ',low});
      }
      const station=it.id==='kim'&&kimCab?kimCab.station:it.id==='varenne'&&varenneControl?varenneControl.station:it.id==='cle'?(blenderYard?{setState(done){blenderYard.key.visible=!done;}}:createPressKey(g)):it.id==='nox'?createNoxDebris(g):it.id==='noyau'?createM06N08Archive(T,root,M,{low,staticBody:narrativeKit?.clone('ARCHIVE_BASE'),makeLabel:(lines,width,height,{accent})=>{
        const paint=(c,w,h)=>{
          c.fillStyle='#182328';c.fillRect(0,0,w,h);c.fillStyle=accent;c.font='700 41px '+DOTO_CANVAS;c.fillText(lines[0],14,54,352);
          c.fillStyle='#bed2d2';c.font='700 23px '+DOTO_CANVAS;c.fillText(lines[1],14,93,352);
        };
        const map=canvasTexture(T,384,112,paint);
        void refreshDoto(()=>{paint(map.image.getContext('2d'),384,112);map.needsUpdate=true;});
        return new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,toneMapped:false}));
      }}):!control?createObjectiveStation(T,g,it,{chapter:6,low,local:true}):null;
      if(docPaper&&narrativeKit?.upgradeDocument(station,it.id))docPaper.visible=false;
      devices.set(it.id, { it, g, control, station, done: false, available: false });
    }
  }
  function updateDevices(t, dt) {
    for (const d of devices.values()) {
      d.control?.setState(d.done,{available:d.available,dt});
      if(!d.station)continue;
      // The NOX debris diode is animated. Other stations only read these two flags.
      if(d.it.id!=='nox'&&d.appliedDone===d.done&&d.appliedAvailable===d.available)continue;
      d.station.setState(d.done,d.available);
      d.appliedDone=d.done;d.appliedAvailable=d.available;
    }
  }

  // ---------- Signage (rust, hazard yellow, ORDRE red) ----------
  const signs = createSignage(T, { root, low });
  function buildSigns() {
    for(const p of M06_THRESHOLD_PLATES){
      signs.mounted([p.label,p.sub],{x:p.x,y:p.y+(p.id==='coeur'&&heartEntryLoaded?.34:0),z:p.z,yaw:p.yaw,w:p.w,h:p.h,familySector:'VESPER NORD / ACCÈS'});
    }
    if(blenderYard)for(const d of midChapterSpaces().doors.filter(o=>o.room==='ferraille')){
      signs.mounted([d.title,'LOCAL DE SERVICE'],{x:d.x,y:d.h+.26,z:d.z+.238,yaw:0,w:1.75,h:.35,familySector:'VESPER NORD / TRI'});
    }
    // Warning fixed against the east face of the steel fence beside its gap.
    signs.hazard('CHANTIER INTERDIT', { sub: 'PERSONNEL AUTORISÉ', picto: 'eye', w: 1.25, h: .56, x: -29.91, y: 1.8, z: 79.5, yaw: Math.PI / 2 });
    const signBack=new T.Mesh(new T.BoxGeometry(.045,.65,1.39),M.oxidised);
    signBack.name='M06 support signalétique';signBack.position.set(-29.97,1.8,79.5);add(signBack);
    for(const y of [1.57,2.03]){
      const bracket=new T.Mesh(new T.BoxGeometry(.105,.05,3.10),M.steel);
      bracket.name='M06 support signalétique';bracket.position.set(-30,y,79.5);add(bracket);
    }
    const mountBack=(sx,sy,sz,x,y,z,material=M.oxidised)=>{
      const back=new T.Mesh(new T.BoxGeometry(sx,sy,sz),material);
      back.name='M06 support signalétique';back.position.set(x,y,z);add(back);
    };
    mountBack(2.42,.66,.28,-12,5.32,8.89);
    for(const x of [-12.92,-11.08])piece(M.steel,x,5.08,8.69,.13,.41,.42);
    signs.mounted(['HAUT-FOURNEAU 01','COULÉE ACTIVE'],{w:2.22,h:.55,x:-12,y:5.32,z:9.045,yaw:0,familySector:'VESPER NORD / FOUR'});
    signs.hazard('MÉTAL EN FUSION',{sub:'CHENAL · NE PAS FRANCHIR',picto:'phase',w:1.55,h:.36,x:-12,y:.72,z:19.008,yaw:0});
    signs.mounted(['PONT ROULANT','ACCÈS PAR LA RAMPE'],{w:1.84,h:.49,x:95.75,y:1.82,z:-8.5,yaw:-Math.PI/2,familySector:'CHAÎNE / PASSERELLE'});
  }

  // ---------- Light pool ----------
  const sources = [];
  for (const a of AREAS) if (a.roof) for (let x = a.x1 + 6; x < a.x2; x += 12) for (let z = a.z1 + 6; z < a.z2; z += 12) sources.push({ indoor: true, x, y: a.roof - .4, z, color: new T.Color(a.id === 'chaine' ? 0xffd2a0 : 0xffc890), intensity: a.id === 'hangar' ? 26 : 12, range: a.id === 'hangar' ? 22 : 13 });
  for (const [x, z] of [[-20, 80], [20, 80], [-60, 70], [-80, 44], [-50, 40], [-80, -60], [-20, -40], [20, -40], [-30, -84], [30, -84]]) sources.push({ x, y: 9, z, color: new T.Color(0xffc890), intensity: 22, range: 24 });
  function buildFixtures() {
    const indoor=[],outdoor=[];
    if(blenderYard){
      // These render-only lamps duplicated three modeled masts. Keep the existing
      // light pool, but re-anchor these lights to the fixtures that actually exist.
      const mounts=[[-60,70,-75.5,71],[-80,44,-52,35],[-50,40,-49.5,66]];
      for(const [a,b,x,z] of mounts){
        const source=sources.find(s=>!s.indoor&&s.x===a&&s.z===b);
        if(source)Object.assign(source,{x,z,y:11.92,modeled:true});
      }
    }
    if(varenneAccessLoaded){
      const fixture=sources.find(s=>s.indoor&&s.x===-24&&s.z===48&&Math.abs(s.y-7.6)<.01);
      if(fixture){fixture.y=7.74;fixture.modeled=true;}
    }
    if(chainAccessLoaded)for(const [x,target] of [[36,39.48],[46,40.52]]){
      const fixture=sources.find(s=>s.indoor&&s.x===x&&s.z===34);
      if(fixture)Object.assign(fixture,{x:target,y:5.82,z:30,modeled:true});
    }
    if(chainPartsLoaded)for(const [x,z,tx,tz] of CHAIN_RACK_LIGHTS){
      const fixture=sources.find(s=>s.indoor&&s.x===x&&s.z===z);
      if(fixture)Object.assign(fixture,{x:tx,y:2.13,z:tz,modeled:true,color:new T.Color(0xdce9e7),intensity:12,range:8});
    }
    if(kimAccessLoaded)for(const z of [-14,-2]){
      const fixture=sources.find(s=>s.indoor&&s.x===94&&s.z===z);
      if(fixture)Object.assign(fixture,{x:94.72,y:Math.max(0,Math.min(6,(2-z)*6/14))+2.60,modeled:true,color:new T.Color(0xf5ebd7),intensity:17,range:10});
    }
    if(kimCab){
      const fixture=sources.find(s=>s.indoor&&s.x===58&&s.z===-14);
      if(fixture)Object.assign(fixture,{x:60,y:8.80,z:-16.35,modeled:true,color:new T.Color(0xf6e8ce),intensity:12,range:7});
    }
    if(heartEntryLoaded){
      for(const [x,z,tx,tz] of [[12,-14,7.82,-19.385],[18,-28,12.18,-20.615]]){
        const fixture=sources.find(s=>s.indoor&&s.x===x&&s.z===z);
        if(fixture)Object.assign(fixture,{x:tx,y:5.09,z:tz,modeled:true,color:new T.Color(0xe4ebe2),intensity:17,range:10});
      }
    }
    if(coreBackLoaded){
      // Six decorative fixtures share the existing rear row's light budget.
      for(const [x,tx] of [[-54,-49.5],[-30,-26.6],[-6,-7.2],[18,12.4],[30,32.8],[54,53.35]]){
        const fixture=sources.find(s=>s.indoor&&s.x===x&&s.z===-90);
        if(fixture)Object.assign(fixture,{x:tx,y:4.54,z:-99.14,modeled:true,color:new T.Color(0xe4ebe2),intensity:12,range:10});
      }
    }
    for(const s of sources){
      if(s.modeled)continue;
      if(!s.indoor&&!fixturesKit?.pole(s.x,s.y,s.z)){const pole=new T.Mesh(new T.CylinderGeometry(.09,.14,s.y,8),M.steel);pole.position.set(s.x,s.y/2,s.z);add(pole);}
      (s.indoor?indoor:outdoor).push({position:[s.x,s.y+.10,s.z],size:s.indoor?[1,.25,1]:[1.3,.24,.55],color:s.color});
    }
    for(const [x,y,z,range,intensity] of [[-12,3,14,17,68],[-2,2.4,22,10,26],[69.8,4.2,12,17,34],[69.8,4.2,31,17,38],[69.8,4.2,48,17,34]]) {
      sources.push({indoor:true,x,y,z,range,intensity,color:new T.Color(x<0?0xff731c:0xff9f58)});
    }
    if(blenderYard)sources.push({indoor:true,x:-76.584,y:3.13,z:39.29,range:4.9,intensity:17,color:new T.Color(0xe4eeff)});
    if(castingEntryLoaded)for(const {color,...source} of CASTING_ENTRY_LIGHTS)sources.push({...source,color:new T.Color(color),indoor:true,modeled:true});
    for(const s of sources)s.invIntensity=10/s.intensity;
    const highbay=createIndustrialLightBatch(T,root,indoor,{kind:'highbay',low}),sodium=createIndustrialLightBatch(T,root,outdoor,{kind:'sodium',low});fixturesKit?.light(highbay,'highbay');fixturesKit?.light(sodium,'sodium');
  }

  const POOL = low ? 3 : 6, pool = Array.from({ length: POOL }, () => { const l = new T.PointLight(0xffffff, 0, 14, 1.6); add(l, scene); return { l, s: null, level: 0 }; });
  const lightWanted=new Array(POOL),lightScores=new Float64Array(POOL);
  let lastEyeX=NaN,lastEyeY=NaN,lastEyeZ=NaN,cachedLightCount=0,lightScans=0;
  function updatePool(dt, e) {
    // Keep the old comparison and stable order, but select into a reusable fixed buffer.
    let count=cachedLightCount;
    if(e.x!==lastEyeX||e.y!==lastEyeY||e.z!==lastEyeZ){
     lastEyeX=e.x;lastEyeY=e.y;lastEyeZ=e.z;count=0;lightScans+=sources.length;
    for(const s of sources){
      const dx=s.x-e.x,dy=s.y-e.y,dz=s.z-e.z;
      const d=(dx*dx+dy*dy+dz*dz)*(s.invIntensity??10/s.intensity);
      if(!(d<784))continue;
      let j=count;
      while(j>0&&d<lightScores[j-1])j--;
      if(j>=POOL)continue;
      if(count<POOL)count++;
      for(let k=count-1;k>j;k--){lightScores[k]=lightScores[k-1];lightWanted[k]=lightWanted[k-1];}
      lightScores[j]=d;lightWanted[j]=s;
    }
     cachedLightCount=count;
    }
    for(const slot of pool){
      if(slot.s){
        let keep=false;
        for(let i=0;i<count;i++)if(lightWanted[i]===slot.s){keep=true;break;}
        slot.level=keep?Math.min(1,slot.level+dt*5):Math.max(0,slot.level-dt*6);
      }
      if(slot.level<=0)slot.s=null;
    }
    for(let i=0;i<count;i++){
      const s=lightWanted[i];let used=false,free=null;
      for(const slot of pool){if(slot.s===s){used=true;break;}if(!slot.s&&!free)free=slot;}
      if(!used&&free){free.s=s;free.level=0;}
    }
    let active=0;
    for(const slot of pool){
      const s=slot.s,l=slot.l;
      if(!s){if(l.intensity!==0)l.intensity=0;continue;}
      if(slot.bound!==s){l.position.set(s.x,s.y-.4,s.z);l.color.copy(s.color);l.distance=s.range;slot.bound=s;}
      const intensity=s.intensity*slot.level;
      if(l.intensity!==intensity)l.intensity=intensity;
      active++;
    }
    stats.lights=active;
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


  let powerLooms;
  const ember=createBraise(T,root,AREAS,low,scene,sky,sun,compactFixtures);
  let installed,yardTask=null,yardQueue=null;
  const feeds=[['disj-1','fonderie-brutes-sortie'],['disj-2','fonderie-brutes-aval'],['disj-3','fonderie-brutes-amont']];
  return {
    root, M, sun, ember, openPortal, applyTail(){return tailKit?.apply();},get narrativeKit(){return narrativeKit;},
    prepareYard({onProgress=()=>{}}={}){
     if(yardTask)return yardTask;
     yardQueue=createM06AssetQueue({maxActive:compactFixtures?4:Infinity,onProgress});
     const queue=yardQueue;
     return yardTask=(async()=>{
      const tailReady=queue.run('tailReady',()=>prepareM06Tail(T,scene,{low}).then(kit=>{tailKit=kit;if(kit)stats.tailAuthored=kit.report;}));
      const exteriorReady=queue.run('exteriorReady',()=>prepareM06Exterior(T,root,{low}).then(kit=>{exteriorKit=kit;if(kit)stats.exteriorAuthored=kit.report;}));
      const finishReady=queue.run('finishReady',()=>prepareM06Finish(T,root,{low}).then(kit=>{finishKit=kit;if(kit)stats.finishAuthored=kit.report;}));
      const residualReady=queue.run('residualReady',()=>prepareM06Residual(T,root,M,{low}).then(kit=>{residualKit=kit;if(kit)stats.residualAuthored=kit.report;}));
      const fixturesReady=queue.run('fixturesReady',()=>prepareM06Fixtures(T,root,{low}).then(kit=>{fixturesKit=kit;if(kit)stats.fixturesAuthored=kit.report;}));
      const architectureReady=queue.run('architectureReady',()=>prepareM06Architecture(T,root,M,{low}).then(kit=>{architectureKit=kit;if(kit)stats.architectureAuthored=kit.report;}));
      const industrialReady=queue.run('industrialReady',()=>prepareM06IndustrialAuthored(T,root,{low}).then(kit=>{industrialKit=kit;if(kit){stats.industrialAuthored=kit.report;assembly.setKit(kit);}}));
      const narrativeReady=queue.run('narrativeReady',()=>prepareM06NarrativeProps(T,root,{low,areaAt:CABLE_LAYOUT.areaAt}).then(kit=>{narrativeKit=kit;if(kit)stats.narrativeProps=kit.report;}));
      const equipmentReady=queue.run('equipmentReady',()=>prepareM06Equipment(T,root,{low,compactFixtures,areaAt:CABLE_LAYOUT.areaAt}).then(kit=>{equipmentKit=kit;if(kit)stats.foundryEquipment=kit.report;}));
      const serviceReady=queue.run('serviceReady',()=>loadM06ServiceLink(T,root,M).then(v=>{stats.serviceLink=v;}).catch(e=>{stats.serviceLink={loaded:false};console.warn('Chemin de service de repli :',e.message);}));
      const logisticsReady=queue.run('logisticsReady',()=>loadM06YardLogistics(T,root,M,{low}).then(v=>{stats.yardLogistics=v;logisticsLoaded=true;}).catch(e=>{stats.yardLogistics={loaded:false};console.warn('Logistique de repli :',e.message);}));
      const freightReady=queue.run('freightReady',()=>loadM06YardFreight(T,root,M,{low}).then(v=>{stats.yardFreight=v;freightLoaded=true;}).catch(e=>{stats.yardFreight={loaded:false};console.warn('Fret de repli :',e.message);}));
      const castingEntryReady=queue.run('castingEntryReady',()=>loadM06CastingEntry(T,root,M,{low}).then(v=>{stats.castingEntry=v;castingEntryLoaded=true;}).catch(e=>{stats.castingEntry={loaded:false};console.warn('Entrée de repli :',e.message);}));
      const varenneReady=queue.run('varenneReady',()=>loadM06VarenneAccess(T,root,M,{low}).then(v=>{stats.varenneAccess=v;varenneAccessLoaded=true;}).catch(e=>{stats.varenneAccess={loaded:false};console.warn('Cabine de repli :',e.message);}));
      const controlReady=queue.run('controlReady',()=>loadM06VarenneControl(T,root,M,{low}).then(v=>{varenneControl=v;stats.varenneControl=v.stats;}).catch(e=>{stats.varenneControl={loaded:false};console.warn('Poste de Varenne de repli :',e.message);}));
      const chainReady=queue.run('chainReady',()=>loadM06ChainAccess(T,root,M,{low}).then(v=>{stats.chainAccess=v;chainAccessLoaded=true;}).catch(e=>{stats.chainAccess={loaded:false};console.warn('Passage de la chaîne de repli :',e.message);}));
      const chainPartsReady=queue.run('chainPartsReady',()=>loadM06ChainParts(T,root,M,{low}).then(v=>{stats.chainParts=v;chainPartsLoaded=true;}).catch(e=>{stats.chainParts={loaded:false};console.warn('Stockage de la chaîne de repli :',e.message);}));
      const conveyorReady=queue.run('conveyorReady',()=>loadM06ChainConveyor(T,root,M,{low}).then(v=>{stats.chainConveyor=v;chainConveyorLoaded=true;}).catch(e=>{stats.chainConveyor={loaded:false};console.warn('Convoyeur de repli :',e.message);}));
      const kimAccessReady=queue.run('kimAccessReady',()=>loadM06KimAccess(T,root,M,{low}).then(v=>{stats.kimAccess=v;kimAccessLoaded=true;}).catch(e=>{stats.kimAccess={loaded:false};console.warn('Accès de repli au pont de Kim :',e.message);}));
      const kimCabReady=queue.run('kimCabReady',()=>loadM06KimCab(T,root,M,{low}).then(v=>{kimCab=v;stats.kimCab=v.stats;}).catch(e=>{stats.kimCab={loaded:false};console.warn('Cabine d’origine du pont :',e.message);}));
      const heartEntryReady=queue.run('heartEntryReady',()=>loadM06HeartEntry(T,root,M,{low}).then(v=>{stats.heartEntry=v;heartEntryLoaded=true;}).catch(e=>{stats.heartEntry={loaded:false};console.warn('Seuil d’origine du cœur :',e.message);}));
      const heartLaneReady=queue.run('heartLaneReady',()=>loadM06HeartLane(T,root,M,{low}).then(v=>{stats.heartLane=v;heartLaneLoaded=true;}).catch(e=>{stats.heartLane={loaded:false};console.warn('Sol et coffrets d’origine du cœur :',e.message);}));
      const heartCoreReady=queue.run('heartCoreReady',()=>loadM06HeartCore(T,root,M,{low}).then(v=>{stats.heartCore=v;heartCoreLoaded=true;}).catch(e=>{stats.heartCore={loaded:false};console.warn('Colonne d’origine :',e.message);}));
      const coreBackReady=queue.run('coreBackReady',()=>loadM06CoreBack(T,root,M,{low}).then(v=>{stats.coreBack=v;coreBackLoaded=true;}).catch(e=>{stats.coreBack={loaded:false};console.warn('Fond de salle d’origine :',e.message);}));
      const hotPlantReady=queue.run('hotPlantReady',()=>loadM06HotPlant(T,root,M,{low}).then(v=>{hotPlant=v;stats.hotPlant=v.stats;}).catch(e=>{stats.hotPlant={loaded:false};console.warn('Poches et robots d’origine :',e.message);}));
      const slagBasinReady=queue.run('slagBasinReady',()=>loadM06SlagBasin(T,root,M,{low}).then(v=>{stats.slagBasin=v;slagBasinLoaded=true;}).catch(e=>{stats.slagBasin={loaded:false};console.warn('Bac à laitier d’origine :',e.message);}));
      const craneTrolleyReady=queue.run('craneTrolleyReady',()=>loadM06CraneTrolley(T,root,M,{low}).then(v=>{const {group,...meta}=v;stats.craneTrolley=meta;craneMotion.trolley=group;craneTrolleyLoaded=true;}).catch(e=>{stats.craneTrolley={loaded:false};console.warn('Chariot de palan d’origine :',e.message);}));
      const feederReady=[tailReady,exteriorReady,finishReady,residualReady,fixturesReady,architectureReady,industrialReady,narrativeReady,equipmentReady,craneTrolleyReady,slagBasinReady,hotPlantReady,coreBackReady,heartCoreReady,heartLaneReady,heartEntryReady,kimCabReady,kimAccessReady,conveyorReady,chainPartsReady,chainReady,controlReady,serviceReady,logisticsReady,freightReady,castingEntryReady,varenneReady,queue.run('foundryDepth',()=>foundryDepth.prepare()),queue.run('horizonRail',()=>horizon?.prepareRail(M)),queue.run('horizonForest',()=>horizon?.prepareForest()),queue.run('horizonSlag',()=>horizon?.prepareSlag()),queue.run('horizonRefinery',()=>horizon?.prepareRefinery(M)),queue.run('horizonPylons',()=>horizon?.preparePylons(M))];
      const yardReady=queue.run('blenderScrapYard',async()=>{try{
        blenderYard=await loadScrapYard(T,{M,fenceMap:fenceTex,low});
        root.add(blenderYard.scene);stats.blenderScrapYard={meshes:blenderYard.meshes,sourceMeshes:blenderYard.sourceMeshes,triangles:blenderYard.triangles};
      }catch(error){console.warn('Parc Blender indisponible : décor de repli conservé',error.message);}});
      // Do not advance to build or allow a retry while in-flight kit work remains.
      const results=await Promise.allSettled([...feederReady,yardReady]);
      const failure=results.find(r=>r.status==='rejected');if(failure)throw failure.reason;
     })();
    },
    cancelYardPreparation(reason){yardQueue?.cancel(reason);},get yardPreparation(){return yardQueue?.stats()??null;},
    dispose(){yardQueue?.cancel();ember.dispose();tailKit?.dispose();exteriorKit?.dispose();finishKit?.dispose();residualKit?.dispose();fixturesKit?.dispose();architectureKit?.dispose();industrialKit?.dispose();hfPhoto.dispose();daylight?.dispose();for(const t of fenceTiles)t.dispose();fenceTex.dispose();powerLooms?.dispose();powerLooms=null;},get ready(){return installed??=ember.install(Promise.all([photo.ready,hfPhoto.ready,modelsReady]));},
    build(obstacles) {
      architectureKit?.begin();daylight?.dispose();
      const sunDirection=directionToSun(sun);
      daylight=mountDaylightBays(T,root,planFoundryDaylight(AREAS,m06RoofSpans,sunDirection,obstacles),{low,sunDirection,dustStrength:.098,groundStrength:.96,name:'M06 · soleil dans la halle',radius:33,maxActive:low?2:3});
      obstacles=obstacles.filter(o=>!o.id?.startsWith('s6-'));
      const allRooms=midChapterSpaces();
      const rooms=blenderYard?Object.fromEntries(Object.entries(allRooms).map(([k,v])=>[k,Array.isArray(v)?v.filter(o=>o.room!=='ferraille'&&!o.id?.startsWith('s6-ferraille')):v])):allRooms;
      powerLooms?.dispose();powerLooms=attachServerCableLooms(T,root,6,CABLE_LAYOUT,{compact:low,machines:true});
      for(const [breaker,id] of feeds)powerLooms.setCircuitPower(id,!line.cuts?.has(breaker));
      stats.serviceRooms=renderMidChapter(T,root,{...rooms,furniture:[]},{low,materials:M});residualKit?.rooms();
      for(const fixture of rooms.furniture){const role=SHOP_ROLES[fixture.room],door=rooms.doors.find(d=>d.room===fixture.room);const faceYaw=door&&door.z<fixture.z&&Math.abs(door.z-fixture.z)>Math.abs(door.x-fixture.x)?Math.PI:0;if(!equipmentKit?.place({...fixture,faceYaw},role))roomObjects.build(fixture,role);}
      stats.architectureFinish=installWallFinish(T,root,obstacles.filter(o=>o.height<12&&!(blenderYard&&yardFence(o))),{low,style:'weathered',materials:{dark:M.soot,steel:M.steel,plate:M.plate,rust:M.oxidised}});
      buildGrounds(); buildDecks(obstacles); buildWalls(obstacles); foundryDepth.build(obstacles,M,box,{low,quad,root}); buildFoundryStructure(); for (const o of obstacles) dress(o); if(!blenderYard)finishScrapModels(); stats.roomObjects=roomObjects.finish(); loadModels();
      const dressing = buildDressing({ T, M, box, piece, add, low, stats, animated, skipScrap:!!blenderYard,equipment:equipmentKit,narrative:narrativeKit,industrial:industrialKit,residual:residualKit });
      equipmentKit?.seal(obstacles);
      stats.dressing = dressing.count;
      const dressed = dressing.ready.then(lib => { if (!lib) return; for (const [kind, key] of [['transformer', 'transformer'], ['drone-rack', 'rack']]) lib.place(key, dressing.deferred.filter(o => o.kind === kind).map(o => ({ x: o.x, z: o.z, yaw: o.yaw || 0 })), root); })
        .catch(error => { console.warn('M06 / modèles du chapitre 4 indisponibles, volumes de repli', error); dressing.fallback(); flushGeometry(); });
      modelsReady = Promise.all([modelsReady, dressed]); buildEffects(); buildDoors(); buildDevices(); buildSigns(); buildFixtures();
      architectureKit?.finish();neons.meshes(); neons.build();fixturesKit?.neons();fixturesKit?.finish(); flushGeometry(); flushPieces(); flushBraces();
      fpsChapter=createFPSChapter(T,root,{chapter:'m06',obstacles:obstacles,areas:AREAS,low,webgpu,authored:residualKit,fixturesKit});fixturesKit?.finish();finishKit?.apply();exteriorKit?.apply();
    },
    update(t, dt, eye, player) {
      ember.update(eye.position,player);
      equipmentKit?.update(eye.position,player);narrativeKit?.update(eye.position,player);
      coolantFX.update(t,eye);daylight?.update(eye);fpsChapter?.update(t,dt,eye.position);horizon?.update(t, eye);
      const e = eye.position; updatePool(dt, e); updateEffects(t, dt);updateLineDetail(e); updatePortals(t, dt, e); updateDevices(t, dt); if (player) updateDoors(dt, player);
      for (const f of animated) f(t, dt); signs.update(t);
    },
    setDoor(id, open) { const d = doors.get(id); if (d) d.state = open ? (d.d.open ? 'auto' : 'open') : 'closed'; },
    setLine(on) { line.running = !!on; },
    setCraneParked(on){craneMotion.parked=!!on;},
    setCircuit(ids) { line.cuts=new Set(ids);for(const [breaker,id] of feeds)powerLooms?.setCircuitPower(id,!line.cuts.has(breaker)); },
    dressLine,
    adapt() { learnt.level=1; },
    markDone(id, isDone = true) { const d = devices.get(id); if (d) d.done = isDone; },
    setAvailable(list) { const set = new Set(list); for (const [id, d] of devices) d.available = set.has(id); },
    stats() { return {ember:ember.stats,decorativeBruteLOD:{...lineLodReport},lightScans,lightSourceCount:sources.length,technicalFloor:technical.stats(), serverCables:powerLooms?.stats,revision:'m06-casting-shell-v3',atmosphere:coolantFX.stats(),...stats, foundryDepth:foundryDepth.stats(), rail:horizon?.railStats?.(), forest:horizon?.forestStats?.(), slag:horizon?.slagStats?.(), refinery:horizon?.refineryStats?.(), pylons:horizon?.pylonStats?.(), photo:photo.stats(),shaftVolumes:daylight?.stats().active??0,daylight:daylight?.stats(), fps:fpsChapter?.stats(), neons:neons.stats(), portals: portals.length, adaptationSignal:'column', adaptationPulse:+learnt.level.toFixed(2), line: line.running, pweis:{transport:+line.transport.toFixed(3),craneOffset:+craneMotion.x.toFixed(2),parked:craneMotion.parked,circuits:[...line.cuts]}, chassis: line.chassis.length, assembly:line.snapshot, chassisPhases:line.chassis.map(c=>c.stage), signs: signs.stats().signs, doors: Object.fromEntries([...doors].map(([k, v]) => [k, +v.open.toFixed(2)])) }; }
  };
}
