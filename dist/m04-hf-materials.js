// JANUS / PBR from Poly Haven, found via Hugging Face. These replacements
// preserve the existing geometry, material sharing and mobile texture budget.
export const JANUS_UV_METRES=2.8;
export const JANUS_PHOTOS=Object.freeze({
 tread:Object.freeze({asset:'metal_plate',metres:.5,sizes:Object.freeze([256,256,256])}),
 coating:Object.freeze({asset:'green_metal_rust',metres:1,sizes:Object.freeze([1024,1024,512])})
});
export function janusPhotoMaps(tex,role){
 const spec=JANUS_PHOTOS[role];if(!Object.hasOwn(JANUS_PHOTOS,role))throw new Error('Unknown JANUS photo '+role);
 const names=['diff','nor','rough'];
 const maps=names.map((name,i)=>{
  const t=tex(role+'_'+name+'_'+spec.sizes[i]+'.jpg',i===0,'m04bis/hf');
  t.repeat.setScalar(JANUS_UV_METRES/spec.metres);
  return t;
 });
 return {map:maps[0],normalMap:maps[1],roughnessMap:maps[2]};
}
// The deck boxes already project UVs per face in metre units / 2.8.
// Apply that same UV-only projection to the unchanged sloped ramp and
// extruded crown treads; it does not touch positions, normals or collisions.
export function projectJanusPhotoUV(geometry,x,z){
 const {uv,position,normal}=geometry.attributes;
 if(!uv||!position||!normal)throw new Error('JANUS surface without UV or normals');
 for(let i=0;i<uv.count;i++){
  const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i));
  const u=nx>ny&&nx>nz?position.getZ(i):position.getX(i);
  const v=ny>=nx&&ny>=nz?position.getZ(i):position.getY(i);
  uv.setXY(i,(u+x*.13)/JANUS_UV_METRES,(v+z*.17)/JANUS_UV_METRES);
 }
 uv.needsUpdate=true;
 return geometry;
}
