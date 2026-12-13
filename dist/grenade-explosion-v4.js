// IX-09: éclair fugitif, poussière basse, panache et débris. Paramètres artistiques en unités de jeu.
// Le canvas 2D de l'aperçu n'est pas superposé au HUD : vrais objets placés dans le monde.
// Aucun anneau, arc, torus ni cercle tournant après l'explosion.
export function createGrenadeExplosionV4(T,scene,{camera=null,maxBlasts=4,quality='normal'}={}){
 const CAP=Math.max(1,maxBlasts),smokeCount=quality==='low'?42:78,fireCount=quality==='low'?14:27,shardCount=quality==='low'?18:34;
 const fract=x=>x-Math.floor(x),rand=(i,k=1)=>fract(Math.sin(i*127.1+k*47.3)*43758.5453);
 const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>1-Math.pow(1-clamp(v),3);
 const dustIndex=i=>i%4===0;
 function makeTexture(kind,size=96){
  const data=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const nx=(x+.5-size/2)/(size/2),ny=(y+.5-size/2)/(size/2),r=Math.hypot(nx,ny),a=Math.atan2(ny,nx);
   const wav=.08*Math.sin(a*5+1.4)+.048*Math.cos(a*9+.6)+.023*Math.sin(a*17+2.4);
   const n1=Math.sin(x*.19+2*Math.cos(y*.071)),n2=Math.sin(y*.153+Math.cos(x*.10)),n3=Math.sin((x+y)*.21);
   const o=(y*size+x)*4;
   if(kind==='smoke'){
    const breakup=.115*n1+.08*n2+.06*n3;
    const den=clamp((1.0+wav+breakup-r)/.51)*clamp(.61+.20*n1+.12*n2+.08*n3);
    const v=130+Math.round(24*n1+17*n2);
    data[o]=v;data[o+1]=v+1;data[o+2]=v+3;data[o+3]=Math.round(195*den);
   }else{
    const edge=clamp((1.02+wav-r)/.54),heat=clamp(1-r*.95);
    data[o]=255;data[o+1]=Math.round(71+182*heat);data[o+2]=Math.round(9+206*heat*heat);
    data[o+3]=Math.round(228*edge*edge);
   }
  }
  const t=new T.DataTexture(data,size,size,T.RGBAFormat);
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;
 }
 const smokeMap=makeTexture('smoke'),fireMap=makeTexture('fire');
 const quad=new T.PlaneGeometry(1,1),shardGeo=new T.TetrahedronGeometry(.09);
 const smokeMat=new T.MeshBasicMaterial({map:smokeMap,transparent:true,opacity:.79,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const fireMat=new T.MeshBasicMaterial({map:fireMap,transparent:true,opacity:.90,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false});
 const shardMat=new T.MeshBasicMaterial({color:0xffddbe,transparent:true,opacity:.94,depthWrite:false,toneMapped:false});
 const v=new T.Vector3(),s=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),iq=new T.Quaternion();
 const axisY=new T.Vector3(0,1,0),axisZ=new T.Vector3(0,0,1),tint=new T.Color();
 const blasts=[];
 function put(mesh,i,x,y,z,sx,sy,sz,angle=0,spin=false){
  v.set(x,y,z);s.set(Math.max(.0001,sx),Math.max(.0001,sy),Math.max(.0001,sz));
  if(spin)q.setFromAxisAngle(axisY,angle);
  else {if(camera)q.copy(camera.quaternion);else q.identity();if(angle)q.multiply(iq.setFromAxisAngle(axisZ,angle));}
  m.compose(v,q,s);mesh.setMatrixAt(i,m);
 }
 function spawn(at){
  // Optional artist settings for secondary blasts. Armed charges keep the defaults.
  const factor=Number.isFinite(at.density)?Math.max(.2,Math.min(1,at.density)):1;
  const duration=Number.isFinite(at.duration)?Math.max(.55,Math.min(1.35,at.duration)):1;
  const g=kind=>{const num=Math.max(3,Math.round((kind==='smoke'?smokeCount:kind==='fire'?fireCount:shardCount)*factor));
   const mesh=new T.InstancedMesh(kind==='shards'?shardGeo:quad,kind==='smoke'?smokeMat:kind==='fire'?fireMat:shardMat,num);
   mesh.name='IX-09 · '+(kind==='smoke'?'fumée volumétrique':kind==='fire'?'boule de feu': 'débris balistiques');
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.renderOrder=kind==='fire'?10:kind==='shards'?11:9;return mesh;};
  const b={smoke:g('smoke'),fire:g('fire'),shards:g('shards'),age:0,duration,secondary:Number.isFinite(at.density),shardScale:Number.isFinite(at.density)?Math.sqrt(factor):1,position:{x:at.x||0,y:at.y||0,z:at.z||0},radius:at.radius||5.5};
  b.floor=Number.isFinite(at.groundY)?Math.min(b.position.y,at.groundY):b.position.y;
  b.dustContact=clamp(1-(b.position.y-b.floor)/2.8);
  for(let i=0;i<b.smoke.count;i++)b.smoke.setColorAt(i,tint.setColorName(dustIndex(i)?'tan':'lightslategray').multiplyScalar(.50+rand(i,45)*.55));
  for(let i=0;i<b.fire.count;i++)b.fire.setColorAt(i,tint.setRGB(1,i<3?1:.19+rand(i,62)*.24,i<3?1:.018+rand(i,63)*.045));
  for(let i=0;i<b.shards.count;i++)b.shards.setColorAt(i,tint.setHex(i%5===0?0xffb565:0x62605a).multiplyScalar(.66+rand(i,51)*.34));
  scene.add(b.smoke,b.fire,b.shards);blasts.push(b);renderOne(b);
  while(blasts.length>CAP)drop(blasts.shift());
  return b;
 }
 function renderOne(b){
  const time=b.age/b.duration,center=b.position,originY=center.y,scaleByRadius=b.radius/5.5;
  const reach=scaleByRadius*1.25;
  for(let i=0;i<b.smoke.count;i++){
   // Reuse a subset of the smoke batch for low, short-lived pockets of dust.
   // Their outer reach follows the gameplay radius without adding a HUD ring.
   if(dustIndex(i)){
    const u=(time-.022-rand(i,40)*.068)/(.57+rand(i,41)*.43);
    if(u<=0||u>=1||b.dustContact<.04){put(b.smoke,i,0,-100,0,.0001,.0001,.0001);continue;}
    const r=b.radius*(.63+rand(i,42)*.29)*ease(u),a=rand(i,43)*Math.PI*2;
    const size=reach*(.83+rand(i,44)*.75)*Math.sin(Math.PI*u)*b.dustContact;
    put(b.smoke,i,center.x+Math.cos(a)*r,b.floor+(.18+u*.34)*(b.secondary?reach:1),center.z+Math.sin(a)*r,size*1.62,size*.47,1,(rand(i,46)-.5)*.24);
    continue;
   }
   const delay=.018+rand(i,9)*.44,age=time-delay,life=2.3+rand(i,11)*1.8;
   if(age<=0||age>=life){put(b.smoke,i,0,-100,0,.0001,.0001,.0001);continue;}
   const u=age/life,birth=clamp(age/.27),fade=(1-u)**.8;
   const a=rand(i,1)*Math.PI*2,rad=(.15+rand(i,2)*1.35)*(.44+.72*u)*(.72+.28*Math.sin(a+.6));
   const drift=.55*u+(rand(i,3)-.5)*.62*u;
   const x=center.x+(Math.cos(a)*rad+drift)*reach,z=center.z+(Math.sin(a)*rad+Math.sin(u*8+i*1.4)*.08)*reach;
   const y=originY+.12+(1.0+rand(i,53)*.56)*Math.pow(u,.81)+age*.37+Math.sin(i*2.3+u*5)*.16;
   const scale=(.30+rand(i,4)*.38)*(1+2.35*u)*birth*fade;
   put(b.smoke,i,x,originY+(y-originY)*reach,z,scale*1.65*reach,scale*1.54*reach,1,(rand(i,54)-.5)*2+u*.45);
  }
  for(let i=0;i<b.fire.count;i++){
   const flash=i<3,delay=flash?0:.045+rand(i,61)*.10;
   const life=flash?.08:.36+rand(i,20)*.22,age=time-delay,u=age/life;
   if(u<=0||u>=1){put(b.fire,i,0,-100,0,.0001,.0001,.0001);continue;}
   const angle=rand(i,22)*Math.PI*2;
   const billow=ease(u),rad=(flash?.09+rand(i,23)*.26:.12+rand(i,23)*.92)*billow;
   const lift=flash?.24:.12+rand(i,24)*.46+billow*(.37+rand(i,64)*.42);
   const size=(flash?1.06:.45+rand(i,25)*.46)*Math.min(1,age/(flash?.024:.085))*(1-u)**.79;
   put(b.fire,i,center.x+Math.cos(angle)*rad*reach,originY+lift*reach,center.z+Math.sin(angle)*rad*reach,size*(flash?2.45:2.56)*reach,size*(flash?2.11:2.44)*reach,1,(rand(i,65)-.5)*1.3);
  }
  for(let i=0;i<b.shards.count;i++){
   const delay=rand(i,30)*.075,age=time-delay,life=.75+rand(i,31)*.70;
   if(age<=0||age>=life){put(b.shards,i,0,-100,0,.0001,.0001,.0001,0,true);continue;}
   const a=rand(i,32)*Math.PI*2,speed=3.0+rand(i,33)*6.2;
   const rad=Math.min(b.radius,speed*age*scaleByRadius),fade=1-age/life,x=center.x+Math.cos(a)*rad,z=center.z+Math.sin(a)*rad;
   const y=Math.max(b.floor+.04,originY+(.17+(.8+rand(i,34)*3.1)*age-5.2*age*age)*(b.secondary?scaleByRadius:1));
   put(b.shards,i,x,y,z, .35*fade*b.shardScale,.90*fade*b.shardScale,.35*fade*b.shardScale,a+age*9,true);
  }
  for(const mesh of [b.smoke,b.fire,b.shards])mesh.instanceMatrix.needsUpdate=true;
 }
 function drop(b){if(!b)return;for(const mesh of [b.smoke,b.fire,b.shards]){scene.remove(mesh);mesh.dispose?.();}}
 function update(dt){for(let i=blasts.length-1;i>=0;i--){const b=blasts[i];b.age+=Math.max(0,dt||0);
   if(b.age>=4.5*b.duration){drop(b);blasts.splice(i,1);}else renderOne(b);
 }}
 function dispose(){for(const b of blasts)drop(b);blasts.length=0;quad.dispose();shardGeo.dispose();smokeMat.dispose();fireMat.dispose();shardMat.dispose();smokeMap.dispose();fireMap.dispose();}
 return {spawn,update,dispose,stats:()=>({active:blasts.length,draws:blasts.length*3,smokePerBlast:smokeCount,firePerBlast:fireCount})};
}
