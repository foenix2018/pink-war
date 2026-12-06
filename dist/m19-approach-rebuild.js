import {Assembly,bevelBox,matrix} from './geo.js';
import {createLocalAtmosphere} from './local-atmosphere-fx.js';
// M19 / approach - concept sheets 01 to 03. All dimensions in level metres.
// The main east-west service road and every canonical checkpoint stay clear.
const plans = floors => {
 const [a,b,c]=floors;
 return {
  viaduct:[-18,-7,7,19].map((x,i)=>({x:a.x+x,z:a.z-15,h:[8.6,8.6,6.1,3.8][i]})),
  wagons:[{x:a.x-12.5,z:a.z-15,y:a.height+9.85,broken:true},{x:c.x-16.25,z:c.z+9,y:c.height+.24}],
  wrecks:[{x:a.x+8,z:a.z+15},{x:b.x+12,z:b.z-8},{x:b.x-12,z:b.z+8}],
  bunkers:[{x:b.x-7,z:b.z-14,s:1},{x:b.x+7,z:b.z+14,s:-1}],
  towers:[{x:c.x+15.2,z:c.z-15.8},{x:c.x+15.2,z:c.z+15.8}],
  gate:{x:c.x+21,z:c.z,y:c.height},
 };
};
export function m19ApproachColliders(floors){
 const p=plans(floors),out=[],y=floors[0].height;
 const hit=(id,x,z,w,d,height,base=y,surface='metal')=>out.push({id:'m19-approach-'+id,kind:'approche-19',x,z,y:base,hx:w/2,hz:d/2,height,surface});
 p.viaduct.forEach((v,i)=>hit('viaduct-'+i,v.x,v.z,2.1,2.4,v.h,y,'concrete'));
 p.wrecks.forEach((v,i)=>{hit('wreck-chassis-'+i,v.x,v.z,2.2,3.7,.74,y+.16);hit('wreck-cabin-'+i,v.x,v.z-.27,1.8,1.9,.8,y+.90);});
 p.bunkers.forEach((v,i)=>{
  hit('bunker-rear-'+i,v.x,v.z-v.s*3.1,5.9,.68,2.55,y,'concrete');
  hit('bunker-side-a-'+i,v.x-2.65,v.z,.68,6.2,2.55,y,'concrete');
  hit('bunker-side-b-'+i,v.x+2.65,v.z-v.s*1,.68,4.2,2.55,y,'concrete');
  hit('bunker-roof-'+i,v.x,v.z-v.s*1.35,5.9,3.5,.36,y+2.52,'concrete');
  for(const [j,l] of [-1,1].entries())hit('trench-'+i+'-'+j,v.x+l*1.74,v.z+v.s*3.7,.48,2.7,.79,y,'concrete');
 });
 const w=p.wagons[1];
 hit('wagon-deck',w.x,w.z,2.78,10.8,.22,w.y-.22);
 hit('wagon-side',w.x-1.28,w.z,.23,10.8,2.65,w.y);
 hit('wagon-aft',w.x,w.z-5.3,2.8,.22,2.65,w.y);
 hit('wagon-bow',w.x,w.z+5.3,2.8,.22,2.65,w.y);
 for(const side of [-1,1])hit('wagon-opening-'+side,w.x+1.28,w.z+side*3.46,.21,3.64,2.65,w.y);
 hit('wagon-roof',w.x,w.z,2.72,10.8,.24,w.y+2.55);
 p.towers.forEach((v,i)=>{hit('pylon-'+i,v.x,v.z,2.4,2.6,5.6,y,'concrete');hit('cab-'+i,v.x,v.z,3.2,3.3,1.9,y+5.6);});
 for(const s of [-1,1])hit('gate-haunch-'+s,p.gate.x,p.gate.z+s*5.4,1.66,1.5,6.3);
 return out;
}

