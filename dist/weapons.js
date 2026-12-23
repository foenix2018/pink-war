import {createNanoWeaponCloud,nanoSwapStage} from './nano-weapon-swap.js';
import {WEAPON_PARTS,weaponSupportsPart} from './weapon-attachments.js';
import {makeWeaponAttachment} from './weapon-attachment-models.js';
import {makeGearVisual} from './weapon-gear-models.js';
import {reticleSegments} from './nano-reticles.js';
import {createIEMWeapon,IEM_FRAME,IEM_HOLD} from './voltis-iem.js';
import {createFPSMotion,reloadPose} from './fps-motion.js';
import * as T from './vendor/three.webgpu.min.js';
import { Assembly, bevelBox, profile, turned, matrix } from './geo.js';
import { createGlove } from './hands.js';
import { createEnergyBlade } from './energy-blade.js';
import { installKenneyBlasters } from './kenney-blasters.js';
import {attachNovaAmmo} from './nova-ammo-display.js';
import {createM12Shotgun,M12_FRAME,M12_HOLD} from './m12-shotgun.js';
import {dualRecoilPose} from './weapon-feel.js';
import {createAresX9} from './ares-x9.js';
import {createNexusV9} from './nexus-v9.js';
import {createVX9Orbital} from './vx9-orbital.js';
import {createThornV8} from './thorn-v8.js';
import {createVortexAR7,updateVortexAmmo} from './vortex-ar7.js';
import {createGroza40,GROZA40_FRAME,GROZA40_HOLD} from './groza40.js';

// Every weapon is modelled in one frame: the origin is the centre of its pistol grip (where the palm rests),
// -z is the barrel direction, +y is up. The gloved hand (hands.js) is built in the same frame, so any weapon
// sits in the hand by construction. `support` is where the free hand takes hold (null: a one-handed weapon).
// Ajustement à la main du jeu (sonde du 12 décembre 2026). La main gantée RLH se referme sur une poignée de
// 3,6 × 4,7 cm (hands.js GRIP) ; les modèles d'origine avaient des poignées de 4,5 à 10,5 cm de large et un VX-9 de
// 40 cm. Chaque modèle est mis à l'échelle autour de sa poignée (l'origine), et toutes les cotes exprimées dans le
// repère de l'arme (bouche, main d'appui, viseur, émetteur) sont mises à la même échelle, si bien que la main, la
// visée et les effets restent alignés. THORN et VORTEX gardent en plus une poignée amincie (GRIP_SLIM).
export const WEAPON_FIT = Object.freeze({r9:.6,bloom:.62,lance:.88,thorn:.68,nova:1,aurora:.72,m12:.82,duor9:.6,vortex:.78,iem:.82,groza40:.74});
export const weaponFit = id => WEAPON_FIT[id] ?? 1;
const fitPoint = (p, s) => p && Object.freeze(p.map(v => v * s));
function fitFrame(f) {
  const s = weaponFit(f.id); if (s === 1) return f;
  // The DUO "support" is the left pistol's separation, not a point on the model.
  return Object.freeze({ ...f, muzzle: fitPoint(f.muzzle, s), support: f.dual ? f.support : fitPoint(f.support, s), length: f.length * s, fit: s });
}
const RAW_WEAPON_FRAME = Object.freeze([
  Object.freeze({ id: 'r9', muzzle: Object.freeze([0, .124, -.329]), support: null, length: .40 }),
  Object.freeze({ id: 'bloom', muzzle: Object.freeze([0, .108, -.600]), support: Object.freeze([0, .020, -.400]), length: .93 }),
  Object.freeze({ id: 'lance', muzzle: Object.freeze([0, .071, -.895]), support: Object.freeze([0, -.052, -.30]), length: 1.16 }),
  Object.freeze({ id: 'thorn', muzzle: Object.freeze([0, .12, -.85]), support: Object.freeze([0, -.05, -.34]), length: 1.05 }),
  Object.freeze({ id: 'nova', muzzle: Object.freeze([0, .11, -.655]), support: Object.freeze([0, -.058, -.29]), length: .9 }),
  Object.freeze({ id:'aurora',muzzle:Object.freeze([0,.14,0]),support:null,length:.45,melee:true }),
  M12_FRAME,
  Object.freeze({id:'duor9',muzzle:Object.freeze([0,.124,-.329]),support:Object.freeze([-.44,0,0]),length:.40,dual:true}),
  Object.freeze({id:'vortex',muzzle:Object.freeze([0,.138,-.729]),support:Object.freeze([0,.045,-.41]),length:1.08}),
  IEM_FRAME,
  GROZA40_FRAME
]);
export const WEAPON_FRAME = Object.freeze(RAW_WEAPON_FRAME.map(fitFrame));
// The source GLB / authored files keep their own (unscaled) cotes: tests on those files read this frame.
export const WEAPON_SOURCE_FRAME = RAW_WEAPON_FRAME;
function fitHold(hold, index) {
  const s = weaponFit(RAW_WEAPON_FRAME[index]?.id); if (!hold || s === 1) return hold;
  return Object.freeze({ ...hold, palm: fitPoint(hold.palm, s), support: index === 7 ? hold.support : fitPoint(hold.support, s) });
}
// The Kenney blasters are placed by their muzzle, so their own pistol grips are not at the origin, and they are
// toy-wide (grips 4.3 to 7.2 cm across). `slim` narrows each one (x only) to a 3.6 cm grip, which the glove's
// fingers close round with their tips on its left face.
// Measured on the meshes (weapon frame, metres): `palm` puts the index in the trigger guard, the fingers round
// the front of the grip and the palm on its right face; `rake` tilts the hand like the grip; `support` closes the
// free hand on the front of the magazine (or of the block under the barrel).
// Per-weapon attachment points in the common grip coordinate system (metres).
// The trigger finger stays independent of the three fingers wrapped around the grip.
// Coordinates refer to the glove wrist/palm anchor, not to the muzzle or optical sight.
const RAW_AUTHORED_HOLD = Object.freeze({
  0:Object.freeze({palm:Object.freeze([0,0,0]),support:null,rake:0}),
  1:Object.freeze({palm:Object.freeze([0,0,0]),support:Object.freeze([0,.020,-.400]),rake:0}),
  2:Object.freeze({palm:Object.freeze([0,0,0]),support:Object.freeze([0,-.052,-.300]),rake:0}),
  3:Object.freeze({palm:Object.freeze([0,0,0]),support:Object.freeze([0,-.050,-.340]),rake:0}),
  7:Object.freeze({palm:Object.freeze([0,0,0]),support:Object.freeze([-.44,0,0]),rake:0}),
  8:Object.freeze({palm:Object.freeze([0,0,0]),support:Object.freeze([0,.045,-.41]),rake:-.12}),
  9:IEM_HOLD,
  10:GROZA40_HOLD
});
export const AUTHORED_HOLD = Object.freeze(Object.fromEntries(Object.entries(RAW_AUTHORED_HOLD).map(([i, hold]) => [i, fitHold(hold, +i)])));
const FIT_M12_HOLD = fitHold(M12_HOLD, 6);
export const KENNEY_HOLD = Object.freeze([
  // X offsets put the palm OUTSIDE the grip's right flank, not through its
  // centreline; the index curls inward around the real GLB trigger guard.
  { slim: .78, palm: [.026, -.068, 0], rake: -.26, support: null },
  { slim: .56, palm: [.027, -.135, -.064], rake: -.3, support: [-.036, -.146, -.325] },
  { slim: .5, palm: [.027, -.135, -.284], rake: -.3, support: [-.032, -.165, -.54] },
  { slim: .84, palm: [.028, -.025, -.149], rake: -.3, support: [-.038, -.09, -.342] },
  { slim: .64, palm: [.027, -.069, -.079], rake: -.3, support: [-.039, -.12, -.349] }
].map(hold => Object.freeze({ ...hold, palm: Object.freeze(hold.palm), support: hold.support && Object.freeze(hold.support) })));
// Forearm directions in the weapon frame: down, back and outward, towards each elbow. The eye is above and behind
// the hands, so the open end of a cuff faces away from it.
const KENNEY_CUFF = Object.freeze([.28, -.72, .62]), KENNEY_SUPPORT_CUFF = Object.freeze([-.22, -.88, .42]);
// Flat-screen forearms (weapon frame): from the grip back towards the right elbow, and from the
// foregrip back towards the left elbow, so both sleeves leave the screen instead of ending in view.
// Support hand (demande du 12 décembre 2026 : « la main avant gauche doit reposer de manière conforme ») : under the
// handguard like on an assault rifle, palm up, fingers closed round its side, instead of the pistol-grip fist that went
// through the weapon. Points in the fitted grip frame, fitted on the real geometry (no glove vertex inside the weapon):
// `roll` turns the hand about the barrel, `relax` opens the fingers on wide handguards; `vertical` keeps the
// pistol-grip hold on a real vertical foregrip (NOVA).
export const SUPPORT_GRIP = Object.freeze({
  bloom:  Object.freeze({at:Object.freeze([.0103,-.0210,-.2480]),roll:.3,relax:0}),
  lance:  Object.freeze({at:Object.freeze([-.0304,.0039,-.2640]),roll:.3,relax:0,leftOffsetX:.0025}),
  thorn:  Object.freeze({at:Object.freeze([-.0118,.0042,-.2312]),roll:.3,relax:0}),
  nova:   Object.freeze({at:Object.freeze([-.0650,-.1200,-.3490]),vertical:true,relax:0}),
  m12:    Object.freeze({at:Object.freeze([-.0560,.0580,-.3567]),roll:.3,arm:Object.freeze([-.30,-.75,.59]),relax:0,leftOffsetX:.01}),
  vortex: Object.freeze({at:Object.freeze([0,-.0209,-.3198]),roll:0,relax:.85}),
  iem:    Object.freeze({at:Object.freeze([-.0291,.0411,-.2706]),roll:.6,relax:0}),
  groza40:Object.freeze({at:Object.freeze([-.0100,-.0273,-.1961]),roll:.3,relax:.5})
});
// Mirrored glove frame → weapon frame for the underhand hold: palm (glove −x) under the handguard, index (glove +y)
// towards the muzzle, back of the hand (glove +z) on the left; then `roll` about the barrel.
const UNDERHAND = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,-1),new T.Vector3(-1,0,0)));
export function supportGripQuaternion(grip){
  if(!grip||grip.vertical)return new T.Quaternion();
  return new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),grip.roll||0).multiply(UNDERHAND);
}
export const FPS_ARMS = Object.freeze({hand:Object.freeze([.24,-.27,.93]),support:Object.freeze([-.40,-.40,.82])});

