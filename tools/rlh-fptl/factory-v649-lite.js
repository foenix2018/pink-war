// Red Line Heat FPT RLH V645/V649. Source revision 6107d6c3a0d8f76e4ed7b51aaa4352cd2ed8bb9f.
// Exact portable model factory; simulator input and gameplay adapter intentionally excluded.
export function buildFPT(THREE, opts) {
  opts = opts || {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const lin = (a, b, n) => { const r = []; for (let i = 0; i <= n; i++) r.push(a + (b - a) * i / n); return r; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const hasDoc = typeof document !== 'undefined';
  const DS = THREE.DoubleSide;
  const root = new THREE.Group(); root.name = 'FPT';
  const std = p => new THREE.MeshStandardMaterial(p);
  const LITE = !!opts.lite;
  const phys = p => { if (LITE || !THREE.MeshPhysicalMaterial) { const q = Object.assign({}, p); delete q.clearcoat; delete q.clearcoatRoughness; delete q.sheen; delete q.transmission; delete q.ior; delete q.thickness; return new THREE.MeshStandardMaterial(q); } return new THREE.MeshPhysicalMaterial(p); };

  /* ---------- helpers ---------- */
  function mesh(geo, mat, name) { const m = new THREE.Mesh(geo, mat); if (name) m.name = name; m.castShadow = true; m.receiveShadow = true; return m; }
  function at(m, x, y, z) { m.position.set(x || 0, y || 0, z || 0); return m; }
  function box(w, h, d, mat, x, y, z) { return at(mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z); }
  function rrShape(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    if (r <= 0.0005) { s.moveTo(x, y); s.lineTo(x + w, y); s.lineTo(x + w, y + h); s.lineTo(x, y + h); s.lineTo(x, y); return s; }
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  function rbox(w, h, d, r, mat, x, y, z) {
    const b = Math.max(0.0005, Math.min(r, d * 0.45, w * 0.45, h * 0.45));
    const sw = w - 2 * b, sh = h - 2 * b, cr = Math.min(b, sw * 0.49, sh * 0.49);
    const g = new THREE.ExtrudeGeometry(rrShape(sw, sh, cr), { depth: Math.max(0.0005, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: LITE ? 1 : 2, curveSegments: LITE ? 2 : 3 });
    g.center(); return at(mesh(g, mat), x, y, z);
  }
  const XA = V(1, 0, 0), YA = V(0, 1, 0);
  function beam(a, b, w, h, mat) {
    const m = mesh(new THREE.BoxGeometry(a.distanceTo(b), h, w), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(XA, b.clone().sub(a).normalize()); return m;
  }
  function rod(a, b, r, mat, seg) {
    const m = mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg || 10), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(YA, b.clone().sub(a).normalize()); return m;
  }
  function cyl(r, len, mat, axis, x, y, z, seg) {
    const g = new THREE.CylinderGeometry(r, r, len, seg || 20);
    if (axis === 'x') g.rotateZ(Math.PI / 2); else if (axis === 'z') g.rotateX(Math.PI / 2);
    return at(mesh(g, mat), x, y, z);
  }
  function tube(pts, r, mat) { return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2]))), 40, r, 8), mat); }
  function geoFrom(pos, idx) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  function surf(us, vs, f, mat) {
    const nu = us.length, nv = vs.length, pos = [], uv = [], idx = [];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = f(us[i], vs[j]); pos.push(p[0], p[1], p[2]); uv.push(i / (nu - 1), j / (nv - 1)); }
    for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; idx.push(a, b, d, a, d, c); }
    const g = geoFrom(pos, idx); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    return mesh(g, mat);
  }
  function slab(us, vs, f, off, mat) {
    const nu = us.length, nv = vs.length, P = [], pos = [], idx = [];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) P.push(f(us[i], vs[j]));
    const push = (p, o) => { pos.push(p[0] + (o ? off[0] : 0), p[1] + (o ? off[1] : 0), p[2] + (o ? off[2] : 0)); return pos.length / 3 - 1; };
    const A = P.map(p => push(p, 0)), B = P.map(p => push(p, 1));
    const g = (arr, i, j) => arr[j * nu + i];
    for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
      idx.push(g(A, i, j), g(A, i + 1, j), g(A, i + 1, j + 1), g(A, i, j), g(A, i + 1, j + 1), g(A, i, j + 1));
      idx.push(g(B, i, j), g(B, i + 1, j + 1), g(B, i + 1, j), g(B, i, j), g(B, i, j + 1), g(B, i + 1, j + 1));
    }
    const edge = list => { for (let k = 0; k < list.length - 1; k++) { const p0 = P[list[k]], p1 = P[list[k + 1]]; const a = push(p0, 0), b = push(p1, 0), c = push(p0, 1), d = push(p1, 1); idx.push(a, b, d, a, d, c); } };
    const L = (n, fn) => { const r = []; for (let k = 0; k < n; k++) r.push(fn(k)); return r; };
    edge(L(nu, i => i)); edge(L(nu, i => (nv - 1) * nu + i)); edge(L(nv, j => j * nu)); edge(L(nv, j => j * nu + nu - 1));
    return mesh(geoFrom(pos, idx), mat);
  }
  function canvasTex(w, h, draw) {
    if (!hasDoc) return null;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if ('colorSpace' in t) t.colorSpace = 'srgb'; else t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4; return t;
  }


  /* ---------- textures procédurales ---------- */
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); };
  function normalTex(w, h, H, strength, rep) {
    if (!hasDoc || LITE) return null;
    const hs = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) hs[y * w + x] = H(x, y);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d'); const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = hs[y * w + (x + 1) % w] - hs[y * w + (x - 1 + w) % w], dy = hs[((y + 1) % h) * w + x] - hs[((y - 1 + h) % h) * w + x];
      const nx = -dx * strength, ny = dy * strength, l = Math.hypot(nx, ny, 1), i = (y * w + x) * 4;
      img.data[i] = (nx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); return t;
  }
  function colTex(w, h, draw, rep) { const t = canvasTex(w, h, draw); if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); } return t; }
  function pix(w, h, F) { return (c) => { const img = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = F(x, y), i = (y * w + x) * 4; img.data[i] = p[0]; img.data[i + 1] = p[1]; img.data[i + 2] = p[2]; img.data[i + 3] = 255; } c.putImageData(img, 0, 0); }; }
  // lames de rideau (2 lames par tuile)
  const slatH = (x, y) => { const t = (y % 32) / 32; return t < 0.1 ? 0 : Math.pow(Math.sin(Math.PI * (t - 0.1) / 0.9), 0.6); };
  const T_slatN = normalTex(32, 64, slatH, 2.2);
  const T_slat = colTex(32, 64, pix(32, 64, (x, y) => { const t = (y % 32) / 32, g = t < 0.1 ? 120 : 190 + 30 * Math.sin(Math.PI * t) + 8 * hash(x, y); return [g, g + 4, g + 8]; }));
  // tôle larmée
  const plateH = (x, y) => { const cs = 32, i = Math.floor(x / cs), j = Math.floor(y / cs), u = (x % cs) / cs * 2 - 1, v = (y % cs) / cs * 2 - 1, a = ((i + j) % 2 ? 1 : -1) * Math.PI / 4;
    const ru = u * Math.cos(a) - v * Math.sin(a), rv = u * Math.sin(a) + v * Math.cos(a), d = Math.pow(ru / 0.72, 2) + Math.pow(rv / 0.2, 2); return d < 1 ? Math.sqrt(1 - d) : 0; };
  const T_plateN = normalTex(128, 128, plateH, 3.0);
  const T_plate = colTex(128, 128, pix(128, 128, (x, y) => { const g = 175 + 25 * plateH(x, y) + 14 * vnoise(x / 6, y / 40); return [g, g + 3, g + 6]; }));
  // alu / inox brossé
  const brushH = (x, y) => vnoise(x / 60, y * 1.3) * 0.6 + hash(x >> 3, y) * 0.1;
  const T_brushN = normalTex(128, 128, brushH, 0.6);
  const T_brush = colTex(128, 128, pix(128, 128, (x, y) => { const g = 170 + 40 * brushH(x, y); return [g, g + 3, g + 7]; }));
  // tissu de siège, vinyle, caoutchouc, grain de planche de bord
  const weaveH = (x, y) => 0.5 + 0.25 * Math.sin(x * 1.57) * Math.sin(y * 1.57) + 0.2 * vnoise(x / 3, y / 3);
  const T_weaveN = normalTex(64, 64, weaveH, 1.2, [14, 14]);
  const T_weave = colTex(64, 64, pix(64, 64, (x, y) => { const g = 44 + 22 * weaveH(x, y); return [g, g + 2, g + 5]; }), [14, 14]);
  const grainH = (x, y) => vnoise(x / 2.5, y / 2.5) * 0.7 + vnoise(x / 9, y / 9) * 0.3;
  const T_grainN = normalTex(128, 128, grainH, 0.45, [6, 6]);
  const ribH = (x, y) => (Math.sin(x * Math.PI / 6) > 0.2 ? 1 : 0) * 0.9 + hash(x, y) * 0.05;
  const T_ribN = normalTex(48, 48, ribH, 2.5);
  // pneu : sculpture (u = circonférence, v = profil)
  const treadH = (x, y) => {
    if (y < 76 || y > 180) return 0.4 + 0.02 * hash(x, y);
    const g1 = Math.abs(y - 104) < 4 || Math.abs(y - 128) < 4 || Math.abs(y - 152) < 4;
    const lat = ((x + (y - 128) * 0.35) % 22 + 22) % 22 < 4;
    return g1 || lat ? 0 : 1;
  };
  const T_treadN = normalTex(64, 256, treadH, 3.5);
  const T_tread = colTex(64, 256, pix(64, 256, (x, y) => { const g = 18 + treadH(x, y) * 10 + hash(x, y) * 6; return [g, g, g]; }));
  // nid d'abeille
  const hexH = (x, y) => { const s = 12, q = y / (s * 1.5), r = Math.floor(q), ox = (r % 2) * s * 0.866, xx = ((x - ox) % (s * 1.732) + s * 1.732) % (s * 1.732) - s * 0.866, yy = y - (r + 0.5) * s * 1.5;
    const d = Math.max(Math.abs(xx) * 1.0, Math.abs(xx) * 0.5 + Math.abs(yy) * 0.866); return d < s * 0.7 ? 0.1 : 1; };
  const T_hexN = normalTex(64, 72, hexH, 3);
  const T_hex = colTex(64, 72, pix(64, 72, (x, y) => { const g = hexH(x, y) > 0.5 ? 38 : 8; return [g, g, g + 2]; }));
  // tuyau tissé
  const twillH = (x, y) => (((x + y) % 8) < 4 ? 1 : 0.2) * 0.8 + ((y % 16) < 1 ? -0.3 : 0);
  const T_twillN = normalTex(32, 32, twillH, 1.6);
  // LED
  const T_led = colTex(128, 16, (c, w, h) => { c.fillStyle = '#05070c'; c.fillRect(0, 0, w, h); for (let x = 4; x < w; x += 8) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, 8, 2.6, 0, Math.PI * 2); c.fill(); } }, [4, 1]);
  const uvS = (geo, sx, sy) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); uv.needsUpdate = true; return geo; };

  /* ---------- matériaux ---------- */
  const M = {
    paint: phys({ color: opts.color !== undefined ? opts.color : 0xae0c14, metalness: 0.15, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06, side: DS }),
    white: phys({ color: 0xf2f3f4, metalness: 0.1, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, side: DS }),
    trimExt: std({ color: 0x141517, roughness: 0.45, metalness: 0.2, side: DS }),
    gloss: phys({ color: 0x0c0d0e, roughness: 0.18, metalness: 0.3, clearcoat: 1, side: DS }),
    chrome: std({ color: 0xe0e4e7, metalness: 1, roughness: 0.12 }),
    glass: phys({ color: 0x14202b, metalness: 0.1, roughness: 0.03, transparent: true, opacity: 0.38, side: DS, depthWrite: false, clearcoat: 1 }),
    rubber: std({ color: 0xffffff, map: T_tread || null, normalMap: T_treadN || null, roughness: 0.9 }),
    tyreSmall: std({ color: 0x161616, roughness: 0.9 }),
    rim: std({ color: 0xd9dde0, metalness: 0.95, roughness: 0.2, side: DS }),
    rimIn: std({ color: 0x55595e, metalness: 0.6, roughness: 0.45, side: DS }),
    hole: std({ color: 0x08090a, roughness: 0.8, side: DS }),
    chassis: std({ color: 0x17181a, metalness: 0.35, roughness: 0.55 }),
    darkMetal: std({ color: 0x33363a, metalness: 0.6, roughness: 0.45 }),
    alu: std({ color: 0xffffff, map: T_brush || null, normalMap: T_brushN || null, metalness: 0.85, roughness: 0.32 }),
    inox: std({ color: 0xffffff, map: T_brush || null, normalMap: T_brushN || null, metalness: 0.95, roughness: 0.22, side: DS }),
    lockerAlu: std({ color: 0xffffff, map: T_brush || null, normalMap: T_brushN || null, metalness: 0.7, roughness: 0.38, side: DS }),
    floorPlate: std({ color: 0xffffff, map: T_plate || null, normalMap: T_plateN || null, metalness: 0.8, roughness: 0.35, side: DS }),
    shutter: std({ color: 0xf6c400, map: T_slat || null, normalMap: T_slatN || null, metalness: 0.25, roughness: 0.35, side: DS }),
    frameBlack: std({ color: 0x1b1c1f, metalness: 0.5, roughness: 0.35 }),
    plastic: std({ color: 0x1e2023, roughness: 0.55, normalMap: T_grainN || null, side: DS }),
    leather: std({ color: 0x1b1c1e, roughness: 0.55, normalMap: T_grainN || null }),
    vinyl: std({ color: 0x151618, roughness: 0.5, normalMap: T_grainN || null }),
    rubberMat: std({ color: 0x1a1b1d, roughness: 0.85, normalMap: T_ribN || null }),
    fabric: std({ color: 0xffffff, map: T_weave || null, normalMap: T_weaveN || null, roughness: 0.95 }),
    dash: std({ color: 0x17181b, roughness: 0.75, normalMap: T_grainN || null, side: DS }),
    dashTop: std({ color: 0x0f1012, roughness: 0.85, normalMap: T_grainN || null, side: DS }),
    trimInt: std({ color: 0x3a3d42, roughness: 0.8, normalMap: T_grainN || null, side: DS }),
    headliner: std({ color: 0xb7b3ab, roughness: 1, normalMap: T_weaveN || null }),
    red: std({ color: 0xc41a1a, roughness: 0.4, metalness: 0.2 }),
    redGloss: phys({ color: 0xc0121a, roughness: 0.25, metalness: 0.2, clearcoat: 1 }),
    orange: std({ color: 0xe8400a, roughness: 0.55 }),
    yellow: std({ color: 0xf2b705, roughness: 0.45 }),
    blue: std({ color: 0x2e6fd8, roughness: 0.5 }),
    compo: std({ color: 0x2d3034, roughness: 0.6, metalness: 0.2, normalMap: T_twillN || null }),
    hoseRed: std({ color: 0xa81c1c, roughness: 0.75, normalMap: T_twillN || null }),
    hoseBeige: std({ color: 0xd8ceb2, roughness: 0.8, normalMap: T_twillN || null }),
    batt: std({ color: 0x2a2c2f, roughness: 0.6 }),
    under: std({ color: 0x1b1d20, roughness: 0.9, side: DS }),
    head: std({ color: 0xc3ccd4, metalness: 0.2, roughness: 0.15, emissive: 0xfff3dc, emissiveIntensity: 0.15, side: DS }),
    drl: std({ color: 0xe8eef2, emissive: 0xeaf4ff, emissiveIntensity: 1.2, side: DS }),
    ledStrip: std({ color: 0xf0f4ff, emissive: 0xf4f8ff, emissiveIntensity: 1.3 }),
    tail: std({ color: 0x7a0a0a, roughness: 0.2, emissive: 0xff1a10, emissiveIntensity: 0.35 }),
    amber: std({ color: 0xa06000, roughness: 0.25, emissive: 0xffa000, emissiveIntensity: 0.25, side: DS }),
    blueA: std({ color: 0x0e2a8a, roughness: 0.15, emissive: 0x2a6cff, emissiveMap: T_led || null, emissiveIntensity: 0.25, transparent: true, opacity: 0.95 }),
    blueB: std({ color: 0x0e2a8a, roughness: 0.15, emissive: 0x2a6cff, emissiveMap: T_led || null, emissiveIntensity: 0.25, transparent: true, opacity: 0.95 }),
    mirror: std({ color: 0x9aa6b0, metalness: 1, roughness: 0.04 }),
    screenA: std({ color: 0x0b0f14, roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 1 }),
    screenB: std({ color: 0x0b0f14, roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 1 }),
    screenC: std({ color: 0x0b0f14, roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 1 }),
    screenD: std({ color: 0x0b0f14, roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 1 }),
    water: std({ color: 0x3a8fd8, roughness: 0.1, transparent: true, opacity: 0.45, depthWrite: false, side: DS }),
    foam: std({ color: 0xe8c23a, roughness: 0.1, transparent: true, opacity: 0.5, depthWrite: false, side: DS }),
    stripe: std({ color: 0xf7d400, roughness: 0.28, emissive: 0x3a2e00, emissiveIntensity: 0.3, side: DS }),
    green: std({ color: 0x0a3a0a, emissive: 0x20ff40, emissiveIntensity: 1.2 })
  };
  const chevTex = colTex(128, 32, (c, w, h) => { c.fillStyle = '#f7d400'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8101a'; for (let x = -32; x < w + 32; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 32, 0); c.lineTo(x + 16, 0); c.fill(); } }, [6, 1]);
  M.chev = std({ color: 0xffffff, map: chevTex || null, roughness: 0.3, side: DS, emissive: 0x221100, emissiveIntensity: 0.25 });
  const coilTex = colTex(64, 64, (c, w, h) => { c.fillStyle = '#a51b1b'; c.fillRect(0, 0, w, h); c.fillStyle = '#6e0f0f'; for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 2, h); c.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = 3; x < w; x += 8) c.fillRect(x, 0, 2, h); }, [1, 10]);
  M.coil = std({ color: 0xffffff, map: coilTex || null, normalMap: T_twillN || null, roughness: 0.7 });
  const rollCap = (a, b) => canvasTex(128, 128, (c, w, h) => { c.fillStyle = b; c.fillRect(0, 0, w, h); for (let r = 62; r > 10; r -= 4.5) { c.strokeStyle = (Math.round(r) % 9) < 4 ? a : b; c.lineWidth = 3.4; c.beginPath(); c.arc(64, 64, r, 0, Math.PI * 2); c.stroke(); } c.fillStyle = '#222'; c.beginPath(); c.arc(64, 64, 10, 0, Math.PI * 2); c.fill(); });
  const T_capB = rollCap('#e4dcc2', '#9c9276'), T_capR = rollCap('#c42222', '#7a1212');
  M.capB = std({ color: 0xffffff, map: T_capB || null, roughness: 0.85 }); M.capR = std({ color: 0xffffff, map: T_capR || null, roughness: 0.85 });
  const dialTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f6f6f2'; c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 2;
    for (let i = 0; i <= 20; i++) { const a = Math.PI * 0.75 + i / 20 * Math.PI * 1.5, l = i % 2 ? 50 : 44; c.beginPath(); c.moveTo(64 + Math.cos(a) * l, 64 + Math.sin(a) * l); c.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); c.stroke(); }
    c.strokeStyle = '#d01818'; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 52, Math.PI * 1.95, Math.PI * 2.25); c.stroke();
    c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.moveTo(64, 64); c.lineTo(36, 82); c.stroke(); c.fillStyle = '#111'; c.font = 'bold 15px Arial'; c.textAlign = 'center'; c.fillText('bar', 64, 100); c.beginPath(); c.arc(64, 64, 5, 0, Math.PI * 2); c.fill(); });
  M.dial = std({ color: 0xffffff, map: dialTex || null, roughness: 0.3 });
  const scr = (w, h, draw, mat) => { const t = canvasTex(w, h, draw); if (t) { mat.map = t; mat.emissiveMap = t; } };
  scr(256, 160, (c, w, h) => { c.fillStyle = '#07101a'; c.fillRect(0, 0, w, h); c.fillStyle = '#12304d'; c.fillRect(0, 0, w, 26); c.fillStyle = '#9fd6ff'; c.font = 'bold 16px Arial'; c.fillText('POMPE  —  PRÊTE', 10, 18);
    c.fillStyle = '#e8f2fb'; c.font = 'bold 30px Arial'; c.fillText('0,0', 14, 70); c.font = '13px Arial'; c.fillText('bar refoulement', 14, 88); c.font = 'bold 30px Arial'; c.fillText('0', 150, 70); c.font = '13px Arial'; c.fillText('L/min', 150, 88);
    c.fillStyle = '#1f2b38'; c.fillRect(14, 104, 228, 18); c.fillStyle = '#2f8fe0'; c.fillRect(14, 104, 228, 18); c.fillStyle = '#fff'; c.font = '12px Arial'; c.fillText('Citerne eau 100 %', 20, 117);
    c.fillStyle = '#1f2b38'; c.fillRect(14, 128, 228, 18); c.fillStyle = '#e0b02f'; c.fillRect(14, 128, 210, 18); c.fillStyle = '#111'; c.fillText('Émulseur 92 %', 20, 141); }, M.screenB);
  scr(512, 176, (c, w, h) => { c.fillStyle = '#04070b'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(110, 96, 10, 110, 96, 80); g.addColorStop(0, '#0e2438'); g.addColorStop(1, '#04070b'); c.fillStyle = g; c.fillRect(0, 0, 220, h);
    [110, 402].forEach((cx, k) => { c.strokeStyle = '#27405a'; c.lineWidth = 7; c.beginPath(); c.arc(cx, 96, 66, Math.PI * 0.75, Math.PI * 2.25); c.stroke(); c.strokeStyle = k ? '#ff9a2a' : '#4fb4ff'; c.beginPath(); c.arc(cx, 96, 66, Math.PI * 0.75, Math.PI * 0.95); c.stroke();
      c.fillStyle = '#e8f2fb'; c.font = 'bold 34px Arial'; c.textAlign = 'center'; c.fillText(k ? '0' : '0', cx, 106); c.font = '14px Arial'; c.fillText(k ? 'x1000 tr/min' : 'km/h', cx, 132); });
    c.fillStyle = '#ff5050'; c.font = 'bold 16px Arial'; c.textAlign = 'center'; c.fillText('PDF', 256, 70); c.fillStyle = '#9fd6ff'; c.fillText('N', 256, 100); c.fillStyle = '#7f8a96'; c.font = '13px Arial'; c.fillText('12:00   18 °C', 256, 150); }, M.screenA);
  scr(256, 160, (c, w, h) => { c.fillStyle = '#0a1320'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1d3551'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, i * 16 + 4); c.lineTo(w, i * 16 - 30); c.stroke(); }
    c.strokeStyle = '#3aa0ff'; c.lineWidth = 5; c.beginPath(); c.moveTo(30, 150); c.bezierCurveTo(90, 100, 120, 120, 200, 30); c.stroke(); c.fillStyle = '#ff4040'; c.beginPath(); c.arc(200, 30, 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#12304d'; c.fillRect(0, 0, w, 22); c.fillStyle = '#e8f2fb'; c.font = 'bold 13px Arial'; c.fillText('Intervention — 2,4 km', 8, 15); }, M.screenC);
  scr(256, 96, (c, w, h) => { c.fillStyle = '#101216'; c.fillRect(0, 0, w, h); const cols = ['#2a6cff', '#2a6cff', '#ffae00', '#ff3030', '#e8f2fb', '#e8f2fb', '#2a6cff', '#20c040'];
    for (let i = 0; i < 8; i++) { const x = 8 + (i % 4) * 62, y = 8 + Math.floor(i / 4) * 44; c.fillStyle = '#1c1f25'; c.fillRect(x, y, 54, 36); c.strokeStyle = cols[i]; c.lineWidth = 3; c.strokeRect(x + 2, y + 2, 50, 32); c.fillStyle = cols[i]; c.fillRect(x + 22, y + 28, 10, 3); } }, M.screenD);

  const ZONES = { engine: 'Compartiment moteur', cabin: 'Cabine', body: 'Carrosserie', locker: 'Coffres', pump: 'Corps de pompe', water: 'Citernes', under: 'Châssis / soubassement', wheel: 'Train roulant' };
  function T(obj, label, info, zone, part) {
    obj.traverse(o => { if (o.isMesh) { o.userData.label = label; o.userData.info = info || ''; o.userData.zone = zone; if (part) o.userData.part = part; } });
    return obj;
  }
  function add(parent, obj, label, info, zone, part) { if (label) T(obj, label, info, zone, part); parent.add(obj); return obj; }
  const parts = {};
  function openable(name, label, short, list) { parts[name] = { list, p: 0, target: 0, label, short }; }
  const bx = (w, h, d, mat, x, y, z, rep) => { const m = box(w, h, d, mat, x, y, z); if (rep) uvS(m.geometry, rep[0], rep[1]); return m; };

  /* ---------- roues (19,5") ---------- */
  const tireCache = {};
  function tireGeo(r, w, rimR) {
    const k = r + '_' + w; if (tireCache[k]) return tireCache[k];
    const h = w / 2, sh = Math.min(0.06, h * 0.42), pts = [];
    lin(0, 1, 8).forEach(t => pts.push([lerp(rimR, r - sh, t), -h * (0.86 + 0.14 * Math.sin(Math.PI * t * 0.9))]));
    lin(0, Math.PI / 2, 6).slice(1).forEach(a => pts.push([r - sh + sh * Math.sin(a), -h + sh - sh * Math.cos(a)]));
    lin(-h + sh, h - sh, 12).slice(1, -1).forEach(z => pts.push([r, z]));
    lin(Math.PI / 2, 0, 6).slice(0, -1).forEach(a => pts.push([r - sh + sh * Math.sin(a), h - sh + sh * Math.cos(a)]));
    lin(1, 0, 8).forEach(t => pts.push([lerp(rimR, r - sh, t), h * (0.86 + 0.14 * Math.sin(Math.PI * t * 0.9))]));
    const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), LITE ? 24 : 64); g.rotateX(Math.PI / 2);
    uvS(g, 22, 1); tireCache[k] = g; return g;
  }
  const RIM = 0.286;
  const rimFace = (() => { const k = RIM / 0.286; const g = new THREE.LatheGeometry([[0.03, 0.09], [0.09, 0.09], [0.115, 0.08], [0.13, 0.05], [0.2, 0.038], [0.245, 0.048], [0.27, 0.075], [0.285, 0.095], [0.292, 0.1], [0.296, 0.086]].map(p => new THREE.Vector2(p[0] * k, p[1])), 48); g.rotateX(Math.PI / 2); return g; })();
  const spinGroups = [], steerGroups = [], rearPivots = [];
  function makeWheel(r, w, label, info) {
    const grp = new THREE.Group(), spin = new THREE.Group(); grp.add(spin);
    spin.add(mesh(tireGeo(r, w, RIM), M.rubber));
    const bg = new THREE.CylinderGeometry(RIM, RIM, w * 0.86, 36, 1, true); bg.rotateX(Math.PI / 2); spin.add(mesh(bg, M.rimIn));
    const zf = w * 0.5 - 0.1;
    const f = mesh(rimFace, M.rim); f.position.z = zf; spin.add(f);
    const disc = mesh(new THREE.CircleGeometry(RIM * 0.99, 40), M.rimIn); disc.position.z = zf + 0.035; spin.add(disc);
    const disc2 = mesh(new THREE.CircleGeometry(RIM * 0.99, 40), M.rimIn); disc2.position.z = -zf; spin.add(disc2);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2, hm = mesh(new THREE.CircleGeometry(0.03, 16), M.hole); hm.position.set(Math.cos(a) * 0.172, Math.sin(a) * 0.172, zf + 0.041); spin.add(hm); }
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; spin.add(cyl(0.013, 0.035, M.chrome, 'z', Math.cos(a) * 0.09, Math.sin(a) * 0.09, zf + 0.1, 6)); }
    const cap = mesh(new THREE.SphereGeometry(0.055, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.chrome); cap.rotation.x = Math.PI / 2; cap.scale.set(1, 0.55, 1); cap.position.z = zf + 0.09; spin.add(cap);
    T(grp, label, info, 'wheel'); spinGroups.push(spin); return grp;
  }

  /* =====================================================================
     CHÂSSIS — empattement 3,69 m, porte-à-faux avant 1,36 m
     ===================================================================== */
  const chassis = new THREE.Group(); chassis.name = 'FPT_Chassis'; root.add(chassis);
  const FA = 2.64, RA = -1.05, WR = 0.56, FZ = 0.985;
  const BX0 = -3.3, BX1 = 0.85, BY0 = 0.85, BY1 = 3.08, BW = 1.25, R = 0.22;
  [-1, 1].forEach(s => add(chassis, box(7.2, 0.26, 0.09, M.chassis, 0.3, 0.72, s * 0.44), 'Longeron de châssis', 'Châssis porteur 4x2 ~ 16 t, empattement ~ 3,7 m.', 'under'));
  [3.7, 2.1, 0.4, -1.8, -3.2].forEach(x => add(chassis, box(0.12, 0.2, 0.8, M.chassis, x, 0.72, 0), 'Traverse de châssis', '', 'under'));
  const EI = 'Moteur diesel 6 cylindres en ligne ~ 7,7 L, sous la cabine.';
  add(chassis, bx(1.0, 0.5, 0.55, M.alu, 3.2, 0.98, 0), 'Bloc moteur', EI, 'engine');
  add(chassis, rbox(0.95, 0.14, 0.5, 0.03, M.redGloss, 3.2, 1.3, 0), 'Couvre-culasse', EI, 'engine');
  add(chassis, box(0.08, 0.66, 1.3, M.darkMetal, 3.74, 1.22, 0), 'Radiateur', 'Liquide de refroidissement.', 'engine');
  add(chassis, cyl(0.11, 0.12, M.inox, 'z', 2.95, 1.18, 0.4, 20), 'Turbocompresseur', 'Très chaud en fonctionnement.', 'engine');
  add(chassis, bx(0.7, 0.4, 0.45, M.alu, 2.35, 0.9, 0), 'Boîte de vitesses', 'Boîte automatique.', 'engine');
  add(chassis, rbox(0.34, 0.28, 0.34, 0.04, M.redGloss, 1.8, 0.8, 0), 'Prise de force', 'Entraîne la pompe incendie depuis la boîte de vitesses.', 'engine');
  add(chassis, rod(V(1.63, 0.8, 0), V(BX0 + 0.8, 1.02, 0), 0.045, M.darkMetal), 'Arbre de pompe', 'Transmission prise de force → corps de pompe.', 'under');
  add(chassis, rod(V(2.0, 0.76, 0.12), V(RA + 0.1, 0.48, 0.12), 0.055, M.darkMetal), 'Arbre de transmission', '', 'under');
  add(chassis, rbox(0.68, 0.45, 0.45, 0.13, M.inox, 1.25, 0.6, -0.84), 'Réservoir de gazole', 'Réservoir aluminium ~ 150 L, flanc gauche.', 'under');
  add(chassis, rbox(0.5, 0.4, 0.42, 0.04, M.chassis, 1.25, 0.6, 0.88), 'Coffre batteries', 'Deux batteries 12 V en série (24 V).', 'under');
  add(chassis, cyl(0.03, 0.07, M.red, 'z', 1.25, 0.66, 1.12, 12), 'Coupe-batterie', 'Coupe-circuit général des batteries.', 'under');
  add(chassis, rbox(0.7, 0.3, 0.34, 0.1, M.inox, 0.1, 0.44, 0.22), 'Silencieux / post-traitement', 'Catalyseur et filtre à particules ; très chaud.', 'under');
  [-1, 1].forEach(s => add(chassis, cyl(0.11, 0.6, M.darkMetal, 'x', -0.2, 0.5, s * 0.3, 16), 'Réservoir d\'air', 'Air comprimé de freinage.', 'under'));
  add(chassis, box(0.12, 0.13, 1.8, M.chassis, FA, 0.42, 0), 'Essieu avant', '', 'wheel');
  add(chassis, rod(V(RA, WR, -0.9), V(RA, WR, 0.9), 0.085, M.chassis), 'Pont arrière', '', 'wheel');
  add(chassis, at(mesh(new THREE.SphereGeometry(0.22, 18, 12), M.chassis), RA, WR, 0), 'Différentiel', '', 'wheel');
  [-1, 1].forEach(s => {
    const st = new THREE.Group(); st.position.set(FA, WR, s * FZ); chassis.add(st); steerGroups.push(st);
    const w = makeWheel(WR, 0.315, 'Roue avant ' + (s < 0 ? 'gauche' : 'droite'), 'Pneu 13 R22.5 (Ø 1,12 m) sur jante aluminium, roue directrice.'); if (s < 0) w.rotation.y = Math.PI; st.add(w);
    [0.72, 1.04].forEach(zz => { const w2 = makeWheel(WR, 0.3, 'Roue arrière jumelée ' + (s < 0 ? 'gauche' : 'droite'), 'Pneus jumelés 13 R22.5 (Ø 1,12 m) sur jantes aluminium, essieu moteur.'); w2.position.set(RA, WR, s * zz); if (s < 0) w2.rotation.y = Math.PI; chassis.add(w2); rearPivots.push(w2); });
    // garde-boue avant en coquille (entièrement sous la cabine, sans chevaucher la roue)
    const mg = new THREE.CylinderGeometry(0.64, 0.64, 0.37, 32, 1, true, Math.PI * 0.62, Math.PI * 0.76); mg.rotateX(Math.PI / 2);
    add(chassis, at(mesh(mg, M.plastic), FA, WR, s * FZ), 'Garde-boue avant', '', 'body');
    const mr = new THREE.CylinderGeometry(0.66, 0.66, 0.66, 32, 1, true, Math.PI / 2, Math.PI); mr.rotateX(Math.PI / 2);
    add(chassis, at(mesh(mr, M.under), RA, WR, s * 0.89), 'Passage de roue arrière', '', 'body');
  });
  // marchepieds escamotables — hors des passages de roue (avant de roue AV / arrière de roue AV)
  const FRONT_EDGE = FA + WR, REAR_EDGE = FA - WR;
  [-1, 1].forEach(s => {
    [[FRONT_EDGE + 0.28, 0.42, 'porte avant'], [REAR_EDGE - 0.26, 0.4, 'porte arrière']].forEach(([cx, w, lab]) => {
      add(chassis, rbox(w + 0.04, 0.56, 0.05, 0.02, M.plastic, cx, 0.66, s * 1.05), 'Caisson de marchepied', '', 'body');
      [0.45, 0.8].forEach(y => {
        add(chassis, bx(w, 0.035, 0.24, M.floorPlate, cx, y, s * 1.16, [2, 1]), 'Marchepied escamotable', 'Marche d\'accès ' + lab + ', antidérapante et éclairée.', 'body');
        add(chassis, box(w - 0.04, 0.008, 0.02, M.ledStrip, cx, y - 0.022, s * 1.27), 'Éclairage de marchepied', '', 'body');
      });
    });
  });
  // pare-chocs blanc enveloppant (plan galbé + angles arrondis, arêtes adoucies)
  const bxF = z => 4.18 - 0.14 * Math.pow(z / 1.0, 2);
  const bsh = new THREE.Shape(), BCZ = 1.0, BCR = 0.24;
  bsh.moveTo(-1.22, 3.9);
  lin(Math.PI, Math.PI / 2, 8).forEach(a => bsh.lineTo(-BCZ + BCR * Math.cos(a), bxF(BCZ) - BCR + BCR * Math.sin(a) + 0.0));
  lin(-BCZ, BCZ, 20).forEach(z => bsh.lineTo(z, bxF(z)));
  lin(Math.PI / 2, 0, 8).forEach(a => bsh.lineTo(BCZ + BCR * Math.cos(a) - 0.0, bxF(BCZ) - BCR + BCR * Math.sin(a)));
  bsh.lineTo(1.22, 3.9); bsh.lineTo(-1.22, 3.9);
  const bgeo = new THREE.ExtrudeGeometry(bsh, { depth: 0.38, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 5, curveSegments: 12 });
  bgeo.applyMatrix4(new THREE.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0.7, 1, 0, 0, 0, 0, 0, 0, 1)); bgeo.computeVertexNormals();
  add(chassis, mesh(bgeo, M.white), 'Pare-chocs avant', 'Pare-chocs enveloppant avec projecteurs, antibrouillards et feux bleus intégrés.', 'body');
  const bsx = z => bxF(z) + 0.05;
  const onB = (w, h, d, r, m, y, z, lab, info) => { const o = rbox(w, h, d, r, m, bsx(z) - w / 2 + 0.012, y, z); o.rotation.y = -Math.atan(0.28 * z); return add(chassis, o, lab, info || '', 'body'); };
  const lip = new THREE.ExtrudeGeometry(bsh, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 12 });
  lip.applyMatrix4(new THREE.Matrix4().set(0, 1, 0, -0.04, 0, 0, 1, 0.56, 1, 0, 0, 0, 0, 0, 0, 1)); lip.computeVertexNormals();
  add(chassis, mesh(lip, M.gloss), 'Lame inférieure', 'Bas de pare-chocs noir.', 'body');
  [-1, 1].forEach(s => add(chassis, rbox(0.26, 0.05, 0.26, 0.02, M.floorPlate, 3.98, 0.9, s * 1.1), 'Marche de pare-chocs', 'Marche d\'accès au pare-brise.', 'body'));
  onB(0.03, 0.14, 0.56, 0.01, M.gloss, 0.79, 0, 'Plaque d\'immatriculation');
  { const pl = onB(0.035, 0.11, 0.52, 0.01, M.headliner, 0.79, 0, 'Plaque d\'immatriculation'); pl.position.x += 0.008; } // V649 : 8 mm devant le support (plus de scintillement)
  onB(0.03, 0.08, 0.84, 0.03, M.gloss, 1.0, 0, 'Prise d\'air de pare-chocs');
  [-1, 1].forEach(s => {
    // bloc optique : boîtier noir dans l'angle haut, deux projecteurs LED, signature DRL en L
    onB(0.03, 0.15, 0.36, 0.05, M.gloss, 1.02, s * 0.8, 'Projecteur avant LED', 'Bloc optique LED (code / route) intégré dans l\'angle du pare-chocs.');
    onB(0.034, 0.1, 0.3, 0.035, M.chrome, 1.025, s * 0.8, 'Projecteur avant LED');
    [0.72, 0.87].forEach(zz => { const c = cyl(0.042, 0.03, M.head, 'x', bsx(s * zz) + 0.008, 1.025, s * zz, 20); c.rotation.y = -Math.atan(0.28 * s * zz); add(chassis, c, 'Projecteur avant LED', ''); });
    onB(0.04, 0.016, 0.34, 0.006, M.drl, 1.105, s * 0.8, 'Feu de jour LED');
    onB(0.04, 0.12, 0.016, 0.006, M.drl, 1.045, s * 0.965, 'Feu de jour LED');
    onB(0.04, 0.04, 0.12, 0.015, M.amber, 0.92, s * 0.9, 'Clignotant');
    onB(0.036, 0.075, 0.075, 0.035, M.gloss, 0.8, s * 0.82, 'Antibrouillard LED');
    { const c = cyl(0.03, 0.03, M.head, 'x', bsx(s * 0.82) + 0.01, 0.8, s * 0.82, 18); c.rotation.y = -Math.atan(0.28 * s * 0.82); add(chassis, c, 'Antibrouillard LED', ''); }
    onB(0.036, 0.04, 0.18, 0.015, s < 0 ? M.blueA : M.blueB, 0.8, s * 0.5, 'Feu bleu à éclats avant', 'Avertisseur lumineux prioritaire (LED).');
    add(chassis, cyl(0.028, 0.06, M.chrome, 'x', 4.14, 0.6, s * 0.45, 12), 'Anneau de remorquage', '', 'body');
  });

  /* =====================================================================
     CABINE DOUBLE MODERNE (crew-cab 6 places)
     ===================================================================== */
  const cab = new THREE.Group(); cab.name = 'FPT_Cabine'; root.add(cab);
  const CR = 0.3, CX0 = 1.0, CY0 = 0.96, WY0 = 1.96, WY1 = 2.94, CYT = 3.06, ZF = BW - CR, ZW = ZF - 0.07;
  const NOTCH = 0.76, yb = x => { const dx = x - FA; return Math.abs(dx) < NOTCH ? Math.max(CY0, WR + Math.sqrt(NOTCH * NOTCH - dx * dx)) : CY0; };
  const xf = y => y < WY0 ? 3.99 - 0.05 * (y - CY0) / (WY0 - CY0) : 3.94 - 0.26 * Math.pow((y - WY0) / (CYT - WY0), 1.25);
  const fz = (z, y) => xf(y) - 0.13 * Math.pow(z / ZF, 2);
  const face = (zA, zB, yA, yB, o, mat, nz, ny) => surf(lin(zA, zB, nz || 16), lin(yA, yB, ny || 8), (z, y) => [fz(z, y) + o, y, z], mat);
  const faceF = (f, nu, nv, o, mat) => surf(lin(0, 1, nu), lin(0, 1, nv), (u, v) => { const p = f(u, v); return [fz(p[0], p[1]) + o, p[1], p[0]]; }, mat);
  add(cab, face(-ZF, ZF, CY0, WY0, 0, M.paint), 'Face avant de cabine', 'Cabine double avancée 6 places.', 'body');
  add(cab, face(-ZF, ZF, WY1, CYT, 0, M.paint, 16, 2), 'Face avant de cabine', '', 'body');
  [-1, 1].forEach(s => add(cab, face(s * ZW, s * ZF, WY0, WY1, 0, M.gloss, 1, 6), 'Montant de pare-brise', '', 'body'));
  add(cab, face(-ZW, ZW, WY0, WY0 + 0.03, 0.002, M.gloss, 16, 1), 'Encadrement de pare-brise', '', 'body');
  add(cab, face(-ZW, ZW, WY1 - 0.03, WY1, 0.002, M.gloss, 16, 1), 'Encadrement de pare-brise', '', 'body');
  add(cab, face(-ZW, ZW, WY0 + 0.02, WY1 - 0.02, 0.006, M.glass, 16, 6), 'Pare-brise', 'Pare-brise panoramique feuilleté.', 'cabin');
  // livrée à chevrons rouge / jaune (face avant et bandeau supérieur)
  function chevMat(wm, hm, per) {
    const t = canvasTex(512, Math.round(512 * hm / wm), (c, w, h) => {
      const img = c.createImageData(w, h);
      for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
        const X = (px / w - 0.5) * wm, Y = (1 - py / h) * hm, k = Math.floor((Y + Math.abs(X)) / per) % 2, i = (py * w + px) * 4;
        const col = k ? [246, 196, 0] : [176, 14, 22]; img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255;
      }
      c.putImageData(img, 0, 0);
    });
    return phys({ color: 0xffffff, map: t || null, roughness: 0.3, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x201400, emissiveIntensity: 0.15, side: DS });
  }
  const M_chevF = chevMat(2 * ZF, WY0 - 1.12, 0.2), M_chevT = chevMat(2 * ZF, CYT - WY1, 0.2);
  add(cab, face(-ZF, ZF, 1.12, WY0 - 0.02, 0.003, M_chevF, 20, 10), 'Balisage à chevrons', 'Chevrons rétroréfléchissants rouge / jaune de face avant.', 'body');
  add(cab, face(-ZF, ZF, WY1, CYT, 0.003, M_chevT, 20, 2), 'Balisage à chevrons', '', 'body');
  const hw = y => lerp(0.6, 0.5, (y - 1.18) / 0.3);
  const grM = std({ color: 0xffffff, map: T_hex || null, normalMap: T_hexN || null, roughness: 0.5, metalness: 0.3, side: DS });
  const gr = faceF((u, v) => { const y = lerp(1.18, 1.48, v); return [lerp(-hw(y), hw(y), u), y]; }, 12, 4, 0.006, grM); uvS(gr.geometry, 12, 3);
  add(cab, gr, 'Calandre', 'Grille d\'entrée d\'air du radiateur.', 'body');
  add(cab, faceF((u, v) => { const y = lerp(1.48, 1.52, v); return [lerp(-hw(1.48) - 0.03, hw(1.48) + 0.03, u), y]; }, 10, 1, 0.008, M.gloss), 'Calandre', '', 'body');
  add(cab, faceF((u, v) => { const y = 1.32 + v * 0.03; return [lerp(-hw(y), hw(y), u), y]; }, 10, 1, 0.01, M.gloss), 'Calandre', '', 'body');
  add(cab, face(-ZW, ZW, WY1, WY1 + 0.06, 0.006, M.gloss, 16, 1), 'Pare-soleil', '', 'body');
  [-1, 1].forEach(s => {
    const cor = (p0, p1, y0, y1, o, mat, nv) => surf(lin(p0, p1, 8), lin(y0, y1, nv || 6), (ph, y) => { const cx = fz(s * ZF, y) - CR, r = CR + o; return [cx + r * Math.cos(ph), y, s * (ZF + r * Math.sin(ph))]; }, mat);
    add(cab, cor(0, Math.PI / 2, CY0, WY0, 0, M.paint, 8), 'Angle de cabine', '', 'body');
    add(cab, cor(0, Math.PI / 2, WY1, CYT, 0, M.paint, 2), 'Angle de cabine', '', 'body');
    add(cab, cor(0.12, Math.PI / 2 - 0.1, WY0 + 0.03, WY1 - 0.03, 0.002, M.glass, 6), 'Vitrage d\'angle', 'Custode vitrée panoramique : visibilité latérale du conducteur.', 'cabin');
    [[0, 0.12], [Math.PI / 2 - 0.1, Math.PI / 2]].forEach(([p0, p1]) => add(cab, cor(p0, p1, WY0, WY1, 0.003, M.gloss, 4), 'Montant d\'angle', '', 'body'));
    add(cab, cor(0, Math.PI / 2, WY0, WY0 + 0.03, 0.003, M.gloss, 1), 'Montant d\'angle', '', 'body');
    add(cab, cor(0, Math.PI / 2, WY1 - 0.03, WY1, 0.003, M.gloss, 1), 'Montant d\'angle', '', 'body');
  });
  // flancs de cabine : portes AV 2,75–3,68 / pied B / porte AR 1,72–2,67 / panneau fixe 1,0–1,72
  const FD = [2.72, 3.56], RD = [1.72, 2.64];
  [-1, 1].forEach(s => {
    const z = s * BW;
    add(cab, surf(lin(0, 1, 2), lin(CY0, CYT, 8), (u, y) => [lerp(Math.min(FD[1], fz(s * ZF, y) - CR - 0.01), fz(s * ZF, y) - CR, u), y, z], M.paint), 'Paroi latérale de cabine', '', 'body');
    add(cab, slab(lin(CX0, RD[0], 3), lin(CY0, WY0 - 0.02, 3), (x, y) => [x, y, z], [0, 0, -s * 0.04], M.paint), 'Paroi latérale de cabine', '', 'body');
    add(cab, surf(lin(CX0 + 0.08, RD[0] - 0.05, 2), lin(WY0 + 0.02, WY1 - 0.06, 2), (x, y) => [x, y, s * (BW + 0.002)], M.glass), 'Vitre latérale arrière', 'Verre trempé teinté.', 'cabin');
    [[CX0, CX0 + 0.08, WY0 - 0.02, CYT], [RD[0] - 0.05, RD[0], WY0 - 0.02, CYT], [CX0, RD[0], WY0 - 0.02, WY0 + 0.02]].forEach(([a, b2, c, d]) => add(cab, slab(lin(a, b2, 2), lin(c, d, 3), (x, y) => [x, y, z], [0, 0, -s * 0.03], M.gloss), 'Montant arrière de cabine', '', 'body'));
    add(cab, slab(lin(0, 1, 1), lin(0, 1, 8), (u, v) => { const x = lerp(RD[1], FD[0], u); return [x, lerp(yb(x), CYT, v), z]; }, [0, 0, -s * 0.04], M.gloss), 'Pied milieu', '', 'body');
    add(cab, slab(lin(CX0, FD[1], 8), lin(WY1 - 0.02, CYT, 1), (x, y) => [x, y, z], [0, 0, -s * 0.04], M.gloss), 'Encadrement de vitrage', '', 'body');
    // marquage de contour jaune sur la cabine
    add(cab, surf(lin(CX0, RD[0], 4), lin(CY0 + 0.02, CY0 + 0.08, 1), (x, y) => [x, y, s * (BW + 0.005)], M.stripe), 'Marquage de contour', 'Contour rétroréfléchissant jaune.', 'body');
    add(cab, surf(lin(RD[1], FD[0], 2), lin(0, 1, 1), (x, v) => [x, yb(x) + 0.02 + 0.06 * v, s * (BW + 0.005)], M.stripe), 'Marquage de contour', '', 'body');
    // seuil intérieur : ferme le dessous du plancher de cabine aux baies de portes
    add(cab, surf(lin(CX0 + 0.05, 3.5, 30), lin(0, 1, 2), (x, v) => [x, lerp(yb(x), 1.47, v), s * (BW - 0.075)], M.plastic), 'Seuil de cabine', 'Contremarche et seuil d\'accès au poste d\'équipage.', 'cabin');
    add(cab, surf(lin(CX0 + 0.05, 3.5, 30), lin(0, 1, 1), (x, v) => [x, yb(x), s * lerp(BW - 0.075, BW - 0.01, v)], M.plastic), 'Seuil de cabine', '', 'cabin');
    add(cab, surf(lin(0, 1, 1), lin(CY0 + 0.02, CYT - 0.04, 12), (u, y) => { const xc = fz(s * ZF, y) - CR; return [xc - 0.07 + 0.06 * u, y, s * (BW + 0.005)]; }, M.stripe), 'Marquage de contour', '', 'body');
    add(cab, surf(lin(CX0 + 0.01, CX0 + 0.07, 1), lin(CY0 + 0.02, CYT, 8), (x, y) => [x, y, s * (BW + 0.005)], M.stripe), 'Marquage de contour', '', 'body');
    // élargisseur de roue avant noir
    const fa = new THREE.Shape(); fa.absarc(FA, WR, NOTCH + 0.02, 0.12, Math.PI - 0.12, false); fa.absarc(FA, WR, 0.64, Math.PI - 0.12, 0.12, true);
    const fag = new THREE.ExtrudeGeometry(fa, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: LITE ? 1 : 2, curveSegments: LITE ? 2 : 32 }); fag.translate(0, 0, s > 0 ? 1.16 : -1.26);
    add(cab, mesh(fag, M.gloss), 'Élargisseur d\'aile avant', 'Aile noire enveloppant la roue avant.', 'body');
    // poignées de maintien, courtes et le long des baies
    add(cab, rod(V(FD[1] + 0.05, 1.3, s * (BW + 0.05)), V(FD[1] + 0.05, 2.1, s * (BW + 0.05)), 0.016, M.chrome), 'Poignée de maintien', '', 'body');
    add(cab, rod(V(RD[0] - 0.06, 1.3, s * (BW + 0.05)), V(RD[0] - 0.06, 2.1, s * (BW + 0.05)), 0.016, M.chrome), 'Poignée de maintien', '', 'body');
    // rétroviseurs sur bras depuis le montant
    const mir = new THREE.Group();
    /* V649 : rétroviseurs d'un seul tenant — deux bras (haut/bas) partent du
       montant, une tige verticale porte les deux boîtiers, qui se touchent. */
    const MZ = s * 1.53, MX = 3.86;
    // V652: platine continue solidaire du montant A, côté extérieur de la baie.
    const mountX=y=>fz(s*ZF,y)-CR-.025;
    mir.add(beam(V(mountX(2.02),2.02,s*(BW+.022)),V(mountX(2.86),2.86,s*(BW+.022)),.065,.065,M.gloss));
    [2.70,2.14].forEach(y=>mir.add(box(.09,.12,.035,M.gloss,mountX(y),y,s*(BW+.038))));
    mir.add(beam(V(mountX(2.70), 2.70, s * (BW+.05)), V(MX + 0.05, 2.70, MZ), 0.045, 0.045, M.gloss));
    mir.add(beam(V(mountX(2.14), 2.14, s * (BW+.05)), V(MX + 0.05, 2.14, MZ), 0.035, 0.035, M.gloss));
    mir.add(rod(V(MX + 0.05, 2.05, MZ), V(MX + 0.05, 2.79, MZ), 0.02, M.gloss));
    [2.70, 2.14].forEach(y => mir.add(cyl(0.03, 0.05, M.gloss, 'y', MX + 0.05, y, MZ, 12)));
    mir.add(rbox(0.12, 0.42, 0.26, 0.07, M.gloss, MX, 2.53, MZ));
    mir.add(rbox(0.01, 0.38, 0.22, 0.04, M.mirror, MX - 0.063, 2.53, MZ));
    mir.add(rbox(0.12, 0.21, 0.24, 0.06, M.gloss, MX, 2.21, MZ));
    mir.add(rbox(0.01, 0.17, 0.2, 0.03, M.mirror, MX - 0.063, 2.21, MZ));
    mir.add(rbox(0.02, 0.02, 0.18, 0.01, M.amber, MX + 0.06, 2.72, MZ));
    add(cab, mir, 'Rétroviseur', 'Rétroviseurs principal et grand angle.', 'body');
    // portes
    [[FD[0], FD[1], 'AV'], [RD[0], RD[1], 'AR']].forEach(([x0, x1, pos]) => {
      const name = 'door' + (pos === 'AV' ? 'F' : 'R') + (s < 0 ? 'L' : 'R');
      const pv = new THREE.Group(); pv.position.set(x1, 0, z); cab.add(pv);
      const g = new THREE.Group(); g.position.set(-x1, 0, -z); pv.add(g);
      const xe = pos === 'AV' ? (y => Math.min(x1, fz(s * ZF, y) - CR - 0.01)) : (() => x1);
      g.add(slab(lin(0, 1, 16), lin(0, 1, 6), (u, v) => { const xb = lerp(x0, x1, u), y = lerp(yb(xb) + 0.02, WY0, v); return [lerp(x0, xe(y), u), y, z]; }, [0, 0, -s * 0.06], M.paint));
      g.add(slab(lin(0, 1, 2), lin(WY0, WY1 - 0.02, 3), (u, y) => [lerp(x0, x0 + 0.05, u), y, z], [0, 0, -s * 0.03], M.gloss));
      g.add(slab(lin(0, 1, 2), lin(WY0, WY1 - 0.02, 6), (u, y) => [lerp(xe(y) - 0.05, xe(y), u), y, z], [0, 0, -s * 0.03], M.gloss));
      g.add(slab(lin(0, 1, 4), lin(WY1 - 0.07, WY1 - 0.02, 2), (u, y) => [lerp(x0, xe(y), u), y, z], [0, 0, -s * 0.03], M.gloss));
      const gl = surf(lin(0, 1, 2), lin(WY0 + 0.01, WY1 - 0.07, 6), (u, y) => [lerp(x0 + 0.05, xe(y) - 0.05, u), y, s * (BW + 0.002)], M.glass); g.add(gl);
      g.add(surf(lin(x0, x1, 16), lin(0, 1, 1), (x, v) => [x, yb(x) + 0.04 + 0.06 * v, s * (BW + 0.004)], M.stripe));
      g.add(surf(lin(x0, x1, 2), lin(1.55, 1.59, 1), (x, y) => [x, y, s * (BW + 0.004)], M.stripe));
      g.add(rbox(0.2, 0.045, 0.035, 0.02, M.gloss, x0 + 0.2, 1.75, s * (BW + 0.015)));
      const zi = s * (BW - 0.063);
      g.add(surf(lin(x0 + 0.03, x1 - 0.03, 12), lin(0, 1, 3), (x, v) => [x, lerp(yb(x) + 0.08, WY0 - 0.02, v), zi], M.trimInt));
      g.add(rbox(x1 - x0 - 0.2, 0.05, 0.08, 0.02, M.vinyl, (x0 + x1) / 2, 1.72, zi - s * 0.04));
      g.add(rbox(x1 - x0 - 0.25, 0.14, 0.05, 0.02, M.plastic, (x0 + x1) / 2, 1.3, zi - s * 0.025));
      g.add(cyl(0.065, 0.01, M.hole, 'z', x1 - 0.2, 1.48, zi - s * 0.006, 20));
      g.add(rbox(0.11, 0.025, 0.02, 0.008, M.chrome, x1 - 0.18, 1.8, zi - s * 0.02));
      const lab = 'Porte ' + (pos === 'AV' ? 'avant ' : 'arrière ') + (s < 0 ? 'gauche' : 'droite');
      T(pv, lab, pos === 'AV' ? (s < 0 ? 'Porte conducteur.' : 'Porte chef d\'agrès.') + ' Touchez pour ouvrir / fermer.' : 'Porte d\'accès aux places équipiers. Touchez pour ouvrir / fermer.', 'body', name);
      T(gl, 'Vitre de porte', 'Verre trempé teinté.', 'body', name);
      openable(name, lab, 'Porte ' + pos + ' ' + (s < 0 ? 'G' : 'D'), [[pv, 'rotation', 'y', 0, s * 1.2]]);
    });
  });
  add(cab, box(0.05, CYT - CY0, 2 * BW, M.paint, CX0 + 0.025, (CY0 + CYT) / 2, 0), 'Paroi arrière de cabine', '', 'body');
  add(cab, rbox(3.75 - CX0, 0.18, 2 * BW, 0.14, M.paint, (CX0 + 3.75) / 2, CYT + 0.03, 0), 'Pavillon de cabine', '', 'body');
  add(cab, rbox(2.4, 0.03, 2.1, 0.015, M.white, (CX0 + 3.72) / 2 - 0.08, CYT + 0.12, 0), 'Pavillon de cabine', '', 'body');
  add(cab, rbox(0.34, 0.06, 2.0, 0.03, M.gloss, 3.5, CYT + 0.16, 0), 'Rampe lumineuse LED', 'Feux bleus à éclats LED, feux de scène et sirène.', 'body');
  [-1, 1].forEach(s => add(cab, rbox(0.3, 0.08, 0.9, 0.035, s < 0 ? M.blueA : M.blueB, 3.5, CYT + 0.22, s * 0.52), 'Feu bleu à éclats', 'Avertisseur lumineux prioritaire (LED).', 'body'));
  add(cab, rbox(0.3, 0.07, 0.1, 0.02, M.ledStrip, 3.5, CYT + 0.2, 0), 'Feux de scène', '', 'body');
  [-1, 1].forEach(s => { const wl = new THREE.Group(); wl.add(rbox(0.12, 0.14, 0.16, 0.04, M.gloss, 3.62, CYT + 0.2, s * 1.08)); wl.add(rbox(0.01, 0.1, 0.12, 0.02, M.ledStrip, 3.685, CYT + 0.2, s * 1.08)); wl.add(rod(V(3.6, CYT + 0.05, s * 1.08), V(3.6, CYT + 0.13, s * 1.08), 0.015, M.gloss)); add(cab, wl, 'Projecteur de travail', 'Éclairage de zone d\'intervention.', 'body'); });
  // intérieur
  [-1, 1].forEach(s => add(cab, bx(2.8, 0.03, 0.8, M.rubberMat, 2.4, 1.48, s * 0.82, [14, 4]), 'Tapis de sol', 'Plancher revêtu, facile à nettoyer.', 'cabin'));
  add(cab, rbox(1.0, 0.22, 0.8, 0.06, M.rubberMat, 3.25, 1.58, 0), 'Tunnel moteur', '', 'cabin');
  add(cab, bx(1.7, 0.03, 0.8, M.rubberMat, 1.9, 1.48, 0, [8, 4]), 'Tapis de sol', '', 'cabin');
  add(cab, box(2.5, 0.04, 2 * BW - 0.12, M.chassis, 2.26, 1.44, 0), 'Plancher de cabine', '', 'cabin');
  add(cab, bx(2.3, 0.02, 2.4, M.headliner, 2.18, CYT - 0.1, 0, [6, 6]), 'Garnissage de pavillon', '', 'cabin');
  add(cab, rbox(0.3, 0.1, 1.6, 0.04, M.dashTop, 3.4, CYT - 0.17, 0), 'Console de pavillon', 'Rangements, radios portatives et éclairage.', 'cabin');
  [-0.5, 0.5].forEach(z => add(cab, rbox(0.1, 0.012, 0.16, 0.005, M.ledStrip, 3.3, CYT - 0.22, z), 'Liseuse', '', 'cabin'));
  [-0.2, 0, 0.2].forEach(z => add(cab, rbox(0.06, 0.16, 0.05, 0.015, M.plastic, 3.3, CYT - 0.3, z), 'Radio portative', 'Radio portative en charge.', 'cabin'));
  [2.25, 1.55].forEach(x => [-1, 1].forEach(s => add(cab, rod(V(x - 0.15, CYT - 0.12, s * 0.9), V(x + 0.15, CYT - 0.12, s * 0.9), 0.012, M.vinyl), 'Poignée de maintien', '', 'cabin')));
  /* =====================================================================
     POSTE DE CONDUITE
     ===================================================================== */
  const dashDyn = [];
  const DS_ = { speed: 0, rpm: 0, rpmT: 650, gear: 'N', pto: false, awd: false, park: true, lights: false, t: 0, acc: 0 };
  const mLamp = c => std({ color: 0x111111, emissive: c, emissiveIntensity: 0.05, roughness: 0.3 });
  const M_ptoL = mLamp(0x2cff6a), M_awdL = mLamp(0xffb020), M_gearL = mLamp(0x9fd6ff);
  const texMat = (t, em) => t ? std({ color: 0xffffff, map: t, emissive: em ? 0xffffff : 0x000000, emissiveMap: em ? t : null, emissiveIntensity: em ? 0.9 : 0, roughness: 0.35 }) : std({ color: 0x1a1c20, roughness: 0.4 });

  // ---- planche de bord (profil tiré sur toute la largeur)
  const dsh = new THREE.Shape();
  [[3.8, 2.0], [3.56, 2.05], [3.43, 2.02], [3.36, 1.92], [3.37, 1.78], [3.42, 1.64], [3.52, 1.54], [3.8, 1.5]].forEach((p, i) => i ? dsh.lineTo(p[0], p[1]) : dsh.moveTo(p[0], p[1]));
  const dg = new THREE.ExtrudeGeometry(dsh, { depth: 1.8, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 4, curveSegments: 8 }); dg.translate(0, 0, -0.9);
  add(cab, mesh(dg, M.dash), 'Planche de bord', 'Planche de bord moussée grainée, orientée vers le conducteur.', 'cabin');
  add(cab, rbox(0.34, 0.035, 1.8, 0.015, M.dashTop, 3.62, 2.05, 0), 'Dessus de planche', 'Surface anti-reflets sous le pare-brise.', 'cabin');
  add(cab, rbox(0.012, 0.012, 1.7, 0.005, M.chrome, 3.44, 2.035, 0), 'Jonc décoratif', '', 'cabin');
  // capot d'instruments
  const hoodG = new THREE.CylinderGeometry(0.2, 0.2, 0.6, 28, 1, true, Math.PI * 0.5, Math.PI * 0.72); hoodG.rotateX(Math.PI / 2);
  add(cab, at(mesh(hoodG, M.dashTop), 3.43, 1.955, -0.6), 'Casquette du combiné', 'Pare-soleil du combiné d\'instruments.', 'cabin');
  [-0.9, -0.3].forEach(z => add(cab, rbox(0.2, 0.16, 0.02, 0.02, M.dashTop, 3.4, 1.99, z), 'Casquette du combiné', '', 'cabin'));

  // ---- combiné d'instruments numérique (compte-tours + tachymètre + écran central)
  let cluTex = null, cluCtx = null;
  if (hasDoc) { const c = document.createElement('canvas'); c.width = LITE ? 512 : 1024; c.height = LITE ? 192 : 384; cluCtx = c.getContext('2d'); if (LITE) cluCtx.scale(0.5, 0.5); cluTex = new THREE.CanvasTexture(c); if ('colorSpace' in cluTex) cluTex.colorSpace = 'srgb'; else cluTex.encoding = THREE.sRGBEncoding; cluTex.anisotropy = 4; }
  function dial(c, cx, cy, r, max, val, major, minor, lab, unit, red, green) {
    const a0 = Math.PI * 0.75, span = Math.PI * 1.5, A = v => a0 + span * Math.min(1, Math.max(0, v / max));
    const g = c.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.05); g.addColorStop(0, '#101820'); g.addColorStop(1, '#05080b');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r * 1.04, 0, Math.PI * 2); c.fill();
    c.lineWidth = 10; c.strokeStyle = '#1b2733'; c.beginPath(); c.arc(cx, cy, r * 0.92, a0, a0 + span); c.stroke();
    if (green) { c.strokeStyle = '#1fbf5b'; c.beginPath(); c.arc(cx, cy, r * 0.92, A(green[0]), A(green[1])); c.stroke(); }
    if (red) { c.strokeStyle = '#e0302a'; c.beginPath(); c.arc(cx, cy, r * 0.92, A(red), a0 + span); c.stroke(); }
    c.strokeStyle = '#58c3ff'; c.lineWidth = 10; if (!LITE) { c.shadowColor = '#58c3ff'; c.shadowBlur = 12; } c.beginPath(); c.arc(cx, cy, r * 0.92, a0, A(val)); c.stroke(); c.shadowBlur = 0;
    for (let v = 0; v <= max + 1e-6; v += minor) {
      const a = A(v), mj = Math.abs(v / major - Math.round(v / major)) < 1e-6, r1 = r * (mj ? 0.74 : 0.8);
      c.strokeStyle = mj ? '#e8f2fb' : '#6f8294'; c.lineWidth = mj ? 4 : 2;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.lineTo(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86); c.stroke();
      if (mj) { c.fillStyle = '#e8f2fb'; c.font = 'bold 22px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab(v), cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6); }
    }
    const a = A(val); c.strokeStyle = '#ff4a3a'; c.lineWidth = 6; if (!LITE) { c.shadowColor = '#ff4a3a'; c.shadowBlur = 10; }
    c.beginPath(); c.moveTo(cx - Math.cos(a) * r * 0.1, cy - Math.sin(a) * r * 0.1); c.lineTo(cx + Math.cos(a) * r * 0.84, cy + Math.sin(a) * r * 0.84); c.stroke(); c.shadowBlur = 0;
    c.fillStyle = '#1b2733'; c.beginPath(); c.arc(cx, cy, r * 0.16, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#9fb3c6'; c.font = '16px Arial'; c.textAlign = 'center'; c.fillText(unit, cx, cy + r * 0.42);
  }
  function drawCluster() {
    if (!cluCtx) return; const c = cluCtx, S = DS_;
    c.fillStyle = '#020406'; c.fillRect(0, 0, 1024, 384);
    dial(c, 190, 196, 170, 3000, S.rpm, 500, 100, v => String(v / 100), 'tr/min × 100', 2500, [1000, 1600]);
    dial(c, 834, 196, 170, 125, S.speed, 20, 5, v => String(v), 'km/h', null, null);
    c.fillStyle = '#e8f2fb'; c.font = 'bold 64px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(Math.round(S.speed)), 834, 276);
    // écran central
    c.fillStyle = '#0a1219'; c.fillRect(390, 36, 244, 300); c.strokeStyle = '#1e2d3a'; c.lineWidth = 2; c.strokeRect(390, 36, 244, 300);
    c.fillStyle = S.gear === 'N' ? '#9fd6ff' : '#2cff6a'; c.font = 'bold 72px Arial'; c.fillText(S.gear, 512, 92);
    c.fillStyle = '#7f8a96'; c.font = '15px Arial'; c.fillText('Boîte automatisée', 512, 134);
    const tile = (x, y, on, txt, col) => { c.fillStyle = on ? col : '#16212b'; c.fillRect(x, y, 104, 40); c.fillStyle = on ? '#071008' : '#4c5a66'; c.font = 'bold 20px Arial'; c.fillText(txt, x + 52, y + 21); };
    tile(402, 150, S.pto, 'POMPE', '#2cff6a'); tile(518, 150, S.awd, '4x4', '#ffb020');
    const bar = (y, lab, v, col) => { c.fillStyle = '#9fb3c6'; c.font = '14px Arial'; c.textAlign = 'left'; c.fillText(lab, 402, y + 7); c.fillStyle = '#16212b'; c.fillRect(480, y, 142, 14); c.fillStyle = col; c.fillRect(480, y, 142 * v, 14); c.textAlign = 'center'; };
    bar(206, 'Gazole', 0.78, '#e8f2fb'); bar(228, 'AdBlue', 0.64, '#58c3ff'); bar(250, 'Air 1', 0.9, '#2cff6a'); bar(272, 'Air 2', 0.88, '#2cff6a');
    c.fillStyle = '#7f8a96'; c.font = '15px Arial'; c.fillText('048 215 km    84 °C    12:00', 512, 314);
    // témoins
    const lamp = (x, on, col, txt) => { c.fillStyle = on ? col : '#10171e'; c.beginPath(); c.arc(x, 362, 13, 0, Math.PI * 2); c.fill(); c.fillStyle = on ? '#050505' : '#2c3844'; c.font = 'bold 13px Arial'; c.fillText(txt, x, 363); };
    lamp(420, S.park, '#ff3b30', 'P'); lamp(452, true, '#ff3b30', '⚲'); lamp(484, S.lights, '#2cff6a', '≡D'); lamp(516, S.lights, '#3a8cff', '✦'); lamp(548, S.pto, '#2cff6a', 'PDF'); lamp(580, S.awd, '#ffb020', '4WD'); lamp(612, false, '#ffb020', '!');
    if (cluTex) cluTex.needsUpdate = true;
  }
  const M_clu = cluTex ? std({ color: 0xffffff, map: cluTex, emissive: 0xffffff, emissiveMap: cluTex, emissiveIntensity: 1.0, roughness: 0.25 }) : std({ color: 0x0b0f14, roughness: 0.3 });
  const cluG = new THREE.Group(); cluG.position.set(3.345, 1.955, -0.6); cluG.rotation.z = -0.5; cab.add(cluG);
  cluG.add(rbox(0.02, 0.215, 0.56, 0.02, M.gloss, 0.012, 0, 0));
  const cluP = mesh(new THREE.PlaneGeometry(0.52, 0.195), M_clu); cluP.rotation.y = -Math.PI / 2; cluP.position.x = -0.001; cluG.add(cluP);
  T(cluG, 'Combiné d\'instruments numérique', 'Écran 12" : compte-tours (zone verte de pompage 1 000–1 600 tr/min), tachymètre, rapport engagé, témoins POMPE / 4x4, niveaux et pressions d\'air.', 'cabin');
  drawCluster();

  // ---- console centrale verticale
  const CX = 3.33, CZ = 0.02;
  add(cab, rbox(0.1, 0.32, 0.38, 0.03, M.dash, CX + 0.04, 1.66, CZ), 'Console centrale', 'Pupitre de commandes orienté vers le conducteur.', 'cabin');
  add(cab, rbox(0.03, 0.19, 0.32, 0.02, M.gloss, CX + 0.0, 1.915, CZ), 'Écran multimédia', 'Navigation, caméra de recul, aide à l\'intervention.', 'cabin');
  const csP = mesh(new THREE.PlaneGeometry(0.29, 0.165), M.screenC); csP.rotation.y = -Math.PI / 2; at(csP, CX - 0.017, 1.915, CZ); add(cab, csP, 'Écran multimédia', 'Navigation, caméra de recul, aide à l\'intervention.', 'cabin');
  // plaque des commandes d'engagement
  add(cab, rbox(0.02, 0.1, 0.34, 0.015, M.alu, CX - 0.012, 1.745, CZ), 'Platine d\'engagement', 'Commandes d\'engagement de la pompe incendie et de la transmission intégrale.', 'cabin');
  function capTex(txt, sub, col) {
    return canvasTex(128, 128, (c, w, h) => {
      c.fillStyle = '#16181c'; c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.fill();
      c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 54, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#f2f4f6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold ' + (txt.length > 3 ? 26 : 38) + 'px Arial'; c.fillText(txt, 64, 58); c.font = 'bold 14px Arial'; c.fillStyle = col; c.fillText(sub, 64, 92);
    });
  }
  function pushButton(name, label, short, info, z, txt, sub, col, lampMat, onChange) {
    const g = new THREE.Group(); g.position.set(CX - 0.022, 1.745, CZ + z); cab.add(g); dashDyn.push(g);
    g.add(cyl(0.036, 0.012, M.chrome, 'x', 0.004, 0, 0, 24));
    const ring = mesh(new THREE.TorusGeometry(0.032, 0.005, 8, 28), lampMat); ring.rotation.y = Math.PI / 2; ring.position.x = -0.004; g.add(ring);
    const cap = new THREE.Group(); g.add(cap);
    cap.add(cyl(0.027, 0.02, M.plastic, 'x', -0.006, 0, 0, 24));
    const face = mesh(new THREE.CircleGeometry(0.026, 24), texMat(capTex(txt, sub, col), true)); face.rotation.y = -Math.PI / 2; face.position.x = -0.0165; cap.add(face);
    T(g, label, info + ' Touchez pour enclencher / déclencher.', 'cabin', name);
    openable(name, label, short, [e => { cap.position.x = e > 0.02 && e < 0.98 ? 0.006 : 0; lampMat.emissiveIntensity = 0.05 + 2.4 * e; onChange(e > 0.5); }]);
  }
  pushButton('pto', 'Enclenchement pompe (PDF)', 'Pompe', 'Engage la prise de force : la pompe incendie est entraînée, le régime monte en plage de pompage.', -0.09, 'PDF', 'POMPE', '#2cff6a', M_ptoL, on => { DS_.pto = on; });
  pushButton('awd', 'Transmission intégrale 4x4', '4x4', 'Crabotage du pont avant pour les terrains meubles (chemins, accotements).', 0.03, '4x4', 'AWD', '#ffb020', M_awdL, on => { DS_.awd = on; });
  add(cab, rbox(0.012, 0.026, 0.07, 0.006, M.redGloss, CX - 0.03, 1.745, CZ + 0.13), 'Blocage de différentiel', 'Blocage de différentiel inter-roues.', 'cabin');
  // rangée d'interrupteurs basculants
  const swLab = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#16181c'; c.fillRect(0, 0, w, h); c.fillStyle = '#dfe6ec'; c.font = 'bold 15px Arial'; c.textAlign = 'center'; ['GYRO', 'SIRÈNE', 'DEUX-TONS', 'SCÈNE', 'PROJEC.', 'RALENT.'].forEach((t, i) => c.fillText(t.toUpperCase(), 43 + i * 85, 40)); });
  const swP = mesh(new THREE.PlaneGeometry(0.32, 0.03), texMat(swLab, true)); swP.rotation.y = -Math.PI / 2; at(swP, CX - 0.025, 1.68, CZ); add(cab, swP, 'Interrupteurs d\'urgence', 'Gyrophares, sirène, deux-tons, feux de scène, projecteurs, ralentisseur.', 'cabin');
  for (let k = 0; k < 6; k++) { const r = rbox(0.018, 0.034, 0.036, 0.008, M.plastic, CX - 0.03, 1.65, CZ - 0.15 + k * 0.06); r.rotation.z = (k % 2 ? 0.18 : -0.18); add(cab, r, 'Interrupteur basculant', '', 'cabin'); add(cab, rbox(0.004, 0.006, 0.012, 0.002, k < 2 ? M.blueA : M.amber, CX - 0.041, 1.66, CZ - 0.15 + k * 0.06), 'Témoin d\'interrupteur', '', 'cabin'); }
  [-0.1, 0, 0.1].forEach((z, k) => { add(cab, cyl(0.02, 0.02, M.plastic, 'x', CX - 0.02, 1.6, CZ + z, 20), 'Commande de climatisation', ['Température', 'Ventilation', 'Répartition'][k], 'cabin'); add(cab, box(0.004, 0.016, 0.004, M.ledStrip, CX - 0.031, 1.608, CZ + z), 'Commande de climatisation', '', 'cabin'); });

  // ---- boîte de vitesses (sélecteur au tableau) et frein de parc
  const gp = new THREE.Group(); gp.position.set(3.1, 1.69, -0.24); cab.add(gp);
  gp.add(rbox(0.46, 0.14, 0.2, 0.05, M.dash, 0, 0.07, 0));
  gp.add(rbox(0.44, 0.012, 0.18, 0.005, M.dashTop, 0, 0.142, 0));
  const gate = canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#101216'; c.fillRect(0, 0, w, h); c.font = 'bold 22px Arial'; c.textAlign = 'center'; [['R', '#ff6a5a'], ['N', '#9fd6ff'], ['D', '#2cff6a'], ['M', '#dfe6ec']].forEach(([t, cl], i) => { c.fillStyle = cl; c.fillText(t, 32, 26 + i * 28); }); });
  const gpl = mesh(new THREE.PlaneGeometry(0.045, 0.09), texMat(gate, true)); gpl.rotation.set(-Math.PI / 2, 0, Math.PI / 2); gpl.position.set(0.02, 0.15, 0.06); gp.add(gpl);
  const lever = new THREE.Group(); lever.position.set(0.02, 0.15, -0.02); gp.add(lever); dashDyn.push(lever);
  lever.add(at(mesh(new THREE.CylinderGeometry(0.018, 0.045, 0.05, 16), M.rubber), 0, 0.02, 0));
  lever.add(rod(V(0, 0.02, 0), V(0, 0.14, 0), 0.011, M.chrome));
  const kn = mesh(new THREE.SphereGeometry(0.034, 20, 14), M.leather); kn.scale.set(1, 1.25, 0.9); at(kn, 0, 0.165, 0); lever.add(kn);
  lever.add(rbox(0.012, 0.022, 0.018, 0.005, M_gearL, -0.03, 0.18, 0));
  T(gp, 'Sélecteur de boîte de vitesses', 'Boîte automatisée : R / N / D / M (+/-). Touchez pour passer N ↔ D.', 'cabin', 'gear');
  openable('gear', 'Sélecteur de boîte N / D', 'Boîte N/D', [e => { lever.rotation.z = 0.38 * e; M_gearL.emissiveIntensity = 0.3 + 1.6 * e; DS_.gear = e > 0.5 ? 'D' : 'N'; }]);
  const pk = new THREE.Group(); pk.position.set(3.0, 1.84, -0.3); cab.add(pk);
  pk.add(rbox(0.05, 0.03, 0.06, 0.01, M.dashTop, 0, 0, 0));
  const pkl = new THREE.Group(); pk.add(pkl); dashDyn.push(pkl);
  pkl.add(beam(V(0, 0.01, 0), V(-0.08, 0.05, 0), 0.014, 0.014, M.chrome));
  pkl.add(rbox(0.045, 0.034, 0.05, 0.014, M.yellow, -0.09, 0.056, 0));
  T(pk, 'Frein de parc pneumatique', 'Robinet de frein de parc (poignée jaune). Touchez pour serrer / desserrer.', 'cabin', 'frein');
  openable('frein', 'Frein de parc (desserrer)', 'Frein parc', [e => { pkl.rotation.z = -0.55 * e; DS_.park = e < 0.5; }]);

  // ---- volant multifonction et colonne
  const swTilt = new THREE.Group(); swTilt.position.set(3.14, 1.9, -0.6); swTilt.rotation.z = Math.PI - 0.97; cab.add(swTilt);
  const swSpin = new THREE.Group(); swTilt.add(swSpin);
  const tor = new THREE.TorusGeometry(0.235, 0.027, 14, 64); tor.rotateY(Math.PI / 2); swSpin.add(mesh(tor, M.leather));
  swSpin.add(rbox(0.07, 0.17, 0.2, 0.06, M.leather, 0.04, 0.02, 0));
  swSpin.add(rbox(0.006, 0.03, 0.05, 0.012, M.gloss, 0.076, -0.01, 0));
  [[0, 1, 0.034], [Math.PI, 1, 0.034], [Math.PI * 0.35, 0.9, 0.028], [Math.PI * 0.65, 0.9, 0.028]].forEach(([a, k, w]) => {
    const p0 = V(0.02, Math.sin(a) * 0.07, Math.cos(a) * 0.09), p1 = V(0, Math.sin(a) * 0.225, Math.cos(a) * 0.225);
    swSpin.add(beam(p0, p1, w, 0.02, M.vinyl));
  });
  const btnT = canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#121418'; c.fillRect(0, 0, w, h); c.fillStyle = '#dfe6ec'; c.font = 'bold 16px Arial'; c.textAlign = 'center'; ['+', '−', '◀', '▶'].forEach((t, i) => c.fillText(t, 16 + i * 32, 38)); });
  [-1, 1].forEach(k => { const p = mesh(new THREE.PlaneGeometry(0.07, 0.035), texMat(btnT, true)); p.rotation.y = Math.PI / 2; p.position.set(0.028, 0.0, k * 0.13); swSpin.add(p); });
  T(swSpin, 'Volant multifonction', 'Volant Ø 47 cm gainé cuir, airbag, commandes de régulateur, téléphone et ordinateur de bord.', 'cabin');
  add(swTilt, cyl(0.05, 0.3, M.vinyl, 'x', -0.2, 0, 0), 'Colonne de direction réglable', '', 'cabin');
  add(swTilt, rbox(0.14, 0.1, 0.13, 0.04, M.dash, -0.12, -0.01, 0), 'Carénage de colonne', '', 'cabin');
  [[-1, 'Commodo feux / clignotants', 0.0], [1, 'Commodo essuie-glaces', 0.02], [1, 'Commande de ralentisseur', -0.05]].forEach(([k, lab, dy]) => {
    add(swTilt, beam(V(-0.1, dy, k * 0.06), V(-0.09, dy - 0.02, k * 0.2), 0.016, 0.016, M.plastic), lab, 'Levier au volant.', 'cabin');
    add(swTilt, cyl(0.013, 0.03, M.plastic, 'z', -0.09, dy - 0.02, k * 0.2, 12), lab, '', 'cabin');
  });
  // pédalier
  const ped = new THREE.Group(); cab.add(ped);
  ped.add(rbox(0.035, 0.2, 0.08, 0.012, M.rubber, 3.6, 1.6, -0.46)); ped.children[0].rotation.z = 0.45;
  ped.add(rod(V(3.62, 1.9, -0.66), V(3.52, 1.66, -0.66), 0.012, M.chassis));
  ped.add(rbox(0.03, 0.085, 0.12, 0.012, M.rubber, 3.51, 1.64, -0.66));
  add(cab, ped, 'Pédalier', 'Pédale d\'accélérateur au plancher et pédale de frein suspendue (boîte automatisée, pas d\'embrayage).', 'cabin');
  add(cab, rbox(0.12, 0.03, 0.06, 0.01, M.rubber, 3.55, 1.5, -0.8), 'Repose-pied', '', 'cabin');

  // ---- côté chef d'agrès
  add(cab, rbox(0.02, 0.14, 0.4, 0.02, M.trimInt, 3.4, 1.8, 0.58), 'Boîte à gants', 'Documents de bord, plans ETARE.', 'cabin');
  add(cab, rbox(0.012, 0.03, 0.08, 0.008, M.chrome, 3.388, 1.84, 0.58), 'Boîte à gants', '', 'cabin');
  add(cab, rbox(0.16, 0.1, 0.3, 0.02, M.plastic, 3.46, 1.58, 0.42), 'Poste radio opérationnel', 'Poste radio embarqué avec combiné.', 'cabin');
  add(cab, rbox(0.03, 0.12, 0.05, 0.015, M.plastic, 3.37, 1.6, 0.25), 'Combiné radio', 'Combiné avec alternat.', 'cabin');
  add(cab, rbox(0.1, 0.02, 0.24, 0.01, M.rubberMat, 3.5, 2.07, 0.35), 'Vide-poches', '', 'cabin');
  // aérateurs ronds orientables
  [-0.84, -0.36, 0.2, 0.84].forEach(z => { const v = cyl(0.036, 0.02, M.gloss, 'x', 3.38, 1.9, z, 20); add(cab, v, 'Aérateur orientable', '', 'cabin'); for (let k = -1; k <= 1; k++) add(cab, box(0.004, 0.058, 0.006, M.dashTop, 3.368, 1.9, z + k * 0.018), 'Aérateur orientable', '', 'cabin'); });
  // pare-soleil
  [-0.55, 0.55].forEach(z => { const v = rbox(0.24, 0.02, 0.5, 0.01, M.trimInt, 3.56, CYT - 0.16, z); v.rotation.z = -0.25; add(cab, v, 'Pare-soleil', '', 'cabin'); });
  add(cab, rbox(0.06, 0.1, 0.03, 0.01, M.plastic, 3.66, CYT - 0.2, 0), 'Rétroviseur intérieur / caméra', '', 'cabin');

  // ---- sièges
  function belt(g, top, bot, tongueY, sx) {
    g.add(beam(top, bot, 0.004, 0.046, M.vinyl));
    const tg = rbox(0.012, 0.05, 0.03, 0.005, M.chrome, top.x + (bot.x - top.x) * 0.55, tongueY, sx); g.add(tg);
  }
  function truckSeat(x, z, label, info) {
    const s = Math.sign(z), g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(rbox(0.4, 0.06, 0.4, 0.02, M.chassis, 0, 1.52, 0));
    const bel = cyl(0.1, 0.14, M.rubber, 'y', 0, 1.62, 0, 20); g.add(bel);
    for (let k = 0; k < 3; k++) g.add(at(mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 20), M.rubber), 0, 1.57 + k * 0.045, 0).rotateX(Math.PI / 2));
    [-1, 1].forEach(k => { g.add(beam(V(-0.16, 1.56, k * 0.17), V(0.16, 1.72, k * 0.17), 0.018, 0.03, M.darkMetal)); g.add(beam(V(-0.16, 1.72, k * 0.17), V(0.16, 1.56, k * 0.17), 0.018, 0.03, M.darkMetal)); });
    g.add(rbox(0.46, 0.05, 0.46, 0.02, M.chassis, 0, 1.76, 0));
    g.add(rbox(0.05, 0.03, 0.06, 0.01, M.plastic, 0.12, 1.66, -s * 0.24));
    // assise
    g.add(rbox(0.48, 0.09, 0.34, 0.04, M.fabric, 0.02, 1.83, 0));
    [-1, 1].forEach(k => g.add(rbox(0.5, 0.13, 0.09, 0.045, M.vinyl, 0.02, 1.85, k * 0.21)));
    g.add(rbox(0.1, 0.11, 0.5, 0.05, M.vinyl, 0.25, 1.84, 0));
    // dossier
    const bk = new THREE.Group(); bk.position.set(-0.22, 1.86, 0); bk.rotation.z = 0.18; g.add(bk);
    bk.add(rbox(0.09, 0.56, 0.32, 0.04, M.fabric, 0.03, 0.31, 0));
    [0.18, 0.34, 0.5].forEach(y => bk.add(box(0.004, 0.006, 0.3, M.dashTop, 0.077, y, 0)));
    [-1, 1].forEach(k => { bk.add(rbox(0.14, 0.54, 0.1, 0.05, M.vinyl, 0.04, 0.3, k * 0.21)); bk.add(rbox(0.12, 0.14, 0.1, 0.04, M.vinyl, 0.03, 0.6, k * 0.19)); });
    bk.add(rbox(0.12, 0.7, 0.54, 0.05, M.plastic, -0.06, 0.36, 0));
    bk.add(rbox(0.1, 0.17, 0.3, 0.05, M.vinyl, 0.02, 0.8, 0));
    bk.add(rbox(0.07, 0.12, 0.26, 0.04, M.fabric, 0.06, 0.8, 0));
    [-1, 1].forEach(k => bk.add(rod(V(-0.01, 0.67, k * 0.08), V(-0.01, 0.73, k * 0.08), 0.008, M.chrome)));
    // accoudoir côté intérieur
    const ar = new THREE.Group(); ar.position.set(0, 0.3, -s * 0.29); bk.add(ar); ar.add(rbox(0.36, 0.07, 0.07, 0.03, M.vinyl, 0.16, 0, 0));
    // ceinture 3 points intégrée au siège
    belt(bk, V(0.06, 0.66, s * 0.2), V(0.1, 0.0, s * 0.26), 0.2, s * 0.26);
    g.add(beam(V(-0.18, 1.8, s * 0.26), V(0.18, 1.8, s * 0.26), 0.004, 0.046, M.vinyl));
    g.add(beam(V(-0.14, 1.72, -s * 0.24), V(-0.08, 1.9, -s * 0.24), 0.02, 0.02, M.vinyl));
    g.add(rbox(0.07, 0.03, 0.035, 0.01, M.plastic, -0.07, 1.93, -s * 0.24));
    g.add(rbox(0.02, 0.012, 0.03, 0.004, M.red, -0.045, 1.94, -s * 0.24));
    return add(cab, g, label, info, 'cabin');
  }
  truckSeat(2.62, -0.6, 'Siège conducteur à suspension pneumatique', 'Siège suspendu (soufflet et ciseaux), assise et dossier galbés, appui-tête intégré, accoudoir, ceinture 3 points intégrée au siège.');
  truckSeat(2.62, 0.6, 'Siège chef d\'agrès', 'Siège suspendu avec ceinture 3 points intégrée, proche de la radio et des commandes de la pompe.');
  function seat(x, z, w, label, info, ari) {
    const s = Math.sign(z) || 1, g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(rbox(0.36, 0.3, w - 0.14, 0.04, M.chassis, 0, 1.66, 0));
    g.add(rbox(0.5, 0.1, w - 0.12, 0.04, M.fabric, 0.01, 1.87, 0));
    [-1, 1].forEach(k => g.add(rbox(0.5, 0.14, 0.08, 0.035, M.vinyl, 0.01, 1.9, k * (w / 2 - 0.04))));
    g.add(rbox(0.08, 0.1, w - 0.1, 0.04, M.vinyl, 0.24, 1.88, 0));
    const bk = new THREE.Group(); bk.position.set(-0.24, 1.92, 0); bk.rotation.z = 0.14; g.add(bk);
    bk.add(rbox(0.1, 0.62, w - 0.14, 0.04, M.fabric, 0.02, 0.34, 0));
    [-1, 1].forEach(k => bk.add(rbox(0.15, 0.6, 0.08, 0.035, M.vinyl, 0.03, 0.34, k * (w / 2 - 0.04))));
    bk.add(rbox(0.14, 0.72, w, 0.05, M.vinyl, -0.06, 0.37, 0));
    if (ari) {
      bk.add(rbox(0.04, 0.5, 0.28, 0.02, M.vinyl, 0.1, 0.36, 0));
      bk.add(cyl(0.08, 0.48, M.compo, 'y', 0.17, 0.33, 0, 20));
      bk.add(at(mesh(new THREE.SphereGeometry(0.08, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.compo), 0.17, 0.57, 0));
      bk.add(cyl(0.081, 0.06, M.yellow, 'y', 0.17, 0.42, 0, 20));
      bk.add(cyl(0.02, 0.05, M.chrome, 'y', 0.17, 0.08, 0, 10));
      [-1, 1].forEach(k => bk.add(box(0.012, 0.5, 0.045, M.orange, 0.13, 0.4, k * 0.11)));
      bk.add(rbox(0.07, 0.16, 0.2, 0.03, M.plastic, 0.16, 0.72, 0));
    } else bk.add(rbox(0.1, 0.18, 0.26, 0.05, M.fabric, 0.0, 0.8, 0));
    belt(bk, V(0.09, 0.68, s * (w / 2 - 0.02)), V(0.12, 0.02, s * (w / 2 - 0.02)), 0.24, s * (w / 2 - 0.02));
    g.add(beam(V(-0.2, 1.86, s * (w / 2 - 0.02)), V(0.2, 1.86, s * (w / 2 - 0.02)), 0.004, 0.046, M.vinyl));
    g.add(rbox(0.07, 0.03, 0.035, 0.01, M.plastic, -0.1, 1.9, -s * (w / 2 - 0.03)));
    g.add(rbox(0.02, 0.012, 0.03, 0.004, M.red, -0.075, 1.91, -s * (w / 2 - 0.03)));
    return add(cab, g, label, info, 'cabin');
  }
  [-0.86, -0.29, 0.29, 0.86].forEach((zz, i) => seat(1.5, zz, 0.52, 'Siège équipier ' + (i + 1) + ' avec ARI', 'Appareil respiratoire isolant (bouteille composite 6,8 L à 300 bar) intégré au dossier, ceinture 3 points.', true));
  [-0.95, -0.55, 0.55, 0.95].forEach(zz => {
    const lg = new THREE.Group();
    lg.add(rbox(0.06, 0.2, 0.1, 0.02, M.plastic, CX0 + 0.08, 2.7, zz)); lg.add(cyl(0.032, 0.18, M.yellow, 'y', CX0 + 0.12, 2.72, zz, 14));
    lg.add(rbox(0.012, 0.012, 0.012, 0.004, M.green, CX0 + 0.115, 2.62, zz));
    add(cab, lg, 'Lampe portative en charge', 'Lampe d\'intervention sur chargeur.', 'cabin');
  });

  /* =====================================================================
     CAISSE ARRONDIE À COFFRES
     ===================================================================== */
  const bodyG = new THREE.Group(); bodyG.name = 'FPT_Caisse'; root.add(bodyG);
  const LXE = BX1 - 0.2, LXS = BX0 + 0.76, LG = 0.1, LW = (LXE - LXS - 2 * LG) / 3, LYA = 1.34;
  const LK = [{ id: 1, x0: LXE - LW, x1: LXE, y0: LYA, y1: 2.72, trav: true }, { id: 2, x0: LXE - 2 * LW - LG, x1: LXE - LW - LG, y0: LYA, y1: 2.72 }, { id: 3, x0: LXS, x1: LXS + LW, y0: LYA, y1: 2.72 }];
  const AR = 0.7, ARC = WR, AE = Math.sqrt(AR * AR - Math.pow(BY0 - ARC, 2)), AA = Math.asin((BY0 - ARC) / AR);
  function sideShape() {
    const sh = new THREE.Shape(); sh.moveTo(BX0 + R, BY0); sh.lineTo(RA - AE, BY0); sh.absarc(RA, ARC, AR, Math.PI - AA, AA, true); sh.lineTo(BX1, BY0); sh.lineTo(BX1, BY1 - R); sh.lineTo(BX0 + R, BY1 - R); sh.lineTo(BX0 + R, BY0);
    LK.forEach(L => { const h = new THREE.Path(); h.moveTo(L.x0, L.y0); h.lineTo(L.x0, L.y1); h.lineTo(L.x1, L.y1); h.lineTo(L.x1, L.y0); h.lineTo(L.x0, L.y0); sh.holes.push(h); });
    return sh;
  }
  const locker = new THREE.Group(); locker.name = 'FPT_Coffres'; root.add(locker);
  function shutter(name, label, short, info, cx, cz, w, y0, y1, face, zone) {
    const g = new THREE.Group(); g.position.set(cx, y1, cz); bodyG.add(g);
    const hgt = y1 - y0, geo = new THREE.PlaneGeometry(w, hgt, 1, 1); geo.translate(0, -hgt / 2, 0); uvS(geo, Math.max(1, w / 0.3), hgt / 0.07);
    g.add(mesh(geo, M.shutter));
    g.add(box(w - 0.02, 0.05, 0.03, M.frameBlack, 0, -hgt + 0.025, 0.012));
    g.add(rbox(w * 0.5, 0.03, 0.03, 0.012, M.chrome, 0, -hgt + 0.06, 0.035));
    if (face === 'z-') g.rotation.y = Math.PI; else if (face === 'x-') g.rotation.y = -Math.PI / 2;
    T(g, label, info + ' Touchez pour ouvrir / fermer le rideau.', zone, name);
    openable(name, label, short, [[g, 'scale', 'y', 1, 0.035]]);
    return g;
  }
  function frame(L, s) {
    const g = new THREE.Group(), zf = s * (BW + 0.006), w = L.x1 - L.x0, h = L.y1 - L.y0;
    g.add(box(w + 0.08, 0.1, 0.012, M.frameBlack, (L.x0 + L.x1) / 2, L.y1 + 0.03, zf));
    g.add(box(w + 0.08, 0.02, 0.012, M.frameBlack, (L.x0 + L.x1) / 2, L.y0 - 0.01, zf));
    [L.x0 - 0.02, L.x1 + 0.02].forEach(x => g.add(box(0.04, h + 0.12, 0.012, M.frameBlack, x, (L.y0 + L.y1) / 2 + 0.02, zf)));
    return add(bodyG, g, 'Cadre de coffre', 'Profilé aluminium anodisé noir.', 'body');
  }
  function lockerBox(L, s) {
    const cx = (L.x0 + L.x1) / 2, w = L.x1 - L.x0, h = L.y1 - L.y0, g = new THREE.Group();
    const zb = L.trav ? 0 : s * 0.595, d = L.trav ? 1.2 : 0.62, zc = L.trav ? 0 : s * 0.905;
    if (!L.trav) g.add(bx(w, h, 0.02, M.lockerAlu, cx, (L.y0 + L.y1) / 2, zb, [w * 2, h * 2]));
    if (!L.trav || s > 0) {
      const dd = L.trav ? 2 * BW - 0.08 : d, zz = L.trav ? 0 : zc;
      g.add(bx(w, 0.02, dd, M.floorPlate, cx, L.y0, zz, [w * 3, dd * 3])); g.add(bx(w, 0.02, dd, M.lockerAlu, cx, L.y1, zz));
      g.add(bx(0.02, h, dd, M.lockerAlu, L.x0, (L.y0 + L.y1) / 2, zz, [dd * 2, h * 2])); g.add(bx(0.02, h, dd, M.lockerAlu, L.x1, (L.y0 + L.y1) / 2, zz, [dd * 2, h * 2]));
    }
    [L.x0 + 0.025, L.x1 - 0.025].forEach(x => g.add(box(0.012, h - 0.1, 0.02, M.ledStrip, x, (L.y0 + L.y1) / 2, s * 1.16)));
    return add(locker, g, L.trav ? 'Coffre traversant' : 'Coffre ' + (s < 0 ? 'G' : 'D') + L.id, L.trav ? 'Coffre traversant accessible des deux côtés : écheveaux de tuyaux et lances.' : 'Coffre aluminium, plancher antidérapant, éclairage LED.', 'locker');
  }
  [-1, 1].forEach(s => {
    const sg = new THREE.ExtrudeGeometry(sideShape(), { depth: 0.04, bevelEnabled: false, curveSegments: 24 }); sg.translate(0, 0, s > 0 ? BW - 0.04 : -BW);
    add(bodyG, mesh(sg, M.paint), 'Caisse', 'Caisse composite / aluminium, coffres à rideaux.', 'body');
    add(bodyG, surf(lin(BX0 + R, BX1, 16), lin(0, Math.PI / 2, 6), (x, ph) => [x, BY1 - R + R * Math.sin(ph), s * (BW - R + R * Math.cos(ph))], M.paint), 'Caisse', '', 'body');
    add(bodyG, surf(lin(BY0, BY1 - R, 10), lin(0, Math.PI / 2, 6), (y, ph) => [BX0 + R - R * Math.cos(ph), y, s * (BW - R + R * Math.sin(ph))], M.paint), 'Angle arrière de caisse', '', 'body');
    add(bodyG, at(mesh(new THREE.SphereGeometry(R, 8, 6, s > 0 ? 0 : -Math.PI / 2, Math.PI / 2, 0, Math.PI / 2), M.paint), BX0 + R, BY1 - R, s * (BW - R)), 'Caisse', '', 'body');
    // bandeau d'arche noir qui suit la découpe de roue
    const ab = new THREE.Shape(); ab.absarc(RA, ARC, AR + 0.06, Math.PI - AA + 0.02, AA - 0.02, true); ab.absarc(RA, ARC, AR, AA - 0.02, Math.PI - AA + 0.02, false);
    const abg = new THREE.ExtrudeGeometry(ab, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: LITE ? 1 : 2, curveSegments: LITE ? 2 : 32 }); abg.translate(0, 0, s > 0 ? BW : -BW - 0.03);
    add(bodyG, mesh(abg, M.frameBlack), 'Passage de roue', 'Élargisseur de passage de roue.', 'body');
    // bandes rétroréfléchissantes interrompues au passage de roue
    [[BX0 + R, RA - AR - 0.08], [RA + AR + 0.08, BX1]].forEach(([a, b2]) => { const st = mesh(new THREE.PlaneGeometry(b2 - a, 0.08), M.stripe); if (s < 0) st.rotation.y = Math.PI; at(st, (a + b2) / 2, 0.905, s * (BW + 0.004)); add(bodyG, st, 'Bande rétroréfléchissante', '', 'body'); });
    const st2 = mesh(new THREE.PlaneGeometry(BX1 - BX0 - R, 0.035), M.stripe); if (s < 0) st2.rotation.y = Math.PI; at(st2, (BX0 + R + BX1) / 2, 2.825, s * (BW + 0.004)); add(bodyG, st2, 'Bande rétroréfléchissante', '', 'body');
    LK.forEach(L => {
      lockerBox(L, s); frame(L, s);
      const nm = (s < 0 ? 'L' : 'R') + L.id;
      shutter(nm, 'Rideau du coffre ' + (s < 0 ? 'G' : 'D') + L.id, L.trav ? 'Traversant ' + (s < 0 ? 'G' : 'D') : 'Coffre ' + (s < 0 ? 'G' : 'D') + L.id, 'Rideau aluminium à lames anodisées.', (L.x0 + L.x1) / 2, s * (BW - 0.03), L.x1 - L.x0, L.y0, L.y1, s > 0 ? 'z+' : 'z-', 'locker');
      add(bodyG, rbox(0.3, 0.06, 0.06, 0.02, M.ledStrip, (L.x0 + L.x1) / 2, 2.9, s * (BW - 0.01)), 'Feu de travail LED', 'Éclairage de zone d\'intervention.', 'body');
    });
    [0.4, -2.3].forEach(x => add(bodyG, rbox(0.1, 0.04, 0.02, 0.01, M.amber, x, 0.96, s * (BW + 0.01)), 'Feu de position latéral', '', 'body'));
    [[BX1 - 0.07, BX1 - 0.01], [BX0 + R, BX0 + R + 0.06]].forEach(([a, b2]) => { const v = mesh(new THREE.PlaneGeometry(b2 - a, BY1 - BY0 - 0.16), M.stripe); if (s < 0) v.rotation.y = Math.PI; at(v, (a + b2) / 2, (BY0 + BY1) / 2, s * (BW + 0.004)); add(bodyG, v, 'Marquage de contour', 'Contour rétroréfléchissant jaune.', 'body'); });
  });
  add(bodyG, box(0.04, BY1 - BY0, 2 * BW, M.paint, BX1 - 0.02, (BY0 + BY1) / 2, 0), 'Caisse', '', 'body');
  // coffres bas : ferment tout le dessous de caisse (sauf passage de roue)
  const LOW = [{ id: 1, x0: RA + AR + 0.07, x1: BX1 - 0.02 }, { id: 2, x0: BX0 + 0.04, x1: RA - AR - 0.07 }], LY0 = 0.4, LY1 = BY0;
  const lowItems = { 1: ['Cales de roue', 'Pelle et balai', 'Clés de barrage'], 2: ['Fourche et pioche', 'Seaux pliants', 'Absorbant'] };
  [-1, 1].forEach(s => LOW.forEach(L => {
    const w = L.x1 - L.x0, cx = (L.x0 + L.x1) / 2, h = LY1 - LY0, nm = (s < 0 ? 'L' : 'R') + 'B' + L.id;
    const g = new THREE.Group();
    g.add(bx(w, 0.02, 0.62, M.floorPlate, cx, LY0 + 0.01, s * 0.94, [w * 3, 2]));
    g.add(bx(w, h, 0.02, M.lockerAlu, cx, (LY0 + LY1) / 2, s * 0.63));
    [L.x0, L.x1].forEach(x => g.add(bx(0.02, h, 0.62, M.lockerAlu, x, (LY0 + LY1) / 2, s * 0.94)));
    g.add(box(w - 0.1, 0.012, 0.02, M.ledStrip, cx, LY1 - 0.03, s * 1.2));
    add(locker, g, 'Coffre bas ' + (s < 0 ? 'G' : 'D') + L.id, 'Coffre de bas de caisse à abattant : ' + lowItems[L.id].join(', ').toLowerCase() + '.', 'locker');
    lowItems[L.id].forEach((it, q) => add(locker, rbox(Math.min(0.5, w / 3.4), 0.2, 0.4, 0.04, [M.redGloss, M.orange, M.vinyl][q], L.x0 + w * (q + 0.5) / 3, LY0 + 0.12, s * 0.93), it, '', 'locker'));
    add(bodyG, box(w + 0.02, 0.03, 0.03, M.frameBlack, cx, LY0 + 0.015, s * (BW - 0.01)), 'Cadre de coffre bas', '', 'body');
    const pv = new THREE.Group(); pv.position.set(cx, LY0 + 0.02, s * (BW - 0.01)); bodyG.add(pv);
    const dg = new THREE.Group(); pv.add(dg);
    dg.add(rbox(w - 0.02, h - 0.05, 0.03, 0.012, M.paint, 0, (h - 0.05) / 2, 0));
    dg.add(box(w - 0.02, 0.06, 0.004, M.stripe, 0, h - 0.13, s * 0.017));
    dg.add(rbox(0.26, 0.035, 0.03, 0.012, M.chrome, 0, h - 0.22, s * 0.025));
    [-1, 1].forEach(k => dg.add(box(0.02, h - 0.1, 0.004, M.frameBlack, k * (w / 2 - 0.02), (h - 0.05) / 2, s * 0.017)));
    T(pv, 'Abattant du coffre bas ' + (s < 0 ? 'G' : 'D') + L.id, 'Abattant rabattable servant de marche. Touchez pour ouvrir / fermer.', 'locker', nm);
    openable(nm, 'Coffre bas ' + (s < 0 ? 'G' : 'D') + L.id, 'Bas ' + (s < 0 ? 'G' : 'D') + L.id, [[pv, 'rotation', 'x', 0, s * 1.5]]);
  }));
  add(bodyG, box(BX1 - BX0, 0.03, 1.26, M.under, (BX0 + BX1) / 2, LY0, 0), 'Fond de caisse', 'Tôle de fond fermant le dessous du plancher.', 'under');
  add(bodyG, bx(BX1 - BX0 - R, 0.03, 2 * (BW - R), M.white, (BX0 + R + BX1) / 2, BY1 - 0.015, 0), 'Toit de caisse', 'Toit praticable antidérapant.', 'body');
  add(bodyG, bx(3.2, 0.012, 0.6, M.floorPlate, -1.2, BY1 + 0.006, -0.1, [12, 2]), 'Passerelle de toit', 'Zone de circulation antidérapante.', 'body');
  add(bodyG, box(BX1 - BX0, 0.05, 1.1, M.under, (BX0 + BX1) / 2, BY0, 0), 'Plancher de caisse', '', 'under');
  add(bodyG, surf(lin(-(BW - R), BW - R, 12), lin(0, Math.PI / 2, 6), (z, ph) => [BX0 + R - R * Math.cos(ph), BY1 - R + R * Math.sin(ph), z], M.paint), 'Caisse', '', 'body');
  const rs = new THREE.Shape(); rs.moveTo(-(BW - R), BY0); rs.lineTo(BW - R, BY0); rs.lineTo(BW - R, BY1 - R); rs.lineTo(-(BW - R), BY1 - R); rs.lineTo(-(BW - R), BY0);
  [[0.98, 2.05], [2.10, 2.8]].forEach(([a, b2]) => { const h = new THREE.Path(); h.moveTo(-1.0, a); h.lineTo(-1.0, b2); h.lineTo(1.0, b2); h.lineTo(1.0, a); h.lineTo(-1.0, a); rs.holes.push(h); });
  const rg = new THREE.ExtrudeGeometry(rs, { depth: 0.04, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(BX0, 0, 0);
  add(bodyG, mesh(rg, M.paint), 'Face arrière de caisse', '', 'body');
  [-1, 1].forEach(s => {
    const tl = new THREE.Group();
    tl.add(rbox(0.04, 0.5, 0.12, 0.02, M.gloss, BX0 - 0.02, 1.35, s * 1.02));
    [1.52, 1.4].forEach(y => tl.add(rbox(0.02, 0.09, 0.09, 0.02, M.tail, BX0 - 0.042, y, s * 1.02)));
    tl.add(rbox(0.02, 0.08, 0.09, 0.02, M.amber, BX0 - 0.042, 1.27, s * 1.02));
    tl.add(rbox(0.02, 0.06, 0.09, 0.02, M.head, BX0 - 0.042, 1.16, s * 1.02));
    add(bodyG, tl, 'Bloc feux arrière LED', 'Position, stop, clignotant, recul.', 'body');
    add(bodyG, rbox(0.12, 0.1, 0.34, 0.04, s < 0 ? M.blueA : M.blueB, BX0 + 0.16, BY1 + 0.05, s * 0.95), 'Feu bleu à éclats arrière', '', 'body');
    const ch = mesh(new THREE.PlaneGeometry(0.1, 0.9), M.chev); ch.rotation.set(0, -Math.PI / 2, 0); at(ch, BX0 - 0.006, 2.4, s * 1.02);
    add(bodyG, ch, 'Balisage arrière', 'Bandes rétroréfléchissantes rouge / jaune.', 'body');
    add(bodyG, rbox(0.06, 0.06, 0.3, 0.02, M.ledStrip, BX0 - 0.01, 2.99, s * 0.65), 'Feu de travail arrière', '', 'body');
  });
  // plateforme arrière fixée au châssis (supports visibles, sans vide)
  add(bodyG, bx(0.36, 0.05, 2.36, M.floorPlate, BX0 - 0.18, 0.74, 0, [4, 10]), 'Marchepied arrière', 'Plateforme antidérapante d\'accès au corps de pompe.', 'body');
  add(bodyG, rbox(0.1, 0.2, 2.36, 0.03, M.chassis, BX0 - 0.31, 0.62, 0), 'Barre anti-encastrement', '', 'body');
  [-0.44, 0.44].forEach(z => { add(bodyG, box(0.4, 0.14, 0.08, M.chassis, BX0 - 0.1, 0.66, z), 'Support de plateforme', '', 'under'); add(bodyG, box(0.24, 0.26, 0.09, M.chassis, BX0 + 0.08, 0.72, z), 'Longeron (extrémité)', '', 'under'); });
  const chv = mesh(new THREE.PlaneGeometry(2.34, 0.16), M.chev); chv.rotation.y = -Math.PI / 2; at(chv, BX0 - 0.362, 0.62, 0);
  add(bodyG, chv, 'Balisage arrière', 'Chevrons rétroréfléchissants.', 'body');
  // échelle latérale (angle arrière gauche, zone pleine)
  [BX0 + 0.13, BX0 + 0.53].forEach(x => add(bodyG, beam(V(x, 0.96, -BW - 0.06), V(x, 3.24, -BW - 0.06), 0.04, 0.03, M.alu), 'Échelle d\'accès au toit', '', 'body'));
  lin(1.1, 3.0, 6).forEach(y => add(bodyG, bx(0.4, 0.025, 0.05, M.floorPlate, BX0 + 0.33, y, -BW - 0.06), 'Échelle d\'accès au toit', '', 'body'));
  // toit
  const roof = new THREE.Group(); bodyG.add(roof);
  [-0.95, -0.45].forEach(z => { roof.add(bx(3.8, 0.08, 0.05, M.alu, -1.2, BY1 + 0.12, z)); roof.add(bx(3.6, 0.06, 0.04, M.alu, -1.1, BY1 + 0.2, z + (z < -0.6 ? 0.04 : -0.04))); });
  lin(0.6, -3.0, 12).forEach(x => roof.add(rod(V(x, BY1 + 0.12, -0.95), V(x, BY1 + 0.12, -0.45), 0.014, M.alu)));
  T(roof, 'Échelle à coulisse', 'Échelle 2 plans sur galerie de toit.', 'body');
  [0.35, 0.55, 0.75, 0.95].forEach(z => {
    const a = cyl(0.062, 2.4, M.compo, 'x', -1.2, BY1 + 0.1, z, 18); uvS(a.geometry, 1, 30); add(bodyG, a, 'Aspiral', 'Tuyau d\'aspiration semi-rigide DN100 ~ 2 m.', 'body');
    [0.02, -2.42].forEach(x => add(bodyG, cyl(0.078, 0.1, M.alu, 'x', x, BY1 + 0.1, z, 18), 'Raccord d\'aspiral', '', 'body'));
  });
  add(bodyG, cyl(0.1, 0.3, M.alu, 'x', -2.65, BY1 + 0.12, 0.65, 18), 'Crépine', 'Crépine d\'aspiration avec clapet.', 'body');
  [-1, 1].forEach(s => { add(bodyG, rod(V(0.7, BY1 + 0.22, s * 1.18), V(BX0 + 0.15, BY1 + 0.22, s * 1.18), 0.018, M.alu), 'Garde-corps de toit', '', 'body'); lin(0.6, BX0 + 0.25, 4).forEach(x => add(bodyG, rod(V(x, BY1, s * 1.18), V(x, BY1 + 0.22, s * 1.18), 0.014, M.alu), 'Garde-corps de toit', '', 'body')); });

  /* ---------- citernes ---------- */
  add(root, rbox(3.3, 0.85, 1.0, 0.08, M.water, -0.85, 1.43, 0), 'Citerne eau', 'Citerne eau ~ 3 000 L en polypropylène au centre de la caisse (visible en transparence).', 'water');
  add(root, rbox(0.5, 0.55, 0.45, 0.06, M.foam, -2.2, 2.2, 0), 'Réservoir d\'émulseur', 'Émulseur ~ 200 L pour mousse (visible en transparence).', 'water');

  /* ---------- corps de pompe (arrière) — pièces en retrait du rideau ---------- */
  const pump = new THREE.Group(); pump.name = 'FPT_Pompe'; root.add(pump);
  const PX = BX0; // face arrière
  const PI = 'Pompe centrifuge ~ 2 000 L/min à 15 bar, entraînée par prise de force.';
  add(pump, bx(0.03, 1.07, 2.0, M.lockerAlu, PX + 0.72, 1.515, 0, [4, 2]), 'Compartiment pompe', '', 'pump');
  add(pump, bx(0.7, 0.03, 2.0, M.floorPlate, PX + 0.37, 0.985, 0, [2, 6]), 'Compartiment pompe', '', 'pump');
  add(pump, bx(0.7, 0.03, 2.0, M.lockerAlu, PX + 0.37, 2.075, 0), 'Compartiment pompe', '', 'pump');
  [-0.6, 0.6].forEach(z => add(pump, box(0.5, 0.012, 0.03, M.ledStrip, PX + 0.3, 2.055, z), 'Éclairage LED du compartiment', '', 'pump'));
  [-1, 1].forEach(s => add(pump, bx(0.7, 1.07, 0.03, M.lockerAlu, PX + 0.37, 1.515, s * 1.0), 'Compartiment pompe', '', 'pump'));
  add(pump, bx(0.03, 1.05, 2.1, M.inox, PX + 0.7, 1.515, 0, [4, 2]), 'Panneau inox de pompe', '', 'pump');
  const pc = new THREE.LatheGeometry([[0.0, -0.2], [0.14, -0.2], [0.2, -0.16], [0.23, -0.05], [0.23, 0.05], [0.2, 0.14], [0.1, 0.19], [0.06, 0.26], [0.0, 0.26]].map(p => new THREE.Vector2(p[0], p[1])), 36); pc.rotateX(Math.PI / 2);
  add(pump, at(mesh(pc, M.redGloss), PX + 0.52, 1.28, 0), 'Corps de pompe', PI, 'pump');
  lin(0, Math.PI * 2, 12).slice(0, -1).forEach(a => add(pump, cyl(0.012, 0.03, M.chrome, 'z', PX + 0.52 + Math.cos(a) * 0.2, 1.28 + Math.sin(a) * 0.2, -0.17, 6), 'Corps de pompe', PI, 'pump'));
  add(pump, cyl(0.06, 1.8, M.inox, 'z', PX + 0.42, 1.62, 0, 18), 'Collecteur de refoulement', 'Collecteur inox.', 'pump');
  [-0.9, -0.5, 0.5, 0.9].forEach((z, i) => {
    const lb = 'Refoulement DN65 n° ' + (i + 1), li = 'Sortie de pompe DN65 avec vanne quart de tour, raccord symétrique et bouchon.';
    add(pump, tube([[PX + 0.42, 1.6, z], [PX + 0.36, 1.45, z], [PX + 0.26, 1.36, z], [PX + 0.18, 1.35, z]], 0.045, M.inox), lb, li, 'pump');
    add(pump, cyl(0.058, 0.05, M.chrome, 'x', PX + 0.14, 1.35, z, 20), lb, li, 'pump');
    add(pump, cyl(0.064, 0.035, M.red, 'x', PX + 0.1, 1.35, z, 20), 'Bouchon de refoulement', '', 'pump');
    add(pump, rbox(0.03, 0.03, 0.16, 0.01, M.red, PX + 0.3, 1.52, z), 'Vanne quart de tour', '', 'pump');
  });
  add(pump, tube([[PX + 0.52, 1.1, -0.2], [PX + 0.35, 1.1, -0.05], [PX + 0.16, 1.1, 0]], 0.08, M.inox), 'Aspiration DN100', 'Entrée d\'aspiration pour alimentation par aspiraux (eau libre).', 'pump');
  add(pump, cyl(0.1, 0.035, M.red, 'x', PX + 0.12, 1.1, 0, 22), 'Bouchon d\'aspiration', '', 'pump');
  add(pump, rbox(0.035, 0.44, 1.36, 0.02, M.gloss, PX + 0.67, 1.84, 0), 'Pupitre de commande de pompe', 'Manomètres, écran, accélérateur, commandes des vannes et de la mousse.', 'pump');
  [-0.5, -0.26].forEach((z, k) => {
    add(pump, cyl(0.07, 0.02, M.dial, 'x', PX + 0.648, 1.9, z, 32), k ? 'Manomètre de refoulement' : 'Manovacuomètre', 'Mesure de pression.', 'pump');
    const bz = mesh(new THREE.TorusGeometry(0.072, 0.009, 8, 32), M.chrome); bz.rotation.y = Math.PI / 2; add(pump, at(bz, PX + 0.638, 1.9, z), 'Manomètre', '', 'pump');
  });
  const ps = mesh(new THREE.PlaneGeometry(0.34, 0.21), M.screenB); ps.rotation.y = -Math.PI / 2; at(ps, PX + 0.65, 1.87, 0.12); add(pump, ps, 'Écran de pompe', 'Pression, débit, niveaux d\'eau et d\'émulseur.', 'pump');
  [[0.42, M.red], [0.5, M.yellow], [0.58, M.blue], [0.42, M.green], [0.5, M.ledStrip], [0.58, M.amber]].forEach(([z, m], k) => add(pump, cyl(0.022, 0.015, m, 'x', PX + 0.646, k < 3 ? 1.94 : 1.8, z, 16), 'Commande de pompe', 'Bouton rétroéclairé.', 'pump'));
  add(pump, cyl(0.035, 0.05, M.redGloss, 'x', PX + 0.63, 1.7, -0.38, 16), 'Accélérateur de pompe', 'Réglage du régime moteur en pompage.', 'pump');
  [-1, 1].forEach(s => add(pump, tube([[PX + 0.52, 1.45, s * 0.2], [PX + 0.66, 1.6, s * 0.45], [PX + 0.9, 1.6, s * 0.7]], 0.035, M.inox), 'Alimentation dévidoir tournant', '', 'pump'));
  shutter('pump', 'Rideau du corps de pompe', 'Pompe', 'Rideau arrière du compartiment pompe.', BX0 + 0.02, 0, 2.0, 0.98, 2.05, 'x-', 'pump');
  add(pump, bx(0.03, 0.7, 2.0, M.lockerAlu, PX + 0.72, 2.45, 0), 'Logement des dévidoirs arrière', '', 'body');
  [-1, 1].forEach(s => add(pump, bx(0.7, 0.7, 0.03, M.lockerAlu, PX + 0.37, 2.45, s * 1.0), 'Logement des dévidoirs arrière', '', 'body'));
  add(pump, bx(0.7, 0.03, 2.0, M.lockerAlu, PX + 0.37, 2.8, 0), 'Logement des dévidoirs arrière', '', 'body');

  /* ---------- 2 dévidoirs mobiles arrière (DMA) ---------- */
  const dmas = [], dmaDrums = [];
  [-1, 1].forEach(s => {
    const dma = new THREE.Group(); dma.name = 'FPT_DMA_' + (s < 0 ? 'G' : 'D'); root.add(dma);
    const drum = new THREE.Group(); dma.add(drum);
    const dc = new THREE.CylinderGeometry(0.24, 0.24, 0.66, 32); dc.rotateX(Math.PI / 2); drum.add(mesh(dc, M.coil));
    [-0.34, 0.34].forEach(z => { drum.add(at(mesh(new THREE.TorusGeometry(0.28, 0.016, 8, 36), M.redGloss), 0, 0, z)); for (let k = 0; k < 4; k++) { const sp = box(0.5, 0.028, 0.014, M.redGloss, 0, 0, z); sp.rotation.z = k * Math.PI / 4; drum.add(sp); } });
    dma.add(rod(V(0, 0, -0.47), V(0, 0, 0.47), 0.022, M.inox));
    [-0.43, 0.43].forEach(z => {
      dma.add(at(mesh(new THREE.TorusGeometry(0.27, 0.04, 12, 32), M.tyreSmall), 0, 0, z));
      dma.add(cyl(0.23, 0.028, M.rim, 'z', 0, 0, z, 24));
      dma.add(beam(V(0, 0, z), V(0.27, 0.34, z), 0.032, 0.032, M.redGloss));
    });
    dma.add(rod(V(0.27, 0.34, -0.43), V(0.27, 0.34, 0.43), 0.02, M.redGloss));
    dma.add(rod(V(0.25, 0.34, -0.2), V(0.25, 0.34, 0.2), 0.028, M.vinyl));
    [-0.25, 0.25].forEach(z => dma.add(box(0.18, 0.02, 0.02, M.stripe, 0.13, 0.17, z)));
    const nm = 'dma' + (s < 0 ? 'L' : 'R'), X0 = PX + 0.37, Y0 = 2.42, Z = s * 0.5;
    T(dma, 'Dévidoir mobile ' + (s < 0 ? 'gauche' : 'droit'), 'Dévidoir mobile armé de ~ 200 m de tuyaux DN70, descendu à terre pour les établissements.', 'body', nm);
    openable(nm, 'Dévidoir arrière ' + (s < 0 ? 'G' : 'D'), 'DMA ' + (s < 0 ? 'G' : 'D'), [e => {
      const a = clamp(e * 2, 0, 1), b = clamp(e * 2 - 1, 0, 1);
      dma.position.set(lerp(X0, BX0 - 1.0, a), lerp(Y0, 0.31, b), Z + s * 0.25 * b); dma.rotation.z = b * 0.5; drum.rotation.z = -e * 3;
    }]);
    dmas.push(dma); dmaDrums.push(drum);
  });

  /* ---------- dévidoirs tournants (coffres G3 / D3) ---------- */
  const L3 = LK[2], PVX = L3.x0 + 0.07, DRX = (L3.x0 + L3.x1) / 2;
  [-1, 1].forEach(s => {
    const pv = new THREE.Group(); pv.position.set(PVX, 0, s * 1.15); locker.add(pv);
    const g = new THREE.Group(); g.position.set(-PVX, 0, -s * 1.15); pv.add(g);
    g.add(rod(V(PVX, 1.36, s * 1.15), V(PVX, 2.7, s * 1.15), 0.04, M.redGloss));
    g.add(beam(V(PVX, 1.9, s * 1.15), V(DRX, 1.9, s * 1.08), 0.05, 0.06, M.redGloss));
    g.add(beam(V(PVX, 1.45, s * 1.15), V(DRX, 1.9, s * 1.08), 0.04, 0.05, M.redGloss));
    const drum = new THREE.Group(); drum.position.set(DRX, 1.9, s * 0.86); g.add(drum);
    const hc = new THREE.CylinderGeometry(0.32, 0.32, 0.36, 32); hc.rotateX(Math.PI / 2); drum.add(mesh(hc, M.coil));
    [-0.19, 0.19].forEach(z => { drum.add(at(mesh(new THREE.TorusGeometry(0.4, 0.016, 8, 40), M.redGloss), 0, 0, z)); for (let k = 0; k < 3; k++) { const sp = box(0.8, 0.035, 0.016, M.redGloss, 0, 0, z); sp.rotation.z = k * Math.PI / 3; drum.add(sp); } });
    drum.add(cyl(0.065, 0.5, M.inox, 'z', 0, 0, 0, 16));
    drum.add(beam(V(0, 0, s * 0.25), V(0.2, 0.2, s * 0.25), 0.02, 0.02, M.inox));
    g.add(rod(V(L3.x1 - 0.12, 1.45, s * 1.0), V(L3.x1 - 0.12, 1.85, s * 1.0), 0.03, M.inox));
    const ln = new THREE.Group(); ln.position.set(L3.x1 - 0.12, 1.65, s * 1.0); ln.rotation.z = Math.PI / 2;
    ln.add(cyl(0.035, 0.26, M.alu, 'x', 0, 0, 0, 14)); ln.add(at(mesh(new THREE.ConeGeometry(0.05, 0.1, 16).rotateZ(Math.PI / 2), M.redGloss), -0.18, 0, 0)); ln.add(rbox(0.04, 0.12, 0.03, 0.01, M.vinyl, 0.05, -0.07, 0));
    g.add(ln);
    T(pv, 'Dévidoir tournant ' + (s < 0 ? 'gauche' : 'droit'), 'LDT : 2 tuyaux semi-rigides de 20 m (+ 2 m) avec lance, alimentés par la pompe. Pivote hors du coffre pour le déroulement.', 'locker', 'dev' + (s < 0 ? 'L' : 'R'));
    openable('dev' + (s < 0 ? 'L' : 'R'), 'Dévidoir tournant ' + (s < 0 ? 'gauche' : 'droit'), 'Dévidoir ' + (s < 0 ? 'G' : 'D'), [[pv, 'rotation', 'y', 0, -s * 1.35], [drum, 'rotation', 'z', 0, 4]]);
  });

  /* ---------- équipements ---------- */
  function coupling(parent, x, y, z) { const c = new THREE.Group(); c.position.set(x, y, z); c.add(cyl(0.035, 0.05, M.alu, 'x', 0, 0, 0, 14)); [-1, 1].forEach(k => c.add(box(0.03, 0.02, 0.02, M.alu, -0.03, 0.028 * k, 0))); parent.add(c); return c; }
  const HOSE = opts.hoseCoil || (typeof window !== 'undefined' && window.RLH_HOSE_COIL_V648) || null, coilSpots = [];
  function roll(x, y, z, r, th, cap, side, label, info) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    const cg = new THREE.CylinderGeometry(r - th / 2, r - th / 2, th, 32); cg.rotateZ(Math.PI / 2); uvS(cg, 6, 1);
    g.add(new THREE.Mesh(cg, [side, cap, cap]));
    const tg = new THREE.TorusGeometry(r - th / 2, th / 2, 10, 40); tg.rotateY(Math.PI / 2); uvS(tg, 20, 2); g.add(mesh(tg, side));
    coupling(g, 0, r - 0.02, 0.0).rotation.x = 0.2;
    return add(locker, g, label, info, 'locker');
  }
  function lance(x, y, z, label) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    g.add(cyl(0.032, 0.34, M.alu, 'x', 0, 0, 0, 16));
    g.add(at(mesh(new THREE.CylinderGeometry(0.05, 0.042, 0.1, 18).rotateZ(Math.PI / 2), M.redGloss), -0.2, 0, 0));
    g.add(at(mesh(new THREE.TorusGeometry(0.048, 0.01, 8, 20).rotateY(Math.PI / 2), M.vinyl), -0.26, 0, 0));
    const grip = rbox(0.04, 0.14, 0.035, 0.015, M.vinyl, 0.06, -0.08, 0); grip.rotation.z = 0.25; g.add(grip);
    g.add(at(mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 16, Math.PI), M.redGloss), -0.05, 0.03, 0));
    g.add(cyl(0.04, 0.05, M.alu, 'x', 0.17, 0, 0, 16));
    return add(locker, g, label, 'Lance à débit variable à poignée pistolet (jet droit / diffusé / protection).', 'locker');
  }
  function extinguisher(x, y, z, h, r, col, label, info, co2) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    g.add(cyl(r, h, M.redGloss, 'y', 0, h / 2, 0, 24));
    g.add(at(mesh(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.redGloss), 0, h, 0));
    g.add(cyl(0.022, 0.06, M.chrome, 'y', 0, h + r * 0.9, 0, 12));
    g.add(rbox(0.12, 0.02, 0.03, 0.008, M.plastic, 0.03, h + r + 0.05, 0));
    g.add(cyl(r + 0.002, 0.14, col, 'y', 0, h * 0.55, 0, 24));
    g.add(tube([[0.02, h + r * 0.85, 0.02], [0.08, h * 0.8, 0.07], [0.07, h * 0.35, r + 0.02]], 0.01, M.vinyl));
    if (co2) g.add(at(mesh(new THREE.ConeGeometry(0.04, 0.16, 12), M.vinyl), 0.07, h * 0.28, r + 0.02));
    return add(locker, g, label, info, 'locker');
  }
  function bottle(x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    g.add(cyl(0.08, 0.46, M.compo, 'y', 0, 0.3, 0, 20));
    [0.07, 0.53].forEach((yy, k) => g.add(at(mesh(new THREE.SphereGeometry(0.08, 16, 8, 0, Math.PI * 2, k ? 0 : Math.PI / 2, Math.PI / 2), M.compo), 0, yy, 0)));
    g.add(cyl(0.081, 0.05, M.yellow, 'y', 0, 0.44, 0, 20));
    g.add(cyl(0.02, 0.06, M.chrome, 'y', 0, 0.64, 0, 10));
    return add(locker, g, 'Bouteille d\'ARI de réserve', 'Bouteille composite ~ 6,8 L à 300 bar.', 'locker');
  }
  function cone(x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    g.add(at(mesh(new THREE.CylinderGeometry(0.02, 0.13, 0.5, 20), M.orange), 0, 0.28, 0));
    [0.22, 0.36].forEach(yy => g.add(at(mesh(new THREE.CylinderGeometry(0.13 - (yy - 0.03) * 0.22, 0.13 - (yy - 0.08) * 0.22, 0.06, 20), M.stripe), 0, yy, 0)));
    g.add(rbox(0.3, 0.03, 0.3, 0.01, M.vinyl, 0, 0.015, 0));
    return add(locker, g, 'Cône de signalisation', 'Balisage réfléchissant de l\'intervention.', 'locker');
  }
  const L1 = LK[0], L2 = LK[1];
  const X1 = t => lerp(L1.x0 + 0.1, L1.x1 - 0.1, t), X2 = t => lerp(L2.x0 + 0.15, L2.x1 - 0.15, t);
  // coffre traversant : étagères pleine largeur, écheveaux accessibles des deux côtés
  [1.82, 2.34].forEach(y => add(locker, bx(L1.x1 - L1.x0 - 0.04, 0.025, 2 * BW - 0.1, M.floorPlate, (L1.x0 + L1.x1) / 2, y, 0, [3, 6]), 'Étagère', '', 'locker'));
  [-1, 1].forEach(s => {
    const zI = s * 0.62;
    if (HOSE) {
      /* V648 : couronnes réelles (modèle fourni), face vers le rideau, raccords DSP en haut.
         DN45 au plancher (2 de front x 3 en profondeur), DN70 sur l'étagère (2 x 2). */
      const cx = [X1(0.2), X1(0.8)];
      for (const x of cx) for (let k = 0; k < 3; k++) coilSpots.push({ x, y: LYA + 0.012 + 0.187 * 0.9, z: s * (1.12 - k * 0.075), sxy: 0.9, sz: 1.0, face: s });
      for (const x of cx) for (let k = 0; k < 2; k++) coilSpots.push({ x, y: 1.835 + 0.187 * 0.98, z: s * (1.10 - k * 0.105), sxy: 0.98, sz: 1.45, face: s });
    } else {
      lin(0, 1, 4).forEach(t => roll(X1(t), 1.57, zI, 0.21, 0.08, M.capB, M.hoseBeige, 'Tuyau DN45 roulé', 'Écheveau de tuyau souple DN45 ~ 20 m avec raccords symétriques.'));
      lin(0, 1, 2).forEach(t => roll(X1(t), 2.08, zI, 0.24, 0.11, M.capR, M.hoseRed, 'Tuyau DN70 roulé', 'Écheveau de tuyau souple DN70 ~ 20 m avec raccords symétriques.'));
    }
    lance(X1(0.3), 2.45, zI, 'Lance à débit variable');
    const dv = new THREE.Group(); dv.position.set(X1(0.75), 2.5, zI);
    dv.add(rbox(0.18, 0.1, 0.22, 0.04, M.alu, 0, 0, 0)); coupling(dv, 0.12, 0, 0);
    [-0.08, 0, 0.08].forEach(zz => { coupling(dv, -0.12, 0, zz); dv.add(rbox(0.02, 0.06, 0.02, 0.006, M.red, -0.05, 0.07, zz)); });
    add(locker, dv, 'Division', 'Division 1 × DN70 → 2 × DN45 + 1 × DN70 à vannes quart de tour.', 'locker');
    const zI2 = s * 0.9;
    add(locker, bx(L2.x1 - L2.x0 - 0.04, 0.025, 0.58, M.floorPlate, (L2.x0 + L2.x1) / 2, 2.1, zI2, [3, 2]), 'Étagère', '', 'locker');
    if (s < 0) {
      extinguisher(X2(0.0), 1.36, zI2 - 0.1, 0.48, 0.085, M.blue, 'Extincteur à eau pulvérisée', 'Extincteur 9 L eau + additif.');
      extinguisher(X2(0.14), 1.36, zI2 - 0.1, 0.56, 0.075, M.vinyl, 'Extincteur CO2', 'Extincteur CO2 5 kg (feux électriques).', true);
      extinguisher(X2(0.28), 1.36, zI2 - 0.1, 0.48, 0.085, M.yellow, 'Extincteur à poudre', 'Extincteur poudre ABC 9 kg.');
      add(locker, rbox(0.5, 0.34, 0.38, 0.1, M.redGloss, X2(0.62), 1.53, zI2), 'Sac de secours', 'Sac de premiers secours / oxygénothérapie.', 'locker');
      add(locker, rbox(0.34, 0.3, 0.34, 0.08, M.orange, X2(0.95), 1.51, zI2), 'Lot de sauvetage', 'Lot de sauvetage et de protection contre les chutes.', 'locker');
      [0.15, 0.45].forEach(t => add(locker, bx(0.5, 0.04, 0.07, M.darkMetal, X2(t), 2.14, zI2 + 0.15), 'Tricoise', 'Clé multi-usage pour raccords et poteaux d\'incendie.', 'locker'));
      add(locker, rbox(0.55, 0.34, 0.4, 0.05, M.redGloss, X2(0.82), 2.3, zI2), 'Caisse à outils', 'Petit outillage, coupe-boulons, pied-de-biche.', 'locker');
    } else {
      [0, 0.12, 0.24, 0.36].forEach(t => bottle(X2(t), 1.36, zI2));
      const gen = new THREE.Group(); gen.position.set(X2(0.25), 2.12, zI2);
      gen.add(rbox(0.5, 0.26, 0.34, 0.06, M.yellow, 0, 0.14, 0)); gen.add(rbox(0.02, 0.12, 0.16, 0.01, M.plastic, 0.26, 0.12, 0));
      [[-0.3, -0.2], [-0.3, 0.2], [0.3, -0.2], [0.3, 0.2]].forEach(([dx, dz]) => gen.add(rod(V(dx, 0, dz), V(dx, 0.36, dz), 0.012, M.darkMetal)));
      [-0.2, 0.2].forEach(dz => { gen.add(rod(V(-0.3, 0.36, dz), V(0.3, 0.36, dz), 0.012, M.darkMetal)); gen.add(rod(V(-0.3, 0, dz), V(0.3, 0, dz), 0.012, M.darkMetal)); });
      add(locker, gen, 'Groupe électrogène', 'Groupe électrogène portable à cadre tubulaire.', 'locker');
      [0.55, 0.7, 0.85].forEach(t => cone(X2(t), 1.36, zI2));
      [0.3, 0.55].forEach(t => { const mk = new THREE.Group(); mk.add(at(mesh(new THREE.SphereGeometry(0.09, 16, 12), M.vinyl), X2(t) + 0.4, 2.25, zI2)); add(locker, mk, 'Masque d\'ARI', 'Masque facial panoramique d\'appareil respiratoire isolant.', 'locker'); });
      add(locker, cyl(0.17, 0.14, M.redGloss, 'z', X2(1), 1.54, zI2, 24), 'Enrouleur électrique', 'Rallonge électrique sur enrouleur.', 'locker');
    }
  });

  /* ---------- éclairage ---------- */
  const spots = [];
  [-1, 1].forEach(s => {
    const sp = new THREE.SpotLight(0xfff2dd, 0, 40, 0.45, 0.5, 1.2); sp.position.set(4.1, 1.3, s * 0.88);
    const tgt = new THREE.Object3D(); tgt.position.set(14, 0.1, s * 1.2); root.add(tgt); sp.target = tgt; root.add(sp); spots.push(sp);
  });

  /* ---------- API ---------- */
  let time = 0, lightsOn = false;
  function update(dt) {
    dt = Math.max(0, Math.min(0.1, dt || 0)); time += dt;
    Object.keys(parts).forEach(k => {
      const P = parts[k], sp = dt * 0.9;
      if (P.p < P.target) P.p = Math.min(P.target, P.p + sp); else if (P.p > P.target) P.p = Math.max(P.target, P.p - sp);
      const e = P.p * P.p * (3 - 2 * P.p);
      P.list.forEach(L => { if (typeof L === 'function') L(e); else L[0][L[1]][L[2]] = L[3] + (L[4] - L[3]) * e; });
    });
    DS_.rpmT = DS_.pto ? 1350 + 25 * Math.sin(time * 1.3) : 640 + 12 * Math.sin(time * 2.1) + DS_.speed * 16;
    DS_.rpm += (DS_.rpmT - DS_.rpm) * Math.min(1, dt * 2.5);
    DS_.acc += dt; if (DS_.acc > (LITE ? 0.25 : 0.1)) { DS_.acc = 0; if (!opts.isVisible || opts.isVisible()) drawCluster(); }
    if (lightsOn) { const ph = Math.floor(time * 7) % 6; M.blueA.emissiveIntensity = (ph === 0 || ph === 2) ? 4 : 0.2; M.blueB.emissiveIntensity = (ph === 3 || ph === 5) ? 4 : 0.2; }
  }
  const xrayMats = [M.paint, M.white, M.trimExt, M.gloss, M.glass, M.shutter, M.lockerAlu, M.floorPlate, M.trimInt, M.frameBlack].map(m => ({ m, t: m.transparent, o: m.opacity, d: m.depthWrite }));
  const api = {
    root, parts, materials: M, zones: ZONES, steerGroups, spinGroups, swSpin, spots, wheelPivots: steerGroups.concat(rearPivots), wheelRadius: WR,
    eye: V(2.5, 2.62, -0.6),
    open(name, v) { if (parts[name]) parts[name].target = v ? 1 : 0; },
    toggle(name) { const P = parts[name]; if (P) P.target = P.target > 0.5 ? 0 : 1; return P ? P.target > 0.5 : false; },
    isOpen(name) { return parts[name] ? parts[name].target > 0.5 : false; },
    update,
    setSteer(rad) { steerGroups.forEach(g => { g.rotation.y = rad; }); swSpin.rotation.x = rad * 18; },
    setDash(o) { Object.assign(DS_, o || {}); if (o && 'pto' in o) parts.pto.target = o.pto ? 1 : 0; if (o && 'awd' in o) parts.awd.target = o.awd ? 1 : 0; },
    getDash() { return { speed: DS_.speed, rpm: Math.round(DS_.rpm), gear: DS_.gear, pto: DS_.pto, awd: DS_.awd, park: DS_.park }; },
    setLights(on) { lightsOn = on; DS_.lights = on; M.head.emissiveIntensity = on ? 2.4 : 0.15; M.tail.emissiveIntensity = on ? 1.6 : 0.35; spots.forEach(s => { s.intensity = on ? 3 : 0; }); if (!on) { M.blueA.emissiveIntensity = 0.25; M.blueB.emissiveIntensity = 0.25; } },
    setXray(on) {
      xrayMats.forEach(x => { x.m.transparent = on ? true : x.t; x.m.opacity = on ? (x.m === M.glass ? 0.1 : 0.14) : x.o; x.m.depthWrite = on ? false : x.d; x.m.needsUpdate = true; });
    }
  };
  /* ---------- optimisation : fusion des maillages statiques ---------- */
  const dyn = new Set([swSpin, swTilt, cluG].concat(dashDyn, dmas, dmaDrums, steerGroups, spinGroups, rearPivots));
  Object.keys(parts).forEach(k => parts[k].list.forEach(L => { if (!(typeof L === 'function')) dyn.add(L[0]); }));
  const hasDyn = o => { let f = false; o.traverse(x => { if (x !== o && dyn.has(x)) f = true; }); return f; };
  const isIdent = o => { o.updateMatrix(); return o.matrix.equals(new THREE.Matrix4()); };
  function mergeChildren(node) {
    const buckets = new Map();
    node.children.slice().forEach(c => {
      if (!c.isMesh || Array.isArray(c.material)) return;
      const u = c.userData, k = c.material.uuid + '|' + u.label + '|' + u.zone + '|' + (u.part || '') + '|' + c.visible;
      if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(c);
    });
    buckets.forEach(list => {
      if (list.length < 2) return;
      const pos = [], nor = [], uv = [], idx = []; let off = 0;
      list.forEach(m => {
        m.updateMatrix(); const g = m.geometry.clone(); g.applyMatrix4(m.matrix);
        const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv;
        for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); if (n) nor.push(n.getX(i), n.getY(i), n.getZ(i)); else nor.push(0, 1, 0); if (t) uv.push(t.getX(i), t.getY(i)); else uv.push(0, 0); }
        if (g.index) { const ia = g.index.array; for (let i = 0; i < ia.length; i++) idx.push(ia[i] + off); } else for (let i = 0; i < p.count; i++) idx.push(i + off);
        off += p.count; g.dispose();
      });
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(idx);
      const mm = new THREE.Mesh(G, list[0].material); mm.userData = Object.assign({}, list[0].userData); mm.castShadow = list[0].castShadow; mm.receiveShadow = true; mm.visible = list[0].visible;
      list.forEach(m => node.remove(m)); node.add(mm);
    });
  }
  function consolidate(node) {
    node.children.slice().forEach(c => { if (!c.isMesh) consolidate(c); });
    node.children.slice().forEach(c => {
      if (c.type !== 'Group' || dyn.has(c)) return;
      const d = hasDyn(c); if (d && !isIdent(c)) return;
      c.updateMatrix();
      c.children.slice().forEach(ch => { ch.applyMatrix4(c.matrix); node.add(ch); });
      node.remove(c);
    });
    mergeChildren(node);
  }
  consolidate(root);
  if (HOSE && coilSpots.length) {
    const q = new THREE.Quaternion();
    HOSE.instances(THREE, root, coilSpots.map(c => ({ position: new THREE.Vector3(c.x, c.y, c.z), quaternion: q.clone().setFromEuler(new THREE.Euler(0, c.face > 0 ? 0 : Math.PI, 0)), scale: new THREE.Vector3(c.sxy, c.sxy, c.sz) })),
      { quality: LITE ? 'low' : 'low', label: 'Tuyaux en couronne DN45 / DN70', info: 'Écheveaux de 20 m pliés en deux, raccords DSP, rangés face au rideau.' });
  }
  if (LITE) root.traverse(o => { if (!o.isMesh) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); o.castShadow = !!(g.boundingSphere && g.boundingSphere.radius > 0.6); });
  update(0);
  return api;
}
