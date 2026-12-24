// Équipement de l'atelier de NOX-1 : bloc d'alimentation sous la table et ses câbles, sondes branchées sur les pièces posées,
// moniteur de diagnostic. Le mobilier (bloc, lampes, outils, coques) est modélisé dans Blender (NOX_KIT) ; aucune lumière dynamique.
import { merge } from './geo.js';

export function createNoxWorkshopGear(T, { root, low = false, top, tank, materials: M, keep, canvasTexture }) {
  const group = new T.Group(); group.name = 'Atelier de NOX / équipement'; root.add(group);
  // `solid` : volumes simples de secours (le mobilier visible vient du modèle Blender) ; `pools` : câbles, toujours visibles.
  const pools = new Map(), solid = new Map(), made = [], plain = new T.Group(); plain.visible = false; group.add(plain);
  const put = (material, geometry, matrix, pools = solid) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry; if (g !== geometry) geometry.dispose();
    if (matrix) g.applyMatrix4(matrix); if (!pools.has(material)) pools.set(material, []); pools.get(material).push(g);
  };
  const at = (x, y, z, rot = [0, 0, 0]) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...rot)), new T.Vector3(1, 1, 1));
  const box = (m, w, h, d, x, y, z, rot) => put(m, new T.BoxGeometry(w, h, d), at(x, y, z, rot));
  const cyl = (m, r, h, x, y, z, rot, r2 = r, open = false) => put(m, new T.CylinderGeometry(r, r2, h, low ? 8 : 14, 1, open), at(x, y, z, rot));
  const curveOf = points => new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), false, 'centripetal');
  const cable = (m, points, r) => put(m, new T.TubeGeometry(curveOf(points), low ? 20 : 40, r, low ? 5 : 8, false), null, pools);
  const plug = (x, y, z, r, rot) => { cyl(M.steel, r * 1.7, r * 2.4, x, y, z, rot); cyl(M.cyan, r * 1.45, r * .7, x, y, z, rot); };

  // Bloc d'alimentation entre les deux pieds.
  box(M.dark, .72, .34, .4, 0, .2, 0); box(M.grey, .76, .035, .44, 0, .385, 0); box(M.black, .7, .03, .38, 0, .03, 0);
  box(M.black, .3, .18, .012, -.16, .22, -.205);
  for (let i = 0; i < 6; i++) box(M.grey, .22, .01, .014, .17, .13 + i * .032, -.207);
  for (let i = 0; i < 5; i++) box(i < 3 ? M.green : i < 4 ? M.cyan : M.orange, .034, .022, .012, -.27 + i * .055, .28, -.214);
  box(M.cyan, .24, .008, .012, -.16, .17, -.214);
  // Trois liaisons vers la traverse de la table, une vers la cuve (au sol), une vers le mur.
  for (const [x, bend] of [[-.22, -.1], [0, .12], [.22, .1]]) {
    cable(M.rubber, [[x, .4, .06], [x + bend * .6, .55, .14], [x + bend, .68, .1], [x + bend, top - .23, .06]], .022);
    plug(x, .41, .06, .022); plug(x + bend, top - .24, .06, .022);
  }
  cable(M.rubber, [[.37, .18, -.06], [.62, .045, -.2], [1.25, .04, -.3], [tank.x - .42, .045, -.14], [tank.x - .25, .075, 0]], .032);
  plug(.38, .18, -.06, .032, [0, 0, Math.PI / 2]); plug(tank.x - .26, .075, 0, .032, [0, 0, Math.PI / 2]);
  cable(M.rubber, [[-.37, .24, .05], [-.62, .05, .16], [-.92, .04, .34], [-.95, .2, .38], [-.95, .5, .39]], .026);
  plug(-.38, .24, .05, .026, [0, 0, Math.PI / 2]);
  box(M.dark, .24, .28, .08, -.95, .62, .4); box(M.cyan, .16, .014, .012, -.95, .72, .355); box(M.yellow, .16, .05, .012, -.95, .56, .355);

  // Prises de sonde sur le chant arrière de la table.
  const PORTS = [-1.0, -.62, -.24, .16, .56, .94, 1.3];
  for (const x of PORTS) { box(M.black, .09, .05, .05, x, top + .03, .375); box(M.green, .025, .012, .012, x, top + .062, .375); }

  // Outils aux deux bouts de la table.
  box(M.dark, .24, .022, .5, -1.33, top + .022, -.07);
  for (let i = 0; i < 4; i++) { cyl(M.steel, .007, .15, -1.4 + i * .048, top + .042, -.2, [Math.PI / 2, 0, 0]); cyl(i % 2 ? M.yellow : M.grey, .016, .09, -1.4 + i * .048, top + .046, -.08, [Math.PI / 2, 0, 0]); }
  box(M.steel, .03, .012, .24, -1.36, top + .04, .09, [0, .5, 0]); box(M.steel, .075, .013, .05, -1.305, top + .04, .19, [0, .5, 0]);
  cyl(M.grey, .016, .14, -1.25, top + .042, .08, [Math.PI / 2, -.3, 0]); cyl(M.orange, .006, .06, -1.21, top + .042, -.02, [Math.PI / 2, -.3, 0]);
  box(M.grey, .24, .045, .32, 1.34, top + .03, .04); box(M.black, .2, .012, .28, 1.34, top + .057, .04);
  for (let i = 0; i < 14; i++) cyl(M.steel, .011, .018, 1.28 + (i % 3) * .055, top + .07, -.06 + Math.floor(i / 3) * .052);

  // Deux lampes de travail suspendues aux rails, de part et d'autre de l'écran.
  for (const x of [-1.52, 1.52]) {
    cyl(M.dark, .014, .72, x, 2.82, -.46); box(M.grey, .09, .05, .18, x, 3.18, -.46);
    cyl(M.dark, .05, .18, x, 2.4, -.46, [0, 0, 0], .2, true); cyl(M.grey, .06, .05, x, 2.5, -.46);
    cyl(M.cyan, .15, .008, x, 2.33, -.46);
    cable(M.rubber, [[x, 2.52, -.46], [x * .9, 2.98, -.52], [x * .82, 3.16, -.46]], .009);
  }

  // Moniteur de diagnostic sur bras, à la tête de la table.
  cyl(M.dark, .03, .62, -1.56, top + .24, .3); cyl(M.grey, .05, .04, -1.56, top - .06, .3);
  const YAW = Math.PI + .55, face = new T.Vector3(Math.sin(YAW), 0, Math.cos(YAW)), pos = new T.Vector3(-1.45, top + .62, .16);
  box(M.black, .48, .32, .04, pos.x - face.x * .025, pos.y, pos.z - face.z * .025, [0, YAW, 0]);
  cable(M.rubber, [[-1.45, top + .5, .2], [-1.58, top + .1, .34], [-1.5, .5, .36], [-1.08, .62, .37]], .012);
  const diag = canvasTexture(384, 256, () => {});
  const panel = new T.Mesh(keep(new T.PlaneGeometry(.45, .29)), keep(new T.MeshBasicMaterial({ map: diag, toneMapped: false })));
  panel.position.copy(pos); panel.rotation.y = YAW; group.add(panel); made.push(panel);

  const fuse = (map, parent) => { for (const [material, list] of map) {
    const g = keep(merge(list)); for (const q of list) q.dispose();
    const mesh = new T.Mesh(g, material); mesh.receiveShadow = !low; parent.add(mesh);
  } map.clear(); };
  fuse(pools, group);
  const fallback = on => { if (on && solid.size) fuse(solid, plain); plain.visible = on; };

  // Impulsions dans la gaine de nano, et sondes vers les pièces présentes.
  const bead = keep(new T.SphereGeometry(1, 6, 4)), dummy = new T.Object3D(), N = low ? 5 : 9;
  const beads = new T.InstancedMesh(bead, M.cyan, N); beads.name = 'Impulsions de nano'; beads.frustumCulled = false; group.add(beads);
  let feed = null, leads = [], phase = 0, drawn = -9, shownKey = '';
  const clearLeads = () => { for (const l of leads) { group.remove(l); l.geometry.dispose(); } leads = []; };
  const colours = [M.yellow, M.green, M.orange, M.red, M.cyan];
  function connect(curve, parts) {
    feed = curve; clearLeads();
    const free = PORTS.map(x => x);
    parts.forEach((part, i) => {
      if (!free.length) return;
      const end = part.pivot.position.clone().add(new T.Vector3(0, .05, 0));
      const k = free.reduce((best, x, j) => Math.abs(x - end.x) < Math.abs(free[best] - end.x) ? j : best, 0), x = free.splice(k, 1)[0];
      const start = new T.Vector3(x, top + .06, .375);
      const c = new T.CatmullRomCurve3([start, start.clone().add(new T.Vector3(0, .16, -.02)), start.clone().lerp(end, .6).add(new T.Vector3(0, .17, .02)), end], false, 'centripetal');
      const mesh = new T.Mesh(new T.TubeGeometry(c, low ? 12 : 22, .0065, 5, false), colours[i % colours.length]); group.add(mesh); leads.push(mesh);
    });
  }
  function draw(t, state) {
    diag.userData.redraw((g, w, h) => {
      g.fillStyle = '#04121a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4fd8ff'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#7fe8ff'; g.font = 'bold 26px monospace'; g.fillText('DIAGNOSTIC · NOX-1', 20, 40);
      const rate = state.stage / state.stages;
      for (const [i, [label, part]] of [['ALIM.', 1], ['CHÂSSIS', rate], ['MOTEURS', Math.max(0, rate * 1.3 - .3)], ['CORTEX', Math.max(0, rate * 1.6 - .6)]].entries()) {
        const y = 62 + i * 30, v = state.repaired ? 1 : Math.min(1, part);
        g.fillStyle = '#9fd8e8'; g.font = '20px monospace'; g.fillText(label, 20, y + 17);
        g.fillStyle = '#0d2a36'; g.fillRect(130, y, 230, 20); g.fillStyle = v >= 1 ? '#39ff8a' : '#ffb35c'; g.fillRect(130, y, 230 * v, 20);
      }
      g.strokeStyle = '#39ff8a'; g.lineWidth = 3; g.beginPath();
      for (let x = 0; x <= 340; x += 4) {
        const u = (x / 85 + t * .8) % 1, beat = state.stage ? (u > .42 && u < .47 ? -38 : u >= .47 && u < .52 ? 20 : 0) : 0, y = 214 + beat * (.3 + .7 * rate);
        x ? g.lineTo(22 + x, y) : g.moveTo(22 + x, y);
      }
      g.stroke();
    });
  }
  function update(dt, t, state) {
    const key = state.stage + '|' + state.repaired;
    if (t - drawn > (low ? 1 : .25) || key !== shownKey) { draw(t, state); drawn = t; shownKey = key; }
    beads.visible = !!feed;
    if (!feed) return;
    phase = (phase + dt * .28) % 1;
    for (let i = 0; i < N; i++) {
      feed.getPointAt((phase + i / N) % 1, dummy.position); dummy.position.y += .024;
      dummy.scale.setScalar(.015); dummy.updateMatrix(); beads.setMatrixAt(i, dummy.matrix);
    }
    beads.instanceMatrix.needsUpdate = true;
  }
  return { update, connect, fallback, dispose() { for (const list of solid.values()) for (const g of list) g.dispose(); clearLeads(); beads.dispose?.(); } };
}