const PI = Math.PI;
// The eye is put on each sight's own axis: y/z are the centre of the model's reticle (weapon frame, metres),
// measured on the authored VX-9, NEXUS, ARES and THORN models (their userData.optic) and on the NOVA reflex sight.
// eyeRelief (default radius × 7, at least 12 cm) is how far the eye sits behind that centre when aiming.
const RAW_OPTICS = Object.freeze({
  iem:Object.freeze({y:.23134,z:.01,radius:.018,magnification:1.15,eyeRelief:.56,xrEyeRelief:.3,iron:true}),
  r9:Object.freeze({y:.221,z:-.0487,radius:.0214,magnification:1.15,eyeRelief:.26}),
  bloom:Object.freeze({y:.2586,z:-.1939,radius:.0342,magnification:2}),
  lance:Object.freeze({y:.1693,z:-.2714,radius:.0309,magnification:4}),
  thorn:Object.freeze({y:.3614,z:-.0533,radius:.0325,magnification:1.6}),
  nova:Object.freeze({y:.122,z:-.085,radius:.020,magnification:1.35,eyeRelief:.22}),
  duor9:Object.freeze({y:.221,z:-.0487,radius:.0214,magnification:1.15,eyeRelief:.26}),
  // Hip pose closer and lower on the right, the stock under the shoulder (FPS reference of 4 Nov 2026).
  vortex:Object.freeze({y:.334,z:-.249,radius:.026,magnification:1.30,eyeRelief:.26,hip:Object.freeze({x:.05,y:-.035,z:.07,yaw:.05,roll:-.02})}),
  // The M12's receiver hides the shooting hand from the eye: at the hip it sits lower and turns slightly outwards.
  m12:Object.freeze({y:.177,z:-.165,radius:.018,magnification:1.15,eyeRelief:.62,xrEyeRelief:.30,iron:true,hip:Object.freeze({x:.03,y:-.05,yaw:-.13,roll:.08})}),
  groza40:Object.freeze({y:.249,z:-.028,radius:.025,magnification:1.35,eyeRelief:.29,xrEyeRelief:.27})
});
// Sight centres follow the model's scale; the eye relief (a distance from the eye) does not.
export const OPTICS = Object.freeze(Object.fromEntries(Object.entries(RAW_OPTICS).map(([id, o]) => {
  const s = weaponFit(id);
  return [id, s === 1 ? o : Object.freeze({ ...o, y: o.y * s, z: o.z * s, radius: o.radius * s, eyeRelief: o.eyeRelief ?? Math.max(.12, o.radius * 7) })];
})));
const accessoryOptics=new Map();
export function weaponOptic(spec){
  const base=OPTICS[spec?.id],part=WEAPON_PARTS.optic[spec?.optic];
  if(!base||!part?.magnification)return base;
  const key=spec.id+':'+spec.optic;
  if(!accessoryOptics.has(key))accessoryOptics.set(key,{
    ...base,y:base.y+({bloom:-.028,thorn:.015}[spec.id]??.046),z:base.z-.019,radius:part.radius,magnification:part.magnification,eyeRelief:part.eyeRelief??(part.magnification>=2?.30:.26)
  });
  return accessoryOptics.get(key);
}
// A compact reflex window for NOVA's authored skin. The open bezel and
// optical axis share the stock game optic; the aperture is not painted shut.
export function createNovaSight(mats){
  const sight=new T.Group(),c=OPTICS.nova,a=new Assembly();
  sight.name='Stock optic';
  const loop=(path,points)=>{points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();};
  const frame=new T.Shape(),open=new T.Path();
  loop(frame,[[-.032,-.023],[.032,-.023],[.033,.013],[.022,.032],[-.022,.032],[-.033,.013]]);
  loop(open,[[-.023,-.0205],[-.024,.012],[-.015,.0225],[.015,.0225],[.024,.012],[.023,-.0205]]);
  frame.holes.push(open);
  const bezel=new T.ExtrudeGeometry(frame,{depth:.027,bevelEnabled:true,bevelSize:.0014,bevelThickness:.0014,bevelSegments:1,curveSegments:1});
  a.add(bezel,mats.dark,matrix([0,c.y,c.z-.0135]));
  a.add(new T.BoxGeometry(.046,.012,.074),mats.steel,matrix([0,.0915,c.z+.004]));
  a.add(new T.BoxGeometry(.040,.004,.046),mats.dark,matrix([0,.099,c.z+.005]));
  for(const s of [-1,1]){
    a.add(new T.BoxGeometry(.007,.005,.033),mats.steel,matrix([s*.029,c.y-.007,c.z]));
    a.add(new T.BoxGeometry(.007,.005,.015),mats.dark,matrix([s*.026,.096,c.z+.028]));
  }
  a.build(sight);
  return sight;
}
const opticGlassGeometry=new T.CircleGeometry(1,32),opticDotGeometry=new T.CircleGeometry(.00075,16);
const opticRingGeometry=new T.RingGeometry(.0068,.0074,32);
const customReticles=new Map();
function makeNanoReticle(id){
 if(!customReticles.has(id)){
  const spec=WEAPON_PARTS.optic[id],marks=new T.Group(),positions=[];
  marks.name='Réticule / '+spec.label;
  const dot=new T.Mesh(opticDotGeometry,new T.MeshBasicMaterial({color:spec.color,toneMapped:false,side:T.DoubleSide}));
  marks.add(dot);
  for(const [x,y,xx,yy] of reticleSegments(spec.reticle))positions.push(x*.013,y*.013,0,xx*.013,yy*.013,0);
  if(positions.length){
   const lines=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3));
   marks.add(new T.LineSegments(lines,new T.LineBasicMaterial({color:spec.color,toneMapped:false})));
  }
  customReticles.set(id,marks);
 }
 return customReticles.get(id).clone(true);
}

function attachOptic(model,index) {
  const source=OPTICS[WEAPON_FRAME[index].id];if(!source||source.iron)return null;const cfg={...source};
  const glassMaterial=new T.MeshPhysicalMaterial({color:index===4?0x77cfe7:0x8ec4d5,metalness:.1,roughness:.12,transparent:true,opacity:index===4?.17:.07,side:T.DoubleSide,depthWrite:false});
  const glass=new T.Mesh(opticGlassGeometry,glassMaterial);glass.scale.setScalar(cfg.radius);glass.position.set(0,cfg.y,cfg.z);if(index===4)glass.name='NOVA / vitre reflex';model.add(glass);
  const reticle=new T.Group(),material=new T.MeshBasicMaterial({color:index===4?0xff8167:0xff655c,toneMapped:false,side:T.DoubleSide});
  if(index===4)reticle.name='NOVA / point reflex';
  const dot=new T.Mesh(opticDotGeometry,material);if(index===4)dot.scale.setScalar(1.47);reticle.add(dot);
  if(index===1)reticle.add(new T.Mesh(opticRingGeometry,material));
  let hairMaterial=null;
  if(index===2){const lines=[];for(const s of [-1,1]){lines.push(s*.0025,0,0,s*.016,0,0,0,s*.0025,0,0,s*.016,0);for(let j=1;j<=3;j++){const p=s*j*.004;lines.push(p,-.001,0,p,.001,0,-.001,p,0,.001,p,0);}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(lines,3));hairMaterial=new T.LineBasicMaterial({color:0xe6b18b,toneMapped:false});reticle.add(new T.LineSegments(geo,hairMaterial));}
  reticle.visible=false;model.add(reticle);
  return {cfg,reticle,glass,glassMaterial,material,hairMaterial,eyeDistance:0};
}
const both = fn => [-1, 1].forEach(fn);
const torus = (r, tube, arc = PI * 2, radial = 6, tubular = 20) => new T.TorusGeometry(r, tube, radial, tubular, arc);
const disc = (r, seg = 16) => new T.CircleGeometry(r, seg);
// A shaft along z at height y: radius profile given as [radius, z] pairs.
const shaft = (a, mat, y, points, radial = 18, x = 0) => a.add(turned(points, radial), mat, matrix([x, y, 0]));
const ring = (a, mat, y, z, r, tube = .004, x = 0, shadow = true) => a.add(torus(r, tube, PI * 2, 6, 22), mat, matrix([x, y, z]), shadow);
const bolt = (a, m, x, y, z, s = .0034) => a.ball(m.steel, [x, y, z], [s, s, s]);
// Parallel vent slots (dark inset) on both flanks of a body.
const vents = (a, mat, x, y, z0, step, count, h = .02, w = .004) => both(s => { for (let i = 0; i < count; i++) a.box(mat, [.003, h, w], [s * x, y, z0 - i * step], [0, 0, 0], .0008); });
// A short picatinny rail: base plus cross teeth.
const rail = (a, m, y, z0, z1, width = .026) => {
  const length = z0 - z1, mid = (z0 + z1) / 2;
  a.box(m.steel, [width, .008, length], [0, y, mid], [0, 0, 0], .002);
  for (let z = z0 - .008; z > z1 + .004; z -= .0145) a.box(m.dark, [width + .002, .0045, .006], [0, y + .005, z], [0, 0, 0], .0006);
};