export function m19ApproachGateCollider(floors){
 const {x,y,z}=plans(floors).gate;
 return {id:'m19-approach-alpha-leaf',kind:'porte-blindee-alpha',x,y,z,hx:.42,hz:4.65,height:4.85,surface:'metal'};
}

export function addM19Approach({T,root,L,box,beam,inst,mats,compact,light}){
 const p=plans(L.FLOORS),[a,b,c]=L.FLOORS,y=a.height;
 const line=(from,to,r=.12,material='steel')=>beam(from,to,r,material,'cyl');
 const sl=(x,y,z,w,h,d,m,rx=0,ry=0,rz=0)=>inst('box',m,x,y,z,w,h,d,rx,ry,rz);
 const lightSignal=(x,y,z,color,energy,range)=>light?.(x,y,z,color,energy,range),coals=[];
 const wreck=p.wrecks[1],effects=createLocalAtmosphere(T,root,[
  {kind:'smoke',label:'Rail arraché · poussières',at:[a.x+7,y+.17,a.z-15],count:3,wind:[3.8,1.3],rise:2.9,size:2.2,range:70},
  {kind:'flame',label:'Capot en feu',at:[wreck.x,y+.94,wreck.z-1.10],count:3,rise:1.04,size:1.5,range:38},
  {kind:'smoke',label:'Résidu noir sur la ligne de front',at:[wreck.x,y+1.23,wreck.z-1.10],count:4,wind:[3.2,1.1],rise:5.7,size:2.4,range:78},
 ],{low:compact});
 // The near viaduct loses its last span above the chasm. Exposed bars have
 // bent ends, with discontinuity in deck, ballast and rail rather than a clean cut.
 for(const v of p.viaduct){
  box(v.x,y+.43,v.z,2.1,.86,2.4,'concrete');box(v.x,y+v.h*.5,v.z,1.56,v.h,1.83,'concrete');
  box(v.x,y+v.h-.24,v.z,2.07,.42,2.25,'dark');
  for(const sx of [-1,1])line([v.x+sx*.75,y+.59,v.z+.98],[v.x+sx*.75,y+v.h-.49,v.z+.98],.093,'rust');
  for(let i=0;i<3;i++) inst('rock','concrete',v.x-.83+i*.67,y+v.h-.39,v.z+.92,.19,.28,.16,.1,i*.7,0);
 }
 function railbed(x0,x1,z,level){
  const mid=(x0+x1)/2,w=x1-x0;
  box(mid,level-.30,z,w,.52,3.28,'concrete');
  box(mid,level-.055,z,w,.19,2.04,'rock');
  for(const sz of [-.61,.61]){
   box(mid,level+.17,z+sz,w,.16,.095,'rust');
   box(mid,level+.26,z+sz,w,.05,.106,'steel');
  }
  for(let x=x0;x<x1-.31;x+=compact?1.13:.77)box(x+.28,level+.084,z,.19,.13,1.84,'dark');
 }
 railbed(a.x-20,a.x+1.6,a.z-15,y+9.35);
 for(const [i,s] of [-1,1].entries()){
  line([a.x+1.45,y+9.56,a.z-15+s*.61],[a.x+4.0,y+8.8,a.z-15+s*.77],.086,'rust');
  line([a.x+4.0,y+8.8,a.z-15+s*.77],[a.x+5.05,y+7.61,a.z-15+s*.99],.082,'rust');
  for(let j=0;j<3;j++){
   const z=a.z-16.23+i*1.35+j*.21;
   line([a.x+1.3,y+9.14,z],[a.x+2.52,y+8.78-i*.29,z+.16],.065,'rust');
  }
 }
 for(const [j,x] of [1,5.5,10.5,15,19].entries()){
  const z=a.z-15+(j%2?1.35:-1.12);
  inst('rock','concrete',a.x+x,L.groundSample(a.x+x,z)+.26,z,1.15,.52,.78,.26,j*.71,.33);
 }
 // Rail car on the viaduct above the playable path; a grounded salvage car
 // offers real side access at the checkpoint. No fake windows across the aisle.
 for(const [i,w] of p.wagons.entries()){
  const high=!!w.broken;
  box(w.x,high?w.y+.05:w.y-.11,w.z,2.75,high?.27:.22,10.78,'dark');
  for(const sz of [-1,1]){
   const end=w.z+sz*5.23;
   box(w.x,w.y+1.33,end,2.72,2.55,.18,i===0?'rust':'dark');
   box(w.x,w.y+1.81,end+sz*.105,1.52,.62,.033,'glass');
   box(w.x,w.y+.19,end+sz*.17,2.16,.31,.22,'steel');
   box(w.x,w.y+.07,end+sz*.33,.34,.22,.28,'dark');
  }
  for(const sx of [-1,1]){
   sl(w.x+sx*1.12,w.y+2.58,w.z,.62,.15,10.78,'dark',0,0,sx*.32);
   if(high)for(const z of [-3.6,3.6])inst('cyl','dark',w.x+sx*.96,w.y-.13,w.z+z,.52,.22,.52,0,0,Math.PI/2);
  }
  if(high)for(const z of [-3.6,3.6])beam([w.x-1.23,w.y-.15,w.z+z],[w.x+1.23,w.y-.15,w.z+z],.18,'steel','cyl');
  box(w.x,w.y+2.70,w.z,1.95,.18,10.81,i===0?'rust':'steel');
  for(const s of [-1,1]){
   const x=w.x+s*1.31,cut=!high&&s>0;
   for(const u of cut?[-3.46,3.46]:[0]){
    const len=cut?3.62:10.72;
    box(x,w.y+.54,w.z+u,.17,1.00,len,i===0?'rust':'dark');
    box(x,w.y+2.36,w.z+u,.16,.40,len,'dark');
   }
   for(const u of [-4.3,-2.61,-.94,.94,2.61,4.3]){
    if(cut&&Math.abs(u)<1.9)continue;
    box(x,w.y+1.61,w.z+u,.15,1.50,.12,'steel');
    box(x-s*.025,w.y+1.57,w.z+u+.42,.052,.60,.68,'glass');
   }
   for(const u of cut?[-3.46,3.46]:[0]){
    box(x+s*.092,w.y+1.05,w.z+u,.032,.066,cut?3.62:10.72,'redPaint');
   }
  }
  if(!high){
   for(const u of [-1.52,1.52]) {
    line([w.x+1.43,w.y,w.z+u],[w.x+1.43,w.y+2.28,w.z+u],.11,'steel');
    box(w.x+1.1,w.y+2.33,w.z+u,.51,.084,.085,'warm');
   }
   box(w.x+1.49,w.y-.118,w.z,.38,.224,2.6,'grate');
  }
 }
 // Fissures sewn to the actual triangulated ground. Only fine reflectance strips,
 // not opaque black planes; loose spalls stay on the edge, off locomotion lines.
 for(let i=0;i<(compact?9:17);i++){
  const x=a.x-17+i*2.39,z=a.z+7+(i%4)*1.23;
  const pts=Array.from({length:4},(_,j)=>{
   const u=x+j*.49,v=z+Math.sin(j*1.4+i)*.44;
   return [u,L.groundSample(u,v)+.061,v];
  });
  for(let j=1;j<pts.length;j++)beam(pts[j-1],pts[j],.041,'dark');
 }
 // Battlefield: open, wedge-shaped breached shelters guarded by a low revetment.
 for(const [i,v] of p.bunkers.entries()){
  const {x,z,s}=v;
  box(x,y+1.28,z-s*3.1,5.9,2.56,.68,'concrete');
  box(x-2.65,y+1.28,z,.68,2.56,6.2,'concrete');
  box(x+2.65,y+1.28,z-s,.68,2.56,4.2,'concrete');
  box(x,y+2.70,z-s*1.35,5.9,.36,3.5,'concrete');
  sl(x+.93,y+2.48,z+s*.53,2.0,.37,1.05,'concrete',s*.34,0,-.18);
  for(let j=0;j<5;j++){
   const u=x-2.25+j*.84;
   line([u,y+2.63,z+s*.37],[u+.19,y+2.36,z+s*.98],.071,'rust');
  }
  for(const side of [-1,1]){
   box(x+side*1.74,y+.38,z+s*3.7,.48,.76,2.7,'concrete');
   box(x+side*1.74,y+.78,z+s*3.7,.63,.094,2.76,'grate');
   for(const o of [-1,1])box(x+side*1.74,y+.60,z+s*3.7+o*1.02,.57,.10,.41,'rust');
  }
  box(x,y+2.44,z-s*1.84,.93,.079,.13,i?'warm':'blue');
  lightSignal(x,y+2.27,z-s*1.84,i?0xf9a560:0x58aada,12,8);
 }
 for(const [i,v] of p.wrecks.entries()){
  const bdy=i===2?'redPaint':'rust';
  box(v.x,y+.50,v.z,2.2,.65,3.7,'dark');
  sl(v.x,y+.91,v.z-1.03,1.98,.22,1.43,bdy,.16,0,0);
  sl(v.x,y+.97,v.z+1.08,1.95,.22,1.39,bdy,-.17,0,.065);
  box(v.x,y+1.35,v.z-.14,1.83,.21,1.46,bdy);
  for(const s of [-1,1]){
   line([v.x+s*.88,y+.86,v.z+.58],[v.x+s*.83,y+1.35,v.z+.53],.12,'rust');
   line([v.x+s*.92,y+.84,v.z-.92],[v.x+s*.83,y+1.35,v.z-.68],.12,'rust');
   sl(v.x+s*.91,y+1.065,v.z-.12,.084,.34,1.02,'glass',0,0,-s*.10);
   for(const u of [-1.25,1.25]){
    inst('cyl','rubber',v.x+s*.92,y+.43,v.z+u,.93,.43,.93,0,0,Math.PI/2);
    inst('cyl','steel',v.x+s*1.145,y+.43,v.z+u,.52,.051,.52,0,0,Math.PI/2);
   }
   box(v.x+s*.63,y+.66,v.z+1.865,.34,.125,.11,'redPaint');
  }
  if(i===1){const l=lightSignal(v.x,y+.98,v.z-1.10,0xf36c38,17,10);if(l)coals.push(l);}
 }
 // Checkpoint with neck-and-cap sequencing, cable catenaries and articulated
 // floodlight heads. The Alpha console releases the motorized gate into
 // its own overhead guide bay; collision ownership remains in the mission.
 for(const [i,v] of p.towers.entries()){
  const {x,z}=v;
  box(x,y+.31,z,2.4,.62,2.6,'concrete');box(x,y+2.95,z,1.62,5.45,1.78,'concrete');
  for(const s of [-1,1])line([x+s*1.10,y+.55,z],[x+s*.82,y+5.66,z],.18,'dark');
  box(x,y+5.67,z,3.20,.31,3.30,'dark');
  sl(x,y+5.95,z,2.98,.49,3.01,'steel',0,0,.035);
  box(x,y+6.53,z,2.9,1.03,3.03,'dark');
  for(const v of [-1,0,1]){
   box(x-1.48,y+6.50,z+v*.83,.060,.63,.65,'glass');
   box(x-1.528,y+6.17,z+v*.83,.069,.076,.75,'blue');
  }
  sl(x,y+7.27,z,3.24,.25,3.33,'concrete',0,0,.054);
  line([x+.83,y+7.24,z+.76],[x+.83,y+8.63,z+.76],.087,'steel');
  box(x+.83,y+8.67,z+.76,.16,.14,.16,'pink');
  lightSignal(x-1.66,y+6.44,z,i?0x569bd3:0x90d8ff,16,12);
 }
 const {x,z}=p.gate;
 for(const s of [-1,1]){
  const v=z+s*5.4;
  box(x,y+.25,v,1.66,.50,1.50,'concrete');
  box(x,y+3.0,v,1.37,5.65,1.28,'dark');
  box(x-.71,y+3.05,v,.13,5.53,.32,'steel');
  box(x-.80,y+3.68,v,.08,2.09,.115,'blue');
  line([x+.42,y+.6,v+s*.61],[x+.42,y+5.68,v+s*.61],.15,'rust');
 }
 // Deep overhead guide bay, side rails and a mass of fitted slats.
 box(x,y+9.36,z,1.66,.47,12.25,'dark');
 for(const s of [-1,1]){
  const v=z+s*4.97;
  box(x,y+5.25,v,.78,8.35,.24,'steel');
  box(x,y+8.49,z+s*2.50,.98,1.20,4.88,'dark');
  line([x-.40,y+5.62,v],[x-.40,y+9.12,v],.10,'rust');
  for(let j=0;j<6;j++)box(x-.51,y+8.54,z+s*(.54+j*.72),.082,.37,.11,'steel');
 }
 const leaf=new T.Group();leaf.name='N19 / Porte ferroviaire Alpha / vantail';leaf.position.set(x,y,z);root.add(leaf);
 const leafAssembly=new Assembly(),part=(key,dim,p,ry=0,r=.014)=>{
  const geometry=r?bevelBox(...dim,r,1):new T.BoxGeometry(...dim);
  leafAssembly.add(geometry,mats[key],matrix(p,[0,ry,0]),false);geometry.dispose();
 };
 part('dark',[.72,4.72,9.3],[0,2.40,0],0,.045);
 for(let i=0;i<8;i++){
  const h=.40+i*.57;
  part(i===7?'rust':'steel',[.15,.42,8.98],[-.385,h,0],0,.035);
  part('dark',[.10,.046,8.69],[-.456,h-.24,0],0,0);
 }
 for(const s of [-1,1]){
  part('steel',[.83,4.72,.24],[0,2.36,s*4.53],0,.024);
  part('redPaint',[.031,.22,.71],[-.481,.45,s*4.01],s*.06,.009);
  part('warm',[.021,.067,.67],[-.485,2.62,s*4.02],0,.007);
 }
 leafAssembly.build(leaf);for(const q of leafAssembly.items)q.geometry.dispose();leafAssembly.items.length=0;
 let rise=0,wantsOpen=false;
 function update(t,dt,camera){
  if(Number.isFinite(t)){effects.update(t,camera);for(const l of coals)l.intensity=15+3*Math.sin(t*7.7)+2*Math.sin(t*13.9);}
  if(!Number.isFinite(dt)||dt<=0)return;
  rise=Math.max(0,Math.min(1,rise+(wantsOpen?1:-1)*dt*.94));
  leaf.position.y=y+5.08*rise*rise*(3-2*rise);
 }
 function markDone(id,on=true){if(id==='s2-1')wantsOpen=!!on;}

 for(const side of [-1,1]){
  let from=[x,y+6.42,z+side*5.4];
  for(let i=1;i<=8;i++){
   const t=i/8,to=[x-(x-p.towers[0].x)*t-.3*Math.sin(t*Math.PI),y+6.42+t*.95-.85*Math.sin(t*Math.PI),z+side*(5.4+t*10.4)];
   line(from,to,.115,'dark');from=to;
  }
 }
 return {markDone,update,gate:()=>({progress:rise,open:wantsOpen}),dispose(){effects.dispose();leaf.traverse(o=>{if(o.isMesh)o.geometry.dispose();});leaf.removeFromParent();},stats:{zones:3,viaductPiers:p.viaduct.length,brokenRailSpan:true,wagons:p.wagons.length,accessibleWagons:1,wrecks:p.wrecks.length,breachedBunkers:p.bunkers.length,watchTowers:p.towers.length,motorGate:true,airEffects:effects.stats(),collisionShapes:m19ApproachColliders(L.FLOORS).length}};
}
