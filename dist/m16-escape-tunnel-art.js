import {tunnelFixture,localTunnelLight,tunnelCofferingTone,concreteTunnelTexture,paintTunnelDeck} from './m16-tunnel-atmosphere.js?v=coffrage-1';
import {attachWaterFilms} from './water-films.js?v=pw-water-2';
import {ESCAPE_X as X,ESCAPE_Y as Y,ESCAPE_WALL as W,ESCAPE_SPRING as S,ESCAPE_RISE as H,ESCAPE_LIMITS as L,ESCAPE_RIBS,ESCAPE_LAMPS,ESCAPE_BOXES,ESCAPE_WALL_PARTS} from './m16-escape-tunnel-plan.js?v=m16-escape-1';

export function renderM16EscapeTunnel(T,{root,mats,geo,inst,box,beam,light,mesh,mounted,compact,webgpu}){
 const owned=[],keep=m=>(owned.push(m),m);
 const B=(m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m);
 for(const [a,b,n,metal,rough] of [
  ['escapeCoffre','concrete',0xb7b8b2,.045,.93],
  ['escapeDark','dark',0x697176,.15,.86],
  ['escapeZinc','steel',0xb0b6ab,.29,.80],
  ['escapePink','redPaint',0xd884a1,.09,.78],
  ['escapeSlate','road',0x777e84,.03,.91],
 ]){
  const m=keep(mats[b].clone());m.color.setHex(n);m.metalness=metal;m.roughness=rough;
  if(a==='escapePink'||a==='escapeZinc'){m.emissive.setHex(a==='escapePink'?0x381922:0x222522);m.emissiveIntensity=a==='escapePink'?.12:.17;}
  mats[a]=m;
 }
 const aggregate=keep(concreteTunnelTexture(T,{compact}));
 const concrete=keep(mats.escapeCoffre.clone());
 concrete.side=T.DoubleSide;concrete.map=aggregate;concrete.bumpMap=aggregate;concrete.bumpScale=.047;
 concrete.normalMap=null;concrete.roughnessMap=null;concrete.roughness=.91;concrete.vertexColors=true;
 concrete.emissive.setHex(0x302722);concrete.emissiveIntensity=.063;
 const collar=keep(concrete.clone());collar.vertexColors=false;collar.color.setHex(0x9b9d95);
 const metal=keep(mats.escapeZinc.clone());metal.side=T.DoubleSide;
 // The curve is assembled from distinct coffering spans, not scaled boxes.
 const point=(a,rise,width)=>[X+width*Math.cos(a),Y+S+rise*Math.sin(a)];
 function surface(ps,uv,colors,idx,name){
  const g=keep(new T.BufferGeometry());
  g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
  const o=mesh(g,concrete,0,0,0);o.receiveShadow=true;o.castShadow=!compact;o.name=name;
 }
 function vault(a,b,w,h){
  const ps=[],uv=[],col=[],idx=[],N=compact?18:28,len=b-a,J=Math.max(2,Math.ceil(len/(compact?.82:.61)));
  for(let j=0;j<=J;j++)for(let i=0;i<=N;i++){
   const angle=Math.PI*i/N,[x,y]=point(angle,h,w),z=a+j*len/J;
   ps.push(x,y,z);uv.push(angle*(w+h)*.29,z*.294);
   col.push(...tunnelCofferingTone(z,angle));
   if(i&&j){const q=j*(N+1)+i,k=q-(N+1);idx.push(k-1,k,q-1,q-1,k,q);}
  }
  surface(ps,uv,col,idx,'N16 / voussoirs en béton taloché');
 }
 function lining(p){
  const ps=[],uv=[],col=[],idx=[],J=Math.ceil(p.d/(compact?1.12:.73)),a=p.z-p.d*.50;
  const x=p.x+(p.x<X?1:-1)*.216,angle=p.x<X?Math.PI:0;
  const hs=[.39,.51,.73,1.08,1.58,2.14,2.28,2.34];
  for(let j=0;j<=J;j++)for(const [i,h] of hs.entries()){
   const z=a+j*p.d/J,fade=.78+.22*Math.min(1,(h-.32)/1.34);
   ps.push(x,Y+h,z);uv.push(z*.295+h*.054,h*.415);
   col.push(...tunnelCofferingTone(z,angle).map(v=>Math.max(0,v*fade+.09)));
   if(i&&j){const q=j*hs.length+i,k=q-hs.length;idx.push(k-1,k,q-1,q-1,k,q);}
  }
  surface(ps,uv,col,idx,'N16 / parement continu et ombre aux appuis');
 }
 function rim(z,w,h,d,lip,mat){
  const ps=[],uv=[],fs=[],N=compact?24:36;
  for(let i=0;i<=N;i++){
   const angle=i*Math.PI/N;
   for(const side of [-1,1]) for(const o of [0,1]){
    const [x,y]=point(angle,h+o*lip,w+o*lip);ps.push(x,y,z+side*d*.5);uv.push(angle*2.35,o);
   }
  }
  for(let i=0;i<N;i++){
   const a=i*4,b=a+4;
   fs.push(a,b,a+1,b,b+1,a+1,a+2,a+3,b+2,b+2,a+3,b+3,a,a+2,b,b,a+2,b+2,a+1,b+1,a+3,b+1,b+3,a+3);
  }
  const g=keep(new T.BufferGeometry());
  g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(fs);g.computeVertexNormals();
  const o=mesh(g,mat,0,0,0);o.castShadow=!compact;o.receiveShadow=true;o.name='N16 / voussoir de jonction';
 }
 for(const p of ESCAPE_WALL_PARTS){
  const c=p.kind==='lintel'?'escapeDark':'escapeCoffre';B(c,p.x,p.y+p.h/2,p.z,p.w,p.h,p.d);
  if(p.kind==='wall'){
   lining(p);
   const inner=p.x>105?p.x-.233:p.x+.233;
   B('escapeDark',inner,12.237,p.z,.12,.43,p.d);
   B('escapeZinc',inner,Y+S-.075,p.z,.105,.17,p.d);
   for(let z=p.z-p.d/2+.92;z<p.z+p.d/2-.65;z+=2.61)B('escapeDark',inner,Y+1.39,z,.026,1.97,.024);
  }else if(p.kind==='pier'){
   B('escapeDark',p.x,Y+.20,p.z,p.w+.09,.38,p.d+.095);
   B('escapeZinc',p.x,p.y+p.h-.24,p.z,p.w+.072,.18,p.d+.053);
  }
 }
 paintTunnelDeck(T,{mesh,keep,compact});
 const spans=[-40.22,...ESCAPE_RIBS,42.81];
 for(let i=0;i<spans.length-1;i++)vault(spans[i],spans[i+1],W,H);
 rim(-39.79,4.76,H-.06,.72,.70,collar);
 rim(-39.24,4.76,H-.05,.36,.33,metal);
 for(const [i,z] of ESCAPE_RIBS.entries()){
  const big=i===0||Math.abs(z-L.join)<1.2||i===ESCAPE_RIBS.length-1;
  if(big||i===10||i===13){
   rim(z,W-.218,H-.23,big?.49:.34,big?.47:.36,collar);
   rim(z-.091,W-.239,H-.251,.13,.106,metal);
  }else rim(z,W-.155,H-.184,.135,.17,metal);
  for(const s of [-1,1]){
   if(s>0&&z>L.branchStart&&z<L.branchEnd)continue;
   const x=X+s*(W-.15);
   B('escapeZinc',x,Y+S*.53,z,.24,S*1.08,big?.46:.25);
   B('escapeDark',x,12.20,z,.36,.40,big?.58:.37);
   B('escapeZinc',x,Y+1.29,z,.34,.155,.325);
  }
 }
 // Keep the older service brackets visible on the optional shoulders outside the new vault.
 for(const s of [-1,1])for(const z of [6.8,13.7,20.6,27.5,34.4]){
  const x=X+s*6.86;B('escapeCoffre',x,12.24,z,.71,.48,.87);B('escapeDark',x,13.84,z,.156,3.18,.156);
 }
 for(const [i,z] of ESCAPE_LAMPS.entries()){
  const {x,lens}=tunnelFixture(i);
  for(const s of [-1,1]){
   const zz=z+s*.669;
   B('escapeZinc',x,17.64,zz,.35,.095,.25);
   B('escapeDark',x,17.24,zz,.094,.73,.11);
  }
  B('escapeDark',x,16.854,z,.49,.21,1.81);
  B('ceramic',x,16.734,z,.32,.052,1.57);
  B(lens,x,16.699,z,.158,.037,1.42);
  for(const s of [-1,1])B('escapeZinc',x+s*.201,16.751,z,.053,.12,1.73);
  for(const s of [-1,1]){
   B('escapeDark',x,16.709,z+s*.818,.372,.113,.163);
   B('escapeZinc',x+s*.282,16.745,z,.10,.245,.37);
  }
 }
 // Two local lights follow the visible suspended fixtures, preserving warm depth on all graphics profiles.
 const practicals=[];
 for(let i=0;i<2;i++){
  const p=new T.PointLight(0xffc7a2,0,9.9,1.9);p.name='N16 / éclairage de la voûte';root.add(p);practicals.push(p);
 }
 const wet=attachWaterFilms(T,root,{webgpu,low:compact,tone:0x40494e,sky:0x929f9e,lightColor:0xe9bb91,flow:.12,opacity:.27,exposure:.33,name:'N16 / humidité du raccord',sites:[
  {x:106.31,y:12.086,z:-38.41,rx:.98,rz:.42,angle:.10},
  {x:104.11,y:12.086,z:-23.53,rx:.71,rz:.59,angle:-.18},
  {x:106.25,y:12.086,z:-12.30,rx:.96,rz:.55,angle:.30},
  {x:104.11,y:12.086,z:-2.30,rx:1.02,rz:.46,angle:.12},
  {x:106.08,y:12.086,z:10.91,rx:.81,rz:.41,angle:.11},
  {x:105.80,y:12.086,z:22.07,rx:.93,rz:.65,angle:.06},
  {x:104.24,y:12.086,z:29.77,rx:.69,rz:.43,angle:.22},
  {x:106.09,y:12.086,z:37.92,rx:.80,rz:.49,angle:.14},
 ]});
 const curved=[];
 function tube(kind,coords,r,n){
  const p=coords.map(c=>new T.Vector3(...c));
  const path=new T.CurvePath();let last=p[0];
  for(let i=1;i<p.length-1;i++){
   const a=p[i],q=a.clone().lerp(last,Math.min(.48,2.1*r/a.distanceTo(last))),b=a.clone().lerp(p[i+1],Math.min(.48,2.1*r/a.distanceTo(p[i+1])));
   path.add(new T.LineCurve3(last,q));path.add(new T.QuadraticBezierCurve3(q,a,b));last=b;
  }
  path.add(new T.LineCurve3(last,p.at(-1)));
  const g=keep(new T.TubeGeometry(path,compact?Math.ceil(n*.66):n,r,compact?8:12,false));
  const o=mesh(g,mats[kind],0,0,0);o.castShadow=!compact;o.receiveShadow=true;o.name='N16 / conduites du relais';curved.push(o);
 }
 tube('escapePink',[[109.41,12.88,-24.39],[109.41,13.55,-23.7],[109.41,13.55,7.15],[109.41,13.22,8.74],[109.41,13.22,31.13],[109.41,13.70,32.01],[109.41,13.70,41.25]],.236,74);
 tube('escapeZinc',[[109.54,12.88,-24.31],[109.54,12.88,18.42],[109.54,12.66,19.28],[109.54,12.66,41.72]],.178,49);
 tube('escapeZinc',[[100.48,12.91,-37.72],[100.48,12.91,-11.2],[100.48,13.32,-10.65],[100.48,13.32,11.86],[100.48,12.92,12.51],[100.48,12.92,41.73]],.163,54);
 tube('escapeDark',[[100.84,15.08,-37.98],[100.84,15.08,17.87],[101.49,15.42,19.21],[101.49,15.42,41.44]],.057,37);
 // Couplings follow the existing pipes and visibly land on the cast wall.
 for(const [z,y] of [[-21.64,13.55],[-10.42,13.55],[-1.85,13.55],[5.50,13.55],[11.28,13.22],[19.25,13.22],[24.52,13.22],[30.29,13.22],[36.61,13.70],[40.72,13.70]]){
  const ring=keep(new T.TorusGeometry(.244,.033,compact?5:7,compact?11:17));
  for(const off of [-.082,.082]){
   const o=mesh(ring,mats.escapeDark,109.41,y,z+off);o.receiveShadow=true;o.castShadow=!compact;o.name='N16 / bride de conduite';
  }
  for(const dy of [-.20,.20]){
   B('escapeZinc',109.415,y+dy,z,.34,.052,.23);
   B('escapeDark',109.712,y+dy,z,.246,.089,.24);
  }
 }
 for(let j=0;j<20;j++){
  const z=-36.74+j*4.04;
  for(const s of [-1,1]){
   if(s>0&&z<-23.7)continue;
   const x=s>0?109.54:100.48;
   for(const y of s>0?[12.90,13.51]:[12.98,15.08]){
    B('escapeDark',x,y,z,.38,.38,.13);B('escapeZinc',x,y+.016,z+.068,.289,.071,.056);
   }
  }
 }
 for(const p of ESCAPE_BOXES){
  const t=p.x>105?-1:1,face=p.x+t*(p.w*.50+.012);
  B('escapeDark',p.x,p.y+p.h*.5,p.z,p.w,p.h,p.d);
  B('escapeZinc',face,p.y+p.h*.53,p.z,.09,p.h*.81,p.d*.91);
  for(let j=0;j<7;j++)B('escapeDark',face+t*.052,p.y+.36+j*.106,p.z,.034,.029,p.d*.626);
  B('escapeDark',face+t*.054,p.y+p.h*.73,p.z,.031,.13,p.d*.18);
  B('blue',face+t*.072,p.y+p.h*.73,p.z-.055,.03,.039,.096);
 }
 // Flush removable grating over a shadowed drainage run; it is not a step or a blocker.
 for(let z=-24.25;z<=41.43;z+=1.70){
  B('escapeDark',108.70,12.083,z,.476,.017,1.61);
  for(const s of [-1,1])B('escapeZinc',108.70+s*.21,12.097,z,.044,.019,1.61);
  for(let j=0,n=compact?11:17;j<n;j++)
   B('escapeZinc',108.70,12.102,z+(j-(n-1)*.5)*1.44/(n-1),.403,.022,.026);
 }
 for(const s of [-1,1]){
  const x=X+s*3.43;
  for(let i=0;i<5;i++)B('yellowPaint',x,12.08,-39.24+i*.74,.093,.014,.41);
 }
 return {
  update(t,player){
   wet.update(t);
   if(!player||Math.abs(player.x-X)>7||player.z<-44||player.z>45){for(const p of practicals)p.intensity=0;return;}
   for(const [k,p] of practicals.entries()){
    const source=localTunnelLight(k,player.z);
    const extra=Math.max(0,Math.min(1,(player.z+43)/2.9,(45-player.z)/4.2));
    p.position.set(source.x,16.46,source.z);
    p.color.setHex(source.color);p.intensity=source.strength*source.weight*extra*(compact?.80:1);
   }
  },
  stats:()=>({meters:Number((L.end-L.mouth).toFixed(1)),ribs:ESCAPE_RIBS.length,pipes:curved.length,branch:true,water:true,coffering:true,fixtureGroups:2}),
  dispose(){wet.dispose();for(const p of practicals)p.removeFromParent();for(const o of owned)o.dispose();}
 };
}
