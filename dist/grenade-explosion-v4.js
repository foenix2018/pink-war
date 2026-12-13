import {explosionProfile} from './explosion-profile.js';

// A shared CPU lattice keeps the billows identical on WebGPU and WebGL.
// The alpha mask fades before the edge of the quad, even in the outer lobes.
const masks=new Map();
function makeMask(kind){
 const size=128,data=new Uint8Array(size*size*4),field=new Float32Array(64*64);
 let seed=139;
 for(let i=0;i<field.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;field[i]=seed/4294967296;}
 const sat=v=>Math.min(1,Math.max(0,v)),smooth=t=>t*t*(3-2*t);
 function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b);
  const i=a&63,j=(a+1)&63,k=(b&63)*64,l=((b+1)&63)*64;
  return (field[k+i]*(1-u)+field[k+j]*u)*(1-v)+(field[l+i]*(1-u)+field[l+j]*u)*v;
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size,r=Math.hypot(u-.5,v-.5)*2;
  const n=.46*noise(6*u,6*v)+.26*noise(13*u,13*v)+.16*noise(26*u,26*v)+.08*noise(54*u,54*v)+.04*noise(92*u,92*v);
  const density=sat((.81-r+(n-.5)*.95)*3)*smooth(sat((1-r)*5));
  const o=(y*size+x)*4;
  if(kind==='smoke'){
   const value=65+154*n+30*v;
   data[o]=value;data[o+1]=value+2;data[o+2]=value+6;data[o+3]=207*density*n;
  }else{
   const heat=sat(.88-r*.86+(n-.5)*1.8);
   data[o]=255;data[o+1]=42+213*heat;data[o+2]=6+220*heat**3;
   data[o+3]=255*density*(.28+.72*heat);
  }
 }
 return {data,size};
}
// One shared texture per Three runtime. Until decoded, or on load failure,
// the procedural masks above still give immediate feedback on the first frame.
const volumes=new WeakMap();
function retainVolume(T){
 if(typeof globalThis.document?.createElementNS!=='function'||!T.TextureLoader)return null;
 let entry=volumes.get(T);
 if(!entry){
  entry={users:1,texture:null};
  volumes.set(T,entry);
  new T.TextureLoader().load(new URL('./assets/fx/billow.webp',import.meta.url).href,texture=>{
   if(!entry.users){texture.dispose();return;}
   texture.colorSpace=T.SRGBColorSpace;
   texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
   entry.texture=texture;
  });
 }
 else entry.users++;
 return entry;
}
// UVs belong to each burst, so overlapping blasts can cool at different rates.
function frameUV(plane,index){
 if(plane.userData.frame===index)return;
 const uv=plane.attributes.uv,x=index%8,y=3-Math.floor(index/8);
 const l=(x+.006)/8,r=(x+.994)/8,b=(y+.006)/4,t=(y+.994)/4;
 uv.setXY(0,l,t);uv.setXY(1,r,t);uv.setXY(2,l,b);uv.setXY(3,r,b);
 uv.needsUpdate=true;plane.userData.frame=index;
}
export function createGrenadeExplosionV4(T,scene,{camera=null,maxBlasts=4,quality='normal'}={}){
 const volume=retainVolume(T),CAP=Math.max(1,maxBlasts),smokeCount=quality==='low'?42:78,fireCount=quality==='low'?10:16,shardCount=quality==='low'?26:52;
 const fract=x=>x-Math.floor(x),rand=(i,k=1)=>fract(Math.sin(i*127.1+k*47.3)*43758.5453);
 const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>1-Math.pow(1-clamp(v),3);
 const dustIndex=i=>i%4===0;
 function makeTexture(kind){
  if(!masks.has(kind))masks.set(kind,makeMask(kind));
  const {data,size}=masks.get(kind);
  const t=new T.DataTexture(data,size,size,T.RGBAFormat);
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;
 }
 const smokeMap=makeTexture('smoke'),fireMap=makeTexture('fire');
 const shardGeo=new T.OctahedronGeometry(.08);
 const groundRotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
 const up=new T.Vector3(0,1,0),velocity=new T.Vector3(),viewRotation=new T.Quaternion();
 const pool=[];let disposed=false;
 const smokeMat=new T.MeshBasicMaterial({map:smokeMap,transparent:true,opacity:.79,depthWrite:false,side:T.FrontSide,toneMapped:false});
 const fireMat=new T.MeshBasicMaterial({map:fireMap,transparent:true,opacity:.94,depthWrite:false,side:T.FrontSide,toneMapped:false});
 const shardMat=new T.MeshBasicMaterial({color:0xffddbe,transparent:true,opacity:.94,depthWrite:false,toneMapped:false});
 const v=new T.Vector3(),s=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),iq=new T.Quaternion();
 const spinAxis=new T.Vector3(.69,.51,.48).normalize(),axisZ=new T.Vector3(0,0,1),tint=new T.Color();
 const blasts=[];let serial=0;
 function put(mesh,i,x,y,z,sx,sy,sz,angle=0,spin=false){
  v.set(x,y,z);s.set(Math.max(.0001,sx),Math.max(.0001,sy),Math.max(.0001,sz));
  if(spin==='trail')q.setFromUnitVectors(up,velocity.normalize());
  else if(spin==='floor')q.copy(groundRotation);
  else if(spin)q.setFromAxisAngle(spinAxis,angle);
  else {if(camera)q.copy(viewRotation);else q.identity();if(angle)q.multiply(iq.setFromAxisAngle(axisZ,angle));}
  m.compose(v,q,s);mesh.setMatrixAt(i,m);
 }
 function createSlot(){
  function layer(kind,count,material){
   const mesh=new T.InstancedMesh(kind==='shards'?shardGeo:new T.PlaneGeometry(),material,count);
   mesh.name='IX-09 · '+(kind==='smoke'?'fumée volumétrique':kind==='fire'?'boule de feu':'débris balistiques');
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   mesh.setColorAt(0,tint.setHex(0xffffff));
   mesh.instanceColor.setUsage(T.DynamicDrawUsage);
   mesh.frustumCulled=false;
   mesh.renderOrder=kind==='fire'?10:kind==='shards'?11:9;
   return mesh;
  }
  return {smoke:layer('smoke',smokeCount,smokeMat.clone()),fire:layer('fire',fireCount,fireMat.clone()),
   shards:layer('shards',shardCount,shardMat)};
 }
 function spawn(at){
  if(blasts.length>=CAP)drop(blasts.shift());
  const slot=pool.pop()||createSlot();
  const b={...slot,age:0,position:{x:at.x||0,y:at.y||0,z:at.z||0},...explosionProfile(at.radius),phase:(serial++*2.39996)%6.28318};
  // Secondary robot blasts use a lighter subset of the preallocated slots.
  // Non-robot blasts and recycled slots always reset to full capacity.
  const density=Number.isFinite(at.density)?Math.max(.25,Math.min(1,at.density)):1;
  b.fire.count=Math.max(3,Math.round(fireCount*density));
  b.smoke.count=Math.max(3,Math.round(smokeCount*density));
  b.shards.count=Math.max(3,Math.round(shardCount*density));
  b.floor=Number.isFinite(at.groundY)?Math.min(b.position.y,at.groundY):b.position.y;
  b.dustContact=clamp(1-(b.position.y-b.floor)/2.8);
  for(let i=0;i<b.fire.count;i++){
   const heat=rand(i,62);
   b.fire.setColorAt(i,tint.setRGB(i<3?2.3:1,i<3?1.6:.63+.35*heat,i<3?1.25:.38+.36*heat));
  }
  b.fire.instanceColor.needsUpdate=true;
  scene.add(b.smoke,b.fire,b.shards);blasts.push(b);renderOne(b);

  return b;
 }
 function renderOne(b){
  const time=b.age/b.tempo,center=b.position,originY=center.y,scaleByRadius=b.radius/5.5;
  const reach=scaleByRadius*1.25,fly=1-Math.exp(-time*9);
  if(camera)camera.getWorldQuaternion(viewRotation);
  if(volume?.texture){
   if(b.fire.material.map!==volume.texture){
    b.fire.material.map=b.smoke.material.map=volume.texture;
    b.fire.material.needsUpdate=b.smoke.material.needsUpdate=true;
   }
   frameUV(b.smoke.geometry,31);
   frameUV(b.fire.geometry,Math.min(31,Math.floor(time*49)));
  }
  // Fire loses opacity as soot takes over, without shrinking into separate dots.
  b.fire.material.opacity=.98*(1-clamp((time-.32)/.37));
  b.smoke.material.opacity=(.24+.23*fly)*(1-clamp((time-.58)/2.9))**2.25;
  const wasBurning=b.fire.visible;
  b.fire.visible=time<.69;
  b.smoke.visible=time<3.48;
  b.shards.visible=time<1.53;
  const heat=Math.exp(-time*6.3);
  if(b.smoke.visible)for(let i=0;i<b.smoke.count;i++){
   // A brief, irregular reflection on the actual landing surface, within the dust pass.
   if(i===1){
    const glow=b.dustContact*clamp(1-time/.36);
    if(!glow){put(b.smoke,i,0,-100,0,.0001,.0001,1);continue;}
    const size=reach*(3.6+fly*2.7)*Math.sqrt(glow);
    b.smoke.setColorAt(i,tint.setRGB(29*glow,10*glow,2.1*glow));
    put(b.smoke,i,center.x,b.floor+.018,center.z,size,size*.89,1,0,'floor');
    continue;
   }
   if(dustIndex(i)){
    const u=(b.age-.015-rand(i,40)*.042)/(.55+rand(i,41)*.53);
    if(u<=0||u>=1||b.dustContact<.04){put(b.smoke,i,0,-100,0,.0001,.0001,.0001);continue;}
    const r=b.radius*(.39+rand(i,42)*.53)*ease(u),a=b.phase+i*2.39996;
    const size=reach*(1.12+rand(i,44)*.98)*Math.sin(Math.PI*u)**.7*b.dustContact;
    const glow=heat*(1-u)*7;
    b.smoke.setColorAt(i,tint.setRGB(1.25+glow,.96+glow*.42,.73+glow*.14));
    put(b.smoke,i,center.x+Math.cos(a)*r,b.floor+(.09+u*.32)*Math.min(1.35,reach),center.z+Math.sin(a)*r,
     size*1.77,size*(.47+rand(i,12)*.33),1,(rand(i,46)-.5)*.24);
    continue;
   }
   const age=time-.021-rand(i,9)*.18,life=2.2+rand(i,11)*1.88;
   if(age<=0||age>=life){put(b.smoke,i,0,-100,0,.0001,.0001,.0001);continue;}
   const u=age/life,base=i%3===0,roll=age*(1.35+rand(i,80)*.8);
   const a=b.phase+rand(i,1)*Math.PI*2+.19*roll;
   const rad=(.18+rand(i,2)*1.14)*fly*(base?1.45:.90)+.30*Math.sin(roll)+.4*u;
   const drift=age*(.13+rand(i,3)*.21);
   const x=center.x+(Math.cos(a)*rad+drift)*reach,z=center.z+Math.sin(a)*rad*reach;
   const lift=base?.18+.32*age:.35+fly*rand(i,53)*1.15+age*(.44+rand(i,60)*.76);
   const y=originY+(lift+.12*Math.sin(i+roll))*reach;
   const size=(.79+rand(i,4)*1.05)*(1+.46*u)*clamp(age/.21)*clamp((1-u)*3)*reach;
   const glow=heat*(base?9:5),shade=.57+rand(i,45)*.84;
   b.smoke.setColorAt(i,tint.setRGB(shade+glow,shade*.96+glow*.36,shade+glow*.09));
   put(b.smoke,i,x,y,z,size*1.14,size,1,(rand(i,54)-.5)*1.7+Math.sin(roll)*.47);
  }
  if(b.smoke.visible){b.smoke.instanceColor.needsUpdate=true;b.smoke.instanceMatrix.needsUpdate=true;}
  if(wasBurning||b.fire.visible)for(let i=0;i<b.fire.count;i++){
   const flash=i<3,delay=flash?0:.008+rand(i,61)*.05;
   const age=time-delay,life=flash?.084:.61+rand(i,20)*.17;
   if(!b.fire.visible||age<0||age>=life){put(b.fire,i,0,-100,0,.0001,.0001,.0001);continue;}
   const angle=b.phase+i*2.39996,spread=1-Math.exp(-age*10);
   const rad=flash?.09:(.12+rand(i,23)*1.10)*spread;
   const lift=flash?.18:.14+spread*(.10+rand(i,64)*1.24)+age*.89;
   const size=flash?2.65*(1-age/life):(.98+rand(i,25)*1.23)*clamp(age/.065)*(1+.36*age)*clamp((life-age)/.19);
   // Lift each expanding lobe enough to keep its dense part clear of the floor.
   // Preserve the actual origin on a high impact.
   const y=Math.max(originY+lift*reach,b.floor+size*reach*(flash?.29:.373));
   put(b.fire,i,center.x+Math.cos(angle)*rad*reach,y,center.z+Math.sin(angle)*rad*reach,
    size*reach,size*reach,1,(rand(i,65)-.5)*1.65+age*(i%2?1:-1)*.86);
  }
  // Drag slows the fragments continuously. The hot ones cool as their streak shortens.
  if(b.shards.visible)for(let i=0;i<b.shards.count;i++){
   const age=time-rand(i,30)*.061,life=.68+rand(i,31)*.84;
   if(age<=0||age>=life){put(b.shards,i,0,-100,0,.0001,.0001,.0001,0,true);continue;}
   const a=b.phase+i*2.39996,hot=i%3!==0,speed=2.6+rand(i,33)*(hot?16:6);
   const vy=1.2+rand(i,34)*(hot?11:5),drag=Math.exp(-age*2.65);
   const rad=speed*(1-drag)/2.65*scaleByRadius,fade=1-age/life;
   const dx=Math.cos(a),dz=Math.sin(a);
   const arc=originY+scaleByRadius*(.11+vy*(1-drag)/2.65-4.8*age*age);
   const onFloor=arc<=b.floor+.025;
   // A short, damped skip as hot fragments hit the floor.
   const skip=onFloor?Math.min(.12*reach,(b.floor+.025-arc)*.29):0;
   const y=onFloor?b.floor+.025+skip*fade:arc;
   const glow=hot?Math.exp(-age*4.85):0;
   b.shards.setColorAt(i,tint.setRGB(.055+glow*9,.042+glow*2.95,.033+glow*glow*1.65));
   const width=(hot?.15:.34)*reach*fade;
   velocity.set(dx*speed*drag,onFloor?0:vy*drag-9.6*age,dz*speed*drag);
   const length=hot?width*(1+velocity.length()*1.58):width*2.35;
   put(b.shards,i,center.x+dx*rad,y,center.z+dz*rad,width,length,width,a+age*10,hot?'trail':true);
  }
  if(b.shards.visible){b.shards.instanceColor.needsUpdate=true;b.shards.instanceMatrix.needsUpdate=true;}
  if(b.fire.visible)b.fire.instanceMatrix.needsUpdate=true;
 }
 function drop(b){
  scene.remove(b.smoke,b.fire,b.shards);
  pool.push({smoke:b.smoke,fire:b.fire,shards:b.shards});
 }
 function update(dt){for(let i=blasts.length-1;i>=0;i--){const b=blasts[i];b.age+=Math.max(0,dt||0);
   if(b.age>=3.48*b.tempo){drop(b);blasts.splice(i,1);}else renderOne(b);
 }}
 function dispose(){
  if(disposed)return;
  disposed=true;
  for(const b of blasts)drop(b);
  blasts.length=0;
  for(const b of pool){
   for(const mesh of [b.fire,b.smoke]){mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();}
   b.shards.dispose();
  }
  pool.length=0;
  shardGeo.dispose();smokeMat.dispose();fireMat.dispose();shardMat.dispose();smokeMap.dispose();fireMap.dispose();
  if(volume){
   volume.users--;
   if(!volume.users){volume.texture?.dispose();volumes.delete(T);}
  }
 }
 return {spawn,update,reset(){for(const b of blasts)drop(b);blasts.length=0;},dispose,stats:()=>({active:blasts.length,draws:blasts.length*3,smokePerBlast:smokeCount,firePerBlast:fireCount})};
}
