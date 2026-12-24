// Établi de NOX-1 dans l'atelier nano de la planque.
// NOX a été retrouvé en pièces dans les débris de la fonderie. Ses pièces reposent sur la table de l'atelier, écartées les unes des
// autres (vue éclatée) ; à chaque étape de réparation (voir nox-repair.js) une pièce vient se remettre en place. Il est branché
// à sa propre cuve de nano, dont le niveau suit sa réserve (5 000 nano pour qu'il soit complet). Un portique de plafond soude et
// scanne, un écran donne l'avancement. Aucune lumière dynamique : matériaux émissifs seulement.
// Le modèle (2,6 Mo) ne se charge que lorsque le joueur approche ; il est découpé une fois en pièces rigides, posées sur la
// pose de repos (première image de l'animation « nox_idle »), à plat sur le dos, visage vers le plafond.
import { applyRobotVariant } from './nox-variant.js';
import { NOX_TABLE, NOX_STAGES, NOX_STEPS, NOX_TARGET, NOX_PARTS } from './nox-repair.js';
import { createNoxWorkshopGear } from './hideout-nox-gear.js';
import { loadAegisAssemblyKit } from './aegis-workshop-blender.js';

export const NOX_GLB = './assets/nox/nox-lab.glb';
// Mobilier du poste (table, portique, bras, cuve, alimentation, lampes, outils, écrans) modélisé dans Blender : tools/blender/planque/nox_kit.py.
// Les volumes simples d'origine restent en secours, affichés seulement si ce fichier ne se charge pas.
export const NOX_KIT = Object.freeze({ file: './assets/nox/atelier-nox.glb.gz', size: 2010236,
  names: Object.freeze(['poste', 'cuve', 'bras1', 'bras2', 'epaule', 'coude', 'poignet', 'chariot', 'torche', 'scanner']),
  finishes: Object.freeze(['steel', 'dark', 'black', 'rubber', 'mat', 'yellow', 'grey', 'green', 'cyan', 'orange']) });
const LOAD_DISTANCE = 22, HIDE_DISTANCE = 34, ASSEMBLE_SECONDS = 1.5;
// Écart de chaque pièce par rapport à sa place (x le long de la table, tête vers −x ; z en travers), et petit lacet.
const SCATTER = Object.freeze({
  head: { x: -.42, z: 0, yaw: .32 }, torso: { x: -.14, z: -.03, yaw: -.12 }, pelvis: { x: .12, z: .04, yaw: .15 },
  legR: { x: .46, z: -.14, yaw: -.2 }, legL: { x: .46, z: .16, yaw: .24 }, armR: { x: .2, z: -.16, yaw: .35 }, armL: { x: .2, z: .17, yaw: -.3 },
  antR: { x: .95, z: -.18, yaw: 1.1 }, antL: { x: .95, z: .2, yaw: -.8 }
});
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = t => t * t * (3 - 2 * t);

