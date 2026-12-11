const poly = (stem, repeat, relief) => ({
 paths: ['diff', 'nor', 'rough'].map(channel => `ligne9/l9-${stem}_${channel}_512.jpg`),
 repeat, relief
});
const cc0 = (stem, repeat, relief) => ({
 paths: ['diff', 'normal', 'rough'].map(channel => `cc0/${stem}_${channel}_512.jpg`),
 repeat, relief
});

// Blender projects these UVs in metres at one tile per 2.4 m.
const surfaces = [
 [/^Asphalte/, cc0('asphalt_03', 1, .41)],
 [/Béton humide · trottoir|dalle de service|béton du quai/, cc0('concrete_floor', 1.1, .36)],
 [/^Patine du béton|^Enduit minéral/, poly('concrete_wall_006', .85, .42)],
 [/^Brique sombre/, {paths:['cc0/m01-brick-diff_512.jpg','cc0/m01-brick-normal_512.jpg','cc0/m01-brick-orm_512.jpg'],repeat:1,relief:.39}],
 [/^Faïence des Bas-Niveaux/, poly('long_white_tiles', 1.04, .36)],
 [/granit de la tour/, poly('worn_tile_floor', 1.20, .30)],
 [/^Carrelage technique/, poly('anti_skid_tiles', 1, .36)],
 [/plancher antidérapant/, poly('metal_plate', 1.22, .43)],
 [/^Métal nu rouille/, poly('green_metal_rust', 1.12, .31)],
 [/^Acier peint|^Acier thermolaqué/, cc0('rusty_painted_metal', 1.18, .24)],
 [/^Tissu |^Toile |^Drap /, {paths:['diff','nor','rough'].map(c=>`m01bis/toile_${c}_256.webp`),repeat:5,relief:.33}],
 [/^Bois /, {paths:['diff','nor','rough'].map(c=>`m02bis/stratifie-${c}.webp`),repeat:1.55,relief:.32}]
];

export function createM02MaterialBinder(T, {low=false}={}) {
 const loader = new T.TextureLoader();
 const textures = new Map();

 function mapsFor(spec) {
  if (!textures.has(spec)) {
   const pending = spec.paths.map(async (path,index) => {
    const map = await loader.loadAsync('./assets/'+path);
    map.colorSpace = index===0 ? T.SRGBColorSpace : T.NoColorSpace;
    map.flipY = false;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.setScalar(spec.repeat);
    map.anisotropy = low ? 2 : 6;
    return map;
   });
   textures.set(spec,Promise.allSettled(pending));
  }
  return textures.get(spec);
 }

 return function finish(root) {
  const materials = new Set();
  root.traverse(object => {
   if (!object.isMesh || !object.geometry.getAttribute('uv')) return;
   for (const material of Array.isArray(object.material)?object.material:[object.material]) {
    if (material?.isMeshStandardMaterial && !material.transparent) materials.add(material);
   }
  });
  return Promise.all([...materials].map(async material => {
   const match = surfaces.find(([pattern])=>pattern.test(material.name));
   if (!match) return;
   const spec = match[1];
   const [albedo,normal,rough] = (await mapsFor(spec)).map(result=>result.value);
   if (albedo) {
    // Lift dark authored paint slightly so the albedo does not crush it twice.
    material.color.lerp(new T.Color(0xe4dfd5), .21);
    material.map = albedo;
   }
   if (normal) {
    material.normalMap = normal;
    material.normalScale.setScalar(spec.relief);
   }
   if (rough) {
    material.roughnessMap = rough;
    material.roughness = Math.min(1,material.roughness+.12);
   }
   material.needsUpdate = true;
  }));
 };
}
