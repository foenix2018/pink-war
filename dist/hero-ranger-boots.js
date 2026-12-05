import * as T from './vendor/three.webgpu.min.js';

// Rangers of the Shadow Unit armour (GHJU and LYLU), built procedurally in the frame of the right boot anchor of
// personnage-shadow-concept.js: x towards the outside of the right foot, y up, toes towards −z, origin 9 cm in front of
// the ankle joint (which sits at y = +0.006, z = +0.090). The left boot is the exact mirror. Units: rig metres (the hero's
// root is then scaled by ≈ 0.915).
//
// A real combat boot rather than a shell over the undersuit foot (whose own foot is hidden, see footTriangleFilter):
//  · black rubber outsole with toe spring, side groove, chevron lugs at the forefoot and a horseshoe heel block,
//    the shank left smooth; a ribbed, stitched welt between sole and upper;
//  · leather upper lofted from the welt to the eyestays and the padded collar (≈ 19 cm shaft), gusseted tongue;
//  · three speed hooks per side above four eyelets, crossed laces and a bow; webbing pull tab at the back;
//  · an armour ankle guard on the outer side (armour finish of the current outfit) with its accent line.
// The whole boot is ONE material (one draw call per hero): an atlas painted from the boot's own geometry carries the
// leather pieces sewn on the upper (toe cap, quarters over the vamp, heel counter, back stay, eyestay facings) with
// their edges and double stitching, the eyelets, the flex creases of the vamp and ankle, the pebbled grain, the dust
// near the sole, the rubber, the laces and the black-oxide hooks (colour + roughness/metalness/height).
// The lug tips stay on the former contact plane (y = −0.096): feet flat, the hero stands as high as before. When the
// foot is tilted, the rounded sole edges replace the old box corners (≈ 1.4 cm lower in the inspection pose).

export const RANGER = Object.freeze({
  ground: -.096,    // tips of the lugs = foot contact plane
  sole: -.0915,     // outsole face between the lugs
  lug: .0045,
  collar: .087,     // top of the padded collar (≈ 9 cm above the ankle joint)
  ankle: Object.freeze([0, .006, .090])
});
// Atlas rows (512 × 512). Every band spans the full width, so u may wrap (RepeatWrapping in u, clamped in v).
export const RANGER_ATLAS = Object.freeze({ size: 512, upper: Object.freeze([0, 336]), plain: Object.freeze([336, 384]),
  rubber: Object.freeze([384, 448]), lace: Object.freeze([448, 480]), metal: Object.freeze([480, 512]) });
const AT = RANGER_ATLAS, UP0 = 4, UP1 = 332;            // rows painted from the upper (margins against the other bands)
const SOLE_ROWS = [390, 393, 398, 401, 404, 410, 418, 429];   // rubber rows of the sole rings, bottom to welt ledge
const TREAD = [433, 439], WORN_TIP = 444;                  // rubber rows of the tread face, and of the worn lug tips

const clamp01 = x => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a, b, t) => a + (b - a) * t;

// Plan view of the outsole (x, z), right boot: toe tip first, then the outer side, the heel and the inner side
// (narrower arch, big-toe joint towards −x).
const SOLE_PLAN = [[-.004, -.151], [.017, -.148], [.036, -.137], [.050, -.117], [.059, -.090], [.061, -.062], [.058, -.032],
  [.051, -.002], [.046, .028], [.047, .058], [.050, .090], [.050, .118], [.045, .142], [.033, .159], [.014, .168], [-.006, .170],
  [-.026, .165], [-.040, .151], [-.047, .128], [-.047, .098], [-.042, .066], [-.037, .036], [-.041, .004], [-.050, -.028],
  [-.056, -.060], [-.057, -.092], [-.049, -.120], [-.031, -.142]];
// Front centre line of the upper (z, y): toe box, vamp, instep, then up the front of the shaft to the collar.
const RIDGE = [[-.127, -.035], [-.106, -.030], [-.082, -.027], [-.060, -.023], [-.040, -.016], [-.020, -.005], [-.002, .012],
  [.012, .034], [.019, .058], [.022, .078], [.0237, .0949]];
const COLLAR = Object.freeze({ x: -.003, z: .090, ax: .056, az: .068 });
const GAP = .0115;                       // half width of the lacing opening

const spring = z => { const s = clamp01((-.058 - z) / .094); return .0135 * s * s; };
const heelRise = z => .0055 * smooth(-.03, .07, z);
const yBottom = z => RANGER.sole + spring(z);
const ySoleTop = z => -.0775 + spring(z) + heelRise(z);
const yWelt = z => -.0718 + spring(z) + heelRise(z);

function resampleClosed(ctrl, n) {
  const curve = new T.CatmullRomCurve3(ctrl.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal');
  return curve.getSpacedPoints(n).slice(0, n).map(p => [p.x, p.z]);
}
function loopNormals(loop) {   // outward unit normals of a closed plan loop
  const n = loop.length, cx = loop.reduce((s, p) => s + p[0], 0) / n, cz = loop.reduce((s, p) => s + p[1], 0) / n;
  let far = 0; for (let i = 1; i < n; i++) if (Math.hypot(loop[i][0] - cx, loop[i][1] - cz) > Math.hypot(loop[far][0] - cx, loop[far][1] - cz)) far = i;
  const raw = loop.map((p, i) => { const a = loop[(i + n - 1) % n], b = loop[(i + 1) % n], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1; return [tz / l, -tx / l]; });
  const sign = Math.sign(raw[far][0] * (loop[far][0] - cx) + raw[far][1] * (loop[far][1] - cz)) || 1;
  return raw.map(([x, z]) => [x * sign, z * sign]);
}
const offsetLoop = (loop, normals, d) => loop.map((p, i) => [p[0] + normals[i][0] * d, p[1] + normals[i][1] * d]);
function spanAt(loop, z) {     // x range of a closed loop on the line of constant z
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < loop.length; i++) {
    const a = loop[i], b = loop[(i + 1) % loop.length];
    if ((a[1] - z) * (b[1] - z) > 0 || a[1] === b[1]) continue;
    const x = lerp(a[0], b[0], (z - a[1]) / (b[1] - a[1])); lo = Math.min(lo, x); hi = Math.max(hi, x);
  }
  return [lo, hi];
}

