import {lisiereTruckPose} from './m07-lisiere-truck.js';
import {offsetEntrySign} from './m07-entry-sign.js?v=1';
import {M07_LISIERE} from './m07-route-plates.js';
import {VEILLE_LETTER_ID,VEILLE_TABLET} from './m07-veille-letter.js?v=sol-1';
import {m07GalleryKeepsCaveWall,m07GalleryCollisions,GALLERY_LIMITS} from './m07-lateral-gallery-plan.js?v=breach-1';
import {m07CavePerimeter} from './m07-cave-perimeter.js?v=1';
import {southGatewayBodies} from './m07-extraction-gateway.js?v=appuis-2';
import {m07AmbulanceCollider} from './m07-evac-metric.js?v=1';
import {courtStretcherCollider} from './m07-court-triage.js?v=3';
import {westGateBodies} from './m07-west-court-gate.js?v=2';
import {serviceCoolerCollider} from './m07-service-annex.js?v=2';
import {centreLinkColliders} from './m07-centre-link.js?v=1';
import {serverRoomColliders} from './m07-server-room.js?v=2';
import {m07MillDriveColliders} from './m07-mill-drive.js?v=1';
import {m07PylonCollision,m07PylonClearance} from './m07-fallen-pylon.js?v=2';
import {m07DeadwoodCollisions} from './m07-first-woodland.js?v=chablis-2';
import {M07_MOUTH} from './m07-cave-mouth.js?v=1';
import { TREE_FOOT_RADIUS } from './m07-living-canopy.js';
import {authoredRound} from './authored-patrol.js';
import {m07PerimeterShots} from './mid-campaign-cover-shapes.js?v=m07-portail-2';
import {MEDICAL_ARCHIVE,MEDICAL_CASES,M07_DOSSIER_READER,archiveSolids} from './m07-medical-bay-spec.js?v=lecteur-1';
import {planMidChapter,chapterSpaceCollisions} from './mid-chapter-spaces.js';
// CHAPITRE 07 — « Mémoires locales » : la forêt des Sources jouée avec le moteur de combat commun (ArenaGame).
// La géographie (relief, rivière, gué, moulin, aqueducs, cascade, grotte, Centre de la Cascade, cour d'extraction)
// est celle de foret.js et de la carte du chapitre ; ce module en tire ce dont le moteur a besoin : le sol marchable
// (relief, plancher de la grotte, gué), les collisions (falaise, parois de la grotte, ruines, bâtiments, troncs et
// rochers du parcours), les rencontres d'ORDRE (d'après le budget de m07-story.js), les étapes, les interactions.
// Mètres ; yaw comme sur les autres pages three.js (0 regarde vers −z).
import { terrainHeight, groundHeight, forestFordHeight, riverInfo, waterY, zoneAt, scatter, PATH, PATH_EAST, CAVE, CHAMBER, POOL, MILL, CENTRE, COURT, AQUEDUCTS, CLIFF_Z } from './foret.js?v=m07-nord-breche-1-arcades-est-1';

export const LEVEL_ID = 'memoires-locales';
export const START = Object.freeze({ x: -84, z: 94, yaw: 0 });
export const EXIT = Object.freeze({ x: 94, z: 54, r: 7 });

// Zones of the map, in the order of the run (labels shown in the HUD). `roof` marks the cave (head lamp, camera ceiling).
export const AREAS = Object.freeze([
  { id: 'lisiere', label: 'La lisière · portail AEGIS' }, { id: 'sousbois', label: 'Sous le couvert' }, { id: 'gue', label: 'Le gué' },
  { id: 'ruines', label: 'Le moulin et l’aqueduc' }, { id: 'cascade', label: 'Derrière la cascade' }, { id: 'grotte', label: 'La grotte · relais', roof: 3.6 },
  { id: 'centre', label: 'Le Centre de la Cascade' }, { id: 'cour', label: 'La cour d’extraction' }, { id: 'aqueduc', label: 'Par l’aqueduc' }
].map(a => Object.freeze(a)));
const ZONE_IDS = { 'La lisière': 'lisiere', 'Sous le couvert': 'sousbois', 'Le gué': 'gue', 'Le moulin et l’aqueduc': 'ruines', 'Derrière la cascade': 'cascade', 'La grotte': 'grotte', 'Le Centre de la Cascade': 'centre', 'La récupération': 'cour', 'Par l’aqueduc': 'aqueduc' };
export const areaAt = (x, z) => ZONE_IDS[zoneAt(x, z)] || 'sousbois';

