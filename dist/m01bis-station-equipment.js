import {limb,loft,ball,merge} from './geo.js';

// Models are original. Their organisation follows real fire-station reference:
// an enclosed live/work area, operational storage, and a distinct return point.
export const CAB_EQUIPMENT = Object.freeze({x:12.43,z:-22.19,rotation:-Math.PI/2});
export const EXHAUST_RAIL = Object.freeze({x:5.72,z:-29.77,lowY:3.18});
export const PVO_POSITIONS=Object.freeze([
 Object.freeze({x:-11.46,y:.866,z:-10.98}),
 Object.freeze({x:-6.62,y:.866,z:-11.02}),
]);
const colors={ink:0x252b30,slate:0x43535b,steel:0x9ca5a5,alum:0xaeb8b3,
 off:0x5c635f,olive:0x535c53,yellow:0xd9b054,red:0x8c4c48,teal:0x567985,
 pale:0xbfc6bf,carbon:0x383c3e,black:0x252729,navy:0x344354,sand:0xb0a38b};
function sculpt(T,opts){
 const {low=false}=opts;const runs=[[],[]];
 let seed=2175;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(geo,c,k=0){
  if(geo.index){const a=geo.toNonIndexed();geo.dispose();geo=a;}
  const cp=new T.Color(colors[c]).multiplyScalar(.92+rnd()*.15),p=geo.attributes.position,data=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const v=.93+.065*Math.abs(Math.sin(p.getX(i)*27.1-p.getY(i)*25.3+p.getZ(i)*16.2));
   data.set([cp.r*v,cp.g*v,cp.b*v],i*3);
  }
  runs[k].push({geo,data});
 }
 const box=(c,x,y,z,w,h,d,k=0)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),c,k);
 const pipe=(c,a,b,r1,r2=r1,k=1,n=10)=>add(limb(a,b,r1,r2,low?Math.min(n,8):n),c,k);
 const thread=(c,pts,r=.017,k=1)=>pts.slice(1).forEach((p,i)=>pipe(c,pts[i],p,r,r,k));
 const dome=(c,x,y,z,w,h,d,k=0)=>add(ball([x,y,z],[w,h,d],low?[8,5]:[12,8]),c,k);
 const profile=(c,y0,x,z,rows,k=0)=>add(loft(rows,low?10:17).translate(x,y0,z),c,k);
 function cylinder(x,y,z,s,band){
  profile('carbon',y,x,z,[[0,.083*s,.084*s],[.041*s,.119*s,.119*s],[.234*s,.126*s,.126*s],[.484*s,.126*s,.126*s],[.558*s,.098*s,.098*s],[.587*s,.041*s,.042*s]]);
  profile(band,y+.342*s,x,z,[[0,.128*s,.129*s],[.065*s,.128*s,.129*s]],0);
  profile('steel',y+.588*s,x,z,[[0,.044*s,.044*s],[.055*s,.045*s,.045*s]],1);
  pipe('alum',[x-.07*s,y+.621*s,z],[x+.07*s,y+.621*s,z],.031*s,.031*s,1,11);
  pipe('ink',[x+.071*s,y+.621*s,z],[x+.098*s,y+.621*s,z],.039*s,.039*s,0,10);
  box('pale',x,y+.414*s,z+.126*s,.085*s,.062*s,.008,0);
  if(!low)for(let i=0;i<5;i++)pipe('ink',[x-.039*s+i*.015*s,y+.406*s,z+.131*s],[x-.039*s+i*.015*s,y+.432*s,z+.131*s],.0035,.0035,0,6);
 }
 function ari(x,y,z){
  const s=.68;
  cylinder(x,y,z,s,'yellow');
  for(const q of [-1,1]){
   thread('off',[[x+q*.067,y+.043,z+.012],[x+q*.123,y+.194,z-.074],[x+q*.113,y+.332,z-.084],[x+q*.064,y+.391,z+.025]],.021,0);
   box('steel',x+q*.076,y+.147,z-.081,.026,.172,.028,1);
   pipe('black',[x+q*.06,y+.079,z-.035],[x+q*.115,y+.079,z-.014],.019,.019,0);
  }
  thread('ink',[[x+.06,y+.42,z],[x+.137,y+.37,z+.018],[x+.141,y+.22,z+.081],[x+.104,y+.12,z+.10]],.014,0);
  pipe('ink',[x+.107,y+.118,z+.095],[x+.107,y+.118,z+.126],.037,.038,0,12);
  pipe('pale',[x+.107,y+.118,z+.125],[x+.107,y+.118,z+.133],.028,.028,0,12);
  pipe('red',[x+.106,y+.111,z+.135],[x+.120,y+.127,z+.135],.003,.003,0,6);
  for(const y2 of [y+.09,y+.29])pipe('slate',[x-.116,y2,z+.050],[x+.116,y2,z+.050],.015,.015,0);
 }
 function addTo(o){
  for(const [k,parts] of runs.entries()){
   if(!parts.length)continue;
   const g=merge(parts.map(({geo})=>geo)),color=new Float32Array(g.getAttribute('position').count*3);
   let i=0;for(const p of parts){color.set(p.data,i);i+=p.data.length;p.geo.dispose();}
   g.setAttribute('color',new T.BufferAttribute(color,3));g.computeBoundingSphere();
   const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:k?.62:.14,roughness:k?.55:.83}));
   m.castShadow=true;m.receiveShadow=true;o.add(m);
  }
  return o;
 }
 return {box,pipe,thread,dome,profile,ari,cylinder,addTo};
}

