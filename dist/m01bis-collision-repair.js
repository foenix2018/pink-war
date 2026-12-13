const frozen=a=>Object.freeze(a.map(Object.freeze));
export const N1_WALL_REPAIR=Object.freeze({
 street:frozen([
  [14.03,-48,1.32,.17],[55.76,-48.60,.36,.26],[55.76,-34.90,.36,.26],
  [14.03,-34.90,1.32,.17],[14.15,-43.81,1.125,.09],[14.15,-39.77,1.125,.09]
 ]),
 island:frozen([
  [19.19,-92.60,1.07,.90],[25.85,-93.12,.86,.75],[25.86,-92.54,.56,.77],
  [27.64,-92.97,.70,.65],[29.68,-92.85,.71,.46],[30.44,-92.98,.40,.73],
  [32.53,-93.46,.48,1.00],[33.17,-92.95,.55,.69],[35.36,-93.25,.67,.67]
 ]),
 viaduct:frozen([[85.86,-97.39,.89,.72]]),
 archive:frozen([[116.10,-65.12,.166,.70],[121.06,-65.12,.17,.70]])
});

// These seven decorative towers were baked into the station's material batches.
// Two overlap the streamed rescue street, making it look as if walls are traversable.
const CITY=Object.freeze([
 [-38,-13,15,12],[-25,-33,22,10],[-13,-45,15,11],[0,-54,28,12],
 [15,-47,23,10],[28,-36,20,12],[42,-18,27,13]
]);
function contains([x,z,h,w],v){
 return Math.abs(x-v.x)<w*.5+.022&&v.z>z-3.925&&v.z<z+4.042&&v.y>-.025&&v.y<h+1.468;
}
function meshWithFaces(T,src,faces){
 const g=new T.BufferGeometry();
 for(const [k,v] of Object.entries(src.attributes))g.setAttribute(k,v);
 g.setIndex(faces);g.boundingBox=src.boundingBox?.clone()??null;g.boundingSphere=src.boundingSphere?.clone()??null;
 return g;
}
export function splitStationSkyline(T,base){
 base.updateWorldMatrix(true,true);
 const parts=[];
 base.traverse(o=>{
  if(!o.isMesh||!o.parent?.name?.startsWith('Station_'))return;
  const src=o.geometry,p=src.attributes.position,a=src.index,n=a?.count??p.count,X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),sky=[],solid=[];
  for(let i=0;i<n;i+=3){
   const f=[i,i+1,i+2].map(j=>a?a.getX(j):j);
   const v=[X,Y,Z].map((v,j)=>v.fromBufferAttribute(p,f[j]).applyMatrix4(o.matrixWorld));
   (CITY.some(h=>v.every(p=>contains(h,p)))?sky:solid).push(...f);
  }
  if(sky.length)parts.push({mesh:o,src,sky,solid});
 });
 const draw=[];
 for(const p of parts){
  const child=p.mesh.clone(false);
  child.name='Vesper · horizon uniquement';child.geometry=meshWithFaces(T,p.src,p.sky);child.castShadow=false;child.userData.noWorldShadow=true;
  p.mesh.geometry=meshWithFaces(T,p.src,p.solid);
  p.mesh.parent.add(child);draw.push(child);
 }
 return {draw,update(x,z){for(const p of draw)p.visible=!(z<-35.9||(x>13&&z<-31));}};
}
