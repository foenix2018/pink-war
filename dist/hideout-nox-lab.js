// Laboratoire de NOX-1 : l'aile « Laboratoire et ingénierie » du refuge (étage de l'appartement, x 11,15 à 26,8, z 2,25 à 11,35).
// NOX y est allongé sur sa table de fabrication, en cours d'assemblage : bras gauche déposé sur le plateau, antenne droite à part,
// câbles branchés au thorax, bras de gantry au plafond (soudure et scanner), écran d'avancement, plans et étagère de pièces.
// Tout est dessiné ici, instancié par matériau quand c'est possible, sans lumière dynamique. Le modèle du robot (2,6 Mo) ne se charge
// que lorsque le joueur approche à moins de 24 m ; avant cela, l'aile est déjà aménagée (table, gantry, écrans).
import { applyRobotVariant } from './nox-variant.js';
import { NOX_LAB, NOX_LAB_COLLIDERS } from './hideout-nox-lab-layout.js';

export { NOX_LAB, NOX_LAB_COLLIDERS };

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function createNoxLab(T, { scene, low = false, onStatus = () => {} } = {}) {
  const root = new T.Group(); root.name = 'AEGIS / laboratoire de NOX'; scene.add(root);
  const disposables = [], animated = [];
  const own = o => { disposables.push(o); return o; };
  const std = (color, metalness = .6, roughness = .42, extra = {}) => own(new T.MeshStandardMaterial({ color, metalness, roughness, ...extra }));
  const glow = (color, opacity = 1, additive = false) => own(new T.MeshBasicMaterial({ color, transparent: opacity < 1 || additive, opacity, blending: additive ? T.AdditiveBlending : T.NormalBlending, depthWrite: !additive, toneMapped: false }));
  const M = {
    steel: std(0x98a3ae, .8, .36), dark: std(0x262c33, .7, .5), black: std(0x101419, .4, .6), mat: std(0x39434d, .2, .75), rubber: std(0x15191d, .1, .85),
    yellow: std(0xd9a82a, .3, .55), white: std(0xdfe3e6, .3, .5), grey: std(0x4c555d, .6, .5),
    green: glow(0x39ff8a), greenDim: glow(0x1f9a52), cyan: glow(0x4fd8ff), orange: glow(0xff8a2a), red: glow(0xff3b3b),
    scan: glow(0x39ff8a, .2, true), scanLine: glow(0x7dffb0, .9, true), spark: glow(0xffc46a, 1, true), screenBack: std(0x05080b, .2, .6)
  };
  const geoBox = own(new T.BoxGeometry(1, 1, 1)), geoCyl = own(new T.CylinderGeometry(1, 1, 1, low ? 10 : 18)), geoSph = own(new T.SphereGeometry(1, low ? 10 : 18, low ? 8 : 14));
  function box(mat, w, h, d, x, y, z, parent = root, rot) {
    const m = new T.Mesh(geoBox, mat); m.scale.set(w, h, d); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); m.castShadow = false; m.receiveShadow = true; parent.add(m); return m;
  }
  function cyl(mat, r, h, x, y, z, parent = root, rot) { const m = new T.Mesh(geoCyl, mat); m.scale.set(r, h, r); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); parent.add(m); return m; }
  function sph(mat, r, x, y, z, parent = root, sy = 1) { const m = new T.Mesh(geoSph, mat); m.scale.set(r, r * sy, r); m.position.set(x, y, z); parent.add(m); return m; }
  const up = new T.Vector3(0, 1, 0);
  function between(mesh, a, b, radius) {   // a cylinder stretched from a to b
    const d = b.clone().sub(a), len = d.length() || 1e-4; mesh.position.copy(a).addScaledVector(d, .5); mesh.scale.set(radius, len, radius); mesh.quaternion.setFromUnitVectors(up, d.divideScalar(len));
  }
  function canvasTexture(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
    const t = own(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = low ? 1 : 4; t.userData.redraw = f => { f(g, w, h); t.needsUpdate = true; }; return t;
  }

  // ---- Fabrication table --------------------------------------------------------------------------------------------
  const { x: tx, z: tz, w: tw, d: td, top } = NOX_LAB.table;
  const table = new T.Group(); table.name = 'Table de fabrication de NOX'; root.add(table);
  box(M.steel, tw, .07, td, tx, top - .035, tz, table);                         // plateau
  box(M.dark, tw + .06, .035, td + .06, tx, top - .085, tz, table);           // cadre
  box(M.mat, tw - .2, .012, td - .22, tx, top + .003, tz, table);             // tapis antidérapant
  for (const s of [-1, 1]) {                                                    // rails latéraux et colliers de maintien
    box(M.grey, tw - .1, .035, .05, tx, top + .02, tz + s * (td / 2 - .02), table);
    for (const dx of [-1.15, -.35, .45]) {
      box(M.yellow, .09, .05, .06, tx + dx, top + .055, tz + s * (td / 2 - .02), table);
      box(M.black, .035, .02, .05, tx + dx, top + .09, tz + s * (td / 2 - .02), table);
    }
  }
  box(M.cyan, tw - .1, .012, .018, tx, top - .1, tz + td / 2 + .035, table); box(M.cyan, tw - .1, .012, .018, tx, top - .1, tz - td / 2 - .035, table);
  for (const dx of [-1.2, 1.2]) {                                               // pieds-vérins
    cyl(M.dark, .09, top - .1, tx + dx, (top - .1) / 2, tz, table); cyl(M.steel, .055, .38, tx + dx, .3, tz, table);
    box(M.dark, .62, .05, .9, tx + dx, .025, tz, table); box(M.yellow, .62, .012, .05, tx + dx, .054, tz + .38, table);
  }
  box(M.dark, tw - .6, .12, .5, tx, top - .17, tz, table);                      // caisson technique
  for (let i = 0; i < 5; i++) box(i === 4 ? M.green : M.cyan, .04, .012, .02, tx - .5 + i * .24, top - .12, tz + td / 2 - .08, table);

  // ---- Floor hazard frame -----------------------------------------------------------------------------------------------
  const hazard = canvasTexture(1024, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const band = 54, stripe = (x, y, ww, hh) => { g.save(); g.beginPath(); g.rect(x, y, ww, hh); g.clip(); g.fillStyle = '#d9a82a'; g.fillRect(x, y, ww, hh); g.fillStyle = '#111'; for (let i = -hh; i < ww + hh; i += 56) { g.beginPath(); g.moveTo(x + i, y + hh); g.lineTo(x + i + 28, y + hh); g.lineTo(x + i + 28 + hh, y); g.lineTo(x + i + hh, y); g.fill(); } g.restore(); };
    stripe(0, 0, w, band); stripe(0, h - band, w, band); stripe(0, 0, band, h); stripe(w - band, 0, band, h);
  });
  const hz = new T.Mesh(own(new T.PlaneGeometry(4.5, 2.35)), own(new T.MeshBasicMaterial({ map: hazard, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false })));
  hz.rotation.x = -Math.PI / 2; hz.position.set(tx, .021, tz); hz.renderOrder = 1; root.add(hz);

  // ---- Gantry: two ceiling rails, a welding arm and a scanner arm ------------------------------------------------------------
  const railY = 3.22;
  for (const z of [4.95, 6.25]) { box(M.dark, 5.4, .14, .16, 18.4, railY, z); box(M.steel, 5.4, .035, .05, 18.4, railY - .085, z); }
  for (const x of [15.7, 21.1]) box(M.dark, .16, .12, 1.5, x, railY + .02, 5.6);
  const weldBase = new T.Vector3(17.9, railY - .1, 6.25), scanBase = new T.Vector3(19.3, railY - .1, 4.95);
  function makeArm(base, tipMat) {
    const g = new T.Group(); root.add(g);
    const carriage = box(M.black, .42, .16, .3, base.x, base.y + .04, base.z, g);
    const l1 = new T.Mesh(geoCyl, M.steel), l2 = new T.Mesh(geoCyl, M.dark), j1 = sph(M.yellow, .07, 0, 0, 0, g), j2 = sph(M.yellow, .055, 0, 0, 0, g), tip = new T.Group();
    g.add(l1, l2, tip); sph(M.dark, .09, base.x, base.y, base.z, g);
    return { g, carriage, l1, l2, j1, j2, tip, base, tipMat };
  }
  const weld = makeArm(weldBase), scanner = makeArm(scanBase);
  // welding torch: dark nozzle with a hot tip; scanner: flat head with a green lens
  box(M.dark, .05, .22, .05, 0, -.11, 0, weld.tip); sph(M.orange, .028, 0, -.24, 0, weld.tip);
  box(M.dark, .34, .045, .22, 0, -.02, 0, scanner.tip); box(M.green, .26, .012, .14, 0, -.05, 0, scanner.tip); cyl(M.dark, .02, .1, 0, .06, 0, scanner.tip);
  function solveArm(a, target, l1, l2, bend) {
    const base = a.base, d = target.clone().sub(base), dist = clamp(d.length(), .2, l1 + l2 - .02), dir = d.normalize();
    const along = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    const elbow = base.clone().addScaledVector(dir, along).add(bend.clone().multiplyScalar(h));
    const wrist = base.clone().addScaledVector(dir, dist);
    between(a.l1, base, elbow, .04); between(a.l2, elbow, wrist, .032); a.j1.position.copy(elbow); a.j2.position.copy(wrist); a.tip.position.copy(wrist);
    a.tip.quaternion.setFromUnitVectors(up, new T.Vector3(0, 1, 0));
  }
  // welding sparks (Points, additive) around the torch tip
  const SPARKS = low ? 14 : 36, sparkPos = new Float32Array(SPARKS * 3), sparkVel = new Float32Array(SPARKS * 3), sparkLife = new Float32Array(SPARKS);
  const sparkGeo = own(new T.BufferGeometry()); sparkGeo.setAttribute('position', new T.BufferAttribute(sparkPos, 3));
  const sparks = new T.Points(sparkGeo, own(new T.PointsMaterial({ color: 0xffc46a, size: .03, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, sizeAttenuation: true })));
  sparks.frustumCulled = false; root.add(sparks);
  const flare = new T.Mesh(own(new T.SphereGeometry(.07, 10, 8)), M.spark); flare.visible = false; root.add(flare);

  // ---- Scan plane sweeping across the body ------------------------------------------------------------------------------------
  const scanGroup = new T.Group(); root.add(scanGroup);
  const plane = new T.Mesh(own(new T.PlaneGeometry(.78, .34)), M.scan); plane.rotation.y = Math.PI / 2; scanGroup.add(plane);
  const frame = new T.LineSegments(own(new T.EdgesGeometry(new T.PlaneGeometry(.78, .34))), own(new T.LineBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: .9, blending: T.AdditiveBlending, toneMapped: false, depthWrite: false })));
  frame.rotation.y = Math.PI / 2; scanGroup.add(frame); scanGroup.renderOrder = 4;

  // ---- Walls: progress display, blueprint ----------------------------------------------------------------------------------------
  const logLines = ['> bus_moteurs ......... OK', '> servo_epaule_G ....... ABSENT', '> antenne_D ............ ABSENTE', '> noyau_cognitif ....... INSTABLE', '> filtre_langage ....... DESACTIVE', '> tampon_courage ....... 100 %', '> frein_impulsion ...... INTROUVABLE'];
  let progress = .73, lastDraw = -9;
  function drawStatus(g, w, h, t) {
    g.fillStyle = '#04100a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1f9a52'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#39ff8a'; g.font = 'bold 54px monospace'; g.fillText('NOX-1 · ASSEMBLAGE', 36, 82);
    g.font = '28px monospace'; g.fillStyle = '#7dffb0'; g.fillText('LABORATOIRE · AILE 04 · UNITE DE PROTOTYPAGE', 38, 122);
    g.fillStyle = '#0b2a18'; g.fillRect(38, 146, w - 76, 40); g.fillStyle = '#39ff8a'; g.fillRect(38, 146, (w - 76) * progress, 40);
    g.fillStyle = '#04100a'; g.font = 'bold 30px monospace'; g.fillText(Math.round(progress * 100) + ' %', w / 2 - 38, 177);
    g.fillStyle = '#39ff8a'; g.font = '27px monospace';
    for (let i = 0; i < logLines.length; i++) { g.globalAlpha = i === Math.floor(t * .7) % logLines.length ? 1 : .62; g.fillText(logLines[i], 40, 232 + i * 38); }
    g.globalAlpha = 1; g.strokeStyle = '#39ff8a'; g.lineWidth = 3; g.beginPath();
    for (let x = 0; x < 360; x += 6) { const y = 330 + Math.sin(x * .05 + t * 3) * 16 + Math.sin(x * .21 + t * 7) * 9 * (.5 + .5 * Math.sin(t * 1.3)); x ? g.lineTo(560 + x, y) : g.moveTo(560 + x, y); }
    g.stroke(); g.fillStyle = '#ff6a3a'; g.font = 'bold 26px monospace'; g.fillText('NE PAS ALLUMER AVANT FIN DE CABLAGE', 40, h - 36);
  }
  const statusTex = canvasTexture(1024, 448, (g, w, h) => drawStatus(g, w, h, 0));
  const statusMesh = new T.Mesh(own(new T.PlaneGeometry(3.3, 1.44)), own(new T.MeshBasicMaterial({ map: statusTex, toneMapped: false })));
  statusMesh.rotation.y = Math.PI / 2; statusMesh.position.set(11.28, 1.95, 6.3); root.add(statusMesh);
  box(M.dark, .12, 1.56, 3.42, 11.2, 1.95, 6.3);
  const bp = canvasTexture(768, 512, (g, w, h) => {
    g.fillStyle = '#0c2a46'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,215,255,.18)'; g.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = '#cfe9ff'; g.lineWidth = 3; g.fillStyle = 'rgba(160,215,255,.08)';
    g.beginPath(); g.arc(384, 140, 62, 0, 7); g.fill(); g.stroke();                    // tête
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(384 + s * 24, 82); g.lineTo(384 + s * 44, 20); g.stroke(); }
    g.strokeRect(330, 214, 108, 120); g.strokeRect(344, 334, 80, 36);                  // torse, bassin
    for (const s of [-1, 1]) { g.strokeRect(384 + s * 76 - 20, 218, 40, 110); g.strokeRect(384 + s * 28 - 18, 370, 36, 120); }
    g.setLineDash([8, 8]); g.beginPath(); g.moveTo(384, 0); g.lineTo(384, h); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#cfe9ff'; g.font = '22px monospace'; g.fillText('NOX-1 / CAR-G1  rev.7', 24, 36); g.fillText('ECHELLE 1:8', 24, 64); g.fillText('ARM-G : EN ATTENTE', 504, 252); g.fillText('ANT-D : EN ATTENTE', 504, 52);
    g.fillStyle = '#ffb02e'; g.fillText('"pas de bouton OFF" ??', 462, 470);
  });
  const bpMesh = new T.Mesh(own(new T.PlaneGeometry(1.7, 1.13)), own(new T.MeshBasicMaterial({ map: bp, toneMapped: false })));
  bpMesh.rotation.y = Math.PI / 2; bpMesh.position.set(11.28, 1.6, 9.45); root.add(bpMesh); box(M.dark, .1, 1.22, 1.8, 11.2, 1.6, 9.45);

  // ---- Props: tool cart, endoskeleton stand, parts rack, crates -----------------------------------------------------------------------
  const cart = new T.Group(); root.add(cart); cart.position.set(21.7, 0, 4.1);
  box(M.dark, .95, .05, .55, 0, .84, 0, cart); box(M.steel, .9, .035, .5, 0, .5, 0, cart);
  for (const sx of [-.42, .42]) for (const sz of [-.22, .22]) { cyl(M.grey, .022, .84, sx, .42, sz, cart); cyl(M.black, .045, .04, sx, .045, sz, cart, [Math.PI / 2, 0, 0]); }
  for (let i = 0; i < 5; i++) box(i % 2 ? M.orange : M.yellow, .05, .035, .22, -.3 + i * .15, .875, .02 + (i % 2) * .06, cart, [0, .2 * i, 0]);
  box(M.black, .16, .1, .24, .28, .56, 0, cart); box(M.red, .12, .02, .12, -.25, .53, .02, cart);
  const stand = new T.Group(); root.add(stand); stand.position.set(13.6, 0, 5.2);
  box(M.dark, .8, .05, .8, 0, .04, 0, stand); cyl(M.steel, .05, 1.4, 0, .75, 0, stand); box(M.yellow, .5, .05, .05, 0, 1.45, 0, stand);
  for (let i = 0; i < 7; i++) box(M.steel, .34 - i * .012, .018, .16, 0, .75 + i * .09, 0, stand);    // vertèbres
  for (const sx of [-1, 1]) { cyl(M.grey, .028, .58, sx * .22, .86, 0, stand, [0, 0, sx * .2]); box(M.dark, .09, .5, .1, sx * .3, .58, 0, stand); }
  sph(M.dark, .15, 0, 1.78, 0, stand, 1.05); box(M.greenDim, .16, .02, .02, 0, 1.78, .14, stand);
  box(M.rubber, .36, .1, .22, 0, .5, 0, stand);
  const rack = new T.Group(); root.add(rack); rack.position.set(26.52, 0, 10.3);
  box(M.dark, .06, 2.1, 1.9, .2, 1.05, 0, rack);
  for (const y of [.35, .8, 1.25, 1.7]) box(M.steel, .5, .04, 1.9, 0, y, 0, rack);
  for (const z of [-.9, .9]) box(M.dark, .06, 2.1, .06, 0, 1.05, z, rack);
  for (let i = 0; i < 3; i++) { sph(M.black, .09, 0, .43 + .45 * 0, -.62 + i * .6, rack); }
  for (let i = 0; i < 3; i++) { const h = sph(M.dark, .1, -.02, .91, -.6 + i * .6, rack); h.parent = rack; box(i === 1 ? M.red : M.greenDim, .1, .02, .02, .08, .93, -.6 + i * .6, rack); }
  for (let i = 0; i < 4; i++) cyl(M.grey, .04, .46, -.04, 1.34, -.7 + i * .46, rack, [Math.PI / 2, 0, .1]);
  for (let i = 0; i < 3; i++) box(M.steel, .24, .3, .18, 0, 1.87, -.6 + i * .6, rack);
  for (const [x, z, w, d, h] of [[12.2, 10.5, .8, .6, .6], [12.6, 10.2, .6, .5, .5], [12.3, 10.55, .45, .4, .4]]) box(M.rubber, w, h, d, x, h / 2 + (w === .6 ? .6 : w === .45 ? 1.1 : 0), z);
  box(M.yellow, .8, .06, .6, 12.2, .62, 10.5);

  // ---- NOX on the table --------------------------------------------------------------------------------------------------------------------
  const nox = new T.Group(); nox.name = 'NOX-1 allongé'; root.add(nox);
  const state = { loaded: false, loading: false, face: null, expression: 0, talkUntil: 0, flicker: 0, mixer: null, arm: null, chestPort: new T.Vector3(tx - .35, top + .28, tz), shoulder: new T.Vector3(tx - .55, top + .22, tz - .24), clips: 0 };
  // Cables from the chest to a drum on the ceiling.
  const cableMat = M.rubber;
  const drum = new T.Group(); root.add(drum); drum.position.set(18.2, 3.1, 6.25); cyl(M.dark, .28, .2, 0, 0, 0, drum, [Math.PI / 2, 0, 0]); cyl(M.yellow, .3, .03, 0, 0, .12, drum, [Math.PI / 2, 0, 0]);
  const cables = [];
  function buildCables() {
    for (const c of cables) { root.remove(c); c.geometry.dispose(); }
    cables.length = 0;
    const starts = [[0, .0, .02], [-.06, .03, -.05], [.07, -.02, .05], [.02, .05, -.1]];
    starts.forEach(([dx, dy, dz], i) => {
      const a = new T.Vector3(state.chestPort.x + dx, state.chestPort.y + dy, state.chestPort.z + dz), b = new T.Vector3(18.2 + (i - 1.5) * .07, 3.0, 6.25 + (i - 1.5) * .05);
      const curve = new T.CatmullRomCurve3([a, a.clone().add(new T.Vector3(.1 * (i - 1.5), .22, .18 * (i % 2 ? 1 : -1))), new T.Vector3((a.x + b.x) / 2 + (i - 1.5) * .12, (a.y + b.y) / 2 - .35, (a.z + b.z) / 2 + (i % 2 ? .2 : -.2)), b]);
      const tube = new T.Mesh(new T.TubeGeometry(curve, low ? 14 : 28, .016 + (i % 2) * .006, 6, false), i === 2 ? M.dark : cableMat); root.add(tube); cables.push(tube);
    });
    const live = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([state.shoulder.clone(), state.shoulder.clone().add(new T.Vector3(-.12, .24, -.12)), state.shoulder.clone().add(new T.Vector3(-.3, .32, -.32)), new T.Vector3(18.0, 3.0, 5.5)]), low ? 12 : 24, .009, 5, false), M.cyan); root.add(live); cables.push(live);
  }
  buildCables();

  async function loadNox() {
    if (state.loaded || state.loading) return; state.loading = true; onStatus('Chargement de NOX-1…');
    try {
      const { GLTFLoader } = await import('./vendor/s19-gltf-loader.js');
      const gltf = await new GLTFLoader().loadAsync(NOX_LAB.glb), model = gltf.scene;
      const skinned = []; model.traverse(o => { if (o.isSkinnedMesh) skinned.push(o); o.frustumCulled = false; });
      applyRobotVariant({}, root, model);
      state.face = null; model.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m?.name === 'Visiere') state.face = m; });
      // Pose: the idle clip's first frame (arms along the body).
      state.mixer = new T.AnimationMixer(model); const idle = gltf.animations.find(a => a.name === 'nox_idle') || gltf.animations[0];
      if (idle) { const a = state.mixer.clipAction(idle); a.play(); state.mixer.update(0); a.paused = true; state.clips = gltf.animations.length; }
      model.updateMatrixWorld(true);
      // The left arm is not fitted yet: its triangles are removed from the body and drawn separately, in bind pose, on the table.
      const armGroup = new T.Group(); armGroup.name = 'Bras gauche (non monté)';
      let removed = 0;
      for (const sm of skinned) {
        const names = sm.skeleton.bones.map(b => b.name), isArm = n => /Left(Arm|ForeArm|Hand)|CARG1_Grip_L/.test(n);
        const g = sm.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = g.index; if (!si || !idx) continue;
        const dominant = v => { let best = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(v, k); if (w > bw) { bw = w; best = si.getComponent(v, k); } } return names[best] || ''; };
        const mats = [].concat(sm.material);
        // One draw group per material when the mesh has groups; otherwise one material.
        const groups = g.groups?.length ? g.groups : [{ start: 0, count: idx.count, materialIndex: 0 }];
        const keep = [], arm = [], newGroups = [], armByMat = new Map();
        for (const grp of groups) {
          const start = keep.length;
          for (let i = grp.start; i < grp.start + grp.count; i += 3) {
            const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2), n = [a, b, c].filter(v => isArm(dominant(v))).length;
            if (n >= 2) { removed++; if (!armByMat.has(grp.materialIndex)) armByMat.set(grp.materialIndex, []); armByMat.get(grp.materialIndex).push(a, b, c); } else keep.push(a, b, c);
          }
          newGroups.push({ start, count: keep.length - start, materialIndex: grp.materialIndex });
        }
        const Index = g.attributes.position.count > 65535 ? Uint32Array : Uint16Array;
        g.setIndex(new T.BufferAttribute(new Index(keep), 1)); g.clearGroups(); for (const ng of newGroups) g.addGroup(ng.start, ng.count, ng.materialIndex);
        for (const [mi, list] of armByMat) {
          const ag = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) if (g.attributes[k]) ag.setAttribute(k, g.attributes[k]);
          ag.setIndex(new T.BufferAttribute(new Index(list), 1)); const mesh = new T.Mesh(ag, mats[mi] || mats[0]); mesh.matrixAutoUpdate = false; mesh.matrix.copy(sm.bindMatrix); armGroup.add(mesh);
        }
      }
      state.removedTriangles = removed;
      // Remove the right antenna from the head, put it next to the arm.
      let antenna = null; model.traverse(o => { if (o.name === 'NOX_Antenne_R') antenna = o; });
      let looseAntenna = null; if (antenna) { looseAntenna = antenna.clone(true); antenna.parent.remove(antenna); }
      // Lay the robot on its back, head to the west, face up.
      const scale = 1.2; nox.add(model); nox.scale.setScalar(scale);
      nox.matrixAutoUpdate = false; nox.matrix.makeBasis(new T.Vector3(0, 0, -1), new T.Vector3(-1, 0, 0), new T.Vector3(0, 1, 0)).scale(new T.Vector3(scale, scale, scale));
      nox.matrix.setPosition(0, 0, 0); nox.updateMatrixWorld(true);
      const bounds = new T.Box3().setFromObject(nox, true), c = bounds.getCenter(new T.Vector3());
      // Body centred a little towards the head so the foot of the table keeps room for the loose arm.
      nox.matrix.setPosition(tx - .32 - c.x, top + .004 - bounds.min.y, tz - c.z); nox.matrixWorldNeedsUpdate = true; nox.updateMatrixWorld(true);
      state.bodyBox = new T.Box3().setFromObject(nox, true);
      // Where the cables and the open shoulder sit, read from the real bones.
      const bone = n => model.getObjectByName(n) || model.getObjectByName(n.replace(':', ''));
      const chest = bone('mixamorig:Spine2'), shoulder = bone('mixamorig:LeftArm'), head = bone('mixamorig:Head');
      if (chest) chest.getWorldPosition(state.chestPort); if (shoulder) shoulder.getWorldPosition(state.shoulder);
      state.chestPort.y += .05; buildCables();
      // The arm and the antenna rest on the table foot, beside the robot.
      const ab = new T.Box3(), pv = new T.Vector3(), layFlat = new T.Matrix4().makeRotationZ(Math.PI / 2);   // bind pose: the arm hangs down; lay it along +x, hand outwards
      armGroup.traverse(o => { if (o.isMesh) { const pos = o.geometry.attributes.position, ix = o.geometry.index; for (let k = 0; k < ix.count; k++) ab.expandByPoint(pv.fromBufferAttribute(pos, ix.getX(k)).applyMatrix4(o.matrix).applyMatrix4(layFlat)); } });
      const ac = ab.getCenter(new T.Vector3()), as = ab.getSize(new T.Vector3()), holder = new T.Group();
      armGroup.rotation.z = Math.PI / 2; armGroup.position.set(-ac.x, -ab.min.y, -ac.z); holder.add(armGroup); holder.scale.setScalar(scale); holder.position.set(tx + 1.02, top + .004, tz + .08); holder.rotation.y = -.28; root.add(holder);
      root.updateMatrixWorld(true); state.armBox = new T.Box3().setFromObject(armGroup, true); state.arm = holder; box(M.black, .52, .02, .34, tx + 1.02, top + .012, tz + .08, root, [0, -.28, 0]);
      if (looseAntenna) { looseAntenna.position.set(0, 0, 0); looseAntenna.quaternion.identity(); const a = new T.Group(); a.add(looseAntenna); a.position.set(tx + .78, top + .035, tz - .38); a.rotation.set(0, .5, Math.PI / 2 * .98); a.scale.setScalar(scale); root.add(a); root.updateMatrixWorld(true); state.antennaBox = new T.Box3().setFromObject(a, true); }
      // Straps over the thighs and the chest, bolted to the table rails.
      const bb = state.bodyBox;
      for (const [x, y] of [[bb.max.x - .2, top + .2], [bb.max.x - .55, top + .24], [bb.min.x + .52, top + .3]]) {
        box(M.yellow, .055, .016, td - .06, x, y, tz, root);                    // sangle jaune sur le corps
        for (const sz of [-1, 1]) { box(M.black, .07, .05, .06, x, top + .04, tz + sz * (td / 2 - .02), root); box(M.yellow, .055, y - top, .016, x, (y + top) / 2, tz + sz * (td / 2 - .045), root); }
      }
      // Exposed shoulder socket: a hot core and a few cut cables.
      const core = new T.Group(); core.position.copy(state.shoulder); root.add(core);
      sph(M.orange, .028, 0, 0, 0, core); cyl(M.dark, .045, .09, 0, 0, 0, core, [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 4; i++) { const w = new T.Mesh(own(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(.05 * Math.cos(i * 1.6), .06, -.05 - .03 * i), new T.Vector3(.1 * Math.cos(i * 1.6), .02, -.12 - .02 * i)]), 8, .006, 4)), i % 2 ? M.cyan : M.orange); core.add(w); }
      state.core = core; state.loaded = true; onStatus('NOX-1 est sur sa table.');
    } catch (e) { state.error = String(e?.message || e); onStatus('NOX-1 indisponible : ' + state.error); }
    state.loading = false;
  }

  // ---- Animation ------------------------------------------------------------------------------------------------------------------------------
  const target = new T.Vector3(), bendUp = new T.Vector3(0, 0, 1), bendA = new T.Vector3(.15, .2, 1).normalize(), bendB = new T.Vector3(-.1, .25, -1).normalize();
  const tmp = new T.Vector3(); let sparkClock = 0;
  function update(dt, time, player) {
    dt = clamp(dt || 0, 0, .1);
    if (player) {
      const d = Math.hypot(player.x - tx, player.z - tz), near = d < 30 && Math.abs((player.elevation || 0)) < 2;
      root.visible = near;
      if (near && !state.loaded && !state.loading && d < NOX_LAB.loadDistance) void loadNox();
      if (!near) return;
    }
    const t = time ?? 0;
    // welding arm hovers over the open shoulder; scanner arm sweeps the chest
    weld.carriage.position.x = 17.75 + Math.sin(t * .5) * .18; weld.base.x = weld.carriage.position.x;
    target.set(state.shoulder.x + .04 + Math.sin(t * 2.3) * .015, state.shoulder.y + .2, state.shoulder.z + Math.cos(t * 1.9) * .015); solveArm(weld, target, .95, .8, bendA);
    const sweep = .5 + .5 * Math.sin(t * .6), sx = tx - .75 + sweep * 1.2;
    scanner.carriage.position.x = 19.1 - .5 * sweep; scanner.base.x = scanner.carriage.position.x;
    target.set(sx + .02, top + .62, tz - .22); solveArm(scanner, target, .95, .8, bendB);
    scanGroup.position.set(sx, top + .32, tz); scanGroup.visible = state.loaded;
    plane.material.opacity = .14 + .08 * Math.sin(t * 6);
    // welding: bursts of sparks every few seconds, with a flickering flare
    sparkClock += dt; const welding = (Math.sin(t * .9) > .1) && state.loaded;
    flare.visible = welding && Math.random() < .8; if (flare.visible) { flare.position.copy(weld.tip.position).add(tmp.set(0, -.26, 0)); flare.scale.setScalar(.3 + Math.random() * .4); }
    for (let i = 0; i < SPARKS; i++) {
      if (sparkLife[i] <= 0) {
        if (welding && Math.random() < dt * 40) {
          sparkLife[i] = .35 + Math.random() * .4; tmp.copy(weld.tip.position); tmp.y -= .26;
          sparkPos[i * 3] = tmp.x; sparkPos[i * 3 + 1] = tmp.y; sparkPos[i * 3 + 2] = tmp.z;
          sparkVel[i * 3] = (Math.random() - .5) * 1.6; sparkVel[i * 3 + 1] = Math.random() * 1.4 + .3; sparkVel[i * 3 + 2] = (Math.random() - .5) * 1.6;
        } else { sparkPos[i * 3 + 1] = -50; }
      } else {
        sparkLife[i] -= dt; sparkVel[i * 3 + 1] -= 6 * dt;
        sparkPos[i * 3] += sparkVel[i * 3] * dt; sparkPos[i * 3 + 1] += sparkVel[i * 3 + 1] * dt; sparkPos[i * 3 + 2] += sparkVel[i * 3 + 2] * dt;
        if (sparkPos[i * 3 + 1] < top) { sparkVel[i * 3 + 1] *= -.35; sparkPos[i * 3 + 1] = top + .005; }
      }
    }
    sparkGeo.attributes.position.needsUpdate = true;
    if (state.core) state.core.children[0].scale.setScalar(.028 * (1 + .25 * Math.sin(t * 9)));
    // face: dim by default, grin while he talks, now and then a twitch
    if (state.face?.emissiveMap) {
      let frame = 1; if (t < state.talkUntil) frame = 4; else if (Math.sin(t * .37) > .985 || Math.sin(t * 1.9 + 3) > .995) frame = 3;
      if (frame !== state.expression) { state.expression = frame; state.face.emissiveMap.offset.x = frame * .2; }
      state.face.emissiveIntensity = t < state.talkUntil ? 1.25 + .2 * Math.sin(t * 18) : .55 + .1 * Math.sin(t * 2);
    }
    if (!low && t - lastDraw > .45) { lastDraw = t; progress = clamp(.73 + Math.sin(t * .05) * .004, 0, 1); statusTex.userData.redraw((g, w, h) => drawStatus(g, w, h, t)); }
  }
  const bx = b => b && !b.isEmpty() ? [...b.min.toArray(), ...b.max.toArray()].map(v => +v.toFixed(2)) : null;
  function speak(seconds = 3.2, time = 0) { state.talkUntil = time + seconds; }
  return {
    root, update, speak, load: loadNox, position: { x: tx, z: tz },
    snapshot: () => ({ boxes: { body: bx(state.bodyBox), arm: bx(state.armBox), antenna: bx(state.antennaBox) }, loaded: state.loaded, loading: state.loading, error: state.error || null, visible: root.visible, removedTriangles: state.removedTriangles || 0, clips: state.clips, expression: state.expression, progress }),
    dispose() { scene.remove(root); for (const d of disposables) d.dispose?.(); nox.traverse(o => { o.geometry?.dispose?.(); }); }
  };
}
