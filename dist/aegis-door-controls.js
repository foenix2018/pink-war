import {createDoorReaderBank} from './aegis-door-reader-runtime.js?v=1';

// Jambs with physical controls. No controls on the travel-only range or
// mission doors: those continue to require their existing departure flow.
const jambs={dortoir:1,bain:1,armurerie:1,tenues:1,atelier:1,gym:1,'aegis-apartment':1,'aegis-resident-annex-link':1,'aegis-resident-annex-front':1};
export const doorPanelFrame=(d,face)=>{
 if(!Object.hasOwn(jambs,d.id))return null;
 const along=(d.width/2+.35)*jambs[d.id],y=d.y??0;
 if(d.axis==='x')return{x:d.x+.145*face,z:d.z+along,y,rx:face,rz:0,yaw:face*Math.PI/2};
 return{x:d.x+along,z:d.z+.145*face,y,rx:0,rz:face,yaw:face>0?0:Math.PI};
};

export function doorPanelTarget(doors,p,yaw){
 let best=null,score=Infinity;
 for(const d of doors){
  const face=Math.sign(d.axis==='x'?p.x-d.x:p.z-d.z)||1,f=doorPanelFrame(d,face);
  if(!f||Math.abs((p.elevation??0)-f.y)>.68)continue;
  const dx=f.x+f.rx*.09-p.x,dz=f.z+f.rz*.09-p.z,r=Math.hypot(dx,dz);
  // Same face, at arm's reach, and actually looking towards the control.
  if(r<.13||r>1.46||-(dx*Math.sin(yaw)+dz*Math.cos(yaw))/r<.77)continue;
  if(r<score){score=r;best={id:'door-panel:'+d.id,door:d.id,action:'Ouvrir · '+d.name};}
 }
 return best;
}

export function removeOldDoorControls(primitives,doors){
 let removed=0;
 for(const {material,geometry:g} of primitives){
  if(!g.index||!['Cadres anthracite','Néon bleu'].includes(material))continue;
  const p=g.attributes.position,i=g.index,keep=[];
  for(let n=0;n<i.count;n+=3){
   const q=[i.getX(n),i.getX(n+1),i.getX(n+2)];
   if(doors.some(d=>Object.hasOwn(jambs,d.id)&&q.every(j=>{
    const along=(d.axis==='x'?p.getZ(j)-d.z:p.getX(j)-d.x)-d.width/2-.16;
    const depth=d.axis==='x'?p.getX(j)-d.x:p.getZ(j)-d.z,y=p.getY(j)-(d.y??0);
    return Math.abs(along)<.1&&depth>.118&&depth<.225&&y>.99&&y<1.37;
   })))removed++;else keep.push(...q);
  }
  if(keep.length!==i.count)g.setIndex(keep);
 }
 return removed;
}

// A door's physical target, radius and approach are unchanged. Service
// consoles remain operated by the existing stand/mission station rather than
// adding a second gameplay action; they receive the same visible housing.
export function createDoorPanelArt(T,doors,{low=false}={}){
 const phase=d=>d.open>.985?2:d.open>.015||d.hold>0?1:0,frames=[];
 for(const d of doors){
  for(const face of [-1,1]){
   const f=doorPanelFrame(d,face);if(!f)continue;
   frames.push({...f,toward:(d.axis==='x'?face:-face)*jambs[d.id],phase:()=>phase(d)});
  }
  if(['aegis-range','aegis-mission'].includes(d.id))frames.push({x:d.x+d.width*.50+.34,y:d.y,z:d.z+.204,yaw:0,toward:1,phase:()=>phase(d)});
 }
 const bank=createDoorReaderBank(T,frames,{low,title:'ACCÈS LOCAL'});bank.root.name='AEGIS / commandes locales câblées Blender';return bank;
}