// ---------- Walkable ground: the relief, the cave floor, and the ford (wading) ----------
export function walkHeight(x, z) {
  const g = groundHeight(x, z), r = riverInfo(x, z);
  return forestFordHeight(x,z,r.d < 6 && z > CLIFF_Z ? Math.max(g, waterY(r.z) - .45) : g);
}
export function createTraversal() {
  return {
    routes: [], lifts: [],
    surfaces(x, z) { return [{ id: areaAt(x, z) === 'grotte' ? 'grotte' : 'sol', height: walkHeight(x, z) }]; },
    height(x, z) { return walkHeight(x, z); },
    routeForSurface() { return null; }
  };
}

// ---------- Collisions ----------
const box = (kind, x, z, hx, hz, height, extra = {}) => ({ kind, x, z, hx, hz, y: 0, height, surface: 'concrete', ...extra });
// The northern cliff (18 m) is a wall, except the cleft to the cave mouth behind the waterfall.
function cliff() {
  const out = [], gapX = CAVE[0][0];
  for (let x = -99; x < 99; x += 4) { if (Math.abs(x + 2 - gapX) < 4.5) continue; out.push(box('cliff', x + 2, CLIFF_Z - 3, 2, 3, 40, { surface: 'rock' })); }
  return out;
}
// The tunnel walls: blocks on both sides of the centreline, and a ring around the relay chamber.
function caveWalls() {
  const out = [], line = [...CAVE];
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L;
    for (let k = 0; k <= L; k += 1.6) { const x = ax + (bx - ax) * k / L, z = az + (bz - az) * k / L;
      for (const s of [-1, 1]) { const wx = x + nx * 3.1 * s, wz = z + nz * 3.1 * s; if (Math.hypot(wx - CHAMBER.x, wz - CHAMBER.z) < CHAMBER.r + .5) continue; out.push(box('cave-wall', wx, wz, .7, .7, 6, { surface: 'rock' })); } }
  }
  for (let a = 0; a < 28; a++) { const t = a / 28 * Math.PI * 2, x = CHAMBER.x + Math.cos(t) * (CHAMBER.r + .9), z = CHAMBER.z + Math.sin(t) * (CHAMBER.r + .9); if (Math.hypot(x - CAVE[5][0], z - CAVE[5][1]) < 3.2 || !m07GalleryKeepsCaveWall(CHAMBER,x,z)) continue; out.push(box('cave-wall', x, z, .7, .7, 6, { surface: 'rock' })); }
  return [...out,...m07GalleryCollisions(CHAMBER,groundHeight(CHAMBER.x,CHAMBER.z))];
}
// Ruins, aqueduct piers, the medical centre and its court, the remnants: the colliders foret.js builds with the world.
// They are recomputed here from the same constants so the simulation never needs the renderer.
function built() {
  const out = [], mx = MILL.x, mz = MILL.z, b = (w, d, x, z, h = 6, ry = 0, kind = 'ruin') => out.push(box(kind, x, z, w / 2, d / 2, h, { yaw: ry, surface: kind === 'ruin' ? 'stone' : 'concrete' }));
  b(12, .8, mx, mz - 5); b(5, .8, mx - 3.5, mz + 5); b(3, .8, mx + 4.5, mz + 5); b(.8, 10, mx - 6, mz); b(.8, 6, mx + 6, mz - 2);
  for (const a of AQUEDUCTS) {
    const dx = a.x1 - a.x0, dz = a.z1 - a.z0, L = Math.hypot(dx, dz), span = L / a.piers;
    for (let i = 0; i <= a.piers; i++) { if (i === a.gap) continue; const x = a.x0 + dx / L * span * i, z = a.z0 + dz / L * span * i; out.push(box('pier', x, z, 1.1, 1.1, 12, { surface: 'stone' })); }
  }
  // Medical centre: four buildings; the court wall with its two gaps.
  for (const [x1, x2, z1, z2, h] of [[34, 66, -42, -20, 8.2], [32, 42, -16, -8, 4.2]]) out.push(box('building', (x1 + x2) / 2, (z1 + z2) / 2, (x2 - x1) / 2 + .2, (z2 - z1) / 2 + .2, h + CENTRE.y));
  out.push(...serverRoomColliders(CENTRE.y),...centreLinkColliders(CENTRE.y),serviceCoolerCollider(terrainHeight),...westGateBodies(terrainHeight),...southGatewayBodies(COURT));
  for(const [x1,x2,z1,z2] of archiveSolids())out.push(box('building',(x1+x2)*.5,(z1+z2)*.5,(x2-x1)*.5+.2,(z2-z1)*.5+.2,MEDICAL_ARCHIVE.h+CENTRE.y));
  for(const a of MEDICAL_CASES)out.push(box('medical-prop',a.x,a.z,a.hx,a.hz,a.h+CENTRE.y,{id:a.id,surface:'metal'}));
  for (const [x1, z1, x2, z2] of [[30, -6, 30, -1], [30, 7, 30, 32], [30, 32, 66, 32], [76, 32, 80, 32], [80, 32, 80, -6]]) out.push(box('court-wall', (x1 + x2) / 2, (z1 + z2) / 2, Math.abs(x2 - x1) / 2 + .35, Math.abs(z2 - z1) / 2 + .35, 1.3 + COURT.y));
  for (const [x, z, n] of [[38, 22, 3], [70, 4, 2], [44, 28, 2], [74, 18, 3], [36, 0, 2]]) out.push(box('crates', x + (n > 1 ? .75 : 0), z + (n > 2 ? .75 : 0), n > 1 ? 1.5 : .8, n > 2 ? 1.5 : .8, 1.1 + COURT.y, { surface: 'metal', cover: true }));
  out.push(m07AmbulanceCollider(terrainHeight),courtStretcherCollider(terrainHeight));
  // Remnants: the AEGIS truck, the rusted car, the fallen pylon, the downed ORDRE machine; the fence with its gate.
  out.push(box('truck', lisiereTruckPose.x, lisiereTruckPose.z, 3.82, 1.3, 3.06,
    { surface: 'metal', y:terrainHeight(lisiereTruckPose.x,lisiereTruckPose.z),yaw:lisiereTruckPose.yaw }), box('car', -24, 56, 2.3, 1.2, 1.6, { surface: 'metal', yaw: -.5 }),
    box('machine', 40, 24, 1.6, 1.3, 1.6 + COURT.y, { surface: 'metal', yaw: .7 }));
  out.push(box('fence', -94, 82, 6, .15, 2.6, { surface: 'metal' }), box('fence', -70, 82, 10.5, .15, 2.6, { surface: 'metal' }));
  return out;
}
// Trunks and big rocks near the route and the fights only (the dense forest beyond is drawn, not simulated).
function vegetation() {
  const w = scatter(42), near = (x, z) => z > CLIFF_Z && [...PATH, ...PATH_EAST].some(([px, pz]) => Math.hypot(x - px, z - pz) < 26);   // not on the plateau, above the cave
  const out = [];
  for (const t of w.trees) if (near(t.x, t.z)&&m07PylonClearance(t.x,t.z,1.52)) out.push(box('trunk', t.x, t.z, TREE_FOOT_RADIUS * t.s + .15, TREE_FOOT_RADIUS * t.s + .15, 6, { surface: 'wood', cover: true, shape:'disc', y:t.y }));
  for (const r of w.rocks) if (!r.step && r.s > .8 && near(r.x, r.z)) out.push(box('rock', r.x, r.z, .7 * r.s, .7 * r.s, 1.1 * r.s, { surface: 'rock', cover: true, shape:'disc', y:r.y }));
  for(const r of w.woodlandStones)if(r.solid)out.push(box('woodland-outcrop',r.x,r.z,r.a*.78,r.b*.78,r.h,{yaw:-r.yaw,surface:'rock',cover:true,y:r.y}));
  return out;
}
let cached = null;
function baseBuildCollisions() {
  if (!cached) cached = [...cliff(), ...caveWalls(), ...built(), ...vegetation()].map(o => Object.freeze({ ...o, shadowTerrain:true, collisionYaw:o.yaw, navPad: Math.min(o.hx, o.hz) < .7 ? .7 : 1.1 }));
  return cached;
}

