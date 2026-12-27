import {authoredEye,tickOptic,optic} from './enemy-optical-vfx.js';
import {loadNyx,rigNyx} from './m15-nyx-rig.js';
import {shadowOverlay} from './shadow-reach-policy.js';
import {NYX_GENERATORS} from './m15-nyx.js';
import {enemySpatialMix,enemyListener} from './enemy-audio-profiles.js';
export function createM15NyxArt(T,scene,{low=false}={}){
 const root=new T.Group();root.name='M15 / NYX-9 et son réseau de camouflage';root.visible=false;scene.add(root);
 const make=(color,metalness=.6,roughness=.49)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const metal=make(0x596275,.75,.45),dark=make(0x171c2b,.58,.52),trim=make(0xa6a7bd,.70,.38),joint=make(0x2d233b,.60,.50);
 const real=new T.Group();real.name='NYX-9 / châssis réel';root.add(real);
 const mesh=(g,m,p,x,y,z)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a;};
 const block=(p,w,h,d,m,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z);
 const lit=(color,opts={})=>new T.MeshBasicMaterial({color,toneMapped:false,...opts});
 const shell=[metal,dark,trim,joint];
 const violet=lit(0xc48aff),cyan=lit(0x6adbff),amber=lit(0xffe6a3),off=make(0x172135,.42,.67);
 const rotor=(p,r,d,m,x,y,z)=>mesh(new T.CylinderGeometry(r*.89,r,d,low?7:10),m,p,x,y,z);
 const prism=(p,w,h,d,m,x,y,z)=>{const a=mesh(new T.IcosahedronGeometry(1,0),m,p,x,y,z);a.scale.set(w,h,d);return a;};
 const strut=(p,a,b,r,m)=>{const ab=new T.Vector3(...a),bb=new T.Vector3(...b),dir=new T.Vector3().subVectors(bb,ab),center=ab.clone().addScaledVector(dir,.5);const v=rotor(p,r,dir.length(),m,center.x,center.y,center.z);v.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return v;};
 prism(real,.38,.53,.27,metal,0,1.58,0);prism(real,.28,.25,.23,dark,0,1.11,0);prism(real,.28,.27,.25,trim,0,2.24,-.035);
 const brow=prism(real,.246,.098,.222,dark,0,2.24,-.098);
 brow.rotation.y=.03;
 strut(real,[-.17,2.26,-.244],[.17,2.26,-.244],.022,violet);
 for(const side of [-1,1]){
  const x=side*.19;
  strut(real,[x,2.23,-.13],[x*1.41,2.54,.06],.025,dark);
  strut(real,[x*1.41,2.50,.046],[x*1.41,2.55,.069],.021,cyan);
  // Raised heatsinks frame actual power source, rather than a glow painted on armour.
  const sink=prism(real,.16,.29,.135,dark,side*.206,1.74,.17);
  sink.rotation.z=side*-.22;
  for(let f=0;f<3;f++)block(real,.20,.035,.092,trim,side*.24,1.57+f*.102,.235);
 }
 const shutters=[-.12,.12].map(x=>{
  const m=prism(real,.179,.257,.117,metal,x,1.71,-.262);
  m.userData.startX=x;return m;
 });
 const heart=mesh(new T.OctahedronGeometry(.207),amber,real,0,1.71,-.303);heart.visible=false;
 heart.scale.set(.73,.95,.73);
 const cage=mesh(new T.OctahedronGeometry(.224),lit(0xff508b,{wireframe:true}),heart,0,0,0);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const upper=new T.Group();upper.position.set(side*.337,1.77,-.008);real.add(upper);arms.push(upper);
  prism(upper,.223,.142,.206,trim,side*.12,-.047,.048);
  strut(upper,[side*.063,-.08,.04],[side*.144,-.40,0],.066,dark);
  rotor(upper,.095,.105,joint,side*.144,-.40,0);
  prism(upper,.116,.195,.112,metal,side*.17,-.55,-.043);
  strut(upper,[side*.17,-.47,-.025],[side*.18,-.71,-.068],.053,trim);
  const blade=prism(upper,.051,.365,.071,violet,side*.167,-.78,-.131);
  blade.rotation.z=-side*.11;
  const leg=new T.Group();leg.position.set(side*.20,1.04,.04);real.add(leg);legs.push(leg);
  prism(leg,.149,.22,.123,metal,side*.06,-.18,.026);
  strut(leg,[side*.03,-.11,.03],[side*.09,-.45,-.03],.065,dark);
  rotor(leg,.103,.119,joint,side*.10,-.44,-.04);
  prism(leg,.106,.23,.111,metal,side*.10,-.67,.02);
  block(leg,.165,.053,.27,dark,side*.09,-.997,-.048);
 }
 const fallback=real.children.filter(o=>o!==heart);
 let pose=null;
 const ready=typeof window==='undefined'?Promise.resolve(false):loadNyx().then(model=>{
  pose=rigNyx(model);
  for(const o of fallback)real.remove(o);
  real.add(model);authoredEye(real,model,"nyx");
  return true;
 }).catch(error=>{console.warn('NYX-9 / châssis de secours',error);return false;});
 const ghost=lit(0x9d87f1,{transparent:true,opacity:.26,depthWrite:false,wireframe:true});
 const fake=Array.from({length:3},()=>{
  const p=new T.Group();p.visible=false;root.add(p);
  prism(p,.43,.45,.28,ghost,0,1.58,0);prism(p,.23,.248,.24,ghost,0,2.22,0);
  for(const s of [-1,1]){
   prism(p,.13,.45,.17,ghost,s*.427,1.37,0);
   prism(p,.15,.61,.144,ghost,s*.214,.63,0);
  }
  return p;
 });
 // An actual contact shadow is exclusive to the interactive chassis.
 const contactMat=lit(0x090c13,{transparent:true,opacity:.35,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const shadow=mesh(new T.CircleGeometry(.79,20),shadowOverlay(contactMat),root,0,0,0);
 shadow.rotation.x=-Math.PI*.5;shadow.scale.set(1,.74,1);
 const dustG=new T.BufferGeometry(),dust=new Float32Array(24*3);
 dustG.setAttribute('position',new T.BufferAttribute(dust,3));
 const dustPoints=new T.Points(dustG,new T.PointsMaterial({color:0xb895da,transparent:true,opacity:.68,size:.060,sizeAttenuation:true,depthWrite:false}));dustPoints.frustumCulled=false;root.add(dustPoints);
 const [fieldMetal,fieldDark,fieldTrim,fieldJoint]=shell.map(m=>m.clone());
 const field=NYX_GENERATORS.map(g=>{
  const p=new T.Group();root.add(p);p.name=g.label;p.position.set(g.x,g.y,g.z);
  block(p,1.26,.12,1,fieldMetal,0,.06,0);
  block(p,1.11,1.27,.83,fieldDark,0,.76,0);
  block(p,1.24,.19,.91,fieldMetal,0,1.445,0);
  block(p,.89,.53,.068,fieldJoint,0,1.03,.453);
  const mode=block(p,.43,.12,.06,cyan,0,1.134,.501);
  for(const s of [-1,1]){
   block(p,.075,1.15,.082,fieldTrim,s*.523,.73,.407);
   strut(p,[s*.43,1.39,-.31],[s*.52,1.62,-.52],.058,joint);
  }
  for(const y of [.40,.50,.60,.70])block(p,.78,.038,.057,fieldMetal,0,y,.442);
  return {p,g,mode};
 });
 const tellMat=lit(0xffafad,{transparent:true,opacity:.59,depthWrite:false,side:T.DoubleSide});
 const tell=mesh(new T.PlaneGeometry(1,1),tellMat,root,0,0,0);tell.rotation.x=-Math.PI*.5;tell.visible=false;
 const tellDir=new T.Vector3(),UP=new T.Vector3(0,0,1),h=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI*.5);
 function update(s,t,simTime=t,waiting=false){
  root.visible=!!s||waiting;
  real.visible=shadow.visible=!!s;tickOptic(real,t,!s||s.hp<=0);dustPoints.visible=!!s;
  if(!s){
   for(const f of fake)f.visible=false;
   for(const f of field)f.mode.material=cyan;
   tell.visible=false;
   return;
  }
  for(const mat of shell){
   const transparent=s.phase<3;
   if(mat.transparent!==transparent){mat.transparent=transparent;mat.needsUpdate=true;}
   mat.opacity=s.phase===1?.79+.13*Math.cos(t*2.7):s.phase===2?.57+.17*Math.cos(t*3.1):1;
  }
  real.position.set(s.x,s.y,s.z);real.rotation.y=s.yaw||0;
  real.position.y+=s.action==='exposed'?0:Math.sin(t*7.2)*.034;
  shadow.position.set(s.x,s.y+.019,s.z);
  const closed=s.phase<3||!s.coreOpen;
  for(const m of shutters){
   m.position.x=m.userData.startX*(closed?1:2.06);
   m.rotation.z=Math.sign(m.userData.startX)*(closed?0:.32);
  }
  pose?.(s,t,!closed);
  heart.visible=!closed;heart.rotation.y=t*4.5;cage.rotation.y=-t*6;
  violet.color.setHex(s.phase===1?0xb782ee:s.phase===2?0x84a8ff:0xff7cba);
  for(let i=0;i<2;i++){
   const k=i===0?-1:1;
   arms[i].rotation.x=s.action==='charge'?-.67:k*Math.sin(t*9.3)*(s.action==='lunge'?.38:.13);
   arms[i].rotation.z=k*(s.action==='lunge'?.34:.145);
   legs[i].rotation.x=k*Math.sin(t*(s.phase===2?10:7.6))*(s.action==='lunge'?.44:.183);
  }
  for(let i=0;i<fake.length;i++){
   const f=fake[i],c=s.clones.find(c=>c.index===i);f.visible=!!c;
   if(c){f.position.set(c.x,c.elevation+.09+Math.sin(t*19+i)*.047,c.z);f.rotation.y=c.yaw;}
  }
  ghost.opacity=.23+.087*Math.sin(t*16.1);
  dustPoints.visible=s.phase<3;
  if(dustPoints.visible){
   for(let i=0;i<24;i++){
    const a=simTime*(i%3+1)*1.24+i*2.399,r=.6+(.4*(i%7)/7),k=i*3;
    dust[k]=s.x+Math.cos(a)*r;dust[k+1]=s.y+.16+(i%13)*.158;dust[k+2]=s.z+Math.sin(a)*r;
   }
   dustG.attributes.position.needsUpdate=true;
  }
  for(const f of field)f.mode.material=s.isolated.includes(f.g.id)?off:cyan;
  tell.visible=s.action==='charge'&&!!s.aim;
  if(tell.visible){
   const dx=s.aim.x-s.aim.x0,dz=s.aim.z-s.aim.z0,len=Math.hypot(dx,dz);
   tell.position.set((s.aim.x+s.aim.x0)/2,s.y+.043,(s.aim.z+s.aim.z0)/2);
   tell.quaternion.setFromAxisAngle(UP,-Math.atan2(dx,-dz)).premultiply(h);
   tell.scale.set(.36+.24*s.warn,Math.max(.5,len),1);
   tellMat.opacity=.32+.27*s.warn;
  }
 }
 return {ready,update,reset:()=>{root.visible=false;}};
}
const audioSpecs={
 motor:[116,195,.21,.068],arrival:[84,172,.36,.15],charge:[205,483,.53,.13],lunge:[226,72,.19,.19],
 phase:[280,82,.48,.12],isolate:[486,241,.27,.10],core:[322,557,.23,.12],shutdown:[145,39,.63,.18],
};
export function playNyxCue(ctx,kind,source,player,yaw,blocked){
 if(!ctx||ctx.state!=='running'||!source||!audioSpecs[kind])return;
 const y=(source.elevation??source.y??14)+1.4,origin={x:source.x,y,z:source.z};
 const eye=enemyListener(player),mix=enemySpatialMix(origin,eye,yaw,43,!!blocked?.(origin,eye));
 if(!mix)return;
 const [start,end,duration,volume]=audioSpecs[kind],o=ctx.createOscillator(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.(),now=ctx.currentTime;
 o.type=kind==='motor'?'triangle':'sine';
 o.frequency.setValueAtTime(start,now);o.frequency.exponentialRampToValueAtTime(end,now+duration);
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(Math.max(.001,volume*mix.gain),now+.035);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
 o.connect(gain);if(pan){pan.pan.value=mix.pan;gain.connect(pan);pan.connect(ctx.destination);}else gain.connect(ctx.destination);
 o.start(now);o.stop(now+duration+.01);
 o.onended=()=>{o.disconnect();gain.disconnect();pan?.disconnect();};
}
