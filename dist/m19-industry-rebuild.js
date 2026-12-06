// N19 / Industrie. Original Pink Wars geometry, materials and animation.
// Authoritative static volumes shared with physics. Major machines do not cover objectives.
import {bevelBox, merge} from './geo.js';

const V=(id,x,z,w,d,h,y=12)=>Object.freeze({id,x,z,w,d,h,y});
const FORGE=V('forge-press',24,7,5.2,6.6,6.8);
const OVEN=V('forge-furnace',10.2,30,4.0,4.4,6);
const TRACK=V('forge-track',5.9,24,10.2,2.1,1.3);
const PUMP=V('cooling-rotor',25.1,97.05,7.0,5.4,7.9);
const BASIN=V('cooling-basin',5.8,111.2,9.3,9.2,1.7);
const TUNNEL_PILLARS=Object.freeze([41,49,58,68,78,83].flatMap((x,i)=>[-1,1].map(s=>V('tunnel-pier-'+i+'-'+s,x,105+s*6.05,1.3,1.12,4.1))));
const TUNNEL_WALLS=Object.freeze([45,53.5,63,73,80.5].flatMap((x,i)=>[-1,1].map(s=>V('tunnel-shell-'+i+'-'+s,x,105+s*6.4,[6.7,7.7,8.7,8.7,3.7][i],.44,4.4))));
const TUNNEL_TOPS=Object.freeze([45,53.5,63,73,80.5].map((x,i)=>V('tunnel-crown-'+i,x,105,[8,9,10,10,5][i],8.3,.46,18.05)));
const envelopes=Object.freeze([FORGE,OVEN,TRACK,PUMP,BASIN,...TUNNEL_PILLARS,...TUNNEL_WALLS,...TUNNEL_TOPS]);
export const industryColliders=()=>envelopes.map(({id,x,z,w,d,h,y})=>({id:'m19-'+id,kind:'industrie ORDRE',surface:'metal',x,z,y,hx:w/2,hz:d/2,height:h,navPad:.08}));

export const INDUSTRY_AUDIO=Object.freeze([
 {id:'m19-forge-vérins',room:'sector-3',kind:'servo',x:FORGE.x,z:FORGE.z-1.6,y:FORGE.y+3.16,r:23,gain:.053,off:['s3-1']},
 {id:'m19-forge-convoyeur',room:'sector-3',kind:'servo',x:TRACK.x,z:TRACK.z-1.05,y:TRACK.y+1.12,r:15,gain:.045,off:['s3-1']},
 {id:'m19-bassin-turbine',room:'sector-4',kind:'generator',x:PUMP.x,z:PUMP.z-2.02,y:PUMP.y+3.58,r:22,gain:.041,off:['s4-1']},
 {id:'m19-bassin-cascade',room:'sector-4',kind:'water',x:BASIN.x,z:BASIN.z,y:BASIN.y+2.4,r:18,gain:.053,off:['s4-1']},
 {id:'m19-tunnel-ventilateur',room:'link-4',kind:'vent',x:62,z:99.27,y:16.47,r:24,gain:.044}
].map(Object.freeze));