// Spots placed by hand are nudged, at load, to the nearest free ground: a unit never spawns inside a trunk or a pier.
function blocked(x, z, m) { return baseBuildCollisions().some(b => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.yaw || 0), s = Math.sin(b.yaw || 0); return Math.abs(dx * c - dz * s) < b.hx + m && Math.abs(dx * s + dz * c) < b.hz + m; }); }
export function freeSpot(x, z, m = 1) {
  if (!blocked(x, z, m)) return { x, z };
  for (let r = .5; r <= 10; r += .5) for (let a = 0; a < 16; a++) { const t = a / 16 * Math.PI * 2, px = Math.round((x + Math.cos(t) * r) * 10) / 10, pz = Math.round((z + Math.sin(t) * r) * 10) / 10; if (!blocked(px, pz, m)) return { x: px, z: pz }; }
  return { x, z };
}

// ---------- Interactions, supplies ----------
const it = (id, x, z, label, extra = {}) => Object.freeze({ id, x, z, y: 0, radius: 2.6, label, ...extra });
const caveRoom=m07CavePerimeter(CHAMBER);
const trailSign=offsetEntrySign(M07_LISIERE);
const winch={x:-14,z:7.45,hx:.64,hz:.43,height:1.55};
const techCase=({x,z,yaw,hx,hz,height})=>({x,z,yaw,collisionYaw:yaw,hx,hz,height});
const relayDevice=techCase(caveRoom.turbine);
export const M07_CONTROL_MACHINES=Object.freeze([winch,relayDevice].map(m=>Object.freeze({...m,y:walkHeight(m.x,m.z)})));
export const OBJECTIVE_STATIONS=Object.freeze([
 ['treuil',winch.x,winch.z+winch.hz+.02,0,'treuil de la rive'],
 ['vanne',8.55,MILL.z+4.58,Math.PI,'mur du moulin'],
 ['turbine',relayDevice.x+caveRoom.turbine.fx*(relayDevice.hz+.02),relayDevice.z+caveRoom.turbine.fz*(relayDevice.hz+.02),relayDevice.yaw,'terminal de la turbine'],
 ['liaison',58,31.63,Math.PI,'parapet de la cour']
].map(([id,x,z,yaw,support])=>Object.freeze({id,x,z,y:walkHeight(x,z),yaw,support,kind:id==='turbine'?'breaker':id==='liaison'?'radio':'valve'})));
export const INTERACTIONS = Object.freeze([
  it('treuil', -14, 9, 'ACTIONNER LE TREUIL DE LA PASSERELLE'),
  it('vanne', 8.55, MILL.z + 3.2, 'OUVRIR LA VANNE DU MOULIN'),
  it('turbine',caveRoom.turbine.approachX,caveRoom.turbine.approachZ,'RELANCER LA TURBINE DU RELAIS',{radius:1.62}),
  it('liaison', 58, 30.15, 'OUVRIR LA LIAISON AVEC AEGIS'),
  it('doc-sentier',trailSign.x,trailSign.z,'SCANNER LE PANNEAU DE L’ANTENNE',{log:'sentier',physical:false,radius:2.55}),
  it('doc-epars', -62, 16, 'LIRE LES NOTES D’ÉPARS', { log: 'epars' }),
  it('doc-moulin', MILL.x + 1, MILL.z + 2, 'LIRE LE REGISTRE DU MOULIN', { log: 'moulin' }),
  it('doc-toise', M07_MOUTH.docX, M07_MOUTH.docZ, 'SCANNER LES TRACES SUR LA ROCHE', { log: 'toise', physical:false, radius:1.55 }),
  it('doc-relais',caveRoom.journal.x,caveRoom.journal.z,'LIRE LE JOURNAL DU RELAIS',{log:'relais-grotte',radius:1.64,yaw:caveRoom.journal.yaw}),
  it('doc-lettre-veille',CHAMBER.x+VEILLE_TABLET.approach,CHAMBER.z+GALLERY_LIMITS.z+VEILLE_TABLET.approachZ,'LIRE LA LETTRE SUR LA TABLETTE',{log:VEILLE_LETTER_ID,physical:false,radius:VEILLE_TABLET.reach}),
  it('doc-journal', 50, -18.5, 'LIRE LE JOURNAL DU CENTRE', { log: 'journal' }),
  it('doc-dossier', M07_DOSSIER_READER.approachX, M07_DOSSIER_READER.z, M07_DOSSIER_READER.label, { log:'dossier', radius:M07_DOSSIER_READER.radius })
].map(i => Object.freeze({ ...i, y: walkHeight(i.x, i.z) })));
export const SUPPLIES = Object.freeze([['heal', -78, 60], ['cell', -66, 22], ['heal', -30, 2], ['cell', 6, -22], ['heal', 18, -44], ['cell', 30, -66],
  ['heal', 44, -88], ['cell', 28, -20], ['heal', 36, 14], ['cell', 74, 10], ['heal', 70, 36], ['cell', 86, 46]].map(([kind, x, z]) => Object.freeze({ kind, x, z, y: walkHeight(x, z) })));