export function createNoxBench(T, { scene, low = false, onStatus = () => {}, onAssembled = () => {} } = {}) {
  const root = new T.Group(); root.name = 'Établi de NOX-1'; root.position.set(NOX_TABLE.x, 0, NOX_TABLE.z); scene.add(root);
  const own = [], top = NOX_TABLE.top, tw = NOX_TABLE.w, td = NOX_TABLE.d;
  const keep = o => (own.push(o), o);
  const std = (color, metalness = .6, roughness = .42, extra = {}) => keep(new T.MeshStandardMaterial({ color, metalness, roughness, ...extra }));
  const glow = (color, opacity = 1, additive = false) => keep(new T.MeshBasicMaterial({ color, transparent: opacity < 1 || additive, opacity, blending: additive ? T.AdditiveBlending : T.NormalBlending, depthWrite: !additive, toneMapped: false }));
  const M = {
    steel: std(0x98a3ae, .8, .36), dark: std(0x262c33, .7, .5), black: std(0x101419, .4, .6), rubber: std(0x15191d, .1, .85), mat: std(0x39434d, .2, .75),
    yellow: std(0xd9a82a, .3, .55), grey: std(0x4c555d, .6, .5), green: glow(0x39ff8a), cyan: glow(0x4fd8ff), orange: glow(0xff8a2a), red: glow(0xff3b3b),
    scan: glow(0x39ff8a, .16, true), spark: glow(0xffc46a, 1, true),
    glass: keep(new T.MeshStandardMaterial({ color: 0xa8d8ee, metalness: .1, roughness: .08, transparent: true, opacity: .2, depthWrite: false })),
    fluid: keep(new T.MeshBasicMaterial({ color: 0x57d7ff, transparent: true, opacity: .75, toneMapped: false }))
  };
  const gBox = keep(new T.BoxGeometry(1, 1, 1)), gCyl = keep(new T.CylinderGeometry(1, 1, 1, low ? 10 : 18)), gSph = keep(new T.SphereGeometry(1, low ? 8 : 14, low ? 6 : 10));
  const box = (m, w, h, d, x, y, z, parent = root, rot) => { const o = new T.Mesh(gBox, m); o.scale.set(w, h, d); o.position.set(x, y, z); if (rot) o.rotation.set(...rot); parent.add(o); return o; };
  const cyl = (m, r, h, x, y, z, parent = root, rot) => { const o = new T.Mesh(gCyl, m); o.scale.set(r, h, r); o.position.set(x, y, z); if (rot) o.rotation.set(...rot); parent.add(o); return o; };
  const sph = (m, r, x, y, z, parent = root) => { const o = new T.Mesh(gSph, m); o.scale.setScalar(r); o.position.set(x, y, z); parent.add(o); return o; };
  const up = new T.Vector3(0, 1, 0);
  const axis = new T.Vector3(), hub = new T.Quaternion(), frame = new T.Matrix4(), along3 = new T.Vector3(), side3 = new T.Vector3();
  const segment = (node, a, b) => { along3.copy(b).sub(a); node.position.copy(a).addScaledVector(along3, .5); along3.normalize(); side3.crossVectors(along3, axis).normalize(); node.quaternion.setFromRotationMatrix(frame.makeBasis(side3, along3, axis)); };
  const canvasTexture = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
    const t = keep(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = low ? 1 : 4; t.userData.redraw = f => { f(g, w, h); t.needsUpdate = true; }; return t;
  };

  const plain = new T.Group(); plain.name = 'Poste de NOX / volumes de secours'; plain.visible = false; root.add(plain);
  // ---- Table -----------------------------------------------------------------------------------------------------------------
  box(M.steel, tw, .07, td, 0, top - .035, 0, plain); box(M.dark, tw + .06, .035, td + .06, 0, top - .085, 0, plain); box(M.mat, tw - .2, .012, td - .16, 0, top + .003, 0, plain);
  for (const s of [-1, 1]) { box(M.grey, tw - .1, .035, .05, 0, top + .02, s * (td / 2 - .02), plain); for (const dx of [-1.05, -.3, .5, 1.1]) { box(M.yellow, .09, .05, .06, dx, top + .055, s * (td / 2 - .02), plain); box(M.black, .035, .02, .05, dx, top + .09, s * (td / 2 - .02), plain); } }
  box(M.cyan, tw - .1, .012, .018, 0, top - .1, -td / 2 - .035, plain);
  for (const dx of [-1.1, 1.1]) { cyl(M.dark, .09, top - .1, dx, (top - .1) / 2, 0, plain); box(M.dark, .6, .05, .7, dx, .025, 0, plain); box(M.yellow, .6, .012, .05, dx, .054, -.28, plain); }
  box(M.dark, tw - .6, .12, .4, 0, top - .17, 0, plain);
  // Bande de sécurité jaune et noir au sol, devant la table.
  const hz = canvasTexture(512, 64, (g, w, h) => { g.fillStyle = '#d9a82a'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; for (let i = -h; i < w + h; i += 48) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + 24, h); g.lineTo(i + 24 + h, 0); g.lineTo(i + h, 0); g.fill(); } });
  const strip = new T.Mesh(keep(new T.PlaneGeometry(tw + .3, .1)), keep(new T.MeshBasicMaterial({ map: hz, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })));
  strip.rotation.x = -Math.PI / 2; strip.position.set(0, .021, -td / 2 - .09); root.add(strip);

  // ---- Portique de plafond : deux rails, bras de soudure et bras scanner ----------------------------------------------------
  const railY = 3.2;
  for (const z of [-.46, .46]) { box(M.dark, 4.2, .14, .14, 0, railY, z, plain); box(M.steel, 4.2, .03, .05, 0, railY - .08, z, plain); }
  for (const x of [-2, 2]) box(M.dark, .14, .12, 1.1, x, railY + .02, 0, plain);
  function makeArm(base) {
    const g = new T.Group(); root.add(g);
    // Chaque organe est un groupe : le modèle Blender y est posé, ou à défaut son volume de secours.
    const node = () => { const n = new T.Group(); g.add(n); return n; };
    const a = { g, base: base.clone(), carriage: node(), shoulder: node(), l1: node(), l2: node(), j1: node(), j2: node(), tip: node(), plain: [] };
    a.carriage.position.set(base.x, base.y + .04, base.z); a.shoulder.position.copy(base); return a;
  }
  const weld = makeArm(new T.Vector3(-.2, railY - .1, .46)), scanner = makeArm(new T.Vector3(.4, railY - .1, -.46));
  function plainArm(a, tip) {
    a.plain.push(box(M.black, .4, .16, .3, 0, 0, 0, a.carriage), sph(M.dark, .09, 0, 0, 0, a.shoulder), cyl(M.steel, .04, .95, 0, 0, 0, a.l1), cyl(M.dark, .032, .8, 0, 0, 0, a.l2),
      sph(M.yellow, .07, 0, 0, 0, a.j1), sph(M.yellow, .055, 0, 0, 0, a.j2), ...tip(a.tip));
  }
  function solveArm(a, target, l1, l2, bend) {
    const d = target.clone().sub(a.base), dist = clamp(d.length(), .2, l1 + l2 - .02), dir = d.normalize();
    const along = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    const elbow = a.base.clone().addScaledVector(dir, along).add(bend.clone().multiplyScalar(h)), wrist = a.base.clone().addScaledVector(dir, dist);
    // Axe commun des trois rotules, perpendiculaire au plan du bras : les chapes, le vérin et les faisceaux restent alignés.
    axis.copy(dir).cross(bend).normalize(); segment(a.l1, a.base, elbow); segment(a.l2, elbow, wrist);
    hub.setFromUnitVectors(up, axis); for (const q of [a.shoulder, a.j1, a.j2]) q.quaternion.copy(hub);
    a.shoulder.position.copy(a.base); a.j1.position.copy(elbow); a.j2.position.copy(wrist); a.tip.position.copy(wrist);
  }
  const SPARKS = low ? 12 : 30, sp = new Float32Array(SPARKS * 3), sv = new Float32Array(SPARKS * 3), sl = new Float32Array(SPARKS);
  const sparkGeo = keep(new T.BufferGeometry()); sparkGeo.setAttribute('position', new T.BufferAttribute(sp, 3)); for (let i = 0; i < SPARKS; i++) sp[i * 3 + 1] = -50;
  const sparks = new T.Points(sparkGeo, keep(new T.PointsMaterial({ color: 0xffc46a, size: .028, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })));
  sparks.frustumCulled = false; root.add(sparks);
  const flare = new T.Mesh(keep(new T.SphereGeometry(.05, 8, 6)), M.spark); flare.visible = false; root.add(flare);
  const scanGroup = new T.Group(); root.add(scanGroup);
  const scanPlane = new T.Mesh(keep(new T.PlaneGeometry(.78, .3)), M.scan); scanPlane.rotation.y = Math.PI / 2; scanGroup.add(scanPlane);
  const scanLines = new T.LineSegments(keep(new T.EdgesGeometry(new T.PlaneGeometry(.78, .3))), keep(new T.LineBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: .8, blending: T.AdditiveBlending, toneMapped: false, depthWrite: false })));
  scanLines.rotation.y = Math.PI / 2; scanGroup.add(scanLines); scanGroup.visible = false;

  // ---- Cuve de nano de NOX (sa propre réserve) ----------------------------------------------------------------------------------
  const TANK = { x: NOX_TABLE.tank.x - NOX_TABLE.x, z: NOX_TABLE.tank.z - NOX_TABLE.z, r: NOX_TABLE.tank.r, h: 1.2 };
  const tank = new T.Group(); tank.position.set(TANK.x, 0, TANK.z); root.add(tank);
  const plainTank = new T.Group(); plainTank.visible = false; tank.add(plainTank);
  cyl(M.dark, TANK.r + .04, .12, 0, .06, 0, plainTank); cyl(M.dark, TANK.r + .04, .1, 0, .12 + TANK.h + .05, 0, plainTank); cyl(M.steel, .05, .16, 0, .12 + TANK.h + .17, 0, plainTank);
  const fluid = new T.Mesh(gCyl, M.fluid); fluid.scale.set(TANK.r - .02, .001, TANK.r - .02); fluid.position.y = .12; tank.add(fluid);
  const glassTube = new T.Mesh(gCyl, M.glass); glassTube.scale.set(TANK.r, TANK.h, TANK.r); glassTube.position.y = .12 + TANK.h / 2; glassTube.renderOrder = 3; tank.add(glassTube);
  const cap = new T.Mesh(gSph, M.cyan); cap.scale.setScalar(.03); cap.position.y = .12 + TANK.h + .27; tank.add(cap);
  const plate = canvasTexture(256, 96, () => {});
  const plateMesh = new T.Mesh(keep(new T.PlaneGeometry(.34, .128)), keep(new T.MeshBasicMaterial({ map: plate, toneMapped: false }))); plateMesh.position.set(.0, .62, -TANK.r - .0225); plateMesh.rotation.y = Math.PI; tank.add(plateMesh);
  const drawPlate = (g, w, h, reserve) => { g.fillStyle = '#04141c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4fd8ff'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#7fe8ff'; g.font = 'bold 22px monospace'; g.fillText('RÉSERVE NANO · NOX', 14, 32); g.font = 'bold 30px monospace'; g.fillStyle = '#ffffff'; g.fillText(reserve.toLocaleString('fr-FR') + ' / ' + NOX_TARGET.toLocaleString('fr-FR'), 14, 72); };

  // ---- Écran d'avancement sur le mur sud ------------------------------------------------------------------------------------------
  const screenTex = canvasTexture(1024, 448, () => {});
  const screen = new T.Mesh(keep(new T.PlaneGeometry(2.5, 1.09)), keep(new T.MeshBasicMaterial({ map: screenTex, toneMapped: false })));
  screen.position.set(0, 2.05, .3); screen.rotation.y = Math.PI; root.add(screen); box(M.dark, 2.6, 1.18, .05, 0, 2.05, .33, plain);   // le mur sud est à ≈ z +.4 de la table
  const status = { stage: 0, reserve: 0, repaired: false, blocked: null, need: 0, nextChapter: null, found: true };
  const drawScreen = (g, w, h, t) => {
    g.fillStyle = '#04100a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1f9a52'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#39ff8a'; g.font = 'bold 50px monospace'; g.fillText('NOX-1 · ASSEMBLAGE', 34, 78);
    g.font = '27px monospace'; g.fillStyle = '#7dffb0'; g.fillText('ATELIER NANO · UNITÉ EN RÉPARATION', 36, 116);
    const stage = status.stage, step = NOX_STEPS[Math.min(stage, NOX_STAGES - 1)];
    g.fillStyle = '#0b2a18'; g.fillRect(36, 140, w - 72, 38); g.fillStyle = status.repaired ? '#7dffb0' : '#39ff8a'; g.fillRect(36, 140, (w - 72) * stage / NOX_STAGES, 38);
    g.fillStyle = '#04100a'; g.font = 'bold 28px monospace'; g.fillText('ÉTAPE ' + stage + ' / ' + NOX_STAGES, w / 2 - 90, 169);
    g.fillStyle = '#39ff8a'; g.font = '27px monospace';
    g.fillText(status.repaired ? 'ÉTAT : RÉPARÉ · EN SERVICE' : 'PROCHAINE : ' + (step?.label || '—').toUpperCase(), 36, 222);
    g.fillStyle = '#0b2a18'; g.fillRect(36, 246, w - 72, 30); g.fillStyle = '#4fd8ff'; g.fillRect(36, 246, (w - 72) * status.reserve / NOX_TARGET, 30);
    g.fillStyle = '#d6f6ff'; g.font = 'bold 24px monospace'; g.fillText('RÉSERVE ' + status.reserve.toLocaleString('fr-FR') + ' / ' + NOX_TARGET.toLocaleString('fr-FR') + ' NP', 46, 270);
    g.fillStyle = status.repaired ? '#7dffb0' : '#ffb35c'; g.font = '26px monospace';
    const lines = status.repaired ? ['TOUS LES SYSTÈMES SONT NOMINAUX.', 'FILTRE DE LANGAGE : TOUJOURS DÉSACTIVÉ.'] :
      status.blocked === 'mission' ? ['ÉTAPE SUIVANTE : TERMINER LA MISSION ' + String(status.nextChapter).padStart(2, '0') + '.', 'NANO DISPONIBLES : SUFFISANTS.'] :
      status.blocked === 'both' ? ['ÉTAPE SUIVANTE : MISSION ' + String(status.nextChapter ?? 18).padStart(2, '0') + ' + ' + status.need.toLocaleString('fr-FR') + ' NP.', 'VERSER DES NANO À LA RÉSERVE DE NOX.'] :
      status.blocked === 'nano' ? ['NANO MANQUANTS : ' + status.need.toLocaleString('fr-FR') + ' NP POUR LA SUITE.', 'VERSER DES NANO À LA RÉSERVE DE NOX.'] : ['RÉPARATION EN COURS…', ''];
    g.fillText(lines[0], 36, 322); g.fillText(lines[1], 36, 358);
    g.strokeStyle = '#39ff8a'; g.lineWidth = 3; g.beginPath();
    for (let x = 0; x < 320; x += 6) { const y = 410 + Math.sin(x * .05 + t * 3) * 10 + Math.sin(x * .21 + t * 7) * 6 * (.5 + .5 * Math.sin(t * 1.3)); x ? g.lineTo(640 + x, y) : g.moveTo(640 + x, y); } g.stroke();
    g.fillStyle = '#ff6a3a'; g.font = 'bold 22px monospace'; g.fillText(status.repaired ? 'NOX · PRÊT' : 'NE PAS ALLUMER AVANT FIN DE CÂBLAGE', 36, 424);
  };
  let drawnAt = -9, dirty = true;
  const redraw = t => { screenTex.userData.redraw((g, w, h) => drawScreen(g, w, h, t)); plate.userData.redraw((g, w, h) => drawPlate(g, w, h, status.reserve)); drawnAt = t; dirty = false; };

  // ---- Équipement de l'atelier : alimentation, câblage, diagnostic, lampes, outils --------------------------------------------
  const gear = createNoxWorkshopGear(T, { root, low, top, tank: TANK, materials: M, keep, canvasTexture });

  // ---- Mobilier modélisé ---------------------------------------------------------------------------------------------------------
  let kit = null, gone = false;
  const showPlain = () => {
    plain.visible = plainTank.visible = true; gear.fallback(true);
    plainArm(weld, tip => [box(M.dark, .05, .22, .05, 0, -.11, 0, tip), sph(M.orange, .028, 0, -.24, 0, tip)]);
    plainArm(scanner, tip => [box(M.dark, .3, .04, .2, 0, -.02, 0, tip), box(M.green, .22, .012, .12, 0, -.05, 0, tip)]);
  };
  const kitReady = loadAegisAssemblyKit({ url: new URL(NOX_KIT.file, import.meta.url), size: NOX_KIT.size, names: NOX_KIT.names, finishes: NOX_KIT.finishes }).then(loaded => {
    if (gone) { loaded.dispose(); return; }
    // Chaque organe mobile reçoit son modèle dans son propre groupe ; tout ce qui est fixe est fondu par matière.
    const put = (group, part) => { for (const g of loaded.mount(T, group, [[part, group]], M, { low: true }).geometries) keep(g); };
    put(root, 'poste'); put(tank, 'cuve');
    for (const [arm, tip] of [[weld, 'torche'], [scanner, 'scanner']]) for (const [k, part] of [['carriage', 'chariot'], ['shoulder', 'epaule'], ['l1', 'bras1'], ['l2', 'bras2'], ['j1', 'coude'], ['j2', 'poignet'], ['tip', tip]]) put(arm[k], part);
    kit = loaded.stats(); loaded.dispose();
  }).catch(e => { state.kitError = String(e?.message || e); if (!gone) showPlain(); });

  // ---- Les pièces de NOX ------------------------------------------------------------------------------------------------------------
  const parts = {}, holder = new T.Group(); holder.name = 'Pièces de NOX-1'; root.add(holder);
  const state = { loaded: false, loading: false, error: null, face: null, talkUntil: 0, expression: 1, bodyBox: null, removed: 0, shown: 0, time: 0, delay: 0, kitError: null };
  let hose = null, cables = [];
  const cableMat = M.rubber, chest = new T.Vector3(.2, top + .3, 0);
  const partOfBone = n => /Head|HeadTop/.test(n) ? 'head' : /Hips/.test(n) ? 'pelvis' : /Spine|Shoulder|Neck/.test(n) ? 'torso' : /LeftUpLeg|LeftLeg|LeftFoot|LeftToe/.test(n) ? 'legL' : /RightUpLeg|RightLeg|RightFoot|RightToe/.test(n) ? 'legR' : /LeftArm|LeftForeArm|LeftHand|CARG1_Grip_L/.test(n) ? 'armL' : /RightArm|RightForeArm|RightHand|CARG1_Grip_R/.test(n) ? 'armR' : 'torso';

  function buildHoses() {
    if (hose) { root.remove(hose); hose.geometry.dispose(); } for (const c of cables) { root.remove(c); c.geometry.dispose(); } cables = [];
    const tp = parts.torso, from = new T.Vector3(TANK.x, .12 + TANK.h + .3, TANK.z), to = tp ? tp.pivot.position.clone().add(new T.Vector3(0, .14, 0)) : chest.clone();
    const mid = from.clone().lerp(to, .5).add(new T.Vector3(0, .35, .08));
    const feed = new T.CatmullRomCurve3([from, from.clone().add(new T.Vector3(.1, .4, 0)), mid, to.clone().add(new T.Vector3(-.12, .2, .08)), to]);
    hose = new T.Mesh(new T.TubeGeometry(feed, low ? 24 : 48, .028, low ? 6 : 10, false), M.rubber); root.add(hose);
    gear.connect(feed, Object.values(parts).filter(q => q.order <= state.shown || q.name === 'torso' || q.name === 'head'));
    if (state.shown >= 2 && state.shown < NOX_STAGES) for (let i = 0; i < 3; i++) {
      const b = new T.Vector3(.05 + i * .05, 3.0, -.1 + i * .08), a = to.clone().add(new T.Vector3((i - 1) * .06, 0, (i - 1) * .05));
      const c = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([a, a.clone().add(new T.Vector3(0, .25, .1 * (i - 1))), new T.Vector3((a.x + b.x) / 2, (a.y + b.y) / 2 - .3, (a.z + b.z) / 2), b]), low ? 12 : 24, .014 + (i % 2) * .005, 5, false), cableMat); root.add(c); cables.push(c);
    }
  }

  async function load() {
    if (state.loaded || state.loading) return; state.loading = true; onStatus('Chargement de NOX-1…');
    try {
      const { GLTFLoader } = await import('./vendor/s19-gltf-loader.js');
      const gltf = await new GLTFLoader().loadAsync(NOX_GLB), model = gltf.scene;
      model.traverse(o => { o.frustumCulled = false; });
      applyRobotVariant({}, root, model);
      model.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m?.name === 'Visiere') state.face = m; });
      const mixer = new T.AnimationMixer(model), idle = gltf.animations.find(a => a.name === 'nox_idle') || gltf.animations[0];
      if (idle) { const a = mixer.clipAction(idle); a.play(); mixer.update(0); a.paused = true; }
      model.updateMatrixWorld(true);
      // 1. Positions posées de tous les sommets, rangées par pièce.
      const S = 1.2, lay = new T.Matrix4().makeBasis(new T.Vector3(0, 0, -1), new T.Vector3(-1, 0, 0), new T.Vector3(0, 1, 0)).multiplyScalar(1); lay.scale(new T.Vector3(S, S, S));
      const jobs = [], v = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix3();
      const gather = (mesh, forcedPart) => {
        const g = mesh.geometry, pos = g.attributes.position, idx = g.index, sk = mesh.isSkinnedMesh;
        if (!idx) return;
        const P = new Float32Array(pos.count * 3), skinIndex = g.attributes.skinIndex, skinWeight = g.attributes.skinWeight, names = sk ? mesh.skeleton.bones.map(b => b.name) : null;
        const vpart = new Array(pos.count), full = new T.Matrix4().multiplyMatrices(lay, mesh.matrixWorld);
        for (let i = 0; i < pos.count; i++) {
          if (sk) mesh.getVertexPosition(i, v); else v.fromBufferAttribute(pos, i);
          v.applyMatrix4(sk ? new T.Matrix4().multiplyMatrices(lay, mesh.matrixWorld) : full); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
          if (forcedPart) vpart[i] = forcedPart; else { let best = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = skinWeight.getComponent(i, k); if (w > bw) { bw = w; best = skinIndex.getComponent(i, k); } } vpart[i] = partOfBone(names[best] || ''); }
        }
        // normales recalculées sur la géométrie posée (indexée, donc lissée comme l'original)
        const tmp = new T.BufferGeometry(); tmp.setAttribute('position', new T.BufferAttribute(P, 3)); tmp.setIndex(idx); tmp.computeVertexNormals();
        jobs.push({ mesh, P, N: tmp.attributes.normal.array, uv: g.attributes.uv?.array, idx, vpart, groups: g.groups?.length ? g.groups : [{ start: 0, count: idx.count, materialIndex: 0 }], mats: [].concat(mesh.material) }); tmp.dispose();
      };
      const antennas = {}; model.traverse(o => { if (o.name === 'NOX_Antenne_R') antennas.antR = o; if (o.name === 'NOX_Antenne_L') antennas.antL = o; });
      const inAntenna = o => { for (let p = o; p; p = p.parent) if (p === antennas.antR || p === antennas.antL) return true; return false; };
      model.traverse(o => { if (o.isMesh && !inAntenna(o)) gather(o); });
      for (const [name, grp] of Object.entries(antennas)) grp.traverse(o => { if (o.isMesh) gather(o, name); });
      // 2. Emprise du corps entier, calage à plat sur la table (tête vers −x).
      const all = new T.Box3(); for (const j of jobs) for (let i = 0; i < j.P.length; i += 3) all.expandByPoint(v.set(j.P[i], j.P[i + 1], j.P[i + 2]));
      const ctr = all.getCenter(new T.Vector3()), shift = new T.Vector3(-ctr.x, top + .004 - all.min.y, -ctr.z);
      // 3. Une géométrie par pièce (sommets recopiés, repère centré sur la pièce).
      const acc = Object.fromEntries(NOX_PARTS.map(p => [p, { mats: new Map(), box: new T.Box3() }]));
      for (const j of jobs) {
        for (const grp of j.groups) for (let i = grp.start; i < grp.start + grp.count; i += 3) {
          const a = j.idx.getX(i), b = j.idx.getX(i + 1), c = j.idx.getX(i + 2), votes = {};
          for (const q of [j.vpart[a], j.vpart[b], j.vpart[c]]) votes[q] = (votes[q] || 0) + 1;
          const part = Object.keys(votes).sort((x, y) => votes[y] - votes[x])[0], A = acc[part]; if (!A) continue;
          const key = j.mats[grp.materialIndex] || j.mats[0]; let slot = A.mats.get(key); if (!slot) { slot = []; A.mats.set(key, slot); }
          for (const q of [a, b, c]) { slot.push(j, q); A.box.expandByPoint(v.set(j.P[q * 3] + shift.x, j.P[q * 3 + 1] + shift.y, j.P[q * 3 + 2] + shift.z)); }
        }
      }
      let removed = 0;
      for (const name of NOX_PARTS) {
        const A = acc[name]; if (A.box.isEmpty()) continue;
        const c = A.box.getCenter(new T.Vector3()), P = [], N = [], U = [], groups = [], mats = []; let start = 0;
        for (const [mat, list] of A.mats) {
          for (let k = 0; k < list.length; k += 2) { const j = list[k], q = list[k + 1];
            P.push(j.P[q * 3] + shift.x - c.x, j.P[q * 3 + 1] + shift.y - c.y, j.P[q * 3 + 2] + shift.z - c.z); N.push(j.N[q * 3], j.N[q * 3 + 1], j.N[q * 3 + 2]); U.push(j.uv ? j.uv[q * 2] : 0, j.uv ? j.uv[q * 2 + 1] : 0); }
          groups.push([start, list.length / 2, mats.length]); mats.push(mat); start += list.length / 2;
        }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
        for (const [s0, cnt, mi] of groups) g.addGroup(s0, cnt, mi);
        const mesh = new T.Mesh(g, mats); mesh.castShadow = false; mesh.receiveShadow = true;
        const pivot = new T.Group(); pivot.name = 'NOX / ' + name; pivot.add(mesh); holder.add(pivot);
        const home = c.clone(), sc = SCATTER[name], side = Math.sign(c.z) || 1;
        parts[name] = { name, pivot, mesh, home, bottom: c.y - A.box.min.y, sc: { x: sc.x, z: name.startsWith('ant') ? Math.abs(sc.z) * side : sc.z, yaw: sc.yaw }, t: 0, target: 0, order: NOX_STEPS.find(s => s.part === name)?.stage || 99 };
        removed += P.length / 9;
      }
      state.removed = removed; model.traverse(o => { o.geometry?.dispose?.(); });
      state.loaded = true; state.bodyBox = all.clone().translate(shift); applyStage(true); onStatus('NOX-1 est sur son établi.');
    } catch (e) { state.error = String(e?.message || e); onStatus('NOX-1 indisponible : ' + state.error); }
    state.loading = false;
  }

  // ---- État ----------------------------------------------------------------------------------------------------------------------------
  let targetStage = 0, shownStage = 0, animStage = 0;
  function placeParts() {
    for (const p of Object.values(parts)) {
      const k = ease(p.t), arc = Math.sin(Math.PI * clamp(p.t, 0, 1)) * .22;
      p.pivot.position.set(p.home.x + p.sc.x * (1 - k), p.home.y + arc, p.home.z + p.sc.z * (1 - k));
      p.pivot.rotation.set(0, p.sc.yaw * (1 - k), 0);
    }
  }
  function applyStage(snap) {
    for (const p of Object.values(parts)) { p.target = p.order <= targetStage ? 1 : 0; if (snap) p.t = p.order <= shownStage ? 1 : 0; }
    for (const p of Object.values(parts)) if (snap && p.order <= shownStage) p.target = p.order <= targetStage ? 1 : 0;
    placeParts(); if (parts.torso) { chest.copy(parts.torso.home).add(new T.Vector3(0, .1, 0)); } buildHoses();
  }
  function setStatus(st, { shown = shownStage, snap = false } = {}) {
    Object.assign(status, { stage: st.stage, reserve: st.reserve, repaired: st.repaired, blocked: st.blocked, need: st.need, nextChapter: st.nextChapter, found: st.found });
    targetStage = st.stage; shownStage = Math.min(shown, st.stage); state.shown = shownStage; dirty = true; state.delay = snap ? 0 : 1.2;
    if (state.loaded) applyStage(snap || shownStage >= targetStage);
  }

  const target = new T.Vector3(), bendA = new T.Vector3(.1, .2, 1).normalize(), bendB = new T.Vector3(-.1, .25, -1).normalize(), tmp = new T.Vector3();
  let fluidLevel = 0;
  function update(dt, time, player) {
    dt = clamp(dt || 0, 0, .1); state.time = time ?? state.time + dt;
    if (player) {
      const d = Math.hypot(player.x - NOX_TABLE.x, player.z - NOX_TABLE.z), near = d < HIDE_DISTANCE && Math.abs(player.elevation || 0) < 2.2;
      root.visible = near; if (near && !state.loaded && !state.loading && d < LOAD_DISTANCE) void load(); if (!near) return;
    }
    const t = state.time;
    gear.update(dt, t, { stage: shownStage, stages: NOX_STAGES, repaired: status.repaired });
    // Pièces qui se remettent en place : une pièce par étape, dans l'ordre (les trois dernières étapes n'ont pas de pièce).
    const advance = () => { shownStage++; state.shown = shownStage; state.delay = .6; buildHoses(); onAssembled(shownStage); };
    if (state.loaded && shownStage < targetStage) {
      state.delay -= dt;
      if (state.delay <= 0) {
        const part = NOX_STEPS[shownStage].part && parts[NOX_STEPS[shownStage].part];
        if (part) { part.t = clamp(part.t + dt / ASSEMBLE_SECONDS, 0, 1); if (part.t >= 1) advance(); } else advance();
        placeParts(); dirty = true;
      }
    }
    // Bras de soudure : sur la dernière pièce posée, étincelles pendant que la pièce arrive ; scanner : balayage du corps.
    const working = state.loaded && shownStage < targetStage && state.delay <= 0, cur = shownStage < NOX_STAGES ? NOX_STEPS[Math.min(shownStage, NOX_STAGES - 1)].part : null;
    const last = (working && cur && parts[cur]) || Object.values(parts).filter(p => p.order <= shownStage).sort((a, b) => b.order - a.order)[0];
    const focus = last ? last.pivot.position : chest;
    weld.carriage.position.x = clamp(focus.x - .15, -1.7, 1.7); weld.base.x = weld.carriage.position.x;
    target.set(focus.x, focus.y + .22 + Math.sin(t * 2.3) * .01, focus.z + .04); solveArm(weld, target, .95, .8, bendA);
    const sweep = .5 + .5 * Math.sin(t * .6), sx = -.75 + sweep * 1.3;
    scanner.carriage.position.x = clamp(sx + .2, -1.7, 1.7); scanner.base.x = scanner.carriage.position.x;
    target.set(sx, top + .55, -.05); solveArm(scanner, target, .95, .8, bendB);
    const scanning = state.loaded && shownStage >= 1 && shownStage < NOX_STAGES; scanGroup.visible = scanning; scanGroup.position.set(sx, top + .3, 0);
    scanPlane.material.opacity = .12 + .06 * Math.sin(t * 6);
    const welding = working || (state.loaded && shownStage >= 1 && shownStage < NOX_STAGES && Math.sin(t * .9) > .35);
    flare.visible = welding && Math.random() < .8; if (flare.visible) { flare.position.copy(weld.tip.position).add(tmp.set(0, -.26, 0)); flare.scale.setScalar(.4 + Math.random() * .6); }
    for (let i = 0; i < SPARKS; i++) {
      if (sl[i] <= 0) {
        if (welding && Math.random() < dt * 40) { sl[i] = .35 + Math.random() * .4; tmp.copy(weld.tip.position); tmp.y -= .26; sp[i * 3] = tmp.x; sp[i * 3 + 1] = tmp.y; sp[i * 3 + 2] = tmp.z; sv[i * 3] = (Math.random() - .5) * 1.6; sv[i * 3 + 1] = Math.random() * 1.4 + .3; sv[i * 3 + 2] = (Math.random() - .5) * 1.6; }
        else sp[i * 3 + 1] = -50;
      } else { sl[i] -= dt; sv[i * 3 + 1] -= 6 * dt; sp[i * 3] += sv[i * 3] * dt; sp[i * 3 + 1] += sv[i * 3 + 1] * dt; sp[i * 3 + 2] += sv[i * 3 + 2] * dt; if (sp[i * 3 + 1] < top) { sv[i * 3 + 1] *= -.35; sp[i * 3 + 1] = top + .005; } }
    }
    sparkGeo.attributes.position.needsUpdate = true;
    // Niveau de la cuve de nano (suit la réserve), pulsation de l'embout.
    fluidLevel += (status.reserve / NOX_TARGET - fluidLevel) * Math.min(1, dt * 1.6);
    const h = Math.max(.004, fluidLevel * TANK.h); fluid.scale.y = h; fluid.position.y = .12 + h / 2; cap.scale.setScalar(.03 * (1 + .25 * Math.sin(t * 5)));
    // Visage : éteint tant que la tête n'est pas remontée ; grimace de temps en temps ; bouche ouverte quand NOX parle.
    const head = parts.head;
    if (state.face?.emissiveMap) {
      const mounted = head && head.t >= 1;
      let frame = 1; if (t < state.talkUntil) frame = 4; else if (Math.sin(t * .37) > .985 || Math.sin(t * 1.9 + 3) > .995) frame = 3;
      if (frame !== state.expression) { state.expression = frame; state.face.emissiveMap.offset.x = frame * .2; }
      state.face.emissiveIntensity = t < state.talkUntil ? 1.25 + .2 * Math.sin(t * 18) : (mounted ? (shownStage >= NOX_STAGES ? .95 : .55) : .22) + .1 * Math.sin(t * 2);
    }
    if (!low && (dirty || t - drawnAt > .6)) redraw(t); else if (dirty) redraw(t);
  }
  redraw(0);
  const bx = b => b && !b.isEmpty() ? [...b.min.toArray(), ...b.max.toArray()].map(v => +v.toFixed(2)) : null;
  return {
    root, update, load, setStatus, kitReady, position: { x: NOX_TABLE.x, z: NOX_TABLE.z },
    speak(seconds = 3.4, time = 0) { state.talkUntil = time + seconds; },
    snapshot: () => ({ loaded: state.loaded, loading: state.loading, error: state.error, visible: root.visible, stage: targetStage, shown: shownStage, reserve: status.reserve,
      parts: Object.fromEntries(Object.values(parts).map(p => [p.name, +p.t.toFixed(2)])), bodyBox: bx(state.bodyBox), fluid: +fluidLevel.toFixed(3), triangles: state.removed, kit, kitError: state.kitError }),
    dispose() { gone = true; gear.dispose(); scene.remove(root); for (const d of own) d.dispose?.(); for (const p of Object.values(parts)) p.mesh.geometry.dispose(); }
  };
}
