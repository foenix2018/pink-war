import {setShadowFocus} from './shadow-reach-policy.js';
import {applyWorldShadows} from './world-shadows.js';
import {shadowAppearance,shadowsEnabled} from './shadow-options.js';
// Laboratoire NOX-1 : le décor. Une salle d'évaluation de 154 m, huit zones à la suite, dessinée d'après les cotes de
// nox-lab-course.js (les mêmes que la simulation : ce que l'on voit est ce qui bloque). Lumières : un ciel de plafonniers
// émissifs et quatre lampes qui suivent NOX, dont un plafonnier à ombre locale.
import {DOTO_CANVAS} from './doto-canvas.js';
import {LAB_HALL, LAB_EXAMS, LAB_START, labObstacles} from './nox-lab-course.js';

const GREEN = 0x3dff7a, BLUE = 0x4fb4ff, GREY = 0x5a6b66, AMBER = 0xffb02e;

function canvasTexture(T, w, h, draw, { repeat = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

export function createNoxLabArt(T, scene, { low = false } = {}) {
  const root = new T.Group(); root.name = 'LABORATOIRE_NOX1'; root.visible = false; scene.add(root);
  const { x0, x1, zStart, zEnd, ceiling } = LAB_HALL, width = x1 - x0, length = zStart - zEnd, midZ = (zStart + zEnd) / 2;
  const own = []; const reg = o => (own.push(o), o);
  const std = (color, rough = .55, metal = .35, extra = {}) => reg(new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }));
  const glow = (color, opacity = 1) => reg(new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false }));

  // Sol : dalles sombres, joints verts discrets.
  const floorTex = canvasTexture(T, 256, 256, (c, w, h) => {
    c.fillStyle = '#1b2b2e'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#3f7a66'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, w - 3, h - 3);
    c.strokeStyle = '#2a4a44'; c.lineWidth = 1; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
    c.fillStyle = 'rgba(61,255,122,.10)'; c.fillRect(0, 0, 10, 10);
  }, { repeat: [width / 2.2, length / 2.2] });
  const floor = new T.Mesh(reg(new T.PlaneGeometry(width, length)), std(0xffffff, .38, .5, { map: floorTex })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, midZ); root.add(floor);

  // Murs : panneaux alternés et bandeaux lumineux.
  const wallTex = canvasTexture(T, 512, 256, (c, w, h) => {
    c.fillStyle = '#22343a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#2b4249' : '#223940'; c.fillRect(i * 128 + 3, 4, 122, h - 8); c.strokeStyle = '#3f6a66'; c.lineWidth = 2; c.strokeRect(i * 128 + 3, 4, 122, h - 8); }
    c.fillStyle = '#2d5a49'; for (let i = 0; i < 4; i++) c.fillRect(i * 128 + 10, h - 22, 40, 6);
  }, { repeat: [length / 8, 1.6] });
  const wallMat = std(0xffffff, .62, .3, { map: wallTex });
  for (const sx of [-1, 1]) {
    const wall = new T.Mesh(reg(new T.BoxGeometry(.4, ceiling, length)), wallMat); wall.position.set(sx * (width / 2 + .2), ceiling / 2, midZ); root.add(wall);
    for (const [y, c] of [[.35, GREEN], [ceiling - .5, BLUE]]) { const strip = new T.Mesh(reg(new T.BoxGeometry(.06, .08, length)), glow(c, .9)); strip.position.set(sx * (width / 2 - .05), y, midZ); root.add(strip); }
  }
  for (const z of [zStart + .2, zEnd - .2]) { const w = new T.Mesh(reg(new T.BoxGeometry(width + .8, ceiling, .4)), wallMat); w.position.set(0, ceiling / 2, z); root.add(w); }
  const ceil = new T.Mesh(reg(new T.PlaneGeometry(width, length)), std(0x1d2c30, .8, .2)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, ceiling, midZ); root.add(ceil);
  // Plafonniers : une rangée de panneaux émissifs tous les 7 m.
  const panelGeo = reg(new T.BoxGeometry(2.6, .06, 1.1)), panelMat = glow(0xd8fff0, .95);
  for (let z = zStart - 4; z > zEnd + 2; z -= 7) { const p = new T.Mesh(panelGeo, panelMat); p.position.set(0, ceiling - .04, z); root.add(p); }

  // Arches de zone : cadre lumineux et panneau d'épreuve.
  const archMat = std(0x1c2a2c, .5, .6), titleFont = DOTO_CANVAS || 'sans-serif';
  const signs = new Map(), rings = new Map(), halos = new Map();
  const sign = (exam, z) => {
    const w = 1024, h = 256, tex = canvasTexture(T, w, h, c => {
      c.fillStyle = '#06100f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3dff7a'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = '#3dff7a'; c.font = `900 76px ${titleFont}`; c.fillText(String(exam.n).padStart(2, '0') + ' · ' + exam.title, 34, 96);
      c.fillStyle = '#cfeedd'; c.font = `600 34px ${titleFont}`;
      const words = exam.goal.split(' '); let row = '', y = 150; for (const wd of words) { if (c.measureText(row + wd).width > w - 70) { c.fillText(row, 34, y); y += 42; row = ''; } row += wd + ' '; } c.fillText(row, 34, y);
      c.fillStyle = '#7fb89a'; c.font = `500 28px ${titleFont}`; c.fillText(exam.hint, 34, h - 24);
    });
    const m = new T.Mesh(reg(new T.PlaneGeometry(5.6, 1.4)), reg(new T.MeshBasicMaterial({ map: tex, toneMapped: false })));
    m.position.set(0, 5.4, z); root.add(m); signs.set(exam.id, m);
  };
  const arch = (z) => {
    for (const sx of [-1, 1]) { const post = new T.Mesh(reg(new T.BoxGeometry(.5, ceiling, .5)), archMat); post.position.set(sx * (width / 2 - .25), ceiling / 2, z); root.add(post); }
    const beam = new T.Mesh(reg(new T.BoxGeometry(width, .55, .5)), archMat); beam.position.set(0, 7.2, z); root.add(beam);
    const light = new T.Mesh(reg(new T.BoxGeometry(width - 1, .06, .06)), glow(GREEN, .85)); light.position.set(0, 6.9, z + .26); root.add(light);
  };
  const ringMesh = (exam) => {
    const r = exam.ring; if (!r) return;
    const g = new T.Group(), y = (r.y || 0) + .03;
    const torus = new T.Mesh(reg(new T.TorusGeometry(r.r, .09, 10, 56)), glow(GREY)); torus.rotation.x = Math.PI / 2; g.add(torus);
    const disc = new T.Mesh(reg(new T.CircleGeometry(r.r * .96, 40)), reg(new T.MeshBasicMaterial({ color: GREY, transparent: true, opacity: .18, toneMapped: false, depthWrite: false }))); disc.rotation.x = -Math.PI / 2; disc.position.y = .01; g.add(disc);
    const beam = new T.Mesh(reg(new T.CylinderGeometry(r.r * .96, r.r * .96, 3.2, 28, 1, true)), reg(new T.MeshBasicMaterial({ color: GREY, transparent: true, opacity: .1, toneMapped: false, depthWrite: false, side: T.DoubleSide }))); beam.position.y = 1.6; g.add(beam);
    g.position.set(r.x, y, r.z); root.add(g); rings.set(exam.id, { torus, disc, beam });
  };
  for (const exam of LAB_EXAMS) {
    const z0 = exam.zone.z0; arch(z0 > zStart - 1 ? zStart - 1 : z0 === 4 ? 4.2 : z0);
    sign(exam, (exam.zone.z0 > zStart - 1 ? zStart - 1 : exam.zone.z0) - .3);
    ringMesh(exam);
  }

  // Plateformes, poutre basse et tunnel : mêmes boîtes que les colliders, avec liserés de danger.
  const plateTex = canvasTexture(T, 256, 256, (c, w, h) => {
    c.fillStyle = '#3a5057'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? '#476168' : '#3d555c'; c.fillRect(x * 128 + 4, y * 128 + 4, 120, 120); c.strokeStyle = '#1b2a2e'; c.lineWidth = 3; c.strokeRect(x * 128 + 4, y * 128 + 4, 120, 120);
      c.fillStyle = '#9fb7b0'; for (const [dx, dy] of [[14, 14], [110, 14], [14, 110], [110, 110]]) { c.beginPath(); c.arc(x * 128 + dx, y * 128 + dy, 4, 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(109,245,165,.35)'; c.fillRect(0, h / 2 - 2, w, 4);
  }, { repeat: [2, 2] });
  const metal = std(0xffffff, .5, .55, { map: plateTex }), hazardTex = canvasTexture(T, 128, 32, (c, w, h) => { c.fillStyle = '#d9a21b'; c.fillRect(0, 0, w, h); c.fillStyle = '#10141a'; for (let i = -2; i < 10; i++) { c.beginPath(); c.moveTo(i * 20, h); c.lineTo(i * 20 + 10, h); c.lineTo(i * 20 + 10 + h, 0); c.lineTo(i * 20 + h, 0); c.fill(); } }, { repeat: [1, 1] });
  const hazard = reg(new T.MeshBasicMaterial({ map: hazardTex, toneMapped: false }));
  const solids = labObstacles().filter(o => o.kind !== 'mur de la salle');
  for (const o of solids) {
    const tex = plateTex.clone(); tex.needsUpdate = true; tex.repeat.set(Math.max(1, Math.max(o.hx, o.hz) * 2 / 1.6), Math.max(1, Math.min(o.height, 4) / 1.6)); reg(tex);
    const m = new T.Mesh(reg(new T.BoxGeometry(o.hx * 2, o.height, o.hz * 2)), std(0xffffff, .5, .55, { map: tex })); m.position.set(o.x, o.y + o.height / 2, o.z); root.add(m);
    if (o.kind === 'plateforme d’essai') {
      const top = new T.Mesh(reg(new T.BoxGeometry(o.hx * 2 + .02, .05, .18)), hazard); top.position.set(o.x, o.y + o.height + .026, o.z + o.hz - .1); root.add(top);
      const tl = new T.Mesh(reg(new T.BoxGeometry(o.hx * 2 + .02, .05, o.hz * 2 + .02)), std(0x1b2628, .4, .7)); tl.position.set(o.x, o.y + o.height + .01, o.z); root.add(tl);
      for (const sx of [-1, 1]) { const rail = new T.Mesh(reg(new T.BoxGeometry(.06, .08, o.hz * 2)), glow(GREEN, .9)); rail.position.set(o.x + sx * (o.hx - .1), o.y + o.height + .07, o.z); root.add(rail); }
    } else if (o.kind === 'poutre basse' || o.kind === 'plafond du tunnel') {
      const stripe = new T.Mesh(reg(new T.BoxGeometry(o.hx * 2, .22, o.hz * 2 + .04)), hazard); stripe.position.set(o.x, o.y - .09, o.z); root.add(stripe);
    }
  }

  // Ligne de tir, plaques d'acier (pliées à l'impact) et support.
  const shoot = LAB_EXAMS.find(e => e.id === 'shoot');
  const line = new T.Mesh(reg(new T.BoxGeometry(width - 2, .02, .16)), glow(AMBER, .9)); line.position.set(0, .02, shoot.line.z); root.add(line);
  const plates = shoot.plates.map((p, i) => {
    const g = new T.Group(); g.position.set(p.x, 0, p.z);
    const stand = new T.Mesh(reg(new T.CylinderGeometry(.06, .08, p.y, 10)), metal); stand.position.y = p.y / 2; g.add(stand);
    const pivot = new T.Group(); pivot.position.y = p.y; g.add(pivot);
    const disc = new T.Mesh(reg(new T.CylinderGeometry(p.r, p.r, .06, 32)), std(0x9fb2ad, .3, .85)); disc.rotation.x = Math.PI / 2; pivot.add(disc);
    const ringA = new T.Mesh(reg(new T.TorusGeometry(p.r * .62, .025, 8, 40)), glow(GREEN)); pivot.add(ringA);
    const ringB = new T.Mesh(reg(new T.TorusGeometry(p.r * .24, .025, 8, 28)), glow(AMBER)); pivot.add(ringB);
    root.add(g); return { g, pivot };
  });

  // Départ : pastille de réinitialisation, avec le berceau où NOX s'est réveillé.
  const pad = new T.Mesh(reg(new T.CylinderGeometry(3.2, 3.4, .12, 48)), std(0x1a2426, .35, .75)); pad.position.set(LAB_START.x, .06, LAB_START.z + 1); root.add(pad);
  const padRing = new T.Mesh(reg(new T.TorusGeometry(3.0, .06, 8, 56)), glow(BLUE)); padRing.rotation.x = Math.PI / 2; padRing.position.set(LAB_START.x, .14, LAB_START.z + 1); root.add(padRing);
  const cradle = new T.Mesh(reg(new T.BoxGeometry(2.4, .5, .9)), metal); cradle.position.set(0, .35, LAB_START.z + 3.6); root.add(cradle);
  const cradleGlow = new T.Mesh(reg(new T.BoxGeometry(2.3, .04, .8)), glow(GREEN, .75)); cradleGlow.position.set(0, .62, LAB_START.z + 3.6); root.add(cradleGlow);

  // Terminal de validation (diplôme) au fond.
  const dip = LAB_EXAMS.find(e => e.id === 'diploma').ring;
  const term = new T.Mesh(reg(new T.BoxGeometry(3.2, 2.4, .8)), metal); term.position.set(dip.x, 1.2, dip.z - 3.2); root.add(term);
  const termScreen = new T.Mesh(reg(new T.PlaneGeometry(2.8, 1.5)), reg(new T.MeshBasicMaterial({ map: canvasTexture(T, 512, 256, (c, w, h) => { c.fillStyle = '#04100a'; c.fillRect(0, 0, w, h); c.fillStyle = '#3dff7a'; c.font = `900 56px ${titleFont}`; c.fillText('NX-1', 28, 80); c.font = `600 30px ${titleFont}`; c.fillStyle = '#cfeedd'; c.fillText('VALIDATION MOTRICE', 28, 128); c.fillText('MOUVEMENTS : 10 / 10', 28, 176); c.fillStyle = '#7fb89a'; c.font = `500 24px ${titleFont}`; c.fillText('ORDRE l’avait jeté.', 28, 222); }), toneMapped: false })));
  termScreen.position.set(dip.x, 1.35, dip.z - 2.78); root.add(termScreen);

  // Éclairage : ambiance + quatre lampes qui suivent le joueur.
  root.add(new T.HemisphereLight(0xdff7ef, 0x2a3c40, 2.1));
  const lamps = []; for (let i = 0; i < (low ? 2 : 4); i++) { const l = i===0?new T.SpotLight(0xdffff2,53,30,Math.PI*.32,.58,1.65):new T.PointLight(0xdffff2,38,24,1.5); l.position.set(0, 8.2, LAB_START.z - i * 14); root.add(l); lamps.push(l); }

  const ceilingKey=lamps[0];root.add(ceilingKey.target);
  ceilingKey.shadow.mapSize.set(low?512:768,low?512:768);
  ceilingKey.shadow.camera.near=.5;ceilingKey.shadow.camera.far=28;ceilingKey.shadow.normalBias=.027;
  ceilingKey.shadow.autoUpdate=false;
  let lastRefresh=-Infinity,wasCasting=false,reflag=-Infinity;
  const colorFor = (state) => state === 'done' ? BLUE : state === 'current' ? GREEN : GREY;
  let lastKey = '';
  function update(sim,time=0,renderer=null,allowed=false) {
    const lab = sim?.lab; if (!lab) return;
    const px = sim.player?.x ?? 0, pz = sim.player?.z ?? 0;
    lamps.forEach((l, i) => l.position.set(Math.max(-5, Math.min(5, px)), 8.4, pz - 6 - i * 12 + 12));
    setShadowFocus(scene,sim.player);
    ceilingKey.target.position.set(Math.max(-5,Math.min(5,px))*.6,0,pz-1);
    const cast=!!renderer&&allowed&&shadowsEnabled()&&!renderer.frameBudget?.stats?.().shadowsSuppressed;
    ceilingKey.castShadow=cast;
    if(renderer)renderer.shadowMap.enabled=cast;
    if(cast&&(time<reflag||time-reflag>.9||!wasCasting)){applyWorldShadows(scene);reflag=time;}
    if(cast&&(!wasCasting||time<lastRefresh||time-lastRefresh>=.18)){
      const style=shadowAppearance();ceilingKey.shadow.intensity=style.intensity;ceilingKey.shadow.radius=style.radius;
      ceilingKey.shadow.needsUpdate=renderer.shadowMap.needsUpdate=true;lastRefresh=time;
    }
    wasCasting=cast;
    const key = lab.learned.join(',') + '|' + (lab.exam?.id || '');
    if (key !== lastKey) {
      lastKey = key;
      for (const exam of LAB_EXAMS) {
        const state = lab.learned.includes(exam.id) ? 'done' : lab.exam?.id === exam.id ? 'current' : 'future', col = colorFor(state), r = rings.get(exam.id);
        if (r) { r.torus.material.color.setHex(col); r.disc.material.color.setHex(col); r.beam.material.color.setHex(col); r.disc.material.opacity = state === 'current' ? .3 : .14; r.beam.material.opacity = state === 'current' ? .22 : .06; }
        const s = signs.get(exam.id); if (s) s.material.opacity = 1;
      }
    }
    const r = rings.get(lab.exam?.id); if (r) { const k = 1 + Math.sin(time * 4) * .03; r.torus.scale.set(k, k, 1); }
    plates.forEach((p, i) => { const t = lab.targets?.[i]; const fold = t?.hit ? Math.min(1, (sim.time - (t.hitAt ?? sim.time)) / .35) : 0; p.pivot.rotation.x = -fold * 1.45; });
    padRing.rotation.z = time * .4;
  }
  function dispose() { ceilingKey.shadow.dispose();for (const o of own) o.dispose?.(); scene.remove(root); }
  return { root, obstacles: labObstacles(), update, dispose, shadows: null, stats: () => ({ meshes: root.children.length, lamps: lamps.length }) };
}