// ---------- Encounters (budget of m07-story.js: 6 · 8 · 14 · 6 · 12 · 4 · 18 · 8 units) ----------
const unit = (form, x, z, extra = {}) => { const p = freeSpot(x, z, form==='se04'?1.85:form === 'brute' || extra.elite || form === 'bulwark' ? 1.2 : 1); return Object.freeze({ form, x: p.x, z: p.z, ...extra }); };
const patrolUnit=(form,points,range)=>Object.freeze({form,x:points[0][0],z:points[0][1],patrolRoute:authoredRound(points,range)});
export const ENCOUNTERS = Object.freeze({
  rondesSousBois:{wave:3,units:[
    patrolUnit('stalker',[[-75.61,62.43],[-72.91,62.43],[-72.91,65.53],[-75.61,65.53]],15),
    patrolUnit('scuttler',[[-53,59],[-50.3,59],[-50.3,62.1],[-53,62.1]],12)
  ]},
  sousbois: { wave: 3, units: [unit('probe', -77, 58), unit('stalker', -70, 56), unit('scuttler', -66, 20), unit('probe', -50, 10), unit('stalker', -76, 26), unit('scuttler', -56, 22)] },
  gue: { wave: 4, units: [unit('stalker', -6, 14), unit('bulwark', -4, 2), unit('probe', -10, -4)] },
  gue1: { wave: 4, portal: { x: 2, z: 20 }, units: [unit('stalker', 2, 20), unit('scuttler', 0, 18), unit('scuttler', 4, 22)] },
  gue2: { wave: 4, portal: { x: -40, z: -4 }, units: [unit('seer', -40, -4), unit('stalker', -38, -2)] },
  ruines: { wave: 5, units: [unit('bulwark', 22, -24), unit('stalker', 6, -40), unit('stalker', 26, -36), unit('seer', -6, -30), unit('probe', 0, -50), unit('scuttler', 20, -18), unit('scuttler', 24, -30), unit('listener', 2, -24)] },
  ruines2: { wave: 5, portal: { x: -20, z: -40 }, units: [unit('brute', -20, -40), unit('stalker', -16, -38), unit('scuttler', -22, -36), unit('probe', -14, -44), unit('stalker', -24, -44), unit('scuttler', -18, -34)] },
  cascade: { wave: 5, units: [unit('stalker', 8, -52), unit('probe', 26, -50), unit('seer', 30, -56), unit('scuttler', 10, -58), unit('stalker', 34, -48), unit('probe', 20, -46)] },
  grotte: { wave: 6, units: [unit('scuttler', 33, -82), unit('scuttler', 36, -84), unit('scuttler', 41, -86), unit('scuttler', 44, -87)] },
  rampants1: { wave: 6, portal: { x: CHAMBER.x - 3, z: CHAMBER.z + 3 }, units: [unit('scuttler', CHAMBER.x - 3, CHAMBER.z + 3), unit('scuttler', CHAMBER.x - 2, CHAMBER.z + 2), unit('scuttler', CHAMBER.x - 4, CHAMBER.z + 2), unit('scuttler', CHAMBER.x - 3, CHAMBER.z + 1)] },
  rampants2: { wave: 6, portal: { x: CHAMBER.x + 1, z: CHAMBER.z + 3 }, units: [unit('scuttler', CHAMBER.x + 1, CHAMBER.z + 3), unit('stalker', CHAMBER.x + 2, CHAMBER.z + 2), unit('scuttler', CHAMBER.x, CHAMBER.z + 2), unit('scuttler', CHAMBER.x + 1, CHAMBER.z + 1)] },
  centre: { wave: 6, units: [unit('stalker', 46, -14), unit('probe', 60, -14), unit('seer', 76, -4), unit('stalker', 28, -28)] },
  cour1: { wave: 7, portal: { x: 70, z: 22 }, units: [unit('stalker', 70, 22), unit('stalker', 68, 18), unit('scuttler', 72, 26), unit('probe', 66, 24)] },
  cour2: { wave: 7, portal: { x: 40, z: 8 }, units: [unit('bulwark', 40, 8), unit('stalker', 42, 12), unit('seer', 38, 14), unit('scuttler', 44, 6)] },
  cour3: { wave: 7, portal: { x: 62, z: -2 }, units: [unit('se04', 62, -2), unit('sentinel', 56, 6), unit('stalker', 58, -2), unit('probe', 66, 0), unit('scuttler', 60, 2), unit('scuttler', 64, 2)] },
  cour4: { wave: 7, portal: { x: 48, z: 26 }, units: [unit('stalker', 48, 26), unit('stalker', 52, 28), unit('seer', 46, 22), unit('probe', 54, 24), unit('scuttler', 50, 22)] },
  n08: { wave: 7, units: [unit('synth', 55, 4, { elite: true, boss: 2.4, name: 'SY-05 · UNITÉ EXPÉRIMENTALE', n08: true })] },
  sortie: { wave: 7, units: [unit('stalker', 78, 38), unit('probe', 84, 44), unit('scuttler', 74, 34), unit('stalker', 90, 48)] },
  sortie2: { wave: 7, portal: { x: 88, z: 36 }, units: [unit('brute', 88, 36), unit('stalker', 92, 40), unit('scuttler', 86, 34), unit('probe', 90, 32)] }
});
export const HOLDS = Object.freeze({ treuil: 30, turbine: 45, liaison: 90 });
export const HOLD_WAVES = Object.freeze({ treuil: [[3, 'gue1'], [15, 'gue2']], turbine: [[4, 'rampants1'], [22, 'rampants2']], liaison: [[4, 'cour1'], [24, 'cour2'], [46, 'cour3'], [66, 'cour4']] });

