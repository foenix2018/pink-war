import {memoryRoofPlan} from './m16-gallery-roof.js';

const solid=(id,x,z,w,d,y,h)=>Object.freeze({id,x,z,w,d,y,h});
export const MEMORY_BAYS=Object.freeze([
 {id:'gab',x:-53.77,z:-4.73,signZ:-7.51,side:-1},
 {id:'car',x:-36.23,z:-4.73,signZ:-7.51,side:1},
].map(Object.freeze));
export const MEMORY_WINDOW_WALLS=Object.freeze(['memory-n-1-1','memory-n-11']);
export const MEMORY_CROWN=Object.freeze(memoryRoofPlan({height:12,h:10,w:44,d:36,x:-45,z:0}).profile.map(Object.freeze));
export const MEMORY_CONNECTOR=Object.freeze([
 solid('cloison-ouest',-49.89,37.05,.60,37.95,12,4.46),
 solid('cloison-est',-40.11,37.05,.60,37.95,12,4.46),
 solid('couverture',-45,37.05,10.48,38.07,16.445,.45),
 ...[-1,1].map(s=>solid('joue-'+s,-45+s*4.85,56,.34,.65,12,4.44)),
 solid('linteau-medical',-45,56,9.82,.60,16.42,1.58),
]);
export const MEMORY_CHESTS=Object.freeze([[-60.9,-1.7],[-31.5,-8.7],[-57.35,-15.9],[-32.65,-15.9]].map(Object.freeze));
export const MEMORY_PILLARS=Object.freeze(MEMORY_BAYS.map(({x,side})=>x+side*4.12));
export function suppressMemoryDensity(p){
 return p.sector==='med-memory'||/^m16-dense-memory-(1|2|6|7|9|11)$/.test(p.id);
}
export const suppressMemorySignature=id=>/^m16-gallery-med-memory-|^m16-portal-memory($|-)/.test(id??'');
const hull=(id,kind,x,z,y,hx,hz,height,navPad=.09)=>({id,kind,x,z,y,hx,hz,height,navPad});
export function fullMemoryColliders(){
 return [
  ...MEMORY_CONNECTOR.map(p=>hull('m16-memory-'+p.id,'memory-link',p.x,p.z,p.y,p.w/2,p.d/2,p.h)),
  ...MEMORY_BAYS.flatMap(({id,x,z,signZ,side})=>[
   hull(id+'-memory-screen','écran de mémoire',x,signZ,13.83,1.83,.135,2.05),
   ...[-1,1].map(s=>hull(id+'-memory-leg-'+s,'memory-screen-base',x+s*1.73,signZ,12,.18,.21,1.85)),
   ...[-1,0,1].map(i=>hull(id+'-plinth-'+i,'memory-plinth',x,z+i*1.595,12,i===0?2.75:1.93,i===0?.81:.765,.282,.05)),
   hull(id+'-chair','memory-chair',x,z+.03,12.284,.68,.99,2.14),
   hull(id+'-console','memory-console',x+side*1.35,z+.23,12.37,.43,.236,1.19),
   hull(id+'-umbilical','memory-cable-foot',x+side*2.15,z-.95,12,.37,.38,.48),
  ]),
  ...MEMORY_CHESTS.map(([x,z],i)=>hull('m16-memory-chest-'+i,'memory-cabinet',x,z,12,.8,.455,.55)),
  ...MEMORY_PILLARS.map((x,i)=>hull('m16-memory-pier-'+i,'memory-pier',x,-15.92,12,.31,.445,10.06)),
 ];
}
export const MEMORY_VIEWS=Object.freeze([
 ['Salle des mémoires · les deux baies',[-45,14.14,8.72],[-45,15.29,-9.6]],
 ['Gabrielle · fauteuil, optiques et pupitre',[-48.2,13.81,-.55],[-54.14,14.25,-5.7]],
 ['Carla · verrière et pupitre',[-42.65,14.33,1.9],[-36.75,15.03,-7.2]],
 ['Galerie du quartier médical',[-45.31,13.83,48.6],[-44.9,14.84,20.0]],
]);