function pistolGrip(a, m, rear = 0) {
  // Slanted grip frame with an armoured panel, an energy-cell window and a base plate on each side.
  a.add(profile([[.026, .052], [.047 + rear, -.082], [.004 + rear, -.088], [-.014, .034]], .034, .004), m.dark);
  both(s => {
    a.box(m.armor, [.005, .092, .034], [s * .0185, -.018, .016 + rear * .5], [-.17, 0, 0], .0025);
    a.box(m.rose, [.0025, .05, .008], [s * .0212, -.03, .02 + rear * .6], [-.17, 0, 0], .001, false);
  });
  a.box(m.steel, [.042, .012, .058], [0, -.089, .026 + rear], [-.17, 0, 0], .004);
  a.box(m.dark, [.01, .01, .012], [0, -.094, .05 + rear], [0, 0, 0], .003);
}

function triggerGroup(a, m, y = .03) {
  a.add(torus(.022, .0038, PI, 6, 16), m.dark, matrix([0, y + .018, -.038], [0, PI / 2, PI]));
  a.box(m.steel, [.008, .024, .008], [0, y + .002, -.03], [.28, 0, 0], .003);
}

// A foregrip with the same shape as the pistol grip: the free hand is the pistol hand, mirrored.
function foregrip(a, m, z, y, ornament = true) {
  a.add(profile([[z + .026, y + .052], [z + .03, y - .082], [z - .012, y - .086], [z - .026, y + .052]], .032, .004), m.dark);
  if (ornament) {
    a.box(m.steel, [.038, .012, .05], [0, y - .088, z + .008], [0, 0, 0], .004);
    both(s => a.box(m.armor, [.004, .09, .034], [s * .0175, y - .016, z], [0, 0, 0], .002));
  }
}

// ---------------------------------------------------------------- R–9
function buildR9(m) {
  const a = new Assembly();
  pistolGrip(a, m); triggerGroup(a, m);
  // Frame under the slide with a rail, a lens and a light below the muzzle.
  a.box(m.dark, [.03, .03, .15], [0, .046, -.082], [0, 0, 0], .006);
  a.box(m.steel, [.036, .008, .09], [0, .033, -.1], [0, 0, 0], .003);
  a.box(m.rose, [.012, .004, .07], [0, .03, -.1], [0, 0, 0], .001, false);
  a.box(m.dark, [.024, .02, .034], [0, .036, -.172], [0, 0, 0], .004);
  a.add(disc(.0075), m.pale, matrix([0, .036, -.1895], [0, PI, 0]), false);
  // Slide: chamfered profile, rose top light, vents, serrations and an ejection port.
  a.add(profile([[.048, .088], [.052, .072], [.046, .058], [-.172, .058], [-.18, .068], [-.17, .094], [.03, .095]], .036, .004), m.armorLight);
  a.box(m.rose, [.011, .0035, .2], [0, .097, -.062], [0, 0, 0], .001, false);
  both(s => {
    for (let i = 0; i < 4; i++) a.box(m.rose, [.002, .016, .0045], [s * .0183, .076, -.04 - i * .016], [0, 0, 0], .0008, false);
    for (let i = 0; i < 6; i++) a.box(m.dark, [.002, .026, .0035], [s * .0185, .075, .018 + i * .0062], [0, 0, 0], .0008);
    a.box(m.dark, [.002, .006, .08], [s * .0185, .063, -.09], [0, 0, 0], .001);
  });
  a.box(m.dark, [.0022, .018, .04], [.0184, .08, -.012], [0, 0, 0], .002);
  bolt(a, m, .0185, .088, .036, .003); bolt(a, m, -.0185, .088, .036, .003);
  // Sights and muzzle emitter.
  a.box(m.dark, [.006, .01, .014], [0, .102, -.158], [0, 0, 0], .002); a.box(m.pale, [.0025, .003, .003], [0, .1075, -.158], [0, 0, 0], .0005, false);
  both(s => a.box(m.dark, [.006, .01, .012], [s * .01, .1, .038], [0, 0, 0], .002));
  shaft(a, m.steel, .077, [[0, -.168], [.0125, -.168], [.0125, -.19], [.0095, -.207], [0, -.207]], 14);
  ring(a, m.rose, .077, -.198, .0105, .003, 0, false);
  return a;
}

// ---------------------------------------------------------------- BLOOM
function buildBloom(m) {
  const a = new Assembly();
  pistolGrip(a, m); triggerGroup(a, m);
  // Receiver with side inserts, a toothed top rail and an optic.
  a.add(profile([[.09, .118], [.095, .06], [.06, .044], [-.21, .044], [-.225, .062], [-.225, .118]], .046, .005), m.armorLight);
  both(s => { a.box(m.dark, [.003, .04, .13], [s * .0238, .086, -.07], [0, 0, 0], .0015); a.box(m.rose, [.0025, .004, .1], [s * .0242, .072, -.07], [0, 0, 0], .0008, false); });
  rail(a, m, .1245, .08, -.2, .028);
  a.box(m.dark,[.038,.02,.045],[0,.142,-.047],[0,0,0],.004);
  ring(a,m.dark,.178,-.034,.023,.004);
  ring(a,m.steel,.178,-.052,.022,.002);
  // Ribbed handguard with a half shell on top and glowing flutes.
  a.box(m.dark, [.062, .062, .31], [0, .084, -.38], [0, 0, 0], .01);
  a.box(m.armorLight, [.066, .024, .28], [0, .108, -.38], [0, 0, 0], .009);
  both(s => { for (let i = 0; i < 6; i++) a.box(m.armor, [.003, .03, .01], [s * .0325, .084, -.27 - i * .045], [0, 0, 0], .001); a.box(m.rose, [.003, .004, .26], [s * .0325, .06, -.38], [0, 0, 0], .001, false); });
  rail(a, m, .1195, -.235, -.5, .02);
  // Barrel with a petal-shaped muzzle brake.
  a.limb(m.steel, [0, .084, -.535], [0, .084, -.585], .013, .011);
  shaft(a, m.dark, .084, [[0, -.535], [.022, -.535], [.022, -.56], [.016, -.6], [0, -.6]], 14);
  for (let i = 0; i < 3; i++) { const t = i / 3 * PI * 2 + PI / 6; a.box(m.armor, [.006, .026, .05], [Math.cos(t) * .022, .084 + Math.sin(t) * .022, -.575], [0, 0, t + PI / 2], .002); }
  ring(a, m.rose, .084, -.6, .0165, .003, 0, false);
  // Curved energy-cell magazine, foregrip and a slim stock.
  a.add(profile([[-.07, .044], [-.084, -.06], [-.052, -.125], [.0, -.128], [.0, .044]], .036, .004), m.steel);
  a.box(m.dark, [.04, .012, .06], [-.0, -.13, -.026], [0, 0, 0], .004);
  both(s => a.box(m.cyan, [.0025, .07, .01], [s * .0188, -.045, -.04], [-.1, 0, 0], .001, false));
  foregrip(a, m, -.228, -.05);
  a.add(profile([[.09, .108], [.13, .1], [.135, .035], [.09, .045]], .034, .005), m.dark);
  a.add(profile([[.128, .105], [.142, -.006], [.12, -.012], [.115, .1]], .042, .006), m.armor);
  a.box(m.rose, [.003, .06, .004], [.0, .06, .1425], [0, 0, 0], .001, false);
  return a;
}

// ARES X9 : modèle procédural original du visualiseur, dans './ares-x9.js'.

// ---------------------------------------------------------------- THORN
function buildThorn(m) {
  const a = new Assembly();
  pistolGrip(a, m); triggerGroup(a, m);
  // Receiver with rear heat-sink fins.
  a.add(profile([[.095, .126], [.1, .06], [.05, .042], [-.2, .042], [-.23, .06], [-.25, .126]], .056, .006), m.armorLight);
  for (let i = 0; i < 5; i++) a.box(m.steel, [.05, .036, .004], [0, .142, .07 - i * .014], [0, 0, 0], .001);
  both(s => a.box(m.dark, [.003, .05, .12], [s * .0285, .09, -.06], [0, 0, 0], .0015));
  // Twin rails with glowing inner faces, joined by clamp blocks and flanked by capacitor housings.
  both(s => {
    a.box(m.steel, [.014, .032, .62], [s * .026, .11, -.54], [0, 0, 0], .004);
    a.box(m.armor, [.006, .016, .62], [s * .0345, .11, -.54], [0, 0, 0], .002);
    a.box(m.violet, [.0025, .008, .56], [s * .0185, .114, -.55], [0, 0, 0], .0008, false);
  });
  a.box(m.dark, [.04, .012, .66], [0, .098, -.52], [0, 0, 0], .003);
  [-.34, -.52, -.7].forEach((z, i) => {
    a.box(m.steel, [.082, .014, .03], [0, .13, z], [0, 0, 0], .004);
    both(s => { a.box(m.armor, [.03, .056, .09], [s * .058, .11, z], [0, 0, 0], .008); a.box(m.violet, [.0025, .03, .05], [s * .0735, .11, z], [0, 0, 0], .001, false); bolt(a, m, s * .0735, .134, z - .035); bolt(a, m, s * .0735, .134, z + .035); });
  });
  // Charge coil behind the rails and a tapered muzzle.
  shaft(a, m.dark, .11, [[0, -.05], [.034, -.05], [.034, -.22], [0, -.22]], 20);
  for (let i = 0; i < 5; i++) ring(a, m.violet, .11, -.075 - i * .03, .0355, .0025, 0, false);
  a.ball(m.violet, [0, .11, -.135], [.02, .02, .02], false);
  both(s => a.add(profile([[-.82, .122], [-.86, .113], [-.82, .1]], .014, .002), m.steel, matrix([s * .026, 0, 0])));
  a.add(disc(.012, 12), m.violet, matrix([0, .11, -.855], [0, PI, 0]), false);
  // Handguard below the rails, foregrip and long battery stock.
  a.box(m.dark, [.052, .05, .28], [0, .058, -.4], [0, 0, 0], .01);
  both(s => a.box(m.violet, [.003, .004, .24], [s * .0265, .04, -.4], [0, 0, 0], .001, false));
  foregrip(a, m, -.34, -.05);
  a.box(m.dark, [.05, .07, .16], [0, -.005, -.11], [0, 0, 0], .012);
  a.add(profile([[.1, .124], [.14, .12], [.16, .09], [.165, .02], [.1, .045]], .05, .007), m.dark);
  a.add(profile([[.155, .1], [.17, -.05], [.135, -.055], [.13, .1]], .06, .007), m.armor);
  both(s => a.box(m.violet, [.0025, .09, .004], [s * .0305, .03, .15], [0, 0, 0], .001, false));
  return a;
}