// ---------- Stages ----------
const stage = (id, label, hint, checkpoint) => Object.freeze({ id, label, hint, checkpoint: Object.freeze(checkpoint) });
export const STAGES = Object.freeze([
  stage('lisiere', 'ENTRER DANS LA FORÊT DES SOURCES', 'Le portail d’AEGIS est ouvert. La piste des Tilleuls part vers le nord.', { x: -84, z: 92, yaw: 0 }),
  stage('sousbois', 'TRAVERSER LE SOUS-BOIS', 'Des sondes d’ORDRE survolent la canopée ; des traqueurs fouillent le couvert.', { x: -82, z: 58, yaw: 0 }),
  stage('gue', 'PASSER LE GUÉ', 'Le treuil de la passerelle est sur la rive est. Trente secondes : tenir le gué.', { x: -34, z: 6, yaw: -Math.PI / 2 }),
  stage('ruines', 'OUVRIR LA VANNE DU MOULIN', 'Le moulin est sur la berge est ; l’aqueduc passe au-dessus de la rivière.', { x: -6, z: -4, yaw: 0 }),
  stage('cascade', 'PASSER DERRIÈRE LA CASCADE', 'Un sentier mouillé longe le bassin jusqu’à la fente dans la falaise. La sphère peut lire les traces de l’ancien relais.', { x: 12, z: -44, yaw: 0 }),
  stage('grotte', 'RELANCER LA TURBINE DU RELAIS', 'Au fond de la galerie, la chambre du relais. Quarante-cinq secondes de remise en route.', { x: CAVE[0][0], z: CAVE[0][1] + 4, yaw: 0 }),
  stage('centre', 'FOUILLER LE CENTRE DE LA CASCADE', 'Le journal à l’entrée du bâtiment principal, le dossier aux archives.', { x: 28, z: -46, yaw: Math.PI }),
  stage('cour', 'TENIR LA COUR D’EXTRACTION', 'Ouvrir la liaison sur le parapet de la cour, tenir quatre-vingt-dix secondes, puis la SY-05.', { x: 34, z: 3, yaw: -Math.PI / 2 }),
  stage('sortie', 'REJOINDRE LA RIVIÈRE PAR L’AQUEDUC', 'Le long de l’aqueduc, vers l’est, jusqu’à la rivière.', { x: 70, z: 32, yaw: -Math.PI / 2 }),
  stage('fin', 'MÉMOIRES LOCALES', 'Exfiltration réussie.', { x: 94, z: 54, yaw: -Math.PI / 2 })
]);
export const STAGE_INDEX = Object.freeze(Object.fromEntries(STAGES.map((s, i) => [s.id, i])));
export { POOL, CENTRE, COURT };

