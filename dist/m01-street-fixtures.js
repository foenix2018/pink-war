import { Assembly, bevelBox, matrix } from './geo.js';
import { drainGrate } from './vesper-drain-grate.js';

// The pavement in the Blender map reaches x ±10.5 m (road y = -.01 m).
const EDGES = [
  { side: -1, spans: [[6, 43.25], [45.55, 47.7]], drains: [16.4, 33.9, 42.05] },
  { side: 1, spans: [[6, 11.7], [14.3, 43.25], [45.55, 47.7]], drains: [18.7, 34.9, 42.1] },
];

export function createM01StreetFixtures(T, parent, maps, { low = false } = {}) {
  const root = new T.Group();
  root.name = 'Vesper / voirie et accès aux secours';
  parent.add(root);
  const batch = new Assembly();
  const flat = (name, color, roughness, metalness = 0) =>
    new T.MeshStandardMaterial({ name, color, roughness, metalness });
  const gutter = flat('Béton du caniveau', 0x514c46, .96);
  const grate = flat('Fonte oxydée', 0x4d4640, .85, .34);
  const recess = flat('Fond de grille', 0x191916, 1);
  const stripe = flat('Peinture routière érodée', 0xaca694, .97);
  const enamel = flat('Enseigne émaillée', 0x264046, .6, .35);
  const stats = { kerbs: 0, drains: 0, covers: 0, crossing: 0, fascia: 0, meshes: 0, triangles: 0 };

  function add(geo, material, point, rotation = [0, 0, 0]) {
    batch.add(geo, material, matrix(point, rotation), false);
    geo.dispose();
  }
  function box(material, size, point, edge = 0) {
    const geometry = edge ? bevelBox(...size, edge, 1) : new T.BoxGeometry(...size);
    if (material === maps.concrete) {
      const { position, normal, uv } = geometry.attributes;
      for (let i = 0; i < uv.count; i++) {
        const x = position.getX(i) + point[0], y = position.getY(i) + point[1], z = position.getZ(i) + point[2];
        uv.setXY(i, Math.abs(normal.getX(i)) > .65 ? z : x, Math.abs(normal.getY(i)) > .65 ? z : y);
      }
    }
    add(geometry, material, point);
  }

  for (const { side, spans, drains } of EDGES) {
    for (const [begin, end] of spans) {
      // Individual kerbstones terminate cleanly at both crossings. Their bevel sits on
      // the authored sidewalk while the gutter strip follows the asphalt below it.
      const n = Math.ceil((end - begin) / 1.15), pitch = (end - begin) / n;
      for (let i = 0; i < n; i++) {
        const z = begin + (i + .5) * pitch;
        box(maps.concrete, [.23, .032, pitch - .018], [side * 10.59, .011, z], low ? 0 : .007);
        stats.kerbs++;
      }
      box(gutter, [.39, .007, end - begin], [side * 10.25, -.0054, (end + begin) / 2]);
    }
    for (const z of drains) {
      drainGrate(box, { x: side * 10.24, z, y: .001, width: .34, length: .66, alongZ: true, metal: grate, recess, low });
      stats.drains++;
    }
  }

  function manhole(x, z, angle) {
    const segments = low ? 16 : 28;
    add(new T.CylinderGeometry(.43, .43, .023, segments), grate, [x, .004, z]);
    add(new T.CylinderGeometry(.365, .365, .02, segments), recess, [x, .008, z]);
    add(new T.CylinderGeometry(.332, .332, .012, segments), grate, [x, .014, z]);
    for (const r of [.17, .28]) {
      add(new T.TorusGeometry(r, .0065, 4, segments), recess, [x, .02, z], [-Math.PI / 2, 0, angle]);
    }
    // Staggered traction studs and recessed lifting sockets.
    for (let row = -2; row <= 2; row++) {
      const count = 5 - Math.abs(row);
      for (let i = 0; i < count; i++) {
        const u = (i - (count - 1) / 2) * .086, v = row * .086;
        add(new T.BoxGeometry(.026, .008, .024), recess, [
          x + u * Math.cos(angle) - v * Math.sin(angle), .023,
          z + u * Math.sin(angle) + v * Math.cos(angle)
        ], [0, -angle, 0]);
      }
    }
    for (const zOffset of [-.317, .317]) box(recess, [.093, .004, .026], [x, .0225, z + zOffset]);
    stats.covers++;
  }
  manhole(-5.4, 34.15, -.33);
  manhole(5.7, 27.65, .42);
  manhole(3.4, 45.9, -.2);

  function wornStripe(x, z, height, width, variation) {
    const outline = [
      [-width / 2, -height / 2 + .08], [-width / 2, height / 2 - .26],
      [-width * .28, height / 2 - .22], [-width * .19, height / 2],
      [width * .46, height / 2 - .03], [width / 2, -height / 2 + .22],
      [width * .24, -height / 2 + .19], [width * .14, -height / 2]
    ];
    const shape = new T.Shape(outline.map(([u, v]) => new T.Vector2(u, v)));
    add(new T.ShapeGeometry(shape), stripe, [x, .002, z], [-Math.PI / 2, 0, variation]);
  }
  for (let i = 0; i < 16; i++) {
    const x = (i - 7.5) * 1.185;
    if (i === 4 || i === 13) continue;
    wornStripe(x, 44.40 + (i % 3) * .09, 2.05 - (i % 3) * .18, .61, (i % 3 - 1) * .014);
    stats.crossing++;
  }

  // The lintel is part of the original open ground-floor bay at x = 15.
  // Mount a shallow, legible civic sign and brackets on the solid lintel alone.
  const signW = 3.48, signZ = 32.22;
  box(maps.steel, [.08, .64, signW + .08], [14.80, 3.255, signZ], .014);
  box(enamel, [.038, .53, signW], [14.744, 3.255, signZ], .007);
  for (const z of [signZ - 1.34, signZ + 1.34]) {
    box(maps.steel, [.21, .09, .14], [14.81, 2.975, z], .005);
    for (const y of [3.062, 3.45]) {
      add(new T.CylinderGeometry(.018, .018, .018, 6), grate, [14.714, y, z], [0, 0, Math.PI / 2]);
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 128;
  const c = canvas.getContext('2d');
  c.fillStyle = '#344e53';
  c.fillRect(0, 0, 768, 128);
  c.strokeStyle = '#c0bb9e';
  c.lineWidth = 2;
  c.strokeRect(8, 8, 752, 112);
  c.fillStyle = '#d3c7aa';
  c.fillRect(26, 55, 52, 15);
  c.fillRect(44, 37, 15, 51);
  c.font = '700 45px system-ui';
  c.fillText('ACCUEIL DES SECOURS', 102, 66, 635);
  c.font = '500 20px system-ui';
  c.fillText('POINT DE TRI 07   /   ACCÈS PIÉTON', 104, 97, 630);
  let state = 2189;
  for (let i = 0; i < 490; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const x = state % 768, y = (state >>> 12) % 128;
    c.fillStyle = i % 7 ? 'rgba(34,33,26,.23)' : 'rgba(219,195,141,.25)';
    c.fillRect(x, y, 1 + i % 3, 1);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  const signMaterial = new T.MeshStandardMaterial({ map: texture, roughness: .88 });
  add(new T.PlaneGeometry(signW - .09, .48), signMaterial, [14.721, 3.255, signZ], [0, -Math.PI / 2, 0]);
  stats.fascia = 1;

  const meshes = batch.build(root, { name: 'Vesper / voirie · géométrie statique' });
  for (const { geometry } of batch.items) geometry.dispose();
  batch.items.length = 0;
  stats.meshes = meshes.length;
  stats.triangles = meshes.reduce((sum, mesh) => sum + mesh.geometry.attributes.position.count / 3, 0);
  return {
    stats,
    dispose() {
      root.removeFromParent();
      for (const mesh of meshes) mesh.geometry.dispose();
      for (const material of [gutter, grate, recess, stripe, enamel, signMaterial]) material.dispose();
      texture.dispose();
    }
  };
}
