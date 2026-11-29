// Models made in Blender (tools/blender/m0X_assets.py), shared by the chapters. Each model comes as a compact « PWM1 » file (int16 positions, int8 normals,
// lightmap UV, indices) and a baked ambient-occlusion map. Surfaces are the chapter's materials, named the same in
// Blender (or through an alias); the texture UV is the same metric box projection Blender used, rebuilt here from
// position and normal. Several copies of a model share their geometry as instances (one draw per material).

export function parsePWM(T, buffer) {
  const view = new DataView(buffer), magic = String.fromCharCode(...new Uint8Array(buffer, 0, 4));
  if (magic !== 'PWM1') throw Error('PWM1 attendu');
  const n = view.getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, n))), base = 8 + n;
  const lo = meta.min, span = meta.max.map((v, i) => Math.max(v - lo[i], 1e-6));
  const primitives = meta.primitives.map(p => {
    const count = p.vertices, q = new Int16Array(buffer, base + p.position, count * 3), nq = new Int8Array(buffer, base + p.normal, count * 4), uq = new Uint16Array(buffer, base + p.uv1, count * 2);
    const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), uv1 = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      for (let k = 0; k < 3; k++) pos[i * 3 + k] = lo[k] + (q[i * 3 + k] + 32767) / 65534 * span[k];
      const x = nq[i * 4] / 127, y = nq[i * 4 + 1] / 127, z = nq[i * 4 + 2] / 127, l = Math.hypot(x, y, z) || 1; nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l;
      uv1[i * 2] = uq[i * 2] / 65535; uv1[i * 2 + 1] = uq[i * 2 + 1] / 65535;
    }
    const index = p.index32 ? new Uint32Array(buffer, base + p.index, p.indices) : new Uint16Array(buffer, base + p.index, p.indices);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv1', new T.BufferAttribute(uv1, 2));
    // Authored texture UV (fabric, decals) when the model carries one; otherwise boxUV() derives it.
    if (p.uv0 !== undefined) { const uv = new Float32Array(buffer.slice(base + p.uv0, base + p.uv0 + count * 8)); for (let i = 1; i < uv.length; i += 2) uv[i] = 1 - uv[i]; g.setAttribute('uv', new T.BufferAttribute(uv, 2)); } // glTF V is flipped
    if(p.color!==undefined)g.setAttribute('color',new T.BufferAttribute(new Float32Array(buffer.slice(base+p.color,base+p.color+count*12)),3));
    g.setIndex(new T.BufferAttribute(p.index32 ? new Uint32Array(index) : new Uint16Array(index), 1)); g.computeBoundingSphere(); g.userData.webgpuShape = 'blender';
    return { material: p.material, geometry: g, triangles: p.indices / 3 };
  });
  return { primitives, min: meta.min, max: meta.max, triangles: primitives.reduce((s, p) => s + p.triangles, 0) };
}

// Metric box projection (the one baked in Blender), scaled by the surface's tile size.
export function boxUV(T, geometry, tile = 2) {
  const p = geometry.attributes.position, n = geometry.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const [u, v] = ax >= ay && ax >= az ? [z, y] : ay >= az ? [x, z] : [x, y];
    uv[i * 2] = u / tile; uv[i * 2 + 1] = v / tile;
  }
  geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
}

/**
 * loadBlenderModels(T, { files, M, alias, base }) → Promise<{ place(key, placements, parent), has(key), stats }>
 * files: { key: fileName }; placements: [{ x, y?, z, yaw }] — a model's origin is on the floor at its anchor.
 */
export async function loadBlenderModels(T, { files, M, alias = {}, base, low = false, fetchImpl = globalThis.fetch } = {}) {
  const ALIAS = alias;
  const loader = new T.TextureLoader(), models = new Map(), stats = { models: 0, triangles: 0, instances: 0, draws: 0, missingAO: [] };
  const aoTexture = name => new Promise((resolve, reject) => loader.load(base + name + '_ao.jpg', t => { t.channel = 1; t.flipY = false; t.colorSpace = T.NoColorSpace; t.anisotropy = low ? 2 : 4; resolve(t); }, undefined, reject));
  await Promise.all(Object.entries(files).map(async ([key, file]) => {
    const res = await fetchImpl(base + file + '.pwm'); if (!res.ok) throw Error(file + ' ' + res.status);
    const model = parsePWM(T, await res.arrayBuffer());
    // AO is cosmetic: a missing JPEG must never discard a valid authored mesh.
    const ao = await aoTexture(file).catch(error=>{stats.missingAO.push(file);console.warn('PWM / AO indisponible, géométrie conservée',file);return null;});
    for (const p of model.primitives) {
      const src = M[ALIAS[p.material] || p.material] || M.steel; if (!p.geometry.attributes.uv) boxUV(T, p.geometry, src.userData?.tile || 2);
      p.mat = src.clone(); p.mat.name = 'Blender / ' + file + ' / ' + p.material;
      if (!p.mat.isMeshBasicMaterial && ao) { p.mat.aoMap = ao; p.mat.aoMapIntensity = 1; }
    }
    models.set(key, model); stats.models++;
  }));
  return {
    stats,
    has: key => models.has(key),
    place(key, placements, parent) {
      const model = models.get(key); if (!model || !placements.length) return null;
      const group = new T.Group(); group.name = 'Blender / ' + key; parent.add(group);
      const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), at = new T.Vector3();
      for (const p of model.primitives) {
        const mesh = new T.InstancedMesh(p.geometry, p.mat, placements.length);
        placements.forEach((o, i) => mesh.setMatrixAt(i, m4.compose(at.set(o.x, o.y || 0, o.z), q.setFromAxisAngle(up, o.yaw || 0), one)));
        mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); mesh.receiveShadow = true; mesh.castShadow = false; mesh.name = p.mat.name; group.add(mesh);
        stats.draws++;
      }
      stats.instances += placements.length; stats.triangles += model.triangles * placements.length;
      return group;
    }
  };
}
