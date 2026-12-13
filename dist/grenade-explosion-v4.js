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
// IX-09: éclair fugitif, poussière basse, panache et débris. Paramètres artistiques en unités de jeu.
// Le canvas 2D de l'aperçu n'est pas superposé au HUD : vrais objets placés dans le monde.
// Aucun anneau, arc, torus ni cercle tournant après l'explosion.
export function createGrenadeExplosionV4(T,scene,{camera=null,maxBlasts=4,quality='normal'}={}){
 const CAP=Math.max(1,maxBlasts),smokeCount=quality==='low'?42:78,fireCount=quality==='low'?14:27,shardCount=quality==='low'?18:34;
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
 const quad=new T.PlaneGeometry(1,1),shardGeo=new T.TetrahedronGeometry(.09);
 const smokeMat=new T.MeshBasicMaterial({map:smokeMap,transparent:true,opacity:.79,depthWrite:false,side:T.FrontSide,toneMapped:false});
 const fireMat=new T.MeshBasicMaterial({map:fireMap,transparent:true,opacity:.77,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,toneMapped:false});
 const shardMat=new T.MeshBasicMaterial({color:0xffddbe,transparent:true,opacity:.94,depthWrite:false,toneMapped:false});
 const v=new T.Vector3(),s=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),iq=new T.Quaternion();
 const spinAxis=new T.Vector3(.69,.51,.48).normalize(),axisZ=new T.Vector3(0,0,1),tint=new T.Color();
 const blasts=[];let serial=0;
 function put(mesh,i,x,y,z,sx,sy,sz,angle=0,spin=false){
  v.set(x,y,z);s.set(Math.max(.0001,sx),Math.max(.0001,sy),Math.max(.0001,sz));
  if(spin)q.setFromAxisAngle(spinAxis,angle);
  else {if(camera)q.copy(camera.quaternion);else q.identity();if(angle)q.multiply(iq.setFromAxisAngle(axisZ,angle));}
  m.compose(v,q,s);mesh.setMatrixAt(i,m);
 }
 function spawn(at){
  const g=kind=>{const num=kind==='smoke'?smokeCount:kind==='fire'?fireCount:shardCount;
   const mesh=new T.InstancedMesh(kind==='shards'?shardGeo:quad,kind==='smoke'?smokeMat:kind==='fire'?fireMat:shardMat,num);
   mesh.name='IX-09 · '+(kind==='smoke'?'fumée volumétrique':kind==='fire'?'boule de feu': 'débris balistiques');
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.renderOrder=kind==='fire'?10:kind==='shards'?11:9;return mesh;};
  const b={smoke:g('smoke'),fire:g('fire'),shards:g('shards'),age:0,position:{x:at.x||0,y:at.y||0,z:at.z||0},...explosionProfile(at.radius),phase:(serial++*2.39996)%6.28318};
  b.floor=Number.isFinite(at.groundY)?Math.min(b.position.y,at.groundY):b.position.y;
  b.dustContact=clamp(1-(b.position.y-b.floor)/2.8);
  for(let i=0;i<smokeCount;i++)b.smoke.setColorAt(i,tint.setColorName(dustIndex(i)?'tan':'lightslategray').multiplyScalar(.50+rand(i,45)*.55));
  for(let i=0;i<fireCount;i++){
   const hot=i<3||i%4===0;
   b.fire.setColorAt(i,tint.setRGB(1,hot?.95:.23+rand(i,62)*.39,hot?.65:.035+rand(i,63)*.08));
  }
  for(let i=0;i<shardCount;i++)b.shards.setColorAt(i,tint.setHex(i%3===0?0xffda84:0x51483c).multiplyScalar(.66+rand(i,51)*.34));
  scene.add(b.smoke,b.fire,b.shards);blasts.push(b);renderOne(b);
  while(blasts.length>CAP)drop(blasts.shift());
  return b;
 }
 function renderOne(b){
  const time=b.age/b.tempo,center=b.position,originY=center.y,scaleByRadius=b.radius/5.5;
  const reach=scaleByRadius*1.25;
  for(let i=0;i<smokeCount;i++){
   // Reuse a subset of the smoke batch for low, short-lived pockets of dust.
   // Their outer reach follows the gameplay radius without adding a HUD ring.
   if(dustIndex(i)){
    const u=(b.age-.022-rand(i,40)*.068)/(.57+rand(i,41)*.43);
    if(u<=0||u>=1||b.dustContact<.04){put(b.smoke,i,0,-100,0,.0001,.0001,.0001);continue;}
    const r=b.radius*(.63+rand(i,42)*.29)*ease(u),a=b.phase+rand(i,43)*Math.PI*2;
    const size=reach*(.83+rand(i,44)*.75)*Math.sin(Math.PI*u)*b.dustContact;
    put(b.smoke,i,center.x+Math.cos(a)*r,b.floor+(.075+u*.27)*Math.min(1.4,reach),center.z+Math.sin(a)*r,size*2.08,size*.60,1,(rand(i,46)-.5)*.24);
    continue;
   }
   const delay=.025+rand(i,9)*.30,age=time-delay,life=2.3+rand(i,11)*1.8;
   if(age<=0||age>=life){put(b.smoke,i,0,-100,0,.0001,.0001,.0001);continue;}
   const u=age/life,birth=clamp(age/.20),fade=(1-u)**.8;
   const a=b.phase+rand(i,1)*Math.PI*2,rad=(.15+rand(i,2)*1.35)*(.55+.85*u)*(.72+.28*Math.sin(a+.6));
   const drift=.55*u+(rand(i,3)-.5)*.62*u;
   const x=center.x+(Math.cos(a)*rad+drift)*reach,z=center.z+(Math.sin(a)*rad+Math.sin(u*8+i*1.4)*.08)*reach;
   const y=originY+.12+(1.0+rand(i,53)*.56)*Math.pow(u,.81)+age*.37+Math.sin(i*2.3+u*5)*.16;
   const scale=(.52+rand(i,4)*.51)*(1+1.85*u)*birth*fade;
   put(b.smoke,i,x,originY+(y-originY)*reach,z,scale*1.65*reach,scale*1.54*reach,1,(rand(i,54)-.5)*2+u*.45);
  }
  for(let i=0;i<fireCount;i++){
   const angle=b.phase+rand(i,22)*Math.PI*2;
   if(i>=3&&i%4===0){
    // Incandescent trails share the fire batch. Stretch along camera right/up.
    const u=time/(.33+rand(i,70)*.45);
    if(u>=1){put(b.fire,i,0,-100,0,.0001,.0001,1);continue;}
    const r=(2.6+rand(i,71)*2.9)*reach,dx=Math.cos(angle)*r,dz=Math.sin(angle)*r;
    const dy=(.6+rand(i,72)*2.2)*reach;
    const across=camera?dx*camera.matrixWorld.elements[0]+dz*camera.matrixWorld.elements[2]:dx;
    const width=reach*(1-u)*.081;
    put(b.fire,i,center.x+dx*u,originY+dy*u-reach*u*u,center.z+dz*u,width*13,width,1,Math.atan2(dy-2*reach*u,across));
    continue;
   }
   const flash=i<3,delay=flash?0:.012+rand(i,61)*.088;
   const life=flash?.101:.36+rand(i,20)*.30,age=time-delay,u=age/life;
   if(u<0||u>=1){put(b.fire,i,0,-100,0,.0001,.0001,.0001);continue;}
   const billow=ease(u),rad=(flash?.14:.18+rand(i,23)*1.12)*billow;
   const lift=flash?.18:.02+rand(i,24)*.34+billow*(.21+rand(i,64)*1.16);
   const size=(flash?1.18:.52+rand(i,25)*.72)*(flash?1:Math.min(1,age/.067))*(1-u)**.68;
   put(b.fire,i,center.x+Math.cos(angle)*rad*reach,originY+lift*reach,center.z+Math.sin(angle)*rad*reach,
    size*(flash?2.45:2.48)*reach,size*(flash?1.96:2.62)*reach,1,angle+u*.87);
  }
  for(let i=0;i<shardCount;i++){
   const delay=rand(i,30)*.075,age=time-delay,life=.75+rand(i,31)*.70;
   if(age<=0||age>=life){put(b.shards,i,0,-100,0,.0001,.0001,.0001,0,true);continue;}
   const a=b.phase+rand(i,32)*Math.PI*2,speed=3.0+rand(i,33)*6.2;
   const rad=Math.min(b.radius,speed*age*scaleByRadius),fade=1-age/life,x=center.x+Math.cos(a)*rad,z=center.z+Math.sin(a)*rad;
   const y=Math.max(b.floor+.04,originY+scaleByRadius*(.17+(1.6+rand(i,34)*5.7)*age-5.2*age*age));
   put(b.shards,i,x,y,z,.42*fade*reach,1.26*fade*reach,.42*fade*reach,a+age*9,true);
  }
  for(const mesh of [b.smoke,b.fire,b.shards])mesh.instanceMatrix.needsUpdate=true;
 }
 function drop(b){if(!b)return;for(const mesh of [b.smoke,b.fire,b.shards]){scene.remove(mesh);mesh.dispose?.();}}
 function update(dt){for(let i=blasts.length-1;i>=0;i--){const b=blasts[i];b.age+=Math.max(0,dt||0);
   if(b.age>=4.1*b.tempo){drop(b);blasts.splice(i,1);}else renderOne(b);
 }}
 function dispose(){for(const b of blasts)drop(b);blasts.length=0;quad.dispose();shardGeo.dispose();smokeMat.dispose();fireMat.dispose();shardMat.dispose();smokeMap.dispose();fireMap.dispose();}
 return {spawn,update,dispose,stats:()=>({active:blasts.length,draws:blasts.length*3,smokePerBlast:smokeCount,firePerBlast:fireCount})};
}
