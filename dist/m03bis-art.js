import {hardwareDisplay} from './hardware-display.js';
import {createM03bisAnnexFacade} from './m03bis-annex-facade.js';
import {createM03bisFactoryMotion} from './m03bis-factory-motion.js';
import {createM03bisFreight} from './m03bis-freight.js';
import {FACTORY_CONTROL_FACE} from './m03-factory-equipment.js';
import {A3_LANDING_SLABS,A3_GUARD_X,A3_GUARD_POSTS,A3_GUARD_RAILS,A3_OPENING,A3_PAD_Y} from './m03-a3-landing.js';
import {createM03WorkshopEquipment} from './m03-workshop-equipment.js';
import {createM03AnnexEquipment} from './m03-annex-equipment.js';
import {createM03AidArrival} from './m03-blender-aid-arrival.js';
import {m03RainCover} from './m03bis-layout.js';
import {createM03RoomFittings} from './m03-room-fittings.js';
import {attachM03LiftingBenchKit} from './m03-lifting-bench-kit.js';
import {attachM03BackOfHouse} from './m03-back-of-house.js';
import {buildM03ServiceEnvelopes} from './m03-service-envelopes.js';
import {createAnnexCabinet} from './m03-annex-cabinet.js';
import {createM03WeatherStation} from './m03bis-weather-stations.js';
import {createInterchangeArt} from './m03-interchange-art.js';
import {installM03EnvironmentDepth} from './m03-environment-depth.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {createM03Streets,createM03RoadBarrier,createM03SoundWalls,createM03Puddles} from './m03-streets.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {createObjectiveStation} from './physical-objectives.js';
import {industrialFinish,installIndustrialAssets} from './industrial-cc0-art.js';
import {createPhotoResponse} from './world-material-response.js';
import { createChapterHorizon } from './chapter-horizon.js?v=massifs-campagne-1';
import {createServiceInfrastructure,WORKSHOP_EQUIPMENT} from './m03bis-coherence.js';
import {createIndustrialLightBatch} from './industrial-light.js';
import {createWorldEffects} from './webgpu-world-fx.js?v=pw-water-2';
import {createGroundOcclusion} from './world-shadows.js';
import {createElectricPortal,PORTAL_CLOSE_SECONDS} from './electric-portal.js';
import {createStairHardware} from './stair-hardware.js';
import {createModernSwitch,switchVariant} from './modern-switch.js';
import {createLevelNeons} from './level-neons.js';
// MISSION 03 dressing: the baked night Vesper sector (m03-sector.js) lit for three.js — sky, fog, rain around the
// eye, light halos on the neon, a small pool of point lights moved to the nearest neon clusters and street lamps —
// plus what the mission adds: the ambulance of Inès, the ORDRE barrier of the avenue, the tracking beacon at the
// fracture, the blocked interchange (ramps leaving the route haute, wrecks, the jack-knifed trailer and its winch)
// and the freight station of the Anneau logistique line (medical train, gantry, containers, regulation booth).
// W03 palette (Tome II): galvanised metal, dusty haze, white/red marking; Vesper neon on the avenue.
import { INTERACTIONS, OBJECTIVE_STATIONS, MOVABLE, VAN, areaAt, COMBAT_STATIONS, extraObstacles } from './m03bis-layout.js';
import { createSectorMeshes, neonSpots, sectorObstacles } from './m03bis-sector.js';
import { createCyberCity } from './m03bis-city.js';
import { createLightShafts } from './light-shafts.js';
import { createSectorGrounds } from './m03-grounds.js';
import {buildM03FloorFinish} from './m03-floor-finish.js';
import {M03_GUIDE_PLATES,createM03InteriorFinishes} from './m03-immersion.js';
import {M03_RECOVERY,m03TrailerPose,m03TrailerHitch} from './m03-recovery.js';
import {createM03LoadingRamp,M03_STRETCHER_LIFT as LIFT} from './m03-loading-ramp.js';
import { createAddedPlaces } from './m03bis-depot.js';
import { classifySectorProps, createSectorProps } from './m03-props.js';
import { createSignage } from './signage.js';
import {createCivilCar} from './civil-vehicle-detail.js';
import {createFreightTruck} from './freight-truck-detail.js';
import {createRescueVehicle} from './rescue-vehicle-m03bis.js';
import {createFunctionalProp} from './functional-props.js';
import { softCube, softEnough, splitPieces } from './soft-pieces.js';
import {createCargoContainer,createFreightTrailer,createMedicalRailcar,createMedicalPartitions,createStretcherLift} from './m03-industrial-models.js';

