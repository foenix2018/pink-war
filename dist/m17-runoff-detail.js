import {ZONES} from './m17-zones-data.js?v=estrade-aegis-17-1';
import {fetchM18BisFixture} from './m18bis-immersion-binary.js';

// Coordinates on the existing Blender walls, not on the centre of a lane.
// Indoor sectors only get runoff at their street-facing apron. The
// rooms, supplies and the player's collision geometry are untouched.
const anchors=[
 [1,'Ouest du barrage',-156.00,139.95,1,0,1.58],
 [1,'Auvent du barrage',-134.00,111.80,-1,0,1.20],
 [2,'Façade des ateliers',-153.50,50.75,1,0,1.30],
 [2,'Atelier est',-136.50,59.93,-1,0,1.30],
 [3,'Place AEGIS',-90.30,23.00,0,1,1.46],
 [4,'Parvis des civils',-76.82,-12.10,0,1,1.24],
 [5,'Cour du relais',-8.72,-47.00,0,1,1.02],
 [6,'Mur du fret',34.70,-122.00,0,1,1.34],
 [7,'Carrefour ORDRE',96.25,-137.00,0,1,1.42],
 [8,'Place de la résistance',127.00,-30.90,-1,0,1.77],
 [9,'Accès HELIX',117.00,56.15,-1,0,1.66],
];
const overlap=(cx,cz,a,r)=>Math.abs(a.x-cx)<a.w*.5+r&&Math.abs(a.z-cz)<a.d*.5+r;
export function m17RunoffPlan(){
 const stations=[];
 for(const [i,[zone,label,x,z,nx,nz,reach]] of anchors.entries()){
  const data=ZONES[zone-1],yaw=Math.atan2(nx,nz);
  // Only install drains not hidden in the bounding footprint of fixed cover,
  // rubble or an existing prop. Slide slightly along the same wall if needed.
  const margin=.26,tx=nz,tz=-nx;
  let drain=null;
  for(const off of [0,-.52,.52,-1,1]){
   const gx=x+nx*reach+tx*off,gz=z+nz*reach+tz*off;
   if(data.colliders.some(o=>o.y<.30&&overlap(gx,gz,o,margin)))continue;
   drain={x:gx,z:gz};break;
  }
  if(!drain)continue;
  const wall=data.colliders.find(o=>o.h>3.6&&o.y<.1&&overlap(x-nx*.053,z-nz*.053,o,.005));
  if(!wall)continue;
  // Do not install a cosmetic wall item inside a doorway or behind a
  // floor-height freestanding prop on the near face.
  const blocked=data.colliders.some(o=>o!==wall&&o.y<.3&&overlap(x+nx*.115,z+nz*.115,o,.14));
  if(blocked)continue;
  const contact=data.lights.map(l=>({l,d:Math.hypot(l.x-drain.x,l.z-drain.z)})).sort((a,b)=>a.d-b.d)[0];
  const color=contact?.d<10?contact.l.color:0x7293a2;
  stations.push({id:i,zone,label,pipe:{x:x-nx*.012,z:z-nz*.012},drain,outlet:{x:x+nx*.175,z:z+nz*.175},yaw,nx,nz,color,
   mark:zone===4||zone===5?.50:1,wallBounds:{x:wall.x,z:wall.z,w:wall.w,d:wall.d}});
 }
 return stations;
}
function waterAlpha(T){
 const N=48,A=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=(x+.5)/N*2-1,v=(y+.5)/N*2-1;
  const curve=.13*Math.sin(v*5.2)+.08*Math.sin(v*11.9+u*4.3);
  const channel=(.11+.56*Math.sin((v+1)*Math.PI*.48))*Math.max(0,1-Math.abs(u+curve)*1.12);
  const a=Math.exp(-((u+curve)**2)*7)*Math.sin((v+1)*Math.PI*.5)**1.4*channel;
  const i=(y*N+x)*4;A[i]=A[i+1]=A[i+2]=255;A[i+3]=Math.round(255*Math.max(0,a));
 }
 const tex=new T.DataTexture(A,N,N,T.RGBAFormat);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}
