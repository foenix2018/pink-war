// The surveyed approach stays on the terrain, between the original facade,
// the east service walk and the court. No new collision on the main route.
export const PARVIS=Object.freeze({x1:43.7,x2:66.7,z1:-19.58,z2:-6.40});
export const PARVIS_DRAINS=Object.freeze([
 {x1:48.22,x2:51.78,z1:-19.17,z2:-18.92},
 {x1:44.73,x2:49.66,z1:-7.68,z2:-7.43},
 {x1:59.78,x2:65.16,z1:-7.68,z2:-7.43}
].map(Object.freeze));
const CLIP=(p,d)=>{
 const x1=Math.max(p.x1,d.x1),x2=Math.min(p.x2,d.x2),z1=Math.max(p.z1,d.z1),z2=Math.min(p.z2,d.z2);
 if(x2-x1<.0005||z2-z1<.0005)return[p];
 return [
  {x1:p.x1,x2:p.x2,z1:p.z1,z2:z1},
  {x1:p.x1,x2:p.x2,z1:z2,z2:p.z2},
  {x1:p.x1,x2:x1,z1,z2},{x1:x2,x2:p.x2,z1,z2}
 ].filter(e=>e.x2-e.x1>.002&&e.z2-e.z1>.002);
};
export function planCentreParvis(){
 const rows=[
  [-19.58,-17.07,[43.70,47.56,52.61,56.21,61.39,66.70]],
  [-17.07,-14.42,[43.70,48.73,54.89,60.09,64.16,66.70]],
  [-14.42,-11.97,[43.70,46.94,51.58,57.26,62.12,66.70]],
  [-11.97,-9.41,[43.70,48.02,53.42,58.74,63.14,66.70]],
  [-9.41,-6.40,[43.70,46.90,50.43,55.70,61.14,66.70]]
 ];
 const j=.014, tiles=[];
 for(const [i,[z1,z2,xs]] of rows.entries())for(let c=1;c<xs.length;c++){
  const p={x1:xs[c-1]+(c===1?0:j),x2:xs[c]-(c===xs.length-1?0:j),
   z1:z1+(i===0?0:j),z2:z2-(i===rows.length-1?0:j)};
  tiles.push(...PARVIS_DRAINS.reduce((list,d)=>list.flatMap(r=>CLIP(r,d)),[p]).map(r=>({...r,seed:(i*17+c*23)%11})));
 }
 return {base:PARVIS,tiles,drains:PARVIS_DRAINS};
}
export function buildM07CentreParvis(T,{terrain,parts,materials,skin,low=false,threshold,walk}){
 const {courtFloor}=materials;
 const joints=new T.MeshStandardMaterial({name:'VEILLE · joints bitumineux et rebords',color:0x404645,roughness:.98});
 const duct=new T.MeshStandardMaterial({name:'VEILLE · fond de caniveau',color:0x222826,roughness:.91});
 const frame=new T.MeshStandardMaterial({name:'VEILLE · fonte galvanisée des caniveaux',color:0x526266,metalness:.62,roughness:.49});
 const fractured=new T.MeshStandardMaterial({name:'VEILLE · granulats mis à nu',color:0x7d817c,roughness:.95});
 const {base,tiles,drains}=planCentreParvis();
 const lay=(m,r,lift,repeat=2.6)=>skin(m,r.x1,r.x2,r.z1,r.z2,lift,repeat);
 // The grout base has real holes at drains, so the slats never z-fight
 // with a concrete panel. Slats use the terrain height at their mount.
 for(const b of drains.reduce((list,d)=>list.flatMap(p=>CLIP(p,d)),[base]))lay(joints,b,.020);
 for(const p of tiles){
  const m=lay(courtFloor,p,.039,2.7+p.seed*.052);
  const a=m.geometry.attributes.uv;
  for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)+p.seed*.072,a.getY(i)-p.seed*.087);
 }
 lay(courtFloor,{x1:threshold.x1,x2:threshold.x2,z1:threshold.z1,z2:base.z1},.038,2.89).name='VEILLE · seuil du journal';
 lay(courtFloor,{x1:walk.x1,x2:walk.x2,z1:base.z2,z2:-5.18},.033,2.88).name='VEILLE · palier du parvis à la cour';
 lay(fractured,{x1:walk.x1,x2:walk.x2,z1:-5.22,z2:-5.18},.040,2.61);
 for(const d of drains){
  lay(duct,d,.016,2);
  for(const z of [d.z1+.023,d.z2-.023])
   lay(frame,{x1:d.x1,x2:d.x2,z1:z-.022,z2:z+.022},.043,1.8);
  const n=Math.round((d.x2-d.x1)/(low?.103:.083)), dz=(d.z2-d.z1-.09);
  for(let i=0;i<=n;i++){
   const x=d.x1+.022+i*(d.x2-d.x1-.044)/n,z=(d.z1+d.z2)/2,y=terrain(x,z)+.032;
   const m=new T.Mesh(new T.BoxGeometry(.033,.023,dz),frame);m.position.set(x,y,z);m.receiveShadow=true;parts.push(m);
  }
  for(const [k,q] of [[0,d.x1],[1,d.x2]]){
   const x=q+(k?-1:1)*.056;
   lay(frame,{x1:x-.041,x2:x+.041,z1:d.z1+.046,z2:d.z2-.046},.046,1.6);
  }
 }
 return {tiles:tiles.length,drains:drains.length};
}

