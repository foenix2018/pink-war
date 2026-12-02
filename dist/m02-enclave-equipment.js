import { Assembly, bevelBox, limb, matrix } from './geo.js';
import { createModernSwitch } from './modern-switch.js';

export const isTreatmentTable = o => o.kind === 'desk' && o.architectureC && o.interiorZone === 'dispensaire';

export function createM02EnclaveEquipment(T, root, { M, low, sign, signTex }) {
  const batches = new Map(), indicators = [];
  const stats = { filters: 0, treatmentTables: 0, batteryBanks: 0, containers: 0, dockConsoles: 0, meshes: 0, triangles: 0 };
  let dockControl;

  function at(o, room) {
    if (!batches.has(room)) batches.set(room, new Assembly());
    const batch = batches.get(room);
    const place = ([x, y, z]) => [o.x + x, (o.y || 0) + y, o.z + z];
    function add(g, m, p, r) {
      batch.add(g, m, p && matrix(place(p), r || undefined), !low);
      g.dispose();
    }
    function box(m, size, p, edge = 0, rotation) {
      const g = edge && (!low || edge >= .018)
        ? bevelBox(...size, Math.min(edge, Math.min(...size) * .24), 1) : new T.BoxGeometry(...size);
      const tile = m.userData.tile;
      if (tile) {
        const uv = g.attributes.uv;
        const axes = [[2, 1], [2, 1], [0, 2], [0, 2], [0, 1], [0, 1]];
        for (let i = 0; i < uv.count; i++) {
          const [u, v] = axes[Math.floor(i * 6 / uv.count)];
          uv.setXY(i, uv.getX(i) * size[u] / tile, uv.getY(i) * size[v] / tile);
        }
      }
      add(g, m, p, rotation);
    }
    function pipe(m, from, to, radius, end = radius) {
      add(limb(place(from), place(to), radius, end, low ? 8 : 14), m);
    }
    function cylinder(m, rt, rb, height, p, rotation, segments = low ? 12 : 20) {
      add(new T.CylinderGeometry(rt, rb, height, segments), m, p, rotation);
    }
    function ring(m, radius, wall, p, rot) {
      add(new T.TorusGeometry(radius, wall, 5, low ? 14 : 24), m, p, rot);
    }
    function label(rows, p, angle, width, height, palette) {
      sign(signTex(rows, { w: 256, h: 128, ...palette }), ...place(p), angle, width, height);
    }
    function diode(p) {
      const light = new T.Mesh(new T.BoxGeometry(.021, .026, .036), M.dark);
      light.position.set(...place(p));
      root.add(light);
      indicators.push(light);
      stats.meshes++;
      stats.triangles += 12;
    }
    return { box, pipe, cylinder, ring, label, diode };
  }

  function waterFilter(o) {
    const { box, pipe, cylinder, ring, label } = at(o, 'marche');
    // The vessel and service manifold share a skid. The gravity outlet remains
    // usable before the player brings the separate radio circuit back online.
    for (const z of [-.78, .78]) box(M.dark, [2.07, .15, .15], [0, .083, z], .018);
    for (const x of [-.46, .67]) for (const z of [-.49, .49]) {
      box(M.plate, [.17, .49, .145], [x, .365, z], .015);
      box(M.dark, [.27, .075, .22], [x, .168, z], .007);
    }
    const tankX = .16, radius = .72;
    cylinder(M.filterPaint, radius, radius, 1.26, [tankX, 1.25, 0], null, low ? 20 : 32);
    cylinder(M.filterPaint, .59, radius, .24, [tankX, 2.00, 0], null, low ? 20 : 32);
    cylinder(M.filterPaint, radius, .56, .24, [tankX, .50, 0], null, low ? 20 : 32);
    for (const y of [.61, 1.87]) ring(M.plate, radius+.004, .026, [tankX, y, 0], [Math.PI/2,0,0]);
    cylinder(M.plate, .20, .23, .10, [tankX, 2.16, 0]);
    cylinder(M.dark, .155, .155, .082, [tankX, 2.25, 0], null, 8);
    // Replaced twin cartridges, transparent gauge face and an identifiable outlet.
    for (const z of [-.43, .43]) {
      cylinder(M.plate, .129, .12, .65, [-.83, .88, z]);
      cylinder(M.dark, .157, .157, .11, [-.83, 1.245, z], null, 10);
      cylinder(M.dark, .145, .145, .075, [-.83, .543, z], null, 10);
      box(M.dark, [.32,.047,.28], [-.80,.46,z]);
      pipe(M.steel, [-.83,1.29,z], [-.83,1.49,z], .045);
      pipe(M.steel, [-.83,1.49,z], [-.42,1.49,z], .045);
    }
    // The sight glass is recessed against the tank and surrounded by a frame.
    box(M.dark, [.06,.58,.133], [-.576,1.36,-.13], .009);
    box(M.white, [.015,.37,.036], [-.613,1.38,-.155], .004);
    box(M.filterPaint, [.022,.24,.028], [-.624,1.34,-.114], .003);
    for (const y of [1.25,1.37,1.49]) box(M.steel, [.020,.009,.025], [-.626,y,-.075]);
    pipe(M.plate, [-.63,1.08,.30], [-.97,1.08,.30], .040);
    pipe(M.steel, [-.97,1.08,.30], [-.97,.92,.30], .035);
    ring(M.helixRed, .115, .017, [-.91,1.22,.30], [0,Math.PI/2,0]);
    pipe(M.helixRed, [-.91,1.12,.30], [-.91,1.32,.30], .016);
    // Drip catch tray stays inside the machine footprint.
    box(M.plate, [.41,.055,.60], [-.86,.40,.29], .012);
    for (let i=0;i<5;i++) box(M.dark, [.27,.009,.029], [-.867,.434,.11+i*.09]);
    for (const z of [-.039,.459]) box(M.plate,[.18,.038,.065],[-.52,1.66,z],.006);
    box(M.dark, [.052,.254,.71], [-.58,1.70,.21], .012);
    label(['EAU POTABLE', 'FILTRE RÉPARÉ · 07'], [-.609,1.70,.21], -Math.PI/2, .66, .21, {bg:'#2a5660',fg:'#e6e5cf'});
    stats.filters++;
  }

  function treatmentTable(o) {
    const { box, pipe, cylinder } = at(o, 'dispensaire');
    const h = o.height;
    box(M.plate, [1.36,.063,.66], [0,h-.032,0], .022);
    for (const x of [-.58,.58]) for (const z of [-.25,.25]) {
      cylinder(M.black,.053,.053,.041,[x,.066,z],[Math.PI/2,0,0]);
      cylinder(M.steel,.025,.025,.047,[x,.066,z],[Math.PI/2,0,0],8);
      pipe(M.steel,[x,.09,z],[x,h-.055,z],.021);
    }
    box(M.plate,[1.20,.036,.55],[0,.25,0],.008);
    for (const z of [-.254,.254]) pipe(M.steel,[-.60,.304,z],[.60,.304,z],.012);
    box(M.sheet,[.35,.107,.38],[-.28,.323,0],.013);
    box(M.paintedMetal,[.37,.14,.34],[.28,.338,0],.011);
    box(M.dark,[.64,.152,.56],[-.26,h-.138,0],.016);
    box(M.white,[.61,.112,.042],[-.26,h-.138,.293],.009);
    pipe(M.steel,[-.43,h-.122,.328],[-.1,h-.122,.328],.012);
    // Separate tray rim, cotton roll, sterile case and a pair of instruments.
    box(M.steel,[.55,.014,.375],[-.34,h+.012,.04],.010);
    for (const z of [-.158,.235]) box(M.steel,[.55,.030,.020],[-.34,h+.024,z],.004);
    for (const x of [-.61,-.07]) box(M.steel,[.018,.029,.38],[x,h+.024,.04]);
    cylinder(M.sheet,.066,.066,.14,[-.45,h+.084,-.025],[Math.PI/2,0,0]);
    for (const x of [-.31,-.20]) pipe(M.steel,[x,h+.032,-.052],[x-.025,h+.036,.16],.011);
    box(M.sheet,[.24,.032,.22],[.22,h+.023,.11],.008);
    cylinder(M.white,.043,.061,.18,[.48,h+.095,-.112],null,12);
    cylinder(M.black,.042,.042,.033,[.48,h+.20,-.112],null,10);
    stats.treatmentTables++;
  }

  function batteryBank(o) {
    const { box, pipe, cylinder, label, diode } = at(o, 'radio');
    for (const z of [-.51,.51]) {
      box(M.plate,[1.53,.10,.094],[0,.064,z],.010);
      for (const x of [-.70,.70]) box(M.plate,[.065,1.02,.063],[x,.559,z],.008);
    }
    for (const y of [.27,.66,.987]) box(M.plate,[1.43,.044,1.08],[0,y,0],.011);
    box(M.dark,[.042,.92,1.07],[-.72,.58,0],.008);
    for (const y of [.29,.68]) for (const z of [-.275,.275]) {
      box(M.filterPaint,[1.34,.275,.48],[-.018,y+.138,z],.019);
      box(M.dark,[.028,.218,.446],[.663,y+.154,z],.009);
      for (const u of [-.142,.142]) cylinder(u<0?M.black:M.helixRed,.036,.036,.026,[.693,y+.202,z+u],[0,0,Math.PI/2],10);
      box(M.paper,[.014,.056,.121],[.686,y+.107,z]);
      box(M.steel,[.023,.040,.077],[.688,y+.061,z],.003);
    }
    // Strain relieved leads run in front of the packs and up to the breaker.
    for (const z of [-.418,.418]) {
      const m = z < 0 ? M.black : M.helixRed;
      pipe(m,[.718,.48,z],[.735,.56,z],.018);
      pipe(m,[.735,.56,z],[.733,.813,z],.018);
      pipe(m,[.733,.813,z],[.709,.966,z*.6],.018);
    }
    box(M.plate,[.144,.25,.39],[.695,.91,-.218],.018);
    box(M.dark,[.043,.204,.33],[.772,.91,-.218],.010);
    box(M.dark,[.031,.112,.25],[.737,.93,.229],.009);
    diode([.756,.94,.229]);
    label(['BATTERIES 48 V', 'LIAISON RADIO'], [.751,.89,.242], Math.PI/2,.21,.088,{bg:'#303936',fg:'#d5c29c'});
    stats.batteryBanks++;
  }

  function container(o) {
    const { box, pipe, cylinder, label } = at(o, 'quai');
    const { hx, hz, height:h } = o;
    box(M.dark,[2*hx-.14,.14,2*hz-.13],[0,.145,0],.017);
    box(M.rust,[2*hx-.12,.082,2*hz-.13],[0,h-.07,0],.012);
    for (const x of [-hx+.06,hx-.06]) {
      box(M.rust,[.052,h-.28,2*hz-.15],[x,h*.53,0]);
      for (let i=0;i<18;i++) box(M.rust,[.047,h-.29,.085],[x*1.025,h*.53,-hz+.16+i*.26],.005);
      for (const y of [.18,h-.115]) box(M.plate,[.095,.11,2*hz-.04],[x,y,0],.012);
      for (const z of [-hz+.059,hz-.059]) {
        box(M.plate,[.115,h-.06,.117],[x,h*.5,z],.015);
        for (const y of [.119,h-.108]) box(M.dark,[.153,.195,.152],[x,y,z],.011);
      }
    }
    box(M.rust,[2*hx-.16,h-.24,.075],[0,h*.53,hz-.075],.018);
    const face=-hz+.064;
    for (const side of [-1,1]) {
      box(M.rust,[hx-.08,h-.255,.074],[side*(hx*.5-.003),h*.53,face],.022);
      box(M.dark,[.028,h-.265,.013],[side*.019,h*.53,face-.044]);
      for (const yy of [.40,1.41,2.36]) {
        box(M.plate,[.223,.081,.059],[side*1.24,yy,face-.038],.008);
        cylinder(M.steel,.037,.037,.134,[side*1.28,yy,face-.072],null,10);
      }
      for (const x of [side*.28,side*.97]) {
        pipe(M.steel,[x,.26,face-.069],[x,h-.23,face-.069],.024);
        for (const y of [.34,1.15,2.42]) box(M.dark,[.082,.07,.032],[x,y,face-.069],.006);
        pipe(M.plate,[x,1.14,face-.087],[x+side*.17,1.08,face-.087],.015);
      }
    }
    // Vent slots are recessed in bent steel frames. A restrained light remains
    // visible behind the grille, matching the captive voices in the chapter.
    for (const z of [-1.08,1.08]) {
      box(M.plate,[.025,.26,.47],[-hx-.004,h-.48,z],.009);
      box(M.black,[.018,.168,.35],[-hx-.017,h-.48,z],.004);
      for (let i=0;i<3;i++) {
        box(M.amber,[.002,.015,.275],[-hx-.028,h-.528+i*.047,z]);
        box(M.dark,[.023,.019,.356],[-hx-.029,h-.501+i*.047,z],.003);
      }
    }
    box(M.plate,[.018,.394,.85],[-hx-.011,1.89,0],.009);
    label(['C-3 · CONVOI 03','HELIX / CHARGEMENT'], [-hx-.025,1.89,0], -Math.PI/2,.78,.34,{bg:'#d4cabb',fg:'#78262b'});
    stats.containers++;
  }

  function dockConsole(o) {
    const { box, pipe, cylinder, label } = at(o, 'quai');
    const tilted = [0, 0, .52];
    box(M.helixBlack, [.93,.08,.91], [0,.047,0], .026);
    box(M.plate, [.43,.76,.53], [.10,.44,0], .044);
    box(M.paintedMetal, [.060,.43,.43], [-.137,.47,0], .012);
    for (const z of [-.32,.32]) {
      pipe(M.steel,[.27,.13,z],[.26,.68,z],.043);
      pipe(M.steel,[.26,.68,z],[.065,.89,z],.043);
      pipe(M.helixBlack,[.29,.14,z],[.48,.117,z],.036);
      for (const x of [-.35,.35]) cylinder(M.steel,.036,.036,.022,[x,.098,z],null,6);
      box(M.dark,[.33,.16,.075],[.13,.77,z],.016);
    }
    box(M.helixBlack,[.65,.18,.72],[-.10,.88,0],.039,tilted);
    box(M.helixWhite,[.57,.087,.66],[-.157,.946,0],.018,tilted);
    for (const z of [-.29,.29]) {
      pipe(M.steel,[-.302,.82,z],[-.34,.87,z],.025);
      pipe(M.steel,[-.34,.87,z],[-.18,1.10,z],.025);
      pipe(M.steel,[-.18,1.10,z],[-.103,1.08,z],.025);
    }
    for (const y of [.40,.45,.50,.55]) box(M.dark,[.018,.021,.24],[-.171,y,.015],.003);
    for (const z of [-.17,.17]) cylinder(M.steel,.018,.018,.018,[-.178,.642,z],[0,0,Math.PI/2],6);
    box(M.plate,[.034,.112,.29],[-.185,.29,0],.007);
    label(['HELIX · QUAI C-3','SECTIONNEMENT LOCAL'],[-.207,.29,0],-Math.PI/2,.27,.10,{bg:'#d1c5a6',fg:'#512d29'});

    const face = new T.Group();
    face.name = 'M02 / pupitre de sécurité du quai';
    face.position.set(o.x-.285,(o.y||0)+.941,o.z);
    face.rotation.set(-.52,-Math.PI/2,0,'YXZ');
    root.add(face);
    dockControl = createModernSwitch(T,face,{
      scale:.58, variant:'touch', id:'commande-quai', label:'PORTE DU CONVOI',
      onLabel:'VERROUILLAGE LANCÉ', offLabel:'BLOQUER LA PORTE',
      materials:{metal:M.steel,paint:M.helixBlack,dark:M.dark}, low,
    });
    dockControl.setState(false,{available:false});
    stats.dockConsoles++;
  }

  return {
    dress(o) {
      if (isTreatmentTable(o)) treatmentTable(o);
      else if (o.kind === 'tank') waterFilter(o);
      else if (o.kind === 'batteries') batteryBank(o);
      else if (o.kind === 'container') container(o);
      else if (o.kind === 'control-post') dockConsole(o);
      else return false;
      return true;
    },
    get dockControl() { return dockControl; },
    finish() {
      for (const [room, batch] of batches) {
        const meshes = batch.build(root, { name: `M02 / équipements / ${room}` });
        stats.meshes += meshes.length;
        stats.triangles += meshes.reduce((n, m) => n + m.geometry.attributes.position.count / 3, 0);
        for (const { geometry } of batch.items) geometry.dispose();
        batch.items.length = 0;
      }
    },
    setPower(active) {
      for (const indicator of indicators) indicator.material = active ? M.green : M.dark;
    },
    stats
  };
}
