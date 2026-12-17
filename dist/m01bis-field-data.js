import {OPENING_SITES,LEVEL1_ENCOUNTERS} from './campaign-level1.js';
import {ENCOUNTERS} from './m01-extension-layout.js';
import {canOccupy,FIELD_SECTORS} from './m01bis-world.js?v=continuite-1-guide-collisions-1-fptl-v66';
const classic=i=>LEVEL1_ENCOUNTERS[i].map(form=>({form}));
const groups={
 8:[...ENCOUNTERS.rue.units,...OPENING_SITES], 10:classic(0),12:classic(1),15:classic(2),
 18:ENCOUNTERS.route.units,19:ENCOUNTERS.parvis.units,20:ENCOUNTERS.galerie.units,25:ENCOUNTERS.serre.units
};
const slots={
 8:[[29,-39],[34,-41],[39,-44],[41,-38],[46,-43],[49,-40],[54,-46],[57,-42],[60,-38],[35,-43],[53,-38]],
 10:[[27,-54.9],[29,-54.9],[27,-56.5],[29,-56.5],[24,-59],[27,-59],[29,-59],[30,-61.7]],
 12:[[24,-80],[30,-80],[35,-84],[48,-84],[49,-87.5],[42,-90],[25,-87.5],[38,-84]],
 15:[[61,-90],[64,-88],[67,-90],[58,-84],[61,-81],[71,-81],[76,-77],[82,-84]],
 18:[[118.68,-79.1],[118.68,-74.7],[118.68,-71.65]],
 19:[[118.11,-65.91],[119.02,-65.67]],
 20:[[116,-62.2],[120,-58.1],[122,-56]],
 25:[[116,-35.4],[121,-29],[119,-22.7]]
};
export function fieldRoster(n){
 const src=groups[n],pts=slots[n];if(!src||src.length!==pts?.length)return [];
 const area=FIELD_SECTORS[n].bounds;
 return src.map((u,i)=>{
  const [x,z]=pts[i],r=n===19?.64:.84;
  if(x<=area.minX||x>=area.maxX||z<=area.minZ||z>=area.maxZ||!canOccupy(x,z,r,...Array(10).fill(true)))throw Error('Site de combat bloqué : '+n+'/'+i);
  return {...u,x,z};
 });
}
export const fieldStages=Object.freeze(Object.keys(groups).map(Number));
