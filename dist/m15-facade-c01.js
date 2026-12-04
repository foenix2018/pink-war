import {createC01Weather} from './m15-c01-weather.js?v=2';
import {createOrdreStorm} from './ordre-atmosphere.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export const C01=Object.freeze({x:-110,z:113,y:8,halfPassage:4.76,tunnelBack:90.72});
const {x:X,y:Y,z:Z}=C01;
const base=(id,dx,z,w,d,y,h)=>Object.freeze({id,x:X+dx,z,y,hx:w/2,hz:d/2,height:h,kind:'façade C-01',surface:'metal',navPad:.08});
export const C01_WINGS=Object.freeze([-1,1].map(s=>base('aile-'+s,s*14.15,105.45,17.1,14.7,Y,7.15)));
export const C01_TUNNEL=Object.freeze([
 ...[-1,1].map(s=>base('mur-tunnel-'+s,s*5.04,103.60,.55,18.8,Y,5.63)),
 base('toiture-tunnel',0,101.95,10.0,22.46,Y+5.68,.46),
 base('linteau-sas',0,90.88,9.52,.62,Y+3.84,1.84)
]);
export const C01_BARRIERS=Object.freeze([-1,1].flatMap(s=>[119.2,124.4,129.6].map((z,i)=>base('glissière-'+s+'-'+i,s*(6.40+i*.33),z,.85,3.55,Y,.90))));
// Leave a 4.2 m service opening on each side so the earlier control shelters stay reachable.
export const C01_FENCES=Object.freeze([-1,1].flatMap(s=>[
 base('grillage-interieur-'+s,s*10.48,120.1,.085,2.2,Y,2.38),
 base('grillage-exterieur-'+s,s*10.48,128.0,.085,5.2,Y,2.38)
]));
export const c01Collisions=()=>[...C01_WINGS,...C01_TUNNEL,...C01_BARRIERS,...C01_FENCES].map(c=>({...c,id:'c01-'+c.id}));

