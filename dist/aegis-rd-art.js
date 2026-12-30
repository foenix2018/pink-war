import {installShaheenStation} from './shaheen-refuge-station.js?v=1';
import {installRDZoneSignage} from './aegis-rd-zone-signage.js?v=2';
import {RD_C_DOOR} from './aegis-rd-refuge-links.js?v=1';
import {loadT01} from './aegis-t01.js?v=2';
import {createRDResearch} from './aegis-rd-research.js?v=rd-astra-7';
import {createRDAirlock} from './aegis-rd-airlock.js';
import {createRDHangar} from './aegis-rd-hangar.js?v=hangar-passage-2';
import {RD_ORIGIN,rdPoint,rdLabPoint,rdLocal} from './aegis-rd-layout.js?v=rd5-z2-zones-abc-rd-work-hangar2';
import {fetchGoeland,readBlenderAsset as readRDAsset} from './goeland.js?v=1';
import {installHangarGoeland} from './goeland-hangar.js?v=drive-park-1';
export async function loadAegisRD(T,{low=false}={}){
 const url=new URL('./assets/aegis-rd/aile-rd.glb.gz?v=rd-cavern-z2-nox',import.meta.url);
 // Installation atomique du banc et de ses collisions. Une panne de son GLB
 // laisse le reste du laboratoire, le passage et le hangar utilisables.
 const [{root,byteLength},t01,cAsset,craft,apron,shaheenConsole,sasAsset]=await Promise.all([
  readRDAsset(url),
  loadT01(T,async url=>(await readRDAsset(url)).root).catch(error=>{console.warn('AEGIS T-01 indisponible',error);return null;}),
  readRDAsset(new URL('./assets/aegis-rd/porte-c.glb.gz?v=1',import.meta.url)).catch(error=>{console.warn('AEGIS porte C conservée fermée dans le mur',error);return null;}),
  fetchGoeland(),
  readRDAsset(new URL('./assets/aegis-rd/hangar-02.glb.gz?v=1',import.meta.url)).catch(error=>{console.warn('Fronton d’origine conservé',error);return null;}),
  readRDAsset(new URL('./assets/aegis-rd/pupitre-shaheen.glb.gz?v=1',import.meta.url)).catch(error=>{console.warn('Pupitre SHAHEEN indisponible',error);return null;}),
  readRDAsset(new URL('./assets/aegis-rd/hangar-sas.glb.gz?v=1',import.meta.url)).catch(error=>{console.warn('Double sas indisponible · sortie conservée fermée',error);return null;})
 ]);
 const sas=sasAsset?.root??null;for(const a of [root,sas])a?.traverse(o=>{if(typeof o.userData?.name==='string')o.name=o.userData.name;});let sasOK=false;
 if(sas){const names=['02 | Schiste / 02','02 | Schiste / 00','10 | Graphite | acier thermolaqué','10 | Joints EPDM'];if(sas.getObjectByName('RD_Hangar_Outer')&&names.every((n,i)=>root.getObjectByName(n)&&sas.getObjectByName('SAS_REPLACE_'+i))){for(const [i,n] of names.entries()){const old=root.getObjectByName(n),replacement=sas.getObjectByName('SAS_REPLACE_'+i);old.removeFromParent();old.geometry?.dispose();replacement.name=n;}sas.name='AEGIS / Double sas extérieur Blender';sas.userData.toujoursVu=true;root.add(sas);sasOK=true;}}
 const cPortal=cAsset?.root??null;if(cPortal){cPortal.userData.toujoursVu=true;cPortal.name='AEGIS / Porte future zone C — condamnée';cPortal.position.set(RD_C_DOOR.x,RD_C_DOOR.y,RD_C_DOOR.z);cPortal.rotation.y=RD_C_DOOR.yaw;cPortal.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=!low;o.userData.noWorldShadow=true;}});}
 root.name='AEGIS / ZONE B — R&D';root.position.set(RD_ORIGIN.x,RD_ORIGIN.y,RD_ORIGIN.z);root.rotation.y=RD_ORIGIN.yaw;
 const goeland=installHangarGoeland(root,craft,apron?.root);
 // Keep the new Blender-built Shaheen fronton. Do not mask it or rename the old nodes before the replacement loader runs.
 const signage=installRDZoneSignage(T,root,cPortal,{useNewHangar:!!(goeland&&apron?.root)});
 const shaheenStation=installShaheenStation(root,shaheenConsole?.root,!!goeland);
 const doorNodes={};for(const id of ['A','B'])for(const side of ['L','R']){const name='RD_Door_'+id+'_'+side;doorNodes[name]=root.getObjectByName(name);}
 const airlock=createRDAirlock(doorNodes),statusMaterials={a:[],b:[]};
 const hangar=createRDHangar(root.getObjectByName('RD_Hangar_Gate'),sasOK?sas.getObjectByName('RD_Hangar_Outer'):null);
 const noxDiagnostic=root.getObjectByName('RD_NOX_DIAGNOSTIC')??null;if(noxDiagnostic)noxDiagnostic.visible=false;
 for(const id of ['a','b']){
  const node=root.getObjectByName('RD_Indicator_'+id.toUpperCase());if(!node)throw Error('AEGIS R&D : voyant Blender absent');
  node.traverse(o=>{if(!o.isMesh)return;const src=Array.isArray(o.material)?o.material:[o.material],ms=src.map(m=>{const c=m.clone();if(c.emissive)statusMaterials[id].push(c);return c;});o.material=Array.isArray(o.material)?ms:ms[0];});
 }
 const updateDoorStatus=()=>{const s=airlock.snapshot();for(const id of ['a','b'])for(const m of statusMaterials[id]){const color=s[id].open>.96?'#55e9c2':s.pending===id||s[id].requested!==s[id].open?'#ffbf6a':'#ee283e';m.emissive.set(color);m.color?.set(color);}};

 root.userData.toujoursVu=true;root.userData.planqueVivant=true;
 let meshes=0,triangles=0;const indicators=[];
 root.traverse(o=>{if(o.isMesh){
  meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;o.castShadow=false;o.receiveShadow=!low;o.userData.noWorldShadow=true;
  const pulse=/^04.*Signal.?nanites/i.test(o.name)?0:/^05.*(Diode.?témoin|Signal.?nanites)/i.test(o.name)?1:null;
  if(pulse!==null){
   const src=Array.isArray(o.material)?o.material:[o.material];
   const mats=src.map(m=>{const c=m.clone();if(c.emissive&&c.emissiveIntensity>0)indicators.push({m:c,base:c.emissiveIntensity,phase:pulse?Math.PI:0});return c;});
   o.material=Array.isArray(o.material)?mats:mats[0];
  }
 }});
 // Three inexpensive, shadowless pools. Only active when the
 // chamber can be seen, no effect on the existing refuge lighting budget.
 const lights=new T.Group();lights.name='AEGIS / éclairage local R&D';lights.userData.toujoursVu=true;
 for(const [x,z,c,intensity,radius] of [[-2.8,29,0xf7f5eb,94,15],[-7,41,0xffeccf,108,14],[8,34,0xe7f4ff,70,12]]){
  const q=rdPoint(x,z,z===48.4?5.8:4.7),l=new T.PointLight(c,intensity,radius,2);l.position.set(q.x,q.y,q.z);lights.add(l);
 }
 const sasLights=new T.Group();lights.add(sasLights);if(sasOK)for(const z of [60.2,68.6,72]){const q=rdPoint(-5.4,z,5.1),l=new T.PointLight(0xd3e9ff,100,10,2);l.position.set(q.x,q.y,q.z);sasLights.add(l);}sasLights.visible=false;
 if(t01)root.add(t01.root);
 const research=createRDResearch(T,{low});
 const stats=()=>({loaded:true,meshes,triangles,bytes:byteLength,visible:root.visible,animatedMaterials:indicators.length,airlock:airlock.snapshot(),hangar:hangar.snapshot(),research:research.snapshot(),goeland:goeland?.snapshot()??null,shaheenStation:shaheenStation?.snapshot()??null,t01:t01?.snapshot()??null,cPortal:!!cPortal,signage});
 return {root,lights,stats,t01,goeland,shaheenStation,cPortal,airlock,hangar,sas:sasOK,research,noxDiagnostic,update(p,wide=false,t=0){
  const l=rdLocal(p.x,p.z);root.visible=wide||(l.z>-15&&l.z<(sasOK?81:67)&&Math.abs(l.x)<25&&Math.abs((p.elevation??p.y??0)-RD_ORIGIN.y)<7);
  lights.visible=root.visible&&(!wide||l.z>0);sasLights.visible=sasOK&&l.z>54;if(root.visible){updateDoorStatus();goeland?.update(l,wide);t01?.update(l,wide,t);}
  if(root.visible&&l.z>24)for(const {m,base,phase} of indicators)m.emissiveIntensity=base*(.91+.09*Math.sin(t*1.25+phase));
 }};
}
