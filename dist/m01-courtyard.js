import {addM01TriageDeskKit} from './m01-triage-desk-kit.js';
import {buildServiceJunction} from './m01-service-junction.js';
import {buildTriageFurniture,buildConvoyCrates,buildTriageCanopy} from './m01-triage-workshop-models.js';
import {Assembly,loft,matrix,bevelBox} from './geo.js';
import {createCircuitSwitch} from './circuit-switch.js';
import {createMachineFinishes} from './machine-finishes.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {LEVEL1_MAP} from './level1-layout.js';

// Detailed props on the Blender-built courtyard: original medical equipment,
// physical access labels and two electrical isolators. No new dynamic light.
export function createCourtyardArt(T,parent,maps,{quality='auto',labels=true,replacedFurniture=new Set()}={}){
 const root=new T.Group();root.name='M01 / cour et aile technique';parent.add(root);
 const assembly=new Assembly(),owned=[],textures=[],lamps=[],colliders=[],switches=[],infoPanels=[];
 const finishes=createMachineFinishes(T,{performance:quality==='low'});
 const cloth=finishes.fabric;
 const rubber=new T.MeshStandardMaterial({color:0x151d1d,map:maps.steel.map,roughness:.9,metalness:.08});owned.push(rubber);
 const ceramic=new T.MeshStandardMaterial({color:0xb2b4a4,map:maps.plaster.map,roughness:.85,metalness:.04});owned.push(ceramic);
 const red=new T.MeshStandardMaterial({color:0x713b30,roughness:.86,metalness:.14});owned.push(red);
 const box=(m,s,p,r=[0,0,0],b=.014)=>assembly.add(bevelBox(...s,b,1),m,matrix(p,r)),rod=(m,a,b,r=.02)=>assembly.limb(m,a,b,r,r*.9);
 function sign(x,z,title,subtitle,{width=1.38,y=1.44,yaw=0}={}){
   const h=.34,depth=.044;
   box(maps.dark,[width,h,depth],[x,y,z],[0,yaw,0],.011);
   for(const u of [-.40,.40]){
     const px=x+Math.cos(yaw)*width*u, pz=z-Math.sin(yaw)*width*u;
     rod(maps.steel,[px,.08,pz],[px,y+.11,pz],.024);
     box(maps.steel,[.13,.027,.13],[px,.017,pz]);
     colliders.push({x:px,z:pz,y:0,hx:.032,hz:.032,height:y+.11,surface:'metal',campaign:true,courtyardPart:'access-sign-post'});
   }
   colliders.push({x,z,y:y-h/2,hx:Math.abs(Math.cos(yaw))*width/2+Math.abs(Math.sin(yaw))*depth/2,hz:Math.abs(Math.sin(yaw))*width/2+Math.abs(Math.cos(yaw))*depth/2,height:h,surface:'metal',campaign:true,courtyardPart:'access-sign'});
   if(!labels)return;
   const panel=createMapInfoPanel(T,{title,subtitle,sector:'SECOURS 07',width,height:h,
     accent:'#60e5ff',style:'physical',wear:.31,low:quality==='low'});
   panel.rotation.y=yaw;
   panel.position.set(x+Math.sin(yaw)*.029,y,z+Math.cos(yaw)*.029);root.add(panel);infoPanels.push(panel);
 }
 // À la bifurcation, le convoi est à l’est et l’aile technique à l’ouest.
 sign(-45,89,'CONVOI →','← AILE TECHNIQUE',{width:1.55,y:1.43,yaw:-.58});
 sign(-35.5,62,'TRIAGE ↑','ENTRÉE EST',{width:1.06,y:1.41,yaw:-Math.PI/2});
 sign(5,76,'ANNEXE','ARCHIVES / ACCÈS',{width:1.13,y:1.41});
 for(const c of LEVEL1_MAP.courtyard.controls){
  switches.push(createCircuitSwitch(T,root,{x:c.x,y:.86,z:c.z-.20,variant:'touch',label:'SECOURS / ISOLEMENT',onLabel:'CIRCUIT ISOLÉ',offLabel:'SOUS TENSION',batch:assembly,materials:{paint:finishes.paint,metal:finishes.steel,rubber:finishes.rubber,dark:maps.dark}}));
  const points=[[c.x-.36,.15,c.z-.48],[c.x-.55,.055,c.z-.48],[c.x-1.1,.055,c.z-.98],[c.x-1.1,.055,c.z-1.98]];
  assembly.add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),12,.035,6,false),finishes.rubber);
 }
 for(const [x,z,turn]of [[-30,66,0],[-18.5,49,Math.PI/2],[-31,78,0]]){
  const group=new T.Group();group.position.set(x,0,z);group.rotation.y=turn;root.add(group);const a=new Assembly();
  for(const side of [-1,1])a.limb(maps.steel,[-.84,.5,side*.31],[.84,.5,side*.31],.028,.028);
  for(const sx of [-1,1])for(const sz of [-1,1])a.limb(maps.steel,[sx*.72,.04,sz*.30],[-sx*.4,.49,sz*.30],.023,.023);
  a.box(cloth,[1.95,.11,.70],[0,.56,0],[0,0,0],.045);
  a.add(loft([[-.08,.18,.09],[0,.23,.13],[.08,.18,.09]],12),ceramic,matrix([-.65,.65,0],[0,0,Math.PI/2]));
  a.box(rubber,[.36,.16,.33],[.68,.10,.04],[.07,.1,0],.04);a.mount(group);a.setLevel(1);
  const cos=Math.abs(Math.cos(turn)),sin=Math.abs(Math.sin(turn));colliders.push({x,z,y:0,hx:(1.95*cos+.7*sin)/2,hz:(.7*cos+1.95*sin)/2,height:.72,surface:'metal',campaign:true,courtyardPart:'cot'});
 }
 // Broken supply racks have thickness, shelves and connected supports.
 for(const [x,z]of [[-30.5,70],[-18,69]]){
  for(const dx of [-.7,.7])for(const dz of [-.26,.26])rod(maps.steel,[x+dx,.03,z+dz],[x+dx,1.8,z+dz],.028);
  for(const y of [.14,.78,1.45])box(maps.steel,[1.48,.04,.58],[x,y,z]);
  for(const [dx,y]of [[-.35,.3],[.35,.94],[-.35,1.61]]){box(ceramic,[.5,.26,.43],[x+dx,y,z],[0,dx*.15,0],.025);box(red,[.18,.008,.05],[x+dx,y+.135,z]);box(red,[.05,.008,.18],[x+dx,y+.135,z]);}
  colliders.push({x,z,y:0,hx:.78,hz:.31,height:1.83,surface:'metal',campaign:true,courtyardPart:'medical-rack'});
 }
 buildTriageFurniture(T,assembly,maps,replacedFurniture);
 const stockedTriageStations=addM01TriageDeskKit(T,assembly,maps,{ceramic,red,rubber,replaced:replacedFurniture});
 if(replacedFurniture.has('convoy-crates'))buildConvoyCrates(T,assembly,maps);
 buildTriageCanopy(T,assembly,maps,replacedFurniture);
 buildServiceJunction(T,assembly,maps,replacedFurniture);
 assembly.mount(root);assembly.setLevel(1);
 root.traverse(o=>{if(o.isMesh){o.castShadow=quality!=='low'&&!o.material.isMeshBasicMaterial;o.receiveShadow=true;}});
 let last=null;
 function update(game){const isolated=!!game.circuitIsolated;last=isolated;for(const control of switches)control.setState(isolated);}
 const stats=()=>{let triangles=0,draws=0;root.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});return{revision:'3.63.5',approaches:2,isolators:2,medicalCots:3,stockedTriageStations,serviceJunction:['service-lintel','service-wall-a','service-wall-b'].filter(id=>replacedFurniture.has(id)).length,canopyParts:[...replacedFurniture].filter(id=>id.startsWith('triage-canopy')).length,convoyCrates:replacedFurniture.has('convoy-crates'),furnitureModels:[...replacedFurniture].filter(id=>id.startsWith('triage-')&&!id.startsWith('triage-canopy')).length,colliders:colliders.length,triangles,draws,circuitIsolated:!!last};};
 return {root,colliders,update,stats,dispose(){for(const control of switches)control.dispose();finishes.dispose();for(const panel of infoPanels){panel.userData.dispose?.();panel.removeFromParent();}root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of owned)m.dispose();for(const t of textures)t.dispose();}};
}
