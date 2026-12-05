// M20 — La dernière veille : silhouettes en hauteur.
// Chaque bâtiment reçoit un auvent périphérique à consoles, quatre tourelles d'angle et un repère propre à
// sa fonction (cheminées de refroidissement, grand mât du relais, lance PINK, pylônes d'archives, tour de
// veille à radar, portique de séparation). Les volumes de toiture sont posés sur l'enveloppe existante et ne
// touchent à aucune collision ; les tours des plateaux ouverts partagent leur emprise avec la physique
// (m20-skyline-ground.js). Aucune lumière dynamique : tout l'éclairage est émissif.
import {lastWatchRoof} from './m20-veille-envelopes.js';
import {pinkHallCrownPlan} from './m20-pink-hall-crown.js';
import {separationProfile} from './m20-separation-vault.js';
import {groundTowerPlan} from './m20-skyline-ground.js';

const ACCENT={1:'warm',2:'blue',3:'pink',4:'blue',5:'warm',7:'pink'},SKIN={1:'bunker',2:'ivory',3:'ivory',4:'bunker',5:'bunker',7:'ivory'};
// [type, dx, dz, options] : décalages depuis le centre de la salle.
const ROOF={
 1:[['stack',-12.5,-8.5,{r:2.5,h:15}],['stack',-12.5,8.5,{r:2.2,h:12.5}],['lattice',8.5,-10,{w0:3.8,h:27,dishes:2}],['plant',9,10,{w:8,d:6,h:4}]],
 2:[['lattice',5,-7,{w0:5.2,w1:1,h:38,dishes:3}],['stack',-12,9,{r:.55,h:8}],['stack',-10.3,9,{r:.55,h:6.6}],['stack',-8.6,9,{r:.55,h:7.4}],['plant',-11,-10,{w:9,d:7,h:4.5}]],
 3:[['spire',0,0,{r:1.5,h:26}]],
 4:[['pylon',-10,-11,{h:12}],['pylon',0,-11,{h:17}],['pylon',10,-11,{h:12}],['pylon',-10,11,{h:12}],['pylon',0,11,{h:17}],['pylon',10,11,{h:12}]],
 5:[['watch',0,0,{r:3.4,h:14}],['plant',-11,-11,{w:8,d:6,h:3.6}]],
 7:[['portal',0,-13,{w0:3.2,w1:1.4,h:30,side:-1}],['portal',0,13,{w0:3.2,w1:1.4,h:30,side:1}]]
};
const interp=(pts,x,fallback)=>{
 if(!pts||x<pts[0][0]||x>pts.at(-1)[0])return fallback;
 for(let i=1;i<pts.length;i++){const [a,A]=pts[i-1],[b,B]=pts[i];if(x<=b)return b===a?B:A+(B-A)*(x-a)/(b-a);}
 return fallback;
};
// Hauteur absolue de l'enveloppe de toit existante au-dessus de x (monde).
export function roofHeightAt(r,x){
 const id=Number(r.id.split('-')[1]),top=r.height+r.h+.5;
 if(id===3)return interp(pinkHallCrownPlan(r).section.map(([u,y])=>[r.x+u,y]),x,top);
 if(id===7)return Math.max(top,separationProfile(r,Math.max(-1,Math.min(1,(x-r.x)/(r.w/2))))[1]);
 const watch=lastWatchRoof(r);return watch?interp(watch.points,x,top):top;
}
const footRadius=o=>o.r??(o.w0?o.w0/2:o.w||o.d?Math.max(o.w||0,o.d||0)/2:.8);
const baseAt=(r,x,rad)=>Math.max(roofHeightAt(r,x-rad),roofHeightAt(r,x),roofHeightAt(r,x+rad));

