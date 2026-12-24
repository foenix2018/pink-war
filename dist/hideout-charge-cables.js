// Câblage des stations de charge de la planque : Cara et Gaby dans le hall, Léo (LE-0) sur l'établi.
// Chaque câble part d'un socle et arrive à un boîtier d'alimentation. Des impulsions de la couleur du compagnon le parcourent,
// plus vite et plus fort pendant la charge. Aucune lumière dynamique, aucune collision : les câbles sont au ras du sol.
import {COMPANION_DOCKS} from './aegis-companion-docks.js';
import {LE0_DOCK} from './hideout-le0.js';
import {merge} from './geo.js';

// Murs du hall à |x| = 4,44. Au-delà de z = 7,2 le mur de Gaby s'ouvre sur un passage : les boîtiers sont avant.
const WALL_X = 4.44, BOX_Z = 6.9, BENCH_TOP = .897;
export const LEO_SUPPLY = Object.freeze({x: 5.36, z: 3.98});

// Tracés en coordonnées de la planque. `outer` : du socle au boîtier mural ; `inner` : retour sous le passe-câble de l'allée.
export function chargeCableRoutes(leo = LE0_DOCK) {
  const hall = COMPANION_DOCKS.flatMap(d => {
    const s = Math.sign(d.x), x = v => s * v;
    return [
      {id: d.id, kind: 'alimentation', r: .036, points: [[x(2.92), .09, 6.0], [x(2.93), .04, 5.6], [x(3.08), .04, 5.36], [x(3.5), .04, 5.6],
        [x(3.78), .04, 6.4], [x(4.04), .04, 6.78], [x(WALL_X - .16), .07, BOX_Z], [x(WALL_X - .1), .26, BOX_Z], [x(WALL_X - .09), .46, BOX_Z]]},
      {id: d.id, kind: 'retour', r: .027, points: [[x(1.39), .09, 6.0], [x(1.38), .035, 5.6], [x(1.3), .035, 5.4], [x(1.12), .035, 5.33], [x(.9), .035, 5.33]]}
    ];
  });
  const y = BENCH_TOP + .018;
  return [...hall,
    {id: 'leo', kind: 'alimentation', r: .016, points: [[leo.x - .17, y + .02, leo.z], [leo.x - .34, y, leo.z - .06], [leo.x - .5, y, leo.z - .46], [LEO_SUPPLY.x + .17, y + .03, LEO_SUPPLY.z]]},
    {id: 'leo', kind: 'secteur', r: .019, points: [[LEO_SUPPLY.x - .06, y + .03, LEO_SUPPLY.z - .1], [LEO_SUPPLY.x - .12, y, 3.72], [LEO_SUPPLY.x - .14, y - .02, 3.53],
      [LEO_SUPPLY.x - .16, .55, 3.49], [LEO_SUPPLY.x - .2, .08, 3.52], [LEO_SUPPLY.x - .55, .04, 3.66]]}
  ];
}

