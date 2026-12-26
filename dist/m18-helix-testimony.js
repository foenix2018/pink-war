import {attachM18Synoptic} from './m18-synoptic-blender.js?v=1';
import {createHumanActor,loadHumanBody,loadHumanClips} from './human-actor.js';
import {attachChercheurCanopy} from './m18-chercheur-canopy.js';
import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {KESSLER_MARK,HELIX_SYNOPTIC,HELIX_SERVICE_RACKS,convergenceChoiceAt} from './m18-prise-de-decision.js';
const WITNESS='civ_f07';   // l'ingénieure qui a travaillé avec le père (histoire V3)
export function createHelixTestimony(T,world,{mark=KESSLER_MARK,synoptic=HELIX_SYNOPTIC,serviceRacks=HELIX_SERVICE_RACKS,compact=false,edition='legacy'}={}){
 const g=new T.Group();g.name='CONVERGENCE / témoignage de l’ingénieure';world.add(g);
 const legacy=edition!=='18bis';const chamber=legacy?attachChercheurCanopy(T,g):{stats:{edition:'18bis',bakedCeiling:true,legacyHardware:false},dispose(){}};
 const source=new T.Group();source.name='HELIX / synoptique des services civils';
 source.position.set(synoptic.x,synoptic.y,synoptic.z);source.rotation.y=synoptic.yaw;g.add(source);
 let disposed=false,actor=null,lastCard='',lit='integrite',visual=null,loaded=false;
 const geometries=new Set(),mats=new Set();
 const pbr=(color,r=.61,m=.27)=>{const a=new T.MeshStandardMaterial({color,roughness:r,metalness:m});mats.add(a);return a;};
 const frame=pbr(0x465755,.40,.73),graphite=pbr(0x222d35,.70,.32),zinc=pbr(0x99a6a6,.40,.77);
 const enamel=new T.MeshBasicMaterial({color:0x62aebe,toneMapped:false});mats.add(enamel);
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,12);geometries.add(box);geometries.add(cyl);
 function place(geo,mat,[x,y,z],[w,h,d],parent=source){
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
 }
 for(const sx of [-.54,.54]){
  const arm=place(box,frame,[sx,.93,-.18],[.091,1.62,.12]);arm.rotation.z=sx*.085;
  place(box,graphite,[sx,.053,-.16],[.27,.091,.44]);
  for(const z of [-.315,.008])place(cyl,zinc,[sx,.107,z],[.032,.04,.032]);
 }
 place(box,graphite,[0,1.70,-.16],[1.77,1.09,.24]);
 for(const x of [-.86,.86])place(box,zinc,[x,1.72,-.03],[.071,1.12,.13]);
 for(const y of [1.165,2.24])place(box,frame,[0,y,-.021],[1.68,.083,.15]);
 for(let i=0;i<7;i++)place(box,graphite,[-.62+i*.205,1.18,-.004],[.133,.026,.13]);
 place(box,enamel,[.69,1.21,.028],[.14,.026,.04]);
 const lightGlass=new T.MeshBasicMaterial({color:0xffe6c1,toneMapped:false});mats.add(lightGlass);
 const cluster=new T.Group();cluster.name='HELIX / armoires séparées des services civils';g.add(cluster);
 const status=new T.MeshBasicMaterial({color:0x77bcb0,toneMapped:false});mats.add(status);
 for(let i=0;i<serviceRacks.length;i++){
  const r=serviceRacks[i],a=new T.Group();
  a.name='Baie civile / '+r.label;a.position.set(r.x,12,r.z);a.rotation.y=Math.PI*.5;cluster.add(a);
  for(const x of [-.40,.40]){
   place(box,frame,[x,1.22,0],[.094,2.38,.83],a);
   place(box,graphite,[x,.096,0],[.135,.19,.99],a);
  }
  for(const z of [-.43,.43])for(const x of [-.40,.40])
   place(cyl,zinc,[x,.112,z],[.033,.035,.033],a);
  place(box,graphite,[0,1.21,-.37],[.79,2.38,.15],a);
  place(box,frame,[0,2.36,0],[.90,.086,.89],a);
  for(let n=0;n<6;n++){
   const h=.29+n*.313;
   place(box,graphite,[0,h,.05],[.74,.262,.63],a);
   place(box,zinc,[0,h,.391],[.734,.064,.043],a);
   for(const x of [-.24,.24])place(box,frame,[x,h+.07,.398],[.164,.036,.035],a);
   for(let q=0;q<7;q++)place(box,frame,[-.28+q*.087,h-.076,.376],[.057,.029,.03],a);
   place(box,status,[-.282,h+.078,.427],[.046,.043,.018],a);
  }
  for(const y of [.10,2.34])place(box,frame,[0,y,.31],[.92,.08,.23],a);
 }
 // Collapse static cabinets by finish before the first frame. The actor,
 // status material and synoptic stay independent for staging.
 cluster.updateWorldMatrix(true,true);
 const cabinetBatches=new Map(),local=new T.Matrix4().copy(cluster.matrixWorld).invert();
 cluster.traverse(o=>{
  if(!o.isMesh)return;
  if(!cabinetBatches.has(o.material))cabinetBatches.set(o.material,[]);
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  cabinetBatches.get(o.material).push(geo.applyMatrix4(new T.Matrix4().multiplyMatrices(local,o.matrixWorld)));
 });
 cluster.clear();
 for(const [m,list] of cabinetBatches){
  const geom=mergeGeometries(list);list.forEach(g=>g.dispose());
  if(geom){geometries.add(geom);cluster.add(new T.Mesh(geom,m));}
 }
 if(legacy){place(box,frame,[-134.0,14.31,-38.82],[2.65,.135,.30],g);
 place(box,lightGlass,[-133.95,14.27,-38.81],[2.50,.057,.16],g);
 for(const x of [-135.16,-132.84]){
  place(box,zinc,[x,14.75,-38.82],[.075,.85,.10],g);
  place(box,frame,[x,15.17,-38.82],[.29,.061,.17],g);
 }
 const faceLight=new T.PointLight(0xffe0b5,39,7.3,2);faceLight.position.set(-133.07,14.18,-38.7);g.add(faceLight);}
 const c=document.createElement('canvas');c.width=640;c.height=380;
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const screen=new T.MeshBasicMaterial({map,toneMapped:false});mats.add(screen);
 const pane=new T.PlaneGeometry(1.63,.98);geometries.add(pane);place(pane,screen,[0,1.71,.003],[1,1,1]);
 let last=null,synopticBlender=null;const oldPhysical=source.children.filter(o=>o.isMesh&&o.material!==screen);
 const physicalReady=attachM18Synoptic(T,source,oldPhysical,{compact}).then(v=>{synopticBlender=v;});
 const humanReady=Promise.all([loadHumanBody(WITNESS),loadHumanClips()]).then(([body,clips])=>{
  if(disposed)return;
  const human=createHumanActor(WITNESS,body,clips,{seed:18});human.setIntent({armed:false});
  human.root.name='Ingénieure · HELIX';human.root.userData.shadowActor={scale:.96};human.root.visible=false;g.add(human.root);
  actor={human};loaded=true;
 }).catch(e=>console.warn('N18 / ingénieure',e));const ready=Promise.all([humanReady,physicalReady]);
 const ease=t=>Math.max(0,Math.min(1,t));
 function drawCard(key){
  const ctx=c.getContext('2d');const colors={integrite:'#98b9bd',services:'#ffb282',separer:'#9fedce'};
  const paint=colors[key];ctx.fillStyle='#061115';ctx.fillRect(0,0,640,380);
  ctx.strokeStyle=paint;ctx.lineWidth=2;ctx.strokeRect(16,16,608,348);
  ctx.fillStyle=paint;ctx.font='800 16px '+DOTO_CANVAS;ctx.fillText('HELIX  //  SYNOPTIQUE LOCAL  /  CONVERGENCE',35,47);
  ctx.fillStyle='#def1ea';ctx.font='800 30px '+DOTO_CANVAS;
  ctx.fillText(key==='separer'?'SÉPARER SANS COUPER':'INFRASTRUCTURES CIVILES',34,92);
  for(const [i,label] of ['EAU','ÉNERGIE','SOINS'].entries()){
   const x=42+i*200,y=154;
   ctx.strokeStyle=paint;ctx.strokeRect(x,y,150,78);
   ctx.font='700 18px '+DOTO_CANVAS;ctx.fillStyle='#e2ede6';ctx.fillText(label,x+14,y+35);
   ctx.fillStyle=paint;ctx.fillRect(x+14,y+55,key==='separer'?112:70,3);
   ctx.beginPath();ctx.moveTo(x+76,y+80);ctx.lineTo(x+76,294);ctx.lineTo(317,294);ctx.stroke();
  }
  ctx.fillStyle=paint;ctx.font='700 19px '+DOTO_CANVAS;
  ctx.fillText(key==='services'?'RISQUE : PERTE DES SERVICES':'CIRCUITS CIVILS INDÉPENDANTS',36,336);
  map.needsUpdate=true;
 }
 drawCard('integrite');
 refreshDoto(()=>{if(!disposed)drawCard(lit);});
 function update({stage,timestamp=0,hold=null,player,reduced=false}={}){
  const here=['s4-0','s4-1','s4-2'].includes(stage),near=!player||Math.abs(player.x-mark.x)<34&&Math.abs(player.z-mark.z)<26;
  g.visible=near;
  if(actor)actor.human.root.visible=here&&near;
  if(!g.visible)return;
  visual=hold?.name==='s4-1'?convergenceChoiceAt(Math.max(0,hold.total-hold.remaining),reduced):null;
  lit=visual?.lit||(stage==='s4-2'?'separer':'integrite');
  if(lit!==lastCard){lastCard=lit;drawCard(lit);status.color.setHex(lit==='services'?0xfaa779:lit==='separer'?0x93f1ba:0x77bcb0);}
  if(actor&&here){
   const {human}=actor,dt=last===null?0:Math.max(0,Math.min(.1,timestamp-last));
   human.root.position.set(mark.x,mark.y+.016,mark.z);
   // Elle se tourne vers le synoptique quand elle montre les réseaux. Les personnages regardent −z.
   human.root.rotation.y=mark.yaw+Math.PI-(visual?.indicate||0)*.39;
   human.update(reduced?0:dt);
  }
  last=timestamp;
 }
 return{ready,update,stats:()=>({visible:g.visible,actorVisible:!!actor?.human.root.visible&&g.visible,loaded,serviceRacks:serviceRacks.length,chamber:chamber.stats,synopticBlender:synopticBlender?.report,mode:lit,line:visual?.line?.key||null}),
  dispose(){disposed=true;synopticBlender?.dispose();chamber.dispose();actor?.human.root.removeFromParent();g.removeFromParent();map.dispose();for(const m of mats)m.dispose();for(const geom of geometries)geom.dispose();}};
}