const TAU = Math.PI * 2;
const seeded = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
function canvasTexture(T, w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function createM03Art(T, scene, { quality = 'normal', compact=false, webgpu=false, onPortalClose=()=>{}, sector, characterId='ghju', accent = 0xff6fb4 } = {}) {
  const low = quality === 'low', rng = seeded(303);
  const worldFx=createWorldEffects(T,{webgpu,low,reflections:true});
  const root = new T.Group(); root.name = 'M03 / Le Convoi des Oubliés'; scene.add(root);if(worldFx.reflectionTarget)root.add(worldFx.reflectionTarget);
  const animated = [], stats = { meshes: 0, halos: 0, lights: 0 };
  const add = (o, parent = root) => { parent.add(o); stats.meshes++; return o; };

  // ---------- Night: sky, fog, moon and sky light ----------
  scene.background = new T.Color(0x171c22);
  scene.fog = new T.FogExp2(0x2d353d, low ? .011 : .0095);
  const sky = new T.HemisphereLight(0xaeb9c4, 0x57524b, 1.27); scene.add(sky);
  const moon = new T.DirectionalLight(0xd3dde6, 1.32); moon.position.set(-40, 70, 30); scene.add(moon);
  // Reflected radiance for every metal and lacquer of the level (sector, objects, machines, weapons): night sky,
  // a low band of reflected street light at the horizon, the glow of the wet street below. Without it metal reads black.
  const reflection = canvasTexture(T, 512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    for (const [at, col] of [[0, '#1a1f26'], [.32, '#2d3740'], [.44, '#47515a'], [.50, '#5c6166'], [.56, '#33393e'], [.75, '#25282b'], [1, '#191b1d']]) g.addColorStop(at, col);
    c.fillStyle = g; c.fillRect(0, 0, w, h); const r = seeded(4401);
    for (let i = 0; i < 260; i++) { const x = r() * w, y = h * (.36 + r() * .16), k = r(); c.globalAlpha = .25 + r() * .6; c.fillStyle = k > .96 ? '#c57896' : k > .83 ? '#97b9c9' : k > .50 ? '#d9dece' : '#f0d7b6'; c.fillRect(x, y, 2 + r() * 8, 1 + r() * 4); }
    c.globalAlpha = .24; for (let i = 0; i < 14; i++) { const x = r() * w, gg = c.createRadialGradient(x, h * .62, 0, x, h * .62, 30 + r() * 40); gg.addColorStop(0, ['#91838d', '#a8bbc5', '#ceb594'][i % 3]); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - 70, h * .5, 140, h * .3); }
    c.globalAlpha = 1;
  });
  reflection.mapping = T.EquirectangularReflectionMapping; scene.environment = reflection; scene.environmentIntensity = low ? .5 : .7;
  const horizon=createChapterHorizon(T,scene,{chapter:3,low,webgpu});
  stats.horizon=horizon.stats();

  // ---------- The baked sector ----------
  // Street and interior objects: the baked boxes are replaced by modelled objects (same footprint, same collisions).
  let sectorProps = null, propList = { props: [], drop: null };
  try { propList = classifySectorProps(sector.meta, sector.world); } catch (error) { console.warn('M03 / objets : classement impossible', error); }
  const sectorMeshes = createSectorMeshes(T, sector, { quality, webgpu, drop: propList.drop }); root.add(sectorMeshes.group);
  const spots = neonSpots(sector, { max: low ? 90 : 200,drop:propList.drop });

  // ---------- Materials for what the mission adds ----------
  const loader = new T.TextureLoader(),photo=createPhotoResponse(T,{low:low||compact});
  const tex = (url, srgb = true, repeat = 1) => { const t = loader.load(url); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat, repeat); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = low ? 2 : 6; return t; };
  const rich = webgpu && !low;
  const std = (color, roughness = .6, metalness = .2, extra = {}) => { const { phys = null, ...rest } = extra, base = { color, roughness, metalness, ...rest };
    if (!rich || !phys) return new T.MeshStandardMaterial(base);
    const m = new T.MeshPhysicalMaterial({ ...base, ...phys }); m.userData.webgpuPhysical = true; return m; };
  const coat = (c, r = .3) => ({ phys: { clearcoat: c, clearcoatRoughness: r } });
  const glow = color => new T.MeshBasicMaterial({ color, toneMapped: false });
  const additive = (color, opacity = .6, map = null) => new T.MeshBasicMaterial({ color, map, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  const M = {
    asphalt: std(0x7c8186, .55, .1, { ...coat(.55, .25), map: tex('./assets/cc0/vesper-asphalt_diff_512.jpg', true, 10) }),
    concrete: std(0x9a9a96, .9, .02, { map: tex('./assets/cc0/vesper-concrete_diff_512.jpg', true, 2) }),
    galva: std(0xaeb8bf, .38, .75, { ...coat(.3, .3), map: tex('./assets/cc0/vesper-steel_diff_512.jpg', true, 2) }),
    paint: std(0xd9d9d2, .55, .2, { ...coat(.45, .3), map: tex('./assets/cc0/vesper-paint_diff_512.jpg', true, 2) }),
    dark: std(0x1a2028, .5, .6, coat(.25, .4)), black: std(0x0b0d10, .6, .3), rubber: std(0x111214, .9, 0), glass: std(0x989898, .05, .6, { transparent: true, opacity: .35 }),
    white: std(0xe8ebee, .35, .25, coat(.6, .15)), red: std(0xb5161e, .4, .3, coat(.6, .15)), yellow: std(0xd9b021, .5, .2, coat(.5, .2)), rust: std(0x7a4a32, .8, .4), container: [0x5a8fae, 0xc0573f, 0x6f9f5f].map(c => std(c, .5, .18, { ...coat(.35, .35), map: tex('./assets/cc0/corrugated_iron_diff_512.jpg', true, 1), ...(low ? {} : { normalMap: tex('./assets/cc0/corrugated_iron_normal_512.jpg', false, 1), roughnessMap: tex('./assets/cc0/corrugated_iron_rough_512.jpg', false, 1) }) })),
    neonCyan: glow(0x5fe0f0), neonPink: glow(0xff4fa1), neonAmber: glow(0xffb35c), neonRed: glow(0xff2f45), neonWhite: glow(0xe8f6ff)
  };
  // Replace aliases with matching local photographic albedo/relief sets; preserve transforms and tints.
  photo.bind(M.asphalt,'./assets/cc0/vesper-asphalt_diff_512.jpg');
  photo.bind(M.concrete,'./assets/cc0/vesper-concrete_diff_512.jpg');
  photo.bind(M.galva,'./assets/cc0/vesper-steel_diff_512.jpg');
  // Reuse the locally documented scans for painted equipment and oxidized steel.
  M.paint.map=tex('./assets/cc0/rusty_painted_metal_diff_512.jpg',true,1);photo.bind(M.paint,'./assets/cc0/rusty_painted_metal_diff_512.jpg');
  M.rust.map=tex('./assets/ligne9/l9-green_metal_rust_diff_512.jpg',true,1);photo.bind(M.rust,'./assets/ligne9/l9-green_metal_rust_diff_512.jpg');
  stats.serviceEnvelopes=buildM03ServiceEnvelopes(T,root,{M,low:low||compact});
  stats.backOfHouse=attachM03BackOfHouse(T,root,sector.meta,extraObstacles(),M);
  const collapse=createInterchangeArt(T,scene,{low:low||compact,M,characterId});
  const smokeEmitter=new T.Vector3();
  const collapseMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const environmentDepth=installM03EnvironmentDepth(T,scene,root,M,{low:low||compact});
  let cc0=null;
  // Thick boxes get rounded edges (soft-pieces.js); thin strips stay plain.
  const box = (m, x, y, z, w, h, d, parent = root, ry = 0) => { const o = new T.Mesh(softEnough(w, h, d) ? softCube(T).clone().scale(w, h, d) : new T.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.rotation.y = ry; o.castShadow = false; o.receiveShadow = true; return add(o, parent); };
  // Visible steelwork matches the three physical landing slabs.
  for(const p of A3_LANDING_SLABS)box(M.galva,(p.x1+p.x2)/2,p.y1,(p.z1+p.z2)/2,p.x2-p.x1,p.y2-p.y1,p.z2-p.z1);
  for(const x of A3_GUARD_X){
    for(const z of A3_GUARD_POSTS)box(M.galva,x,A3_PAD_Y,z,.067,1.04,.067);
    for(const y of A3_GUARD_RAILS)box(M.galva,x,A3_PAD_Y+y,(A3_OPENING.z1+A3_OPENING.z2)/2,.073,.06,A3_OPENING.z2-A3_OPENING.z1);
  }
  box(M.galva,-9.0,5.035,A3_OPENING.z1-.015,3.015,.125,.095);
  const FONT = 'system-ui,"Segoe UI",Arial,sans-serif';
  const signTex = (lines, { bg = '#0b0d10', fg = '#f2f4f2', w = 512, h = 128, border = null } = {}) => canvasTexture(T, w, h, (c, W, H) => {
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); }
    if (border) { c.strokeStyle = border; c.lineWidth = Math.max(4, H * .05); c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth); }
    const rows = Array.isArray(lines) ? lines : [lines]; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    rows.forEach((row, k) => { c.font = `${k ? 700 : 900} ${Math.round(H * (k ? .2 : .42) / Math.max(1, rows.length * .7))}px ${FONT}`; c.fillText(row, W / 2, H * (rows.length === 1 ? .52 : (k + .8) / (rows.length + .6)), W * .92); });
  });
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
  const sign = (lines,x,y,z,yaw,w,h,opts={},lit=true)=>{const rows=Array.isArray(lines)?lines:[lines];const board=createMapInfoPanel(T,{title:rows[0],subtitle:rows.slice(1).join(' · '),sector:'VESPER / SECTEUR 03',width:w,height:h,low,style:'physical',wear:lit?.30:.58});board.position.set(x,y,z);board.rotation.y=yaw;root.add(board);return board;};

  const signs = createSignage(T, { root, low });
  // Wayfinding towards the annex, the workshop and the freight station.
  function buildCity() {
    for(const p of M03_GUIDE_PLATES){
      const o=createMapInfoPanel(T,{title:p.title,subtitle:p.sub,arrow:p.arrow,picto:p.picto,sector:'VESPER · 03',width:p.w,height:p.h,accent:p.color,style:'physical',wear:.42,low});
      o.position.set(p.x,p.y,p.z);o.rotation.y=p.yaw;
      for(const face of o.children)if(face.material?.map){
        face.material.emissive.setHex(0xffffff);face.material.emissiveMap=face.material.map;face.material.emissiveIntensity=.33;
      }
      add(o);
      // The A3 plate uses a small return off the actual handrail.
      if(p.id==='a3')box(M.galva,p.x,.92,p.z-.079,.094,.29,.145);
    }
    // Perimeter warning on the beacon's service mast instead of across the street.
  }

  // ---------- East zone: ground, interchange, freight station ----------
  function buildEast() {
    const ground = new T.Mesh(new T.PlaneGeometry(40, 70), M.asphalt); ground.rotation.x = -Math.PI / 2; ground.position.set(80, .006, -64); ground.receiveShadow = true; add(ground);
    // Lane markings: white/red (W03), the van lane x 78…82 kept clear.
    for (let z = -96; z < -32; z += 4) for(const x of [78,82])box(M.white, x, .012, z, .12, .005, 1.65);
    for (let x = 64; x < 96; x += 3) box(M.red, x, .012, -72, 1.4, .005, .3);
    const east = extraObstacles();
    createM03SoundWalls(T,root,east.filter(o=>o.look==='noise'),M);
    const freight=createM03bisFreight(T,root,{low:low||compact});stats.freightFitout=freight.stats();
    const infrastructure=createServiceInfrastructure(T,root,M,{low});stats.freightTruss=infrastructure.freightTruss;stats.interchangeRamp=infrastructure.ramp;animated.push(t=>infrastructure.update(t));

    // Wrecks: a car, a crashed truck, an AEGIS van from two days ago (the one ORDRE stopped), concrete barriers.
    car(68, -42, 0); car(90, -44, Math.PI / 2, M.rust);
    truck(70, -66, 0, M.paint, 'TRANSPORTS VESPER');
    const wreck=aegisVan(92,-66,Math.PI/2,true);
    const residual=Array.from({length:low?2:4},()=>new T.Sprite(new T.SpriteMaterial({
      map:halo,color:0x85848a,transparent:true,opacity:0,depthWrite:false
    })));
    const from=new T.Vector3(), hood=-VAN.halfLength*.72;
    for(const s of residual){s.visible=false;root.add(s);}
    stats.wreckPlume={sources:1,cards:residual.length};
    animated.push((t,dt,eye)=>{
      const fixed=collapseMotion?.matches;wreck.g.updateWorldMatrix(true,false);
      wreck.g.localToWorld(from.set(.28,1.66,hood));
      for(const [i,s] of residual.entries()){
        s.visible=Math.hypot(eye.x-from.x,eye.z-from.z)<28;
        if(!s.visible)continue;
        const age=fixed?.25+.14*i:(t*.24+i*.41)%1;
        s.position.set(from.x+.46*age,from.y+age*2.35,from.z-.77*age);
        s.scale.set(.55+1.65*age,.46+1.45*age,1);
        s.material.opacity=fixed?.14:.43*Math.sin(Math.PI*age);
      }
    });
    for (const o of east.filter(o=>o.kind==='barrier')) {
      const model=createM03RoadBarrier(T,M,o.hx*2,o.height,o.hz*2,low);
      model.position.set(o.x,o.y,o.z);add(model);
    }
    winchPost(70, -46);
    // Freight station: tracks, the medical train, platform edge, containers, booth, gantry.
    for (const z of [-96.6, -95.4]) box(M.galva, 80, 0, z, 34, .14, .12);
    for (let x = 64; x < 96; x += 1.2) box(M.dark, x, 0, -96, .3, .08, 2.4);
    train();
    for (let x = 64; x < 96; x += 2) box(x % 4 ? M.yellow : M.black, x, .01, -93.6, 1, .006, .3);
    containers();
    booth();
    arrimagePost(72, -86);
    // Lamp posts along the service lane and the interchange (each one is also a source of the light pool).
    for (const [x, z, k] of [[20, -33.4, 0], [34, -33.4, 1], [48, -33.4, 0], [62, -33.4, 1], [74, -32, 0], [86, -32, 1], [64.4, -50, 0], [64.4, -66, 1], [95.6, -60, 0], [95.6, -72, 1], [64.4, -90, 0]]) lampPost(x, z, k);

    signs.hazard('CHARGE LOURDE', { sub: 'DIRECTOIRE · FRET SÉCURISÉ', picto: 'warn', w: 1.4, h: .7, x: 92, y: 2.3, z: -80.68, yaw: 0 });
  }
  function wheelSet(g, L, W, r = .45) { for (const sx of [L / 2 - 1, -L / 2 + 1]) for (const sz of [-1, 1]) { const w = new T.Mesh(new T.CylinderGeometry(r, r, .3, 16), M.rubber); w.rotation.x = Math.PI / 2; w.position.set(sx, r, sz * (W / 2 - .05)); g.add(w); } }
  function car(x,z,yaw,body=M.paint){
    const g=createCivilCar(T,{length:4.2,width:1.9,low,
      M:{...M,red:body,redGlow:M.neonRed,yellow:M.yellow,
        steel:M.galva,white:M.white,black:M.black,glass:M.glass}});
    g.position.set(x,0,z);g.rotation.y=yaw;g.rotation.z=.04;
    add(g);return g;
  }
  function truck(x,z,yaw,body,label){
    const g=createFreightTruck(T,{length:8,width:2.5,low,
      M:{...M,helixWhite:body,helixRed:M.red,steel:M.galva,
        black:M.black,dark:M.dark,glass:M.glass}});
    g.position.set(x,0,z);g.rotation.y=yaw;add(g);
    const signMaterial=new T.MeshStandardMaterial({
      map:signTex(label,{bg:null,fg:'#2a3a48',w:512,h:96}),
      transparent:true,alphaTest:.05,roughness:.85
    });
    const t=new T.Mesh(new T.PlaneGeometry(3.65,.65),signMaterial);
    t.position.set(-1.05,2.25,1.285);g.add(t);
    g.rotation.x=.03;return g;
  }
  // Inès keeps the real moving ambulance and its existing siren/light states.
  // The cabin and medical compartment now reuse the detailed AEGIS rescue model.
  function aegisVan(x,z,yaw,burnt=false){
    const g=new T.Group();g.position.set(x,0,z);g.rotation.y=yaw;add(g);
    const L=VAN.halfLength*2,W=VAN.halfWidth*2;
    const body=createRescueVehicle(T,{kind:'ambulance',length:L,width:W,low,burnt,
      livery:burnt?'original':'aegis-worn',fieldMarkings:!burnt});
    // Model +X front -> mission vehicle -Z front.
    body.rotation.y=Math.PI/2;g.add(body);
    if(burnt){g.rotation.z=.12;return {g};}
    const lights=[];body.traverse(o=>{if(o.isMesh&&o.material?.color?.getHex()===0x0066c9)lights.push(o);});
    const head=new T.SpotLight(0xfff4e0,low?0:26,26,.55,.6,1.4);
    head.position.set(0,1.1,-L/2);head.target.position.set(0,0,-L/2-12);
    g.add(head);g.add(head.target);
    const flash=new T.PointLight(0x3a72ff,0,14,2);
    flash.position.set(0,3.25,-L/2+1);g.add(flash);
    return {g,lights,flash,body};
  }
  function winchPost(x,z){
    // The accessible side is the controller; the actual pull comes from the far-side winch.
    const g=new T.Group();g.name='Treuil / coffret de commande déporté';g.position.set(x,0,z);add(g);
    box(M.concrete,0,0,0,.87,.10,.86,g);
    box(M.dark,0,.10,0,.62,.16,.60,g);
    for(const side of [-1,1])box(M.galva,side*.23,.26,0,.075,.39,.24,g);
    box(M.yellow,0,.54,0,.73,.60,.53,g);
    box(M.dark,0,.625,.267,.64,.41,.035,g);
    box(M.galva,0,1.235,0,.785,.065,.66,g);
    box(M.yellow,0,1.127,0,.71,.12,.58,g);
    for(const side of [-1,1])box(M.galva,side*.331,.645,.29,.052,.095,.055,g);
    const beacon=new T.Mesh(new T.CylinderGeometry(.032,.032,.018,8),M.neonAmber);
    beacon.rotation.x=Math.PI/2;beacon.position.set(.248,1.05,.31);g.add(beacon);
  }
  function lampPost(x, z, k) {
    const pole = new T.Mesh(new T.CylinderGeometry(.09, .12, 7, 8), M.galva); pole.position.set(x, 3.5, z); add(pole);
    // A hood, diffuser and end plates form a physical luminaire around the light source.
    box(M.dark, x, 6.97, z, 1.35, .16, .52);
    box(k ? M.neonAmber : M.neonWhite, x, 6.93, z, 1.1, .04, .32);
    for (const side of [-1, 1]) box(M.galva, x + side * .62, 6.91, z, .09, .2, .54);
    box(M.galva, x, 6.8, z, .13, .17, .13);
    sources.push({ x, y: 6.8, z, color: new T.Color(k ? 0xffb070 : 0xdcecff), intensity: 14, range: 20 });
  }
  function arrimagePost(x, z) {
    box(M.galva,x,0,z,.9,.10,.9);
    for(const side of [-1,1]){
      const post=new T.Mesh(new T.CylinderGeometry(.10,.13,.83,low?10:18),M.dark);post.position.set(x+side*.23,.515,z);add(post);
      box(M.yellow,x+side*.23,.87,z,.24,.07,.24);
    }
    const cleat=new T.Mesh(new T.CylinderGeometry(.075,.075,.75,low?10:18),M.galva);cleat.rotation.z=Math.PI/2;cleat.position.set(x,1.03,z);add(cleat);
    box(M.galva,x,.507,z+.095,.70,.236,.065);
    signs.hazard('ARRIMAGE',{sub:'DÉGAGER LE PORTIQUE',w:.64,h:.214,x,y:.625,z:z+.15,yaw:0});
  }
  function train() {
    const cars=[[67,'LOCO'],[76,'SANITAIRE 7'],[85,'SANITAIRE 7'],[93.5,'FRET']];
    for(const [x,name] of cars){
      const L=name==='FRET'?5:8.4;
      const wagon=createMedicalRailcar(T,{length:L,width:3,height:4,low,locomotive:name==='LOCO',freight:name==='FRET',stretcherDoor:x===LIFT.coachX?LIFT.x-x:null,M});
      wagon.position.set(x,0,-96);add(wagon);
      if(name.startsWith('SANITAIRE')){
        const label=new T.Mesh(new T.PlaneGeometry(x===LIFT.coachX?2.54:3.45,.45),
          new T.MeshBasicMaterial({map:signTex(['✚ '+name,'ANNEAU LOGISTIQUE'],
          {bg:'#e8ebee',fg:'#c1121f',w:512,h:128}),toneMapped:false}));
        label.position.set(x-(x===LIFT.coachX ? .6 : 0),1.88,-94.44);add(label);
        const stripe=new T.Mesh(new T.BoxGeometry(L-.25,.12,.038),M.red);
        stripe.position.set(x,3.12,-94.43);add(stripe);
      }
    }
    // Hinged service plate keeps the loading choreography and now supports player feet.
    createM03LoadingRamp(T,root,M,{low});
    add(createStretcherLift(T,M,{low:low||compact}));
    // Two work lights fixed to the coach face illuminate the ramp, not the whole platform.
    const rampLights=[77.45,82.55].map(x=>({position:[x,3.54,-94.22],size:[.39,.31,.38],rotation:[-.22,0,0],color:0xe9f1fb}));
    createIndustrialLightBatch(T,root,rampLights,{kind:'highbay',low});
    for(const f of rampLights){const [x,y,z]=f.position;sources.push({x,y:.16+y,z:z+.14,color:new T.Color(f.color),intensity:44,range:11.5});}
    stats.loadingFixtures=rampLights.length;
  }
  function containers() {
    for (const [x, z, w, d, k] of [[67, -80, 2.6, 6, 0], [92, -82, 6, 2.6, 1], [68, -88, 2.6, 4.8, 2]]) {
      const c=createCargoContainer(T,{length:Math.max(w,d),width:Math.min(w,d),height:2.7,M,low,body:M.container[k]});
      c.position.set(x,0,z);c.rotation.y=w>d?0:Math.PI/2;add(c);
    }
    const upper=createCargoContainer(T,{length:6,width:2.6,height:2.7,M,low,body:M.container[1]});upper.position.set(67,2.7,-80);upper.rotation.y=Math.PI/2;add(upper);
  }
  function booth() {
    const office=createFunctionalProp(T,'booth',{w:6,d:6,h:3.2,low,M:{
      ...M,paintedMetal:M.galva,steel:M.galva,glass:M.glass,dark:M.dark
    }});
    office.position.set(93,0,-75);add(office);
    // A real framed west wall carries the weather station instead of floating it in the open shelter.
    const cladding=M.galva.clone();
    cladding.color.setHex(0x687476);cladding.emissive.setHex(0x4d5651);cladding.emissiveIntensity=.24;
    for(const z of [-75.57,-74.43]){
      box(cladding,90.078,.04,z,.156,3.06,.112);
      box(M.dark,90.078,.0,z,.152,.075,.216);
    }
    box(cladding,90.044,.76,-75,.148,1.04,1.14);
    box(M.galva,90.061,1.80,-75,.142,.077,1.18);
    box(M.galva,90.061,2.77,-75,.142,.077,1.18);
    const glassPane=new T.Mesh(new T.PlaneGeometry(1.02,.92),M.glass);
    glassPane.position.set(90.04,2.313,-75);glassPane.rotation.y=-Math.PI/2;add(glassPane);
    // Two-part bracket is bolted to the booth's west-facing corner post.
    box(M.galva,90.172,1.48,-72.42,.082,.32,.71);
    const plaque=sign(['RÉGULATION','GARE DE FRET 03'],90.103,1.64,-72.42,-Math.PI/2,.67,.29,{},false);
    for(const f of plaque.children)if(f.material?.map){
      f.material.emissive.setHex(0xffffff);f.material.emissiveMap=f.material.map;f.material.emissiveIntensity=.24;
    }
    box(M.neonAmber,89.993,2.76,-75,.014,.028,.76);
  }

  // ---------- The avenue: ORDRE barrier, tracking beacon at the fracture ----------
  const movable = new Map();
  const barrierPosts = [];
  function buildBarrier() {
    const b = MOVABLE.barriere;
    for (const side of [-1,1]) {
      const head=createFunctionalProp(T,'cabinet',{w:.68,d:.69,h:1.55,low,compact:true,M:{...M,paintedMetal:M.galva}});
      head.position.set(side*9.6,0,b.z);barrierPosts.push(add(head));
      const lamp=new T.Mesh(new T.SphereGeometry(.089,low?8:14,8,0,TAU,0,Math.PI*.5),M.neonRed);
      lamp.position.set(side*9.6,1.53,b.z);barrierPosts.push(add(lamp));
    }
    const pivot = new T.Group(); pivot.position.set(-9.6,1.2,b.z);add(pivot);
    pivot.name='M03 / bras de contrôle du Directoire';
    const g=new Assembly();
    const part=(material,size,at,edge=.005)=>{const mesh=bevelBox(...size,edge,1);g.add(mesh,material,matrix(at),false);mesh.dispose();};
    for (const y of [-.125,.125]) part(M.galva,[18.6,.062,.19],[9.3,y,0],.014);
    for (let x=.6;x<18.5;x+=1.08) {
      part(M.red,[.086,.20,.18],[x,0,0]);
      const brace=limb([x,-.095,0],[Math.min(18.57,x+.98),.095,0],.018,.018,6);
      g.add(brace,M.dark,null,false);brace.dispose();
      part(M.white,[.24,.054,.03],[x+.28,.02,.114],.005);
    }
    for (const x of [.15,18.42]) part(M.dark,[.31,.29,.26],[x,0,0],.022);
    for (const z of [-.102,.102]) {
      part(M.galva,[1.58,.20,.023],[9.7,.222,z],.005);
      for (const x of [9.07,10.33]) part(M.dark,[.051,.20,.034],[x,.16,z],.004);
    }
    g.build(pivot);g.items.forEach(part=>part.geometry.dispose());
    const board = sign(['BARRAGE 03','DIRECTOIRE'],9.7,.222,.12,0,1.5,.18,{},false);
    pivot.add(board);
    movable.set('barriere', { open: 0, target: 0, apply: v => { pivot.rotation.z = v * 1.35; } });
  }
  function buildTrailer() {
    const o = MOVABLE.remorque, g = new T.Group(); g.position.set(o.x, 0, o.z);g.name='remorque de fret'; add(g);
    g.add(createFreightTrailer(T,{length:o.hx*2,width:o.hz*2,height:o.height,M,low}));
    const s = new T.Mesh(new T.PlaneGeometry(6, .8), new T.MeshStandardMaterial({ map: signTex('DIRECTOIRE · FRET SÉCURISÉ', { bg: null, fg: '#e9ecee', w: 512, h: 80 }), transparent: true, alphaTest: .05 })); s.position.set(0, 2.4, o.hz + .065); g.add(s);
    g.rotation.y = .1;
    const D=M03_RECOVERY, outlet=new T.Vector3(D.cableOutlet.x,D.cableOutlet.y,D.cableOutlet.z);
    const unit=new T.Group();unit.name='Treuil / bloc moteur côté dégagement';unit.position.set(D.x,0,D.z);add(unit);
    box(M.concrete,0,0,0,1.16,.145,1.15,unit);
    box(M.dark,0,.145,0,1.025,.105,1.03,unit);
    for(const side of [-1,1]){
      box(M.yellow,side*.39,.25,0,.17,.71,.73,unit);
      for(const axial of [-1,1]){
        const bolt=new T.Mesh(new T.CylinderGeometry(.051,.051,.035,6),M.galva);
        bolt.position.set(side*.44,.153,axial*.40);unit.add(bolt);
      }
    }
    const drum=new T.Group();drum.position.set(0,.64,0);unit.add(drum);
    const wheel=(r,w,x,mat)=>{const mesh=new T.Mesh(new T.CylinderGeometry(r,r,w,low?10:16),mat);mesh.rotation.z=Math.PI/2;mesh.position.x=x;drum.add(mesh);};
    wheel(.205,.55,0,M.dark);
    for(const side of [-1,1]){
      wheel(.248,.054,side*.282,M.galva);
      box(M.dark,side*.315,.12,.04,.016,.105,.043,drum);
    }
    for(let i=0;i<7;i++)wheel(.219,.025,(i-3)*.06,M.galva);
    box(M.yellow,0,.91,-.071,.87,.088,.44,unit);
    box(M.dark,0,.54,.508,.47,.055,.13,unit);
    box(M.galva,.20,.581,.508,.07,.17,.13,unit);box(M.galva,-.20,.581,.508,.07,.17,.13,unit);
    box(M.galva,0,.71,.508,.47,.055,.13,unit);
    box(M.neonAmber,.33,.79,.37,.045,.045,.045,unit);
    const lead=new T.Mesh(new T.CylinderGeometry(.025,.025,.395,6),M.galva);
    lead.rotation.x=Math.PI/2;lead.position.set(0,.65,.382);unit.add(lead);
    const hitch=new T.Mesh(new T.TorusGeometry(.065,.022,6,12),M.galva);
    hitch.position.set(...D.hitch);hitch.rotation.y=Math.PI/2;g.add(hitch);
    box(M.galva,6.52,.958,0,.225,.16,.265,g);
    const cable=new T.Mesh(new T.CylinderGeometry(.025,.025,1,6),M.galva);cable.name='Treuil / câble tendu';add(cable);
    const point=new T.Vector3(),delta=new T.Vector3(),up=new T.Vector3(0,1,0);
    const start=m03TrailerHitch(m03TrailerPose(o,0)), firstLength=outlet.distanceTo(new T.Vector3(start.x,start.y,start.z));
    movable.set('remorque', {open:0,target:0,apply:v=>{
      const pose=m03TrailerPose(o,v),hook=m03TrailerHitch(pose);
      g.position.set(pose.x,0,pose.z);g.rotation.y=pose.yaw;
      point.set(hook.x,hook.y,hook.z);delta.subVectors(point,outlet);
      const length=delta.length();
      cable.visible=v<.99;cable.position.copy(outlet).lerp(point,.5);cable.scale.y=length;
      cable.quaternion.setFromUnitVectors(up,delta.multiplyScalar(1/length));
      drum.rotation.x=(firstLength-length)/.219;
    }});
  }
  let beacon = null;
  function buildBeacon() {
    const g = new T.Group(); g.position.set(0, 0, -93.6); add(g);
    box(M.galva,0,0,0,.85,.16,.85,g);
    const mast = new T.Mesh(new T.CylinderGeometry(.18, .3, 4.2, 10), M.dark); mast.position.y = 2.1; g.add(mast);
    box(M.dark,0,1.26,.205,.71,.29,.12,g);
    const warning=sign(['PÉRIMÈTRE PINK','ACCÈS INTERDIT'],0,1.405,.284,0,.65,.25,{},false);g.add(warning);
    const head=new T.Group();head.name='Balise ORDRE / antennes et capteur rotatif';head.position.y=4.5;g.add(head);
    const hub=new T.Mesh(new T.CylinderGeometry(.32,.38,.58,low?10:18),M.galva);head.add(hub);
    for(const side of [-1,1]){
      const array=new T.Mesh(softCube(T,.03).clone().scale(.18,.85,.55),M.dark);array.position.set(side*.44,.13,0);array.rotation.z=side*-.15;head.add(array);
      for(let y=-.12;y<.5;y+=.15){const band=new T.Mesh(new T.BoxGeometry(.19,.025,.49),M.galva);band.position.set(side*.44,y,0);head.add(band);}
    }
    const indicator=new T.Mesh(new T.CylinderGeometry(.12,.12,.07,low?10:18),M.neonRed.clone());indicator.rotation.x=Math.PI/2;indicator.position.set(0,.03,.37);head.add(indicator);
    const lens=new T.Mesh(new T.TorusGeometry(.15,.025,6,18),M.dark);lens.position.copy(indicator.position);head.add(lens);
    const beam = new T.Mesh(new T.CylinderGeometry(.15, .5, 60, 12, 1, true), additive(0xff2f45, .25)); beam.position.y = 34; g.add(beam);
    // Real beacon indicator and mast are the signal; no floor target ring.
    beacon = { g, head,indicator, beam, off: 0 };
  }

  // ---------- Interaction markers ----------
  const devices = new Map();
  function buildDevices() {
    for (const it of INTERACTIONS) {
      const g = new T.Group();g.name='borne mission / '+it.id; g.position.set(it.x, (it.y || 0), it.z); add(g);
      const gem = new T.Mesh(new T.CylinderGeometry(.055,.055,.035,12), new T.MeshBasicMaterial({ color: 0xffb35c, toneMapped: false })); gem.rotation.x=Math.PI/2;gem.position.set(.17,1.2,.0475);g.add(gem);
      const sheltered=createM03WeatherStation(T,it,{M,signTex});
      if(sheltered) {
        g.add(sheltered.unit);
        sheltered.unit.add(gem);
        gem.scale.setScalar(.32);
        gem.position.set(...sheltered.led);
      } else if (it.log && !it.id.startsWith('doc-')) { const screen=new T.MeshBasicMaterial({map:hardwareDisplay(T,'helix'),toneMapped:false});const stand=createFunctionalProp(T,'terminal',{w:.58,d:.5,h:1.28,low,M:{...M,glass:screen}});g.add(stand); }
      else if (it.id.startsWith('doc-')) { const stand=createFunctionalProp(T,'terminal',{w:.52,d:.45,h:1.25,low,M});g.add(stand);const paper = new T.Mesh(new T.PlaneGeometry(.3, .4), std(0xe8e1cf, .9, 0, { side: T.DoubleSide })); paper.position.set(0, 1.15, 0); paper.rotation.x = -.3; g.add(paper); }
      let control=null;
      if(["alimentation", "balise", "transfo", "barriere", "treuil", "arrimage", "chaine"].includes(it.id)){
        const face=it.id==='chaine'?FACTORY_CONTROL_FACE:OBJECTIVE_STATIONS.find(s=>s.id===it.id);
        const mount=new T.Group();mount.name='Fixation / '+face.support;
        mount.position.set(face.x-it.x,face.y-(it.y||0),face.z-it.z);
        mount.rotation.y=face.yaw;g.add(mount);
        const cabinetMounted=it.id==='treuil'||it.id==='arrimage';
        const height=it.id==='chaine'?1.005:cabinetMounted?1.03:1.35;
        const bracket=new T.Mesh(new T.BoxGeometry(.37,.31,.095),M.dark);bracket.position.set(0,height,.014);if(it.id!=='chaine'&&it.id!=='treuil')mount.add(bracket);
        if(it.id==='balise'||it.id==='barriere'){
          // Retrofitted protective wings stay within the original post footprint.
          for(const x of [-.192,.192]){
            box(M.galva,x,height,.045,.043,.31,.13,mount);
            box(M.dark,x,height-.17,.04,.055,.022,.13,mount);
          }
          box(M.galva,0,height-.197,.026,.072,.118,.074,mount);
          box(M.dark,0,height-.322,-.009,.032,.18,.042,mount);
        }
        if(it.id==='arrimage'){
          const cabinet=createFunctionalProp(T,'cabinet',{w:.90,d:.90,h:1.30,low,compact:true,M:{...M,paintedMetal:M.galva}});
          cabinet.position.set(0,0,-.47);mount.add(cabinet);
        }
        if(it.id==='balise'){
          const plaque=createMapInfoPanel(T,{title:'BROUILLAGE ORDRE',subtitle:'ACCÈS DEPUIS LE RELAIS A3',sector:'VESPER · 03',width:.69,height:.208,style:'physical',wear:.38,low});
          plaque.position.set(0,1.64,.144);mount.add(plaque);
          box(M.dark,0,1.54,.097,.46,.24,.082,mount);
        }

        control=createModernSwitch(T,mount,{y:height,z:it.id==='chaine'?.010:it.id==='treuil'?.015:.06,scale:it.id==='chaine'?.32:it.id==='treuil'?.36:cabinetMounted?.52:.72,variant:it.id==='chaine'?'breaker':it.id==='treuil'?'rotary':it.id==='arrimage'?'access':switchVariant(it.id),id:it.id,label:it.id==='treuil'?'TREUIL':it.id==='arrimage'?'ARRIMAGE':it.id.replaceAll('-',' '),onLabel:it.id==='chaine'?'CHAÎNE ARRÊTÉE':it.id==='treuil'?'TREUIL ACTIVÉ':it.id==='arrimage'?'ARRIMAGE LANCÉ':/disj|stab|balise/.test(it.id)?'CIRCUIT ISOLÉ':'VALIDÉ',low});
      }
      const station=!it.log&&!control?createObjectiveStation(T,g,it,{chapter:3,low,local:true}):null;
      devices.set(it.id, { it, g, gem, control, station, sheltered, done: false, available: false });
    }
  }
  function updateDevices(t, eye, dt) {
    const blink = .5 + .5 * Math.sin(t * 5);
    for (const d of devices.values()) {
      d.control?.setState(d.done,{available:d.available,dt});
      const doc = !!d.it.log, color = d.done ? 0x3dff8a : doc ? 0xe8f6ff : d.available ? 0xffb35c : 0x3a2a1a;
      d.gem.material.color.set(color);
      const show = d.available || (doc && !d.done) || d.done;
      d.gem.visible=show&&!d.control&&!d.station; d.station?.setState(d.done,d.available);
      if(!d.sheltered)d.gem.position.y=d.it.log?1.2:1.34;

      if (eye && Math.hypot(eye.x - d.it.x, eye.z - d.it.z) > 60) d.g.visible = false; else d.g.visible = true;
    }
  }

  // ---------- Light pool, halos, rain ----------
  const lamps = [];
  for (let z = 58; z > -96; z -= 16) for (const s of [-1, 1]) lamps.push({ x: s * 11.4, y: 6.4, z, color: new T.Color(z>20 ? 0xffc28b : s>0 ? 0xf3c89d : 0xdbe4ec), intensity: z>20 ? 16 : 9, range: 18 });
  const sources = [...spots.slice(0, low ? 40 : 90).map(s => ({ x: s.x, y: s.y, z: s.z, color: new T.Color(s.r, s.g, s.b).multiplyScalar(1.2), intensity: 6 + Math.min(10, s.area * 2), range: 12 })), ...lamps,
    { x: 80, y: 9, z: -86, color: new T.Color(0xfff3dc), intensity: 30, range: 24 }, { x: 80, y: 9, z: -60, color: new T.Color(0xfff3dc), intensity: 20, range: 22 }, { x: 80, y: 9, z: -42, color: new T.Color(0xffc890), intensity: 16, range: 20 }];
  const facade=createM03bisAnnexFacade(T,root);sources.push(...facade.points);
  const POOL = low ? 3 : 6;
  const pool = Array.from({ length: POOL }, () => { const l = new T.PointLight(0xffffff, 0, 14, 1.7); add(l, scene); return { l, s: null, level: 0 }; });
  function updatePool(dt, eye) {
    const wanted = sources.filter(s=>s.enabled!==false).map(s => ({ s, d: Math.hypot(s.x - eye.x, s.y - eye.y, s.z - eye.z) / Math.sqrt(s.intensity / 8) })).filter(o => o.d < 26).sort((a, b) => a.d - b.d).slice(0, POOL).map(o => o.s);
    const set = new Set(wanted);
    for (const slot of pool) { if (slot.s && !set.has(slot.s)) slot.level = Math.max(0, slot.level - dt * 6); else if (slot.s) slot.level = Math.min(1, slot.level + dt * 5); if (slot.level <= 0) slot.s = null; }
    for (const s of wanted) if (!pool.some(p => p.s === s)) { const free = pool.find(p => !p.s); if (free) { free.s = s; free.level = 0; } }
    for (const slot of pool) { const s = slot.s; if (!s) { slot.l.intensity = 0; continue; } slot.l.position.set(s.x, s.y - .4, s.z); slot.l.color.copy(s.color); slot.l.distance = s.range; slot.l.intensity = s.intensity * slot.level; }
    stats.lights = pool.filter(p => p.s).length;
  }
  // Soft halos on the brightest neon (a cheap stand-in for bloom).
  const halo = canvasTexture(T, 64, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.25, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const haloCount = Math.min(spots.length, low ? 60 : 160);
  const halos = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: halo, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: true, opacity: .55 }), haloCount);
  halos.frustumCulled = false; add(halos); stats.halos = haloCount;
  const hm = new T.Matrix4(), hq = new T.Quaternion(), hp = new T.Vector3(), hs = new T.Vector3(), up = new T.Vector3(0, 1, 0), tmpE = new T.Euler();
  for (let i = 0; i < haloCount; i++) halos.setColorAt(i, new T.Color(spots[i].r, spots[i].g, spots[i].b));
  function updateHalos(eye) {
    for (let i = 0; i < haloCount; i++) { const s = spots[i], size = 1.6 + Math.min(4, Math.sqrt(s.area) * 1.6); hp.set(s.x, s.y, s.z); hq.setFromEuler(tmpE.set(0, Math.atan2(eye.x - s.x, eye.z - s.z), 0)); halos.setMatrixAt(i, hm.compose(hp, hq, hs.set(size, size, size))); }
    halos.instanceMatrix.needsUpdate = true;
  }
  // Rain around the eye.
  const RAIN = low ? 500 : 1400, rainPos = new Float32Array(RAIN * 6), drops = [];
  for (let i = 0; i < RAIN; i++) drops.push({ x: (rng() - .5) * 60, y: rng() * 24, z: (rng() - .5) * 60, v: 14 + rng() * 6 });
  const rainGeo = new T.BufferGeometry(); rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
  const rain = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: 0x8fb8d6, transparent: true, opacity: low ? .22 : .3, depthWrite: false })); rain.frustumCulled = false; add(rain);
  function updateRain(dt, eye) {
    const covered = m03RainCover; // shared with the rain mix
    for (let i = 0; i < RAIN; i++) { const d = drops[i]; d.y -= d.v * dt; if (d.y < 0) { d.y = 24; d.x = (rng() - .5) * 60; d.z = (rng() - .5) * 60; }
      const x = eye.x + d.x, z = eye.z + d.z, o = i * 6, hide = covered(x, z) ? -50 : 0;
      rainPos[o] = x; rainPos[o + 1] = d.y + hide; rainPos[o + 2] = z; rainPos[o + 3] = x - .05; rainPos[o + 4] = d.y - .5 + hide; rainPos[o + 5] = z - .03; }
    rainGeo.attributes.position.needsUpdate = true;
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


  // ---------- Build ----------
  const factoryMotion=createM03bisFactoryMotion(T,root,{low:low||compact});
  let amb = null, smoke = null, city = null, shafts = null, aidArrival = null;
  const power = { annexe: false };
  const neons=createLevelNeons(T,root,{low,metal:M.galva,back:M.dark,materials:[M.neonCyan,M.neonPink,M.neonAmber,M.neonRed,M.neonWhite]});
  let annexEquipment=null,workshopEquipment=null,places=null;
  function build() {
    buildCity(); buildEast();
    aidArrival=createM03AidArrival(T,root,M,{low:low||compact});
    stats.floorFinish=buildM03FloorFinish(T,root,{low:low||compact,rich});
    stats.industrialFinish=industrialFinish(T,root,M,3,{compact:low||compact});
    cc0=installIndustrialAssets(T,root,3,{compact:low||compact});
    createMedicalPartitions(T,root,M,{low});
    annexEquipment=createM03AnnexEquipment(T,root,M,{low:low||compact});
    workshopEquipment=createM03WorkshopEquipment(T,root,M,{low:low||compact});
    stats.roomFittings=createM03RoomFittings(T,root,M,{low:low||compact});
    stats.interiorFinishes=createM03InteriorFinishes(T,root,M).pieces;
    for(const o of WORKSHOP_EQUIPMENT){const prop=createFunctionalProp(T,o.prop,{w:o.hx*2,d:o.hz*2,h:o.height,low,M});prop.position.set(o.x,0,o.z);root.add(prop);const face=o.prop==='pump'?.51:.75;box(M.dark,o.x,o.height*.5-.13,o.z+face,1.3,.26,.04);sign(o.prop==='pump'?'POMPE HYDRAULIQUE':'GROUPE DE SECOURS',o.x,o.height*.5,o.z+face+.025,0,1.25,.22,{w:512,h:96,bg:'#14212a',fg:'#ffc890'});}

    for(const o of COMBAT_STATIONS){
      const size={w:o.hx*2,d:o.hz*2,h:o.height,low,M};
      const prop=o.kind==='medical-island'&&o.prop==='cabinet'?createAnnexCabinet(T,{...size,low:low||compact}):createFunctionalProp(T,o.prop,size);
      prop.position.set(o.x,0,o.z);root.add(prop);
      if(o.kind==='workshop-island')stats.liftingBenchKit=attachM03LiftingBenchKit(T,root,o,M,{low:low||compact});
    }
    const contacts=createGroundOcclusion(T,root,sectorObstacles(sector.meta,extraObstacles()),{compact:low,floor:.025});stats.contactOcclusion=contacts.stats();
    const streets=createM03Streets(T,root,M,{low:low||compact,sign});
    stats.streets={equipment:streets.equipment.length,zones:streets.coverage};
    root.add(createM03Puddles(T,worldFx.water({color:0x242a2e,puddle:true,refraction:false,opacity:.62}),low));

    const taskLights=[{position:[-29,7.7,31],size:[.8,.55,.8],color:0xa6dfff},{position:[29,6.5,27],size:[.8,.55,.8],color:0xffb47b},
      {position:[-39,7.7,27],size:[.64,.38,.55],color:0xd9e7ed},{position:[39,6.5,31],size:[.64,.38,.55],color:0xffc798}];
    for (const fixture of taskLights) {const [x,y,z]=fixture.position;sources.push({x,y:y-.2,z,color:new T.Color(fixture.color),intensity:20,range:15});}
    createIndustrialLightBatch(T,root,taskLights,{kind:'highbay',low});
    for(const fixture of taskLights){const [x,y,z]=fixture.position,cable=new T.Mesh(new T.CylinderGeometry(.012,.012,.7,6),M.dark);cable.position.set(x,y+.4,z);root.add(cable);if(!low){const source=new T.SpotLight(fixture.color,48,13,.55,.7,1.7);source.position.set(x,y-.15,z);source.target.position.set(x,0,z);root.add(source,source.target);}}
    stats.taskLights=low?0:taskLights.length;
    for(const [x,z,color]of [[-29,31,0x8dd6e8],[29,27,0xb8ccde]])worldFx.fog(root,{x,y:4.1,z,width:4.2,height:7,depth:4.2,color,opacity:.085,beam:true});
    buildBarrier(); buildTrailer(); buildBeacon(); buildDevices();
    for(const [i,s] of sector.meta.stairs.entries())createStairHardware(T,root,{id:'m03-'+i,x:(s.x1+s.x2)/2,halfWidth:(s.x2-s.x1)/2-.05,bottomZ:s.zStart,topZ:s.zEnd,height:s.height},{low,steps:28,stepOffset:.5,rails:'fittings',postCount:11,railInset:-.17,railHeight:1.13,materials:{steel:M.galva,dark:M.dark}});
    amb = aegisVan(-6, 46, 0);
    // Smoke of a damaged van.
    smoke = Array.from({ length: low ? 4 : 8 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: halo, color: 0x444444, transparent: true, opacity: 0, depthWrite: false })); add(s); return s; });
    for (const m of movable.values()) m.apply(0);
    neons.meshes();neons.build();
    // The city around and above the sector (towers, skybridges, traffic, reflections): visual only, no collision.
    try { stats.grounds = createSectorGrounds(T, root, { low, rich }).stats(); } catch (error) { console.warn('M03 / sols des parcelles désactivés', error); }
    try { sectorProps = createSectorProps(T, root, propList.props, { low, rich,webgpu }); stats.props = sectorProps.stats(); } catch (error) { console.warn('M03 / objets modélisés désactivés', error); }
    // The three added places (depot interior, substation, holding yard) and their lights.
    try { places = createAddedPlaces(T, root, { low, rich }); stats.places = places.stats(); for (const l of places.lights) sources.push({ ...l, color: new T.Color(l.color) }); places.onBarrier = () => { for (const o of barrierPosts) o.visible = false; }; } catch (error) { console.warn('M03 / lieux ajoutés désactivés', error); }
    // Volumetric light and dust under the avenue lamps and the lamps of the added places.
    try { shafts = createLightShafts(T, root, [...(places?.lamps || []), ...lamps.map(l => ({ x: l.x * .82, y: l.y - .1, z: l.z, color: l.color.getHex() }))], { low, max: low ? 12 : 40 }); } catch (error) { console.warn('M03 / faisceaux désactivés', error); }
    try { city = createCyberCity(T, root, { low, rich, zoneOnly:true, bounds: sector.meta.bounds,interchangeGap:[-76.8,-52.25] }); stats.city = city.stats(); } catch (error) { console.warn('M03 / ville désactivée', error); city = null; }
  }

  return {
    root, M, build, openPortal, collapse,
    update(t, dt, eye, player, { van = null, beaconOff = false, collapseTime=t, collapseBroken=false, collapsePaused=false } = {}) {
      collapse.update(collapseTime,collapsePaused?0:dt,eye,{broken:collapseBroken,reduced:!!collapseMotion?.matches,player});
      const e = eye.position;
      facade.update(e,!!power.annexe);
      factoryMotion.update(t,e,{powered:power.viaduc,stopped:devices.get('chaine')?.done});
      aidArrival?.update(player||e);annexEquipment?.update(player||e);workshopEquipment?.update(player||e);places?.equipment?.update(player||e);places?.viaductEquipment?.update(player||e);places?.factoryEquipment?.update(player||e);
      worldFx.update(t,e);sectorMeshes.update(t);sectorProps?.update(t,e); updatePool(dt, e); updateHalos(e); updateRain(dt, e); updatePortals(t, dt, e); updateDevices(t, e, dt);
      for (const m of movable.values()) { m.open += Math.sign(m.target - m.open) * Math.min(Math.abs(m.target - m.open), dt * .35); m.apply(m.open); }
      if (beacon) { beacon.off += ((beaconOff ? 1 : 0) - beacon.off) * Math.min(1, dt * 2); const on = 1 - beacon.off;
        beacon.beam.material.opacity = (.18 + .1 * Math.sin(t * 4)) * on; beacon.head.rotation.y = t * .6; beacon.indicator.material.color.set(on > .5 ? 0xff2f45 : 0x3dff8a); }
      if (van && amb) {
        amb.body.userData.updateVehicle?.(dt,{speed:van.moving?VAN.speed:0});
        amb.g.position.set(van.x, 0, van.z); amb.g.rotation.y = van.yaw;
        const flash = Math.sin(t * 9) > 0; for(const lamp of amb.lights)lamp.material.emissiveIntensity=flash?2.5:.12;
        amb.flash.intensity = low ? 0 : (van.moving || van.waiting === 'machines' ? 5 : 2) * (flash ? 1 : .2);
        const hurt = Math.max(0, 1 - van.hp / 60);
        amb.g.updateWorldMatrix(true,false);
        const hood=amb.g.localToWorld(smokeEmitter.set(.27,1.72,-VAN.halfLength*.73));
        const fixed=collapseMotion?.matches;
        smoke.forEach((s,i)=>{
          const k=fixed?.2+i/smoke.length*.48:(t*.29+i/smoke.length)%1;
          s.visible=hurt>.01&&hood.distanceTo(e)<36;
          s.position.set(hood.x+.72*k,hood.y+2.6*k,hood.z-.48*k);
          s.scale.set(.45+1.83*k,.62+1.48*k,1);
          s.material.opacity=hurt*(fixed?.13:.41*Math.sin(Math.PI*k));
        });
      }
      for (const f of animated) f(t, dt, e);
      city?.update(t, dt); shafts?.update(dt);
      signs.update(t);
    },
    setMovable(id, open) { const m = movable.get(id); if (m) m.target = open ? 1 : 0; },
    snapMovable(id, open) { const m = movable.get(id); if (m) { m.target = m.open = open ? 1 : 0; m.apply(m.open); } },
    setPower(zone, on) { power[zone] = !!on; },
    markDone(id, done = true) { const d = devices.get(id); if (d) d.done = done; },
    setAvailable(list) { const set = new Set(list); for (const [id, d] of devices) d.available = set.has(id); },
    stats() { return { ...stats,annexFacade:facade.stats(),factoryMotion:factoryMotion.stats(),annexEquipment:annexEquipment?.stats(),workshopEquipment:workshopEquipment?.stats(),logisticsEquipment:places?.equipment?.stats(),viaductEquipment:places?.viaductEquipment?.stats(),factoryEquipment:places?.factoryEquipment?.stats(),aidArrival:aidArrival?.stats(), collapse:collapse.stats(),environmentDepth:environmentDepth.stats(),cc0:cc0?.stats,photo:photo.stats(),cleanup:propList.cleanup, worldEffects:worldFx.stats(),neons:neons.stats(), sector: sectorMeshes.stats, portals: portals.length, movable: Object.fromEntries([...movable].map(([k, v]) => [k, +v.open.toFixed(2)])), beacon: beacon ? +(1 - beacon.off).toFixed(2) : null }; }
  };
}