// ---------------------------------------------------------------- NOVA
function buildNova(m) {
  const a = new Assembly();
  pistolGrip(a, m, .004); triggerGroup(a, m);
  // Heavy armoured shell with angled wings.
  a.add(profile([[.095, .13], [.1, .05], [.04, .036], [-.3, .036], [-.34, .06], [-.34, .14]], .1, .011), m.armorLight);
  both(s => {
    a.box(m.armor, [.014, .1, .4], [s * .063, .09, -.15], [0, 0, s * .14], .006);
    a.box(m.steel, [.01, .05, .3], [s * .076, .075, -.17], [0, 0, 0], .004);
    a.box(m.rose, [.003, .02, .24], [s * .0815, .075, -.17], [0, 0, 0], .001, false);
    for (let i = 0; i < 5; i++) a.box(m.dark, [.003, .05, .008], [s * .0698, .09, -.04 - i * .055], [0, 0, s * .14], .001);
  });
  a.box(m.dark, [.09, .03, .46], [0, .148, -.12], [0, 0, 0], .01);
  // Caged energy core: glowing sphere, braced by rings and ribs.
  a.ball(m.rose, [0, .148, -.205], [.034, .034, .034], false);
  [-.17, -.205, -.24].forEach((z, i) => ring(a, m.steel, .148, z, .046 - Math.abs(i - 1) * .008, .005));
  for (let i = 0; i < 6; i++) { const t = i / 6 * PI * 2; a.box(m.steel, [.006, .006, .09], [Math.cos(t) * .045, .148 + Math.sin(t) * .045, -.205], [0, 0, t], .002); }
  // Long emitter that flares into a ringed muzzle.
  shaft(a, m.dark, .11, [[0, -.3], [.05, -.3], [.052, -.4], [.062, -.52], [.078, -.62], [.074, -.645], [.05, -.63], [0, -.63]], 24);
  [-.36, -.42, -.48].forEach(z => ring(a, m.steel, .11, z, .055, .005));
  ring(a, m.armor, .11, -.635, .0765, .0085);
  ring(a, m.rose, .11, -.645, .062, .0045, 0, false);
  shaft(a, m.rose, .11, [[0, -.628], [.05, -.628], [.05, -.634], [0, -.634]], 22);
  // Handles: thick foregrip, carry handle and shoulder pad.
  foregrip(a, m, -.29, -.058);
  a.add(profile([[.095, .13], [.14, .125], [.17, .09], [.18, -.02], [.09, .0]], .08, .009), m.dark);
  a.add(profile([[.185, .1], [.192, -.06], [.15, -.065], [.145, .1]], .1, .009), m.armor);
  both(s => a.box(m.steel, [.012, .07, .014], [s * .026, .205, -.02], [0, 0, 0], .003)); a.box(m.steel, [.064, .014, .1], [0, .24, -.02], [0, 0, 0], .005);
  a.box(m.rose, [.012, .004, .09], [0, .248, -.02], [0, 0, 0], .001, false);
  return a;
}

function buildEclipse(m){
  const a=new Assembly();
  a.box(m.dark,[.047,.182,.036],[0,-.013,0],[0,0,0],.011);
  a.box(m.armor,[.054,.064,.043],[0,.099,0],[0,0,-.07],.010);
  a.box(m.steel,[.061,.026,.049],[0,.127,0],[0,0,0],.006);
  a.box(m.dark,[.049,.030,.041],[0,.117,0],[0,0,0],.007);
  for(const z of [-.017,.017])a.box(m.rose,[.024,.010,.0035],[0,.126,z],[0,0,0],.001,false);
  a.box(m.steel,[.046,.026,.042],[0,-.099,0],[0,0,0],.006);
  both(s=>{
    a.box(m.armorLight,[.010,.061,.027],[s*.028,.081,0],[0,0,-s*.10],.004);
    a.box(m.rose,[.004,.022,.010],[s*.034,.083,0],[0,0,0],.001,false);
    for(let i=0;i<5;i++)a.box(m.steel,[.004,.004,.025],[s*.025,-.058+i*.020,0],[0,0,-s*.19],.001);
  });
  return a;
}
const BUILDERS = [null, null, null, null, buildNova,buildEclipse];

// Small exposed energy cells sit beside each receiver and react to ammunition, charge and reload.
const BATTERY_LAYOUT = Object.freeze([
  Object.freeze([.0188, .077, .012, .0115]),
  Object.freeze([.0242, .086, .008, .018]),
  Object.freeze([.031, .082, -.04, .026]),
  Object.freeze([.0735, .110, -.335, .045]),
  Object.freeze([.0815, .075, -.025, .038])
]);
const BATTERY_COUNT = 8;
const batteryCellGeometry = new T.BoxGeometry(.0035, .007, .008);
function attachBatteryRail(model, index, mats, material) {
  if(WEAPON_FRAME[index].melee||index>=6||index===0||index===1||index===2||index===3)return null;
  const [x,y,z,step] = BATTERY_LAYOUT[index], length = step * (BATTERY_COUNT - 1) + .012;
  const shell = new T.Mesh(new T.BoxGeometry(.009, .013, length), mats.dark);
  shell.position.set(x + .002, y, z - step * (BATTERY_COUNT - 1) * .5);
  shell.castShadow = true; shell.receiveShadow = true; model.add(shell);
  const cells = new T.InstancedMesh(batteryCellGeometry, material, BATTERY_COUNT);
  cells.frustumCulled = false; cells.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const position = new T.Vector3(), scale = new T.Vector3(1,1,1), rotation = new T.Quaternion(), matrix = new T.Matrix4();
  for (let i = 0; i < BATTERY_COUNT; i++) {
    position.set(x + .007, y, z - i * step); matrix.compose(position, rotation, scale); cells.setMatrixAt(i, matrix);
    cells.setColorAt(i, new T.Color(0x171722));
  }
  cells.instanceMatrix.needsUpdate = true; if (cells.instanceColor) cells.instanceColor.needsUpdate = true;
  cells.userData.shell=shell;model.add(cells); return cells;
}

