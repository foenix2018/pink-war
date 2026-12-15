import {CAMPAIGN_PRESSURE} from '../dist/campaign-enemy-context.js';
import {CAMPAIGN_LOCAL_PATROLS} from '../dist/campaign-local-patrols.js';
import {fieldRoster,fieldStages} from '../dist/m01bis-field-data.js';
import {SCOUTS,BASTIONS} from '../dist/m19bis-front-combat.js';

const maps=['m01-extension-layout','m02-extension-layout','m03-reconstruction-layout','m04bis-layout','ligne9-layout','m06-layout','m07-layout','m08-layout','m09-layout','m10-layout','m11-layout','m12-layout','m13-layout','m14-layout','m15-layout','m16-layout','m17-layout','m18bis-campaign-layout','m19-layout','m20-layout'];
const fields=new Map(fieldStages.map(n=>['terrain-'+n,fieldRoster(n)]));
const asUnits=v=>v?.units??v??[];
const result=[];
for(const [i,name] of maps.entries()){
 const chapter=i+1,L=await import('../dist/'+name+'.js');
 const slots={...(L.ENCOUNTERS??L.reconstructionOpening.ENCOUNTERS),...Object.fromEntries(Object.entries(L.REINFORCEMENTS??{}).map(([k,v])=>['renfort-'+k,v]))};
 if(chapter===1)Object.assign(slots,Object.fromEntries(fields));
 if(chapter===19)slots['front-physique']=[...SCOUTS,...BASTIONS].map(x=>({...x,form:x.id.startsWith('rec04')?'probe':'bastion'}));
 if(chapter===2){
  // The market runtime is separate from the extension layout.
  const text=(await import('node:fs/promises')).readFile(new URL('../dist/m02bis-market-play.js',import.meta.url),'utf8');
  if(!(await text).includes('assignAuthoredRound'))throw Error('Missing market patrols');
 }
 const inventory=[];
 for(const [key,value] of Object.entries(slots))for(const actor of asUnits(value)){
  if(![actor.x,actor.z].every(Number.isFinite))throw Error(`N${chapter}: ${key}`);
  inventory.push({...actor,group:key});
 }
 const authored=CAMPAIGN_LOCAL_PATROLS[chapter]?.units??[];
 const routeCount=inventory.filter(x=>x.patrolRoute).length+authored.length;
 const forms=[...new Set(inventory.map(x=>x.form).filter(Boolean))].sort();
 result.push({chapter,layout:name,groups:Object.keys(slots).length,sites:inventory.length,routeCount,
  forms,pressure:CAMPAIGN_PRESSURE[chapter-1],additionalGeometry:chapter===2?'rondes de la rue du marché':chapter===19?'REC-04 et bastions du front':'',
  ...(!L.buildCollisions?{}:{placementCheck:'pour un parcours complet utiliser les tests de mission avec portes et planchers de chaque secteur'})});
}
console.log(JSON.stringify(result,null,2));