// Main shell remains closed and supports the journal on the exterior jamb.
// All the built pieces fit inside the original measured facade aperture.
export function buildM07MainPortal(T,{opening:{x,w,h},box,add,tr,materials}){
 const {metal,dark}=materials;
 const powder=new T.MeshStandardMaterial({name:'VEILLE · aluminium thermolaqué',color:0x394d4e,metalness:.50,roughness:.50});
 const glass=new T.MeshPhysicalMaterial({name:'VEILLE · vitrage feuilleté fumé',color:0x293f3e,metalness:.14,roughness:.22,clearcoat:.65,clearcoatRoughness:.22});
 const frosted=new T.MeshStandardMaterial({name:'VEILLE · verre armé imprimé',color:0x64716a,metalness:.20,roughness:.38});
 const brush=new T.MeshStandardMaterial({name:'VEILLE · inox satiné des poignées',color:0xa0aaa6,metalness:.77,roughness:.37});
 box(x,h*.5,-.51,w,.99*h,.102,dark);
 for(const u of [-1,1])box(x+u*(w*.5-.064),h*.5,-.12,.128,h,.241,powder);
 for(const y of [.05,2.63,h-.068])box(x,y,-.145,w-.125,.109,.222,powder);
 box(x,(h+2.63)/2,-.28,w-.23,h-2.81,.039,frosted);
 box(x,2.979,-.224,.070,.588,.100,powder);
 const leaf=w*.5-.152;
 for(const u of [-1,1]){
  const X=x+u*(leaf*.5+.028);
  // Four aluminium profiles around the glass and a solid lower kick plate.
  for(const z of [X-leaf*.5+.045,X+leaf*.5-.045])
   box(z,1.348,-.203,.091,2.51,.151,powder);
  for(const y of [.16,.81,2.537])box(X,y,-.205,leaf-.03,.101,.153,powder);
  box(X,.482,-.255,leaf-.142,.530,.099,dark);
  box(X,.331,-.197,leaf-.174,.220,.028,brush);
  box(X,1.665,-.279,leaf-.142,1.619,.038,glass);
  box(X,.988,-.249,leaf-.142,.150,.015,frosted);
  box(X,1.691,-.247,leaf-.142,.061,.012,frosted);
  // Pull tubes on two actual mounts. No visual or physical overlap with the journal.
  const hX=X-u*.51;
  for(const y of [1.124,1.606])box(hX,y,-.145,.079,.070,.181,brush);
  add(tr(new T.CylinderGeometry(.026,.026,.55,10).translate(hX,1.365,-.042)),brush);
  for(const y of [.67,2.31])box(X+u*(leaf*.5-.016),y,-.105,.050,.181,.050,metal);
 }
 box(x,.025,-.111,w-.148,.047,.263,brush);
}