// One group per weapon, merged into a handful of meshes each (a few draw calls instead of dozens). The geometry is
// built once per material set and shared by every gun in the scene.
const prototypes = new WeakMap();
const metalSets = new WeakMap();
function weaponMetals(source) {
  if(metalSets.has(source))return metalSets.get(source);
  const set={...source};
  for(const [name,metalness,roughness,intensity] of [['steel',.92,.24,1.15],['dark',.62,.36,.8],['armor',.78,.3,.95],['armorLight',.86,.26,1.05]]){
    const material=source[name].clone();material.name='Weapon metal — '+name;
    material.metalness=metalness;material.roughness=roughness;material.envMapIntensity=intensity;
    // Palette changes still reach cached guns. Receiver shells use exposed
    // steel; the coloured anodised inserts retain GHJU/LYLU's signature.
    material.color=name==='armorLight'?source.steel.color:source[name].color;
    set[name]=material;
  }
  metalSets.set(source,set);metalSets.set(set,set);return set;
}
// Grip reshaped to the glove (sonde du 12 décembre 2026): the RLH fist covers the grip from just under the frame
// (y ≈ +0.01) to y ≈ -0.02, so grips that hung 8 to 12 cm below it are shortened to end about 3 cm under the little
// finger, and the two that stayed 6 to 8 cm wide after scaling (THORN, VORTEX) are thinned to 4 cm. Cotes in the
// fitted weapon frame: `top` (frame underside, unchanged above), `bottom` → `to` (new grip bottom), `z` (grip span,
// soft 6 mm edges), `kx` (width factor). Trigger guards, magazines and stocks outside the span are untouched.
export const GRIP_SHAPE = Object.freeze({
  r9: Object.freeze({ top: .006, bottom: -.08, to: -.05, z: Object.freeze([-.045, .05]), kx: 1 }),
  bloom: Object.freeze({ top: .006, bottom: -.125, to: -.055, z: Object.freeze([-.03, .07]), kx: 1 }),
  thorn: Object.freeze({ top: .03, bottom: -.10, to: -.05, z: Object.freeze([-.025, .08]), kx: .55 }),
  vortex: Object.freeze({ top: .012, bottom: -.12, to: -.055, z: Object.freeze([-.055, .055]), kx: .52 }),
  groza40: Object.freeze({ top: .006, bottom: -.08, to: -.05, z: Object.freeze([-.035, .02]), kx: 1 })
});
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const gripCache = new WeakMap();
export function gripReshape(shape, x, y, z) {
  const { top, bottom, to, z: [z0, z1], kx } = shape, edge = .006;
  const wz = smooth(z0 - edge, z0, z) * (1 - smooth(z1, z1 + edge, z));
  if (wz <= 0 || y >= top) return [x, y, z, 1, 1];
  const ky = (to - top) / (bottom - top), wy = smooth(top, top - .012, y), sx = 1 + wz * wy * (kx - 1), sy = 1 + wz * (ky - 1);
  return [x * sx, top + (y - top) * sy, z, sx, sy];
}
function reshapeGrip(model, id) {
  const shape = GRIP_SHAPE[id]; if (!shape) return;
  model.updateMatrixWorld(true);
  const toModel = new T.Matrix4(), back = new T.Matrix4(), n3 = new T.Matrix3(), n3b = new T.Matrix3(), p = new T.Vector3(), n = new T.Vector3();
  const inverse = new T.Matrix4().copy(model.matrixWorld).invert();
  model.traverse(mesh => {
    if (!mesh.isMesh || mesh.isInstancedMesh || mesh.isSkinnedMesh) return;
    toModel.multiplyMatrices(inverse, mesh.matrixWorld); back.copy(toModel).invert();
    const key = id + ':' + toModel.elements.map(v => v.toFixed(5)).join(',');
    let byKey = gripCache.get(mesh.geometry); if (!byKey) gripCache.set(mesh.geometry, byKey = new Map());
    if (byKey.has(key)) { mesh.geometry = byKey.get(key); return; }
    const source = mesh.geometry, pos = source.attributes.position; if (!pos) return;
    let touched = false; const out = source.clone(), op = out.attributes.position, on = out.attributes.normal;
    n3.getNormalMatrix(toModel); n3b.getNormalMatrix(back);
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(toModel);
      const [x, y, z, sx, sy] = gripReshape(shape, p.x, p.y, p.z);
      if (sx === 1 && sy === 1 && x === p.x && y === p.y) continue;
      touched = true; p.set(x, y, z).applyMatrix4(back); op.setXYZ(i, p.x, p.y, p.z);
      if (on) { n.fromBufferAttribute(on, i).applyMatrix3(n3); n.set(n.x / sx, n.y / sy, n.z).normalize().applyMatrix3(n3b).normalize(); on.setXYZ(i, n.x, n.y, n.z); }
    }
    if (!touched) { out.dispose(); byKey.set(key, source); return; }
    out.computeBoundingBox(); out.computeBoundingSphere(); out.userData = { ...source.userData, gripShape: id };
    byKey.set(key, out); mesh.geometry = out;
  });
}
// Scales a model about its grip (WEAPON_FIT): its children move into one scaled group, and the cotes the model
// publishes in the weapon frame (muzzle, own sight, magazine mount) follow.
function fitModel(model, index) {
  const s = weaponFit(RAW_WEAPON_FRAME[index]?.id); if (s === 1 || model.userData.fitScale) return model;
  const wrap = new T.Group(); wrap.name = 'Ajustement à la main / ' + RAW_WEAPON_FRAME[index].id; wrap.scale.setScalar(s);
  for (const child of [...model.children]) wrap.add(child);
  model.add(wrap);
  const u = model.userData;
  if (u.muzzle) u.muzzle = u.muzzle.map(v => v * s);
  if (u.optic) u.optic = { ...u.optic, y: u.optic.y * s, z: u.optic.z * s, radius: u.optic.radius * s };
  if (u.magazineMount) u.magazineMount = u.magazineMount.map(v => v * s);
  u.frame = WEAPON_FRAME[index]; u.fitScale = s;
  reshapeGrip(model, RAW_WEAPON_FRAME[index].id);
  return model;
}
export function createWeaponModels(mats) {
  mats=weaponMetals(mats);
  if (!prototypes.has(mats)) {
    prototypes.set(mats, BUILDERS.map((build, index) => {
      const group = index===0 ? createVX9Orbital() : index===1 ? createNexusV9() : index===2 ? createAresX9() : index===3 ? createThornV8() : new T.Group();
       if(index!==0&&index!==1&&index!==2&&index!==3)build(mats).build(group);
      group.userData.frame = WEAPON_FRAME[index];
      return fitModel(group, index);
    }));
  }
  const models=[...prototypes.get(mats).map(group => group.clone()),fitModel(createM12Shotgun(mats.steel.envMap),6)];
  const duo=new T.Group(),right=new T.Group(),left=new T.Group();
  duo.name='VX-9 DUO / GHJU';right.name='DUO right';left.name='DUO left';left.position.x=-.44;left.scale.x=-1;
  right.add(models[0].clone());left.add(models[0].clone());duo.add(right,left);
  Object.assign(duo.userData,{frame:WEAPON_FRAME[7],dual:true,integratedEmitter:true});models.push(duo);
  const vortex=createVortexAR7();vortex.userData.frame=WEAPON_FRAME[8];models.push(fitModel(vortex,8));models.push(fitModel(createIEMWeapon(T),9));models.push(fitModel(createGroza40(),10));
  return models;
}

// The weapon in the right hand: every model is drawn around the grip (the palm), so the glove holds it by
// construction. Heavy weapons add a second glove on the foregrip. `makeFlash(parent)` supplies the muzzle glow.
// Viewmodel fill light (FPS reference of 4 Nov 2026): the gun and the arms are lit from the front-left by a short warm
// key and outlined by a rim in the hero's colour, whatever the sun does behind the player. Both lights are short-range
// (1.2–1.6 m) and ride with the camera, so they barely touch the level.
export function attachViewmodelLight(camera,{rim=0xff6fb8,key=0xfff1e6}={}){
  if(camera.userData.viewmodelLight)return camera.userData.viewmodelLight;
  const keyLight=new T.PointLight(key,3.0,1.7,2);keyLight.position.set(-.28,.24,-.18);keyLight.name='viewmodel key';
  // Soft fill from above the shooting arm: the forearms and hands read as volumes, not as dark tubes.
  const fillLight=new T.PointLight(0xdfe8ff,1.5,1.5,2);fillLight.position.set(.34,.30,-.12);fillLight.name='viewmodel fill';
  const rimLight=new T.PointLight(rim,1.1,1.2,2);rimLight.position.set(.5,-.04,-.62);rimLight.name='viewmodel rim';
  camera.add(keyLight,fillLight,rimLight);return camera.userData.viewmodelLight={key:keyLight,fill:fillLight,rim:rimLight};
}