// Closed resampling denser where `weight` is larger (the instep, so that the lacing edge gets more columns).
function resampleWeighted(ctrl, n, weight) {
  const m = 720, curve = new T.CatmullRomCurve3(ctrl.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal');
  const fine = curve.getSpacedPoints(m).slice(0, m), acc = [0];
  for (let i = 1; i <= m; i++) { const a = fine[i - 1], b = fine[i % m]; acc.push(acc[i - 1] + a.distanceTo(b) * weight((a.z + b.z) / 2)); }
  const out = []; let j = 0;
  for (let k = 0; k < n; k++) {
    const target = acc[m] * k / n; while (acc[j + 1] < target) j++;
    const f = (target - acc[j]) / (acc[j + 1] - acc[j] || 1), a = fine[j], b = fine[(j + 1) % m]; out.push([lerp(a.x, b.x, f), lerp(a.z, b.z, f)]);
  }
  return out;
}
const bandV = (band, f, margin = 3) => (band[0] + margin + clamp01(f) * (band[1] - band[0] - 2 * margin)) / AT.size;

// Geometry accumulator: positions, uvs, triangles; smooth normals welded by position (seams and fold lines included).
class Mesh {
  constructor() { this.p = []; this.uv = []; this.ix = []; }
  v(x, y, z, u = 0, w = 0) { this.p.push(x, y, z); this.uv.push(u, w); return this.p.length / 3 - 1; }
  tri(a, b, c) { this.ix.push(a, b, c); }
  quad(a, b, c, d) { this.ix.push(a, b, c, a, c, d); }
  // rows[k] = closed loop of n points, lofted along k; the seam column is duplicated so that u runs 0 … 1 around it.
  ring(rows, vOf, start = 0, flip = false) {
    const base = this.p.length / 3, n = rows[0].length;
    rows.forEach((r, k) => { for (let j = 0; j <= n; j++) { const q = r[(start + j) % n]; this.v(q[0], q[1], q[2], j / n, vOf(k)); } });
    for (let k = 0; k < rows.length - 1; k++) for (let j = 0; j < n; j++) {
      const a = base + k * (n + 1) + j, b = a + 1, c = a + n + 2, d = a + n + 1;
      flip ? this.quad(a, d, c, b) : this.quad(a, b, c, d);
    }
    return base;
  }
  sheet(rows, uvOf, flip = false) {   // open grid, explicit uv
    const base = this.p.length / 3, n = rows[0].length;
    rows.forEach((r, k) => r.forEach((q, i) => this.v(q[0], q[1], q[2], ...uvOf(k, i))));
    for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < n - 1; i++) {
      const a = base + k * n + i, b = a + 1, c = a + n + 1, d = a + n;
      flip ? this.quad(a, d, c, b) : this.quad(a, b, c, d);
    }
    return base;
  }
  geometry() {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.ix); weldedNormals(g); return g;
  }
}
function weldedNormals(g) {
  const p = g.attributes.position, ix = g.index.array, key = i => Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4);
  const acc = new Map(), keys = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i < p.count; i++) keys.push(key(i));
  for (let t = 0; t < ix.length; t += 3) {
    a.fromBufferAttribute(p, ix[t]); b.fromBufferAttribute(p, ix[t + 1]); c.fromBufferAttribute(p, ix[t + 2]);
    const n = b.clone().sub(a).cross(c.clone().sub(a));   // area weighted
    for (let k = 0; k < 3; k++) { const s = keys[ix[t + k]]; if (!acc.has(s)) acc.set(s, new T.Vector3()); acc.get(s).add(n); }
  }
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const n = acc.get(keys[i]).clone().normalize(); out.set([n.x, n.y, n.z], i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(out, 3));
}
// Tube mapped on an atlas band: u along the tube (1 unit = `period` metres, wraps), v once around it.
function tube(points, r, radial, segments, band, period = .33, closed = false) {
  const curve = new T.CatmullRomCurve3(points.map(q => new T.Vector3(...q)), closed, 'centripetal');
  const g = new T.TubeGeometry(curve, segments, r, radial, closed), uv = g.attributes.uv, length = curve.getLength();
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * length / period, bandV(band, uv.getY(i)));
  return g;
}
function bandUV(g, band, f = .5) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .1, bandV(band, f)); return g; }
function place(geometry, position, normal, up = [0, 1, 0]) {   // orient +z of a local geometry along normal
  const z = new T.Vector3(...normal).normalize(), x = new T.Vector3(...up).cross(z).normalize(), y = z.clone().cross(x);
  return geometry.applyMatrix4(new T.Matrix4().makeBasis(x, y, z).setPosition(...position));
}

