// Same existing B-wing Blender geometry as the refuge, no second renderer.
import {readBlenderAsset,fetchGoeland} from './goeland.js?v=1';
import {installHangarGoeland} from './goeland-hangar.js?v=drive-park-1';
import {loadT01} from './aegis-t01.js?v=3-tenues';
import {RD_HANGAR,RD_HANGAR_OUTER} from './aegis-rd-layout.js?v=rd5-z2-zones-abc-rd-work-hangar2';
import {VALLEY_GATE} from './hangar-drive-physics.js?v=1';
import {loadValleySky,applyValleySky} from './refuge-valley-view.js?v=2-aerial';
const asset=n=>new URL('./assets/aegis-rd/'+n,import.meta.url);
export async function makeHangarWorld(T,scene,kind,interlock,{low=true}={}){
 const [{root},sas,bench,apron,goeland]=await Promise.all([
  readBlenderAsset(asset('aile-rd.glb.gz?v=rd-cavern-z2-nox')),readBlenderAsset(asset('hangar-sas.glb.gz?v=1')),loadT01(T,async url=>(await readBlenderAsset(url)).root),readBlenderAsset(asset('hangar-02.glb.gz?v=1')).catch(()=>null),kind==='t01'?fetchGoeland():Promise.resolve(null)]);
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
 let preview=null,pending=null;async function prepareOutside(){if(preview)return true;if(pending)return pending;pending=Promise.all([readBlenderAsset(asset('hangar-valley-view.glb.gz?v=1')),loadValleySky(T).catch(err=>{console.warn('Sas / horizon de secours',err);return null;})]).then(([{root:p},sky])=>{applyValleySky(scene,sky);p.name='Vallée exacte · aperçu du seuil';p.position.set(RD_HANGAR.x-VALLEY_GATE.x,0,RD_HANGAR_OUTER.z-VALLEY_GATE.z);p.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});scene.add(p);preview=p;return true;}).catch(err=>{console.warn('Aperçu de la vallée non chargé',err);pending=null;return false;});return pending;}
 return {root,bench,prepareOutside,stats:()=>({meshes:root.children.length,preview:!!preview})};
}
export async function makeExteriorGate(scene,interlock,sol){const {root}=await readBlenderAsset(asset('hangar-exterior.glb.gz?v=1'));root.position.set(VALLEY_GATE.x-RD_HANGAR.x,sol(VALLEY_GATE.x,VALLEY_GATE.z),VALLEY_GATE.z-RD_HANGAR_OUTER.z);root.name='AEGIS · Porte extérieure du hangar';root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});scene.add(root);interlock.attach('outer',root.getObjectByName('RD_Hangar_Outer'));return root;}