// Mesure réelle d'un modèle d'arme (repère du modèle) : boîte englobante, point le plus bas, surface latérale à une hauteur donnée.
// Les pièces issues des plans de recherche se posent là-dessus. `skip` = pièces ajoutées (viseur, chargeur nano…) à ne pas mesurer.
function probeWeaponModel(model,skip=new Set()){
  model.updateWorldMatrix(true,true);
  const inv=new T.Matrix4().copy(model.matrixWorld).invert(),rel=new T.Matrix4(),v=new T.Vector3(),pts=[];
  model.traverse(o=>{
    if(!o.isMesh||!o.geometry?.attributes?.position)return;
    for(let a=o;a&&a!==model;a=a.parent)if(skip.has(a)||a.userData?.gear)return;
    rel.multiplyMatrices(inv,o.matrixWorld);const pos=o.geometry.attributes.position,step=Math.max(1,Math.floor(pos.count/6000));
    for(let i=0;i<pos.count;i+=step){v.fromBufferAttribute(pos,i).applyMatrix4(rel);pts.push(v.x,v.y,v.z);}
  });
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<pts.length;i+=3)for(let k=0;k<3;k++){min[k]=Math.min(min[k],pts[i+k]);max[k]=Math.max(max[k],pts[i+k]);}
  if(!Number.isFinite(min[0]))return{min:[-.02,-.05,-.3],max:[.02,.15,.05],lowest:[0,-.05,0],sideX:()=>.02};
  // Point le plus bas : centre (x, z) des points à moins de 6 mm du minimum en hauteur.
  let sx=0,sz=0,n=0;for(let i=0;i<pts.length;i+=3)if(pts[i+1]<min[1]+.006){sx+=pts[i];sz+=pts[i+2];n++;}
  const lowest=[n?sx/n:0,min[1],n?sz/n:0];
  // Surface latérale droite : plus grand x des points de la fenêtre (z ± 5 cm, y ± 3 cm) ; à défaut, de toute la boîte.
  const sideX=(z,y)=>{let best=-Infinity;for(let i=0;i<pts.length;i+=3)if(Math.abs(pts[i+2]-z)<.05&&Math.abs(pts[i+1]-y)<.03)best=Math.max(best,pts[i]);return Number.isFinite(best)?best:max[0]*.8;};
  return{min,max,lowest,sideX};
}
export function buildGun({ mats, gloves, sleeve = true, arm = sleeve, makeFlash }) {
  mats=weaponMetals(mats);
  const g = new T.Group(), models = createWeaponModels(mats);
  const actionRoot=new T.Group();actionRoot.name='Articulated weapon action';g.add(actionRoot);
  const movement=createFPSMotion();let action=reloadPose(0),activeReload=false;
  const originalWeaponMeshes=models.map(model=>[...model.children]);
  g.userData.weaponModels=models;
  for (const model of models) { model.visible = false; actionRoot.add(model); }
  const optics=models.map(attachOptic),eye=new T.Vector3(),target=new T.Vector3();
  g.userData.optics=optics;
  // A model that carries its own reticle owns the sight axis: the glass sits on it and the extra dot hides
  // (the reticle group stays logically visible so the VR magnified sight keeps working).
  const syncOptic=index=>{
    const optic=optics[index],own=(index===7?models[0]:models[index]).userData;if(!optic||!own.optic)return;
    Object.assign(optic.cfg,own.optic);optic.glass.position.set(0,optic.cfg.y,optic.cfg.z);optic.glass.scale.setScalar(optic.cfg.radius);
    for(const child of optic.reticle.children)child.visible=!own.ownReticle;
    // The model's own window is the glass on screen; this disc only carries the VR magnified picture.
    if(own.ownReticle)optic.glassMaterial.opacity=0;
  };
  optics.forEach((optic,index)=>syncOptic(index));
  const installed=new Map(),cellPose=new T.Vector3();
  const syncCell=(record,y=0,z=0)=>{
    const {cell,mag,model}=record||{};if(!cell||record.y===y&&record.z===z)return;
    record.y=y;record.z=z;
    if(!mag){cell.position.copy(record.bind);cell.position.y+=y;cell.position.z+=z;return;}
    const socket=record.socket||mag;socket.getWorldPosition(cellPose);model.worldToLocal(cellPose);
    cell.position.copy(cellPose);cell.position.y-=.03;
  };
  g.userData.setWeaponParts=(index,spec,force=false)=>{
    if(!spec||!models[index])return;
    const gearIds=Array.isArray(spec.gear)?spec.gear:[];
    const key=['optic','magazine','laser','barrel'].map(slot=>spec[slot]||'').join(':')+(gearIds.length?'|'+gearIds.join(','):'');
    const before=installed.get(index);if(!force&&(before?.key||':::')===key)return;
    const model=models[index],optic=optics[index],existingMagazine=model.getObjectByName('Reload magazine');
    for(const node of before?.nodes||[])node.removeFromParent();
    const nodes=[];
    let sight=null,cell=null,beam=null;
    const stockOptic=model.getObjectByName('Stock optic');if(stockOptic)stockOptic.visible=index===4?!WEAPON_PARTS.optic[spec.optic]?.magnification:!spec.optic;
    if(optic){
      Object.assign(optic.cfg,OPTICS[WEAPON_FRAME[index].id]);
      optic.glass.position.set(0,optic.cfg.y,optic.cfg.z);optic.glass.scale.setScalar(optic.cfg.radius);
      optic.glassMaterial.opacity=index===4?.17:.07;
      for(const node of optic.reticle.children)node.visible=true;
      syncOptic(index);
      if(WEAPON_PARTS.optic[spec.optic]?.magnification){
        Object.assign(optic.cfg,weaponOptic({...spec,id:WEAPON_FRAME[index].id}));optic.glassMaterial.opacity=0;
        for(const node of optic.reticle.children)node.visible=false;
        const custom=makeNanoReticle(spec.optic);optic.reticle.add(custom);nodes.push(custom);
        sight=makeWeaponAttachment(spec.optic);sight.name=spec.optic;sight.position.set(0,optic.cfg.y,optic.cfg.z);model.add(sight);nodes.push(sight);
      }
    }
    const hasMagazine=!!WEAPON_PARTS.magazine[spec.magazine]?.capacity;
    if(existingMagazine)existingMagazine.visible=!hasMagazine;
    if(hasMagazine){
      cell=makeWeaponAttachment(spec.magazine);cell.name=spec.magazine;
      if(existingMagazine){
        model.updateWorldMatrix(true,true);
        (existingMagazine.getObjectByName('Nano magazine socket')||existingMagazine).getWorldPosition(cell.position);model.worldToLocal(cell.position);cell.position.y-=.03;
      }else cell.position.set(0,-.058,WEAPON_FRAME[index].muzzle[2]*.42);
      model.add(cell);nodes.push(cell);
    }
    const muzzle=model.userData.muzzle||WEAPON_FRAME[index].muzzle;
    const barrel=WEAPON_PARTS.barrel[spec.barrel];
    if(barrel?.length){
      for(const carrier of index===7?[dualRight,dualLeft]:[model]){
        const extension=makeWeaponAttachment(spec.barrel);
        const radial=Math.max(.56,Math.min(1.65,emitterRadii[index]/.024));
        extension.position.set(...muzzle);extension.position.z+=.006;extension.scale.set(radial,radial,1);
        carrier.add(extension);nodes.push(extension);
      }
    }
    if(WEAPON_PARTS.laser[spec.laser]?.beam){
      const laser=makeWeaponAttachment(spec.laser),r=emitterRadii[index];
      laser.position.set(muzzle[0]+Math.max(.024,r*.87),muzzle[1]-r*.45,muzzle[2]+.025);
      (index===7?dualRight:model).add(laser);nodes.push(laser);
      beam=laser.getObjectByName('Guide laser');
    }
    // Plans de recherche de GHJU / LYLU : pièces visibles sur l'arme (weapon-gear-models.js), posées d'après la mesure réelle du modèle monté.
    if(gearIds.length&&!WEAPON_FRAME[index].melee){
      for(const carrier of index===7?[dualRight,dualLeft]:[model]){
        const ctx=probeWeaponModel(carrier===model?model:models[0],new Set(nodes));
        for(const id of gearIds){const piece=makeGearVisual(id,ctx);if(piece){carrier.add(piece);nodes.push(piece);}}
      }
    }
    model.userData.nanoCell=cell;
    const record={key,spec:{...spec},sight,beam,nodes,cell,model,mag:existingMagazine,bind:cell?.position.clone(),socket:existingMagazine?.getObjectByName('Nano magazine socket'),extension:barrel?.length||0};installed.set(index,record);syncCell(record);
    if(g.userData.index===index)refreshMuzzle(index);
    g.userData.partsRevision=(g.userData.partsRevision||0)+1;
  };
  g.userData.setSight=(active,camera)=>{
    for(const optic of optics)if(optic)optic.reticle.visible=false;
    for(const [index,entry] of installed)if(entry.beam)entry.beam.visible=!!active&&index===g.userData.index;
    const optic=optics[g.userData.index];g.userData.aiming=!!active&&!!optic;
    const loaded=g.userData.kenneyAssets?.loadedByIndex?.[g.userData.index];
    if(!g.userData.aiming||!camera||loaded&&!models[g.userData.index].userData.authoredOptic&&!installed.get(g.userData.index)?.sight)return;
    // In the model's own frame: a slimmed Kenney blaster is narrower than the weapon frame.
    const model=models[g.userData.index];g.updateWorldMatrix(true,true);camera.getWorldPosition(eye);model.worldToLocal(eye);
    optic.eyeDistance=eye.z-optic.cfg.z;
    if(optic.eyeDistance<=.035)return;
    // Zero the optical reticle to the barrel at 100 m. Off-axis eyes lose the
    // reticle outside the aperture; enabling aim never rotates a tracked hand.
    const frame=WEAPON_FRAME[g.userData.index],muzzle=models[g.userData.index].userData.muzzle||frame.muzzle;target.set(0,muzzle[1],muzzle[2]-100);
    const t=(optic.cfg.z-eye.z)/(target.z-eye.z);eye.lerp(target,t);
    const dx=eye.x,dy=eye.y-optic.cfg.y;
    optic.reticle.visible=Math.hypot(dx*model.scale.x,dy)<optic.cfg.radius*.88;
    optic.reticle.position.set(dx,optic.cfg.y+dy,optic.cfg.z+.0005);
  };
  const batteryMaterial = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const batteries = models.map((model,index)=>attachBatteryRail(model,index,mats,batteryMaterial));
  const batteryOff = new T.Color(0x171722), batteryLow = new T.Color(0xff385f), batteryReload = new T.Color(0xffffff);
  const batteryTint = new T.Color(), batteryCharge = new T.Color(), batteryWhite = new T.Color(0xffffff);
  let batteryStateKey = '';
  const hand = createGlove(gloves, { sleeve, arm }), support = createGlove(gloves, { mirror: true, sleeve, arm });
  support.visible = false; actionRoot.add(hand, support);
  const flash = makeFlash(actionRoot); flash.visible = false;
  const dualRight=models[7].getObjectByName('DUO right'),dualLeft=models[7].getObjectByName('DUO left');
  const leftFlash=makeFlash(dualLeft);leftFlash.visible=false;
  g.userData.dualLeft=dualLeft;g.userData.flashFor=hand=>g.userData.index===7&&hand==='left'?leftFlash:flash;
  g.userData.setFlash=(active,time=0)=>{
    if(g.userData.index!==7){flash.visible=g.userData.index!==9&&!!active;leftFlash.visible=false;return;}
    for(const [hand,light] of [['right',flash],['left',leftFlash]]){const age=time-(g.userData.dualState?.shotAt?.[hand]??-Infinity);light.visible=!!active&&age>=0&&age<.045;}
  };
  // Small moving emitter collars and residual heat make the discharge visible
  // at the barrel rather than a large floating light in front of the hand.
  const collar=new T.Mesh(new T.CylinderGeometry(.012,.014,.014,12),mats.steel);collar.rotation.x=Math.PI/2;actionRoot.add(collar);
  collar.name='Dynamic emitter collar';
  const heatMaterial=new T.MeshBasicMaterial({color:mats.rose.color,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const heatRing=new T.Mesh(new T.TorusGeometry(.012,.0018,6,20),heatMaterial);actionRoot.add(heatRing);
  heatRing.name='Barrel heat ring';
  const iemTint=new T.Color(0x57ddff);
  const emitterRadii=[.0105,.0165,.031,.029,.062,.023,.026,.0105,.022,.018,.023].map((r,i)=>r*weaponFit(RAW_WEAPON_FRAME[i].id));let blade=null;
  g.userData.getBladeSegment=()=>g.userData.index===5?blade?.segment():null;
  Object.defineProperty(g.userData,'blade',{get:()=>blade});
  // `gloves`: the glove material set, so another first-person arm (the outfit-6 energy cannon) wears the same sleeve.
  Object.assign(g.userData, { flash, hand, support, showSupport: true, gloves });
  g.userData.setLevel = level => { hand.userData.setLevel(level); support.userData.setLevel(level); };
  g.userData.setMovementState=state=>movement.update(state);
  g.userData.motionState=movement.state;g.userData.actionRoot=actionRoot;
  const magazines=models.map(model=>model.getObjectByName('Reload magazine'));
  const magazineBind=magazines.map(o=>o?{position:o.position.clone(),rotation:o.rotation.clone()}:null);
  const magDelta=new T.Vector3();
  let nanoSwitch=null,nanoCloud=null;
  const concealed=new Map(),nanoExcluded=new Set([hand,support,flash,leftFlash,...optics.map(o=>o?.reticle).filter(Boolean)]);
  const setNanoHidden=(node)=>{
    if(!node||concealed.has(node))return;
    concealed.set(node,node.visible);node.visible=false;
  };
  const revealNanoBody=()=>{for(const [node,wasVisible] of concealed)node.visible=wasVisible;concealed.clear();};
  function showNanoBody(){
    revealNanoBody();
    if(!nanoSwitch||nanoSwapStage(nanoSwitch.age).visible)return;
    const i=g.userData.index;
    if(i===7){
      for(const carrier of [dualRight,dualLeft])for(const mesh of carrier.children)if(!nanoExcluded.has(mesh))setNanoHidden(mesh);
    }else setNanoHidden(models[i]);
    if(i===5)setNanoHidden(blade?.root);
    setNanoHidden(collar);setNanoHidden(heatRing);
  }
  g.userData.drawNanoSwitch=(state,tint)=>{
    nanoSwitch=state;
    if(state){nanoCloud??=createNanoWeaponCloud(T,actionRoot);nanoCloud.update(state,models,nanoExcluded,tint,g.userData.kenneyVersion??0);}
    else nanoCloud?.update(null,models,nanoExcluded,tint,0);
    showNanoBody();
  };
  g.userData.nanoSwitchPalm=(point,progress)=>{
    if(!nanoSwitch)return false;
    const left=nanoSwitch.to===7&&g.userData.index===7&&progress>.57&&support.visible;
    (left?support:hand).getWorldPosition(point);return true;
  };
  g.userData.reloadPort=point=>{
    const i=g.userData.index,model=models[i],mag=magazines[i];
    if(!model||i===5)return false;
    const port=model.userData.nanoCell||mag;
    if(port)port.localToWorld(point.set(0,0,0));
    else model.localToWorld(point.set(.031,.035,WEAPON_FRAME[i].muzzle[2]*.36));
    return true;
  };
  function copyWeaponDisplay(index,inspection=false){
    const source=models[index];if(!source)return null;
    const result=new T.Group();result.name=(inspection?'Inspection / ':'Arme emportée / ')+WEAPON_FRAME[index].id;result.scale.copy(source.scale);
    const optic=optics[index],stack=new T.Matrix4(),inverse=new T.Matrix4();
    source.updateWorldMatrix(true,true);inverse.copy(source.matrixWorld).invert();
    source.traverse(part=>{
      if(!part.isMesh||part===optic?.glass&&index!==4||(!inspection&&part.isInstancedMesh))return;
      for(let node=part;node!==source;node=node.parent){
        if((!node.visible&&!(inspection&&node===dualLeft))||node===optic?.reticle||node.name==='Guide laser'||(!inspection&&node===dualLeft)||node===hand||node===support||node===flash||node===leftFlash)return;
      }
      const mesh=part.isInstancedMesh?part.clone(false):new T.Mesh(part.geometry,part.material);
      mesh.renderOrder=part.renderOrder;
      stack.multiplyMatrices(inverse,part.matrixWorld);stack.decompose(mesh.position,mesh.quaternion,mesh.scale);
      mesh.castShadow=false;result.add(mesh);
    });
    if(inspection){
      const muzzle=source.userData.muzzle||WEAPON_FRAME[index].muzzle;
      const r=emitterRadii[index],extension=installed.get(index)?.extension||0;
      const magazine=source.userData.nanoCell||magazines[index],center=new T.Vector3();
      if(magazine)center.copy(new T.Box3().setFromObject(magazine).getCenter(new T.Vector3())).applyMatrix4(inverse);
      else if(source.userData.magazineMount)center.fromArray(source.userData.magazineMount);
      else center.set(.07,.066,-.17);
      const points={
        optic:optic?new T.Vector3(0,optic.cfg.y,optic.cfg.z):null,
        laser:new T.Vector3(muzzle[0]+Math.max(.024,r*.87),muzzle[1]-r*.45,muzzle[2]+.025),
        barrel:new T.Vector3(muzzle[0],muzzle[1],muzzle[2]-extension),
        magazine:center
      };
      result.userData.mounts=Object.fromEntries(Object.entries(points).filter(([kind,point])=>point&&weaponSupportsPart(index,kind)));
    }
    return result;
  }
  g.userData.createStowed=index=>copyWeaponDisplay(index);
  g.userData.createWorkshopDisplay=index=>copyWeaponDisplay(index,true);
  let novaDisplay=null,novaAmmo=0;
  g.userData.setCombatState = ({ ammo = 0, capacity = 1, charge = 0, reloadProgress = 0, reloading = false, nanoReload=false, weaponSpec=null, time = 0,heat=0,kick=0,impulse=0,bladeHeld=false,dualState=null } = {}) => {
    g.userData.setWeaponParts(g.userData.index,weaponSpec?.id===WEAPON_FRAME[g.userData.index]?.id?weaponSpec:null);
    if(g.userData.leftArmBusy)support.visible=false;
    activeReload=!!reloading&&!nanoReload;action=reloadPose(activeReload?reloadProgress:0,{pistol:g.userData.index===0||g.userData.index===7,heavy:[2,3,4,6].includes(g.userData.index)});
    const move=movement.state,tracked=!!g.userData.recoilTracked;
    actionRoot.position.set(move.x+(tracked?0:action.x),move.y+(tracked?0:action.y),move.z+(tracked?0:action.z));
    actionRoot.rotation.set(move.pitch+(tracked?0:action.pitch),move.yaw+(tracked?0:action.yaw),move.roll+(tracked?0:action.roll));
    const mag=magazines[g.userData.index],bind=magazineBind[g.userData.index];
    if(mag){mag.parent.updateWorldMatrix(true,false);g.updateWorldMatrix(true,false);const inverse=mag.parent.matrixWorld.clone().invert(),linear=new T.Matrix3().setFromMatrix4(inverse.multiply(g.matrixWorld));magDelta.set(0,action.magazineY,action.magazineZ).applyMatrix3(linear);mag.position.copy(bind.position).add(magDelta);mag.rotation.copy(bind.rotation);}
    syncCell(installed.get(g.userData.index),action.magazineY,action.magazineZ);
    if(g.userData.index===9)models[9].userData.updatePulse(Math.max(impulse,heat*.3));
    if(g.userData.index===4){novaAmmo=ammo;novaDisplay?.setAmmo(ammo);}
    if(g.userData.index===8)updateVortexAmmo(models[8],ammo,capacity);
    if(dualState)g.userData.dualState=dualState;
    if(g.userData.index===7){
      dualLeft.visible=!!g.userData.showSupport&&!g.userData.leftArmBusy;collar.visible=heatRing.visible=false;
      for(const [side,carrier] of [['right',dualRight],['left',dualLeft]]){
        const age=time-(g.userData.dualState?.shotAt?.[side]??-Infinity),pose=dualRecoilPose(age,{tracked:!!g.userData.recoilTracked}),sign=side==='left'?-1:1;
        carrier.position.y=pose.y;carrier.position.z=pose.z;
        carrier.rotation.set(pose.pitch,pose.yaw*sign,pose.roll*sign);
      }
      g.userData.setFlash(false,time);return;
    }
    if(g.userData.index===6)models[6].userData.animate({time,kick,impulse,reloadProgress,reloading});
    // In a live loadout the armed core stays open while equipped, including between inputs.
    const eclipseArmed=weaponSpec?.melee===true?weaponSpec.phaseCore!==false:!!bladeHeld;
    blade?.update(time,g.userData.index===5&&eclipseArmed,mats.rose.color);
    collar.visible=g.userData.index!==5&&!models[g.userData.index].userData.integratedEmitter;
    if(g.userData.index===5){heatRing.visible=false;flash.visible=false;return;}
    const accent = g.userData.index===9?iemTint:mats.rose?.color || new T.Color(0xff80b2);
    const frame=WEAPON_FRAME[g.userData.index],muzzle=models[g.userData.index].userData.muzzle||frame.muzzle,radius=models[g.userData.index].userData.integratedEmitter?[.012,.017,.014,.022,.030,0,.026,.012,.022,.018,.023][g.userData.index]*weaponFit(frame.id):emitterRadii[g.userData.index];
    collar.position.set(muzzle[0],muzzle[1],muzzle[2]+.009+Math.min(.014,kick*.16));
    collar.scale.set(radius/.012,1,radius/.012);
    heatRing.position.set(muzzle[0],muzzle[1],muzzle[2]-.001);heatRing.scale.setScalar(radius/.012);
    heatMaterial.color.copy(accent);heatMaterial.opacity=Math.min(.8,heat*.25+charge*.45+impulse*.4);heatRing.visible=heatMaterial.opacity>.015;
    const rail = batteries[g.userData.index]; if (!rail) return;
    const low = ammo > 0 && ammo <= capacity * .25, blink = Math.floor(time * 6) % 2 === 0;
    const chargeStep = Math.round(charge * BATTERY_COUNT), reloadStep = Math.ceil(reloadProgress * BATTERY_COUNT);
    const accentHex = accent.getHex(), key = `${g.userData.index}|${ammo}|${capacity}|${chargeStep}|${reloadStep}|${reloading}|${low&&blink}|${accentHex}`;
    if (key === batteryStateKey) return; batteryStateKey = key;
    const filled = Math.max(Math.ceil(ammo / Math.max(1,capacity) * BATTERY_COUNT), reloading ? Math.ceil(reloadProgress * BATTERY_COUNT) : 0);
    const chargeCells = chargeStep, on = batteryTint.copy(accent);
    batteryCharge.copy(on).lerp(batteryWhite,.25 + .65 * charge);
    for (let i=0;i<BATTERY_COUNT;i++) {
      const lit = i < filled, charging = charge > 0 && i < chargeCells;
      const color = !lit ? batteryOff : low && blink ? batteryLow : reloading && i < reloadStep ? batteryReload : charging ? batteryCharge : on;
      rail.setColorAt(i,color);
    }
    rail.instanceColor.needsUpdate = true;
  };
  g.userData.animateHands = (trigger = 0, grip = .18, reload = 0, dt = .016, shoulderSide = 1) => {
    const dual=g.userData.index===7;
    const side=shoulderSide===-1&&!dual ? -1 : 1;
    const wasLeft=hand.scale.x<0;
    hand.scale.x=Math.abs(hand.scale.x)*side;
    support.scale.x=Math.abs(support.scale.x)*(dual ? 1 : -side);
    // Each glove animates from its authored hold. Undo the previous reflection
    // of the trigger hand before rebuilding its local frame.
    if(wasLeft){hand.quaternion.y*=-1;hand.quaternion.z*=-1;}
    if(!activeReload)reload=0;
    hand.userData.animate?.({ trigger, grip, reload: 0 }, dt, side);
    if(g.userData.index===6&&support.visible){const p=SUPPORT_GRIP.m12.at;support.userData.setBasePosition?.([p[0],p[1],p[2]+(models[6].userData.pumpOffset||0)*weaponFit('m12')]);}
    // The free hand has no trigger: its index closes round the foregrip with the other fingers.
    if (support.visible) support.userData.animate?.({ trigger:g.userData.index===7?trigger:0, grip: reload ? 0 : grip, reload, relax:g.userData.supportGrip?.relax||0, wrap:!dual&&!reload }, dt, side);
    if(support.visible&&activeReload&&action.hand>0&&!g.userData.recoilTracked&&g.userData.index!==7){
      const mag=magazines[g.userData.index];
      if(mag){actionRoot.updateWorldMatrix(true,true);const p=new T.Box3().setFromObject(mag).getCenter(new T.Vector3());actionRoot.worldToLocal(p);p.x-=.035;support.position.lerp(p,Math.min(1,action.hand*1.5));}
      else{support.position.y+=action.magazineY*.72;support.position.z+=action.magazineZ;}
      support.rotateZ(-action.hand*.18);
    }
    // Reflect only the hands in the grip plane. The receiver, optic and
    // muzzle retain their authored orientation and attachment offsets.
    if(side<0){
      hand.position.x*=-1;hand.quaternion.y*=-1;hand.quaternion.z*=-1;
      if(support.visible){
        // The pad on the Lance and the M12 pump are asymmetric. Their
        // mirrored support hand needs a small offset measured on the mesh.
        const lateralFit=action.hand ? 0 : (g.userData.supportGrip?.leftOffsetX??0);
        support.position.x=lateralFit-support.position.x;
        support.quaternion.y*=-1;
        support.quaternion.z*=-1;
      }
    }
  };
  const supportCuff=[...KENNEY_SUPPORT_CUFF];supportCuff[0]=-supportCuff[0];
  const handCuff=new T.Vector3(),rakeAxis=new T.Vector3(1,0,0);
  g.userData.palm=new T.Vector3();
  function refreshMuzzle(index){
    const muzzle=models[index].userData.muzzle||WEAPON_FRAME[index].muzzle;
    const length=installed.get(index)?.extension||0;
    for(const light of [flash,leftFlash]){
      light.position.set(...muzzle);
      if(length)light.position.z-=length-.006;
    }
  }
  g.userData.setVariant = index => {
    if(!WEAPON_FRAME[index])return;
    revealNanoBody();
    movement.reset();actionRoot.position.set(0,0,0);actionRoot.rotation.set(0,0,0);
    for(let i=0;i<magazines.length;i++)if(magazines[i]){magazines[i].position.copy(magazineBind[i].position);magazines[i].rotation.copy(magazineBind[i].rotation);}
    if(g.userData.index===6&&index!==6)models[6].userData.resetAnimation();
    models.forEach((model, i) => model.visible = i === index);
    hand.scale.x=Math.abs(hand.scale.x);
    const frame = WEAPON_FRAME[index],hold=index===6?FIT_M12_HOLD:AUTHORED_HOLD[index]|| (g.userData.kenneyAssets?.loadedByIndex?.[index]?KENNEY_HOLD[index]:null);
    if(index===7){dualRight.add(hand,flash);dualLeft.add(support);support.scale.x=Math.abs(support.scale.x);}
    else {actionRoot.add(hand,support,flash);support.scale.x=-Math.abs(support.scale.x);}
    dualLeft.visible=index===7&&!!g.userData.showSupport&&!g.userData.leftArmBusy;leftFlash.visible=false;
    if(index===5&&!blade){blade=createEnergyBlade(mats.rose.color);blade.root.position.y=WEAPON_FRAME[5].muzzle[1];actionRoot.add(blade.root);}
    if(index!==5)blade?.reset?.();
    refreshMuzzle(index);flash.scale.setScalar([.14,.12,.25,.19,.38,0,.27,.14,.18,.10,.21][index]*weaponFit(frame.id));
    leftFlash.scale.setScalar(.14*weaponFit('duor9'));
    collar.visible=index!==5&&!models[index].userData.integratedEmitter;
    collar.position.set(frame.muzzle[0],frame.muzzle[1],frame.muzzle[2]+.009);collar.scale.set(emitterRadii[index]/.012,1,emitterRadii[index]/.012);
    heatRing.visible=false;
    support.visible = g.userData.showSupport && !!frame.support && !g.userData.leftArmBusy;
    g.userData.supportPoint=index===7?[-.44-(hold?.palm[0]||0),hold?.palm[1]||0,hold?.palm[2]||0]:hold?.support||frame.support;
    support.userData.setBasePosition?.(index===7?(hold?.palm||[0,0,0]):g.userData.supportPoint || [0,0,0]);
    // The palm closes on the blaster's own grip: raked like it, the cuff heading back towards the elbow
    // (never up at the eye, where its open end would show).
    g.userData.palm.set(...(hold?.palm||[0,0,0]));
    hand.userData.setBasePosition?.(g.userData.palm.toArray());hand.rotation.set(hold?.rake||0,0,0);
    const rake=hold?.rake||0,grip=index===7?null:SUPPORT_GRIP[frame.id];
    support.userData.setBaseQuaternion?.(null);g.userData.supportGrip=grip||null;
    if(arm){
      // Directions are given in the weapon frame: undo the hand's rake, and the mirror of the free glove.
      hand.userData.setForearm?.(handCuff.set(...(hold?.arm||FPS_ARMS.hand)).applyAxisAngle(rakeAxis,-rake).toArray());
      support.rotation.x=index===7?rake:0;
      const free=index===7?handCuff.toArray():[-(hold?.supportArm||FPS_ARMS.support)[0],...(hold?.supportArm||FPS_ARMS.support).slice(1)];
      support.userData.setForearm?.(free);
    }else{
      hand.userData.setForearm?.(hold?handCuff.set(...KENNEY_CUFF).applyAxisAngle(rakeAxis,-hold.rake).toArray():undefined);
      support.rotation.x=index===7?hold?.rake||0:0;
      support.userData.setForearm?.(index===7&&hold?handCuff.toArray():hold?supportCuff:undefined);
    }
    if(grip){
      // Same forearm direction as before, in the weapon frame, carried into the turned (and mirrored) glove frame.
      const q=supportGripQuaternion(grip),d=new T.Vector3(...(arm?(grip.arm||hold?.supportArm||FPS_ARMS.support):KENNEY_SUPPORT_CUFF)).normalize().applyQuaternion(q.clone().invert());
      g.userData.supportPoint=[...grip.at];support.userData.setBasePosition?.(grip.at);support.userData.setBaseQuaternion?.(q);
      support.userData.setForearm?.([-d.x,d.y,d.z]);
    }
    g.userData.index = index;
    showNanoBody();
  };
  g.userData.kenneyAssets=installKenneyBlasters(models,originalWeaponMeshes,WEAPON_FRAME,
    (index,skin)=>{
      g.userData.kenneyVersion=(g.userData.kenneyVersion||0)+1;
      if(index===4&&skin.getObjectByName('NOVA / carénage Spectre')){novaDisplay=attachNovaAmmo(skin);novaDisplay.setAmmo(novaAmmo);}
      if(index===4&&!skin.userData.optic){skin.add(createNovaSight(mats));const {y,z,radius}=OPTICS.nova;skin.userData.optic={y,z,radius};}
      // The sight stays round on a slimmed blaster.
      const optic=optics[index],slim=models[index].scale.x;
      if(optic){
        if(skin.userData.optic){Object.assign(optic.cfg,skin.userData.optic);optic.glass.position.set(0,optic.cfg.y,optic.cfg.z);optic.glass.scale.setScalar(optic.cfg.radius);optic.glass.visible=true;models[index].userData.authoredOptic=true;}
        else optic.glass.visible=false;
        optic.reticle.visible=false;
      }
      // These cell rails belonged to the procedural receivers and otherwise
      // float alongside the Kenney model. The real GLB is a closed assembly.
      const rail=batteries[index];if(rail){rail.visible=false;rail.userData.shell.visible=false;}
      if(index===0){
        // Both pistols reuse the approved production R9, including its textures.
        // Replace just the visual nodes; the two glove skeletons stay private.
        for(const carrier of [dualRight,dualLeft]){for(const child of [...carrier.children])if(child!==hand&&child!==support&&child!==flash&&child!==leftFlash)carrier.remove(child);const visual=models[0].clone();visual.visible=true;carrier.add(visual);}
        models[7].userData.muzzle=[...models[0].userData.muzzle];
        if(installed.has(7))g.userData.setWeaponParts(7,installed.get(7).spec,true);
        if(g.userData.index===7)g.userData.setVariant(7);
      }
      if(installed.has(index))g.userData.setWeaponParts(index,installed.get(index).spec,true);
      if(g.userData.index===index)g.userData.setVariant(index);
    },KENNEY_HOLD,mats.steel.envMap);
  g.userData.setVariant(0); g.userData.setLevel(1);
  let disposed=false;
  g.userData.disposeDynamic=()=>{
    if(disposed)return;disposed=true;
    nanoCloud?.dispose();nanoCloud=null;nanoSwitch=null;revealNanoBody();
    hand.userData.dispose?.();support.userData.dispose?.();
    models[6].userData.dispose?.();novaDisplay?.dispose();
    for(const rail of batteries)if(rail){rail.dispose();rail.userData.shell.geometry.dispose();}
    blade?.dispose();
    for(const optic of optics)if(optic){optic.glassMaterial.dispose();optic.material.dispose();optic.hairMaterial?.dispose();for(const child of optic.reticle.children)if(child.isLineSegments)child.geometry.dispose();}
    batteryMaterial.dispose();collar.geometry.dispose();heatRing.geometry.dispose();heatMaterial.dispose();
  };
  return g;
}