let built = null;
export function buildRangerBoot() {
  if (built) return built;
  const parts = [], add = (role, name, geometry) => { parts.push({ role, name, geometry }); return geometry; };
  // ── Outsole and welt ───────────────────────────────────────────────────────────────────────────────────────────────
  const N0 = 36, sole = resampleClosed(SOLE_PLAN, N0), nSole = loopNormals(sole);
  const ring = (inset, y) => offsetLoop(sole, nSole, -inset).map(([x, z]) => [x, y(z), z]);
  const mid = z => (yBottom(z) + ySoleTop(z)) / 2;
  const wall = new Mesh();
  // Chamfered tread edge, side groove, top of the sole, welt face, welt ledge (it runs under the upper's base).
  wall.ring([ring(.0022, yBottom), ring(0, z => yBottom(z) + .0022), ring(0, z => mid(z) - .001), ring(.0012, mid), ring(0, z => mid(z) + .001),
    ring(0, ySoleTop), ring(.0004, yWelt), ring(.0075, yWelt)], k => (SOLE_ROWS[k] + .5) / AT.size, 0, true);
  const treadV = z => (TREAD[0] + clamp01((z + .16) / .34) * (TREAD[1] - TREAD[0])) / AT.size;
  // Flat tread face, toe spring included (triangulated plan of the chamfered bottom ring).
  const bottom = ring(.0022, yBottom), contour = bottom.map(([x, , z]) => new T.Vector2(x, z));
  const base = wall.p.length / 3; bottom.forEach(([x, y, z]) => wall.v(x, y, z, x / .1, treadV(z)));
  for (const [a, b, c] of T.ShapeUtils.triangulateShape(contour, [])) wall.tri(base + a, base + c, base + b);
  add('rubber', 'semelle et trépointe', wall.geometry());
  // Lugs: forefoot chevrons, smooth shank, horseshoe heel; perimeter lugs give the toothed profile seen from the side.
  const lugs = new Mesh(), inner = offsetLoop(sole, nSole, -.0065), lugQuads = [];
  const lugQuad = (x0, x1, z, depth, skew) => { if (x1 - x0 < .004) return; lugQuads.push([[x0, z + skew * x0], [x1, z + skew * x1], [x1, z + depth + skew * x1], [x0, z + depth + skew * x0]]); };
  for (let z = -.130; z <= .004; z += .0193) {
    const [lo, hi] = spanAt(inner, z + .004);
    lugQuad(.0035, Math.min(.033, hi - .009), z, .0085, .24); lugQuad(Math.max(-.033, lo + .009), -.0035, z, .0085, -.24);
    const [lo2, hi2] = spanAt(inner, z + .0135);
    if (z + .0135 < .006) { lugQuad(Math.max(.038, hi2 - .016), hi2, z + .0105, .0072, .1); lugQuad(lo2, Math.min(-.038, lo2 + .016), z + .0105, .0072, -.1); }
  }
  for (let z = .078; z <= .158; z += .0185) {
    const [lo, hi] = spanAt(inner, z + .0045);
    lugQuad(.0035, Math.min(.027, hi - .015), z, .009, 0); lugQuad(Math.max(-.027, lo + .015), -.0035, z, .009, 0);
    lugQuad(Math.max(.031, hi - .017), hi, z, .009, 0); lugQuad(lo, Math.min(-.031, lo + .017), z, .009, 0);
  }
  const tips = [];
  for (const q of lugQuads) {
    const zc = q.reduce((s, c) => s + c[1], 0) / 4, xc = q.reduce((s, c) => s + c[0], 0) / 4, top = yBottom(zc) + .0008, foot = yBottom(zc) - RANGER.lug;
    const tip = q.map(([x, z]) => [x + (xc - x) * .18, foot, z + (zc - z) * .18]);
    const b0 = lugs.p.length / 3; q.forEach(([x, z]) => lugs.v(x, top, z, x / .1, treadV(z))); tip.forEach(([x, y, z]) => lugs.v(x, y, z, x / .1, (WORN_TIP + .5) / AT.size)); tips.push(...tip);
    for (let i = 0; i < 4; i++) lugs.quad(b0 + i, b0 + 4 + i, b0 + 4 + (i + 1) % 4, b0 + (i + 1) % 4);
    lugs.quad(b0 + 4, b0 + 7, b0 + 6, b0 + 5);
  }
  add('rubber', 'crampons', lugs.geometry());

  // ── Upper: meridians from the welt to the eyestays / collar ────────────────────────────────────────────────────────
  // Columns are denser along the instep, where they carry the lacing edge.
  const N = 42, K = 11, half = N / 2;
  const plan = resampleWeighted(SOLE_PLAN, N, z => 1 + 1.25 * smooth(-.085, -.062, z) * (1 - smooth(-.006, .016, z)));
  const nPlan = loopNormals(plan), last = offsetLoop(plan, nPlan, -.0058);
  const ridge = new T.CatmullRomCurve3(RIDGE.map(([z, y]) => new T.Vector3(0, y, z)), false, 'centripetal');
  const theta0 = side => Math.asin((side * (GAP + .0005) - COLLAR.x) / COLLAR.ax);
  const collarAt = th => [COLLAR.x + COLLAR.ax * Math.sin(th), .091 + .004 * Math.cos(th), COLLAR.z - COLLAR.az * Math.cos(th)];
  const gap = z => GAP * smooth(-.066, -.052, z);
  // Top boundary of one half (side = +1 outer, −1 inner): eyestay edge along the ridge, then the collar to the back.
  function topLine(side) {
    const t0 = theta0(side), start = collarAt(side > 0 ? t0 : 2 * Math.PI + t0), pts = [];
    ridge.getSpacedPoints(26).forEach((q, j) => { const w = smooth(.88, 1, j / 26);
      pts.push({ q: [lerp(side * gap(q.z), start[0], w), lerp(q.y, start[1], w), lerp(q.z, start[2], w)], kind: 'eyestay' }); });
    for (let j = 1; j <= 34; j++) { const th = side > 0 ? lerp(t0, Math.PI, j / 34) : lerp(2 * Math.PI + t0, Math.PI, j / 34); pts.push({ q: collarAt(th), kind: 'collar' }); }
    let s = 0; pts.forEach((p, j) => { if (j) s += Math.hypot(...p.q.map((v, k) => v - pts[j - 1].q[k])); p.s = s; });
    pts.forEach(p => p.u = p.s / s); return pts;
  }
  const tops = { 1: topLine(1), [-1]: topLine(-1) };
  const at = (line, u) => { let j = 1; while (j < line.length - 1 && line[j].u < u) j++; const a = line[j - 1], b = line[j], t = clamp01((u - a.u) / (b.u - a.u || 1)); return a.q.map((v, k) => lerp(v, b.q[k], t)); };
  const uOfZ = (line, z) => { for (let j = 1; j < line.length; j++) if (line[j].q[2] >= z) { const a = line[j - 1], b = line[j]; return lerp(a.u, b.u, clamp01((z - a.q[2]) / (b.q[2] - a.q[2] || 1))); } return 1; };
  const collarStart = line => line.find(p => p.kind === 'collar').u;
  // Base fraction along each half (by arc length from the toe tip).
  const baseLen = [0]; for (let i = 1; i <= N; i++) baseLen.push(baseLen[i - 1] + Math.hypot(last[i % N][0] - last[i - 1][0], last[i % N][1] - last[i - 1][1]));
  const fOf = i => i <= half ? baseLen[i] / baseLen[half] : (baseLen[N] - baseLen[i]) / (baseLen[N] - baseLen[half]);
  const fAtZ = (side, z) => { for (let j = 1; j <= half; j++) { const i = side > 0 ? j : N - j, prev = side > 0 ? j - 1 : (N - j + 1) % N; if (last[i][1] >= z) return lerp(fOf(prev), fOf(i), clamp01((z - last[prev][1]) / (last[i][1] - last[prev][1] || 1))); } return 1; };
  const columns = [], eyestay = [];
  for (let i = 0; i < N; i++) {
    const side = i <= half ? 1 : -1, line = tops[side], f = fOf(i);
    const fa = fAtZ(side, -.060), fb = fAtZ(side, -.004), ua = uOfZ(line, -.060), ub = collarStart(line);
    const u = f <= fa ? f / fa * ua : f <= fb ? ua + (f - fa) / (fb - fa) * (ub - ua) : ub + (f - fb) / (1 - fb) * (1 - ub);
    const [bx, bz] = last[i], A = [bx, yWelt(bz), bz], B = at(line, u), front = 1 - smooth(fa * .8, fb + .12, f);
    const [nx, nz] = nPlan[i], heel = smooth(.105, .15, bz), toe = smooth(-.07, -.11, bz), col = [];
    for (let k = 0; k <= K; k++) {
      const t = k / K, v = .55 * t + .45 * (1 - Math.cos(Math.PI * t)) / 2;
      const hb = lerp(v, 1 - Math.cos(v * Math.PI / 2), front), vb = lerp(v, Math.sin(v * Math.PI / 2), front);
      const bulge = .0034 * Math.sin(Math.PI * v) * (1 - .35 * front) + .0042 * heel * Math.sin(Math.PI * Math.min(1, v / .55)) * (v < .55 ? 1 : 0)
        - .0032 * heel * smooth(.5, .78, v) * (1 - smooth(.8, 1, v)) + .0025 * toe * Math.sin(Math.PI * v);
      col.push([lerp(A[0], B[0], hb) + nx * bulge, lerp(A[1], B[1], vb), lerp(A[2], B[2], hb) + nz * bulge]);
    }
    columns.push(col); eyestay.push(u > 1e-6 && u < ub - 1e-6 && B[2] > -.066);
  }
  const rows = []; for (let k = 0; k <= K; k++) rows.push(columns.map(c => c[k]));
  // Seam at the back of the heel (u = 0 = 1), under the back stay; v runs from the welt (row UP0) to the top (row UP1).
  const upper = new Mesh(); upper.ring(rows, k => (UP0 + k / K * (UP1 - UP0)) / AT.size, half, true);
  const upperGeometry = add('leather', 'tige', upper.geometry());
  const un = upperGeometry.attributes.normal, jOf = i => (i - half + N) % N;
  const normalAt = (k, i) => [un.getX(k * (N + 1) + jOf(i)), un.getY(k * (N + 1) + jOf(i)), un.getZ(k * (N + 1) + jOf(i))];

  // ── Tongue under the lacing gap ─────────────────────────────────────────────────────────────────────────────────────
  const ridgeNormal = t => { const d = ridge.getTangentAt(Math.min(1, Math.max(0, t))); return [0, d.z, -d.y].map((v, _, a) => v / Math.hypot(...a)); };
  const tAtZ = z => { for (let j = 0; j <= 200; j++) if (ridge.getPointAt(j / 200).z >= z) return j / 200; return 1; };
  const tRows = [], t0 = tAtZ(-.068);
  for (let j = 0; j <= 12; j++) {
    const t = lerp(t0, 1.10, j / 12), inside = Math.min(t, 1), q = ridge.getPointAt(inside), n = ridgeNormal(inside), d = ridge.getTangentAt(inside);
    const extra = Math.max(0, t - 1) * .11, cx = q.x + d.x * extra, cy = q.y + d.y * extra + (t > 1 ? .002 : 0), cz = q.z + d.z * extra;
    const w = .0172 * (t > 1 ? Math.sqrt(Math.max(0, 1 - ((t - 1) / .1) ** 2)) * .9 + .1 : 1), row = [];
    for (let a = -2; a <= 2; a++) { const x = a / 2, depth = -.0034 - .0042 * x * x; row.push([cx + x * w, cy + n[1] * depth, cz + n[2] * depth]); }
    tRows.push(row);
  }
  const tongue = new Mesh(); tongue.sheet(tRows, (k, i) => [k / 12 * .5, bandV(AT.plain, i / 4)], true);
  add('leather', 'languette', tongue.geometry());

  // Eyestay rolls and padded collar.
  const rolls = [];
  for (const side of [1, -1]) {
    const edge = tops[side].filter(p => p.kind === 'eyestay' && p.q[2] > -.058).map(p => p.q);
    const n = edge.map(q => ridgeNormal(tAtZ(q[2])));
    rolls.push(tube(edge.map((q, j) => [q[0] + side * .0006, q[1] + n[j][1] * .0008, q[2] + n[j][2] * .0008]), .0021, 3, 14, AT.plain));
  }
  const collarRing = []; for (let j = 0; j <= 40; j++) { const t0r = theta0(1), t1r = 2 * Math.PI + theta0(-1), q = collarAt(lerp(t0r, t1r, j / 40)); collarRing.push([q[0], q[1] + .0018, q[2]]); }
  rolls.push(tube(collarRing, .0052, 5, 28, AT.plain));
  add('leather', 'col rembourré', mergeAll(rolls));

  // ── Eyelets (painted grommets), speed hooks, laces, bow ───────────────────────────────────────────────────────────
  // Each lacing point sits 5.2 mm inside the eyestay edge, on the real surface of the upper.
  const sideCols = { 1: [...Array(half + 1).keys()], [-1]: [0, ...[...Array(half).keys()].map(j => N - 1 - j), half] };
  function onEyestay(side, t, inset = .0052) {
    const q = ridge.getPointAt(t), e = [side * gap(q.z), q.y, q.z], cols = sideCols[side];
    let best = null;
    for (let j = 1; j < cols.length; j++) {
      const a = rows[K][cols[j - 1]], b = rows[K][cols[j]], ab = b.map((v, c) => v - a[c]), l2 = ab.reduce((s, v) => s + v * v, 0) || 1;
      const f = clamp01(ab.reduce((s, v, c) => s + v * (e[c] - a[c]), 0) / l2), p = a.map((v, c) => v + ab[c] * f), d = Math.hypot(...p.map((v, c) => v - e[c]));
      if (!best || d < best.d) best = { d, i0: cols[j - 1], i1: cols[j], f };
    }
    const { i0, i1, f } = best, top = rows[K][i0].map((v, c) => lerp(v, rows[K][i1][c], f)), below = rows[K - 1][i0].map((v, c) => lerp(v, rows[K - 1][i1][c], f));
    const dir = below.map((v, c) => v - top[c]), l = Math.hypot(...dir), n0 = normalAt(K, i0), n1 = normalAt(K, i1), n = n0.map((v, c) => lerp(v, n1[c], f)), nl = Math.hypot(...n);
    return { surface: top.map((v, c) => v + dir[c] / l * inset), n: n.map(v => v / nl) };
  }
  const hardware = [], laces = [], holes = { 1: [], [-1]: [] }, eyelets = [];
  const eyeT = [-.050, -.036, -.021, -.006].map(tAtZ), hookT = [.33, .55, .76].map(f => lerp(tAtZ(.006), .985, f));
  for (const side of [1, -1]) for (const [list, hook] of [[eyeT, false], [hookT, true]]) for (const t of list) {
    const { surface, n } = onEyestay(side, t, hook ? .0058 : .0052), centre = surface.map((v, c) => v + n[c] * .0012);
    holes[side].push({ centre, n, hook });
    if (!hook) eyelets.push(surface);
    else {
      hardware.push(bandUV(place(new T.CylinderGeometry(.0011, .0013, .0045, 4, 1, true).rotateX(Math.PI / 2).translate(0, 0, .0022), surface, n), AT.metal));
      hardware.push(bandUV(place(new T.TorusGeometry(.0026, .001, 3, 4, Math.PI).rotateZ(Math.PI / 2).translate(0, .0018, .0046), surface, n, [0, 0, -1]), AT.metal));
    }
  }
  const lift = (a, b, h) => { const m = a.map((v, k) => (v + b[k]) / 2), t = tAtZ(m[2]), n = ridgeNormal(t); return [m[0], m[1] + n[1] * h, m[2] + n[2] * h]; };
  const L = holes[1], M = holes[-1], count = Math.min(L.length, M.length), lace = pts => laces.push(tube(pts, .0016, 3, 5, AT.lace, .11));
  lace([L[0].centre, lift(L[0].centre, M[0].centre, .0022), M[0].centre]);
  for (let j = 0; j < count - 1; j++) {
    lace([M[j].centre, lift(M[j].centre, L[j + 1].centre, .0026), L[j + 1].centre]);
    lace([L[j].centre, lift(L[j].centre, M[j + 1].centre, .0032), M[j + 1].centre]);
  }
  // Bow tied above the top hooks, tails hanging over the instep.
  const knotT = .985, kq = ridge.getPointAt(knotT), kn = ridgeNormal(knotT), knot = [0, kq.y + kn[1] * .006 + .004, kq.z + kn[2] * .006];
  const fw = [0, kn[1], kn[2]], up = ridge.getTangentAt(knotT);
  for (const side of [1, -1]) {
    const loop = [], c = [knot[0] + side * .0105, knot[1] + up.y * .003 + fw[1] * .0015, knot[2] + up.z * .003 + fw[2] * .0015];
    for (let j = 0; j <= 14; j++) { const a = Math.PI + j / 14 * Math.PI * 2, x = Math.cos(a) * .0105 * side, h = Math.sin(a) * .0068;
      loop.push([c[0] + x, c[1] + up.y * h, c[2] + up.z * h]); }
    laces.push(tube(loop, .0016, 3, 10, AT.lace, .11));
    laces.push(tube([knot, [knot[0] + side * .006, knot[1] - up.y * .012 + fw[1] * .002, knot[2] - up.z * .012 + fw[2] * .002],
      [knot[0] + side * .009, knot[1] - up.y * .027 + fw[1] * .003, knot[2] - up.z * .027 + fw[2] * .003]], .0016, 3, 5, AT.lace, .11));
  }
  laces.push(bandUV(place(new T.SphereGeometry(.0034, 6, 4), knot, fw), AT.lace));
  add('metal', 'crochets', mergeAll(hardware));
  add('lace', 'lacets', mergeAll(laces));
  // Webbing pull tab at the back of the collar.
  const back = collarAt(Math.PI), tab = [];
  for (let j = 0; j <= 12; j++) { const a = j / 12 * Math.PI; tab.push([back[0] + .0085 * Math.cos(a), back[1] + .002 + .015 * Math.sin(a), back[2] + .0045]); }
  add('lace', 'tirant', tube(tab, .0026, 3, 8, AT.lace, .11).scale(1, 1, .55).translate(0, 0, back[2] * .45));

  // ── Armour ankle guard on the outer side (armour finish of the outfit) and its accent line ────────────────────────
  let gi = 0, gk = Math.round(K * .62), best = Infinity;
  for (let i = 1; i < half; i++) { const d = Math.abs(rows[gk][i][2] - .086); if (d < best) { best = d; gi = i; } }
  const gc = rows[gk][gi], gn = normalAt(gk, gi), outline = [[-.021, -.017], [.019, -.019], [.025, .004], [.012, .021], [-.014, .020], [-.025, .002]];
  const plate = bevelledPlate(outline, .0045).translate(0, 0, .0016), accent = new T.BoxGeometry(.0018, .026, .0012).translate(.0105, .001, .0076);
  add('plate', 'protège-cheville', place(plate, gc, gn));
  add('light', 'liseré lumineux', place(accent, gc, gn));

  // Contact points for the locomotion (convex outline of the lug tips, sole rims, toe box and collar).
  const contact = [...hull2(tips).map(([x, y, z]) => new T.Vector3(x, y, z)),
    ...ring(.0022, yBottom).filter((_, i) => i % 2 === 0).map(q => new T.Vector3(...q)),
    ...ring(.0004, yWelt).filter((_, i) => i % 2 === 0).map(q => new T.Vector3(...q)),
    ...rows[K].filter((_, i) => i % 3 === 0).map(q => new T.Vector3(...q)),
    ...columns.filter((_, i) => i < 5 || i > N - 5).flatMap(c => c.filter((_, k) => k % 3 === 0)).map(q => new T.Vector3(...q))];
  // What the atlas painter needs: the upper's grid in atlas order (seam at the heel), per-column data, eyelets.
  const order = [...Array(N + 1).keys()].map(j => (half + j) % N);
  const surface = { N, K, rows: rows.map(r => order.map(i => r[i])), baseZ: order.map(i => last[i][1]), eyestay: order.map(i => eyestay[i]), eyelets };
  built = Object.freeze({ parts: Object.freeze(parts), contact: Object.freeze(contact), surface,
    triangles: parts.reduce((s, p) => s + (p.geometry.index ? p.geometry.index.count : p.geometry.attributes.position.count) / 3, 0) });
  return built;
}

