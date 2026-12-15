import {gunzipSync} from './vendor/fflate.module.js';

export const WEEDS_SOURCE='42dbfab439c8a9b169c1d711e37a43a0fb0a4aca';
const SHADE=['ostrichFern','bracken','hartsTongue','royalFern','bracken','hartsTongue','ostrichFern','hartsTongue'];
const HUMID=['hartsTongue','butterbur','giantHorsetail','sedge','royalFern','giantHorsetail','butterbur','sedge'];
// Each short group is frustum-culled as its own group of instances. Keep the
// demo's understory character, not its unrelated sky, whole meadow or engine.
const PATCHES=[
 {id:'lisiere',x:-84,z:69,fx:8,fz:17,border:2.55,species:SHADE},
 {id:'sousbois',x:-73,z:36,fx:9,fz:14,border:2.7,species:SHADE},
 {id:'rive',x:-28,z:11,fx:12,fz:15,border:2.65,species:HUMID,wet:true},
 {id:'cascade',x:23,z:-49,fx:12,fz:17,border:2.7,species:HUMID,wet:true},
 {id:'sentier-nord',x:-78,z:53,fx:13,fz:19,border:2.85,species:SHADE},
 {id:'sentier-bas',x:-61,z:20,fx:16,fz:18,border:2.8,species:SHADE},
 {id:'bras-ouest',x:-45,z:12,fx:13,fz:17,border:2.8,species:HUMID,wet:true},
 {id:'gue-est',x:-10,z:4,fx:14,fz:15,border:2.8,species:HUMID,wet:true},
 {id:'versant',x:5,z:-26,fx:17,fz:24,border:2.85,species:SHADE},
 {id:'grotte-est',x:41,z:-48,fx:14,fz:20,border:2.85,species:SHADE},
 {id:'liaison-est',x:54,z:-8,fx:14,fz:21,border:2.85,species:SHADE},
 {id:'lisiere-est',x:63,z:22,fx:16,fz:20,border:2.9,species:SHADE}
];
const hash=(n)=>{let x=Math.imul(n^0x2cab3857,0x45d9f3b);x=Math.imul(x^x>>>16,0x45d9f3b);return ((x^x>>>16)>>>0)/4294967296;};
const fract=n=>n-Math.floor(n);
const gap=(x,z,r)=>Math.hypot(x-r.x,z-r.z);
export function planM07Weeds({terrain,path,river,water,allowed,low=false,trees=[]}){
 const result=[], placed=[];
 for(const [j,g] of PATCHES.entries()){
  const plants=[],limit=low?6:9;
  for(let n=0;n<290&&plants.length<limit;n++){
   const k=n+j*673,t=hash(k*7+1),u=hash(k*7+3);
   const x=g.x+g.fx*(t-.5),z=g.z+g.fz*(u-.5);
   const y=terrain(x,z),d=path(x,z),r=river(x,z);
   // Larger crowns have their own clearance; short ferns can fill the verge.
   const species=g.species[(plants.length+j)%g.species.length];
   const high=species==='ostrichFern'||species==='bracken'||species==='royalFern',width=high?.88:species==='butterbur'?.70:.47;
   const scale=(low?.88:.96)*(.61+hash(k*7+6)*.41);
   const footprint=width*scale;
   if(d<g.border+footprint*.55||d>(g.wet?7.2:5.7)||!allowed(x,z,footprint))continue;
   if(g.wet&&(r.d>10.9||y<=water(x,z)+.18))continue;
   if(!g.wet&&r.d<6.4)continue;
   const heights=[terrain(x+.46,z),terrain(x-.46,z),terrain(x,z+.46),terrain(x,z-.46)];
   if(heights.some(t=>!Number.isFinite(t)||Math.abs(y-t)>.39)||!Number.isFinite(y))continue;
   if(trees.some(t=>gap(x,z,t)<.52+footprint*.58+Math.min(.23,t.s*.09)))continue;
   if(placed.some(v=>gap(x,z,v)<.98+.49*(footprint+v.footprint)))continue;
   plants.push({species,x,y:y-.021,z,scale,footprint,yaw:hash(k*7)*Math.PI*2,
     phase:hash(k*7+5)*Math.PI*2,tint:.72+.30*hash(k*7+4)});
   placed.push(plants.at(-1));
  }
  result.push({id:g.id,plants});
 }
 return result;
}
const from64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
function decodePlant(T,d){
 const g=new T.BufferGeometry(),pb=from64(d.p),ib=from64(d.i),n=from64(d.n),c=from64(d.c);
 const pos=Float32Array.from(new Int16Array(pb.buffer),n=>n/10000);
 const nor=Float32Array.from(new Int8Array(n.buffer),n=>n/127);
 g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('normal',new T.BufferAttribute(nor,3));
 g.setAttribute('color',new T.BufferAttribute(c,3,true));
 g.setIndex(new T.BufferAttribute(new Uint16Array(ib.buffer),1));
 g.computeBoundingSphere();return g;
}
export function attachM07Weeds(T,root,plan,{low=false}={}){
 const group=new T.Group();group.name='Sous-bois vivant · plantes WeedsJS';root.add(group);
 const batches=[],shapes=new Map(),obj=new T.Object3D(),col=new T.Color();
 const mat=new T.MeshStandardMaterial({name:'Feuilles WeedsJS · couleurs linéaires',vertexColors:true,
  color:0xf5ffd9,roughness:.89,metalness:0,side:T.DoubleSide});
 let triangles=0,plants=0,error=null,last=-Infinity;
 function stamp(mesh,i,p,t=0,animated=false){
  const wind=animated?Math.sin(t*1.1+p.phase)*.025+Math.sin(t*2.65+p.phase*.73)*.008:0;
  obj.position.set(p.x,p.y,p.z);obj.rotation.set(wind,p.yaw,wind*.71,'YXZ');
  obj.scale.set(p.scale,p.scale,p.scale);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
 }
 const ready=fetch(new URL('./assets/m07-weeds/primeval.json.gz?v=2',import.meta.url),{signal:AbortSignal.timeout(10000)}).then(r=>{
  if(!r.ok)throw Error('Asset WeedsJS indisponible');return r.arrayBuffer();
 }).then(data=>{
  if(data.byteLength>225000)throw Error('Budget WeedsJS dépassé');
  const json=JSON.parse(new TextDecoder().decode(gunzipSync(new Uint8Array(data))));
  if(json.source!==WEEDS_SOURCE)throw Error('Source WeedsJS incohérente');
  for(const zone of plan)for(const id of new Set(zone.plants.map(p=>p.species))){
   const instances=zone.plants.filter(p=>p.species===id),d=json.species[id];
   if(!shapes.has(id))shapes.set(id,decodePlant(T,d));
   const mesh=new T.InstancedMesh(shapes.get(id),mat,instances.length);mesh.name='WeedsJS · '+zone.id+' · '+id;
   mesh.receiveShadow=true;mesh.castShadow=false;mesh.frustumCulled=true;
   instances.forEach((v,i)=>{stamp(mesh,i,v);col.setScalar(v.tint);mesh.setColorAt(i,col);});
   mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.13;
   mesh.instanceMatrix.needsUpdate=true;group.add(mesh);batches.push({mesh,instances,moving:false});
   plants+=instances.length;triangles+=instances.length*d.triangles;
  }
  return true;
 }).catch(e=>{error=e.message;return false;});
 return {group,ready,stats:()=>({source:WEEDS_SOURCE,clusters:plan.length,plants,triangles,draws:batches.length,error}),
  update(time,camera){
   if(!camera?.position||time-last<(low?.19:.115))return;
   last=time;
   for(const b of batches){
    const c=b.mesh.boundingSphere.center,near=Math.hypot(c.x-camera.position.x,c.z-camera.position.z)<(low?10:17);
    // Frustum culling alone does not reject batches far down the same path.
    // Use hysteresis, beyond the range where individual fronds are salient.
    const d=Math.hypot(c.x-camera.position.x,c.z-camera.position.z);
    const cutoff=(low?39:62)+b.mesh.boundingSphere.radius;
    b.mesh.visible=d<cutoff+(b.mesh.visible?5:0);
    if(!near&&!b.moving)continue;
    b.instances.forEach((p,i)=>stamp(b.mesh,i,p,time,near));
    b.mesh.instanceMatrix.needsUpdate=true;b.moving=near;
   }
  }};
}
