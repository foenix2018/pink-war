// Plan V3 in the same world coordinates as the Blender refuge. North is -Z.
// The foyer and the archive desk are not part of any relocation.
export const APARTMENT_SALON=Object.freeze({
 tv:Object.freeze({x:2.741,y:0,z:-1.45,yaw:-Math.PI/2}),
 sofa:Object.freeze({id:'apartment-sofa',x:-2.22,z:-1.50,w:1.04,d:2.71,h:.97}),
 table:Object.freeze({id:'apartment-coffee-table',x:.10,z:-1.50,w:.82,d:1.41,h:.449})
});
const room=(id,name,x1,z1,x2,z2)=>Object.freeze({id,name,access:'interior',y:0,bounds:[x1,z1,x2,z2]});
export const APARTMENT_V3_ROOMS=Object.freeze([
 room('suite-ghju','Suite de GHJU',-10.75,-11.35,-4.55,-3.45),
 room('suite-lylu','Suite de LYLU',-10.75,-3.45,-4.55,4.45),
 room('gym','Gym des Passerelles',-10.75,4.45,-4.55,11.45),
 room('atelier','Atelier armement et améliorations',4.55,3.10,10.75,11.45),
 room('armurerie','Salle d’armes',4.55,-4.05,10.75,3.10),
 room('tenues','Salle des tenues',4.55,-11.35,10.75,-4.05),
 room('salon','Salon de l’appartement',-2.95,-4.52,2.95,1.9)
]);
const entry=(id,name,x,z,width=1.65)=>({id,name,axis:'x',x,z,width,y:0});
export const APARTMENT_V3_DOORS=Object.freeze([
 entry('suite-ghju','Suite GHJU',-4.55,-5.27),
 entry('suite-lylu','Suite LYLU',-4.55,2.43),
 entry('gym','Gym',-4.55,8.14,1.88),
 entry('atelier','Atelier nano',4.55,9.10,1.88),
 entry('armurerie','Salle d’armes',4.55,-.37),
 entry('tenues','Salle des tenues',4.55,-9.20)
]);
export const APARTMENT_V3_SUITE_DOORS=Object.freeze(APARTMENT_V3_ROOMS.slice(0,2).flatMap(({id,bounds})=>{
 const z=bounds[1];return [['bath','Salle de bain',3.08],['wc','Sanitaires',4.59],['dressing','Dressing',6.32]]
 // Three adjacent apertures only have narrow jambs; their panels retract into the lintel.
 .map(([key,title,dz])=>({...entry(id+'-'+key,title,-8.2,z+dz,1.40),retract:'up'}));
}));
export const ROOM_MOVES=Object.freeze({
 gym:{x:-15.3,z:1.55,sz:.87},
 atelier:{x:0,z:8.20,sz:1},
 armurerie:{x:15.30,z:.10,sz:.85},
 tenues:{x:15.30,z:-14.04,sz:.86},
 salon:{x:0,z:-2.50,sz:1}
});
// World coordinates shared by the action prompt and the visible exercise setup.
export const APARTMENT_GYM=Object.freeze({
 mat:Object.freeze({x:-9.40,z:5.76}),
 dumbbells:Object.freeze({x:-8.63,z:8.18}),
 monitor:Object.freeze({x:-8.01,y:1.75,z:4.584,yaw:0})
});
export function apartmentRoomLocal(id,p){
 const m=ROOM_MOVES[id];return m?{...p,x:p.x-m.x,z:(p.z-m.z)/m.sz}:p;
}
export function apartmentPoint(id,p){
 const m=ROOM_MOVES[id];return m?{...p,x:p.x+m.x,z:p.z*m.sz+m.z}:p;
}
export function attachRoomTransform(T,parent,object,id){
 const m=ROOM_MOVES[id],frame=new T.Group();frame.name='Implantation V3 / '+id;
 frame.position.set(m.x,0,m.z);frame.scale.z=m.sz;frame.add(object);parent.add(frame);return frame;
}
export const APARTMENT_V3_FLOORS=Object.freeze(APARTMENT_V3_ROOMS.flatMap(r=>{
 const [x,z,u,v]=r.bounds;
 if(r.id.startsWith('suite-'))return [
  {id:r.id,finish:'oak',x1:-8.2,z1:z,x2:u,z2:v,y:.022},
  {id:r.id+'-bain',finish:'tile',x1:x,z1:z+1.05,x2:-8.2,z2:z+5.33,y:.022},
  {id:r.id+'-dressing',finish:'oak',x1:x,z1:z+5.33,x2:-8.2,z2:v,y:.022}
 ];
 return [{id:r.id,finish:r.id==='gym'?'rubber':r.id==='salon'?'oak':'steel',x1:x,z1:z,x2:u,z2:v,y:.022}];
}));
export const isLegacyApartmentWall=id=>/^(séparation-(?:est|ouest)-|liaison-intérieure-(?:est|ouest)|linteau-(?:armurerie|tenues|atelier|gym)$)/.test(id||'');
const structural=new Set(['cloison de pièce','cloison haute','linteau de porte']);
const roomIds=new Set(['dortoir','bain','gym','atelier','armurerie','tenues','salon']);
const inPrivate=(x,z)=>Math.abs(x)<10.78&&z>=-11.40&&z<=11.41;
const oldWing=(x,z)=>x<0?(z< -5?'dortoir':z<3.2?'armurerie':'tenues'):(z< -5?'bain':z<3.2?'atelier':'gym');
const anchor=(id,name,action,x,z,room,radius=1.45)=>({id,name,action,x,z,y:0,elevation:0,room,radius});
export const APARTMENT_V3_STATIONS=Object.freeze(APARTMENT_V3_ROOMS.slice(0,2).flatMap(({id,bounds})=>{
 const who=id.endsWith('ghju')?'GHJU':'LYLU',z=bounds[1];
 return [
  {...anchor('rest-'+who.toLowerCase(),'Suite de '+who,'Se reposer',-6.62,z+5.55,id,1.42),hero:who.toLowerCase()},
  anchor('bath-'+who.toLowerCase(),'Salle de bain de '+who,'Utiliser la salle de bain',-8.94,z+3.04,id,1.28)
 ];
}));
const bounds=(b,x,z)=>x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3];
function buildWalls(){
 const ret=[{id:'support-tv-appartement',kind:'AEGIS / cloison intérieure V3',x:2.86,z:APARTMENT_SALON.tv.z,w:.22,d:2.37,y:0,h:3.26}];
 function part(id,axis,c,lo,hi,y=0,h=3.55){
  if(hi-lo<.005)return;
  ret.push({id:id+'-'+ret.length,kind:'AEGIS / cloison intérieure V3',x:axis==='x'?c:(lo+hi)/2,z:axis==='x'?(lo+hi)/2:c,w:axis==='x'?.22:hi-lo,d:axis==='x'?hi-lo:.22,y,h});
 }
 function split(id,axis,c,lo,hi,open=[]){
  let at=lo;
  for(const a of [...open].sort((a,b)=>a.z-b.z)){
   part(id,axis,c,at,a.z-a.width/2);
   part(id,axis,c,a.z-a.width/2,a.z+a.width/2,2.65,.90);
   at=a.z+a.width/2;
  }
  part(id,axis,c,at,hi);
 }
 for(const x of [-4.55,4.55])split('mur-aile','x',x,-11.35,11.73,APARTMENT_V3_DOORS.filter(d=>d.x===x));
 for(const z of [-3.45,4.45])part('mur-ouest','z',z,-10.90,-4.55);
 // Line the bedroom portion of the panoramic facade with a solid privacy wall.
 // LYLU already has a solid north partition separating the two suites.
 ret.push({id:'mur-nord-suite-ghju',kind:'AEGIS / cloison intérieure V3',x:-6.43,z:-11.25,w:3.54,d:.12,y:0,h:3.55});
 for(const z of [-4.05,3.10])part('mur-est','z',z,4.55,10.90);
 for(const r of APARTMENT_V3_ROOMS.slice(0,2)){
  const [x,z,,end]=r.bounds;
  split(r.id,'x',-8.20,z+1.04,end,APARTMENT_V3_SUITE_DOORS.filter(d=>d.id.startsWith(r.id+'-')));
  // Each room is reached separately; no access via the adjacent suite.
  for(const dz of [1.04,3.80,5.34])part(r.id,'z',z+dz,x,-8.20);
 }
 // Close the former service openings in the dividing party walls. No
 // exterior shortcut into either side of the private residence.
 for(const x of [-10.90,10.90])part('ancien-portail-rempli','x',x,-.85,1.75,0,2.65);
 return Object.freeze(ret.map(Object.freeze));
}
export const APARTMENT_V3_WALLS=buildWalls();
export const APARTMENT_V3_FIXTURES=Object.freeze(APARTMENT_V3_ROOMS.slice(0,2).flatMap(({id,bounds:[,z]})=>{
 const who=id.endsWith('ghju')?'ghju':'lylu';
 const headWall=who==='ghju'?-11.19:z+.11;
 return [
  // North is the top of the plan; pillows against the wall, feet toward the room.
  [who,'bed',-6.38,headWall+1.0695,1.65,2.14,.67],
  [who,'night',-7.54,headWall+.25,.44,.49,.59],
  [who,'night',-5.22,headWall+.25,.43,.49,.59],
  [who,'shower',-10.09,z+1.83,.98,1.28,1.95],
  [who,'vanity',-9.16,z+1.42,1.03,.47,.86],
  // The cistern is against the west wall (x=-10.75); the seat faces the doorway.
  [who,'wc',-10.33,z+4.59,.64,.84,.83,1],
  [who,'wardrobe',-10.39,z+6.53,.59,1.88,2.25],
  [who,'wardrobe',-9.70,z+7.61,.80,.42,2.25]
 ].map(([hero,kind,x,z,w,d,h,turn=0])=>Object.freeze({hero,kind,x,z,w,d,h,turn}));
}));
export function installApartmentV3(layout,{hero='ghju'}={}){
 if(layout.apartmentV3)return layout;
 layout.rooms=layout.rooms.filter(r=>!roomIds.has(r.id)).concat(APARTMENT_V3_ROOMS);
 layout.doors=layout.doors.filter(d=>!roomIds.has(d.id)).concat(APARTMENT_V3_DOORS,APARTMENT_V3_SUITE_DOORS);
 layout.stations=layout.stations.filter(s=>!['rest','bath'].includes(s.id)).map(s=>s.id==='gym-access'?{...s,x:-5.93,z:8.14}:s.id==='outfit-lockers'?{...s,x:8.42,z:-6.78}:{...apartmentPoint(s.room,s),...(s.face?{face:apartmentPoint(s.room,s.face)}:{})});
 layout.stations.push(...APARTMENT_V3_STATIONS.map(s=>({...s,actionId:s.id.startsWith('rest')?'rest':'bath'})));
 for(const type of ['rest','bath']){
  const s=APARTMENT_V3_STATIONS.find(k=>k.id===type+'-'+hero);
  layout.stations.push({...s,id:type,alias:true});
 }
 layout.stations.push(anchor('apartment-tv','Télévision du salon','Utiliser la télévision',1.15,-1.69,'salon',1.52));
 layout.colliders=layout.colliders.flatMap(c=>{
  if(isLegacyApartmentWall(c.id))return [];
  const y=c.y??0;
  if(y<-.03||y>3.64||!inPrivate(c.x,c.z))return [c];
  if(structural.has(c.kind)||c.kind==='mur carrelé de la salle de bain')return [];
  if(c.kind==='AEGIS / réserve des accessoires')return [{...c,x:10.35,z:-6.90,hz:1.75}];
  if(c.kind==='Gym rack haltères'){const q=apartmentPoint('gym',c);return [{...q,x:q.x-4.56,z:q.z,hz:c.hz*.87}];}
  if(c.kind==='Salon central')return [];
  if(Math.abs(c.x)<4.58)return [c];
  if(['Architecture','Toiture complète','limite de planque','Montant du sas AEGIS','baie panoramique'].includes(c.kind))return [c];
  const id=oldWing(c.x,c.z);
  if(id==='dortoir'||id==='bain')return [];
  return [{...apartmentPoint(id,c),hz:c.hz*(ROOM_MOVES[id]?.sz??1)}];
 });
 const {tv,sofa,table}=APARTMENT_SALON;
 layout.colliders.push(...[sofa,table].map(({w,d,h,...a})=>({...a,kind:'Salon V3',y:0,hx:w/2,hz:d/2,height:h})));
 // The anchored media shelf projects 32.5 cm from the wall at waist height.
 layout.colliders.push({id:'apartment-tv-shelf',kind:'Salon V3',x:tv.x-.1625,z:tv.z,y:.72,hx:.1625,hz:.63,height:.37});
 layout.colliders.push(...APARTMENT_V3_WALLS.map(({w,d,h,...a})=>({...a,hx:w/2,hz:d/2,height:h})));
 layout.colliders.push(...APARTMENT_V3_FIXTURES.map(({hero,kind,x,z,w,d,h,turn})=>({hero,kind:kind==='bed'?'Dortoir':'suite-'+kind,x,z,y:0,hx:(turn?d:w)/2,hz:(turn?w:d)/2,height:h})));
 layout.fitnessEquipment=layout.fitnessEquipment.map(e=>e.id==='dumbbells'||e.id==='mat'?{...e,...APARTMENT_GYM[e.id]}:apartmentPoint('gym',e));
 for(const family of ['outfits','weapons'])layout.showcase[family]=layout.showcase[family].map(a=>apartmentPoint(family==='outfits'?'tenues':a.x>0?'atelier':'armurerie',a));
 layout.apartmentV3=true;return layout;
}

