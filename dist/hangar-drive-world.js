// Same existing B-wing Blender geometry as the refuge, no second renderer.
import {readBlenderAsset,fetchGoeland} from './goeland.js?v=1';
import {installHangarGoeland} from './goeland-hangar.js?v=drive-park-2';
import {loadT01} from './aegis-t01.js?v=3-tenues';
import {RD_HANGAR,RD_HANGAR_OUTER} from './aegis-rd-layout.js?v=rd5-z2-zones-abc-rd-work-hangar2';
import {VALLEY_GATE} from './hangar-drive-physics.js?v=5';
import {loadValleySky,applyValleySky} from './refuge-valley-view.js?v=2-aerial';
const asset=n=>new URL('./assets/aegis-rd/'+n,import.meta.url);
export async function makeHangarWorld(T,scene,kind,interlock,{low=true}={}){
 const [{root},sas,bench,apron,goeland]=await Promise.all([
  readBlenderAsset(asset('aile-rd.glb.gz?v=rd-cavern-z2-nox')),readBlenderAsset(asset('hangar-sas.glb.gz?v=2')),loadT01(T,async url=>(await readBlenderAsset(url)).root),readBlenderAsset(asset('hangar-02.glb.gz?v=1')).catch(()=>null),kind==='t01'?fetchGoeland():Promise.resolve(null)]);
 // Preserve Blender-authored names (GLTFLoader normalises whitespace and slashes).
 for(const a of [root,sas.root])a.traverse(o=>{if(typeof o.userData?.name==='string')o.name=o.userData.name;});
 const replace=['02 | Schiste / 02','02 | Schiste / 00','10 | Graphite | acier thermolaqué','10 | Joints EPDM'];if(!replace.every((n,i)=>root.getObjectByName(n)&&sas.root.getObjectByName('SAS_REPLACE_'+i)))throw Error('Géométrie du double sas incomplète.');
 for(const [i,n]of replace.entries()){const old=root.getObjectByName(n);old.removeFromParent();old.geometry?.dispose();sas.root.getObjectByName('SAS_REPLACE_'+i).name=n;}
 root.add(sas.root);root.name='AEGIS · vrai hangar B et double sas';root.position.set(0,0,0);root.rotation.y=0;
 if(kind==='shaheen'){const list=[];root.traverse(o=>{if(o.isMesh&&/^12.*GOÉLAND/i.test(o.name))list.push(o);});for(const o of list)o.removeFromParent();if(apron)root.add(apron.root);}
 else if(!installHangarGoeland(root,goeland,apron?.root))throw Error('Shaheen stationné indisponible.');
 root.add(bench.root);if(kind==='t01')bench.truck.visible=false;
 interlock.attach('inner',root.getObjectByName('RD_Hangar_Gate'));interlock.attach('outer',root.getObjectByName('RD_Hangar_Outer'));
 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=!low;o.userData.noWorldShadow=true;}});scene.add(root);
 const lights=new T.Group();for(const [x,z,y,power,r,c]of [[-7,41,4.7,108,14,0xffeccf],[8,48,4.7,90,12,0xe7f4ff],[-5.4,60.2,5.1,100,10,0xd3e9ff],[-5.4,68.6,5.1,100,10,0xd3e9ff],[-5.4,72,5.1,100,10,0xd3e9ff]]){const l=new T.PointLight(c,power,r,2);l.position.set(x,y,z);lights.add(l);}scene.add(lights);
 // The relief behind the gate uses precisely the same map transform as the
 // handoff to the exterior scene. No two whole play worlds or contexts alive.
 let preview=null,pending=null;async function prepareOutside(){if(preview)return true;if(pending)return pending;pending=Promise.all([readBlenderAsset(new URL('./assets/vallee/t01-vallee-libre.glb.gz?v=3',import.meta.url)),loadValleySky(T).catch(err=>{console.warn('Sas / horizon de secours',err);return null;})]).then(([{root:p},sky])=>{applyValleySky(scene,sky);p.name='Vallée exacte · aperçu du seuil';p.position.set(RD_HANGAR.x-VALLEY_GATE.x,0,RD_HANGAR_OUTER.z-VALLEY_GATE.z);p.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});scene.add(p);preview=p;return true;}).catch(err=>{console.warn('Aperçu de la vallée non chargé',err);pending=null;return false;});return pending;}
 return {root,bench,prepareOutside,stats:()=>({meshes:root.children.length,preview:!!preview})};
}
/** Entrée du hangar B dans la falaise (Blender) et tablier extérieur de sa porte. Le tablier suit `interlock` ; sans lui la porte reste close. */
export async function makeExteriorGate(scene,interlock=null){
 const [{root},{root:portail}]=await Promise.all([readBlenderAsset(asset('hangar-exterior.glb.gz?v=1')),readBlenderAsset(asset('entree-vallee.glb.gz?v=1'))]);
 const vantail=root.getObjectByName('RD_Hangar_Outer'),g=portail;if(!vantail)throw Error('Porte extérieure absente.');
 root.position.set(VALLEY_GATE.x-RD_HANGAR.x,0,VALLEY_GATE.z-RD_HANGAR_OUTER.z);root.updateMatrixWorld(true);g.attach(vantail);reglerEntree(g);
 g.name='AEGIS · Entrée du hangar B';scene.add(g);interlock?.attach('outer',vantail);return g;
}
export function reglerEntree(g){g.traverse(o=>{if(!o.isMesh)return;o.castShadow=false;o.receiveShadow=true;if(o.material.metalness>.3)o.material.envMapIntensity=.22;});return g;}
export const chargerEntree=async()=>reglerEntree((await readBlenderAsset(asset('entree-vallee.glb.gz?v=1'))).root);
