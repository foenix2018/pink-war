import {chargerBaie,chargerChasseur,garerChasseur} from './shaheen-c-hangar.js?v=1';
import {compressValleyMaps} from './vallee-astc.mjs?v=1';
// Same existing B-wing Blender geometry as the refuge, no second renderer.
import {readBlenderAsset,fetchGoeland} from './goeland.js?v=1';
import {installHangarGoeland} from './goeland-hangar.js?v=grand-hall-1';
import {loadT01} from './aegis-t01.js?v=grand-hall-1';
import {RD_HANGAR,RD_HANGAR_OUTER} from './aegis-rd-layout.js?v=rd7-b03';
import {VALLEY_GATE} from './hangar-drive-physics.js?v=grand-hall-2';
import {loadValleySky,applyValleySky} from './refuge-valley-view.js?v=grand-hall-1';
const asset=n=>new URL('./assets/aegis-rd/'+n,import.meta.url);
export async function makeHangarWorld(T,scene,kind,interlock,{low=true}={}){
 const [{root},hall,bench,apron,goeland]=await Promise.all([
  readBlenderAsset(asset('aile-rd.glb.gz?v=grand-hall-1')),readBlenderAsset(asset('grand-hall.glb.gz?v=2')),loadT01(T,async url=>(await readBlenderAsset(url)).root),readBlenderAsset(asset('hangar-02.glb.gz?v=1')).catch(()=>null),kind!=='shaheen'?fetchGoeland():Promise.resolve(null)]);
 // Preserve Blender-authored names (GLTFLoader normalises whitespace and slashes).
 for(const a of [root,hall.root])a.traverse(o=>{if(typeof o.userData?.name==='string')o.name=o.userData.name;});
 if(!hall.root.getObjectByName('RD_Hangar_Outer'))throw Error('Géométrie du grand hall incomplète.');
 for(const n of ['RD_Fermeture','RD_Hangar_Gate']){const o=root.getObjectByName(n);o?.traverse(m=>m.geometry?.dispose());o?.removeFromParent();}
 root.add(hall.root,await chargerBaie());
 if(kind!=='chasse')garerChasseur(root,await chargerChasseur());root.name='AEGIS · hangar B';root.position.set(0,0,0);root.rotation.y=0;
 if(kind==='shaheen'){const list=[];root.traverse(o=>{if(o.isMesh&&/^12.*GOÉLAND/i.test(o.name))list.push(o);});for(const o of list)o.removeFromParent();if(apron){apron.root.getObjectByName('Hangar_02')?.removeFromParent();root.add(apron.root);}}
 else if(!installHangarGoeland(root,goeland,apron?.root))throw Error('Shaheen stationné indisponible.');
 root.add(bench.root);if(kind==='t01')bench.truck.visible=false;
 interlock.attach('outer',root.getObjectByName('RD_Hangar_Outer'));
 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=!low;o.userData.noWorldShadow=true;}});scene.add(root);
 const lights=new T.Group();for(const [x,z,y,power,r,c]of [[-21.4,65,5.25,225,15,0xffeee0],[-26.7,69,5.25,178,15,0xaccaff],[-7,41,4.7,108,14,0xffeccf],[8,46,4.7,90,13,0xe7f4ff],[-3,66.6,5.5,310,23,0xffecd2],[13,66.6,5.5,310,23,0xffecd2]]){const l=new T.PointLight(c,power,r,2);l.position.set(x,y,z);lights.add(l);}scene.add(lights);
 // The relief behind the gate uses precisely the same map transform as the
 // handoff to the exterior scene. No two whole play worlds or contexts alive.
 let preview=null,pending=null;async function prepareOutside(){if(preview)return true;if(pending)return pending;pending=Promise.all([readBlenderAsset(new URL('./assets/vallee/t01-vallee-libre.glb.gz?v=4',import.meta.url)),loadValleySky(T).catch(err=>{console.warn('Sas / horizon de secours',err);return null;})]).then(([{root:p},sky])=>{applyValleySky(scene,sky);p.name='Vallée exacte · aperçu du seuil';p.position.set(RD_HANGAR.x-VALLEY_GATE.x,0,RD_HANGAR_OUTER.z-VALLEY_GATE.z);p.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});scene.add(p);preview=p;return true;}).catch(err=>{console.warn('Aperçu de la vallée non chargé',err);pending=null;return false;});return pending;}
 return {root,bench,prepareOutside,stats:()=>({meshes:root.children.length,preview:!!preview})};
}
/** Entrée du hangar B dans la falaise (Blender) et tablier extérieur de sa porte. Le tablier suit `interlock` ; sans lui la porte reste close. */
export async function makeExteriorGate(scene,interlock=null,options=null){
 const [{root},{root:portail}]=await Promise.all([readBlenderAsset(asset('hangar-exterior.glb.gz?v=1')),readBlenderAsset(asset('entree-vallee.glb.gz?v=2'))]);
 if(options)await compressValleyMaps(options.T,portail,options.renderer,'entree');
 const vantail=root.getObjectByName('RD_Hangar_Outer'),g=portail;if(!vantail)throw Error('Porte extérieure absente.');
 root.position.set(VALLEY_GATE.x-RD_HANGAR.x,0,VALLEY_GATE.z-RD_HANGAR_OUTER.z);root.updateMatrixWorld(true);g.attach(vantail);reglerEntree(g);
 g.name='AEGIS · Entrée du hangar B';scene.add(g);interlock?.attach('outer',vantail);return g;
}
export function reglerEntree(g){g.traverse(o=>{if(!o.isMesh)return;o.castShadow=false;o.receiveShadow=true;if(o.material.metalness>.3)o.material.envMapIntensity=.22;});return g;}
export const chargerEntree=async(options=null)=>{const root=(await readBlenderAsset(asset('entree-vallee.glb.gz?v=2'))).root;if(options)await compressValleyMaps(options.T,root,options.renderer,'entree');return reglerEntree(root);};