function mergeAll(list) {
  const flat = list.map(g => (g.index ? g.toNonIndexed() : g));
  let n = 0; for (const g of flat) n += g.attributes.position.count;
  const p = new Float32Array(n * 3), no = new Float32Array(n * 3), uv = new Float32Array(n * 2); let at = 0;
  for (const g of flat) { p.set(g.attributes.position.array, at * 3); no.set(g.attributes.normal.array, at * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, at * 2); at += g.attributes.position.count; }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(p, 3)); out.setAttribute('normal', new T.BufferAttribute(no, 3)); out.setAttribute('uv', new T.BufferAttribute(uv, 2));
  return out;
}
// A hard plate with a bevelled rim and a raised field, facing +z (like the armour plates of the shell).
function bevelledPlate(outline, depth) {
  const n = outline.length, cx = outline.reduce((s, v) => s + v[0], 0) / n, cy = outline.reduce((s, v) => s + v[1], 0) / n, m = new Mesh();
  const rings = [[1, -.0015], [1, depth * .55], [.9, depth], [.55, depth]];
  const ids = rings.map(([s, z]) => outline.map(([x, y]) => m.v(cx + (x - cx) * s, cy + (y - cy) * s, z, x * 20, y * 20)));
  for (let r = 1; r < rings.length; r++) for (let i = 0; i < n; i++) m.quad(ids[r - 1][i], ids[r - 1][(i + 1) % n], ids[r][(i + 1) % n], ids[r][i]);
  const c = m.v(cx, cy, depth); for (let i = 0; i < n; i++) m.tri(ids[3][i], ids[3][(i + 1) % n], c);
  const geometry = m.geometry(); const flat = geometry.toNonIndexed(); flat.computeVertexNormals(); geometry.dispose(); return flat;
}
// Convex hull (x, z) of points, keeping their y.
function hull2(points) {
  const s = [...points].sort((a, b) => a[0] - b[0] || a[2] - b[2]), cross = (o, a, b) => (a[0] - o[0]) * (b[2] - o[2]) - (a[2] - o[2]) * (b[0] - o[0]);
  const lower = [], upper = [];
  for (const p of s) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
  for (const p of s.reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

// The rangers' atlas, painted once from the boot's own geometry and shared by every hero: colour (sRGB) and ORM
// (R = height for the bump, G = roughness, B = metalness).
let atlas = null;
export function rangerAtlas() {
  if (atlas) return atlas;
  const S = AT.size, color = new Uint8Array(S * S * 4), orm = new Uint8Array(S * S * 4);
  const hash = (x, y) => { let n = Math.imul(x * 73856093 ^ y * 19349663, 2654435761); n ^= n >>> 15; return ((Math.imul(n, 2246822519) >>> 0) % 10000) / 10000; };
  const put = (s, t, rgb, h, rough, metal = 0) => {
    const i = (t * S + s) * 4;
    color[i] = rgb[0] + .5; color[i + 1] = rgb[1] + .5; color[i + 2] = rgb[2] + .5; color[i + 3] = 255;   // Uint8Array truncates
    orm[i] = clamp01(h) * 255 + .5; orm[i + 1] = clamp01(rough) * 255 + .5; orm[i + 2] = clamp01(metal) * 255 + .5; orm[i + 3] = 255;
  };
  // Pebbled grain (Worley): 1 on a pebble, 0 in the crevice between two pebbles. Jitter lattice precomputed (256 × 256,
  // wrapping), so the grain of a band that wraps in u has exactly `wrap` cells around (0: no wrap needed).
  const L = 256, jx = new Float32Array(L * L), jy = new Float32Array(L * L);
  for (let i = 0; i < L * L; i++) { jx[i] = .15 + .7 * hash(i % L + 7, (i / L | 0) + 3); jy[i] = .15 + .7 * hash((i / L | 0) + 91, i % L + 17); }
  function pebble(x, y, wrap = L) {
    const gx = Math.floor(x), gy = Math.floor(y); let d1 = 9, d2 = 9;
    for (let oy = -1; oy <= 1; oy++) { const cy = gy + oy, row = ((cy % L) + L) % L * L;
      for (let ox = -1; ox <= 1; ox++) {
        const cx = gx + ox, i = row + ((cx % wrap) + wrap) % wrap % L, dx = x - cx - jx[i], dy = y - cy - jy[i], d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
      } }
    const e = (Math.sqrt(d2) - Math.sqrt(d1)) / .32; return e > 1 ? 1 : e;
  }
  const mix = (a, b, t) => a.map((v, c) => Math.round(lerp(v, b[c], clamp01(t))));
  const col = [0, 0, 0], tint = (target, t) => { t = clamp01(t); for (let c = 0; c < 3; c++) col[c] += (target[c] - col[c]) * t; };
  const LEATHER = [33, 29, 26], CREVICE = [20, 17, 15], CUT = [11, 10, 9], THREAD = [76, 79, 84], DUST = [78, 72, 63], WORN = [52, 48, 44];
  const GROMMET = [50, 52, 56], GROMMET_LIT = [98, 100, 106], HOLE = [6, 6, 6];

  // ── Upper: every texel is a point of the rendered surface (same triangle split as the mesh) ──────────────────────
  const { N, K, rows, baseZ, eyestay, eyelets } = buildRangerBoot().surface;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const A = rows.map(r => { let s = 0; return r.map((q, j) => (j && (s += dist(q, r[j - 1])), s)); });   // along rows
  const B = rows.map(() => new Array(N + 1).fill(0));                                                    // up columns
  for (let k = 1; k <= K; k++) for (let j = 0; j <= N; j++) B[k][j] = B[k - 1][j] + dist(rows[k][j], rows[k - 1][j]);
  const W = N + 1, flat = f => Float64Array.from(rows.flatMap((r, k) => r.map((q, j) => f(q, k, j))));
  const X = flat(q => q[0]), Y = flat(q => q[1]), Z = flat(q => q[2]), FA = flat((q, k, j) => A[k][j]), FB = flat((q, k, j) => B[k][j]);
  const capZ = x => -.088 + 9 * x * x, quarterZ = kt => lerp(-.010, -.058, kt);
  const counterTop = z => (.24 + .30 * smooth(.10, .16, z)) * smooth(.080, .112, z), stayFrom = counterTop(baseZ[0]) - .08;
  const raised = d => d <= -.00025 ? 0 : d >= .00045 ? 1 : smooth(-.00025, .00045, d), edgeLine = d => d >= .0006 || d <= -.0006 ? 0 : 1 - smooth(0, .0006, Math.abs(d));
  const dashed = (along, pitch) => ((along / pitch) % 1 + 1) % 1 < .62;
  const stitchRow = (d, at, along, pitch = .0032) => Math.abs(d - at) < .00036 && dashed(along, pitch);
  const CREASES = [-.0745, -.0668, -.0592, -.0520], WRINKLES = [.006, .019, .033];
  const eyeTop = Math.min(...eyelets.map(e => e[1])) - .006;
  function texel(s, t, kf, k0, fv, kt, o0, o1, rowLen) {
      const jf = (s + .5) / S * N, j0 = Math.min(N - 1, Math.floor(jf)), j1 = j0 + 1, fu = jf - j0;
      const w0 = fv >= fu ? 1 - fv : 1 - fu, w1 = fv >= fu ? 0 : fu - fv, w2 = fv >= fu ? fu : fv, w3 = fv >= fu ? fv - fu : 0;
      const ia = o0 + j0, ib = o0 + j1, ic = o1 + j1, id = o1 + j0;
      const x = X[ia] * w0 + X[ib] * w1 + X[ic] * w2 + X[id] * w3, y = Y[ia] * w0 + Y[ib] * w1 + Y[ic] * w2 + Y[id] * w3, z = Z[ia] * w0 + Z[ib] * w1 + Z[ic] * w2 + Z[id] * w3;
      const a = FA[ia] * w0 + FA[ib] * w1 + FA[ic] * w2 + FA[id] * w3, b = FB[ia] * w0 + FB[ib] * w1 + FB[ic] * w2 + FB[id] * w3;
      const colLen = lerp(FB[K * W + j0], FB[K * W + j1], fu), zb = lerp(baseZ[j0], baseZ[j1], fu);
      const g = pebble(a / .0016, b / .0016);
      let h = .42 + .07 * g, rough = .70 - .10 * g, metal = 0;
      for (let c = 0; c < 3; c++) col[c] = lerp(CREVICE[c], LEATHER[c], .35 + .65 * g);
      // Pieces sewn over the upper: quarters over the vamp, heel counter, back stay, toe cap, eyestay facings.
      const cTop = counterTop(zb), aBack = Math.min(a, rowLen - a), facing = eyestay[fu < .5 ? j0 : j1] && z > -.062;
      const dQ = (z - quarterZ(kt)) * .85, dC = cTop > .02 ? (cTop - kt) * colLen : -1;
      const dS = kt > stayFrom ? .0062 - aBack : Math.min(.0062 - aBack, (kt - stayFrom) * colLen);
      const dCap = (capZ(x) - z) / Math.sqrt(1 + 324 * x * x), dF = facing ? .011 - (1 - kt) * colLen : -1;
      h += .07 * raised(dQ) + .08 * raised(dC) + .07 * raised(dS) + .09 * raised(dCap) + .05 * raised(dF);
      const cut = Math.max(edgeLine(dQ), edgeLine(dC), edgeLine(dS), edgeLine(dCap), edgeLine(dF));
      tint(CUT, .55 * cut); rough += .05 * cut;
      if (aBack < .00045) { h -= .12; tint(CUT, .6); }                                             // back seam
      if (dCap > 0) { rough -= .12 * raised(dCap); tint(CUT, .12); }                               // polished toe cap
      // Flex creases across the vamp behind the toe cap, and wrinkles at the front of the ankle.
      let crease = 0;
      const vamp = (1 - smooth(.020, .038, Math.abs(x))) * smooth(-.064, -.050, y) * (dCap < 0 && dQ < 0 ? 1 : 0);
      if (vamp > 0) for (let c = 0; c < 4; c++) {
        const zc = CREASES[c] + .0022 * Math.sin(x * 95 + c * 1.7) + 7 * x * x;
        const span = 1 - smooth(.014 + .006 * c, .030 + .004 * c, Math.abs(x + .004 * Math.sin(c * 2.3)));
        crease = Math.max(crease, Math.exp(-(((z - zc) / .0007) ** 2)) * span * vamp);
      }
      const ankle = facing ? 0 : smooth(.024, .036, Math.abs(x)) * smooth(-.012, .004, z) * (1 - smooth(.052, .072, z));
      if (ankle > 0) for (const c of WRINKLES) {
        const yc = c + .30 * (z - .03) + .0015 * Math.sin(z * 160 + c * 40);
        crease = Math.max(crease, Math.exp(-(((y - yc) / .0009) ** 2)) * ankle * .7);
      }
      h -= .16 * crease; tint(WORN, .45 * crease); rough += .10 * crease;
      // Scuffs on the toe, dust where the upper meets the welt.
      const scuffZone = smooth(-.118, -.138, z) * raised(dCap - .003);
      if (scuffZone > 0 && hash(Math.floor(a / .0011), Math.floor(b / .0005)) > .9) { tint(WORN, .7 * scuffZone); rough += .2 * scuffZone; }
      const near = y - yWelt(z);
      if (near < .014) { const dust = (1 - smooth(.002, .014, near)) * (.5 + .5 * hash(Math.floor(a / .0007), Math.floor(b / .0007))); tint(DUST, .32 * dust); rough += .16 * dust; }
      // Double stitching along each edge.
      const alongCap = Math.atan2(x, -(z + .045)) * .06;
      if (stitchRow(dCap, .0026, alongCap) || stitchRow(dCap, .0052, alongCap) ||
        stitchRow(dQ, .0022, y - .55 * z, .003) || stitchRow(dQ, .0044, y - .55 * z, .003) ||
        (dC > -1 && stitchRow(dC, .0026, a)) || (kt > stayFrom && stitchRow(.0062 - aBack, .0016, b, .003)) ||
        (facing && stitchRow(dF, .0016, a))) { tint(THREAD, 1); h += .06; rough = .8; }
      // Eyelets: black-oxide grommets around the lacing holes.
      if (facing && y > eyeTop) for (const e of eyelets) {
        const ex = x - e[0], ey = y - e[1], ez = z - e[2], r = Math.sqrt(ex * ex + ey * ey + ez * ez); if (r > .0036) continue;
        if (r < .0012) { tint(HOLE, 1); h = .2; rough = .9; metal = 0; }
        else if (r < .0031) { const p = Math.sin(Math.PI * (r - .0012) / .0019); tint(GROMMET, 1); tint(GROMMET_LIT, .6 * p); h = .55 + .2 * p; rough = .32; metal = 1; }
        else tint(CUT, .5);
      }
      put(s, t, col, h, rough, metal);
  }
  for (let t = AT.upper[0]; t < AT.upper[1]; t++) {
    const kf = Math.min(K - 1e-6, Math.max(0, (t + .5 - UP0) / (UP1 - UP0) * K)), k0 = Math.floor(kf), fv = kf - k0;
    for (let s = 0; s < S; s++) texel(s, t, kf, k0, fv, kf / K, k0 * W, k0 * W + W, lerp(FA[k0 * W + N], FA[k0 * W + W + N], fv));
  }
  // ── Plain leather (tongue, collar, eyestay rolls), rubber, laces and webbing, hooks ────────────────────────────────
  for (let t = AT.plain[0]; t < AT.plain[1]; t++) for (let s = 0; s < S; s++) {
    const g = pebble(s * 170 / S, t / 3, 170); put(s, t, mix(CREVICE, LEATHER, .35 + .65 * g), .42 + .07 * g, .72 - .10 * g);
  }
  const weltStitch = SOLE_ROWS[6] + (SOLE_ROWS[7] - SOLE_ROWS[6]) * (.0028 / .0071);   // 3.2 mm in from the welt edge
  for (let t = AT.rubber[0]; t < AT.rubber[1]; t++) for (let s = 0; s < S; s++) {
    const n = hash(s, t), speck = hash(s >> 1, t >> 1);
    let col = [17, 17, 18].map(v => v + Math.round(4 * speck - 2)), h = .45 + .08 * n, rough = .86 + .06 * n;
    if (t >= SOLE_ROWS[2] && t <= SOLE_ROWS[4]) { col = col.map(v => v - 6); h -= .1; }            // inside the side groove
    if (t >= SOLE_ROWS[5] && t < SOLE_ROWS[6]) h += .12 * Math.sin(2 * Math.PI * s / 4);           // ribbed welt face
    if (Math.abs(t + .5 - weltStitch) < 1.3 && dashed(s * 96 / S, 1)) { col = [70, 73, 78]; h += .12; rough = .8; }
    if (t >= TREAD[0] - 2) { col = [21, 21, 22].map(v => v + Math.round(3 * speck)); rough = .9; }   // tread face
    if (t >= WORN_TIP - 3) { col = [38, 38, 40].map(v => v + Math.round(6 * speck)); rough = .95; } // worn lug tips
    put(s, t, col, h, rough);
  }
  for (let t = AT.lace[0]; t < AT.lace[1]; t++) for (let s = 0; s < S; s++) {   // braided nylon (twill)
    const wv = .5 + .5 * Math.sin(2 * Math.PI * (s * 64 / S + (t - AT.lace[0]) / 13));
    put(s, t, [26 + 9 * wv, 28 + 9 * wv, 33 + 10 * wv].map(Math.round), .40 + .25 * wv, .74 + .08 * (1 - wv));
  }
  for (let t = AT.metal[0]; t < AT.metal[1]; t++) for (let s = 0; s < S; s++) {
    const n = hash(s, t); put(s, t, [60, 62, 67].map(v => v + Math.round(6 * n)), .5, .30 + .06 * n, 1);
  }
  const make = (data, srgb) => {
    const tex = new T.DataTexture(data, S, S); tex.wrapS = T.RepeatWrapping; tex.wrapT = T.ClampToEdgeWrapping;
    tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.anisotropy = 4;
    if (srgb) tex.colorSpace = T.SRGBColorSpace; tex.needsUpdate = true; return tex;
  };
  atlas = Object.freeze({ map: make(color, true), orm: make(orm, false), color, ormData: orm });
  return atlas;
}

// Hide the undersuit's own feet: every triangle that touches a vertex driven mainly by a foot or toe bone.
// The boot encloses the ankle up to the collar, so only the closed leg remains (no hexagonal sole under the rangers).
export function footTriangleFilter(geometry, bones) {
  const feet = new Set(bones.map((b, i) => /(Foot|Toe)/.test(b.name) ? i : -1).filter(i => i >= 0));
  const si = geometry.getAttribute('skinIndex'), sw = geometry.getAttribute('skinWeight');
  if (!si || !sw || !feet.size) return null;
  const dominant = new Uint8Array(si.count);
  for (let i = 0; i < si.count; i++) { let best = 0, w = -1; for (let a = 0; a < 4; a++) { const x = sw.getComponent(i, a); if (x > w) { w = x; best = si.getComponent(i, a); } } dominant[i] = feet.has(best) ? 1 : 0; }
  return (a, b, c) => (dominant[a] | dominant[b] | dominant[c]) === 1;
}