const partitions=new Set(['Cloisons hautes','Béton sombre','Cadres anthracite','Métal brossé','Néon blanc','Toiture technique','Verre dépoli des portes','Acier patiné','Cuir et joints','Néon bleu','Néon rose']);
function assignment(p,ids,material){
 const x=ids.reduce((s,j)=>s+p.getX(j),0)/3,y=ids.reduce((s,j)=>s+p.getY(j),0)/3,z=ids.reduce((s,j)=>s+p.getZ(j),0)/3;
 const inside=(xmin,xmax,ymin,ymax,zmin,zmax)=>ids.every(j=>p.getX(j)>=xmin&&p.getX(j)<=xmax&&p.getY(j)>=ymin&&p.getY(j)<=ymax&&p.getZ(j)>=zmin&&p.getZ(j)<=zmax);
 // The Blender lower steel wall was left behind when its collider moved.
 // Retire that partition and the old frames, panels and portal stencils.
 if(partitions.has(material)&&ids.every(j=>Math.abs(Math.abs(p.getX(j))-4.55)<.332&&p.getY(j)>-.006&&p.getY(j)<4.87&&Math.abs(p.getZ(j))<11.49))return 'retire';
 if(partitions.has(material)&&ids.every(j=>Math.abs(Math.abs(p.getX(j))-2.95)<.105&&p.getY(j)>-.006&&p.getY(j)<4.87&&p.getZ(j)>-5.01&&p.getZ(j)<3.21))return 'retire';
 // The old outer-wall panels followed the room translation, landing on the
 // new wing thresholds. Their old supports no longer exist in those rooms.
 if(['Cadres anthracite','Acier patiné','Métal brossé'].includes(material)&&
  [-10.65,10.65].some(side=>[-7,5].some(zz=>inside(side-.12,side+.12,.49,2.01,zz-.62,zz+.62))))return 'retire';
 if(['Cadres anthracite','Néon blanc','Néon rose'].includes(material)&&inside(10.49,10.65,1.8,2.71,5.93,8.77))return 'retire';
 if(['Cadres anthracite','Néon blanc','Néon rose'].includes(material)&&inside(4.20,4.36,1.42,2.24,3.43,4.57))return 'retire';
 if(material==='Tissu rose'&&y<.12&&Math.abs(x)<1.86&&Math.abs(z+3.2)<1.86)return 'retire';
 // Only the old furniture and rug have these original salon bounds.
 if(!['Sol graphite','Néons de plafond','Cloisons hautes','Panorama Vesper'].includes(material)&&inside(-2.78,2.78,.0001,1.38,-1.01,3.01))return 'retire';
 if(y<.027||y>3.52||!inPrivate(x,z)||material==='Panorama Vesper'||material==='Sol graphite'||material==='Néons de plafond')return '';
 if(partitions.has(material)&&ids.every(j=>Math.abs(Math.abs(p.getX(j))-4.55)<.17))return 'retire';
 if(partitions.has(material)&&ids.every(j=>Math.abs(p.getZ(j)-3.2)<.17||Math.abs(p.getZ(j)+5)<.17)&&ids.every(j=>Math.abs(p.getX(j))<10.72))return 'retire';
 if(material==='Cloisons hautes'||material==='Toiture technique'||Math.abs(x)>10.59||Math.abs(z)>11.28)return '';
 if(Math.abs(x)>4.56){
  const spot=oldWing(x,z);
  if(spot==='gym'&&x>=9.59&&z>=6.16&&z<=9.16&&y<1.46)return 'gym-rack';
  return spot==='bain'||spot==='dortoir'?'retire':spot;
 }
 return '';
}
// Remap by triangle rather than whole material: the Blender batch can contain
// both a weapon rack and parts of the protected archive in the very same buffer.
export function redistributeApartmentMesh(T,primitives){
 let removed=0,moved=0;
 for(const {geometry:g,material} of primitives){
  const idx=g.index,p=g.attributes.position;if(!idx)continue;
  const chunks=new Map(),seq=[],sources=[];let changed=false;
  for(let i=0;i<idx.count;i+=3){
   const ids=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)],key=assignment(p,ids,material);
   sources.push(key);
   if(key==='retire'){removed++;changed=true;continue;}
   if(key){moved++;changed=true;}
   if(!chunks.has(key))chunks.set(key,new Map());
   const sub=chunks.get(key);
   for(const j of ids){if(!sub.has(j))sub.set(j,seq.length);if(sub.get(j)===seq.length)seq.push({key,j});}
  }
  if(!changed)continue;
  const index=[];
  for(let i=0;i<idx.count;i+=3){
   const ids=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)],key=sources[i/3];
   if(key!=='retire')for(const j of ids)index.push(chunks.get(key).get(j));
  }
  for(const [name,attr] of Object.entries(g.attributes)){
   const out=new attr.array.constructor(seq.length*attr.itemSize);
   for(let i=0;i<seq.length;i++){
    const {key,j}=seq[i],off=i*attr.itemSize;
    for(let k=0;k<attr.itemSize;k++)out[off+k]=attr.array[j*attr.itemSize+k];
    const m=key==='gym-rack'?{x:-19.86,z:1.55,sz:.87}:ROOM_MOVES[key];if(!m)continue;
    if(name==='position'){out[off]+=m.x;out[off+2]=out[off+2]*m.sz+m.z;}
    if(name==='normal'&&m.sz!==1){
     const x=out[off],y=out[off+1],z=out[off+2]/m.sz,l=Math.hypot(x,y,z)||1;
     out[off]=x/l;out[off+1]=y/l;out[off+2]=z/l;
    }
   }
   g.setAttribute(name,new T.BufferAttribute(out,attr.itemSize,attr.normalized));
  }
  g.setIndex(index);g.computeBoundingBox();g.computeBoundingSphere();
 }
 return {removed,moved};
}
