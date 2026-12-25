// Sac de frappe lourd : modèle (utilisé au stand de tir et dans la salle de sport de la planque) et pendule.
// Le modèle est un sac cylindrique de 1,05 m à bouts arrondis (profil tourné), sanglé en quatre points sur un émerillon,
// pendu à une chaîne ; deux montages : portique libre (stand) ou potence murale (gym). Aucune lumière, aucune texture externe.
export const BAG_SPEC = Object.freeze({radius: .19, length: 1.05, chain: .30, strap: .13, pivotY: 2.55, mass: 38});
// Pendule amorti sur deux axes (x et z du repère du décor). `hit` ajoute une vitesse angulaire dans la direction du coup,
// proportionnelle à sa puissance (crosse 1, pied 0,75 × 1,6, poing 0,6 × 1,1 dans armor-combat.js) ; `step` intègre par pas fixes.
export function createBagSwing({omega2 = 9.2, damping = .62, limit = .62, kick = 2.9} = {}) {
  const s = {tx: 0, tz: 0, vx: 0, vz: 0, hits: 0, last: 0};
  const clamp = v => Math.max(-limit, Math.min(limit, v));
  return {
    state: s,
    hit(dx, dz, power = 1) {
      const n = Math.hypot(dx, dz) || 1, k = kick * Math.min(2.2, Math.max(.2, power)) / BAG_SPEC.mass * 18;
      s.vx += dx / n * k; s.vz += dz / n * k; s.hits++; s.last = 0;
    },
    step(dt) {
      let left = Math.max(0, Math.min(.25, dt || 0));
      while (left > 1e-6) {
        const h = Math.min(left, 1 / 120); left -= h;
        s.vx += (-omega2 * s.tx - damping * s.vx) * h; s.vz += (-omega2 * s.tz - damping * s.vz) * h;
        s.tx = clamp(s.tx + s.vx * h); s.tz = clamp(s.tz + s.vz * h);
      }
      s.last += dt || 0;
      return s;
    },
    reset() { Object.assign(s, {tx: 0, tz: 0, vx: 0, vz: 0, hits: 0, last: 0}); },
    energy: () => s.vx * s.vx + s.vz * s.vz + omega2 * (s.tx * s.tx + s.tz * s.tz),
  };
}