export function createC01Facade(T,{root,light,grade_metal,groundAt,sign,compact=false}){
 const group=new T.Group();group.name='ORDRE / laboratoire C-01';root.add(group);
 const weather=createC01Weather(T,group,{x:X,y:Y,z:Z,groundAt,compact});
 const storm=createOrdreStorm(T,group,{x:X,y:Y+89,z:Z-174,width:404,height:228});
 const make=(color,roughness,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
 const M={
  armor:make(0x646677,.52,.62,{emissive:0x373542,emissiveIntensity:.51}),
  dark:make(0x303443,.69,.45,{emissive:0x1e1e2c,emissiveIntensity:.36}),
  silver:make(0x8f969f,.48,.57,{emissive:0x42464d,emissiveIntensity:.43}),
  rim:make(0x343b46,.46,.54,{emissive:0x232b34,emissiveIntensity:.33}),
  glass:make(0x735062,.23,.27,{opacity:.19,transparent:true,side:T.DoubleSide,depthWrite:false,emissive:0xc41c43,emissiveIntensity:.34}),
  red:new T.MeshBasicMaterial({color:0xff385a,toneMapped:false}),
  white:new T.MeshBasicMaterial({color:0xe9eff0,toneMapped:false}),
  blue:new T.MeshBasicMaterial({color:0xafddf7,toneMapped:false}),
  burgundy:make(0x64192c,.96,.04,{emissive:0x5c1527,emissiveIntensity:.29,side:T.DoubleSide}),
  amber:new T.MeshBasicMaterial({color:0xd19252,toneMapped:false}),
  road:grade_metal.clone()
 };
 for(const key of ['armor','silver','rim','dark']){
  M[key].map=grade_metal.map;
  M[key].normalMap=grade_metal.normalMap;
  M[key].normalScale.set(.27,.29);
 }
 M.road.color.setHex(0x292a34);M.road.roughness=.24;M.road.metalness=.19;
 const grouped=new Map(),fixed=[],transparent=[],unit=new T.BoxGeometry(1,1,1);
 const drum=new T.CylinderGeometry(1,1,1,compact?12:20),d=new T.Object3D(),up=new T.Vector3(0,1,0);
 function emit(k,obj,x,y,z,w=1,h=1,b=1,q=null){
  d.position.set(x,y,z);d.scale.set(w,h,b);d.quaternion.identity();if(q)d.quaternion.copy(q);d.updateMatrix();
  const g=(obj.index?obj.toNonIndexed():obj.clone()).applyMatrix4(d.matrix);
  if(!grouped.has(k))grouped.set(k,[]);grouped.get(k).push(g);
 }
 const box=(k,x,y,z,w,h,b)=>emit(k,unit,x,y,z,w,h,b);
 function line(k,a,b,w,depth=w,g=unit){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),mm=A.lerp(B,.5);
  emit(k,g,mm.x,mm.y,mm.z,w,v.length(),depth,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
 }
 function extrusion(k,pts,depth,z,y=Y,hole=null){
  const path=(p,coords)=>{coords.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;};
  const shape=path(new T.Shape(),pts);if(hole)shape.holes.push(path(new T.Path(),hole));
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.13,bevelThickness:.13,bevelSegments:1,steps:1});emit(k,g,X,y,z);g.dispose();
 }
 // Grounded wings and structural tunnel walls. Profiling starts above the solid footprint.
 for(const p of [...C01_WINGS,...C01_TUNNEL])box('dark',p.x,p.y+p.height/2,p.z,p.hx*2,p.height,p.hz*2);
 for(const side of [-1,1]){
  const outline=[[5.25,4.7],[23.10,4.7],[23.10,8.75],[19.05,13.50],[13.2,14.22],[10.05,19.05],[6.68,19.08]];
  extrusion('armor',outline.map(([x,y])=>[x*side,y]),8.7,102.2);
  for(let i=0;i<5;i++){
   const x=X+side*(8.1+i*3.1),top=12.4-i*.62,lean=1.5+i*.16;
   line('rim',[x,Y+6.6,Z-.03],[x-side*lean,Y+top,Z-2.85],.89,1.1);
   line('red',[x,Y+7.13,Z+.47],[x-side*lean*.30,Y+10.84,Z-.63],.060,.095);
   box('dark',x,Y+7.54,Z+.027,1.62,1.15,.095);
   for(let j=0;j<4;j++)box(j%3===0?'red':'amber',x-.61+j*.39,Y+7.88,Z+.093,.21,.062,.025);
  }
  for(const z of [96.2,99.9,103.4,106.9,110.4]){
   const inn=X+side*4.66;
   box('rim',X+side*4.726,Y+2.10,z-.62,.083,3.98,2.7);
   box('armor',X+side*4.677,Y+2.88,z-.60,.069,2.43,2.45);
   box('silver',X+side*4.64,Y+.46,z-.68,.18,.135,2.48);
   for(let j=0;j<4;j++)box('dark',X+side*4.623,Y+3.40+j*.19,z-.58,.057,.061,1.79);
   for(let j=0;j<3;j++)box('amber',X+side*4.586,Y+.69,z-.32-j*.28,.042,.065,.09);
   line('silver',[inn,Y+.65,z],[inn,Y+3.99,z],.081,.115);
   line('rim',[inn,Y+3.99,z],[X+side*3.18,Y+5.45,z],.105,.105);
   box('red',inn-side*.039,Y+1.79,z+.041,.055,2.4,.062);
   box('white',X+side*1.93,Y+5.61,z,.72,.034,.15);
   light(X+side*4.24,Y+4.05,z,0xec3451,10,7);
  }
  // Bearing towers and articulated maintenance dishes.
  const dishX=X+side*19.22,dishZ=105.95,dy=Y+16.52;
  emit('armor',drum,dishX,dy-1.6,dishZ,.64,3.3,.64);
  for(const a of [-.74,.61,2.76])line('rim',[dishX+Math.cos(a)*1.32,dy-3.48,dishZ+Math.sin(a)*1.32],[dishX,dy-1.28,dishZ],.26,.28);
  emit('silver',drum,dishX,dy-3.15,dishZ,1.35,.20,1.35);
  const orient=new T.Quaternion().setFromEuler(new T.Euler(-.85,side*.26,side*.38));
  const plate=new T.LatheGeometry([[.00,0],[.58,.052],[1.55,.29],[2.30,.72],[2.39,.76],[2.40,.69]].map(([r,y])=>new T.Vector2(r,y)),compact?16:28);
  emit('rim',plate,dishX,dy,dishZ,1,1,1,orient);plate.dispose();
  const transform=v=>new T.Vector3(...v).applyQuaternion(orient).add(new T.Vector3(dishX,dy,dishZ)).toArray();
  for(let j=0;j<6;j++){const a=j*Math.PI/3;line('silver',transform([Math.cos(a)*2.34,.73,Math.sin(a)*2.34]),transform([0,2.24,0]),.071);}
  emit('red',drum,dishX,dy-2.9,dishZ+.41,.16,.28,.16);
  // Thick, angled upper pillars bracket the observation window.
  extrusion('armor',[[side*5.35,5.60],[side*8.15,5.60],[side*6.49,16.9],[side*5.04,16.9],[side*4.46,12.25]],3.06,Z-.43);
  line('white',[X+side*7.77,Y+7.51,Z+1.50],[X+side*6.89,Y+10.40,Z+1.50],.105,.11);
  line('red',[X+side*5.15,Y+6.43,Z+2.01],[X+side*4.87,Y+9.83,Z+2.01],.084,.11);
 }
 // Angled floodlight housings and buttress joints make the exterior readable
 // on approach while the original entry and side service routes stay open.
 for(const side of [-1,1])for(let i=0;i<(compact?2:4);i++){
  const x=X+side*(10.3+i*(compact?6.2:3.1)),z=Z+.58,y=Y+5.72;
  box('rim',x,y,z,2.65,.32,.55);
  box('silver',x,y+.20,z+.02,2.28,.11,.44);
  for(const q of [-1,1]){
   box('dark',x+q*.88,y+.26,z+.20,.32,.18,.17);
   box('silver',x+q*.88,y+.37,z+.20,.12,.045,.12);
  }
  box('dark',x,y+.03,z+.31,1.12,.18,.20);
  box('white',x,y+.035,z+.421,.86,.075,.025);
 }
 // The reference shows tiered armor, continuous service glazing and high framing.
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){
   const off=10.4+i*3.23,x=X+side*off;
   box('rim',x,Y+3.46,Z+.075,3.05,5.58,.15);
   box('armor',x,Y+3.51,Z+.174,2.76,5.05,.14);
   box('dark',x,Y+2.01,Z+.269,1.94,.76,.072);
   for(let j=0;j<5;j++)box('silver',x-.67+j*.335,Y+2.03,Z+.315,.068,.51,.034);
   box('silver',x,Y+.61,Z+.28,2.75,.16,.28);
   for(const q of [-1,1])for(const h of [1.01,3.08,5.72])
    box('silver',x+q*1.24,Y+h,Z+.312,.081,.081,.048);
   box('dark',x,Y+7.82,Z+.66,3.14,1.04,.38);
   for(let j=0;j<3;j++){
    const dx=(j-1)*.92;
    box('rim',x+dx,Y+7.84,Z+.866,.83,.80,.060);
    box('red',x+dx-.25,Y+7.84,Z+.903,.065,.51,.025);
    box(j%2?'amber':'red',x+dx+.02,Y+8.02,Z+.899,.41,.057,.030);
   }
   for(const dy of [7.28,8.35])box('silver',x,Y+dy,Z+.873,3.16,.093,.15);
   line('silver',[x,Y+8.63,Z+1.00],[x-side*1.36,Y+12.05,Z-1.52],.31,.27);
   box('rim',x-side*.13,Y+8.74,Z+.905,2.88,.18,.21);
   for(let j=0;j<4;j++)box('amber',x-.92+j*.61,Y+8.68,Z+1.015,.25,.034,.030);
  }
  // Protected ventilation ducts with flanges and elbows.
  const dx=side*20.55,pz=Z+.65;
  for(let i=0;i<2;i++){
   const x=X+dx+side*i*.82;
   line('silver',[x,Y+.31,pz+.31],[x,Y+4.71,pz+.31],.27,.27,drum);
   line('silver',[x,Y+4.71,pz+.31],[x-side*.49,Y+5.23,pz-.26],.27,.27,drum);
   for(const h of [1.16,2.53,4.20])emit('rim',drum,x,Y+h,pz+.31,.35,.16,.35);
  }
  // Cloth banners with seamed edges, an emblem rather than another sign.
  const bx=X+side*8.15,by=Y+10.55,bz=Z+1.85;
  const b=new T.PlaneGeometry(1.62,5.95,8,13),P=b.attributes.position;
  for(let i=0;i<P.count;i++){
   const u=P.getX(i),v=P.getY(i),amplitude=Math.max(0,1-v/3.05);
   P.setY(i,v+.065*(1-Math.abs(u)/.81)*amplitude);
   P.setZ(i,Math.sin(u*6.2+v*.78)*.075*amplitude+.028*Math.cos(v*3.2));
  }
  b.computeVertexNormals();emit('burgundy',b,bx,by,bz);b.dispose();
  line('rim',[bx-.96,by+3.0,bz],[bx+.96,by+3.0,bz],.075,.075,drum);
  for(const q of [-1,1])line('rim',[bx+q*.846,by-2.91,bz-.04],[bx+q*.846,by+2.97,bz-.02],.034,.041);
  for(const q of [-1,0,1])line('white',[bx+q*.13,by+.80+Math.abs(q)*.11,bz+.19],[bx+q*.13,by+1.60-Math.abs(q)*.12,bz+.19],.047,.042);
  light(X+side*10.75,Y+9.34,Z+7.35,0xe6dbdb,38,12.2);
 }
 const hole=[[ -4.76,-.22],[4.76,-.22],[4.76,4.42],[3.26,5.72],[-3.26,5.72],[-4.76,4.42]];
 // The arch is a through-opening; paired extruded legs and a chamfered head do not cap its mouth.
 for(const s of [-1,1]){
  extrusion('silver',[[s*4.76,-.025],[s*6.12,-.025],[s*6.12,4.91],[s*4.85,5.72],[s*4.76,4.33]],1.19,Z-.10);
 }
 extrusion('armor',[[-6.12,4.91],[-4.21,7.11],[4.21,7.11],[6.12,4.91],[4.77,4.41],[3.26,5.72],[-3.26,5.72],[-4.77,4.41]],1.31,Z-.06);
 for(let i=0;i<hole.length-1;i++){
  const a=hole[i],b=hole[i+1];if(a[1]<.1&&b[1]<.1)continue;
  line('red',[X+a[0],Y+Math.max(.15,a[1]),Z+1.30],[X+b[0],Y+Math.max(.15,b[1]),Z+1.30],.095,.06);
 }
 box('armor',X,Y+16.64,Z+.05,10.6,3.60,2.9);
 const display=sign('LABORATOIRE C‑01',X,Y+16.13,Z+1.61,8.85,1.63,'#ff7786',{sub:'ORDRE',faction:'ordre',family:'occupation',mounted:true});
 display.name='Identification unique du site C-01';
 for(const a of [-2,-1,0,1,2]){
  const inset=Math.abs(a)*.29;
  line('white',[X+a*.25,Y+17.06+inset,Z+1.63],[X+a*.25,Y+19.18-inset,Z+1.63],.12,.055);
 }
 box('red',X,Y+15.10,Z+1.655,2.56,.075,.10);
 // The upper observation bay shows equipment only: do not disclose the two bodies before the N15 revelation.
 const backZ=Z-2.8;
 box('dark',X,Y+11.49,backZ,11.12,8.60,.51);
 box('rim',X,Y+7.38,Z-.84,10.98,.31,4.12);
 for(const side of [-1,1]){
  const x=X+side*2.7;
  emit('silver',drum,x,Y+11.42,backZ+.75,1.02,6.12,1.02);
  emit('dark',drum,x,Y+12.02,backZ+1.12,.87,4.97,.87);
  box('blue',x,Y+10.72,backZ+2.015,.15,3.67,.04);
  line('red',[x,Y+12.66,backZ+2.01],[x,Y+14.26,backZ+2.01],.10,.09);
 }
 box('red',X,Y+12.27,backZ+.46,.17,6.92,.17);
 for(let j=0;j<6;j++){const dx=(j-2.5)*1.76;box('silver',X+dx,Y+11.29,Z+1.52,.092,7.94,.118);}
 for(const yy of [7.31,9.43,12.71,15.29])box('rim',X,Y+yy,Z+1.52,10.84,.12,.19);
 for(const side of [-1,1]){
  const tx=X+side*2.7;
  emit('rim',drum,tx,Y+8.43,backZ+.86,1.18,.38,1.18);
  emit('rim',drum,tx,Y+14.46,backZ+.86,1.12,.41,1.12);
  for(const q of [-1,1])line('blue',[tx+q*.51,Y+8.89,backZ+1.91],[tx+q*.51,Y+11.82,backZ+1.91],.061,.052);
  // Service calibration targets inside the observation bay.
  const optic=side<0?'red':'blue',front=Z+.64;
  extrusion('rim',[[side*2.70-.49,8.31],[side*2.70+.49,8.31],[side*2.70+.62,8.70],[side*2.70+.45,9.78],
   [side*2.70+.64,10.43],[side*2.70+.22,10.72],[side*2.70+.22,11.10],[side*2.70-.14,11.20],
   [side*2.70-.35,10.95],[side*2.70-.25,10.67],[side*2.70-.60,10.46],[side*2.70-.49,9.75]],.12,front);
  for(const q of [-1,1]){
   line(optic,[tx+q*.16,Y+8.50,front+.16],[tx+q*.15,Y+9.68,front+.16],.055,.035);
   line(optic,[tx+q*.51,Y+9.54,front+.16],[tx+q*.40,Y+10.41,front+.16],.041,.035);
  }
  box(optic,tx,Y+10.32,front+.17,.40,.076,.042);
  box(optic,tx,Y+10.99,front+.17,.24,.055,.042);
  }
 for(const ww of [9.58,10.38])box('red',X,Y+7.44+(.80-10.38+ww)*.1,Z+1.655,ww,.056,.055);

 const g=new T.PlaneGeometry(10.73,7.94),w=new T.Mesh(g,M.glass);w.position.set(X,Y+11.34,Z+1.43);group.add(w);transparent.push(g);
 light(X,Y+12.4,Z+.39,0xf83455,24,10);
 // A central red-lit mast and the segmented high ring are visible against the massif.
 const mastZ=101.2;
 extrusion('dark',[[-2.7,17.45],[2.7,17.45],[1.55,26.8],[.71,34.2],[-.71,34.2],[-1.60,26.1]],4.1,mastZ);
 line('red',[X,Y+19.2,mastZ+4.31],[X,Y+32.34,mastZ+4.31],.32,.19);
 const segments=compact?33:47;
 for(let i=0;i<segments;i++){
  const a=i/segments*2*Math.PI,b=(i+1)/segments*2*Math.PI;
  const ring=(t,r,h)=>[X+Math.cos(t)*r,Y+h,mastZ+2+Math.sin(t)*r];
  line('rim',ring(a,18.72,24.21),ring(b,18.72,24.21),.68,.67);
  line('silver',ring(a,19.17,24.39),ring(b,19.17,24.39),.28,.21);
  if(i%5!==4)line('red',ring(a+.016,18.68,23.77),ring(b-.009,18.68,23.77),.090,.090);
 }
 for(const s of [-1,1])for(const [dx,h,z] of [[6.5,26.3,103],[11.3,20,104.7],[16.4,17.8,102.1]]){
  extrusion('rim',[[s*dx-.67,11.7],[s*dx+.64,11.7],[s*dx+.28,h],[s*dx-.19,h]],1.31,z);
  line('red',[X+s*dx,Y+h-5.3,z+1.45],[X+s*dx,Y+h-.27,z+1.45],.067,.075);
 }
 for(const fence of C01_FENCES){
  const a=fence.z-fence.hz,b=fence.z+fence.hz,px=fence.x;
  const posts=Math.ceil((b-a)/2);
  for(let i=0;i<=posts;i++){
   const pz=a+i*(b-a)/posts;
   line('rim',[px,Y+.05,pz],[px,Y+2.41,pz],.087,.089,drum);
   box('silver',px,Y+2.30,pz,.19,.075,.14);
  }
  for(const h of [0.19,2.34])line('silver',[px,Y+h,a],[px,Y+h,b],.043,.044,drum);
  const step=compact?.78:.31;
  for(let i=0;i<(b-a)/step;i++){
   const z=a+i*step;
   for(const side of [-1,1])line('rim',[px,Y+.24,z],[px,Y+2.31,side>0?Math.min(b,z+.99):Math.max(a,z-.99)],.010,.010);
  }
 }
 for(const p of C01_BARRIERS){
  box('armor',p.x,Y+p.height/2,p.z,p.hx*2,p.height,p.hz*2);
  box('red',p.x,Y+.46,p.z+p.hz+.015,.51,.077,.049);
 }
 for(let z=96;z<137;z+=2.6){
  const y=groundAt(X,z);
  box('road',X,y+.052,z,8.78,.024,2.59);
  box('white',X,y+.067,z+.53,.095,.006,1.08);
  for(const q of [-1,1])box('red',X+q*3.55,y+.073,z+.44,.065,.016,1.02);
 }
 // Outer spot luminaires are practical fixtures, not a directional arrow.
 for(const q of [-1,1]){
  line('rim',[X+q*9.6,Y,119.7],[X+q*9.6,Y+4.77,119.7],.095,.08);
  box('white',X+q*9.6,Y+4.73,119.49,.46,.11,.44);
  light(X+q*9.6,Y+4.55,119.43,0xeaf0ff,24,9);
 }
 let triangles=0;
 for(const [key,parts] of grouped){
  const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());if(!g)continue;
  const o=new T.Mesh(g,M[key]);o.name='C-01 / '+key;o.userData.noWorldShadow=true;group.add(o);fixed.push(g);triangles+=g.attributes.position.count/3;
 }
 unit.dispose();drum.dispose();
 const ready=storm.ready.then(loaded=>{if(loaded)weather.useStormImage();});
 return {root:group,ready,stats:()=>({batches:fixed.length,triangles,window:true,passage:C01.halfPassage*2,dishes:2,facadeDetails:true,weather:true}),update:weather.update,
 dispose(){storm.dispose();weather.dispose();group.removeFromParent();[...fixed,...transparent].forEach(g=>g.dispose());Object.values(M).forEach(m=>m.dispose());}};
}
