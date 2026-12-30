import {rdPoint} from './aegis-rd-layout.js?v=rd5-z2-zones-abc-rd-work';
import {appendMissionQuality} from './mission-quality.js';
// Le véritable pupitre AEGIS extrait sous Blender, distinct des commandes du sas et hangar.
export const SHAHEEN_CONSOLE=Object.freeze({localX:-4.15,localZ:46.5});
const q=rdPoint(-3.35,46.50),c=rdPoint(SHAHEEN_CONSOLE.localX,SHAHEEN_CONSOLE.localZ);
export const SHAHEEN_STATION=Object.freeze({id:'rd-shaheen',room:'rd-grotte',name:'Pupitre Shaheen',action:'Essai Shaheen',...q,radius:1.35});
export const SHAHEEN_ARRIVEE=Object.freeze({x:q.x,z:q.z,elevation:q.y,yaw:Math.atan2(q.x-c.x,q.z-c.z)});
// Borne réelle local x [-.185,.196], z [-.175,.175], y [0,1.56].
export const SHAHEEN_CONSOLE_COLLIDER=Object.freeze({id:'rd-shaheen-pupitre',kind:'rd-console',...rdPoint(SHAHEEN_CONSOLE.localX+.0055,SHAHEEN_CONSOLE.localZ),hx:.1751,hz:.1906,height:1.56,mantle:false,traversalFloor:true});
const heroOf=id=>id==='lylu'?'lylu':'ghju';export const shaheenSuit=s=>/^[1-7]$/.test(String(s??''))?String(s):'civil';
const rendererPref=(q,renderer)=>{if(renderer==='webgl'||renderer==='webgpu')q.set('renderer',renderer);return q;};
export function shaheenEssaiURL({characterId,suit,quality,renderer}={}){return './shaheen-essai.html?'+appendMissionQuality(rendererPref(new URLSearchParams({character:heroOf(characterId),suit:shaheenSuit(suit),source:'refuge-shaheen'}),renderer),quality);}
export function shaheenRefugeReturnURL({characterId,suit,quality,renderer}={}){return './planque.html?'+appendMissionQuality(rendererPref(new URLSearchParams({character:heroOf(characterId),entrance:'rd',suit:shaheenSuit(suit),source:'refuge-shaheen'}),renderer),quality);}
export const isShaheenReturn=params=>params.get('source')==='refuge-shaheen'&&params.get('entrance')==='rd';
// Aucune URL ne peut équiper une tenue non acquise ou contourner la garde d'équipement.
export function shaheenReturnWorn(params,equipped,cycleOn,cycle){if(!isShaheenReturn(params))return null;const suit=shaheenSuit(params.get('suit'));return suit!=='civil'&&Number(suit)===Number(equipped)&&(!cycleOn||Number(cycle?.suit)===Number(equipped));}
export function nearShaheenStation(player){return !!player&&Math.abs((player.elevation??player.y??0)-SHAHEEN_STATION.y)<.48&&Math.hypot(player.x-SHAHEEN_STATION.x,player.z-SHAHEEN_STATION.z)<SHAHEEN_STATION.radius;}
export function shaheenStationModel(onLaunch){return {title:SHAHEEN_STATION.name,kicker:'AEGIS · ZONE B / HANGAR SHAHEEN',body:['Essai de pilotage dans la vallée. Retrouve ta tenue et ton personnage au retour devant ce pupitre. Aucun effet sur la progression de campagne.'],buttons:[{id:'shaheen-essai',label:'Essai Shaheen',sub:'Accéder au banc d’essai de la vallée',onSelect:onLaunch}]};}
export function installShaheenStation(wing,asset,craftPresent){if(!asset||!craftPresent)return null;asset.name='AEGIS / Pupitre SHAHEEN';asset.position.set(SHAHEEN_CONSOLE.localX,0,SHAHEEN_CONSOLE.localZ);asset.userData.toujoursVu=true;asset.traverse(o=>{if(o.isMesh){o.castShadow=false;o.userData.noWorldShadow=true;}});wing.add(asset);return{root:asset,install(layout){if(!layout.stations.some(p=>p.id===SHAHEEN_STATION.id))layout.stations.push({...SHAHEEN_STATION});if(!layout.colliders.some(p=>p.id===SHAHEEN_CONSOLE_COLLIDER.id))layout.colliders.push({...SHAHEEN_CONSOLE_COLLIDER});},snapshot:()=>({ready:true,station:SHAHEEN_STATION.id,position:asset.position.toArray()})};}
