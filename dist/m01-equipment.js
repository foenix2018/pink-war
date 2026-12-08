import { Assembly, bevelBox, limb, matrix } from './geo.js';
import {isM01HangarWorkbench} from './m01-blender-workbench.js';
import { drainGrate } from './vesper-drain-grate.js';

export function createM01Equipment(T, root, { M, low, sign, signTex, computer, workbenchFallback=null }) {
  // Batch within each room so distant interiors can be frustum culled independently.
  const rooms = new Map();
  const fans = [];
  const stats = { props: 0, meshes: 0, triangles: 0, benchTriangles: 0, benchMeshes: 0 };
  const getBatch = room => {
    if (!rooms.has(room)) rooms.set(room, new Assembly());
    return rooms.get(room);
  };

  function builder(o, room, yaw = 0) {
    const batch = getBatch(room);
    const transform = matrix([o.x, o.y || 0, o.z], [0, yaw, 0]);
    function add(g, m, p, r) {
      batch.add(g, m, p ? transform.clone().multiply(matrix(p, r)) : transform, !low);
      g.dispose();
    }
    function box(m, size, centre, edge = 0, rotation) {
      const g = edge && (!low || edge >= .018)
        ? bevelBox(...size, Math.min(edge, Math.min(...size) * .24), 1)
        : new T.BoxGeometry(...size);
      // All six faces use the material's tiling distance in metres.
      const tile = m.userData.tile;
      if (tile) {
        const uv = g.attributes.uv;
        const dims = [[2, 1], [2, 1], [0, 2], [0, 2], [0, 1], [0, 1]];
        for (let i = 0; i < uv.count; i++) {
          const [u, v] = dims[Math.floor(i * 6 / uv.count)];
          uv.setXY(i, uv.getX(i) * size[u] / tile, uv.getY(i) * size[v] / tile);
        }
      }
      add(g, m, centre, rotation);
    }
    function pipe(m, a, b, radius, end = radius, sides = low ? 6 : 10) {
      add(limb(a, b, radius, end, sides), m);
    }
    function ring(m, centre, radius, tube, rotation) {
      add(new T.TorusGeometry(radius, tube, 5, low ? 12 : 20), m, centre, rotation);
    }
    function plate(rows, p, rotation, w, h, colors) {
      const world = new T.Vector3(...p).applyMatrix4(transform);
      sign(signTex(rows, { w: 256, h: 128, ...colors }), world.x, world.y, world.z, yaw + rotation, w, h);
    }
    return { box, pipe, ring, plate };
  }

  function generator(o) {
    const { box, pipe, ring, plate } = builder(o, 'technique');
    const enamel = M.machineEnamel;
    for (const z of [-.82, .82]) {
      box(M.dark, [4.98, .18, .20], [0, .10, z], .014);
      for (const x of [-1.9, 1.9]) {
        box(M.plate, [.46, .038, .36], [x, .024, z]);
        box(M.black, [.38, .15, .23], [x, .235, z], .018);
      }
    }
    box(enamel, [4.89, .32, 1.93], [0, .46, 0], .027);
    box(M.plate, [4.82, .12, 1.97], [0, 1.94, 0], .024);
    for (const x of [-2.31, 2.31]) {
      for (const z of [-.88, .88]) box(enamel, [.16, 1.37, .17], [x, 1.23, z], .018);
    }
    box(M.dark, [2.80, .81, 1.39], [-.30, 1.03, 0], .045);
    box(M.plate, [1.94, .23, 1.02], [-.40, 1.52, .02], .04);
    for (const x of [-1.15, -.70, -.25, .20]) {
      box(M.machineEnamel, [.32, .16, .63], [x, 1.70, 0], .023);
      pipe(M.steel, [x, 1.46, .49], [x, 1.16, .65], .046);
      pipe(M.dark, [x, 1.17, .64], [x + .07, .92, .73], .044);
    }
    pipe(M.plate, [-1.5, 1.82, -.45], [1.25, 1.82, -.45], .070);
    pipe(M.steel, [-1.45, 1.82, -.45], [-.54, 1.82, -.45], .125);
    pipe(M.steel, [-.53, 1.82, -.45], [-.37, 2.035, -.45], .054);
    for (const z of [-.94, .94]) {
      // Separate maintenance covers leave a recessed inspection bay on the aisle side.
      for (const x of [-1.83, 1.10, 1.91]) {
        box(enamel, [.64, 1.22, .095], [x, 1.25, z], .025);
        for (const y of [1.05, 1.62]) box(M.plate, [.072, .10, .07], [x - .27, y, z]);
        box(M.black, [.14, .095, .023], [x + .20, 1.34, z * 1.067], .009);
        box(M.steel, [.096, .025, .026], [x + .20, 1.34, z * 1.084], .004);
      }
      box(M.plate, [2.1, .06, .14], [-.38, .69, z]);
      if (z < 0) box(enamel, [2.11, 1.18, .09], [-.42, 1.25, z], .02);
    }
    // Radiator behind a grille and separate rotating hub at the east end.
    box(M.dark, [.22, 1.15, 1.60], [2.07, 1.24, 0], .03);
    ring(M.steel, [2.25, 1.24, 0], .52, .041, [0, Math.PI / 2, 0]);
    for (let i = -5; i <= 5; i++) box(M.plate, [.032, .021, 1.40], [2.38, 1.24 + i * .085, 0]);
    const fan = new T.Group();
    fan.position.set(o.x + 2.27, (o.y || 0) + 1.24, o.z);
    const hub = new T.Mesh(new T.CylinderGeometry(.145, .145, .085, low ? 8 : 14), M.steel);
    hub.rotation.z = Math.PI / 2;
    fan.add(hub);
    const blade = new T.BoxGeometry(.044, .34, .13);
    const blades = new Assembly();
    for (let i = 0; i < 5; i++) {
      const rotation = matrix([0, 0, 0], [i * 2 * Math.PI / 5, 0, 0]);
      rotation.multiply(matrix([0, .31, 0], [.27, 0, 0]));
      blades.add(blade, M.machineEnamel, rotation, false);
    }
    blades.build(fan);
    for (const { geometry } of blades.items) geometry.dispose();
    blade.dispose();
    root.add(fan);
    fans.push(fan);
    stats.meshes += 2;
    stats.triangles += hub.geometry.index.count / 3 + 5 * 12;
    plate(['AEGIS 07 · GÉNÉRATEUR', '125 kVA  /  MAINTENANCE'], [-1.83, 1.69, 1.001], 0, .49, .19, { bg: '#ba9a47', fg: '#1d2522' });
  }

  function tank(o) {
    const day = o.kind === 'day-tank';
    const { box, pipe, ring, plate } = builder(o, day ? 'technique' : 'cour');
    const radius = o.hx - .14, half = o.hz - .17, centre = radius + .22;
    const steel = day ? M.machineEnamel : M.paintedMetal;
    pipe(steel, [0, centre, -half + .13], [0, centre, half - .13], radius, radius, low ? 16 : 24);
    for (const s of [-1, 1]) {
      pipe(steel, [0, centre, s * (half - .13)], [0, centre, s * half], radius, radius * .78, low ? 16 : 24);
      box(M.dark, [o.hx * 1.84, .18, .22], [0, .105, s * half * .62], .018);
      ring(M.plate, [0, centre, s * half * .62], radius, .027);
    }
    pipe(M.steel, [0, centre + radius - .04, -.26], [0, Math.min(o.height - .06, centre + radius + .08), -.26], .092);
    pipe(M.dark, [.17, centre - .21, half - .06], [.17, centre - .21, half + .085], .045);
    ring(M.yellow, [.17, centre - .21, half + .095], .084, .014);
    pipe(M.steel, [-.17, centre + .19, half - .03], [-.17, centre + .19, half + .057], .057);
    plate([day ? 'RÉSERVOIR JOURNALIER' : 'CUVE GAZOLE · 07', 'VANNE DE SECTIONNEMENT'], [0, centre + .02, half + .007], 0, day ? .38 : .52, .135, { bg: '#c3aa62', fg: '#1b201d' });
  }

  function switchboard(o) {
    const { box, pipe, plate } = builder(o, 'technique', Math.PI / 2);
    const h = o.height, w = o.hz * 2, d = o.hx * 2;
    box(M.dark, [w - .18, .13, d - .18], [0, .07, 0], .016);
    box(M.plate, [w - .05, h - .15, d - .15], [0, (h + .11) / 2, -.035], .02);
    for (const x of [-.67, 0, .67]) {
      box(M.machineEnamel, [.638, h - .26, .082], [x, h / 2 + .04, .425], .015);
      for (const y of [.39, 1.81]) box(M.dark, [.06, .095, .038], [x - .28, y, .478], .005);
      box(M.black, [.086, .23, .022], [x + .22, 1.17, .474], .009);
      box(M.steel, [.034, .15, .025], [x + .22, 1.17, .488], .006);
      for (let row = 0; row < 4; row++) box(M.dark, [.33, .018, .014], [x, .38 + row * .052, .470]);
    }
    box(M.black, [.37, .25, .022], [0, 1.61, .476], .013);
    for (const x of [-.1, .10]) {
      pipe(M.steel, [x, 1.61, .489], [x, 1.61, .496], .063);
      pipe(M.white, [x, 1.61, .497], [x, 1.61, .499], .046);
      box(M.dark, [.044, .009, .004], [x, 1.61, .500], 0, [0, 0, -.46]);
    }
    plate(['TGBT · 07', 'DÉPARTS HANGAR / VEILLE'], [0, 1.855, .469], 0, .43, .17, { bg: '#323c3b', fg: '#e5dec8' });
  }

  function consoleDesk(o) {
    const { box, pipe } = builder(o, 'veille');
    const h = o.height, d = o.hz * 2, w = o.hx * 2;
    box(M.woodDark, [w - .04, .072, d - .06], [0, h - .036, 0], .023);
    box(M.plate, [.13, .12, d - .14], [-.52, h - .17, 0], .01);
    box(M.dark, [.48, .18, d - .30], [-.47, h - .31, 0], .008);
    for (const z of [-o.hz + .13, -.98, .98, o.hz - .13]) {
      for (const x of [-.59, .57]) box(M.plate, [.085, h - .115, .092], [x, (h - .095) * .5, z], .008);
      box(M.plate, [1.18, .05, .085], [0, .115, z], .008);
      box(M.black, [1.32, .036, .15], [0, .026, z], .009);
    }
    for (let i = -1; i <= 1; i++) {
      const z = i * 1.8;
      computer({ x: o.x - o.hx + .55, y: h, z: o.z + z, yaw: Math.PI / 2, scale: .82, power: 'caserne' });
      box(M.dark, [.29, .58, .36], [-.36, .37, z - .64], .02);
      box(M.plate, [.015, .24, .29], [-.209, .49, z - .64], .003);
      pipe(M.black, [-.45, .51, z + .19], [-.37, .73, z + .11], .015);
    }
  }

  function registryDesk(o) {
    const { box, pipe } = builder(o, 'registres');
    const h = o.height;
    box(M.wood, [1.57, .068, 2.36], [0, h - .034, 0], .022);
    for (const z of [-1.08, 1.08]) {
      for (const x of [-.68, .68]) box(M.plate, [.07, h - .085, .078], [x, h * .467, z], .008);
      box(M.plate, [1.34, .055, .068], [0, h * .22, z], .006);
    }
    box(M.paintedMetal, [.62, h * .66, .53], [.27, h * .42, .74], .014);
    for (const y of [.22, .43, .64]) box(M.dark, [.024, .028, .24], [-.056, y, .74], .005);
    // The paper exits toward the operator standing west of the copy desk.
    box(M.paintedMetal, [.53, .22, .49], [-.25, h + .112, -.54], .022);
    box(M.dark, [.27, .016, .40], [-.24, h + .227, -.54], .004);
    box(M.paper, [.22, .005, .28], [-.27, h + .237, -.54], 0, [0, 0, -.14]);
    pipe(M.steel, [-.33, h + .189, -.75], [-.33, h + .189, -.33], .019);
    box(M.amber, [.008, .016, .021], [-.519, h + .135, -.686]);
  }

  function archiveStack(o) {
    const { box, pipe, ring, plate } = builder(o, 'registres');
    const h = o.height, span = o.hz * 2, pitch = (span - .20) / 5;
    box(M.dark, [.74, .16, span - .12], [0, .11, 0], .014);
    for (const z of [-2.94, 0, 2.94]) {
      for (const x of [-.22, .22]) pipe(M.steel, [x - .035, .092, z], [x + .035, .092, z], .069);
    }
    box(M.plate, [.75, .075, span - .08], [0, h - .05, 0], .012);
    for (let bay = 0; bay <= 5; bay++) {
      const z = -span / 2 + .10 + bay * pitch;
      box(M.plate, [.75, h - .22, .067], [0, h / 2 + .07, z], .008);
    }
    for (const z of [-o.hz + .125, o.hz - .125]) {
      box(M.plate, [.75, h - .24, .136], [0, h / 2 + .06, z], .022);
    }
    const front = o.hz - .04;
    ring(M.dark, [0, 1.22, front], .17, .022);
    pipe(M.plate, [-.14, 1.22, front], [.14, 1.22, front], .019);
    pipe(M.plate, [0, 1.08, front], [0, 1.36, front], .019);
    pipe(M.steel, [0, 1.22, front - .107], [0, 1.22, front + .027], .043);
    const letter = ['A', 'B', 'C'][Math.max(0, Math.min(2, Math.round((o.x + 28) / 4)))];
    plate([`REGISTRES · ${letter}`, 'MOBILIER SUR RAILS'], [0, 1.80, front - .005], 0, .46, .19, { bg: '#d9ceb4', fg: '#344243' });
    for (let row = 0; row < 4; row++) {
      const y = .22 + row * .58;
      box(M.plate, [.72, .044, span - .19], [0, y, 0]);
      for (let bay = 0; bay < 5; bay++) {
        const z = -span / 2 + .10 + (bay + .5) * pitch;
        for (let i = -2; i <= 2; i++) {
          if ((bay * 3 + row + i * 7 + Math.round(o.x)) % 7 === 0) continue;
          const height = i % 2 ? .34 : .39;
          const zz = z + i * .28;
          box(i % 2 ? M.cardboard : M.wood, [.56, height, .245], [0, y + .024 + height / 2, zz], .006);
          for (const side of [-1, 1]) {
            box(M.paper, [.005, .063, .135], [side * .282, y + height * .66, zz]);
            if (!low) box(M.black, [.006, .021, .074], [side * .2875, y + height * .39, zz], .003);
          }
        }
      }
    }
  }

  function specimenCabinet(o) {
    const yaw = o.z < -90 ? 0 : Math.PI;
    const { box, plate } = builder(o, 'herbier', yaw);
    const w = 2 * o.hx, d = 2 * o.hz, h = o.height;
    box(M.woodDark, [w - .06, .12, d - .10], [0, .07, 0]);
    box(M.wood, [w, .082, d], [0, h - .05, 0], .014);
    box(M.woodDark, [w - .07, h - .23, d - .09], [0, h / 2, -.02], .015);
    const n = 8, pitch = (w - .10) / n;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + .05 + (i + .5) * pitch;
      for (let row = 0; row < 6; row++) {
        const y = .30 + row * .267;
        box(M.wood, [pitch - .029, .248, .05], [x, y, d / 2 - .041], .011);
        box(M.plate, [.25, .105, .01], [x, y, d / 2 - .013], .006);
        box(M.paper, [.124, .036, .004], [x, y + .021, d / 2 - .006]);
        box(M.dark, [.125, .021, .015], [x, y - .024, d / 2 - .001], .005);
      }
    }
    box(M.wood, [w - .09, .143, .065], [0, h - .187, d / 2 - .045], .009);
    plate(['HERBIER DE VESPER', o.z < -90 ? 'SPÉCIMENS 001 – 192' : 'SPÉCIMENS 193 – 384'], [0, h - .187, d / 2 - .011], 0, .64, .13, { bg: '#36342b', fg: '#e3d5b4' });
  }

  function plantContainer(o) {
    const bed = o.kind === 'bed';
    const { box, pipe } = builder(o, bed ? 'serre' : 'parvis');
    const { hx, hz, height: h } = o;
    const wall = bed ? M.frame : M.stone, rim = bed ? M.plate : M.stone;
    for (const s of [-1, 1]) {
      box(wall, [.14, h - .11, 2 * hz - .19], [s * (hx - .10), h * .49, 0], .018);
      box(wall, [2 * hx - .19, h - .11, .14], [0, h * .49, s * (hz - .10)], .018);
      box(rim, [.20, .075, 2 * hz], [s * (hx - .10), h - .045, 0], .015);
      box(rim, [2 * hx - .40, .073, .20], [0, h - .045, s * (hz - .10)], .015);
    }
    box(M.stone, [2 * hx - .17, .11, 2 * hz - .17], [0, .057, 0], .018);
    if (!bed) return;
    for (const sx of [-1, 1]) {
      for (const z of [-hz + .36, 0, hz - .36]) {
        box(M.plate, [.045, h - .20, .12], [sx * (hx - .026), h * .48, z], .006);
      }
      pipe(M.black, [sx * (hx - .31), h - .087, -hz + .26], [sx * (hx - .31), h - .087, hz - .26], .016);
    }
  }

  function bayWorkbench(o) {
    const { box, pipe, ring, plate } = builder(o, workbenchFallback&&isM01HangarWorkbench(o)?'etabli-hangar':'remise');
    const w = 2 * o.hx, d = 2 * o.hz, h = o.height;
    box(M.wood, [w, .075, d], [0, h - .038, 0], .023);
    box(M.steel, [w - .045, .043, .045], [0, h - .052, -o.hz + .023], .006);
    for (const x of [-1.88, -.42, 1.88]) {
      for (const z of [-.39, .39]) {
        box(M.plate, [.075, h - .06, .074], [x, (h - .06) * .5, z], .006);
        box(M.dark, [.12, .035, .11], [x, .019, z], .007);
      }
      box(M.plate, [.060, .048, .88], [x, .23, 0], .006);
    }
    box(M.dark, [w - .13, .065, .075], [0, .29, .39], .009);
    box(M.plate, [1.26, .047, .78], [1.15, .255, .02]);
    box(M.machineEnamel, [1.20, .58, .77], [-1.14, .561, .012], .017);
    for (let i = 0; i < 3; i++) {
      const y = .38 + i * .187;
      box(M.paintedMetal, [1.17, .168, .067], [-1.14, y, -.40], .010);
      box(M.dark, [.29, .058, .019], [-1.14, y + .027, -.438], .005);
      pipe(M.steel, [-1.25, y+.027, -.455], [-1.03, y+.027, -.455], .012);
    }
    box(M.paper, [.15, .058, .005], [-.77, .785, -.436]);
    // Slotted steel rack behind the bench. The hanging tools from lived-in dressing
    // project in front of the slots and remain attached to their existing hooks.
    for (const x of [-1.87, 1.87]) box(M.plate, [.074, .94, .065], [x, h + .43, .438], .008);
    for (const y of [h + .13, h + .73]) box(M.plate, [3.73, .038, .047], [0, y, .440]);
    for (let row = 0; row < 11; row++) {
      const y = h + .168 + row * .054;
      box(M.machineEnamel, [3.70, .035, .030], [0, y, .475]);
    }
    const posts = low ? 10 : 16;
    for (let i = 0; i <= posts; i++) {
      box(M.machineEnamel, [.09, .59, .024], [(i / posts - .5) * 3.62, h + .438, .475]);
    }
    // Parts tray and a roll of spare hose on the lower shelf.
    box(M.plate, [.40, .052, .27], [1.09, .304, -.10], .009);
    for (const z of [-.242, .042]) box(M.dark, [.40, .08, .025], [1.09, .33, z], .005);
    for (const x of [.892, 1.288]) box(M.dark, [.028, .08, .27], [x, .33, -.10], .005);
    for (const r of [.08, .118, .155]) ring(M.black, [1.55, .324, .05], r, .017, [-Math.PI / 2, 0, 0]);
    // The wall-side arms carry the emergency work light.
    for (const x of [-.48, .48]) {
      pipe(M.plate, [x, 2.03, .18], [x, 2.03, .65], .022);
      pipe(M.plate, [x, 2.03, .18], [x, 1.83, .65], .017);
    }
    box(M.dark, [.69, .157, .035], [-1.24, h + .854, .458], .008);
    plate(['POSTE D’ENTRETIEN', 'OUTILLAGE · AEGIS 07'], [-1.24, h + .854, .435], Math.PI, .66, .15, { bg: '#d2b976', fg: '#272e27' });
  }

  function bayServices() {
    const { box, pipe } = builder({ x: -88, z: 86 }, 'remise');
    // Drain outlets sit between the parking bays and across the threshold.
    for (const z of [-2.45, .65]) {
      drainGrate(box, { x: .20, z, y: .006, width: .31, length: 2.86, alongZ: false, metal: M.plate, recess: M.black, low });
    }
    drainGrate(box, { x: 7.65, z: 0, y: .006, width: .30, length: 4.58, alongZ: true, metal: M.plate, recess: M.black, low });
    // Suspension connects the existing inboard tracks to the bay's steelwork.
    for (const x of [3.80, 5.37]) {
      for (const z of [-2.68, 2.68]) {
        pipe(M.plate, [x, 4.53, z], [x, 5.91, z], .036);
        box(M.plate, [.23, .09, .21], [x, 4.55, z], .009);
      }
      pipe(M.steel, [x, 5.91, -2.76], [x, 5.91, 2.76], .05);
      pipe(M.plate, [x, 5.91, 0], [x, 7.09, 0], .029);
    }
    // Aisle markings sit above the concrete by 4 mm. Small breaks read as worn paint.
    for (const bay of [-7.42, -2.47, 2.45, 6.43]) {
      for (const [x, length] of [[-5.90, 1.25], [-3.33, 2.15], [.38, 2.72], [3.70, 1.27]]) {
        box(M.floorStripe, [length, .004, .093], [x, .008, bay]);
      }
    }
    for (const [x, z] of [[4.18, -6.84], [4.18, 6.96]]) {
      for (let i = 0; i < 4; i++) box(M.floorStripe, [.46, .004, .086], [x, .009, z + i * .19], 0, [0, -.59, 0]);
    }
    stats.bayDrains = 3;
  }

  const handlers = {
    generator, 'day-tank': tank, 'fuel-tank': tank, switchboard, console: consoleDesk,
    'workbench': bayWorkbench, 'terminal-desk': registryDesk, stack: archiveStack, cabinet: specimenCabinet, planter: plantContainer, bed: plantContainer
  };
  return {
    dress(o) {
      if (!Object.hasOwn(handlers, o.kind) || (o.kind === 'cabinet' && !(o.surface === 'wood' && o.hx === 4))) return false;
      handlers[o.kind](o);
      stats.props++;
      return true;
    },
    finish() {
      bayServices();
      for (const [room, batch] of rooms) {
        const isBench=room==='etabli-hangar';
        const meshes = batch.build(isBench?workbenchFallback:root, { name: `M01 / équipements / ${room}` });
        stats.meshes += meshes.length;
        const tris=meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0);
        stats.triangles+=tris;
        if(isBench){stats.benchTriangles=tris;stats.benchMeshes=meshes.length;}
        for (const { geometry } of batch.items) geometry.dispose();
        batch.items.length = 0;
      }
    },
    update(dt, powered) {
      if (powered) for (const fan of fans) fan.rotation.x += 14 * dt;
    },
    stats
  };
}