export function attachM17Runoff(T,root,{compact=false}={}){
 const group=new T.Group();group.name='M17 / ruissellement après la pluie';root.add(group);
 const stations=m17RunoffPlan(),owned=[],geo=new T.PlaneGeometry(1,1),tex=waterAlpha(T),mounts=[],modelsByPart=[];
 const levels=new Map(),sampled=new Set(),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
 const q=new T.Quaternion(),k=new T.Matrix4(),v=new T.Vector3(),sz=new T.Vector3(1,1,1),axis=new T.Vector3(0,1,0);
 const texNoise=(a,b)=>((Math.sin(a*98.7+b*201.9)*15342.14)%1+1)%1;
 let disposed=false,models=0,current=0,active=0,clock=0;
 const zero=new T.Matrix4().makeScale(0,0,0);
 const modelMatrix=(part,o,s)=>{
  if(!sampled.has(s.zone))return zero;
  const mark=s[part],y=levels.get(s.id)?.[part]??0;
  q.setFromAxisAngle(axis,s.yaw);v.set(mark.x,y+(part==='drain'?-.0415:.024),mark.z);sz.set(1,1,1);
  return k.compose(v,q,sz).multiply(o);
 };
 const model=(part,asset)=>{
  asset.updateMatrixWorld(true);
  for(const o of asset.children)if(o.isGroup)o.updateMatrixWorld(true);
  let count=0;
  asset.traverse(o=>{
   if(!o.isMesh)return;
   count++;
   const mesh=new T.InstancedMesh(o.geometry,o.material,stations.length);
   const transform=o.matrixWorld.clone();
   for(const [i,s] of stations.entries())mesh.setMatrixAt(i,modelMatrix(part,transform,s));
   modelsByPart.push({mesh,part,transform});
   mesh.name='M17 / '+(part==='drain'?'grilles Blender':'descentes fixées Blender')+' / '+o.name;
   mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.castShadow=false;mesh.computeBoundingSphere();group.add(mesh);
   owned.push(o.geometry,o.material);
  });
  return count;
 };
 const ready=(async()=>{
  try{
   const [{GLTFLoader},g,p]=await Promise.all([
    import('./vendor/s19-gltf-loader.js'),
    fetchM18BisFixture(new URL('./assets/m17/runoff/street-drain.glb.gz',import.meta.url)),
    fetchM18BisFixture(new URL('./assets/m17/runoff/wall-downspout.glb.gz',import.meta.url)),
   ]);
   const loader=new GLTFLoader(),[drain,pipe]=await Promise.all([g,p].map(b=>loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')));
   if(disposed){
    for(const s of [drain.scene,pipe.scene])s.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
    return;
   }
   models=model('drain',drain.scene)+model('pipe',pipe.scene);
  }catch(e){if(!disposed)console.warn('M17 / ruissellement non chargé',e.message);}
 })();
 for(const a of stations){
  const x=(a.outlet.x+a.drain.x)*.5,z=(a.outlet.z+a.drain.z)*.5;
  const l=Math.hypot(a.outlet.x-a.drain.x,a.outlet.z-a.drain.z);
  const mat=new T.MeshBasicMaterial({color:0x18202a,map:tex,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  owned.push(mat);
  const film=new T.Mesh(geo,mat);film.name='M17 / soie humide du drain';
  film.position.set(x,.052,z);film.rotation.order='YXZ';film.rotation.set(-Math.PI*.5,a.yaw,0);
  film.scale.set(.52,l+.90,1);film.renderOrder=3;film.visible=false;group.add(film);
  const lum=new T.MeshBasicMaterial({color:a.color,map:tex,transparent:true,opacity:.27*a.mark,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,toneMapped:false});
  owned.push(lum);
  const glint=new T.Mesh(geo,lum);glint.position.set(x,.057,z);glint.rotation.order='YXZ';glint.rotation.set(-Math.PI*.5,a.yaw,0);glint.scale.set(.14,l+.74,1);
  glint.name='M17 / reflet des lampes à la descente';glint.renderOrder=5;glint.visible=false;group.add(glint);
  mounts.push({a,film,glint});
 }
 const dropG=new T.SphereGeometry(1,5,4),dropM=new T.MeshBasicMaterial({color:0xa9bbc0,transparent:true,opacity:.57,depthWrite:false,toneMapped:false});
 const capacity=compact?5:12,drops=new T.InstancedMesh(dropG,dropM,capacity);drops.count=0;drops.frustumCulled=false;group.add(drops);owned.push(dropG,dropM,geo,tex);
 function bindZone(zone,surface){
  if(disposed||sampled.has(zone))return;
  root.updateMatrixWorld(true);surface.updateWorldMatrix(true,true);
  const base=root.getWorldPosition(new T.Vector3()).y;
  const search=(x,z)=>{
   origin.set(x,base+.24,z);ray.set(origin,down);ray.near=0;ray.far=.45;
   const hit=ray.intersectObject(surface,true).find(h=>h.object.visible&&h.point.y>=base-.12);
   return hit?hit.point.y-base:0;
  };
  for(const a of stations.filter(s=>s.zone===zone)){
   const d=search(a.drain.x,a.drain.z);
   const p=search(a.outlet.x,a.outlet.z);
   const c=search((a.outlet.x+a.drain.x)*.5,(a.outlet.z+a.drain.z)*.5);
   levels.set(a.id,{drain:d,pipe:p,center:c});
   for(const {a:b,film,glint} of mounts)if(a.id===b.id){film.position.y=c+.011;glint.position.y=c+.014;}
  }
  sampled.add(zone);
  for(const {mesh,part,transform} of modelsByPart){
   for(const [i,s] of stations.entries())if(s.zone===zone)mesh.setMatrixAt(i,modelMatrix(part,transform,s));
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
  }
 }
 function update(zone,x,z,dt=.016,{reduced=false,all=false}={}){
  current=zone;clock+=Math.min(.075,Math.max(0,dt||0));
  const emit=[];
  for(const {a,film,glint} of mounts){
   const d=Math.hypot(a.drain.x-x,a.drain.z-z),on=!!models&&sampled.has(a.zone)&&(all||Math.abs(a.zone-zone)<=1);
   film.visible=glint.visible=on;
   if(on&&d<21&&!all)emit.push({a,d});
  }
  emit.sort((a,b)=>a.d-b.d);
  active=emit.length;
  let n=0;q.identity();
  if(!reduced)for(const {a} of emit.slice(0,compact?1:2))for(let i=0;i<5&&n<capacity;i++){
   const f=clock*1.52+i*.163+a.id*.73,h=f-Math.floor(f);
   const p=h*h, x=a.outlet.x+(a.drain.x-a.outlet.x)*Math.min(.43,p*.38)+(texNoise(i,a.id)-.5)*.032;
   const z=a.outlet.z+(a.drain.z-a.outlet.z)*Math.min(.43,p*.38)+(texNoise(7+i,a.id)-.5)*.034;
   const surface=levels.get(a.id)?.pipe??.04;v.set(x,surface+.010+(.19-.16*p)*(1-p),z);sz.set(.0041,.009+.019*p,.0041);drops.setMatrixAt(n++,k.compose(v,q,sz));
  }
  drops.count=n;drops.instanceMatrix.needsUpdate=true;
 }
 return {ready,update,bindZone,stats:()=>({models,sampled:[...sampled],stations:stations.length,sectors:new Set(stations.map(a=>a.zone)).size,active,current,drops:drops.count}),
  dispose(){disposed=true;group.removeFromParent();for(const o of new Set(owned))o.dispose?.();}};
}