export function createChargeCables(T, {scene, low = false, leo = LE0_DOCK} = {}) {
  const root = new T.Group(); root.name = 'Câblage des stations de charge'; scene.add(root);
  const owned = [], keep = o => (owned.push(o), o);
  const std = (color, metalness, roughness) => keep(new T.MeshStandardMaterial({color, metalness, roughness}));
  const M = {jacket: std(0x17191d, .25, .62), steel: std(0x8b95a0, .75, .38), case: std(0x2a3038, .55, .5), yellow: std(0xd6a526, .25, .55)};
  const accents = {gaby: 0xff6fa6, cara: 0x68d4ff, leo: 0xffc24a};
  const glow = id => (M[id] ??= keep(new T.MeshBasicMaterial({color: accents[id], toneMapped: false})));
  const pools = new Map();
  const put = (material, geometry, x = 0, y = 0, z = 0) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry; if (g !== geometry) geometry.dispose();
    g.translate(x, y, z); if (!pools.has(material)) pools.set(material, []); pools.get(material).push(g);
  };
  const box = (m, w, h, d, x, y, z) => put(m, new T.BoxGeometry(w, h, d), x, y, z);
  const tube = (m, curve, r, seg) => put(m, new T.TubeGeometry(curve, seg, r, low ? 5 : 8, false));
  // Bague posée sur le câble, orientée comme lui (colliers et fiches).
  const collar = (m, curve, u, r, length) => {
    const g = new T.CylinderGeometry(r, r, length, low ? 7 : 12);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), curve.getTangentAt(u).normalize()));
    const p = curve.getPointAt(u); put(m, g, p.x, p.y, p.z);
  };

  const routes = chargeCableRoutes(leo).map(route => {
    const curve = new T.CatmullRomCurve3(route.points.map(p => new T.Vector3(...p)), false, 'centripetal');
    tube(M.jacket, curve, route.r, low ? 40 : 80);
    for (const u of [0, 1]) { collar(M.steel, curve, u, route.r * 1.75, route.r * 2.6); collar(glow(route.id), curve, u ? .975 : .025, route.r * 1.45, route.r * .8); }
    for (const u of [.3, .68]) collar(M.case, curve, u, route.r * 1.28, route.r * 1.7);
    return {...route, curve, length: curve.getLength()};
  });

  // Passe-câble de l'allée : les deux retours s'y rejoignent, on marche dessus.
  box(M.case, 1.84, .045, .24, 0, .0225, 5.33);
  box(M.jacket, 1.84, .012, .07, 0, .05, 5.33);
  for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) box(M.yellow, .1, .008, .06, i * .2, .049, 5.33 + s * .082);
  for (const s of [-1, 1]) box(M.steel, .07, .075, .3, s * .93, .0375, 5.33);

  const plate = (id, text, w, h, x, y, z, yaw, tilt = 0) => {
    if (typeof document === 'undefined') return;
    const c = document.createElement('canvas'); c.width = 256; c.height = 80; const g = c.getContext('2d');
    g.fillStyle = '#0b1016'; g.fillRect(0, 0, 256, 80); g.strokeStyle = '#' + accents[id].toString(16).padStart(6, '0'); g.lineWidth = 5; g.strokeRect(5, 5, 246, 70);
    g.fillStyle = g.strokeStyle; g.font = 'bold 30px monospace'; g.textAlign = 'center'; g.fillText(text, 128, 34);
    g.fillStyle = '#c9d4de'; g.font = '19px monospace'; g.fillText('ALIMENTATION NANO', 128, 63);
    const map = keep(new T.CanvasTexture(c)); map.colorSpace = T.SRGBColorSpace; map.anisotropy = low ? 1 : 4;
    const mesh = new T.Mesh(keep(new T.PlaneGeometry(w, h)), keep(new T.MeshBasicMaterial({map, toneMapped: false})));
    mesh.position.set(x, y, z); mesh.rotation.order = 'YXZ'; mesh.rotation.set(tilt, yaw, 0); root.add(mesh);
  };

  // Boîtiers muraux de Cara et Gaby, avec leur gaine qui monte au plafond.
  for (const d of COMPANION_DOCKS) {
    const s = Math.sign(d.x), x = s * (WALL_X - .085), face = s * (WALL_X - .172);
    box(M.case, .17, .56, .46, x, .72, BOX_Z);
    box(M.steel, .03, .6, .5, s * (WALL_X - .012), .72, BOX_Z);
    box(M.jacket, .012, .3, .36, face, .66, BOX_Z);
    for (let i = 0; i < 4; i++) box(M.steel, .014, .012, .3, face - s * .006, .55 + i * .045, BOX_Z);
    box(glow(d.id), .014, .028, .36, face - s * .004, .965, BOX_Z);
    for (let i = 0; i < 3; i++) box(glow(d.id), .016, .034, .034, face - s * .006, .76, BOX_Z - .1 + i * .1);
    for (const dz of [-.07, .07]) {
      box(M.jacket, .05, 1.9, .05, s * (WALL_X - .045), 1.95, BOX_Z + dz);
      for (const yy of [1.35, 2.05, 2.75]) box(M.steel, .065, .04, .085, s * (WALL_X - .045), yy, BOX_Z + dz);
    }
    plate(d.id, d.id === 'gaby' ? 'GABY' : 'CARA', .34, .106, s * (WALL_X - .18), .86, BOX_Z, -s * Math.PI / 2);
  }

  // Bloc d'alimentation de Léo, sur l'établi.
  const top = BENCH_TOP;
  box(M.case, .34, .12, .22, LEO_SUPPLY.x, top + .06, LEO_SUPPLY.z);
  box(M.steel, .36, .014, .24, LEO_SUPPLY.x, top + .007, LEO_SUPPLY.z);
  for (let i = 0; i < 5; i++) box(M.jacket, .022, .012, .18, LEO_SUPPLY.x - .12 + i * .045, top + .125, LEO_SUPPLY.z);
  box(glow('leo'), .03, .014, .15, LEO_SUPPLY.x + .12, top + .126, LEO_SUPPLY.z);
  plate('leo', 'LÉO', .26, .081, LEO_SUPPLY.x, top + .07, LEO_SUPPLY.z + .112, 0);

  let triangles = 0;
  for (const [material, list] of pools) {
    const g = keep(merge(list)); for (const q of list) q.dispose();
    triangles += g.attributes.position.count / 3;
    const mesh = new T.Mesh(g, material); mesh.receiveShadow = !low; root.add(mesh);
  }

  // Impulsions : une seule géométrie instanciée par station, du boîtier vers le socle.
  const bead = keep(new T.SphereGeometry(1, 6, 4)), dummy = new T.Object3D(), per = low ? 4 : 7;
  const flows = ['gaby', 'cara', 'leo'].map(id => {
    const feed = routes.find(r => r.id === id && r.kind === 'alimentation');
    const mesh = new T.InstancedMesh(bead, glow(id), per); mesh.name = 'Impulsions / ' + id; mesh.frustumCulled = false; root.add(mesh);
    return {id, feed, mesh, phase: 0, speed: .22};
  });

  function update(dt, {charging = null, leoPhase = null, player = null} = {}) {
    root.visible = !player || Math.abs(player.elevation ?? 0) < 2.2;
    if (!root.visible) return;
    for (const f of flows) {
      const active = f.id === 'leo' ? leoPhase === 'charge' || leoPhase === 'sleep' : charging === 'charge-' + f.id;
      f.speed += ((active ? 1.05 : .22) - f.speed) * Math.min(1, Math.max(0, dt) * 3);
      f.phase = (f.phase + Math.max(0, Math.min(.125, dt)) * f.speed / f.feed.length) % 1;
      const size = f.feed.r * (active ? 1.55 : 1.12);
      for (let i = 0; i < per; i++) {
        // Le tracé va du socle à l'alimentation : l'énergie le remonte en sens inverse.
        const u = 1 - (f.phase + i / per) % 1;
        f.feed.curve.getPointAt(u, dummy.position); dummy.position.y += f.feed.r * .62;
        dummy.scale.setScalar(size * .72); dummy.updateMatrix(); f.mesh.setMatrixAt(i, dummy.matrix);
      }
      f.mesh.instanceMatrix.needsUpdate = true; f.active = active;
    }
  }
  update(0);
  return {
    root, update,
    snapshot: () => ({triangles, routes: routes.map(r => ({id: r.id, kind: r.kind, length: +r.length.toFixed(2)})), active: flows.filter(f => f.active).map(f => f.id)}),
    dispose() { scene.remove(root); for (const o of owned) o.dispose?.(); }
  };
}
