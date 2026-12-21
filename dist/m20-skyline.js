import {loadM20Condenser} from './m20-condensateur.js?v=blender-1';
// M20 — La dernière veille : équipements en hauteur du complexe CONVERGENCE.
// Les salles sont des modules de laboratoire posés dans la grande halle (m20-lab.js). Leurs toitures portent
// des équipements techniques réels, reliés à la charpente : gaines d'extraction des sorbonnes, groupe froid,
// colonne montante de câbles, conduit lumineux PINK, cuves de mémoire, cabine d'observation de la salle de
// veille, portique de séparation. Chaque salle reçoit une corniche à consoles et quatre gaines techniques
// d'angle. Les volumes de toiture ne touchent à aucune collision ; les équipements des plateaux ouverts
// (réservoirs cryogéniques, colonnes de procédé, tours de l'aube) partagent leur emprise avec la physique
// (m20-skyline-ground.js). Aucune lumière dynamique : tout l'éclairage est émissif.
import {lastWatchRoof} from './m20-veille-envelopes.js';
import {pinkHallCrownPlan} from './m20-pink-hall-crown.js';
import {separationProfile} from './m20-separation-vault.js';
import {groundTowerPlan} from './m20-skyline-ground.js';
import {frameUnderside,frameX,HALL} from './m20-lab-plan.js';

const ACCENT={1:'warm',2:'blue',3:'pink',4:'blue',5:'warm',7:'pink'},SKIN={1:'bunker',2:'ivory',3:'ivory',4:'bunker',5:'bunker',7:'ivory'};
// [type, dx, dz, options] : décalages depuis le centre de la salle. `ceiling` : l'équipement monte jusqu'à la charpente.
const ROOF={
 1:[['exhaust',-12.5,-8.5,{w:2.4,d:2.4,ceiling:true}],['exhaust',-12.5,8.5,{w:2,d:2,ceiling:true}],['chiller',8.5,-10,{w:9,d:3.8,h:3.2}],['plant',9,10,{w:8,d:6,h:4}]],
 2:[['riser',5,-7,{w0:3.2,ceiling:true}],['vent',-12,9,{r:.55,ceiling:true}],['vent',-10.3,9,{r:.55,ceiling:true}],['vent',-8.6,9,{r:.55,ceiling:true}],['plant',-11,-10,{w:9,d:7,h:4.5}]],
 3:[['conduit',0,0,{r:1.6,ceiling:true}]],
 4:[['memory',-10,-11,{r:1.25,h:9}],['memory',0,-11,{r:1.25,h:13}],['memory',10,-11,{r:1.25,h:9}],['memory',-10,11,{r:1.25,h:9}],['memory',0,11,{r:1.25,h:13}],['memory',10,11,{r:1.25,h:9}]],
 5:[['cab',0,0,{r:3.4,h:15}],['plant',-11,-11,{w:8,d:6,h:3.6}]],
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
// Cote de raccordement sous la membrure inférieure des portiques, et portique le plus proche.
export const CEILING_GAP=.6;
export const ceilingAt=z=>frameUnderside(z)-CEILING_GAP;
export function nearestFrame(x){let best=frameX(0);for(let k=1;k<=HALL.bays;k++){const f=frameX(k);if(Math.abs(f-x)<Math.abs(best-x))best=f;}return best;}

export function planM20Skyline(rooms,floors=[]){
 const roofs=rooms.filter(r=>ROOF[Number(r.id.split('-')[1])]).map(r=>{
  const id=Number(r.id.split('-')[1]),half=r.w/2;
  const items=ROOF[id].map(([type,dx,dz,o],i)=>{
   const x=r.x+dx,z=r.z+dz,y=baseAt(r,x,footRadius(o)),item={id:`${r.id}-${type}-${i}`,type,x,z,y,...o};
   if(o.ceiling){item.h=ceilingAt(z)-y;item.frame=nearestFrame(x);}
   return item;
  });
  const turrets=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t],i)=>{const x=r.x+s*(half-2),z=r.z+t*(r.d/2-2);return {id:`${r.id}-gaine-${i}`,x,z,y:baseAt(r,x,1.7),w:3.4,h:i%2?6.2:4.8,lamp:i%2===1};});
  return {room:r.id,sector:id,accent:ACCENT[id],skin:SKIN[id],items,turrets,
   canopy:{y:r.height+r.h-.05,x:r.x,z:r.z,hw:half+.3,hd:r.d/2+.3,reach:1.3,brackets:Math.round(r.w/5)}};
 });
 return {roofs,towers:groundTowerPlan(floors)};
}

