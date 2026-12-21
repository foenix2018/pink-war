import {loadDawnCanopy} from './m20-dawn-canopy.js?v=blender-aube-auvent-1';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {loadDawnRamps} from './m20-aube-rampes.js?v=blender-aube-1';
// M20: original sculpted folded steel; only existing structural footprints at walking height.
export function separationProfile(r,u,depth=0){
 const crown=(4.65+.35*Math.cos(depth*Math.PI))*(1-u*u);
 return [r.x+u*r.w/2,r.height+r.h-.03+crown,r.z+depth*r.d*.5];
}
const linkProfile=(f,halfSpan,u,z)=>{
 const t=(z-(f.z+13.3))/-32.3;
 return [f.x+u*halfSpan,f.height+5.23+(1-u*u)*(1.37-.44*t)+.64*t*(u*.72+.55),z];
};
export function buildSeparationStructure(T,root,L,mats,{compact=true,light}={}){
 const room=L.ROOMS.find(p=>p.id==='sector-7'),link=L.BRIDGES.find(p=>p.id==='link-7');
 const washes=[],batches=new Map(),add=(k)=>{if(!batches.has(k))batches.set(k,{pos:[],uv:[]});return batches.get(k);};
 const offset=(v,y)=>[v[0],v[1]+y,v[2]];
 function quad(k,a,b,c,d,reverse=false){
  const q=add(k),dx=Math.hypot(...a.map((v,i)=>v-b[i]))*.45,dz=Math.hypot(...a.map((v,i)=>v-d[i]))*.45;
  for(const [v,x,z] of reverse?[[a,0,0],[d,0,dz],[c,dx,dz],[a,0,0],[c,dx,dz],[b,dx,0]]:[[a,0,0],[b,dx,0],[c,dx,dz],[a,0,0],[c,dx,dz],[d,0,dz]]){
   q.pos.push(...v);q.uv.push(x,z);
  }
 }
 function strip(k,at,n,lo,hi,a,b,y=0,rev=false){
  for(let i=0;i<n;i++){
   const u=lo+(hi-lo)*i/n,v=lo+(hi-lo)*(i+1)/n;
   quad(k,offset(at(u,a),y),offset(at(v,a),y),offset(at(v,b),y),offset(at(u,b),y),rev);
  }
 }
 function lid(at,n,a,b,roof,lining,outerKey='steel'){
  strip(roof,at,n,-1,1,a,b,.22,a<b);strip(lining,at,n,-1,1,a,b,0,a>b);
  for(const u of [-1,1]){
   const p=at(u,a),q=at(u,b);
   quad(outerKey,p,q,offset(q,.22),offset(p,.22),u===-1?(a<b):(a>b));
  }
 }
 const shell=(u,d)=>separationProfile(room,u,d),n=compact?16:24;
 const depths=[-1,-.77,-.50,-.25,0,.25,.50,.77,1];
 for(let i=1;i<depths.length;i++){
  const a=depths[i-1],b=depths[i];
  for(const u of [-.86,.86]){
   strip('dark',shell,2,u-.016,u+.016,a+.022,b-.022,-.038);
   strip('separationInk',shell,2,u-.006,u+.006,a+.050,b-.050,-.047);
  }
  lid(shell,n,a,b,i%2?'dark':'pinkPanel',i%2?'ceramic':'steel');
 }
 // Close the stepped-roof gaps above the original end walls. The entries under the lintels stay untouched.
 for(const side of [-1,1]){
  const y=room.height+room.h-.035;
  for(let i=0;i<n;i++){
   const a=shell(-1+2*i/n,side),b=shell(-1+2*(i+1)/n,side);
   const p=[a[0],y,a[2]],q=[b[0],y,b[2]];
   quad(i%3?'steel':'pinkPanel',p,q,offset(b,.20),offset(a,.20),side<0);
   const inner=p=>[p[0],p[1],p[2]-side*.06];
   quad('dark',inner(p),inner(q),inner(b),inner(a),side>0);
  }
 }
 // Seven curved frames anchored to the eaves; central lamps stop short of the farewell sign and the actor's gaze.
 for(const d of depths.slice(1,-1)){
  const a=d-.013,b=d+.013;
  strip('dark',shell,n,-1,1,a,b,-.36);
  for(const f of [-1,1]){
   const j=d+f*.011;
   strip('copper',shell,n,-1,1,j-.0032,j+.0032,-.380);
   for(const [u,v] of [[-.76,-.22],[.22,.76]])strip('separationInk',shell,n/2,u,v,j-.0026,j+.0026,-.414);
  }
  for(let i=0;i<n;i++){
   const u=-1+2*i/n,v=-1+2*(i+1)/n;
   for(const z of [a,b]){
    const p=shell(u,z),q=shell(v,z);
    quad('steel',p,q,offset(q,-.36),offset(p,-.36),z===a);
   }
  }
  for(const u of [-.57,.57]){
   strip('copper',shell,2,u-.025,u+.025,d-.057,d+.057,-.20);
   strip('separationInk',shell,2,u-.015,u+.015,d-.058,d-.022,-.225);
   const [x,y,z]=shell(u,d);
   if(Math.abs(d)>.1&&Math.abs(d)<.55&&light)washes.push(light(x,y-.45,z,0xd78ba9,45,17));
  }
 }
 // Outgoing canopy: same posts and clear span, taper/bank toward the first uncovered view of dawn.
 const route=[-74.2,-76,-85,-94,-103,-106.5],canopy=(u,z)=>linkProfile(link,L.EGRESS_CANOPY_HALF_SPAN,u,z);
 for(let i=1;i<route.length;i++)lid(canopy,compact?10:16,route[i-1],route[i],'dawnCap_'+(i%2?'dark':'steel'),'ceramic','dawnCap_steel');
 for(const z of route.slice(1,-1)){
  strip('steel',canopy,compact?10:16,-1,1,z+.32,z-.32,-.22,true);
  for(const [u,v] of [[-.79,-.23],[.23,.79]])strip('egressAmberRibs',canopy,6,u,v,z+.18,z+.08,-.234,true);
  for(const u of [-1,1]){
   const p=canopy(u,z+.48),q=canopy(u,z-.48),base=[p[0],link.height+5.2,z];
   quad('dark',[p[0]-.37,base[1],z+.36],[p[0]+.37,base[1],z+.36],[p[0]+.52,p[1],p[2]],[p[0]-.52,p[1],p[2]]);
   quad('dark',[q[0]-.37,base[1],z-.36],[q[0]+.37,base[1],z-.36],[q[0]+.52,q[1],q[2]],[q[0]-.52,q[1],q[2]],true);
   for(const sign of [-1,1]){
    quad('dark',[p[0]+sign*.37,base[1],z+.36],[q[0]+sign*.37,base[1],z-.36],[q[0]+sign*.52,q[1],q[2]],[p[0]+sign*.52,p[1],p[2]],sign<0);
   }
   strip('egressAmber',canopy,2,u<0?-.92:.85,u<0?-.85:.92,z+.21,z-.21,-.18,true);
  }
 }
 const ink=new T.MeshStandardMaterial({color:0xc986a3,emissive:0xa44b77,emissiveIntensity:.75,roughness:.48,metalness:.10});
 const amber=new T.MeshStandardMaterial({color:0x9b805f,emissive:0xaf723e,emissiveIntensity:.32,roughness:.54});
 const lining=new Map(),parts=[];
 let triangles=0;
 for(const [k,q] of batches){
  let m=k==='separationInk'?ink:(k==='egressAmber'||k==='egressAmberRibs')?amber:mats[k.replace(/^dawnCap_/,'')];
  if(!lining.has(k)){
   m=m.clone();m.side=T.DoubleSide;
   // Ambient legibility inside the deep roof, using the existing scan maps.
   if(k==='ceramic'){m.color.multiplyScalar(.84);m.emissive.setHex(0x5d5a72);m.emissiveIntensity=.13;}
   lining.set(k,m);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(q.pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(q.uv,2));
  geo.computeVertexNormals();geo.computeBoundingSphere();triangles+=q.pos.length/9;
  const mesh=new T.Mesh(geo,m);mesh.name='N20 / structure séparation / '+k;root.add(mesh);parts.push(mesh);
 }
 ink.dispose();amber.dispose();
 const inkSurface=lining.get('separationInk');
 const aube=loadDawnRamps(root,link,parts.find(o=>o.name.endsWith('/ egressAmberRibs')),new GLTFLoader());
 const canopySkins=loadDawnCanopy(root,link,parts.filter(o=>o.name.includes('/ dawnCap_')),new GLTFLoader());
 // Keep the existing pooled-light budget: accents are registered only if the models loaded.
 if(light)aube.ready.then(ok=>{if(ok&&aube.loaded())for(const z of [-85,-103])light(link.x,link.height+4.85,z,0xffbd76,16,12);});
 return {ribs:depths.length-2,canopySupports:route.length-2,batches:batches.size,triangles,quiet:null,aube,canopySkins,
  dispose(){aube.dispose();canopySkins.dispose();for(const mesh of parts){mesh.geometry.dispose();mesh.removeFromParent();}for(const m of lining.values())m.dispose();},
  update(quiet){if(this.quiet===quiet)return;this.quiet=quiet;for(const lamp of washes)lamp.intensity=quiet?8:45;inkSurface.emissiveIntensity=quiet?.055:.75;inkSurface.color.setHex(quiet?0x604e55:0xc986a3);}
 };
}
