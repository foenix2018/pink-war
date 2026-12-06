import {streamM01Lathe} from './m01-blender-lathe.js';
import {addM01WorkbenchKit} from './m01-workbench-kit.js';
import {buildWorkshopLathe,buildWorkshopBench,buildWorkshopRack} from './m01-triage-workshop-models.js';
import {Assembly,bevelBox,matrix} from './geo.js';
import {createCircuitSwitch} from './circuit-switch.js';
import {createMapInfoPanel} from './world-info-panel.js';

// Repair-shop fittings share the map's physical cabinets, benches and walls.
// All materials are borrowed; the module owns only its labels and geometry.
export function createWorkshopArt(T,parent,maps,{quality='auto',labels=true,equipment=maps,replacedFurniture=new Set()}={}){
 const root=new T.Group();root.name='M01 / atelier et cour de livraison';parent.add(root);
 const a=new Assembly(),owned=[],textures=[],infoPanels=[];
 const box=(m,size,p,r=[0,0,0],b=.018)=>a.add(bevelBox(...size,b,1),m,matrix(p,r));
 const rod=(m,p,q,r=.02)=>a.limb(m,p,q,r,r);
 function sign(x,y,z,w,h,lines,yaw=0){
   if(!labels)return;
   const panel=createMapInfoPanel(T,{title:lines[0],subtitle:lines[1],sector:'ATELIER 07',
     width:w,height:h,accent:'#e5b279',style:'physical',wear:.46,low:quality==='low'});
   panel.rotation.y=yaw;panel.position.set(x,y,z);root.add(panel);infoPanels.push(panel);
 }
 // On fixed jambs or equipment faces, never across a doorway or above the empty lane.
 sign(-65.9,2.0,39.184,1.30,.30,['ATELIER','RÉPARATIONS']);
 sign(-47,1.96,21.175,1.50,.34,['RÉSEAU HORS LIGNE','LIAISON LOCALE ←']);
 sign(-63,1.82,15.77,.92,.28,['ALIMENTATION','CIRCUIT LOCAL']);
 sign(-39.25,2.05,11.184,1.04,.28,['LIVRAISONS','SORTIE NORD →']);
 let lathe;
 if(replacedFurniture.has('workshop-lathe')){
  const group=new T.Group(),batch=new Assembly();root.add(group);
  buildWorkshopLathe(T,batch,maps);batch.build(group);
  for(const item of batch.items)item.geometry.dispose();
  batch.items.length=0;
  lathe=streamM01Lathe(root,group,{low:quality==='low'});
 }
 else {
 // A manual lathe: connected rail, spindle, motor, tool carriage and handwheels.
 box(maps.rust,[3.24,.13,1.34],[-62,1.25,26]);
 for(const z of [25.65,26.35])rod(maps.steel,[-63.35,1.43,z],[-60.65,1.43,z],.055);
 box(maps.steel,[.65,.63,.94],[-63.1,1.58,26]);box(maps.dark,[.48,.25,.78],[-61.75,1.49,26]);
 rod(maps.steel,[-62.85,1.68,26],[-61.3,1.68,26],.11);
 for(const x of [-62.9,-61.7]){
  a.add(new T.TorusGeometry(.17,.026,6,16),maps.steel,matrix([x,1.48,26.74]));
  rod(maps.steel,[x-.15,1.48,26.74],[x+.15,1.48,26.74],.017);
 }
 }
 if(replacedFurniture.has('workshop-bench'))buildWorkshopBench(T,a,maps);
 else {
 // Repair bench, clamped robot component, labeled drawer fronts.
 box(maps.steel,[4.06,.10,1.06],[-44,1.17,16]);
 for(const x of [-45.3,-44.4,-43.5]){box(maps.dark,[.75,.27,.035],[x,.75,16.52]);rod(maps.steel,[x-.18,.78,16.56],[x+.18,.78,16.56],.017);}
 box(maps.dark,[.78,.12,.50],[-44,1.3,16]);rod(maps.steel,[-44.3,1.44,16],[-43.8,1.55,16],.12);
 for(const x of [-44.4,-43.6])box(maps.rust,[.1,.34,.38],[x,1.35,16]);
 }
 const kit=addM01WorkbenchKit(T,a,maps,{replacement:replacedFurniture.has('workshop-bench')});owned.push(...kit.owned);
 if(replacedFurniture.has('workshop-rack'))buildWorkshopRack(T,a,maps);
 else {
 // Rack edge profiles, bolted shelf lips, replacement service parts.
 for(const x of [-51.79,-50.21])for(const z of [32.49,35.51])rod(maps.rust,[x,.05,z],[x,1.95,z],.035);
 for(const y of [.13,.91,1.84])box(maps.rust,[1.65,.06,3.07],[-51,y,34]);
 for(const z of [33,34,35]){box(maps.dark,[.8,.24,.55],[-51,1.99,z]);rod(maps.steel,[-51.3,2.12,z],[-50.7,2.12,z],.07);}
 }
 // Roof edge steel, wall conduits and broken glazing stay against their solids.
 for(const z of [11,39])box(maps.rust,[31,.17,.18],[-53.5,3.63,z]);
 for(const x of [-66,-40])box(maps.steel,[.18,.24,22],[x,3.60,25]);
 for(const x of [-66.4,-59.5,-53]){
  rod(maps.rust,[x,.2,11.25],[x,3.3,11.25],.033);
  box(maps.dark,[1.1,.7,.08],[x,2.8,11.25]);
  for(const dx of [-.35,0,.35])box(maps.steel,[.028,.62,.04],[x+dx,2.8,11.31]);
 }
 const cable=[[-63.5,.15,15.38],[-63.8,.05,14.4],[-64,.05,11.4],[-64,3.3,11.4],[-49,3.3,11.4],[-39,3.3,11.4]].map(p=>new T.Vector3(...p));
 a.add(new T.TubeGeometry(new T.CatmullRomCurve3(cable),32,.028,6,false),maps.dark);
 // Physical pilot lamp on the east jamb indicates the downstream route, even with no HUD.
 const pilot=new T.MeshStandardMaterial({color:0x9d6940,emissive:0x91521e,emissiveIntensity:.42,roughness:.48});owned.push(pilot);
 box(maps.dark,[.19,.32,.23],[-38.23,2.14,31.18],[0,0,0],.025);
 box(pilot,[.035,.13,.14],[-38.339,2.14,31.18],[0,0,0],.009);
 const control=createCircuitSwitch(T,root,{x:-63,y:.78,z:15.78,materials:equipment,batch:a,variant:'rotary',label:'ATELIER / ÉNERGIE'});
 a.mount(root);a.setLevel(1);root.traverse(o=>{if(o.isMesh){o.castShadow=quality!=='low'&&!o.material.isMeshBasicMaterial;o.receiveShadow=true;}});
 let powered=false;
 return {root,update(game){lathe?.update(game.player);const next=!!game.workshopReleased;if(next!==powered){powered=next;pilot.color.setHex(powered?0x69cbb0:0x9d6940);pilot.emissive.setHex(powered?0x4ab79d:0x91521e);pilot.emissiveIntensity=powered?.80:.42;}control.setState(powered);},stats(){let triangles=0,draws=0;root.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});return {revision:'3.63.9',approaches:2,localSwitch:1,kitGroups:kit.kitGroups,rackModel:replacedFurniture.has('workshop-rack'),benchModel:replacedFurniture.has('workshop-bench'),latheModel:replacedFurniture.has('workshop-lathe'),blenderLathe:lathe?.stats()??'legacy',powered,triangles,draws};},dispose(){lathe?.dispose();control.dispose();for(const panel of infoPanels){panel.userData.dispose?.();panel.removeFromParent();}root.removeFromParent();root.traverse(o=>o.geometry?.dispose());owned.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
