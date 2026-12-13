import {ASSAUT_FACADE,ASSAUT_PROPS} from './m16-assaut-plan.js?v=m16-assaut-3';
import {PERIMETER} from './m17-perimeter-data.js?v=vesper-remparts-1';

const m16Stages=Object.freeze(['arena','wave-b','tunnel','relay']);
export const M16_SENTRY_SITES=Object.freeze([
 {...ASSAUT_PROPS.find(p=>p.id==='barrage-ouest'), id:'assaut-sas',scale:.78, base:'ouest',rise:.16,
  range:22,yaw:.41,stages:m16Stages,salvage:[97.8,-58.8]},
 {...ASSAUT_FACADE.find(p=>p.id==='belvedere-toit'), id:'assaut-belvedere',scale:.92,base:'toit',rise:.18,
  range:30,yaw:-.58,stages:m16Stages,salvage:[124.6,-77.2]},
].map(p=>Object.freeze({...p,y:p.y+p.h+p.rise+(p.base==='ouest'?.044:0),floor:p.y+p.h+(p.base==='ouest'?.044:0)})));

export function m17SentrySites(floor){
 const picks=[['ouest',139,Math.PI*.5,['s0-0','s0-1','s1-0','s1-1']],
              ['sud',74,0,['s5-0','s5-1','arena','wave-b','s6-2']]];
 return picks.map(([section,axis,yaw,stages])=>{
  const p=PERIMETER.find(row=>row.key===section).colliders.find(q=>q.kind.startsWith('Tour')&&(section==='ouest'?q.z:q.x)===axis);
  // art/m17/perimeter.py: pitched zinc roof has its actual ridge at +17.92,
  // well above the pedestrian collider; anchor the saddle on both slopes.
  return Object.freeze({id:'rempart-'+section,x:p.x,z:p.z,y:floor+18.19,floor:floor+17.92,
   scale:1.16,base:'ridge',range:49,section,yaw,stages,ally:true});
 });
}