let midSpacesCache=null;
export function midChapterSpaces(){if(!midSpacesCache)midSpacesCache=planMidChapter({chapter:7,areas:[{id:'cour',x1:COURT.x1,x2:COURT.x2,z1:COURT.z1,z2:COURT.z2,height:COURT.y}],base:baseBuildCollisions(),interactions:INTERACTIONS,encounters:ENCOUNTERS,supplies:SUPPLIES,stages:STAGES,heightAt:walkHeight,specs:[["cour","medical","AEGIS / TRIAGE ET SECOURS"]]});return midSpacesCache;}
const pylonCover=m07PylonCollision(terrainHeight);
export function buildCollisions(){return [...m07PerimeterShots(baseBuildCollisions(),terrainHeight),...chapterSpaceCollisions(midChapterSpaces()),...m07DeadwoodCollisions(terrainHeight),...pylonCover.bodies,...m07MillDriveColliders(MILL,terrainHeight),...[...M07_CONTROL_MACHINES,...[caveRoom.rack,caveRoom.journal].map(c=>({...techCase(c),y:walkHeight(c.x,c.z)}))].map(m=>({...m,kind:'carter technique',surface:'metal',navPad:.16})),...sourcesWoodland()];}

// Les contreforts et la fourche commencent au-dessus de la ligne des épaules.
// L'export Blender lit directement ces pieds d'arbres, cote du terrain comprise.
export function sourcesWoodland(){
  return [[-79,80],[-90,77],[-82,76],[-89,72],[-88,67],[-79,65],[-87,62],
    [-85,58],[-73,61],[-83,50],[-75,53],[-79,40],[-71,43],[-77,36],[-67,34],
    [-74,29],[-64,29],[-69,21],[-59,21],[-62,13],[-58,10],[-53,17],
    [-49,14],[-41,2],[-39,10],[-36,1]].map(([x,z],i)=>{
    const r=[.39,.54,.33,.41,.58][i%5];
    return {kind:'tilleul',surface:'wood',cover:true,shape:'disc',x,z,y:terrainHeight(x,z)-.13,hx:r,hz:r,height:4.6};
  });
}
