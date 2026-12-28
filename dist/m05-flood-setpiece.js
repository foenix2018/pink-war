import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export const WRECKS=Object.freeze([
 Object.freeze({x:60.0,z:46.92,length:12.9,width:2.55,bed:-1.43,yaw:.027,tilt:.041,id:'V-09 · 017',dead:false}),
 Object.freeze({x:75.1,z:47.05,length:13.6,width:2.55,bed:-1.53,yaw:-.052,tilt:-.067,id:'V-09 · 018',dead:true})
]);
export const FLOOD_ORDER=Object.freeze({chambre:0,voie:.035,sas:.092});
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const eased=x=>{const t=clamp(x);return t*t*(3-2*t);};
export function floodStage(id,{active=false,progress=0}={}){
 const onset=FLOOD_ORDER[id];
 if(onset==null||!active||progress<onset)return {visible:false,y:0,foam:0};
 const u=clamp((progress-onset)/(1-onset));
 return {visible:true,y:.018+.532*(.31*eased(u*4.2)+.69*eased(u)),foam:.30+.60*eased(u*3.1)};
}

export function createFloodSetpiece(T,root,M,byArea,{low=false}={}){
 const rootSet=new T.Group();rootSet.name='Ligne 9 / épaves et montée de la crue';root.add(rootSet);
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,low?10:16);
 const capGeo=new T.CylinderGeometry(.76,1,1,8,1,false,Math.PI/8);
 const tmp=new T.Object3D(),v=new T.Vector3(),cars=[],flows=[],gauges=[];
 const body=new T.MeshStandardMaterial({color:0x3e5860,metalness:.43,roughness:.80});
 const roof=new T.MeshStandardMaterial({color:0x6a6b60,metalness:.25,roughness:.88});
 const stripe=new T.MeshStandardMaterial({color:0x8caaab,metalness:.38,roughness:.78});
 const seat=new T.MeshStandardMaterial({color:0x574743,metalness:.06,roughness:.96});
 const pane=new T.MeshStandardMaterial({color:0x49656a,metalness:.12,roughness:.23,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide});
 const retro=new T.MeshBasicMaterial({color:0xe38968,toneMapped:false});
 const marks=new T.MeshBasicMaterial({color:0x91e2d6,toneMapped:false});
 const gaugeRed=new T.MeshBasicMaterial({color:0xdd735f,toneMapped:false});
 const lineMaterial=new T.MeshBasicMaterial({color:0xb1cebf,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide});
 function add(g,m,xyz,s,geo=box,q=null){
  if(!g.has(m))g.set(m,[]);tmp.position.set(...xyz);tmp.scale.set(...s);tmp.quaternion.identity();if(q)tmp.quaternion.copy(q);tmp.updateMatrix();
  g.get(m).push((geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(tmp.matrix));
 }
 function bar(g,m,a,b,w,d=w,geo=box){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A);
  add(g,m,A.lerp(B,.5).toArray(),[w,dir.length(),d],geo,new T.Quaternion().setFromUnitVectors(v.set(0,1,0),dir.normalize()));
 }
 function emit(g,parent){for(const [m,gs] of g){const data=mergeGeometries(gs);gs.forEach(o=>o.dispose());if(data)parent.add(new T.Mesh(data,m));}}
 function archSection(g,k,w,left,right,m){
  const samples=[[0,-w*.5],[.18,-w*.41],[.26,-w*.27],[.28,0],[.26,w*.27],[.18,w*.41],[0,w*.5]];
  for(let i=1;i<samples.length;i++){
   const [yp,zp]=samples[i-1],[y,z]=samples[i];
   const q=new T.Quaternion().setFromAxisAngle(v.set(1,0,0),Math.atan2(y-yp,z-zp)*-1);
   add(g,m,[(left+right)*.5,2.38+(y+yp)*.5,(z+zp)*.5],[right-left,.072,Math.hypot(y-yp,z-zp)+.015],box,q);
  }
  for(const a of [-1,1])bar(g,body,[left,2.31,a*w*.49],[right,2.31,a*w*.49],.053,.066);
 }
 function railcar(spec){
  const {length:L,width:w,dead}=spec,g=new Map(),unit=new T.Group();unit.name='Rame échouée · '+spec.id;
  unit.position.set(spec.x,spec.bed,spec.z);unit.rotation.set(spec.tilt,spec.yaw,dead?.020:-.013);rootSet.add(unit);
  add(g,M.dark,[0,.77,0],[L-.44,.27,w*.86]);
  add(g,body,[0,1.00,0],[L-.4,.22,w*.98]);
  for(const axle of [-.36,-.21,.21,.36])for(const side of [-1,1]){
   const x=L*axle,z=w*.31*side;
   bar(g,M.dark,[x,.42,z-.13],[x,.42,z+.13],.34,.34,cyl);
   bar(g,M.steel,[x,.42,z-.135],[x,.42,z+.135],.19,.19,cyl);
  }
  const carL=L-1.6;
  for(let k=0;k<8;k++){
   const x=(k-3.5)*carL/8,step=carL/8;
   if(!dead||k<4||k>6)archSection(g,k,w,x-step*.501,x+step*.501,roof);
   for(const side of [-1,1]){
    const z=side*w*.493,door=k===2||k===5;
    add(g,body,[x,1.23,z],[step-.014,.40,.093]);
    add(g,stripe,[x,1.48,z],[step-.016,.077,.102]);
    add(g,roof,[x,2.27,z],[step-.012,.16,.087]);
    add(g,body,[x-step*.491,1.87,z],[.116,.72,.10]);
    if(door){
     add(g,M.steel,[x,1.78,z],[.078,.71,.084]);
     add(g,M.dark,[x,1.31,z+.045*side],[step*.75,.04,.021]);
     for(const j of [-1,1])add(g,M.steel,[x+j*.37,1.95,z+side*.065],[.025,.14,.026]);
    }
    if(!dead||k!==4&&k!==6)add(g,pane,[x,1.89,z-.029*side],[step*.88,.58,.021]);
    const q=w*.35*side;
    add(g,seat,[x,1.34,q],[step*.71,.15,.37],capGeo);
    add(g,seat,[x,1.59,q+.135*side],[step*.72,.41,.095]);
    if(k%2===0)bar(g,M.steel,[x,1.21,q-.12*side],[x,2.46,q-.12*side],.022,.022,cyl);
   }
  }
  for(const sign of [-1,1]){
   const end=sign*(L*.5-.07),near=sign*(L*.5-.82);
   archSection(g,-1,w,end<near?end:near,end>near?end:near,roof);
   add(g,body,[end,1.29,0],[.15,.66,w*.86]);add(g,roof,[end,2.29,0],[.12,.19,w*.86]);
   add(g,pane,[end,1.93,0],[.055,.61,w*.74]);
   for(const side of [-1,1]){
    const zz=side*w*.43;
    bar(g,body,[end,1.40,zz],[near,1.35,zz+side*.18],.29,.21);
    bar(g,body,[end,2.30,zz],[end,1.48,zz],.12,.14);
    add(g,M.dark,[end+sign*.09,1.30,side*.73],[.092,.23,.26]);
    add(g,dead?M.dark:retro,[end+sign*.134,1.30,side*.73],[.023,.095,.16]);
   }
   add(g,M.steel,[end+sign*.11,.91,0],[.19,.13,.98]);
   add(g,M.dark,[end+sign*.187,.87,0],[.25,.25,.37]);
  }
  emit(g,unit);
  const number=document.createElement('canvas');number.width=384;number.height=172;
  const nc=number.getContext('2d');nc.fillStyle='#182a2c';nc.fillRect(0,0,384,172);
  nc.strokeStyle='#7d8f81';nc.lineWidth=7;nc.strokeRect(4,4,376,164);
  nc.fillStyle='#b8c5a5';nc.font='bold 54px monospace';nc.fillText(spec.id,24,80);
  nc.font='600 25px monospace';nc.fillText('VESPER / LIGNE 9',26,126);
  nc.strokeStyle='#352917';nc.lineWidth=1.5;
  for(let j=0;j<20;j++){const x=(j*31+8)%378,y=(j*37+4)%161;nc.beginPath();nc.moveTo(x,y);nc.lineTo(x+4+(j%8),y-6);nc.stroke();}
  const tex=new T.CanvasTexture(number);tex.colorSpace=T.SRGBColorSpace;
  const label=new T.MeshStandardMaterial({map:tex,roughness:.9,metalness:.18});
  const placard=new T.PlaneGeometry(.71,.317);
  for(const z of [-1,1]){
   const labelMesh=new T.Mesh(placard,label);labelMesh.position.set(L*.34,1.255,z*(w*.493+.048));
   labelMesh.rotation.y=z>0?0:Math.PI;unit.add(labelMesh);
  }
  cars.push(unit);
 }
 // Le kit Blender remplace les épaves sur le quai. Ne construire le repli qu’en cas d’échec.
 function fallbackCars(){if(!cars.length)for(const spec of WRECKS)railcar(spec);}
 // Sparse foam strips are colour faders on the already-existing water. No volume or collider.
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=64;
 const c=canvas.getContext('2d');
 for(let i=0;i<30;i++){
  const x=(i*71)%184,y=18+(i*37)%29,alpha=.16+(i%7)*.066;
  const g=c.createLinearGradient(x-23,y,Math.min(x+69,192),y);
  g.addColorStop(0,'rgba(189,225,222,0)');g.addColorStop(.42,'rgba(192,231,228,'+alpha+')');g.addColorStop(1,'rgba(193,235,229,0)');
  c.strokeStyle=g;c.lineWidth=1+(i%3)*.65;c.beginPath();c.moveTo(x-21,y);c.quadraticCurveTo(x,y-(i%4)*2,x+72,y+(i%3)*1.5);c.stroke();
 }
 const foamMap=new T.CanvasTexture(canvas);foamMap.colorSpace=T.SRGBColorSpace;
 for(const id of Object.keys(FLOOD_ORDER)){
  const r=byArea[id],centerZ=(r.z1+r.z2)*.5;
  const texture=new T.MeshBasicMaterial({map:foamMap,color:0xb1d1cb,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const group=new T.Group();group.name='Veines d’eau / '+id;group.visible=false;rootSet.add(group);const ribbons=[];
  const spanX=r.x2-r.x1,spanZ=r.z2-r.z1;
  for(let i=0;i<(low?7:13);i++){
   const w=Math.min(spanX*.31,2.9+(i%5)*1.45),d=Math.min(spanZ*.31,.53+(i%4)*.43);
   const p=new T.Mesh(new T.PlaneGeometry(w,d),texture);p.rotation.x=-Math.PI*.5;p.rotation.z=(i%3-1)*.082;p.renderOrder=2;
   p.position.z=r.z1+1.4+(i+.5)*(spanZ-2.8)/(low?7:13);group.add(p);ribbons.push({p,w,seed:(i*.357)%1});
  }
  const tint=new T.MeshBasicMaterial({color:0x576b62,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide});
  const lippage=new T.Mesh(new T.PlaneGeometry(Math.min(spanX-2,14),.053),tint);lippage.rotation.y=0;lippage.position.set((r.x1+r.x2)/2,.035,r.z1+.164);group.add(lippage);
  flows.push({id,r,group,texture,ribbons,lippage,centerZ});
  // Level witness is wall-mounted off the doorway on the north edge. No signs span a gap.
  const g=new Map(),x=r.x1+4.4,z=r.z1+.168;
  for(let j=0;j<7;j++){
   const w=j%3===0?.37:.23;add(g,j===6?gaugeRed:M.steel,[x+w*.15,.105+j*.098,z],[w,.021,.017]);
  }
  add(g,M.dark,[x,.375,z-.025],[.54,.72,.058]);emit(g,rootSet);
  const marker=new T.Mesh(new T.BoxGeometry(.47,.018,.032),marks);marker.position.set(x,.058,z+.021);marker.visible=false;rootSet.add(marker);gauges.push({id,marker});
 }
 let last={cars:cars.length,stages:{},reduced:false};
 function update(t,active,progress,reduced){
  const stages={};
  for(const f of flows){
   const q=floodStage(f.id,{active,progress});stages[f.id]=q;f.group.visible=q.visible;
   if(!q.visible)continue;
   f.group.position.y=q.y+.017;f.texture.opacity=q.foam*(reduced?.57:.94);
   const width=f.r.x2-f.r.x1;
   for(const [k,{p,w,seed}] of f.ribbons.entries()){
    const u=(seed+(reduced?0:t*(.028+.018*(k%3))))%1;
    p.position.x=f.r.x1+w*.55+u*(width-w*1.1);p.position.y=.006+(k%4)*.002;
   }
  }
  for(const a of gauges){const q=stages[a.id];a.marker.visible=q.visible;a.marker.position.y=q.y+.050;}
  last={cars:cars.length,stages:Object.fromEntries(Object.entries(stages).map(([k,s])=>[k,{...s,y:+s.y.toFixed(3)}])),reduced:!!reduced};
 }
 return{update,fallbackCars,stats:()=>last};
}
