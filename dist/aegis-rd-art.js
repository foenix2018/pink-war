import {runAssetTasks} from './aegis-load-budget.js';
import {installRDAirlockSeals,nativeSealTriangleCount} from './aegis-native-door-seals.js?v=1';
import {installRDReaderArt} from './aegis-rd-reader-art.js?v=1';
import {installHallServiceTools} from './aegis-hall-service-tools.js?v=1';
import {loadNanoLogisticsArt} from './aegis-rd-nano-logistics.js?v=n07-collecte-1-zoneb-1';
import {loadNanoRoom} from './aegis-rd-nano-room.js?v=n07-boot-budget-1-zoneb-1-n07-life1';
import {partitionRDAirlockVisibility} from './aegis-rd-entrance-budget.js?v=2-nano';
import {chargerBaie,chargerChasseur,garerChasseur} from './shaheen-c-hangar.js?v=1';
import {mettreAuRepos} from './sortie-memoire.js?v=3';
import {installShaheenStation} from './shaheen-refuge-station.js?v=grand-hall-1';
import {installRDZoneSignage} from './aegis-rd-zone-signage.js?v=2';
import {RD_C_DOOR} from './aegis-rd-refuge-links.js?v=1';
import {loadT01} from './aegis-t01.js?v=grand-hall-1';
import {createRDResearch} from './aegis-rd-research.js?v=rd-astra-7';
import {createRDAirlock} from './aegis-rd-airlock.js';
import {createRDHangar} from './aegis-rd-hangar.js?v=grand-hall-1';
import {RD_ORIGIN,rdPoint,rdLabPoint,rdLocal} from './aegis-rd-layout.js?v=rd7-b03';
import {fetchGoeland,readBlenderAsset as readRDAsset} from './goeland.js?v=1';
import {installHangarGoeland} from './goeland-hangar.js?v=grand-hall-1';
export async function loadAegisRD(T,{low=false,renderer=null,onProgress=null}={}){
 const url=new URL('./assets/aegis-rd/aile-rd.glb.gz?v=grand-hall-1',import.meta.url);
 // Installation atomique du banc et de ses collisions. Une panne de son GLB
 // laisse le reste du laboratoire, le passage et le hangar utilisables.
 const [{root,byteLength},t01,cAsset,craft,apron,shaheenConsole,hallAsset,baie,jet]=await runAssetTasks([
  ()=>readRDAsset(url),
  ()=>loadT01(T,async url=>(await readRDAsset(url)).root).catch(error=>{console.warn('AEGIS T-01 indisponible',error);return null;}),
  ()=>readRDAsset(new URL('./assets/aegis-rd/porte-c.glb.gz?v=1',import.meta.url)).catch(error=>{console.warn('AEGIS porte C conservée fermée dans le mur',error);return null;}),
  ()=>fetchGoeland(),
  ()=>readRDAsset(new URL('./assets/aegis-rd/hangar-02.glb.gz?v=1',import.meta.url)).catch(error=>{console.warn('Fronton d’origine conservé',error);return null;}),
  ()=>readRDAsset(new URL('./assets/aegis-rd/pupitre-shaheen.glb.gz?v=1',import.meta.url)).catch(error=>{console.warn('Pupitre SHAHEEN indisponible',error);return null;}),
  ()=>readRDAsset(new URL('./assets/aegis-rd/grand-hall.glb.gz?v=2',import.meta.url)).catch(error=>{console.warn('Grand hall indisponible · sortie conservée fermée',error);return null;}),
  ()=>chargerBaie().catch(e=>{console.warn('B03 / atelier indisponible',e);return null;}),
  ()=>chargerChasseur().catch(e=>{console.warn('B03 / chasseur indisponible',e);return null;})
 ],{limit:low?2:9,onProgress:onProgress?info=>onProgress({...info,phase:'RD'}):null});
 const sas=hallAsset?.root??null;for(const a of [root,sas])a?.traverse(o=>{if(typeof o.userData?.name==='string')o.name=o.userData.name;});
 // Le grand hall remplace la cloison et la roche du fond. S'il manque, l'aile reste close.
 const sasOK=!!baie&&!!sas?.getObjectByName('RD_Hangar_Outer');
 if(sasOK){for(const n of ['RD_Fermeture','RD_Hangar_Gate']){const o=root.getObjectByName(n);o?.traverse(m=>m.geometry?.dispose());o?.removeFromParent();}sas.name='AEGIS / Grand hall Blender';sas.userData.toujoursVu=true;root.add(sas);}
 if(sasOK)root.add(baie);
 if(sasOK)installHallServiceTools(T,sas,{low});
 const chasse=sasOK&&jet?garerChasseur(root,jet):null;
 const cPortal=cAsset?.root??null;if(cPortal){cPortal.userData.toujoursVu=true;cPortal.name='AEGIS / Porte future zone C — condamnée';cPortal.position.set(RD_C_DOOR.x,RD_C_DOOR.y,RD_C_DOOR.z);cPortal.rotation.y=RD_C_DOOR.yaw;cPortal.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=!low;o.userData.noWorldShadow=true;}});}
 root.name='AEGIS / ZONE B — R&D';root.position.set(RD_ORIGIN.x,RD_ORIGIN.y,RD_ORIGIN.z);root.rotation.y=RD_ORIGIN.yaw;
 const goeland=installHangarGoeland(root,craft,apron?.root);
 // Keep the new Blender-built Shaheen fronton. Do not mask it or rename the old nodes before the replacement loader runs.
 const signage=installRDZoneSignage(T,root,cPortal,{useNewHangar:!!(goeland&&apron?.root)});
 const shaheenStation=installShaheenStation(root,shaheenConsole?.root,!!goeland);
 const doorNodes={};for(const id of ['A','B'])for(const side of ['L','R']){const name='RD_Door_'+id+'_'+side;doorNodes[name]=root.getObjectByName(name);}
 const airlock=createRDAirlock(doorNodes),statusMaterials={a:[],b:[]};
 const hangar=createRDHangar(sasOK?sas.getObjectByName('RD_Hangar_Outer'):null);
 const noxDiagnostic=root.getObjectByName('RD_NOX_DIAGNOSTIC')??null;if(noxDiagnostic)noxDiagnostic.visible=false;
 for(const id of ['a','b']){
  const node=root.getObjectByName('RD_Indicator_'+id.toUpperCase());if(!node)throw Error('AEGIS R&D : voyant Blender absent');
  node.traverse(o=>{if(!o.isMesh)return;const src=Array.isArray(o.material)?o.material:[o.material],ms=src.map(m=>{const c=m.clone();if(c.emissive)statusMaterials[id].push(c);return c;});o.material=Array.isArray(o.material)?ms:ms[0];});
 }
 const updateDoorStatus=()=>{const s=airlock.snapshot();for(const id of ['a','b'])for(const m of statusMaterials[id]){const color=s[id].open>.96?'#55e9c2':s.pending===id||s[id].requested!==s[id].open?'#ffbf6a':'#ee283e';m.emissive.set(color);m.color?.set(color);}};

 root.userData.toujoursVu=true;root.userData.planqueVivant=true;
 const nanoRoom=await loadNanoRoom(T,root,{loadAsset:readRDAsset,low,renderer,onProgress:onProgress?info=>onProgress({...info,phase:'N-07'}):null}).catch(error=>{console.warn("AEGIS N-07 indisponible : roche conservée",error);return null;});
 const nanoLogisticsArt=nanoRoom?await loadNanoLogisticsArt(T,root,{loadAsset:readRDAsset,low}).catch(error=>{console.warn('AEGIS N-07 logistique indisponible',error);return null;}):null;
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
 if(sasOK)for(const [x,intensity] of low?[[-3,310],[13,310]]:[[-6,230],[6.5,230],[18.5,210]]){const q=rdPoint(x,66.6,5.5),l=new T.PointLight(0xffecd2,intensity,low?23:18,2);l.position.set(q.x,q.y,q.z);lights.add(l);}
 if(sasOK)for(const [x,z,c,i] of [[-21.4,65,0xffeee0,225],[-26.7,69,0xaccaff,178]]){
  const l=new T.PointLight(c,i,15,2),q=rdPoint(x,z,5.25);l.position.set(q.x,q.y,q.z);lights.add(l);
 }
 if(t01)root.add(t01.root);
 const research=createRDResearch(T,{low});
 // Seules les pièces statiques propres au laboratoire B; les trois véhicules
 // et le portail C peuvent être partagés avec la vallée. On les conserve.
 const {entry,body,nanoEntrance,stats:entryStats}=partitionRDAirlockVisibility(T,root,{portal:nanoRoom?.portal});
 const airlockSeals=installRDAirlockSeals(T,entry);meshes+=airlockSeals.length;triangles+=nativeSealTriangleCount(airlockSeals);
 const rdReaders=installRDReaderArt(T,root,entry,airlock,{low});if(rdReaders){meshes+=rdReaders.root.children.length;triangles+=rdReaders.snapshot().triangles-rdReaders.retired;}
 if(nanoRoom&&nanoEntrance.length){const dispose=nanoRoom.dispose.bind(nanoRoom);nanoRoom.dispose=()=>{for(const o of nanoEntrance){o.removeFromParent();o.geometry?.dispose();}dispose();};}
 const statiques=body.children.filter(o=>o!==chasse?.root&&o!==goeland?.root&&o!==t01?.root&&o!==nanoRoom?.machine.root&&o!==nanoLogisticsArt?.root);
 let gpuRest=null,gpuAsleep=false,absentDepuis=null,gpuEvictions=0,warmStamp=-Infinity,vueUneFois=false;
 function budgetGPU(t){
  if(!low||!renderer?.isWebGLRenderer)return;
  if(body.visible){
   vueUneFois=true;gpuAsleep=false;absentDepuis=null;
   if(gpuRest&&t!==warmStamp){warmStamp=t;if(!gpuRest.reprendre(renderer,1))gpuRest=null;}
  }else{
   if(absentDepuis==null||t<absentDepuis)absentDepuis=t;
   if(vueUneFois&&!gpuAsleep&&t-absentDepuis>=6){gpuRest=mettreAuRepos(statiques,renderer,gpuRest);gpuAsleep=true;gpuEvictions++;}
  }
 }

 const stats=()=>({loaded:true,meshes,triangles,bytes:byteLength,visible:body.visible,sasEntree:entryStats(),lecteurs:rdReaders?.snapshot()??null,nanoTreatment:nanoRoom?.stats()??{loaded:false},animatedMaterials:indicators.length,airlock:airlock.snapshot(),hangar:hangar.snapshot(),research:research.snapshot(),chasse:chasse?.snapshot()??null,goeland:goeland?.snapshot()??null,shaheenStation:shaheenStation?.snapshot()??null,t01:t01?.snapshot()??null,cPortal:!!cPortal,gpu:{repos:gpuAsleep,evictions:gpuEvictions,texturesRestantes:gpuRest?.file?.length??0},signage});
 return {root,lights,stats,t01,goeland,chasse,shaheenStation,cPortal,airlock,hangar,sas:sasOK,research,noxDiagnostic,nanoRoom,nanoLogisticsArt,update(p,wide=false,t=0){
  const l=rdLocal(p.x,p.z);body.visible=wide||(l.z>-15&&l.z<(sasOK?81:67)&&l.x>-33&&l.x<(nanoRoom?32:25)&&Math.abs((p.elevation??p.y??0)-RD_ORIGIN.y)<7);
  updateDoorStatus();rdReaders?.update();budgetGPU(t);lights.visible=body.visible&&(!wide||l.z>0);if(body.visible){if(baie)baie.visible=wide||l.z>27;chasse?.update(l,wide);goeland?.update(l,wide);t01?.update(l,wide,t);}
  if(body.visible&&l.z>24)for(const {m,base,phase} of indicators)m.emissiveIntensity=base*(.91+.09*Math.sin(t*1.25+phase));
 }};
}
