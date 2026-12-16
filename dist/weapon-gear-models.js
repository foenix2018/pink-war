// Pièces d'arme issues des plans de recherche de GHJU et de LYLU (research-finds.js, champ `for`) : elles se voient sur l'arme en main,
// dans l'établi, au dos et dans le stand. Chaque pièce est un petit groupe dans le repère de l'arme (z négatif = vers la bouche),
// posé d'après le cadre `frame` de l'arme (bouche, longueur) et, pour le chargeur, d'après la prise de chargeur de son modèle.
// GHJU = liseré rose pâle, LYLU = lueur bleue : les couleurs de leurs lumières, jamais l'inverse.
import * as T from './vendor/three.webgpu.min.js';
import {bevelBox, limb, loft, turned} from './geo.js';

export const GEAR_VISUALS = Object.freeze({
  'n04-chargeur-rapide': { hero: 'ghju', label: 'Chargeur à gorge élargie' },
  'n12-sangle': { hero: 'ghju', label: 'Sangle à trois points' },
  'n05-ressort-percuteur': { hero: 'lylu', label: 'Ressort de percuteur apparent' },
  'n08-percuteur-leger': { hero: 'lylu', label: 'Culasse évidée' },
  'n13-culasse': { hero: 'lylu', label: 'Culasse à verrou rapide' }
});
const COLORS = Object.freeze({ ghju: 0xff9fcb, lylu: 0x3d8bff });

let finishes;
const materials = () => finishes ??= {
  alloy: new T.MeshStandardMaterial({ color: 0x59656f, roughness: .42, metalness: .68 }),
  graphite: new T.MeshStandardMaterial({ color: 0x1d242a, roughness: .6, metalness: .42 }),
  nickel: new T.MeshStandardMaterial({ color: 0xa3abab, roughness: .38, metalness: .74 }),
  webbing: new T.MeshStandardMaterial({ color: 0x15191d, roughness: .94, metalness: .03 }),
  rubber: new T.MeshStandardMaterial({ color: 0x0d1013, roughness: .92, metalness: .05 })
};
const glow = hero => new T.MeshStandardMaterial({ color: COLORS[hero], emissive: COLORS[hero], emissiveIntensity: hero === 'lylu' ? .6 : .4, roughness: .4 });

// Sangle : bande plate entre deux points (largeur w, épaisseur t), orientée dans le plan de la bande.
function band(a, b, w, t, mat, round = .002) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), len = A.distanceTo(B) || 1e-6;
  const mesh = new T.Mesh(bevelBox(t, w, len, Math.min(round, t / 2), 1), mat);
  mesh.position.copy(A).add(B).multiplyScalar(.5); mesh.lookAt(B);
  return mesh;
}

/**
 * `ctx` = mesure réelle du modèle monté (weapons.js, probeWeaponModel) : { min:[x,y,z], max:[x,y,z], lowest:[x,y,z], sideX(z,y) }.
 * Les pièces sont posées d'après cette mesure, pas d'après un cadre théorique : un pistolet, une carabine et un fusil à pompe n'ont pas
 * la même carcasse. Retourne un groupe, ou null si l'identifiant est inconnu.
 */