// mount: 'gantry' (deux montants et traverse, largeur `width`), 'wall' (plaque et potence, mur derrière à z = −reach) ou 'ceiling' (bride sous
// une poutre dont le dessous est à la hauteur `ceiling`, tige filetée et tapis de frappe au sol : on tourne tout autour).
export function createHeavyBag(T, {mount = 'gantry', width = 2.1, reach = .95, pivotY = BAG_SPEC.pivotY, ceiling = 3.5} = {}) {
  const root = new T.Group(); root.name = 'Sac de frappe lourd';
  const mats = {
    leather: new T.MeshStandardMaterial({color: 0x6e1828, roughness: .52, metalness: .02}),
    black: new T.MeshStandardMaterial({color: 0x15181f, roughness: .55, metalness: .08}),
    steel: new T.MeshStandardMaterial({color: 0x8c96a3, roughness: .38, metalness: .78}),
    paint: new T.MeshStandardMaterial({color: 0x22262e, roughness: .5, metalness: .45}),
    pink: new T.MeshStandardMaterial({color: 0xff5aa6, roughness: .5, metalness: .05}),
    rubber: new T.MeshStandardMaterial({color: 0x101216, roughness: .9, metalness: 0}),
  };
  const geos = [], own = g => { geos.push(g); return g; };
  const add = (parent, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(own(g), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
  const {radius: R, length: L, chain: C, strap: S} = BAG_SPEC;

  // --- sac : profil tourné (fonds bombés), coutures en anneaux, bande rose, sangles et émerillon
  const pivot = new T.Group(); pivot.name = 'Pivot du sac'; pivot.position.y = pivotY; root.add(pivot);
  add(pivot, new T.TorusGeometry(.028, .007, 8, 16), mats.steel, 0, -.02, 0).rotation.x = Math.PI / 2;
  const links = [];
  for (let i = 0; i < 3; i++) { const l = add(pivot, new T.TorusGeometry(.022, .0055, 8, 16), mats.steel, 0, -.06 - i * .075, 0); l.scale.set(1, 1.5, 1); l.rotation.y = i % 2 ? 0 : Math.PI / 2; links.push(l); }
  add(pivot, new T.CylinderGeometry(.026, .026, .05, 12), mats.steel, 0, -C + .02, 0);
  const top = -C - S;                       // haut du sac
  const profile = [[0, 0], [R * .55, -.012], [R * .86, -.05], [R, -.13], [R, -(L - .17)], [R * .9, -(L - .07)], [R * .62, -(L - .02)], [R * .3, -L], [0, -L]].map(([r, y]) => new T.Vector2(r, y));
  const body = new T.Group(); body.position.y = top; pivot.add(body);
  add(body, new T.LatheGeometry(profile, 28), mats.leather).name = 'Toile du sac';
  for (const y of [-.23, -.5, -.77]) { const seam = add(body, new T.TorusGeometry(R + .002, .0045, 6, 28), mats.black, 0, y, 0); seam.rotation.x = Math.PI / 2; }
  const band = add(body, new T.TorusGeometry(R + .004, .008, 6, 28), mats.pink, 0, -.62, 0); band.rotation.x = Math.PI / 2;
  add(body, new T.CylinderGeometry(R * .5, R * .62, .03, 20), mats.black, 0, .005, 0);
  for (let i = 0; i < 4; i++) {            // sangles : du collier supérieur à l'émerillon
    const a = i * Math.PI / 2 + Math.PI / 4, s = add(pivot, new T.BoxGeometry(.034, S + .04, .008), mats.black, Math.cos(a) * (R * .27), -C - S / 2 + .01, Math.sin(a) * (R * .27));
    s.rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35); s.rotation.order = 'YXZ'; s.rotation.y = -a + Math.PI / 2;
  }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; add(body, new T.CylinderGeometry(.011, .011, .016, 8), mats.steel, Math.cos(a) * R * .52, .02, Math.sin(a) * R * .52); }

  // --- montage
  const obstacles = [];
  if (mount === 'gantry') {
    const hw = width / 2, post = (x) => {
      add(root, new T.BoxGeometry(.09, pivotY + .08, .09), mats.paint, x, (pivotY + .08) / 2, 0);
      add(root, new T.BoxGeometry(.42, .02, .42), mats.paint, x, .01, 0);
      for (const dx of [-.16, .16]) for (const dz of [-.16, .16]) add(root, new T.CylinderGeometry(.018, .018, .012, 8), mats.steel, x + dx, .026, dz);
      add(root, new T.BoxGeometry(.08, .08, .08), mats.rubber, x, pivotY + .09, 0);
      const brace = add(root, new T.BoxGeometry(.05, .5, .035), mats.paint, x + Math.sign(x) * -.18, pivotY - .22, 0); brace.rotation.z = Math.sign(x) * .75;
      obstacles.push({x, z: 0, hx: .21, hz: .21, y: 0, height: pivotY + .1});
    };
    post(-hw); post(hw);
    add(root, new T.BoxGeometry(width + .09, .085, .085), mats.paint, 0, pivotY + .06, 0);
    add(root, new T.BoxGeometry(.18, .02, .12), mats.steel, 0, pivotY + .0, 0);
  } else if (mount === 'ceiling') {
    // bride sous une poutre existante : platine, deux mors, quatre boulons
    add(root, new T.BoxGeometry(.30, .016, .20), mats.paint, 0, ceiling - .012, 0);
    for (const z of [-.075, .075]) add(root, new T.BoxGeometry(.30, .05, .03), mats.paint, 0, ceiling + .016, z);
    for (const dx of [-.11, .11]) for (const dz of [-.075, .075]) add(root, new T.CylinderGeometry(.012, .012, .10, 6), mats.steel, dx, ceiling - .002, dz);
    add(root, new T.BoxGeometry(.14, .11, .10), mats.paint, 0, ceiling - .075, 0);
    for (const dx of [-.06, .06]) add(root, new T.BoxGeometry(.018, .07, .12), mats.steel, dx, ceiling - .135, 0);
    add(root, new T.BoxGeometry(.16, .02, .14), mats.steel, 0, ceiling - .165, 0);
    const drop = ceiling - .17 - pivotY; add(root, new T.CylinderGeometry(.017, .017, drop, 12), mats.steel, 0, pivotY + drop / 2, 0);
    add(root, new T.TorusGeometry(.032, .009, 8, 18), mats.steel, 0, pivotY + .02, 0);
    // tapis de frappe : disque à bord biseauté, deux repères de distance
    add(root, new T.LatheGeometry([[0, .014], [1.12, .014], [1.17, .008], [1.18, 0]].reverse().map(([r, y]) => new T.Vector2(r, y)), 48), mats.rubber);
    for (const [r, m] of [[.62, mats.steel], [1.06, mats.pink]]) { const g = add(root, new T.RingGeometry(r, r + .018, 48), m, 0, .016, 0); g.rotation.x = -Math.PI / 2; }
  } else {
    // potence murale : plaque boulonnée, bras horizontal et jambe de force
    add(root, new T.BoxGeometry(.24, .5, .014), mats.paint, 0, pivotY - .02, -reach);
    for (const dy of [-.2, .2]) for (const dx of [-.08, .08]) add(root, new T.CylinderGeometry(.014, .014, .02, 8), mats.steel, dx, pivotY - .02 + dy, -reach + .012).rotation.x = Math.PI / 2;
    add(root, new T.BoxGeometry(.08, .08, reach), mats.paint, 0, pivotY + .04, -reach / 2);
    const strut = add(root, new T.BoxGeometry(.05, .05, reach * .78), mats.paint, 0, pivotY - .2, -reach * .58); strut.rotation.x = -.52;
    add(root, new T.BoxGeometry(.09, .03, .09), mats.steel, 0, pivotY + .0, 0);
  }
  const bagCenterY = pivotY - C - S - L / 2;
  obstacles.push({x: 0, z: 0, hx: R + .03, hz: R + .03, y: bagCenterY - L / 2, height: L, shape: 'disc'});
  function setSwing(swing) { pivot.rotation.set(-(swing?.tz || 0), 0, swing?.tx || 0); }
  return {
    root, pivot, setSwing, obstacles, spec: {...BAG_SPEC, pivotY, mount, bagCenterY},
    // position monde d'un point de la toile à la hauteur `y` (pour viser l'impact)
    snapshot: () => ({mount, pivotY, tx: pivot.rotation.z, tz: -pivot.rotation.x, meshes: root.children.length + pivot.children.length}),
    dispose() { root.removeFromParent(); for (const g of geos) g.dispose(); for (const m of Object.values(mats)) m.dispose(); },
  };
}
