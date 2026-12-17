import {limb,merge} from './geo.js';
import {M05_P9_DESK} from './m05-p9-console.js';

export const P9_APRON=Object.freeze({
 clearX:Object.freeze([-74.55,-69.43]),clearZ:Object.freeze([31.90,35.42]),
 features:Object.freeze(['plateforme sèche antidérapante','joints de reprise','caniveau affleurant',
 'plaque de seuil','ancrages au socle','cheminement câblé','bac de rétention',
 'protections de flancs','presse-étoupes','repères de rive'])
});
// The pump rotors genuinely keep moving as a group. The original six
// blades are merged with identical positions, normals, UVs and material.
export function makeM05PumpRotor(T,material){
 const group=new T.Group();
 const parts=Array.from({length:6},(_,k)=>new T.BoxGeometry(1.4,.04,.16).rotateY(k/6*Math.PI));
 const geometry=merge(parts);
 for(const p of parts)p.dispose();
 geometry.computeBoundingSphere();
 const mesh=new T.Mesh(geometry,material);
 group.add(mesh);
 return group;
}

export function attachM05P9Apron(T,root,M,{floorRect,box,piece},{low=false}={}){
 const D=M05_P9_DESK,{clearX:[a,b],clearZ:[c,d]}=P9_APRON;
 const bins=new Map(),add=(mat,g)=>{if(!bins.has(mat))bins.set(mat,[]);bins.get(mat).push(g);};
 const tube=(m,points,r,n=10)=>{for(let i=1;i<points.length;i++)add(m,limb(points[i-1],points[i],r,r,low?Math.min(n,8):n));};
 const steel=M.steel,dark=M.dark,plate=M.plate,rail=M.rail,black=M.black;
 // 1 & 2. Dry standing area with repair seams over the surveyed solid floor.
 // Use the existing concrete and steel textures in the world material batches.
 for(const [x0,x1,z0,z1,m] of [
  [a,-72.93,c,33.08,M.concrete],[-72.911,-71.37,c,33.08,M.concrete],[-71.352,b,c,33.08,M.concrete],
  [a,-73.30,33.098,34.38,M.concrete],[-73.283,-70.72,33.098,34.38,M.concrete],[-70.702,b,33.098,34.38,M.concrete],
  [a,-73.97,34.397,34.70,steel],[-73.95,-71.18,34.397,34.70,plate],[-71.16,b,34.397,34.70,steel]
 ])floorRect(m,x0,x1,z0,z1,.023);
 for(const [x0,x1,z] of [[a,b,33.086],[a,b,34.388]])floorRect(dark,x0,x1,z-.007,z+.007,.021);
 // 3. Flush short drain at the uphill edge of the dry apron.
 box(black,a+.14,b-.14,.017,.024,31.915,32.055);
 for(let i=0;i<(low?30:42);i++){
  const x=a+.18+i*(b-a-.36)/(low?29:41);
  piece(steel,x,.025,31.985,.022,.005,.107);
 }
 for(const x of [a+.24,-72.05,b-.23])piece(rail,x,.025,31.984,.053,.006,.134);
 // 4. Existing service strip joins the panel's foot with a short scuffed threshold.
 for(const [x0,x1] of [[-74.50,-73.14],[-73.125,-71.34],[-71.325,-69.49]])
  box(plate,x0,x1,.019,.027,35.347,d);
 // 5. Original console base now has visible fixing plates inside its footprint.
 for(const x of [D.x-1.94,D.x+1.94])for(const z of [D.z-.419,D.z+.426]){
  box(steel,x-.106,x+.106,.006,.048,z-.101,z+.101);
  for(const s of [-1,1])tube(rail,[[x+s*.070,.049,z],[x+s*.070,.069,z]],.022,6);
 }
 // 6. Power and instrumentation run down within the cabinet footprint.
 for(const [i,m] of [[0,black],[1,dark],[2,M.rust]]){
  const x=D.x-1.79+i*.068;
  tube(m,[[x,.291,D.z+.435],[x,.211,D.z+.478],[x+.033,.140,D.z+.504],[x+.061,.105,D.z+.516],[x+.153,.094,D.z+.523]],.014);
 }
 // 7. A shallow catch pan under rear circuits, inside the old cabinet lines.
 box(plate,D.x-1.95,D.x-.58,.046,.071,D.z+.35,D.z+.548);
 for(const z of [D.z+.349,D.z+.54])piece(dark,D.x-1.265,.071,z,1.37,.028,.027);
 // 8. Bumped corners can be replaced without moving the control face.
 for(const x of [D.x-2.143,D.x+2.143]){
  box(dark,x-.034,x+.034,.22,.571,D.z-.36,D.z+.321);
  box(steel,x-.029,x+.029,.564,.602,D.z-.37,D.z+.299);
 }
 // 9. Small metal glands on the cable return, off the playable controls.
 for(let i=0;i<3;i++){
  const x=D.x-1.79+i*.068;
  tube(rail,[[x,.293,D.z+.414],[x,.293,D.z+.452]],.023,8);
 }
 // 10. Discrete worn edge bolts and guide strips, fused into the floor material.
 for(const [x,s] of [[a+.03,1],[b-.03,-1]]){
  for(const [z0,z1] of [[32.09,33.26],[33.38,34.55]])floorRect(plate,x-.028,x+.028,z0,z1,.027);
  for(const z of [32.18,33.11,33.51,34.44])tube(steel,[[x+s*.002,.026,z],[x+s*.002,.031,z]],.009,6);
 }
 for(const [m,parts] of bins){
  const g=merge(parts);for(const q of parts)q.dispose();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,m);mesh.name='P9 · circuits et ancrages';mesh.receiveShadow=true;root.add(mesh);
 }
 return {features:P9_APRON.features.length,rotors:3,bladesDrawsBefore:18,bladesDrawsAfter:3,extraTubeDraws:bins.size};
}