export function mountStationBreathingGear(T,root,opts){
 const m=sculpt(T,opts);
 // The clean shelf at the service bench is distinct from the dusty return sink.
 for(const x of [-.24,0,.24,.68,.92,1.16])m.ari(x,.754,.123);
 for(const x of [-.17,.16,.76,1.12])m.cylinder(x,1.262,.113,.59,'teal');
 return m.addTo(root);
}

export function makeStationExhaust(T,opts){
 const root=new T.Group();root.name='Caserne · captage des gaz de la remise';
 root.position.set(EXHAUST_RAIL.x,0,EXHAUST_RAIL.z);
 const m=sculpt(T,opts);
 // The local geometry is purely visual. The flexible nozzle is parked high
 // against a service bracket and does not hang in the vehicle or player path.
 m.box('slate',0,5.75,0,.176,.162,8.04,1);
 for(const z of [-3.65,-1.7,.32,2.38,3.66]){
  m.pipe('steel',[0,5.81,z],[0,6.78,z],.021);
  m.box('steel',0,6.75,z,.28,.082,.21,1);
 }
 m.box('ink',0,5.622,-2.14,.33,.23,.55,1);
 for(const x of [-.135,.135])m.pipe('steel',[x,5.66,-2.31],[x,5.66,-1.98],.049);
 const hose=[[0,5.61,-2.13],[.12,5.22,-2.03],[.36,4.78,-1.76],[.54,4.31,-1.32],[.87,4.02,-1.09],[1.16,4.0,-.96],[1.48,4.07,-.83],[1.74,4.18,-.60],[1.97,4.14,-.38],[2.12,3.91,-.31],[2.16,3.59,-.31]];
 m.thread('ink',hose,.082,0);
 for(let i=1;i<hose.length;i++){
  const a=new T.Vector3(...hose[i-1]),b=new T.Vector3(...hose[i]),u=b.clone().sub(a).normalize(),n=Math.ceil(a.distanceTo(b)/.065);
  for(let j=1;j<=n;j++){
   const p=a.clone().lerp(b,j/(n+1)),q=p.clone().addScaledVector(u,.024);
   m.pipe(i%4===0?'off':'slate',p.toArray(),q.toArray(),.088,.088,0,9);
  }
 }
 m.pipe('steel',[2.16,3.60,-.31],[2.16,3.38,-.31],.087,.077,1,14);
 m.pipe('ink',[2.16,3.37,-.31],[2.16,EXHAUST_RAIL.lowY,-.31],.095,.133,0,14);
 for(const z of [-2.4,-.14])m.box('yellow',2.45,.013,z,.16,.015,1.23);
 return m.addTo(root);
}

export function addPvoMonitors(T,root,{low}={}){
 const positions=PVO_POSITIONS,m=sculpt(T,{low});const displays=[];
 for(const [i,p] of positions.entries()){
  const {x,y,z}=p;
  m.box('slate',x,y+.025,z,.340,.045,.243,1);
  m.pipe('ink',[x,y+.037,z],[x,y+.225,z],.038,.042,1);
  m.box('ink',x,y+.313,z,.638,.365,.059);
  m.box('teal',x,y+.315,z+.030,.578,.309,.013,1);
  m.box('ink',x-.025,y+.016,z+.218,.383,.018,.132);
  for(let j=0;j<20;j++)m.box('alum',x-.179+j%10*.033,y+.028,z+.182+(j/10|0)*.042,.022,.005,.021);
  // Monitors are set dressing and don't present interactive or operational controls.
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=176;
  const c=canvas.getContext('2d');c.fillStyle='#153040';c.fillRect(0,0,320,176);c.fillStyle='#244e5e';c.fillRect(0,0,320,38);
  c.fillStyle='#cbe5e7';c.font='bold 17px sans-serif';c.fillText(i?'AEGIS 07  /  REMISE':'AEGIS 07  /  VEILLE',13,26);
  c.font='13px monospace';for(const [j,label] of (i?['ENGIN SECOURS','ENGIN INCENDIE','COUR TECHNIQUE']:['VEILLE LOCALE','LIAISON RADIO','JOURNAL DE BORD']).entries()){
   const y=68+j*35;c.fillStyle='#273e48';c.fillRect(11,y-16,295,26);c.fillStyle=j===1?'#e1a468':'#9bc7c6';c.fillText(label,25,y);c.fillRect(249,y-10,32+j*5,5);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const screen=new T.Mesh(new T.PlaneGeometry(.558,.292),new T.MeshBasicMaterial({map,toneMapped:false,color:0xbbc5c6}));
  screen.position.set(x,y+.314,z+.037);displays.push(screen);
 }
 m.addTo(root);for(const d of displays)root.add(d);return root;
}
