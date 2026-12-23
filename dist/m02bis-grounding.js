// Appuis au sol des personnages. Les ombres du mobilier et des murs sont calculées dans Blender avec la lumière du décor.
import {createContactShadows} from './contact-shadows.js';
import {shadowsEnabled} from './shadow-options.js';
import {SHADOW_REACH} from './shadow-reach-policy.js';
import {transitSurface} from './m02bis-transit.js?v=transit-1-sas-lateral-1';
const actorBudget=28;
export function m02GroundShadowSurface(x,z,maxY){
 const deck=transitSurface(x,z,0);
 if(deck!==null&&deck<=maxY){
  return deck;
 }
 // Trottoirs et quai du poste de soins : dalles posées presque à fleur de chaussée.
 return Math.abs(x)>7.7&&Math.abs(x)<13.4&&z<79.7&&z>-60.5&&maxY>=.02?.012:0;
}
export function m02BodyShadow(body){
 const x=body.x,z=body.z,y=body.elevation??0;
 if(![x,y,z].every(Number.isFinite)||body.hp<=0||body.pendingArrival||body.arrival?.active)return null;
 const surface=m02GroundShadowSurface(x,z,y+.11),gap=Math.max(0,y-surface);
 if(gap>.31)return null; // No tight footprint suspended beneath a jumping actor.
 let w=body.crouched?.78:.66,d=.67;
 if(body.elite){w*=1.24;d*=1.2;}
 if(['brute','bulwark'].includes(body.form)){w*=1.33;d*=1.28;}
 const pitchZ=(m02GroundShadowSurface(x,z+.20,y+.42)-m02GroundShadowSurface(x,z-.20,y+.42))/.40;
 if(surface>.10&&Math.abs(pitchZ)>.65)return null; // leave tread projection to the world shadow
 return {x,z,y:surface+.018,w,d};
}

export function createM02Grounding(T,scene){
 let actors=null,lastActor=-Infinity;
 function update(focus,enemies,time){
  if(!shadowsEnabled())return;
  actors??=createContactShadows(T,scene,actorBudget,{opacity:.44,name:'N2 · appuis au sol'});
  if(time<lastActor||time-lastActor>=.061||actors.mesh.count===0){
   lastActor=time;
   const near=[focus,...enemies].filter(b=>Math.hypot(b.x-focus.x,b.z-focus.z)<SHADOW_REACH+1);
   actors.update(near.map(m02BodyShadow).filter(Boolean));
  }
 }
 return {update,stats:()=>({actors:actors?.mesh.count??0,budget:actorBudget}),dispose(){actors?.dispose();}};
}