// Lots instanciés propres au module : une seule pièce par (géométrie, matériau, zone est-ouest), sans ombre
// portée, pour que les toitures n'ajoutent qu'une cinquantaine d'appels de dessin.
export const SKYLINE_REGIONS=[-100,60];
export function attachM20Skyline(T,{root,rooms,floors,mats,geo,compact=false}){
 const plan=planM20Skyline(rooms,floors),disposables=[],quietOnly=[],bag=new Map(),tmp=new T.Object3D(),axis=new T.Vector3(0,1,0),dir=new T.Vector3();let instances=0,condenserStock=false;
 const keep=(g,m,x)=>{const key=g+'|'+m+'|'+(x<SKYLINE_REGIONS[0]?0:x<SKYLINE_REGIONS[1]?1:2)+(condenserStock?'|condenser-stock':'');tmp.updateMatrix();if(!bag.has(key))bag.set(key,[]);bag.get(key).push(tmp.matrix.clone());instances++;};
 const I=(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);keep(g,m,x);};
 const B=(x,y,z,w,h,d,m='steel',ry=0)=>I('box',m,x,y,z,w,h,d,0,ry,0),R=(x,y,z,w,h,d,m)=>I('chamfer',m,x,y,z,w,h,d);
 const C=(x,y0,y1,z,r,m,g='cyl')=>I(g,m,x,(y0+y1)/2,z,r,y1-y0,r);
 const M=(a,b,w,m='steel',g='box')=>{
  dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=dir.length();if(len<.001)return;
  const mx=(a[0]+b[0])/2;tmp.position.set(mx,(a[1]+b[1])/2,(a[2]+b[2])/2);tmp.quaternion.setFromUnitVectors(axis,dir.normalize());tmp.scale.set(w,len,w);keep(g,m,mx);
 };
 mats.beacon=mats.red.clone();disposables.push(mats.beacon);
 // Verre des cuves de mémoire et liquide de culture : transparents, sans écriture de profondeur.
 mats.tankGlass=new T.MeshStandardMaterial({color:0xa9c8d8,roughness:.05,metalness:.1,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide});
 mats.tankLiquid=new T.MeshStandardMaterial({color:0x163247,emissive:0x0f3550,emissiveIntensity:.5,roughness:.1,transparent:true,opacity:.3,depthWrite:false});
 disposables.push(mats.tankGlass,mats.tankLiquid);
 // Cylindre effilé, cône, gemme, dôme et virole ouverte partagés.
 if(!geo.taper){geo.taper=new T.CylinderGeometry(.74,1,1,compact?12:18);const uv=geo.taper.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6,uv.getY(i)*4);}
 if(!geo.cone)geo.cone=new T.ConeGeometry(1,1,compact?10:16);
 if(!geo.gem)geo.gem=new T.IcosahedronGeometry(1,1);
 if(!geo.dome)geo.dome=new T.SphereGeometry(1,compact?14:20,compact?5:8,0,Math.PI*2,0,Math.PI/2);
 if(!geo.shell)geo.shell=new T.CylinderGeometry(1,1,1,compact?14:22,1,true);
 if(!geo.drum)geo.drum=new T.CylinderGeometry(1,1,1,compact?14:22);
 const lamp=(x,y,z,m,s=.2)=>I('gem',m,x,y,z,s,s,s);
 const beacon=(x,y,z,s=.26)=>I('gem','beacon',x,y,z,s,s,s);
 function ladder(x,y,z,h,yaw,{cage=false}={}){
  const c=Math.cos(yaw),s=Math.sin(yaw),f=[Math.sin(yaw),Math.cos(yaw)];
  for(const q of [-1,1])M([x+c*q*.22,y,z-s*q*.22],[x+c*q*.22,y+h,z-s*q*.22],.05,'steel');
  for(let k=.5;k<h;k+=compact?1.6:1.0)M([x-c*.22,y+k,z+s*.22],[x+c*.22,y+k,z-s*.22],.04,'steel');
  if(cage)for(let k=2.4;k<h;k+=compact?2.4:1.2){const cx=x-f[0]*.38,cz=z-f[1]*.38;B(cx,y+k,cz,.62,.05,.05,'steel',yaw);for(const q of [-1,1])B(x+c*q*.33-f[0]*.18,y+k,z-s*q*.33-f[1]*.18,.05,.05,.4,'steel',yaw);}
 }
 // Treillis quadrangulaire (portiques, gaine de câbles, tours de l'aube) : montants, cerces, croisillons.
 function lattice(x,y,z,h,w0,w1,{bays=compact?6:9,leg=.2,mat='steel',brace='dark',footing=true,top=true}={}){
  const Q=[[-1,-1],[1,-1],[1,1],[-1,1]],at=(k,s,t)=>{const f=k/bays,half=(w0+(w1-w0)*f)/2;return [x+s*half,y+h*f,z+t*half];};
  for(let k=0;k<bays;k++)for(let i=0;i<4;i++){
   const [s,t]=Q[i],[s2,t2]=Q[(i+1)%4];
   M(at(k,s,t),at(k+1,s,t),leg,mat);if(!compact||k%2)M(at(k+1,s,t),at(k+1,s2,t2),leg*.7,mat);
   if((k+i)%2)M(at(k,s,t),at(k+1,s2,t2),leg*.5,brace);else M(at(k,s2,t2),at(k+1,s,t),leg*.5,brace);
  }
  for(let i=0;i<4;i++){const [s,t]=Q[i],[s2,t2]=Q[(i+1)%4];M(at(0,s,t),at(0,s2,t2),leg*.8,mat);}
  if(footing)B(x,y-.15,z,w0+1,.9,w0+1,'concrete');
  if(top){B(x,y+h+.08,z,w1+.9,.18,w1+.9,'steel');}
 }
 // Raccord sous la charpente : coude, collecteur horizontal jusqu'au portique voisin, suspentes.
 function header(o,w,m,round=false){
  const top=o.y+o.h,len=Math.abs(o.frame-o.x);
  if(round)C(o.x,top-.4,top+.35,o.z,w*.62,'dark','drum');else B(o.x,top,o.z,w+.3,.7,w+.3,'dark');
  if(len>.5){M([o.x,top,o.z],[o.frame,top,o.z],round?w*1.1:w,m,round?'cyl':'box');
   for(let t=3;t<len-1;t+=4){const hx=o.x+Math.sign(o.frame-o.x)*t;M([hx,top,o.z],[hx,top+CEILING_GAP+.2,o.z],.06,'steel');}}
 }
 // Gaine d'extraction des sorbonnes : caisson de ventilateur, gaine rectangulaire à brides jusqu'à la charpente.
 function exhaust(o,accent,skin){
  const {x,y,z,w,h}=o;
  R(x,y+.8,z,w+1.6,1.6,w+1.6,skin);C(x+w*.5+.55,y+.6,y+1.6,z,.42,'dark');B(x,y+1.7,z,w+.5,.2,w+.5,'dark');
  B(x,y+1.6+(h-1.6)/2,z,w,h-1.6,w,'steel');
  for(let k=y+3;k<y+h-.5;k+=compact?5:2.5)B(x,k,z,w+.16,.12,w+.16,'dark');
  B(x+w/2+.03,y+2.8,z,.04,.5,w*.6,accent);
  header(o,w,'steel');
 }
 // Conduites montantes (secours, refroidissement) : tubes à colliers jusqu'à la charpente.
 function vent(o){
  const {x,y,z,r,h}=o;
  C(x,y,y+.5,z,r+.2,'dark');C(x,y+.5,y+h,z,r,'steel');
  for(let k=y+2;k<y+h-.4;k+=compact?6:3)C(x,k-.06,k+.06,z,r+.07,'dark');
  header(o,r*1.6,'steel',true);
 }
 // Groupe froid à condensation par air : caisson, batteries à ailettes, quatre ventilateurs en toiture.
 function chiller(o,accent,skin){
  const {x,y,z,w,d,h}=o;
  R(x,y+h/2,z,w,h,d,skin);B(x,y+.18,z,w+.3,.36,d+.3,'dark');
  for(const s of [-1,1]){B(x,y+h*.55,z+s*(d/2+.03),w*.92,h*.62,.05,'dark');for(let k=0;k<(compact?6:14);k++)B(x-w*.44+k*w*.88/((compact?6:14)-1),y+h*.55,z+s*(d/2+.07),.05,h*.6,.04,'steel');}
  for(let i=0;i<4;i++){const fx=x-w*.375+i*w*.25;C(fx,y+h,y+h+.55,z,d*.32,'dark','shell');C(fx,y+h+.5,y+h+.56,z,d*.33,'steel','shell');B(fx,y+h+.52,z,d*.64,.04,.06,'steel');B(fx,y+h+.52,z,.06,.04,d*.64,'steel');C(fx,y+h+.2,y+h+.42,z,.22,'steel');}
  B(x+w/2+.03,y+h*.8,z,.04,.3,d*.5,accent);
 }
 // Centrale de traitement d'air : caisson, prises d'air, ventilateurs d'extraction.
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
  for(const [fx,fz] of [[-w*.22,-d*.2],[w*.22,d*.2]]){B(x+fx,y+h+.9,z+fz,1.9,1.3,1.9,'steel');I('cyl','dark',x+fx,y+h+1.62,z+fz,.78,.1,.78);}
 }
 // Gaine technique d'angle : caisson à persiennes, ventilateur et voyant d'état fixe.
 function turret(t,accent,skin){
  R(t.x,t.y+t.h/2-.3,t.z,t.w,t.h+.6,t.w,skin);B(t.x,t.y+t.h+.1,t.z,t.w+.6,.24,t.w+.6,'dark');
  for(const [fx,fz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   for(let k=0;k<(compact?2:4);k++)B(t.x+fx*(t.w/2+.03),t.y+t.h-1.1-k*.32,t.z+fz*(t.w/2+.03),fx?.06:t.w*.7,.1,fz?.06:t.w*.7,'dark');
   B(t.x+fx*(t.w/2+.04),t.y+t.h-.45,t.z+fz*(t.w/2+.04),fx?.05:t.w*.72,.12,fz?.05:t.w*.72,accent);
  }
  B(t.x,t.y+t.h+.55,t.z,1.2,.6,1.2,'steel');
  if(t.lamp)lamp(t.x+t.w/2-.3,t.y+t.h+.36,t.z+t.w/2-.3,accent,.14);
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
 // Colonne montante de câbles : cadre à quatre montants jusqu'à la charpente, chemins de câbles et flux lumineux.
 function riser(o,accent){
  const {x,y,z,w0,h}=o;
  lattice(x,y,z,h,w0,w0,{bays:Math.max(4,Math.round(h/(compact?7:4.5))),leg:.2,top:false});
  for(const [s,t] of [[-1,0],[1,0],[0,-1],[0,1]]){
   B(x+s*w0*.22,y+h/2,z+t*w0*.22,s?.18:w0*.42,h,s?w0*.42:.18,'dark');
   for(let i=0;i<3;i++)C(x+s*w0*.3+(t?(i-1)*.36:0),y+.4,y+h,z+t*w0*.3+(s?(i-1)*.36:0),.09,'cable');
  }
  for(const [s,t] of [[-1,-1],[1,1]])B(x+s*w0*.36,y+h/2,z+t*w0*.36,.07,h-1,.07,accent);
  header(o,w0*.6,'dark');
 }
 // Conduit lumineux PINK : de la couronne de la chambre jusqu'à la charpente, anneaux et filets de flux.
 function conduit(o,accent){
  const {x,y,z,r,h}=o;
  C(x,y,y+1.4,z,r+.85,'steel','drum');C(x,y+1.4,y+1.9,z,r+.45,'dark','drum');
  C(x,y+1.9,y+h,z,r,'dark','drum');
  for(let k=y+4;k<y+h-1;k+=compact?8:4)C(x,k-.09,k+.09,z,r+.1,accent,'shell');
  for(let k=y+6;k<y+h-1;k+=compact?16:8)C(x,k-.3,k+.3,z,r+.16,'steel','shell');
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;B(x+Math.cos(a)*(r+.04),y+1.9+(h-1.9)/2,z+Math.sin(a)*(r+.04),.14,h-2.6,.14,accent,-a);}
  const top=y+h;C(x,top-1.1,top+.35,z,r+.9,'steel','drum');
  for(const [s,t] of [[1,0],[-1,0],[0,1],[0,-1]])M([x+s*(r+.6),top-.9,z+t*(r+.6)],[x+s*(r+3.4),top+CEILING_GAP,z+t*(r+3.4)],.24,'steel');
  lamp(x,y+.9,z+r+.88,accent,.18);
 }
 // Cuves de mémoire : verre, liquide de culture, arbre neuronal, berceau, coiffe ; collecteur par rangée.
 function memory(o,accent){
  const {x,y,z,r,h}=o;
  C(x,y,y+.9,z,r+.35,'dark','drum');C(x,y+.9,y+1.05,z,r+.42,accent,'shell');
  C(x,y+1.05,y+h-.8,z,r,'tankGlass','shell');C(x,y+1.1,y+h-1.1,z,r*.92,'tankLiquid','shell');
  C(x,y+h-.8,y+h,z,r+.25,'steel','drum');C(x,y+h,y+h+.4,z,r*.5,'dark','drum');
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;B(x+Math.cos(a)*(r+.14),y+(h+.9)/2,z+Math.sin(a)*(r+.14),.12,h-.9,.12,'steel');}
  const base=y+1.2,hh=h-2.4,seed=Math.round(x*7+z*3);
  M([x,base,z],[x,base+hh*.94,z],.09,accent,'cyl');
  const n=compact?4:7;
  for(let b=0;b<n;b++){
   const a=b*2.4+seed,h0=base+hh*(.12+.78*b/n),reach=r*(.5+.25*((b*37+seed)%5)/5);
   const mid=[x+Math.cos(a)*reach*.55,h0+hh*.07,z+Math.sin(a)*reach*.55],tip=[x+Math.cos(a+.5)*reach,h0+hh*.15,z+Math.sin(a+.5)*reach];
   M([x,h0,z],mid,.045,accent,'cyl');M(mid,tip,.03,accent,'cyl');
  }
 }
 function memoryRows(items,accent,ceilingTop){
  const rows=new Map();for(const o of items.filter(i=>i.type==='memory'))rows.set(o.z,[...(rows.get(o.z)||[]),o]);
  for(const [z,row] of rows){
   row.sort((a,b)=>a.x-b.x);const y=Math.max(...row.map(o=>o.y+o.h))+.9;
   for(const o of row)M([o.x,o.y+o.h+.4,z],[o.x,y,z],.16,'steel','cyl');
   M([row[0].x,y,z],[row.at(-1).x,y,z],.3,'steel','cyl');
   const mid=row[Math.floor(row.length/2)],top=ceilingTop(z);
   M([mid.x,y,z],[mid.x,top,z],.34,'dark','cyl');for(let k=y+3;k<top-1;k+=compact?8:4)C(mid.x,k-.05,k+.05,z,.42,accent,'shell');
  }
 }
 // Cabine d'observation de la salle de veille : fût, plancher, vitrage incliné éclairé, toiture et capteurs.
 function cab(o,accent){
  const {x,y,z,r,h}=o;
  C(x,y,y+1,z,r*.9,'dark','drum');C(x,y+1,y+h,z,r*.55,'bunker','drum');
  for(let k=y+3;k<y+h-1;k+=compact?6:3)C(x,k-.08,k+.08,z,r*.58,'dark','shell');
  ladder(x,y+1,z+r*.55+.05,h-1,0,{cage:true});
  const fy=y+h;C(x,fy-1.4,fy,z,r*.62,'dark','taper');C(x,fy,fy+.45,z,r+.3,'dark','drum');
  C(x,fy+.45,fy+3.5,z,r,'glass','shell');
  const bays=compact?8:12;
  for(let i=0;i<bays;i++){const a=i/bays*Math.PI*2;B(x+Math.cos(a)*(r+.02),fy+2,z+Math.sin(a)*(r+.02),.12,3.1,.12,'dark',-a);
   if(i%3!==1){const b=a+Math.PI/bays;B(x+Math.cos(b)*(r-.08),fy+1.9,z+Math.sin(b)*(r-.08),.04,1.2,r*Math.PI*2/bays*.7,accent,-b);}}
  C(x,fy+3.5,fy+3.85,z,r+.5,'dark','drum');I('cone','steel',x,fy+4.45,z,r+.3,1.2,r+.3);
  M([x,fy+5,z],[x,fy+8.5,z],.12,'steel','cyl');C(x+.6,fy+7.2,fy+7.8,z,.32,'bluePanel','drum');B(x-.55,fy+7.9,z,.8,.3,.3,'dark');lamp(x,fy+8.7,z,accent,.2);
 }
 function portal(o,pinkSide,accent){
  lattice(o.x,o.y,o.z,o.h,o.w0,o.w1,{bays:compact?6:8,leg:.22});
  B(o.x,o.y+o.h+.55,o.z,1.6,.9,1.6,'dark');
  const top=o.y+o.h+1.05,mat=(pinkSide?mats.pink:mats.blue).clone();disposables.push(mat);
  // Deux filaments émissifs qui se rapprochent sans se rejoindre : la séparation (éteints à la fermeture du canal).
  const g=new T.Group();g.name='M20 / ligne de séparation';root.add(g);quietOnly.push(g);
  const length=13-1.2,dir=-o.side,line=new T.Mesh(new T.CylinderGeometry(.07,.07,length,8),mat);disposables.push(line.geometry);
  line.rotation.x=Math.PI/2;line.position.set(o.x,top+.1,o.z+dir*length/2);g.add(line);
  const orb=new T.Mesh(new T.SphereGeometry(.34,12,8),mat);disposables.push(orb.geometry);orb.position.set(o.x,top+.1,o.z);g.add(orb);
  lamp(o.x,top+.95,o.z,accent,.2);
 }
 // Plateaux ouverts : réservoirs cryogéniques (refuge), colonnes de procédé (dernière ligne), tours de l'aube.
 function tower(t){
  const f=[Math.sin(t.yaw),Math.cos(t.yaw)],rt=[Math.cos(t.yaw),-Math.sin(t.yaw)],back=(d)=>[t.x-f[0]*d,t.z-f[1]*d];
  if(t.kind==='cryo'){
   const r=t.w0/2-.08,dome=r*.55,top=t.y+t.h-dome;
   B(t.x,t.y+.15,t.z,t.w0+.3,.3,t.w0+.3,'concrete');
   C(t.x,t.y+.3,t.y+1.6,t.z,r*.9,'dark','drum');
   C(t.x,t.y+1.6,top,t.z,r,'white','drum');I('dome','white',t.x,top,t.z,r,dome,r);
   C(t.x,t.y+1.6,t.y+2.7,t.z,r+.03,'ice','shell');
   for(let k=t.y+4;k<top-.6;k+=compact?5:2.6)C(t.x,k-.06,k+.06,t.z,r+.04,'steel','shell');
   C(t.x,t.y+t.h*.5-.45,t.y+t.h*.5+.45,t.z,r+.035,'bluePanel','shell');
   const [lx,lz]=back(r+.08);ladder(lx,t.y+1.6,lz,t.h-1.6-dome*.6,t.yaw,{cage:!compact});
   M([t.x,t.y+t.h-.2,t.z],[t.x,t.y+t.h+1,t.z],.08,'steel','cyl');C(t.x,t.y+t.h+.95,t.y+t.h+1.15,t.z,.14,'yellowPaint');
   for(const q of [-1,1]){const px=t.x+rt[0]*q*(r+.14),pz=t.z+rt[1]*q*(r+.14);M([px,t.y+.4,pz],[px,t.y+t.h*.72,pz],.09,q<0?'steel':'copper','cyl');
    for(let k=t.y+1.5;k<t.y+t.h*.72;k+=compact?4:2)B(px,k,pz,.22,.08,.22,'dark');}
   B(t.x+f[0]*(r+.02),t.y+2.2,t.z+f[1]*(r+.02),.9,.5,.04,'yellowPaint',t.yaw);
  }else if(t.kind==='colonne'){
   const r=t.w0/2-.18,top=t.y+t.h-r*.5;
   B(t.x,t.y+.15,t.z,t.w0+.3,.3,t.w0+.3,'concrete');
   C(t.x,t.y+.3,t.y+2.2,t.z,r+.04,'dark','drum');
   C(t.x,t.y+2.2,top,t.z,r,'ivory','drum');I('dome','ivory',t.x,top,t.z,r,r*.5,r);
   for(let k=t.y+3.4;k<top;k+=compact?4.8:2.4)C(t.x,k-.04,k+.04,t.z,r+.02,'dark','shell');
   for(let k=t.y+6.5;k<t.y+t.h-1.5;k+=7){
    C(t.x,k-.05,k+.05,t.z,r+.32,'grate','drum');C(t.x,k+1.02,k+1.08,t.z,r+.3,'yellowPaint','shell');C(t.x,k+.52,k+.56,t.z,r+.3,'yellowPaint','shell');
    for(let i=0;i<(compact?4:8);i++){const a=i/(compact?4:8)*Math.PI*2;B(t.x+Math.cos(a)*(r+.3),k+.55,t.z+Math.sin(a)*(r+.3),.05,1.05,.05,'yellowPaint');}
   }
   const [lx,lz]=back(r+.06);ladder(lx,t.y+2.2,lz,t.h-3,t.yaw,{cage:!compact});
   for(const q of [-1,1]){const px=t.x+rt[0]*q*(r+.16),pz=t.z+rt[1]*q*(r+.16);M([px,t.y+.4,pz],[px,top-.4,pz],.1,q<0?'copper':'steel','cyl');}
   for(const q of [-1,1])B(t.x+f[0]*(r+.12)+rt[0]*q*.45,t.y+t.h-2.6,t.z+f[1]*(r+.12)+rt[1]*q*.45,.6,.4,.18,'warm',t.yaw);
   lamp(t.x,t.y+t.h+.15,t.z,'red',.16);
  }else{
   lattice(t.x,t.y,t.z,t.h,t.w0,t.w1,{bays:compact?6:9,leg:.14,top:false});
   I('box','bluePanel',t.x+f[0]*.9,t.y+t.h*.72,t.z+f[1]*.9,3.4,.12,2.3,-.55,t.yaw,0);
   for(const r of [.9,1.3])I('cyl','warm',t.x,t.y+t.h+.3+(r-.9)*.5,t.z,r*.5,.1,r*.5);
   I('gem','warm',t.x,t.y+t.h+.55,t.z,.5,.5,.5);beacon(t.x,t.y+t.h+1.1,t.z,.22);
  }
 }

 // The original condenser is level, but the outer roof skin here is pitched.
 // Anchor the existing bearing rails down to the actual roof profile, not to an arbitrary plate.
 function groundCondenser(o,room){
  if(!room)return;
  for(const u of [-4.24,-1.47,1.47,4.24])for(const v of [-1.52,1.52]){
   const x=o.x+u,z=o.z+v,y=roofHeightAt(room,x),top=o.y+.14,gap=top-y;
   B(x,y+.028,z,.34,.075,.36,'dark');
   if(gap<.15)continue;
   B(x,(top+y)/2,z,.17,gap,.18,'steel');
   B(x,top-.036,z,.31,.073,.27,'dark');
   if(gap>.6){const side=Math.sign(v);M([x,y+.10,z],[x,top-.09,z-side*.54],.109,'steel');}
  }
 }
 let condenserAnchor=null;
 for(const p of plan.roofs){
  canopy(p.canopy,p.accent,p.skin);
  for(const t of p.turrets)turret(t,p.accent,p.skin);
  for(const o of p.items){
   if(o.type==='exhaust')exhaust(o,p.accent,p.skin);
   else if(o.type==='vent')vent(o);
   else if(o.type==='chiller'){condenserAnchor=o;condenserStock=true;try{chiller(o,p.accent,p.skin);}finally{condenserStock=false;}groundCondenser(o,rooms.find(r=>r.id===p.room));}
   else if(o.type==='plant')plant(o.x,o.y,o.z,o.w,o.d,o.h,p.accent,p.skin);
   else if(o.type==='riser')riser(o,p.accent);
   else if(o.type==='conduit')conduit(o,p.accent);
   else if(o.type==='memory')memory(o,p.accent);
   else if(o.type==='cab')cab(o,p.accent);
   else if(o.type==='portal')portal(o,o.side<0,p.accent);
  }
  memoryRows(p.items,p.accent,ceilingAt);
 }
 for(const t of plan.towers)tower(t);
 // Les petits lots ne sont pas découpés par zone : un seul appel de dessin chacun.
 const totals=new Map();for(const [key,list] of bag){const k=key.split('|').slice(0,2).join('|');totals.set(k,(totals.get(k)||0)+list.length);}
 for(const key of [...bag.keys()]){const k=key.split('|').slice(0,2).join('|');if(totals.get(k)<160&&!key.endsWith('|all')&&!key.endsWith('|condenser-stock')){const all=k+'|all';if(!bag.has(all))bag.set(all,[]);bag.get(all).push(...bag.get(key));bag.delete(key);}}
 const lots=[],chillerFallback=[];
 for(const [key,list] of bag){
  const [g,m]=key.split('|'),o=new T.InstancedMesh(geo[g],mats[m],list.length);
  list.forEach((mx,i)=>o.setMatrixAt(i,mx));o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.updateMatrix();o.matrixAutoUpdate=false;
  o.receiveShadow=true;o.castShadow=false;o.name='M20 / silhouettes / '+key;
  if(m==='tankGlass'||m==='tankLiquid')o.renderOrder=2;
  root.add(o);lots.push(o);if(key.endsWith('|condenser-stock'))chillerFallback.push(o);
 }
 const condenser=condenserAnchor?loadM20Condenser(root,condenserAnchor,chillerFallback):null;
 let quiet=false;
 return {
  plan,ready:condenser?.ready??Promise.resolve(false),
  stats:{get condenserLoaded(){return !!condenser?.loaded();},roofs:plan.roofs.length,items:plan.roofs.reduce((n,p)=>n+p.items.length,0),turrets:plan.roofs.reduce((n,p)=>n+p.turrets.length,0),towers:plan.towers.length,
   ceilingLinks:plan.roofs.reduce((n,p)=>n+p.items.filter(o=>o.ceiling).length,0),instances,lots:lots.length,
   drawCalls:lots.length+root.children.filter(c=>c.name==='M20 / ligne de séparation').reduce((n,g)=>n+g.children.length,0)},
  update(t){
   const on=Math.sin(t*2.4)>.5?1:0;mats.beacon.emissiveIntensity=.35+1.9*on;
   mats.tankLiquid.emissiveIntensity=quiet?.06:.42+.16*Math.sin(t*1.1);
  },
  setQuiet(q){quiet=!!q;for(const g of quietOnly)g.visible=!q;},
  dispose(){condenser?.dispose();for(const o of lots){o.removeFromParent();o.dispose();}for(const o of root.children.filter(c=>c.name==='M20 / ligne de séparation'))o.removeFromParent();for(const d of disposables)d.dispose();delete mats.tankGlass;delete mats.tankLiquid;}
 };
}