export function addM19Industry({T,root,L,box,beam,inst,mats,compact,light=()=>{}}){
 const pieces=[],movers=[],geometries=[],owned=[];
 const state={forge:true,cooling:true};
 const frame=new T.Group();frame.name='M19 · Forge / Bassin / Entrailles';root.add(frame);
 const metal=(n)=>mats[n];
 const mat=(p)=>{const m=new T.MeshStandardMaterial(p);owned.push(m);return m;};
 const melt=mat({color:0xfb5e12,emissive:0xfd4403,emissiveIntensity:2,roughness:.43,toneMapped:false});
 const coolant=mat({color:0x55adc6,emissive:0x0d8096,emissiveIntensity:.75,roughness:.21,metalness:.20});
 const wet=mat({color:0x42647a,transparent:true,opacity:.77,roughness:.19,metalness:.30,depthWrite:false,side:T.DoubleSide});
 const glass=mat({color:0x7dbad1,transparent:true,opacity:.18,roughness:.13,metalness:.06,depthWrite:false,side:T.DoubleSide});
 const mistMat=mat({color:0xa2c8ce,transparent:true,opacity:.18,roughness:.90,depthWrite:false});
 const zaps=mat({color:0xff9d36,emissive:0xff6200,emissiveIntensity:2,toneMapped:false});
 function own(g,m,parent=frame,x=0,y=0,z=0){geometries.push(g);const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
 function group(name,x,y,z){const g=new T.Group();g.name=name;g.position.set(x,y,z);frame.add(g);return g;}
 function statBox(n,x,y,z,w,h,d,m,yaw){pieces.push(n);box(x,y,z,w,h,d,m,yaw);}
 const B=(x,y,z,w,h,d,m,yaw)=>statBox('box',x,y,z,w,h,d,m,yaw);
 const pipe=(a,b,w,m)=>{pieces.push('tube');beam(a,b,w,m,'cyl');};
 const braces=(a,b,w,m)=>{pieces.push('brace');beam(a,b,w,m);};
 const cyl=(x,y,z,d,h,m,rx=0,ry=0,rz=0)=>{pieces.push('flange');inst('cyl',m,x,y,z,d,h,d,rx,ry,rz);};
 const mountedLight=(x,y,z,m,color,energy,range)=>{B(x,y+.13,z,.91,.24,.31,'steel');B(x,y,z,.71,.12,.19,m);light(x,y-.05,z,color,energy,range);};
 function rim(parent,r,t,m,segments=compact?18:32){return own(new T.TorusGeometry(r,t,compact?4:6,segments),m,parent);}
 function dynBox(parent,x,y,z,w,h,d,m,r){
  const g=r?bevelBox(w,h,d,r,1):new T.BoxGeometry(w,h,d);return own(g,m,parent,x,y,z);
 }
 function dynTube(parent,a,b,diam,m){const d=new T.Vector3(...b).sub(new T.Vector3(...a));const o=own(new T.CylinderGeometry(diam/2,diam/2,d.length(),compact?8:12),m,parent,...a.map((v,i)=>(v+b[i])/2));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;}
 function flange(a,b,od,id,m='steel'){
  pipe(a,b,id,'dark');for(const end of [0,1]){const p=end?b:a,q=end?a:b,len=Math.hypot(...q.map((v,i)=>v-p[i]));const v=q.map((v,i)=>(v-p[i])/len);
   pipe(p,p.map((v0,i)=>v0+v[i]*.32),od,m);pipe(p.map((v0,i)=>v0+v[i]*.42),p.map((v0,i)=>v0+v[i]*.53),od*.94,'rust');
  }
 }
 // Z04 : stamping press, feeder and projection of hot metal contained in the foundry.
 {
  const {x,z,y,w,d}=FORGE;
  B(x,y+.32,z,w,.64,d,'concrete');
  for(const s of [-1,1]){
   const X=x+s*2.35;B(X,y+3.03,z,.51,5.8,d-.28,'dark');
   for(const dz of [-2.7,2.7]){
    const Z=z+dz;B(X,y+3.17,Z,.83,6.12,.85,'steel');
    B(X,y+.67,Z,1.03,.22,1.03,'rust');B(X,y+5.25,Z,.88,.13,.9,'dark');
    B(X-s*.48,y+4.40,Z,.12,1.31,.38,'yellowPaint');
    for(const i of [-1,1])cyl(X+i*.27,y+.81,Z,.093,.13,'steel');
   }
  }
  B(x,y+6.20,z,w,1.14,d-.28,'dark');B(x,y+6.55,z,w-.19,.28,d,'steel');
  mountedLight(x,y+5.72,z-2.85,'warm',0xff793b,51,14);
  const platen=group('Forge / presse à quatre vérins',x,y+3.16,z);
  dynBox(platen,0,0,0,4.05,.41,4.3,metal('steel'),.105);
  dynBox(platen,0,-.26,0,3.55,.18,3.69,metal('dark'),.035);
  for(const xi of [-1.46,1.46])for(const zi of [-1.49,1.49]){
   cyl(x+xi,y+5.35,z+zi,.48,.91,'dark');cyl(x+xi,y+4.90,z+zi,.51,.15,'steel');
   dynTube(platen,[xi,.1,zi],[xi,3.05,zi],.23,metal('steel'));
  }
  B(x,y+1.01,z,4.07,.62,4.4,'dark');B(x,y+1.38,z,3.23,.22,3.61,'steel');
  const die=dynBox(platen,0,-.37,0,2.73,.1,3.1,melt,.08);die.visible=true;
  const sparks=group('Forge / étincelles confinées au plateau',x,y+1.57,z);
  const count=compact?9:16,g=new T.BufferGeometry(),a=new Float32Array(count*6);g.setAttribute('position',new T.BufferAttribute(a,3));geometries.push(g);const mk=new T.LineBasicMaterial({color:0xff962d,transparent:true,opacity:.85});owned.push(mk);
  const lines=new T.LineSegments(g,mk);lines.frustumCulled=false;sparks.add(lines);
  movers.push({sector:'forge',x,z,go(p,t){const p0=(t*.24)%1;const v=.5+.5*Math.cos(p0*Math.PI*2);platen.position.y=y+2.18+v*1.22;
   melt.emissiveIntensity=.9+.65*v;sparks.visible=p0>.34&&p0<.66;for(let i=0;i<count;i++){const f=(i*.279+t*2.7)%1,ang=i*2.399963;const R=.6+f*1.56;a.set([Math.cos(ang)*R,.19+.86*f-.71*f*f,Math.sin(ang)*R,Math.cos(ang)*(R-.18),.13+.65*f-.52*f*f,Math.sin(ang)*(R-.18)],i*6);}g.attributes.position.needsUpdate=true;
  },stop(){platen.position.y=y+3.4;sparks.visible=false;melt.emissiveIntensity=.13;}});
 }
 {
  const {x,z,y,w,d}=OVEN;
  B(x,y+.32,z,w,.64,d,'concrete');
  B(x,y+2.57,z+.45,w-.2,4.32,d-.9,'rust');
  for(const s of [-1,1]){
   B(x+s*1.68,y+2.47,z-1.6,.6,3.79,.72,'dark');
   for(let j=0;j<4;j++)B(x+s*1.68,y+1.07+j*.68,z-2.02,.29,.12,.13,'steel');
  }
  B(x,y+4.49,z-1.7,w-.28,.54,.78,'steel');
  B(x,y+1.47,z-1.81,2.92,.17,.21,'steel');
  const heat=dynBox(frame,x,y+2.62,z-1.75,2.69,1.99,.23,melt,.145);
  heat.name='Forge / métal en fusion derrière les mâchoires du four';
  for(let j=0;j<5;j++)B(x-1.11+j*.55,y+2.62,z-1.95,.108,2.12,.20,'dark');
  for(const s of [-1,1]){const X=x+s*.99;flange([X,y+4.4,z+.54],[X,y+5.84,z+.54],.94,.76);flange([X,y+5.84,z+.54],[X,y+5.84,z+2.2],.92,.75);}
  mountedLight(x,y+4.18,z-2.03,'warm',0xff793b,40,12);

  const q=TRACK;
  B(q.x,q.y+.23,q.z,q.w,.46,q.d,'steel');
  for(const s of [-1,1]) B(q.x,q.y+.79,q.z+s*.92,q.w,.29,.16,'dark');
  for(let j=0;j<(compact?11:17);j++){
   const X=q.x-q.w/2+.24+j*(q.w-.48)/(compact?10:16);
   cyl(X,q.y+.64,q.z,.23,1.47,'steel',Math.PI/2);
  }
  for(const X of [q.x-4.1,q.x,q.x+4.1]){
   B(X,q.y+.3,q.z,.56,.58,q.d+.02,'concrete');
   B(X,q.y+.58,q.z,.12,.08,q.d-.09,'yellowPaint');
  }
  const moving=Array.from({length:3},(_,j)=>{
   const part=group('Forge / porte-pièce de convoyeur',q.x,q.y+.76,q.z);
   dynBox(part,0,.074,0,.77,.15,1.16,metal('dark'),.035);
   dynBox(part,0,.20,0,.56,.13,.83,metal('steel'),.045);
   for(const s of [-1,1])dynBox(part,s*.32,.23,0,.086,.173,.72,metal('rust'),.02);
   return part;
  });
  const rig=group('Forge / bras articulateur',q.x+.12,q.y+.40,q.z-1.02);
  dynBox(rig,0,0,0,.82,.76,.61,metal('dark'),.091);
  const shoulder=group('Bras / épaule fixe à pivot',rig.position.x,rig.position.y+.66,rig.position.z);
  const arm=new T.Group();shoulder.add(arm);dynTube(arm,[0,0,0],[0,1.2,0],.30,metal('yellowPaint'));dynTube(arm,[.18,.1,0],[.18,.98,0],.094,metal('steel'));
  const tip=new T.Group();tip.position.y=1.2;arm.add(tip);
  dynTube(tip,[0,0,0],[0,1.0,0],.26,metal('dark'));dynBox(tip,0,1.04,0,.45,.16,.34,metal('steel'),.034);
  for(const s of [-1,1])dynBox(tip,s*.15,1.19,0,.089,.29,.11,metal('steel'),.02);
  movers.push({sector:'forge',x:q.x,z:q.z,go(p,t){moving.forEach((g,j)=>{g.position.x=q.x-q.w*.44+((t*.7+j*q.w*.3)%(q.w*.88));});arm.rotation.x=.25+.28*Math.sin(t*.72);tip.rotation.x=.95+.40*Math.sin(t*.72+.58);},stop(){arm.rotation.x=.45;tip.rotation.x=1.10;}});
 }
 // Z05 : a contained wet circuit. Both blue channels originate at the real visible impeller.
 {
  const {x,y,z,w,d}=PUMP;
  B(x,y+.40,z,w,.8,d,'concrete');
  for(const s of [-1,1]){const X=x+s*2.84;B(X,y+2.18,z,.54,4.1,4.65,'steel');B(X,y+4.57,z,.58,.21,4.82,'dark');for(const Z of [z-1.8,z+1.8])cyl(X,y+.98,Z,.154,.20,'steel');}
  const hub=group('Bassin / turbine à aubes',x,y+3.58,z-1.93);
  rim(hub,2.31,.15,metal('steel'));rim(hub,2.08,.14,metal('dark'));rim(hub,1.94,.047,metal('blue'));
  const rot=new T.Group();hub.add(rot);
  own(new T.CylinderGeometry(.61,.74,.34,compact?10:16).rotateX(Math.PI/2),metal('steel'),rot,0,0,.08);
  for(let j=0;j<(compact?8:12);j++){
   const a=j*(Math.PI*2)/(compact?8:12),b=dynBox(rot,1.29*Math.cos(a),1.29*Math.sin(a),.02,1.39,.26,.23,metal('dark'),.071);b.rotation.z=a+.30;b.rotation.x=.22;
  }
  for(let j=0;j<8;j++){const a=j*Math.PI/4;cyl(x+2.31*Math.cos(a),y+3.58+2.31*Math.sin(a),z-2.08,.16,.14,'steel',Math.PI/2);}
  flange([x,y+5.34,z+.56],[x,y+7.61,z+.56],1.61,1.35);
  flange([x,y+7.61,z+.56],[x-8.47,y+7.61,z+.56],1.54,1.26);
  flange([x-8.47,y+7.61,z+.56],[x-8.47,y+7.61,z+8.41],1.54,1.26);
  const wallTube=group('Bassin / observation du fluide en conduite',x-8.47,y+7.61,z+9.32);
  own(new T.CylinderGeometry(.62,.62,1.54,compact?10:18,1,true).rotateX(Math.PI/2),glass,wallTube);
  const liquid=own(new T.CylinderGeometry(.50,.50,1.56,compact?10:18).rotateX(Math.PI/2),coolant,wallTube);
  const roll=rim(wallTube,.49,.032,metal('blue'));roll.position.z=-.49;
  flange([x-8.47,y+7.61,z+10.10],[x-8.47,y+7.61,BASIN.z],1.54,1.26);
  flange([x-8.47,y+7.61,BASIN.z],[BASIN.x,y+7.61,BASIN.z],1.54,1.26);
  flange([BASIN.x,y+7.61,BASIN.z],[BASIN.x,y+4.45,BASIN.z],1.55,1.27);
  for(const X of [x-7.15,x-3.20]){const Y=y+8.63;B(X,Y,z+.56,.15,1.32,.37,'steel');B(X,Y-.64,z+.56,.36,.19,1.65,'dark');braces([X,y+8.17,z+.56],[X,y+9.92,z-1.25],.12,'steel');}
  mountedLight(x,y+6.09,z-2.13,'blue',0x36c8ff,45,13);
  const q=BASIN;
  B(q.x,q.y+.25,q.z,q.w,.48,q.d,'concrete');
  for(const s of [-1,1]){
   B(q.x+s*(q.w/2-.23),q.y+.81,q.z,.44,1.62,q.d,'dark');
   B(q.x,q.y+.81,q.z+s*(q.d/2-.23),q.w,.1+1.52,.44,'dark');
   B(q.x+s*(q.w/2-.26),q.y+1.65,q.z,.51,.15,q.d,'steel');
   B(q.x,q.y+1.65,q.z+s*(q.d/2-.26),q.w,.15,.51,'steel');
   for(let i=0;i<4;i++){const Z=q.z+(i-1.5)*1.91;B(q.x+s*(q.w/2-.50),q.y+.95,Z,.13,1.24,.34,'steel');}
  }
  const pool=own(new T.PlaneGeometry(q.w-.94,q.d-.94),wet,frame,q.x,q.y+1.27,q.z);pool.rotation.x=-Math.PI/2;pool.name='Bassin / surface réfléchissante';
  const waterfall=own(new T.PlaneGeometry(1.13,3.2,2,compact?3:6),wet,frame,q.x,q.y+2.81,q.z);waterfall.name='Bassin / retour liquide depuis la conduite';
  const wf=waterfall.geometry.attributes.position,rest=wf.array.slice();
  const rings=Array.from({length:compact?3:5},(_,i)=>{const g=group('Bassin / remous',q.x,q.y+1.35,q.z);rim(g,.46+i*.075,.019,coolant).rotation.x=-Math.PI/2;return g;});
  const fog=Array.from({length:compact?3:5},(_,i)=>{const g=group('Bassin / vapeur condensée',q.x,q.y+1.52,q.z);own(new T.SphereGeometry(.5,compact?6:8,5),mistMat,g);return g;});
  movers.push({sector:'cooling',x,z,go(p,t){
    rot.rotation.z=-t*.8;roll.position.z=-.62+(t*.92)%1.25;coolant.emissiveIntensity=.58+.22*Math.sin(t*5.4);liquid.visible=true;roll.visible=true;
    waterfall.visible=true;wet.opacity=.72+.045*Math.sin(t*3);for(let i=0;i<wf.count;i++)wf.setZ(i,rest[i*3+2]+.045*Math.sin(rest[i*3]*8.6+rest[i*3+1]*5-t*13));wf.needsUpdate=true;
    rings.forEach((g,i)=>{const f=(t*.33+i/rings.length)%1;g.scale.setScalar(.52+f*2.73);g.visible=f<.84;});
    fog.forEach((g,i)=>{const f=(t*.40+i/fog.length)%1;g.position.set(q.x+(i-fog.length/2)*.49+f*.42,q.y+1.51+f*.43,q.z-.02+Math.sin(i*2.4+t)*.87);g.scale.set(.35+f*.55,.16+f*.18,.4+f*.36);g.visible=f<.83;});
  },stop(){waterfall.visible=false;liquid.visible=false;roll.visible=false;rings.forEach(g=>g.visible=false);fog.forEach(g=>g.visible=false);}});
 }
 // Z06 : the continuous existing passage is roofed by a segmented barrel, not a row of cubes.
 {
  const start=41,end=83,y=12,z=105, spans=[41,49,58,68,78,83];
  TUNNEL_WALLS.forEach((w,i)=>{B(w.x,w.y+w.h/2,w.z,w.w,w.h,w.d,'dark');for(const dy of [1.01,2.4,3.9])B(w.x,w.y+dy,w.z-Math.sign(w.z-z)*.26,w.w-.085,.087,.11,'steel');if(i%3===0)B(w.x,y+1.18,w.z-Math.sign(w.z-z)*.31,1.16,.85,.23,'rust');});
  TUNNEL_TOPS.forEach(w=>{B(w.x,w.y+w.h/2,w.z,w.w,w.h,w.d,'dark');for(const s of [-1,1]){const A=[w.x,w.y+.25,w.z+s*w.d/2], C=[w.x,w.y-1.84,w.z+s*6.2];const m=A.map((v,j)=>(v+C[j])/2);inst('box','concrete',m[0],m[1],m[2],w.w,.30,Math.hypot(A[1]-C[1],A[2]-C[2]),-s*Math.atan2(A[1]-C[1],Math.abs(A[2]-C[2])));}});
  TUNNEL_PILLARS.forEach(r=>{const s=Math.sign(r.z-z);B(r.x,y+2.05,r.z,r.w,r.h,r.d,'concrete');B(r.x,y+.23,r.z,r.w+.02,.46,r.d+.14,'steel');B(r.x,y+2.33,r.z-s*.55,.32,3.49,.082,'steel');braces([r.x,y+4.01,r.z],[r.x,y+5.92,r.z-s*1.88],.37,'steel');braces([r.x,y+5.92,r.z-s*1.88],[r.x,y+6.01,z],.33,'steel');});
  for(const [j,Z] of [100.21,100.95,109.8,108.92].entries()){
   const diam=[.92,.39,.66,.28][j],Y=[14.26,13.50,15.10,16.35][j];
   for(let i=1;i<spans.length;i++){
    const a=spans[i-1],b=spans[i];flange([a,Y,Z],[b,Y,Z],diam*1.26,diam,'steel');
    for(const X of [a+.31,b-.31]){braces([X,Y+diam*.38,Z],[X,Y+diam*.45,z+Math.sign(Z-z)*5.92],.115,'steel');cyl(X,Y,Z,diam*1.15,.095,'rust',0,0,Math.PI/2);}
   }
  }
  for(const X of [41,58,78]){
   mountedLight(X,y+5.31,z+.74,'blue',0x7abde7,35,13);
   mountedLight(X-1.2,y+2.8,z+5.65,'pink',0xe64b84,19,9);
  }
  const vent=group('Entrailles / extracteur axial',62,y+4.47,z-5.73);
  rim(vent,1.02,.141,metal('steel'));rim(vent,.89,.053,metal('rust'));
  const spin=new T.Group();vent.add(spin);
  own(new T.CylinderGeometry(.21,.21,.23,compact?8:12).rotateX(Math.PI/2),metal('dark'),spin);
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7,g=dynBox(spin,.54*Math.cos(a),.54*Math.sin(a),0,.72,.16,.15,metal('steel'),.037);g.rotation.z=a+.39;}
  movers.push({sector:'tunnel',x:62,z,go(p,t){spin.rotation.z=t*.79;},stop(){}});
 }
 // Moving rigid parts share a local transform; merge their opaque pieces per
 // material without combining articulated joints, fluid sheets or emitters.
 for(const g of frame.children.flatMap(n=>[n,...(n.isGroup?n.children.filter(c=>c.isGroup):[])])){
  if(!g.isGroup)continue;
  const sets=new Map();
  for(const n of g.children)if(n.isMesh&&!n.material.transparent){
   if(!sets.has(n.material))sets.set(n.material,[]);sets.get(n.material).push(n);
  }
  for(const [m,meshes]of sets){
   if(meshes.length<2)continue;
   const source=meshes.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix);});
   const merged=merge(source);source.forEach(a=>a.dispose());
   if(merged){meshes.forEach(o=>g.remove(o));own(merged,m,g);}
  }
 }
 function active(o,player){
  return !player||((player.x-o.x)**2+(player.z-o.z)**2)<(o.sector==='tunnel'?57**2:46**2);
 }
 let time=0;
 function update(t,dt,player){
  if(Number.isFinite(t))time=t;
  for(const o of movers)if(active(o,player)){if(state[o.sector]!==false)o.go?.(player,time);else o.stop?.();}
 }
 function setPowered(id,on){const sector=({'s3-1':'forge','s4-1':'cooling'})[id]||id;if(!Object.hasOwn(state,sector))return false;
  state[sector]=!!on;if(!on)for(const o of movers)if(o.sector===sector)o.stop?.();return true;
 }
 update(0,0);
 return {stats:{sections:3,forgeAssemblies:4,waterAssemblies:3,tunnelRibs:TUNNEL_PILLARS.length/2,staticPieces:pieces.length,animators:movers.length,collisionVolumes:envelopes.length,compact},update,setPowered,dispose(){frame.removeFromParent();for(const g of geometries)g.dispose();for(const m of owned)m.dispose();}};
}
