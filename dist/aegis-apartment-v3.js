import {legacyWorkshopChairPoint,legacyWorkshopBenchPoint,legacyWorkshopWallPoint,isWorkshopWallCollider,isMainWorkshopBenchCollider,workshopBenchPoint,WORKSHOP_CHAIR,WORKSHOP_APPROACH,WORKSHOP_ROBOT_APPROACH,WORKSHOP_WALL_SHIFT} from './aegis-workshop-placement.js';
// Plan V3 in the same world coordinates as the Blender refuge. North is -Z.
// The foyer and the archive desk are not part of any relocation.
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
 {...entry('suite-ghju','Suite GHJU',-4.55,-5.27),bedroom:true},
 {...entry('suite-lylu','Suite LYLU',-4.55,2.43),bedroom:true},
 entry('gym','Gym',-4.55,8.14,1.88),
 entry('atelier','Atelier nano',4.55,9.10,1.88),
 entry('armurerie','Salle d’armes',4.55,-.37),
 entry('tenues','Salle des tenues',4.55,-9.03,1.94)
]);
export const APARTMENT_V3_SUITE_DOORS=Object.freeze(APARTMENT_V3_ROOMS.slice(0,2).flatMap(({id,bounds})=>{
 const z=bounds[1];return [['bath','Salle de bain',3.08],['wc','Sanitaires',4.59],['dressing','Dressing',6.32]]
 // The leaves travel horizontally out of their own aperture. Pocket jambs
 // conceal the retracted material; never enter a neighboring opening.
 .map(([key,title,dz])=>({...entry(id+'-'+key,title,-8.2,z+dz,1.40),retract:'pocket',bedroom:true}));
}));
export const ROOM_MOVES=Object.freeze({
 gym:{x:-15.3,z:1.55,sz:.87},
 atelier:{x:0,z:8.20,sz:1},
 armurerie:{x:15.30,z:.10,sz:.85},
 tenues:{x:15.30,z:-14.04,sz:.86},
 salon:{x:0,z:-2.50,sz:1}
});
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
  {id:r.id+'-bain',finish:'bathTile',x1:x,z1:z+1.05,x2:-8.2,z2:z+5.33,y:.022},
  {id:r.id+'-dressing',finish:'oak',x1:x,z1:z+5.33,x2:-8.2,z2:v,y:.022}
 ];
 return [{id:r.id,finish:r.id==='gym'?'rubber':r.id==='salon'?'oak':'steel',x1:x,z1:z,x2:u,z2:v,y:.022}];
}));
// Curls : devant le rack, face au mur ouest.
export const GYM_DUMBBELLS=Object.freeze({x:-8.63,z:8.18});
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
// Continuous cross-wall behind the bed, tying into the west return and
// the hall wall. South-facing surface used by the bed and its wall fixtures.
export const GHJU_HEAD_WALL=Object.freeze({
 id:'mur-nord-suite-ghju',kind:'AEGIS / cloison intérieure V3',x:-6.375,z:-11.25,w:3.87,d:.12,y:0,h:3.55
});
export const GHJU_HEAD_WALL_FACE=GHJU_HEAD_WALL.z+GHJU_HEAD_WALL.d/2;

