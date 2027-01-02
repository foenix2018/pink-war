import {createMotorVisual} from './shaheen-motor-panel.js?v=1';
import {readBlenderAsset,rigGoeland} from './goeland.js?v=1';
import {createCompanionModel} from './companion-model.js';
import {solveChain} from './hero-posing.js';
import {SHAHEEN_FLOOR} from './shaheen-arcade.js?v=hud-compact-1-pied-1';
export const SHAHEEN_ART=new URL('./assets/aegis-rd/shaheen-essai.glb.gz?v=1',import.meta.url);
const ease=x=>x*x*(3-2*x);
export async function monterShaheen(T,scene){
 const {root}=await readBlenderAsset(SHAHEEN_ART),rig=rigGoeland(root),frame=new T.Group(),visual=new T.Group();
 frame.name='SHAHEEN • essai vallée';frame.rotation.order='YXZ';scene.add(frame);visual.name='SHAHEEN • balancement visuel';visual.rotation.order='YXZ';frame.add(visual);root.rotation.y=-Math.PI/2;visual.add(root);
 const motorVisual=createMotorVisual(T,rig);
 const get=n=>{const o=root.getObjectByName(n);if(!o)throw Error('Shaheen / articulation manquante : '+n);return o;};
 const leaves={latG:[get('Porte_laterale_G'),'y',-1.28],latD:[get('Porte_laterale_D'),'y',1.28],
  cabineG:[get('Porte_cabine_G'),'y',1.50],cabineD:[get('Porte_cabine_D'),'y',-1.50],
  trappeG:[get('Trappe_AR_G'),'z',1.24],trappeD:[get('Trappe_AR_D'),'z',1.24]};
 const cabine=get('Cabine'),soute=rig.hold;
 const anchors={pilot:get('Pilote'),feet:get('Pied_Pilote'),left:get('Commande_G'),right:get('Commande_D'),seuil:get('Seuil_Cabine'),rampe:get('Seuil')};
 const docks={};let actor=null,t=0;
 for(const [id,n,defensive]of [['gaby','Gaby',true],['cara','Cara',false]]){
  const legacy=get(n),anchor=legacy.position.clone(),g=new T.Group();g.name='Compagnon '+n+' réel';root.add(g);legacy.visible=false;g.rotation.y=Math.PI/2;g.scale.setScalar(1.13);
  const model=createCompanionModel(T,g,defensive);docks[id]={g,anchor,model,k:1};g.position.copy(anchor);
 }
 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
 // Éclairage intégré au modèle, un seul appoint sans ombres dans la soute.
 const light=new T.PointLight(0xcfe3ff,3.8,8,2);light.position.set(0,2.13,3.6);visual.add(light);
 function attacher(person,toFrame){if(person.root.parent!==(toFrame?visual:scene)){person.root.updateWorldMatrix(true,true);(toFrame?visual:scene).attach(person.root);}}
 function tenir(person){
  frame.updateWorldMatrix(true,true);person.root.updateWorldMatrix(true,true);
  for(const [side,node] of [['L',anchors.left],['R',anchors.right]]){
   const goal=node.getWorldPosition(new T.Vector3()),f=new T.Vector3(0,0,-1).transformDirection(visual.matrixWorld);
   if(person.grip){person.grip(side,goal,visual,f);continue;}
   const b=n=>person.root.getObjectByName(n+'_'+side),h=b('UpperArm'),el=b('ForeArm'),hand=b('Hand');
   if(h&&el&&hand){const pole=visual.localToWorld(new T.Vector3(side==='L'?-.47:.47,1.50,.24));solveChain(h,el,hand,goal,pole);}
  }
 }
 function actorPose(e,dt,inp,view){
  if(!actor)return;const m=e.mode,p=e.transition?.pose;
  const at=(pos,yaw,options={})=>actor.update(t,dt,{position:{x:pos.x,z:pos.z,elevation:pos.y,grounded:pos.grounded!==false,verticalSpeed:pos.vy||0},yaw,velocity:{x:0,y:0,z:0},visible:true,followCampaign:false,...options});
  if(m==='pied'){
   attacher(actor,false);const q=e.pied;if(q.externe)return;   // à pied dans la sortie : le moteur commun anime la personne (sortie-pied.js)
   at(q,q.yaw,{velocity:{x:q.vx,y:q.vy||0,z:q.vz},moving:Math.hypot(q.vx,q.vz)>.04,speed:Math.hypot(q.vx,q.vz),crouched:!!q.crouched,sprint:!!q.sprint,ground:inp.ground||(()=>q.y),station:null,followCampaign:true});
  }else if(m==='transition'&&p){
   attacher(actor,true);
   const v=e.transition;let opts={moving:true,speed:1.2,crouched:p.z<6.2||v.kind==='siege'||v.kind==='quitterSiege',station:null,ground:()=>p.y,velocity:{x:0,y:0,z:-1.2}};
   // Actual Mixed retargeted clips from the verified T01 lot, restricted to
   // sitting/standing; ramp walking uses the regular campaign locomotion.
   if(v.kind==='siege'||v.kind==='quitterSiege')opts.access={poste:'pilote',entre:v.kind==='siege',edge:'left',progress:v.progress};
   at(p,p.yaw,opts);actor.root.position.set(p.x,p.y,p.z);actor.root.rotation.set(0,p.yaw,0);
  }else if(m==='soute'){
   attacher(actor,true);const q=e.cabine;
   const speed=Math.hypot(q.vx||0,q.vz||0);at(q,q.yaw,{moving:speed>.04,speed,crouched:true,ground:()=>q.y,station:null,velocity:{x:q.vx||0,y:0,z:q.vz||0}});
  }else if(m==='pilote'){
   attacher(actor,true);const place={x:0,z:-.04,y:SHAHEEN_FLOOR,yaw:0,kind:'sit',tablet:false};
   actor.setSpots({pilote:place});at(place,0,{station:'pilote',ground:()=>SHAHEEN_FLOOR});tenir(actor);
  }
  // Appareil posé en pente : debout à bord ou sur la rampe, la personne reste droite ; assise, elle suit son siège.
  if((e.devers||e.pente)&&(m==='soute'||m==='transition'&&p)){const k=m==='soute'||/^(embarquer|sortir)$/.test(e.transition.kind)?1:e.transition.kind==='siege'?1-e.transition.progress:e.transition.progress;
   droit.setFromEuler(pli.set(-Math.atan(e.pente||0),0,Math.atan(e.devers||0),'YXZ')).invert();actor.root.quaternion.premultiply(neutre.identity().slerp(droit,k));}
  actor.root.visible=!(view==='fps'&&m!=='transition');actor.root.updateWorldMatrix(true,true);
 }
 const droit=new T.Quaternion(),neutre=new T.Quaternion(),pli=new T.Euler();
 function poser(e,dt,inp,view){
  t+=dt;frame.position.set(e.x,e.y,e.z);frame.rotation.set(-Math.atan(e.pente||0),e.yaw,Math.atan(e.devers||0));
  rig.open(ease(e.ouvrants.rampe));soute.visible=e.phase==='sol'||e.mode!=='pilote'||e.ouvrants.rampe>.01;cabine.visible=soute.visible;light.visible=soute.visible;
  for(const [k,[o,axis,theta]]of Object.entries(leaves)){const q=k.startsWith('cabine')?'cabine':k;o.rotation[axis]=theta*ease(e.ouvrants[q]);if(k.startsWith('cabine'))o.visible=soute.visible;}
  const phase=e.phase==='vol';motorVisual.step(e,dt,inp);
  for(const [id,d]of Object.entries(docks)){
   d.k=Math.max(0,Math.min(1,d.k+(e.spheres[id]?dt:-dt)/1.20));const k=ease(d.k);
   // Docking is a visual action from the original rear station, no combat automation.
   d.g.position.copy(d.anchor);d.g.position.x+=(1-k)*1.12;d.g.position.y+=(1-k)*.9+Math.sin(k*Math.PI)*.17;d.g.position.z+=(id==='gaby'?1:-1)*.34*(1-k);
   const hatch=e.ouvrants[id==='gaby'?'trappeG':'trappeD'];d.g.visible=!(phase&&hatch<.05&&d.k>.98);d.model.update(Math.min(dt,.05),{charging:d.k>.98,flight:d.k<.98,active:true});
  }
  actorPose(e,dt,inp,view);
 }
 return {frame,visual,root,rig,leaves,anchors,docks,poser,get actor(){return actor;},personne(p){actor=p;},snapshot(){return {rampe:rig.ramp.rotation.z,ouvrants:Object.fromEntries(Object.entries(leaves).map(([k,[o,ax]])=>[k,o.rotation[ax]])),spheres:Object.fromEntries(Object.entries(docks).map(([k,d])=>[k,{progress:d.k,display:d.g.visible,model:d.model.stats().revision}])),rotors:rig.rotors.length,motorVisual:motorVisual.snapshot(),actor:actor?.outfit?.()};}};
}