export function planM20Skyline(rooms,floors=[]){
 const roofs=rooms.filter(r=>ROOF[Number(r.id.split('-')[1])]).map(r=>{
  const id=Number(r.id.split('-')[1]),half=r.w/2;
  const items=ROOF[id].map(([type,dx,dz,o],i)=>{const x=r.x+dx,z=r.z+dz;return {id:`${r.id}-${type}-${i}`,type,x,z,y:baseAt(r,x,footRadius(o)),...o};});
  const turrets=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t],i)=>{const x=r.x+s*(half-2),z=r.z+t*(r.d/2-2);return {id:`${r.id}-tourelle-${i}`,x,z,y:baseAt(r,x,1.7),w:3.4,h:i%2?6.2:4.8,beacon:i%2===1};});
  return {room:r.id,sector:id,accent:ACCENT[id],skin:SKIN[id],items,turrets,
   canopy:{y:r.height+r.h-.05,x:r.x,z:r.z,hw:half+.3,hd:r.d/2+.3,reach:1.3,brackets:Math.round(r.w/5)}};
 });
 return {roofs,towers:groundTowerPlan(floors)};
}

// Lots instanciés propres au module : une seule pièce par (géométrie, matériau, zone est-ouest), sans ombre
// portée, pour que sept plateaux de treillis n'ajoutent qu'une cinquantaine d'appels de dessin.
export const SKYLINE_REGIONS=[-100,60];
export function attachM20Skyline(T,{root,rooms,floors,mats,geo,compact=false}){
 const plan=planM20Skyline(rooms,floors),disposables=[],swivel=[],quietOnly=[],bag=new Map(),tmp=new T.Object3D(),axis=new T.Vector3(0,1,0),dir=new T.Vector3();let instances=0;
 const keep=(g,m,x)=>{const key=g+'|'+m+'|'+(x<SKYLINE_REGIONS[0]?0:x<SKYLINE_REGIONS[1]?1:2);tmp.updateMatrix();if(!bag.has(key))bag.set(key,[]);bag.get(key).push(tmp.matrix.clone());instances++;};
 const I=(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);keep(g,m,x);};
 const B=(x,y,z,w,h,d,m='steel',ry=0)=>I('box',m,x,y,z,w,h,d,0,ry,0),R=(x,y,z,w,h,d,m)=>I('chamfer',m,x,y,z,w,h,d);
 const M=(a,b,w,m='steel',g='box')=>{
  dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=dir.length();if(len<.001)return;
  const mx=(a[0]+b[0])/2;tmp.position.set(mx,(a[1]+b[1])/2,(a[2]+b[2])/2);tmp.quaternion.setFromUnitVectors(axis,dir.normalize());tmp.scale.set(w,len,w);keep(g,m,mx);
 };
 mats.beacon=mats.red.clone();disposables.push(mats.beacon);
 // Cylindre effilé et cône partagés (la toile de béton est étalée pour ne pas s'étirer sur 15 m).
 if(!geo.taper){geo.taper=new T.CylinderGeometry(.74,1,1,compact?12:18);const uv=geo.taper.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6,uv.getY(i)*4);}
 if(!geo.cone)geo.cone=new T.ConeGeometry(1,1,compact?10:16);
 if(!geo.gem)geo.gem=new T.IcosahedronGeometry(1,1);
 const dishGeo=new T.SphereGeometry(1,compact?14:22,compact?6:9,0,Math.PI*2,0,Math.PI*.28),hornGeo=new T.CylinderGeometry(.035,.035,1,6),
  dishMat=new T.MeshStandardMaterial({color:0xcdd4da,roughness:.5,metalness:.2,side:T.DoubleSide});
 disposables.push(dishGeo,hornGeo,dishMat);

 function dish(x,y,z,yaw,r=1.15){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=yaw;g.name='M20 / antenne parabolique';root.add(g);
  const d=new T.Mesh(dishGeo,dishMat);d.scale.setScalar(r);d.rotation.x=-Math.PI/2+.1;g.add(d);
  const horn=new T.Mesh(hornGeo,mats.steel);horn.rotation.x=Math.PI/2;horn.scale.y=r*.95;horn.position.z=r*.45;g.add(horn);
  return g;
 }
 function ladder(x,y,z,h,yaw,gap=.5){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(const q of [-1,1])M([x+c*q*.22,y,z-s*q*.22],[x+c*q*.22,y+h,z-s*q*.22],.05,'steel');
  for(let k=gap;k<h;k+=compact?1.6:1.0)M([x-c*.22,y+k,z+s*.22],[x+c*.22,y+k,z-s*.22],.04,'steel');
 }
 // Treillis quadrangulaire effilé : montants, cerces et croisillons alternés.
 function lattice(x,y,z,h,w0,w1,{bays=compact?6:9,leg=.2,mat='steel',brace='dark',footing=true,top=true}={}){
  const C=[[-1,-1],[1,-1],[1,1],[-1,1]],at=(k,s,t)=>{const f=k/bays,half=(w0+(w1-w0)*f)/2;return [x+s*half,y+h*f,z+t*half];};
  for(let k=0;k<bays;k++)for(let i=0;i<4;i++){
   const [s,t]=C[i],[s2,t2]=C[(i+1)%4];
   M(at(k,s,t),at(k+1,s,t),leg,mat);if(!compact||k%2)M(at(k+1,s,t),at(k+1,s2,t2),leg*.7,mat);
   if((k+i)%2)M(at(k,s,t),at(k+1,s2,t2),leg*.5,brace);else M(at(k,s2,t2),at(k+1,s,t),leg*.5,brace);
  }
  for(let i=0;i<4;i++){const [s,t]=C[i],[s2,t2]=C[(i+1)%4];M(at(0,s,t),at(0,s2,t2),leg*.8,mat);}
  if(footing)B(x,y-.15,z,w0+1,.9,w0+1,'concrete');
  if(top){B(x,y+h+.08,z,w1+.9,.18,w1+.9,'steel');}
 }
 const beacon=(x,y,z,s=.26)=>I('gem','beacon',x,y,z,s,s,s);
 function stack(x,y,z,r,h){
  I('taper','bunker',x,y+h/2,z,r,h,r);
  I('cyl','steel',x,y+.35,z,r+.22,.7,r+.22);
  const wr=f=>r*(1-.26*f)+.06;
  I('cyl','yellowPaint',x,y+h*.78,z,wr(.78),.42,wr(.78));I('cyl','dark',x,y+h*.66,z,wr(.66),.3,wr(.66));
  I('cyl','dark',x,y+h+.14,z,r*.74+.12,.32,r*.74+.12);
  ladder(x+r*.8,y+.7,z,h-1.2,0);beacon(x,y+h+.5,z,.24);
 }
 function plant(x,y,z,w,d,h,accent,skin){
  R(x,y+h/2-.15,z,w,h+.3,d,skin);B(x,y+h+.14,z,w+1.2,.28,d+1.2,'dark');
  for(const [fx,fz,ww] of [[0,1,w],[0,-1,w],[1,0,d],[-1,0,d]]){
   const n=Math.max(2,Math.round(ww/2.6)),face=fx?'x':'z';
   for(let k=0;k<n;k++){
    const u=-ww/2+(k+.5)*ww/n,px=fx?x+fx*(w/2+.04):x+u,pz=fx?z+u:z+fz*(d/2+.04);
    B(px,y+h*.58,pz,face==='x'?.08:ww/n*.55,.8,face==='x'?ww/n*.55:.08,accent);
    B(fx?x+fx*(w/2+.03):x+u,y+h*.2,fx?z+u:z+fz*(d/2+.03),face==='x'?.07:ww/n*.7,.5,face==='x'?ww/n*.7:.07,'dark');
   }
  }
  const fan=[[-w*.22,-d*.2],[w*.22,d*.2]];
  for(const [fx,fz] of fan){B(x+fx,y+h+.9,z+fz,1.9,1.3,1.9,'steel');I('cyl','dark',x+fx,y+h+1.62,z+fz,.78,.1,.78);}
 }
 function turret(t,accent,skin){
  R(t.x,t.y+t.h/2-.3,t.z,t.w,t.h+.6,t.w,skin);B(t.x,t.y+t.h+.1,t.z,t.w+.6,.24,t.w+.6,'dark');
  for(const [fx,fz] of [[1,0],[-1,0],[0,1],[0,-1]])B(t.x+fx*(t.w/2+.03),t.y+t.h-.55,t.z+fz*(t.w/2+.03),fx?.06:t.w*.72,.2,fz?.06:t.w*.72,accent);
  B(t.x,t.y+t.h+.55,t.z,1.2,.6,1.2,'steel');
  if(t.beacon)beacon(t.x,t.y+t.h+1.05,t.z,.22);
 }
 function canopy(c,accent,skin){
  const {x,z,y,hw,hd,reach}=c,mx=hw+reach/2,mz=hd+reach/2;
  B(x,y,z-mz,hw*2+reach*2,.36,reach,skin);B(x,y,z+mz,hw*2+reach*2,.36,reach,skin);
  B(x-mx,y,z,reach,.36,hd*2,skin);B(x+mx,y,z,reach,.36,hd*2,skin);
  const ex=hw+reach-.05,ez=hd+reach-.05;
  B(x,y-.2,z-ez,ex*2,.09,.09,accent);B(x,y-.2,z+ez,ex*2,.09,.09,accent);B(x-ex,y-.2,z,.09,.09,ez*2,accent);B(x+ex,y-.2,z,.09,.09,ez*2,accent);
  for(let k=0;k<c.brackets;k+=compact?2:1){
   const u=-hw+hw*2*(k+.5)/c.brackets,v=-hd+hd*2*(k+.5)/c.brackets;
   M([x+u,y-1.5,z-hd],[x+u,y-.18,z-ez+.12],.14,'steel');M([x+u,y-1.5,z+hd],[x+u,y-.18,z+ez-.12],.14,'steel');
   M([x-hw,y-1.5,z+v],[x-ex+.12,y-.18,z+v],.14,'steel');M([x+hw,y-1.5,z+v],[x+ex-.12,y-.18,z+v],.14,'steel');
  }
 }
 function spire(o,accent){
  const {x,y,z,r,h}=o;
  I('cone','pinkPanel',x,y+h/2,z,r,h,r);I('cyl','dark',x,y+.45,z,r+.55,.9,r+.55);
  for(const f of [.2,.42,.64,.84]){const rr=r*(1-f)+.12;I('cyl','dark',x,y+h*f,z,rr+.12,.2,rr+.12);I('cyl',accent,x,y+h*f+.15,z,rr+.06,.09,rr+.06);}
  for(const [s,t] of [[1,0],[-1,0],[0,1],[0,-1]])M([x+s*6.4,y+.1,z+t*6.4],[x+s*r*.5,y+h*.32,z+t*r*.5],.28,'steel');
  I('gem',accent,x,y+h+.15,z,.42,.42,.42);beacon(x,y+h+.9,z,.26);
 }
 function pylon(o,accent){
  lattice(o.x,o.y,o.z,o.h,1.6,.7,{bays:compact?4:6,leg:.12,top:false});
  B(o.x,o.y+o.h+.4,o.z,.82,.8,.82,accent);M([o.x,o.y+.8,o.z],[o.x,o.y+o.h,o.z],.07,accent,'cyl');
 }
 function watch(o,accent){
  const {x,y,z,r,h}=o;
  I('cyl','bunker',x,y+h/2,z,r*.64,h,r*.64);I('cyl','dark',x,y+.5,z,r*.9,1,r*.9);
  for(const f of [.55,.9]){I('cyl','steel',x,y+h*f,z,r,.34,r);for(let k=0;k<12;k++){const a=k*Math.PI/6;M([x+Math.cos(a)*(r-.1),y+h*f,z+Math.sin(a)*(r-.1)],[x+Math.cos(a)*(r-.1),y+h*f+1.05,z+Math.sin(a)*(r-.1)],.06,'steel');}}
  I('cyl','bluePanel',x,y+h+1.6,z,r*.56,3.2,r*.56);I('cyl',accent,x,y+h+1.2,z,r*.6,.55,r*.6);
  I('cone','dark',x,y+h+4.1,z,r*.9,1.8,r*.9);
  lattice(x,y+h+5,z,6.5,1.5,.7,{bays:compact?3:5,leg:.1,top:false,footing:false});
  const g=new T.Group();g.position.set(x,y+h+11.5,z);g.name='M20 / radar de veille';root.add(g);swivel.push(g);
  const d=new T.Mesh(dishGeo,dishMat);d.scale.set(2.5,1.1,1.4);d.rotation.x=-Math.PI/2+.25;d.position.z=.4;g.add(d);
  const horn=new T.Mesh(hornGeo,mats.steel);horn.rotation.x=Math.PI/2;horn.scale.y=2.4;horn.position.set(0,.5,1.5);g.add(horn);
  beacon(x,y+h+12.6,z,.3);
 }
 function portal(o,pinkSide){
  lattice(o.x,o.y,o.z,o.h,o.w0,o.w1,{bays:compact?6:8,leg:.22});
  B(o.x,o.y+o.h+.55,o.z,1.6,.9,1.6,'dark');
  const top=o.y+o.h+1.05,mat=(pinkSide?mats.pink:mats.blue).clone();disposables.push(mat);
  // Deux filaments émissifs qui se rapprochent sans se rejoindre : la séparation (éteints à la fermeture du canal).
  const g=new T.Group();g.name='M20 / ligne de séparation';root.add(g);quietOnly.push(g);
  const length=13-1.2,dir=-o.side,line=new T.Mesh(new T.CylinderGeometry(.07,.07,length,8),mat);disposables.push(line.geometry);
  line.rotation.x=Math.PI/2;line.position.set(o.x,top+.1,o.z+dir*length/2);g.add(line);
  const orb=new T.Mesh(new T.SphereGeometry(.34,12,8),mat);disposables.push(orb.geometry);orb.position.set(o.x,top+.1,o.z);g.add(orb);
  beacon(o.x,top+.95,o.z,.22);
 }
 function tower(t){
  const f=[Math.sin(t.yaw),Math.cos(t.yaw)],rt=[Math.cos(t.yaw),-Math.sin(t.yaw)];
  if(t.kind==='guet'){
   lattice(t.x,t.y,t.z,t.h,t.w0,t.w1,{bays:compact?5:7,leg:.18,top:false});
   R(t.x,t.y+t.h+1.15,t.z,3.7,2.3,3.7,'aegis');B(t.x,t.y+t.h+2.4,t.z,4.3,.26,4.3,'dark');I('cone','dark',t.x,t.y+t.h+3.3,t.z,2.9,1.5,2.9);
   B(t.x+f[0]*1.88,t.y+t.h+1.3,t.z+f[1]*1.88,2.6,.7,.08,'warm',t.yaw);
   for(const q of [-1,1])B(t.x+rt[0]*q*1.88+f[0]*.3,t.y+t.h+1.3,t.z+rt[1]*q*1.88+f[1]*.3,.08,.7,1.7,'warm',t.yaw);
   B(t.x+f[0]*1.1,t.y+t.h+2.75,t.z+f[1]*1.1,.9,.55,1.1,'steel',t.yaw);
   ladder(t.x-f[0]*(t.w1/2+.05),t.y+.4,t.z-f[1]*(t.w1/2+.05),t.h-.4,t.yaw);M([t.x,t.y+t.h+4,t.z],[t.x,t.y+t.h+8,t.z],.08,'steel');beacon(t.x,t.y+t.h+8.1,t.z);
  }else if(t.kind==='projecteur'){
   lattice(t.x,t.y,t.z,t.h,t.w0,t.w1,{bays:compact?7:10,leg:.17,top:false});
   const hy=t.y+t.h+.7;B(t.x+f[0]*.3,hy,t.z+f[1]*.3,6.4,.3,.5,'dark',t.yaw);B(t.x+f[0]*.3,hy+1.9,t.z+f[1]*.3,6.4,.3,.5,'dark',t.yaw);
   for(let j=0;j<2;j++)for(let i=-2;i<=2;i++)B(t.x+f[0]*.62+rt[0]*i*1.2,hy+.55+j*.95,t.z+f[1]*.62+rt[1]*i*1.2,1.0,.78,.2,'warm',t.yaw);
   ladder(t.x-f[0]*(t.w1/2+.05),t.y+.4,t.z-f[1]*(t.w1/2+.05),t.h-.4,t.yaw);beacon(t.x,hy+2.5,t.z);
  }else{
   lattice(t.x,t.y,t.z,t.h,t.w0,t.w1,{bays:compact?6:9,leg:.14,top:false});
   I('box','bluePanel',t.x+f[0]*.9,t.y+t.h*.72,t.z+f[1]*.9,3.4,.12,2.3,-.55,t.yaw,0);
   for(const r of [.9,1.3])I('cyl','warm',t.x,t.y+t.h+.3+(r-.9)*.5,t.z,r*.5,.1,r*.5);
   I('gem','warm',t.x,t.y+t.h+.55,t.z,.5,.5,.5);
  }
 }

 for(const p of plan.roofs){
  canopy(p.canopy,p.accent,p.skin);
  for(const t of p.turrets)turret(t,p.accent,p.skin);
  for(const o of p.items){
   if(o.type==='stack')stack(o.x,o.y,o.z,o.r,o.h);
   else if(o.type==='plant')plant(o.x,o.y,o.z,o.w,o.d,o.h,p.accent,p.skin);
   else if(o.type==='lattice'){
    lattice(o.x,o.y,o.z,o.h,o.w0,o.w1??1.1,{leg:.26,bays:compact?7:10});
    for(let i=0;i<(o.dishes||0);i++){const f=.42+i*.2,yaw=.7+i*2.1,half=(o.w0+((o.w1??1.1)-o.w0)*f)/2+1.1;
     dish(o.x+Math.sin(yaw)*half,o.y+o.h*f,o.z+Math.cos(yaw)*half,yaw,1.15+(i%2)*.35);M([o.x,o.y+o.h*f,o.z],[o.x+Math.sin(yaw)*(half-.5),o.y+o.h*f,o.z+Math.cos(yaw)*(half-.5)],.12,'steel');}
    M([o.x,o.y+o.h,o.z],[o.x,o.y+o.h+4,o.z],.1,'steel');beacon(o.x,o.y+o.h+4.1,o.z,.3);
   }
   else if(o.type==='spire')spire(o,p.accent);
   else if(o.type==='pylon')pylon(o,p.accent);
   else if(o.type==='watch')watch(o,p.accent);
   else if(o.type==='portal')portal(o,o.side<0);
  }
 }
 for(const t of plan.towers)tower(t);
 const lots=[];
 for(const [key,list] of bag){
  const [g,m]=key.split('|'),o=new T.InstancedMesh(geo[g],mats[m],list.length);
  list.forEach((mx,i)=>o.setMatrixAt(i,mx));o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.updateMatrix();o.matrixAutoUpdate=false;
  o.receiveShadow=true;o.castShadow=false;o.name='M20 / silhouettes / '+key;root.add(o);lots.push(o);
 }
 return {
  plan,
  stats:{roofs:plan.roofs.length,items:plan.roofs.reduce((n,p)=>n+p.items.length,0),turrets:plan.roofs.reduce((n,p)=>n+p.turrets.length,0),towers:plan.towers.length,instances,lots:lots.length,drawCalls:lots.length+root.children.filter(c=>c.name==='M20 / antenne parabolique'||c.name==='M20 / radar de veille'||c.name==='M20 / ligne de séparation').reduce((n,g)=>n+g.children.length,0)},
  update(t){
   const on=Math.sin(t*2.4)>.5?1:0;mats.beacon.emissiveIntensity=.35+1.9*on;
   for(const g of swivel)g.rotation.y=t*.55;
  },
  setQuiet(q){for(const g of quietOnly)g.visible=!q;},
  dispose(){for(const o of lots){o.removeFromParent();o.dispose();}for(const g of swivel)g.removeFromParent();for(const o of root.children.filter(c=>c.name==='M20 / antenne parabolique'||c.name==='M20 / ligne de séparation'))o.removeFromParent();for(const d of disposables)d.dispose();}
 };
}