function buildWalls(){
 const ret=[{id:'support-tv-appartement',kind:'AEGIS / cloison intérieure V3',x:2.86,z:-1.45,w:.22,d:2.37,y:0,h:2.26}];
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
 ret.push(GHJU_HEAD_WALL);
 for(const z of [-4.05,3.10])part('mur-est','z',z,4.55,10.90);
 for(const r of APARTMENT_V3_ROOMS.slice(0,2)){
  const [x,z,,end]=r.bounds;
  split(r.id,'x',-8.20,r.id==='suite-ghju'?-11.31:z+1.04,end,APARTMENT_V3_SUITE_DOORS.filter(d=>d.id.startsWith(r.id+'-')));
  // Each room is reached separately; no access via the adjacent suite.
  for(const dz of [1.04,3.80,5.34])part(r.id,'z',z+dz,x,-8.47);
  // The short ends belong to the jambs, not to the open half of either
  // adjacent portal. Use the same dimensions for art and physics.
  // Bath/WC share a 0.11 m pier; the longer ends stop before the jamb face.
  const bathEnd=z+3.835;
  ret.push({id:r.id+'-jonction-bain',kind:'AEGIS / cloison intérieure V3',x:-8.35,z:bathEnd,w:.33,d:.10,y:0,h:3.55});
  for(const dz of [1.04,5.34])part(r.id,'z',z+dz,-8.49,-8.20);
 }
 // Close the former service openings in the dividing party walls. No
 // exterior shortcut into either side of the private residence.
 for(const x of [-10.90,10.90])part('ancien-portail-rempli','x',x,-.85,1.75,0,2.65);
 return Object.freeze(ret.map(Object.freeze));
}
export const APARTMENT_V3_WALLS=buildWalls();
export const APARTMENT_V3_FIXTURES=Object.freeze(APARTMENT_V3_ROOMS.slice(0,2).flatMap(({id,bounds:[,z]})=>{
 const who=id.endsWith('ghju')?'ghju':'lylu';
 const headWall=who==='ghju'?GHJU_HEAD_WALL_FACE:z+.11;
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
 layout.stations=layout.stations.filter(s=>!['rest','bath'].includes(s.id)).map(s=>s.id==='gym-access'?{...s,x:-5.93,z:8.14}:s.id==='outfit-lockers'?{...s,x:8.42,z:-6.78}:s.id==='outfits'?{...apartmentPoint(s.room,s),z:-8.32}:apartmentPoint(s.room,s));
 const workshop=layout.stations.find(s=>s.id==='workshop');if(workshop)Object.assign(workshop,WORKSHOP_APPROACH,{radius:1.55});
 const robots=layout.stations.find(s=>s.id==='robots');if(robots)Object.assign(robots,WORKSHOP_ROBOT_APPROACH);
 layout.stations.push(...APARTMENT_V3_STATIONS.map(s=>({...s,actionId:s.id.startsWith('rest')?'rest':'bath'})));
 for(const type of ['rest','bath']){
  const s=APARTMENT_V3_STATIONS.find(k=>k.id===type+'-'+hero);
  layout.stations.push({...s,id:type,alias:true});
 }
 layout.stations.push(anchor('apartment-tv','Télévision du salon','Utiliser la télévision',1.15,-1.69,'salon',1.52));
 layout.colliders=layout.colliders.flatMap(c=>{
  if(isLegacyApartmentWall(c.id)||c.kind==='siège d’atelier')return [];
  if(isMainWorkshopBenchCollider(c))return [workshopBenchPoint(c)];
  if(isWorkshopWallCollider(c))return [{...c,z:c.z+WORKSHOP_WALL_SHIFT}];
  const y=c.y??0;
  if(y<-.03||y>3.64||!inPrivate(c.x,c.z))return [c];
  if(structural.has(c.kind)||c.kind==='mur carrelé de la salle de bain')return [];
  if(c.kind==='tenue exposée'||c.kind==='Tenues de combat'&&c.z>3.20&&c.x< -4.55)return [];
  if(c.kind==='AEGIS / réserve des accessoires')return [{...c,x:10.35,z:-6.90,hz:1.75}];
  if(c.kind==='Gym rack haltères'){const q=apartmentPoint('gym',c);return [{...q,x:q.x-4.56,z:q.z,hz:c.hz*.87}];}
  if(c.kind==='Salon central')return [apartmentPoint('salon',c)];
  if(Math.abs(c.x)<4.58)return [c];
  if(['Architecture','Toiture complète','limite de planque','Montant du sas AEGIS','baie panoramique'].includes(c.kind))return [c];
  const id=oldWing(c.x,c.z);
  if(id==='dortoir'||id==='bain')return [];
  return [{...apartmentPoint(id,c),hz:c.hz*(ROOM_MOVES[id]?.sz??1)}];
 });
 layout.colliders.push({...WORKSHOP_CHAIR});
 layout.colliders.push(...APARTMENT_V3_WALLS.map(({w,d,h,...a})=>({...a,hx:w/2,hz:d/2,height:h})));
 layout.colliders.push(...APARTMENT_V3_FIXTURES.map(({hero,kind,x,z,w,d,h,turn})=>({hero,kind:kind==='bed'?'Dortoir':'suite-'+kind,x,z,y:0,hx:(turn?d:w)/2,hz:(turn?w:d)/2,height:h})));
 layout.fitnessEquipment=layout.fitnessEquipment.map(e=>e.id==='dumbbells'?{...e,...GYM_DUMBBELLS}:e.id==='mat'?{...e,x:-5.65,z:9.2}:apartmentPoint('gym',e));
 for(const family of ['outfits','weapons'])layout.showcase[family]=layout.showcase[family].map(a=>{const place=family==='weapons'&&a.index===8?workshopBenchPoint(a):apartmentPoint(family==='outfits'?'tenues':a.x>0?'atelier':'armurerie',a);return family==='outfits'?{...place,x:place.x+.28}:place;});
 for(const pos of layout.showcase.outfits){
  // The retired display rack was rectangular. Physical body now follows
  // the visible forge cylinder and the separate reservoir.
  layout.colliders.push({kind:'Capsule nano · '+pos.hero,x:pos.x,z:pos.z,y:0,hx:1.04,hz:1.04,height:3.132,shape:'disc'});
  layout.colliders.push({kind:'Réservoir nano · '+pos.hero,x:pos.x+.98,z:pos.z+.54,y:0,hx:.27,hz:.27,height:.59,shape:'disc'});
 }
 layout.apartmentV3=true;return layout;
}

const partitions=new Set(['Cloisons hautes','Béton sombre','Cadres anthracite','Métal brossé','Néon blanc','Toiture technique','Verre dépoli des portes']);
const keepJambSurfaces=new Set(['Sol graphite','Panorama Vesper','Néons de plafond']);
const retiredSalonRails=new Set(['Acier patiné','Cadres anthracite','Cloisons hautes']);
const retiredSalonBeams=new Set(['Néon rose','Néon blanc','Métal brossé','Cadres anthracite']);
function legacySalonDetail(p,ids,material){
 // Original enclosure, independent of the V3 TV support. These two planes
 // and their low black rails span the aisle on each side of the current sofas.
 if(retiredSalonRails.has(material)&&ids.every(j=>{
  const x=p.getX(j);return Math.sign(x)===Math.sign(p.getX(ids[0]))&&Math.abs(Math.abs(x)-2.95)<.105&&
   p.getZ(j)>-5.025&&p.getZ(j)<3.225&&p.getY(j)>-.015&&p.getY(j)<3.675;
 }))return true;
 // Leftover side strip of the former eastern doorway, deleted only
 // within its original housing envelope. The active panel is elsewhere.
 if(retiredSalonBeams.has(material)&&ids.every(j=>p.getX(j)>4.267&&p.getX(j)<4.378&&
   p.getZ(j)>.438&&p.getZ(j)<2.06&&p.getY(j)>2.595&&p.getY(j)<2.723))return true;
 // The tips of the old east-side grille beams protrude through the new
 // hall face. Retire only the spans that were physically anchored there.
 if(material==='Acier patiné'&&[-4.94,-4.06,2.82].some(z=>ids.every(j=>
   p.getX(j)>4.26&&p.getX(j)<10.74&&Math.abs(p.getZ(j)-z)<.128&&
   p.getY(j)>2.73&&p.getY(j)<2.85)))return true;
 // Flying pink crossbars and their casings at the rear/entry of the old room.
 return retiredSalonBeams.has(material)&&[-5,3.2].some(z=>ids.every(j=>
  Math.abs(p.getX(j))<4.64&&Math.abs(p.getZ(j)-z)<.242&&p.getY(j)>2.601&&p.getY(j)<2.751));
}

function assignment(p,ids,material){
 const x=ids.reduce((s,j)=>s+p.getX(j),0)/3,y=ids.reduce((s,j)=>s+p.getY(j),0)/3,z=ids.reduce((s,j)=>s+p.getZ(j),0)/3;
 if(legacySalonDetail(p,ids,material))return 'retire';
 if(!keepJambSurfaces.has(material)){
  if(ids.every(j=>legacyWorkshopChairPoint(p.getX(j),p.getY(j),p.getZ(j))))return 'retire';
  if(ids.every(j=>legacyWorkshopWallPoint(p.getX(j),p.getY(j),p.getZ(j))))return 'atelier-wall';
  if(ids.every(j=>legacyWorkshopBenchPoint(p.getX(j),p.getY(j),p.getZ(j))))return 'atelier-bench';
 }
 // Legacy upper partitions were segmented at door lintels. Their long end
 // faces survived the old 10.72m filter and crossed the V3 suit room at -5m
 // and the workshop/central passage at +3.2m without current colliders.
 if(material==='Cloisons hautes'&&[-5,3.2].some(at=>ids.every(j=>
   Math.abs(p.getX(j))<=10.77&&Math.abs(p.getZ(j)-at)<.102&&
   p.getY(j)>=1.13&&p.getY(j)<=3.68)))return 'retire';
 // Every triangle of the original rug moves as a single piece, including
 // the bevel and undersurface that the old centroid rule left behind.
 if(material==='Tissu rose'&&ids.every(j=>Math.abs(p.getX(j))<2.755&&
   p.getZ(j)>-1.007&&p.getZ(j)<3.007&&p.getY(j)>.005&&p.getY(j)<.049))return 'salon';

 // Legacy Blender partition at Z=-5: two large faces span to X=-10.75,
 // outside the old generic trim envelope. This left a floating wall at
 // head level, across the dressing and towards GHJU's entry.
 if(partitions.has(material)&&ids.every(j=>p.getX(j)>=-10.78&&p.getX(j)<=-4.42&&
   Math.abs(p.getZ(j)+5)<.104&&p.getY(j)>=1.13&&p.getY(j)<=3.69))return 'retire';
 // The matching metal/black foot rails show through the newer parquet.
 if((material==='Cadres anthracite'||material==='Acier patiné')&&ids.every(j=>
   p.getX(j)>=-10.78&&p.getX(j)<=-4.42&&Math.abs(p.getZ(j)+5)<.217&&
   p.getY(j)>=-.013&&p.getY(j)<.105))return 'retire';


 if(material==='Tissu rose'&&y<.12&&Math.abs(x)<1.86&&Math.abs(z+3.2)<1.86)return 'retire';
 // Retire the entire old side partition batch at its real X plane,
 // including the metal half-height parapets at y=0…1.15 and their trim.
 // Test all vertices; centroid-only selection leaves long plates through a new opening.
 if(!keepJambSurfaces.has(material)&&ids.every(j=>Math.sign(p.getX(j))===Math.sign(x)&&
   Math.abs(Math.abs(p.getX(j))-4.55)<.245&&Math.abs(p.getZ(j))<11.60&&p.getY(j)>-.015&&p.getY(j)<3.76))return 'retire';
 if(y<.027||y>3.52||!inPrivate(x,z)||material==='Panorama Vesper'||material==='Sol graphite'||material==='Néons de plafond')return '';
 if(partitions.has(material)&&ids.every(j=>Math.abs(p.getZ(j)-3.2)<.17||Math.abs(p.getZ(j)+5)<.17)&&ids.every(j=>Math.abs(p.getX(j))<10.72))return 'retire';
 if(material==='Cloisons hautes'||material==='Toiture technique'||Math.abs(x)>10.59||Math.abs(z)>11.28)return '';
 if(Math.abs(x)>4.56){
  const spot=oldWing(x,z);
  if(spot==='gym'&&x>=9.59&&z>=6.16&&z<=9.16&&y<1.46)return 'gym-rack';
  // The old two rectangular outfit cases overlap the replacement forges.
  // Leave the rest of the locker furniture and the cable runs outside this envelope.
  if(spot==='tenues'&&ids.every(j=>p.getX(j)>-10.50&&p.getX(j)<-4.60&&p.getY(j)>-.015&&p.getY(j)<3.19&&p.getZ(j)>3.10&&p.getZ(j)<5.90))return 'retire';
  // A wall-mounted plaque can be near the outer wall in the old room
  // and land across the new opening after relocation (notably the gym).
  const dest=APARTMENT_V3_DOORS.find(d=>d.id===spot),move=ROOM_MOVES[spot];
  if(dest&&move&&ids.every(j=>Math.abs(p.getX(j)+move.x-dest.x)<.235)){
   const zValues=ids.map(j=>p.getZ(j)*move.sz+move.z),yValues=ids.map(j=>p.getY(j));
   if(Math.min(...zValues)<dest.z+dest.width/2&&Math.max(...zValues)>dest.z-dest.width/2&&
      Math.min(...yValues)<2.64&&Math.max(...yValues)>.045)return 'retire';
  }
  return spot==='bain'||spot==='dortoir'?'retire':spot;
 }
 // Sofa, table and planted textile details only; keep the book and old docks.
 if(Math.abs(x)<3.12&&z>-.95&&z<2.94&&y<1.38)return 'salon';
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
    if(key==='atelier-bench'){
     if(name==='position'){
      const point=workshopBenchPoint({x:out[off],z:out[off+2]});out[off]=point.x;out[off+2]=point.z;
     }
     continue;
    }
    const m=key==='atelier-wall'?{x:0,z:WORKSHOP_WALL_SHIFT,sz:1}:key==='gym-rack'?{x:-19.86,z:1.55,sz:.87}:ROOM_MOVES[key];if(!m)continue;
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
