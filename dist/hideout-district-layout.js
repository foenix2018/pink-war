// North is negative Z. The bridge/street is outside the private residence.
export const DISTRICT_ENTRIES=Object.freeze({
 home:{x:0,z:11.9,width:3.3},
 command:{x:-18.5,z:11.55,width:3.2},clinic:{x:18.5,z:11.55,width:3.2}
});
export const APARTMENT_WINGS=Object.freeze([
 {id:'armurerie',name:'Armurerie',axis:'x',x:-4.55,z:0,width:2.1},
 {id:'tenues',name:'Salle des tenues',axis:'x',x:-4.55,z:6.25,width:2.1},
 {id:'atelier',name:'Atelier nano et robots',axis:'x',x:4.55,z:1.25,width:2.1},
 {id:'gym',name:'Salle de sport',axis:'x',x:4.55,z:7.65,width:3.05}
].map(Object.freeze));
export function pathViaInteriorDoor(navigation,from,station){
 const door=APARTMENT_WINGS.find(d=>d.id===station?.room);
 if(!door||Math.abs(from.elevation??0)>.55||Math.abs(from.x)>=4.31||from.z>11.25||from.z< -4.65)return null;
 const side=Math.sign(door.x),a={x:door.x-side*.86,z:door.z,elevation:0},b={x:door.x+side*.86,z:door.z,elevation:0};
 const first=navigation.path(from,a),last=navigation.path(b,station);
 if(!first?.length||!last?.length||first.some(p=>Math.abs(p.x)>=4.50||p.z>=11.4)||!navigation.clear(a,b))return null;
 return [...first,b,...last];
}
export const STREET_BAYS=Object.freeze([
 {x:-23.0,z:11.55,w:3.58,tint:0xd08b4d},
 {x:-14.8,z:11.55,w:4.20,tint:0x669f9b},
 {x:-8.98,z:11.9,w:2.45,tint:0xab5482},
 {x:-5.85,z:11.9,w:2.02,tint:0x986475},
 {x: 5.85,z:11.9,w:2.02,tint:0x639697},
 {x: 8.96,z:11.9,w:2.44,tint:0x4c9f96},
 {x: 14.56,z:11.55,w:4.16,tint:0x587ca3},
 {x: 23.1,z:11.55,w:3.58,tint:0xa7a577}
].map(Object.freeze));
export function streetFrameMembers(){
 return Object.values(DISTRICT_ENTRIES).flatMap(d=>[-1,1].map(s=>({x:d.x+s*(d.width*.5+.12),z:d.z+.205,w:.22,d:.22,h:2.5})));
}
// Gym face of the solid atelier partition, east of its open passage.
export const GYM_ACTIVITY_WALL=Object.freeze({
 id:'liaison-intérieure-est-right',
 mount:Object.freeze({x:7.78,y:1.67,z:3.479,yaw:0}),
 approach:Object.freeze({x:6.95,z:4.45})
});
import {NOX_LAB} from './hideout-nox-lab-layout.js';
export const DISTRICT_PLACES=Object.freeze([
 {id:'quarter-street',name:'Rue des Passerelles',action:'Lire le plan de la rue',x:0,z:15.10,y:0,elevation:0,room:'district-street',radius:1.55,
  copy:'Côté ouest : transmissions et commandement. Côté est : ingénierie et clinique. Le sas central mène à l’appartement ; armurerie, tenues, atelier et gym se rejoignent depuis l’intérieur.'},
 {id:'quarter-command',name:'Commandement',action:'Consulter le poste',x:-18.5,z:-4.8,y:0,elevation:0,room:'aegis-command',radius:1.65,
  copy:'Le poste de veille rassemble les décisions de quartier. Les appartements ne donnent plus directement dans les locaux de service.'},
 {id:'gym-access',name:'Gym des Passerelles',action:'Consulter l’activité du gym',...GYM_ACTIVITY_WALL.approach,y:0,elevation:0,room:'gym',radius:1.55,
  copy:'Suivi des séances de GHJU et LYLU dans le gym AEGIS.'},
 {id:'quarter-clinic',name:'Clinique AEGIS',action:'Lire le panneau de la clinique',x:18.5,z:-4.9,y:0,elevation:0,room:'aegis-medical',radius:1.6,
  copy:'Trois postes de soins sont réservés aux habitants du refuge. Les salles techniques et l’appartement ont leurs propres accès.'},
 {id:NOX_LAB.station.id,name:NOX_LAB.station.name,action:NOX_LAB.station.action,x:NOX_LAB.station.x,z:NOX_LAB.station.z,y:0,elevation:0,room:NOX_LAB.room,radius:NOX_LAB.station.radius,
  copy:'Sur la table de fabrication, NOX-1 attend son assemblage : un bras en moins, une antenne à part, et beaucoup trop de choses à dire.'}
]);
export const DISTRICT_PUBLIC_ROOMS=Object.freeze(['aegis-command','aegis-intel','aegis-medical','aegis-engineering','district-street']);
export function wallAroundOpenings(left,right,openings){
 const spans=[];let x=left;
 for(const d of [...openings].sort((a,b)=>a.x-b.x)){
  const a=Math.max(left,d.x-d.width/2),b=Math.min(right,d.x+d.width/2);
  if(a>x)spans.push([x,a]);x=Math.max(x,b);
 }
 if(x<right)spans.push([x,right]);return spans;
}
const wingIds=new Set(APARTMENT_WINGS.map(p=>p.id));
const keepFrontMaterials=new Set(['Néon blanc','Tissu rose','Panorama Vesper']);
const oldPartitionMaterials=new Set(['Cloisons hautes','Béton sombre','Cadres anthracite','Métal brossé','Néon blanc','Acier patiné','Toiture technique','Verre dépoli des portes']);
export function removeObsoleteDistrictFaces(T,primitives){
 let removed=0;
 for(const p of primitives){
  if(keepFrontMaterials.has(p.material)&&!oldPartitionMaterials.has(p.material))continue;
  const g=p.geometry,a=g.attributes.position,idx=g.index;if(!idx)continue;
  const out=[];let changed=0;
  for(let i=0;i<idx.count;i+=3){
   const v=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)],x=v.map(j=>a.getX(j)),y=v.map(j=>a.getY(j)),z=v.map(j=>a.getZ(j));
   const side=x.every(n=>n>2.94)||x.every(n=>n< -2.94);
   const upperWall=side&&!keepFrontMaterials.has(p.material)&&x.every(n=>Math.abs(n)<11.28)&&z.every(n=>n>11.26&&n<11.77)&&y.every(n=>n>-.022&&n<3.70);
   const divider=oldPartitionMaterials.has(p.material)&&(x.every(n=>n>4.44&&n<10.98)||x.every(n=>n< -4.44&&n> -10.98))&&z.every(n=>Math.abs(n-3.2)<.18)&&y.every(n=>n>-.02&&n<3.68);
   const innerWing=oldPartitionMaterials.has(p.material)&&x.every(n=>Math.abs(Math.abs(n)-4.55)<.172)&&
    x.every(n=>Math.sign(n)===Math.sign(x[0]))&&z.every(n=>n>=-5.01&&n<11.77)&&y.every(n=>n>-.022&&n<3.72);
   const oldPortalStencil=p.material==='Néon blanc'&&x.every(n=>n>4.20&&n<4.39)&&
    y.every(n=>n>2.42&&n<2.66)&&APARTMENT_WINGS.filter(d=>d.x>0).some(d=>z.every(n=>Math.abs(n-d.z)<d.width*.52));
   if(upperWall||divider||innerWing||oldPortalStencil)changed++;else out.push(...v);
  }
  if(changed){g.setIndex(new T.BufferAttribute(a.count>65535?new Uint32Array(out):new Uint16Array(out),1));removed+=changed;}
 }
 return removed;
}
export function normalizeDistrictPlan(layout){
 layout.doors=layout.doors.filter(d=>!wingIds.has(d.id)).concat(APARTMENT_WINGS.map(d=>({...d})));
 layout.colliders=layout.colliders.filter(c=>{
  const y=c.y||0;
  if(y!==0&&y!==1.15&&y<1.18)return true;
  const front=['Architecture','Toiture complète'].includes(c.kind)&&Math.abs(c.z-11.5)<.055&&Math.abs(c.x)>2.94&&Math.abs(c.x)<10.9;
  const divider=['cloison de pièce','cloison haute','linteau de porte'].includes(c.kind)&&Math.abs(c.z-3.2)<.07&&c.hz<.14&&Math.abs(c.x)>=4.49&&Math.abs(c.x)<10.9&&c.hx>1;
  const innerWing=['cloison de pièce','cloison haute','linteau de porte'].includes(c.kind)&&
   Math.abs(Math.abs(c.x)-4.55)<.03&&c.hx<.15&&c.z-c.hz>=-5.03;
  return !front&&!divider&&!innerWing;
 });
 for(const room of layout.rooms)if(DISTRICT_PUBLIC_ROOMS.includes(room.id))room.access='public';
 for(const id of ['dortoir','bain','archives','salon','recharge']){
  const room=layout.rooms.find(r=>r.id===id);if(room)room.access='private';
 }
 for(const room of layout.rooms)if(wingIds.has(room.id))room.access='interior';
 layout.rooms.push({id:'district-street',name:'Rue des Passerelles',access:'public',y:0,bounds:[-26.75,12.12,26.75,16.75]});
 layout.stations.push(...DISTRICT_PLACES);
 // The decorative parts which project past the backing wall have their own
 // aligned solids. Their depth starts in the wall and stops at the visual nose.
 for(const b of STREET_BAYS)layout.colliders.push({kind:'AEGIS / devanture solidaire',x:b.x,z:b.z+.203,hx:b.w/2,hz:.152,y:0,height:2.13});
 for(const b of streetFrameMembers())layout.colliders.push({kind:'AEGIS / montant de sas',x:b.x,z:b.z,hx:b.w/2,hz:b.d/2,y:0,height:b.h});
 for(const x of [-11.16,11.16])layout.colliders.push({kind:'AEGIS / retour de façade',x,z:11.74,hx:.16,hz:.34,y:0,height:3.30});
 layout.quarterRevision=2;
}
