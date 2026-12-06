import {createCompanionModel} from './companion-model.js';
import {solveChain} from './hero-posing.js';
import {GRIP,createGlove} from './hands.js';
import {ease,reunionAt,reunionCamera,GARDEN_REUNION as G,REUNION_MARKS,REUNION_IMPACT,SPHERE_DIALOGUE,SPHERE_ECHO_AT,SPHERE_EXCHANGE_DURATION} from './m09-reunion-rules.js';

const casting=['ghju','lylu'];
export function createReunionFilm(T,scene,{createBrute,low=false}={}){
 const root=new T.Group();root.name='N09 / Interprètes des retrouvailles';scene.add(root);
 const spheres=casting.map(id=>{
  const object=new T.Group();object.name=id==='ghju'?'GAB-1 / retrouvailles':'CAR-14 / retrouvailles';object.visible=false;root.add(object);
  return {object,model:createCompanionModel(T,object,id==='ghju')};
 });
 const set=new Map(),q=new T.Quaternion(),rigQ=new T.Quaternion(),position=new T.Vector3(),fix=new T.Vector3();
 let machine=null,active=false,lastLine=null;
 function attach(id,model,kit){
  if(set.has(id)||!model||!kit)return;
  const gloves=[true,false].map(mirror=>{
   const g=createGlove(kit.gloves,{mirror,sleeve:false,arm:false});
   g.visible=false;model.root.add(g);return g;
  });
  set.set(id,{model,gloves});
 }
 function restore(){
  if(!active)return;
  active=false;lastLine=null;
  for(const {model,gloves} of set.values()){
   model.gun.visible=true;if(model.freeHand)model.freeHand.visible=true;
   gloves.forEach(h=>h.visible=false);
  }
  spheres.forEach(v=>v.object.visible=false);
  if(machine)machine.visible=false;
 }
 function point(model,j,hand,contact,elapsed,react,sideOfHero){
  const arm=model.arms[j];if(!arm?.upper||!arm.hand)return;
  const side=j===0?-1:1;
  const wrist=model.root.localToWorld(new T.Vector3(side*(.21+.015*contact),.91+.49*contact-.10*react,-.035-.44*contact));
  if(contact>0)wrist.lerp(new T.Vector3(sideOfHero*.055,35.27,-21.46),contact);
  const pole=model.root.localToWorld(new T.Vector3(side*.43,1.04,.18));
  solveChain(arm.upper,arm.fore,arm.hand,wrist,pole);model.root.updateMatrixWorld(true);
  hand.visible=true;hand.userData.animate({relax:.82+contact*.13},elapsed,side);
  q.copy(model.root.getWorldQuaternion(rigQ)).invert().multiply(arm.hand.getWorldQuaternion(new T.Quaternion())).multiply(hand.userData.rlh.quaternion.clone().invert());
  hand.quaternion.copy(q);
  position.copy(model.root.worldToLocal(arm.hand.getWorldPosition(new T.Vector3())));
  fix.fromArray(GRIP.wrist).multiply(hand.scale).applyQuaternion(hand.quaternion);
  hand.userData.setBasePosition(position.sub(fix).toArray());
 }
 function update(state,dt,camera,{reduced=false,xr=false}={}){
  if(!state||!['film','sphere'].includes(state.phase)){restore();return null;}
  active=true;
  const t=state.elapsed,exchange=state.phase==='sphere',s=reunionAt(t,state.broken), impact=exchange?0:s.age;
  const crossing=ease(0.0,1.12,impact),reaction=ease(0,.35,impact);
  const close=exchange?0:ease(4.5,10.6,t);
  const greeting=exchange?0:s.contact;
  for(const [i,id] of casting.entries()){
   const isGhju=i===0,side=isGhju?-1:1,mark=REUNION_MARKS[id],actor=set.get(id);
   const x=mark.x+side*(exchange?.36:.90*(1-close)+.82*reaction),z=mark.z+(exchange?.03:isGhju?.45*(1-close)+.40*reaction:-.30*(1-close)+.20*reaction);
   if(actor){
    const {model,gloves}=actor,body=model.root;
    body.visible=true;body.position.set(x,34.02,z);
    body.rotation.y=side*(Math.PI*.50-.08)-1.75*reaction*Number(isGhju)+.07*(1-close)+.18*reaction*Number(!isGhju);
    model.animate(t,!exchange&&(t<10.6||impact>0&&impact<.38),0,0,0,Math.max(dt,.016),{unarmed:true});
    model.gun.visible=false;if(model.freeHand)model.freeHand.visible=false;
    model.actor?.bone('Head')?.rotateY((isGhju?-.10:.12)*greeting);
    model.actor?.bone('Head')?.rotateX((isGhju?-.02:.08)*greeting+(exchange?.17:0));
    body.updateMatrixWorld(true);
    for(const [j,g] of gloves.entries())point(model,j,g,j===(isGhju?1:0)?greeting:0,Math.max(dt,.016),reaction,side);
    model.actor?.skeleton.update();
   }
   const v=spheres[i],converge=exchange?ease(2,SPHERE_ECHO_AT,t)*(1-ease(9.2,SPHERE_EXCHANGE_DURATION,t)):.22*greeting;
   v.object.visible=true;
   v.object.position.set(x+side*(.56-1.10*converge),36.02-.14*converge+Math.sin(t*2.35+i)*.047,z-.30+.51*converge);
   v.object.lookAt(-side,36.03,-21.6);const echo=exchange?Math.sin(Math.PI*ease(SPHERE_ECHO_AT,SPHERE_ECHO_AT+1.25,t)):0;
   v.model.update(dt,{pulse:exchange?.16+.16*converge+.54*echo:.14*greeting});
  }
  if(!exchange&&t>=REUNION_IMPACT){
   if(!machine){machine=createBrute?.();if(machine){machine.name='Brute / traversée de la verrière';root.add(machine);}}
   if(machine){
    machine.visible=true;
    machine.position.set(9.7+(G.impact.x-9.7)*crossing,34.01+Math.sin(Math.PI*crossing)*.55,G.impact.z+(1-crossing)*.31);
    machine.rotation.y=1.30+.24*crossing;
    machine.userData.animate?.(t,.22,true,{hp:600,maxHp:600,phase:.22,form:'brute',yaw:machine.rotation.y},t);
   }
  }else if(machine)machine.visible=false;
  if(!xr&&camera){
   const shot=exchange?{eye:[-.25,35.87,-18.54],look:[0,35.96,-21.72],fov:48}:reunionCamera(t,reduced);
   camera.position.set(...shot.eye);camera.lookAt(...shot.look);camera.fov=shot.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  }
  const line=exchange?SPHERE_DIALOGUE.find(o=>t>=o.at&&t<o.until):s.line;
  const changed=line!==lastLine;lastLine=line;
  return {line,changed,exchange,age:!exchange&&t>=REUNION_IMPACT?s.age:null};
 }
 return {attach,update,restore,stats:()=>({actors:set.size,spheres:spheres.filter(o=>o.object.visible).length,brute:!!machine?.visible}),
  dispose(){restore();root.removeFromParent();for(const s of spheres)s.model.dispose();for(const {gloves} of set.values())for(const h of gloves){h.removeFromParent();h.userData.dispose?.();}}};
}