export function makeGearVisual(id, ctx) {
  const spec = GEAR_VISUALS[id]; if (!spec || !ctx) return null;
  const m = materials(), signal = glow(spec.hero), root = new T.Group();
  root.name = 'Gear / ' + id; root.userData.gear = id;
  const [x0, y0, z0] = ctx.min, [x1, y1, z1] = ctx.max, depth = z1 - z0, midY = (y0 + y1) / 2;
  const put = (geo, mat, x = 0, y = 0, z = 0) => { const mesh = new T.Mesh(geo, mat); mesh.position.set(x, y, z); root.add(mesh); return mesh; };

  if (id === 'n04-chargeur-rapide') {
    // Base de chargeur évasée : une plaque élargie sous le point le plus bas de l'arme (talon du chargeur ou de la crosse de poigne),
    // son liseré rose et une languette de tirage vers l'avant.
    const [lx, ly, lz] = ctx.lowest;
    put(bevelBox(.046, .013, .058, .004, 2), m.graphite, lx, ly - .0045, lz);
    put(bevelBox(.0485, .0034, .0605, .0017, 1), signal, lx, ly + .0012, lz);
    put(bevelBox(.026, .005, .016, .002, 1), m.alloy, lx, ly - .0118, lz - .03).rotation.x = .3;
    for (const sx of [-1, 1]) put(bevelBox(.003, .008, .05, .0012, 1), m.alloy, lx + sx * .0238, ly - .003, lz);
  } else if (id === 'n12-sangle') {
    // Sangle à trois points : deux œillets chromés, un brin avant et un brin arrière qui pendent à gauche, une boucle de réglage rose.
    const x = x0 - .006, zRear = z1 - .018, zFront = z0 + depth * .36, yRear = midY - (y1 - y0) * .05, yFront = midY - (y1 - y0) * .1;
    const sag = Math.min(.1, .025 + depth * .075);
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(x, yRear, zRear), new T.Vector3(x - .006, yRear - sag * .6, zRear - depth * .07), new T.Vector3(x - .008, Math.min(yRear, yFront) - sag, (zRear + zFront) / 2),
      new T.Vector3(x - .006, yFront - sag * .6, zFront + depth * .07), new T.Vector3(x, yFront, zFront)]);
    const pts = curve.getPoints(14);
    for (let i = 0; i < pts.length - 1; i++) root.add(band(pts[i].toArray(), pts[i + 1].toArray(), .02, .0044, m.webbing, .0016));
    for (const q of [pts[0], pts[pts.length - 1]]) {
      const eye = put(turned([[.0085, -.0034], [.0118, -.0034], [.0118, .0034], [.0085, .0034]], 16), m.nickel, q.x, q.y, q.z); eye.rotation.y = Math.PI / 2;
      put(bevelBox(.0065, .019, .014, .002, 1), m.alloy, q.x + .004, q.y, q.z);
    }
    const mid = pts[Math.floor(pts.length / 2)];
    put(bevelBox(.008, .03, .016, .003, 1), m.alloy, mid.x - .0044, mid.y, mid.z);
    put(bevelBox(.005, .016, .0135, .0018, 1), signal, mid.x - .0088, mid.y, mid.z);
    // Surpiqûre claire sur le brin arrière.
    for (let i = 1; i < 5; i++) root.add(band([pts[i].x - .0027, pts[i].y, pts[i].z], [pts[i + 1].x - .0027, pts[i + 1].y, pts[i + 1].z], .003, .0016, signal, .0007));
  } else {
    // Pièces de culasse de LYLU : côté droit (côté éjection), d'après la surface réelle de la carcasse à cette hauteur.
    const y = midY + (y1 - y0) * .12;
    const at = z => ctx.sideX(z, y);
    if (id === 'n05-ressort-percuteur') {
      // Bouchon de culasse à ressort apparent : cinq spires bleues dans une cage ouverte, à l'arrière de la carcasse.
      const z = z1 - depth * .12, x = at(z) + .004;
      put(turned([[.0, -.0235], [.0125, -.0235], [.0125, -.0195], [.0, -.0195]], 14), m.nickel, x, y, z);
      put(turned([[.0, .0195], [.0125, .0195], [.0125, .0235], [.0, .0235]], 14), m.nickel, x, y, z);
      for (let k = 0; k < 5; k++) put(new T.TorusGeometry(.0072, .0015, 5, 14), signal, x, y, z - .0138 + k * .0069);
      for (const a of [0, 1.5708, 3.1416, 4.7124]) put(limb([x + Math.cos(a) * .0104, y + Math.sin(a) * .0104, z - .0198], [x + Math.cos(a) * .0104, y + Math.sin(a) * .0104, z + .0198], .0014, .0014, 5), m.alloy);
    } else if (id === 'n08-percuteur-leger') {
      // Plaque de culasse évidée : trois fenêtres allongées dans une plaque d'alliage, la masse mobile bleue visible derrière.
      const z = z0 + depth * .42, x = at(z) + .0016, w = Math.min(.09, depth * .2), h = .026, r = .006;
      const shape = new T.Shape();
      shape.moveTo(-w / 2 + r, -h / 2); shape.lineTo(w / 2 - r, -h / 2); shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); shape.lineTo(w / 2, h / 2 - r);
      shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); shape.lineTo(-w / 2 + r, h / 2); shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); shape.lineTo(-w / 2, -h / 2 + r); shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      const pitch = w / 3.6;
      for (let k = 0; k < 3; k++) { const cx = (k - 1) * pitch, hole = new T.Path(); hole.moveTo(cx - pitch * .36, -.0075); hole.lineTo(cx + pitch * .36, -.0075); hole.lineTo(cx + pitch * .44, .0075); hole.lineTo(cx - pitch * .28, .0075); hole.closePath(); shape.holes.push(hole); }
      const plate = put(new T.ExtrudeGeometry(shape, { depth: .004, bevelEnabled: true, bevelThickness: .0008, bevelSize: .0008, bevelSegments: 1 }), m.alloy, x, y, z);
      plate.rotation.y = Math.PI / 2;
      put(bevelBox(.0016, h * .8, w * .86, .0006, 1), signal, x - .0008, y, z);
      for (const dz of [-w / 2 + .004, w / 2 - .004]) { const screw = put(new T.CylinderGeometry(.0026, .0026, .002, 8), m.nickel, x + .0056, y, z + dz); screw.rotation.z = Math.PI / 2; }
    } else if (id === 'n13-culasse') {
      // Verrou rapide : poignée d'armement à anneau côté droit et levier de verrouillage, repères bleus sur le verrou.
      const z = z0 + depth * .7, x = at(z);
      put(bevelBox(.012, .018, .05, .003, 1), m.alloy, x + .0025, y, z);
      const stem = put(new T.CylinderGeometry(.0042, .0042, .026, 10), m.nickel, x + .016, y, z); stem.rotation.z = Math.PI / 2;
      const ring = put(new T.TorusGeometry(.0105, .0034, 6, 16), m.graphite, x + .03, y, z); ring.rotation.y = Math.PI / 2;
      put(new T.CylinderGeometry(.0042, .0042, .0024, 10), signal, x + .0306, y, z).rotation.z = Math.PI / 2;
      put(bevelBox(.006, .008, .03, .002, 1), signal, x + .0095, y + .0105, z + .004);
      const latch = put(bevelBox(.005, .008, .022, .0018, 1), m.nickel, x + .0078, y - .0125, z - .006); latch.rotation.x = -.18;
    }
  }
  root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  return root;
}
