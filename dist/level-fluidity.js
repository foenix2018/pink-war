// Règle « fluidité » des niveaux (docs/FLUIDITE_NIVEAUX.md) : tout nouveau niveau passe par ce module.
// Il réunit ce qui fait gagner du GPU sans toucher au décor, aux matières ni à la lumière.
import {createCompatibleRenderer} from './renderer-policy.js';
import {frameDelta,simulationSlices} from './frame-timing.js';

// Le DOM n'est réécrit que s'il change : une écriture identique invalide quand même l'affichage.
export function writeAttr(el,name,value){const v=String(value);if(el&&el.getAttribute(name)!==v)el.setAttribute(name,v);}
export function writeText(el,value){const v=String(value);if(el&&el.textContent!==v)el.textContent=v;}
export function writeHidden(el,hidden){if(el&&el.hidden!==!!hidden)el.hidden=!!hidden;}

export async function createLevelFluidity({canvas,WebGPU,WebGL,profile,createRenderer=createCompatibleRenderer}){
  // Résolution adaptative (cadence mesurée) et vérification des shaders coupée : voir renderer-policy.js.
  const made=await createRenderer({canvas,WebGPU,WebGL,profile});
  let last=null;
  return {
    ...made,
    // Temps réel de l'image, borné : pas de ralenti quand l'affichage baisse, pas de saut au retour d'onglet.
    tick(now,xr=false){const elapsed=last===null?0:(now-last)/1000;last=now;return frameDelta(elapsed,xr);},
    // Pas de simulation courts : une image longue ne fait pas traverser un mur mince.
    slices:simulationSlices,
    // À appeler quand une salle ou un renfort est chargé, avant qu'il soit visible : ses shaders
    // se compilent sans figer le combat. `target` est la scène qui fournit lumières et brouillard.
    async prewarm(object,camera,target=object){
      const r=made.renderer;
      if(r.compileAsync)await r.compileAsync(object,camera,target);else r.compile?.(object,camera,target);
    },
  };
}
