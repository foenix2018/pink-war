// North is negative Z. The bridge/street is outside the private residence.
export const DISTRICT_ENTRIES=Object.freeze({
 home:{x:0,z:11.9,width:3.3},
 outfit:{x:-5.85,z:11.9,width:2.15},gym:{x:5.85,z:11.9,width:2.15},
 command:{x:-18.5,z:11.55,width:3.2},clinic:{x:18.5,z:11.55,width:3.2}
});
const [cl,cr]=[DISTRICT_ENTRIES.outfit,DISTRICT_ENTRIES.gym];
export const DISTRICT_PLACES=Object.freeze([
 {id:'quarter-street',name:'Rue des Passerelles',action:'Lire le plan de la rue',x:0,z:15.10,y:0,elevation:0,room:'district-street',radius:1.55,
  copy:'Côté ouest : équipement, commandement et transmissions. Côté est : gym, atelier des robots, ingénierie et clinique. La porte centrale mène à l’appartement.'},
 {id:'quarter-command',name:'Commandement',action:'Consulter le poste',x:-18.5,z:-4.8,y:0,elevation:0,room:'aegis-command',radius:1.65,
  copy:'Le poste de veille rassemble les décisions de quartier. Les appartements ne donnent plus directement dans les locaux de service.'},
 {id:'gym-access',name:'Gym des Passerelles',action:'Voir les appareils du gym',x:5.48,z:8.4,y:0,elevation:0,room:'gym',radius:1.55,
  copy:'Rack à squat, haltères et rameur. En tenue civile, approche un appareil pour lancer sa série.'},
 {id:'quarter-clinic',name:'Clinique AEGIS',action:'Lire le panneau de la clinique',x:18.5,z:-4.9,y:0,elevation:0,room:'aegis-medical',radius:1.6,
  copy:'Trois postes de soins sont réservés aux habitants du refuge. Les salles techniques et l’appartement ont leurs propres accès.'}
]);
export const DISTRICT_PUBLIC_ROOMS=Object.freeze(['armurerie','tenues','atelier','gym','aegis-command','aegis-intel','aegis-medical','aegis-engineering','district-street']);
export function wallAroundOpenings(left,right,openings){
 const spans=[];let x=left;
 for(const d of [...openings].sort((a,b)=>a.x-b.x)){
  const a=Math.max(left,d.x-d.width/2),b=Math.min(right,d.x+d.width/2);
  if(a>x)spans.push([x,a]);x=Math.max(x,b);
 }
 if(x<right)spans.push([x,right]);return spans;
}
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
   if(upperWall||divider)changed++;else out.push(...v);
  }
  if(changed){g.setIndex(new T.BufferAttribute(a.count>65535?new Uint32Array(out):new Uint16Array(out),1));removed+=changed;}
 }
 return removed;
}
export function normalizeDistrictPlan(layout){
 layout.doors=layout.doors.filter(d=>!['armurerie','tenues'].includes(d.id));
 layout.colliders=layout.colliders.filter(c=>{
  const y=c.y||0;
  if(y!==0&&y!==1.15&&y<1.18)return true;
  const front=['Architecture','Toiture complète'].includes(c.kind)&&Math.abs(c.z-11.5)<.055&&Math.abs(c.x)>2.94&&Math.abs(c.x)<10.9;
  const divider=['cloison de pièce','cloison haute','linteau de porte'].includes(c.kind)&&Math.abs(c.z-3.2)<.07&&c.hz<.14&&Math.abs(c.x)>=4.49&&Math.abs(c.x)<10.9&&c.hx>1;
  return !front&&!divider;
 });
 for(const room of layout.rooms)if(DISTRICT_PUBLIC_ROOMS.includes(room.id))room.access='public';
 for(const id of ['dortoir','bain','archives','salon','recharge']){
  const room=layout.rooms.find(r=>r.id===id);if(room)room.access='private';
 }
 layout.rooms.push({id:'district-street',name:'Rue des Passerelles',access:'public',y:0,bounds:[-26.75,12.12,26.75,16.75]});
 layout.stations.push(...DISTRICT_PLACES);
 layout.quarterRevision=1;
}
export const INNER_PUBLIC_ENTRIES=Object.freeze([cl,cr]);
