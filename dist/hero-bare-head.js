import * as T from './vendor/three.webgpu.min.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {aTete,chargerTete,chaufferTete} from './hero-head.js';
// Tête nue des tenues 1 à 6 quand le joueur retire son casque (vue extérieure). Mêmes têtes que l'épilogue du chapitre 20
// (m20-disarm.js) : le portrait de GHJU, celui de ses vêtements civils, et la tête de LYLU. Téléchargées au premier retrait seulement.
const SPEECH=Object.freeze({ghju:2250932,lylu:2887248});
const headURL=id=>new URL('./assets/m20-epilogue/'+id+(id==='lylu'?'-epilogue-speech-v2.glb.gz':'-epilogue-speech.glb.gz'),import.meta.url),files=new Map();
function speechFile(id){
  if(!files.has(id))files.set(id,Promise.all([import('./vendor/s19-gltf-loader.js?v=20261124b'),
    fetchPinkBinary(headURL(id),{expectedBytes:SPEECH[id],valid:d=>d[0]===103&&d[1]===108&&d[2]===84&&d[3]===70})]).catch(error=>{files.delete(id);throw error;}));
  return files.get(id);
}
// Dès que le casque est retiré, même en FPS : la tête est déjà là au passage en 3P.
export const warmBareHead=id=>(aTete(id)?chaufferTete(id):id==='ghju'?import('./ghju-portrait.js'):speechFile('lylu')).catch(()=>null);
async function speechHead(id){
  const url=headURL(id),[{GLTFLoader},data]=await speechFile(id);
  const buffer=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);
  return (await new GLTFLoader().parseAsync(buffer,new URL('./',url).href)).scene;
}
export async function loadBareHead(id){
  if(aTete(id))try{return await chargerTete(id);}catch(error){if(typeof window!=='undefined')console.warn('Tête nue : modèle de secours',error);}
  if(id!=='ghju')return speechHead('lylu');
  try{return await (await import('./ghju-portrait.js')).portrait(T);}catch{return speechHead('ghju');}
}
// Le col de la tenue 6 monte plus haut que l'écharpe des autres : la tête est relevée d'autant, le col cache le cou (mètres).
export const COLLAR_LIFT=Object.freeze({ghju:.004,lylu:.010});
// Clignement des yeux : fermeture brève toutes les 4 à 5 secondes.
export const blinkAt=t=>Math.max(0,1-Math.abs((t%4.73)-2.5)/.105);

export function attachBareHead(model,id,{helmet,load=loadBareHead}={}){
  const head=model.actor.bone('Head'),mount=new T.Group();mount.name='Tête nue · '+id.toUpperCase();
  new T.Matrix4().fromArray(model.actor.data.bones[model.actor.bones.indexOf(head)].inverse).decompose(new T.Vector3(),mount.quaternion,new T.Vector3());
  head.add(mount);mount.visible=false;
  let wanted=false,pending=null,loaded=null,clock=0,seat=0,disposed=false;const eyes=[];
  // Le casque ne disparaît qu'une fois la tête prête : jamais de personnage sans tête.
  const fit=()=>{if(loaded)loaded.position.y=seat+(model.equipmentLevel>=6?COLLAR_LIFT[id]:0);};
  const sync=()=>{fit();const on=wanted&&!!loaded;mount.visible=on;helmet.setRemoved(on);};
  function start(){
    pending??=load(id).then(root=>{
      if(disposed){release(root);return false;}
      loaded=root;seat=root.position.y;root.rotation.y=Math.PI;
      root.traverse(o=>{o.layers.mask|=mount.layers.mask;if(!o.isMesh)return;o.castShadow=true;if(o.material.name==='Hair')o.material.alphaToCoverage=true;
        for(const key of ['eyeBlinkLeft','eyeBlinkRight']){const i=o.morphTargetDictionary?.[key];if(i!==undefined)eyes.push([o.morphTargetInfluences,i]);}});
      mount.add(root);sync();return true;
    }).catch(error=>{if(typeof window!=='undefined')console.warn('Tête nue non chargée',error);return false;});
    return pending;
  }
  const release=root=>root?.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();for(const m of [].concat(o.material)){for(const t of Object.values(m))if(t?.isTexture)t.dispose();m.dispose();}});
  return {mount,get visible(){return mount.visible;},get ready(){return pending||Promise.resolve(false);},
    set(on){if(wanted===!!on)return;wanted=!!on;if(wanted)void start();sync();},
    update(dt){if(!mount.visible)return;fit();clock+=Math.max(0,Math.min(.1,dt||0));const b=blinkAt(clock);for(const [influences,i] of eyes)influences[i]=b;},
    dispose(){disposed=true;mount.removeFromParent();release(loaded);loaded=null;}
  };
}
