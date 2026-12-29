// Adapt the packed V50 campaign's static navigation heightfield, not the
// obsolete niveau20.js. Keep the original module graph and packed geometry.
import {makeGardenNavigationRaster} from './m09-terrain-navigation.js';

export function patchM20Navigation(files){
 const name='m20-plan-reference.mjs',code=files[name];
 const importLine="import {automaticStage} from 'pw/campaign-zone-progression.js';";
 const anchor="export function createTraversal(){\n const h=(x,z,t,max=Infinity)=>Math.max(-65,...walkSurfaces(x,z).filter(a=>a.height<=max).map(a=>a.height));";
 const nav="navigation:{edge:-205,size:410,surface:h}";
 // Fail closed on an unfamiliar payload, and never modify other modules.
 if(typeof code!=='string'||[importLine,anchor,nav].some(a=>code.split(a).length!==2)||typeof files['world-collision.js']!=='string')throw Error('Convergence navigation : module inattendu');
 const source=makeGardenNavigationRaster.toString();
 const added=importLine+"\nimport {bodyOverlapsHeight,colliderYaw,footprintContains,solidCollider} from 'pw/world-collision.js';\n"+source;
 const patched=code.replace(importLine,added).replace(anchor,
  "const h=(x,z,t,max=Infinity)=>Math.max(-65,...walkSurfaces(x,z).filter(a=>a.height<=max).map(a=>a.height));\nconst navigationRaster=makeGardenNavigationRaster(h);\nexport function createTraversal(){")
  .replace(nav,"navigation:{edge:-205,size:410,surface:h,rasterizeSolid:navigationRaster}");
 return {...files,[name]:patched};
}
