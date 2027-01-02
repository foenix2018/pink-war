// The prisoner is the native adult GHJU, not an armour level of the rescuer.
// Reuse the canonical skinned outfit, face, soles, expressions and baked clips.
import * as T from './vendor/three.webgpu.min.js';
import {createCivilHero} from './lylu-civil-hideout.js';
import {solveChain} from './hero-posing.js';

export async function createPrisonCivilGhju(scene,{phone=false,createSidearm,load}={}){
 const civil=await createCivilHero(scene,{characterId:'ghju',maxTextureEdge:phone?512:1024,load});
 const {root}=civil;
 civil.setStowed(null,[],false);
 civil.setExpression({Smile:0,Focus:.42,Surprise:0}); // keep blinking, never play the carefree refuge smile
 const arms=['L','R'].map(s=>['UpperArm','ForeArm','Hand'].map(k=>root.getObjectByName(k+'_'+s)));
 const legs=['L','R'].map(s=>['Thigh','Shin','Foot'].map(k=>root.getObjectByName(k+'_'+s)));
 const gun=new T.Group();gun.name='GHJU / objet remis par LYLU';gun.visible=false;arms[1][2].add(gun);
 gun.position.y=.056; // centre de la paume civile, pas le point d'attache du gant blindé
 const [goal,point,pole,v]=Array.from({length:4},()=>new T.Vector3());
 const q=new T.Quaternion(),rootQ=new T.Quaternion(),aimQ=new T.Quaternion(),angles=new T.Euler();
 const motionPosition={x:0,z:0,elevation:0,grounded:true},zeroVelocity={x:0,y:0,z:0};
 let loadedProp=false,aimWeight=0,kick=0,wasFiring=false;
 const restore=[],saved=new Map(),fingerQ=new T.Quaternion(),bendAxis=new T.Vector3(0,0,1);
 const fingers=['Left','Right'].map((side,i)=>['Index','Middle','Ring','Pinky','Thumb'].flatMap((f,k)=>
  [1,2,3].map((n,j)=>({b:root.getObjectByName(side+'Hand'+f+n),angle:(i?1:-1)*[.56,.84,.53][j]*(k===4?.54:k===0?.85:1)})).filter(s=>s.b)));
 function keep(b){let r=saved.get(b);if(!r)saved.set(b,r=new T.Quaternion());r.copy(b.quaternion);restore.push(b);}
 function curl(i,w){for(const {b,angle} of fingers[i]){keep(b);b.quaternion.multiply(fingerQ.setFromAxisAngle(bendAxis,angle*w));}}
 // Only local visual rotations change: restore them before the next native gait sample.
 function pose(chain,target,poleWorld){
   keep(chain[0]);keep(chain[1]);
   solveChain(...chain,target,poleWorld);
 }
 const model={root,gun,equipmentLevel:0,setLevel(){return 0;},appearance:'ghju-civil-v6',
  jointPositions:()=>civil.jointPositions(),snapshot:()=>civil.snapshot(),
  dispose(){
   // Shared display/gear prototypes belong to the game, not this captive.
   gun.removeFromParent();
   for(const name of ['Civil / harnais de mission','Civil / étui magnétique cuisse gauche','Civil / étui magnétique cuisse droite'])root.getObjectByName(name)?.removeFromParent();
   civil.releaseRenderResources();
   const mats=new Set(),skeletons=new Set();root.traverse(o=>{if(o.isMesh){for(const m of [].concat(o.material||[]))mats.add(m);if(o.skeleton)skeletons.add(o.skeleton);}});
   for(const m of mats)m.dispose();for(const s of skeletons)s.dispose();
   for(const o of civil.tablet.children){o.geometry?.dispose();o.material?.dispose();}
   root.removeFromParent();civil.tablet.removeFromParent();
  },
  animate(time,moving=false,_shot=0,aim=0,_reload=0,dt=1/60,ctx={}){
   for(const b of restore)b.quaternion.copy(saved.get(b));restore.length=0;
   const fall=ctx.fall,grips=fall?.gripTargets,catching=Array.isArray(grips)&&grips.length===2&&grips.every(a=>a?.length===3&&a.every(Number.isFinite));
   const p=root.position;motionPosition.x=p.x;motionPosition.z=p.z;motionPosition.elevation=p.y;
   // Visual pose and any sole adjustments must not move the escort's path or checkpoint.
   const speed=Number(ctx.speed)||0;
   civil.update(time,dt,{position:motionPosition,yaw:root.rotation.y,speed,velocity:ctx.velocity||zeroVelocity,
    moving:!!moving,sprint:!!ctx.sprint||speed>3.1,crouched:!!ctx.crouched,visible:root.visible,followCampaign:false});
   p.set(motionPosition.x,motionPosition.elevation,motionPosition.z);
   if(!root.visible)return;
   if(catching){
    for(let i=0;i<2;i++){
     const w=Math.min(1,Math.max(0,fall.gripMix??fall.w??1)),sign=i?1:-1;
     const arm=arms[i],wrist=arm[2];wrist.getWorldPosition(point);
     goal.fromArray(grips[i]);point.lerp(goal,w);
     pose(arm,point,root.localToWorld(pole.set(sign*.51,1.05,.08)));curl(i,w);
     // Small knee flexion only after lift; no change to soles while boarding.
     const hang=Math.min(1,Math.max(0,fall.suspensionBlend||0));
     if(hang>0){const leg=legs[i];leg[2].getWorldPosition(point);root.worldToLocal(point);point.y+=hang*(i?.105:.08);point.z+=hang*(i?.17:.14);
      pose(leg,root.localToWorld(point),root.localToWorld(pole.set(sign*.14,.55,-.48)));}
    }
    return;
   }
   const receive=Math.min(1,Math.max(0,Number(ctx.receive)||0));
   if(!gun.visible&&!receive){aimWeight=0;kick=0;wasFiring=false;return;}
   const firing=gun.visible&&!!ctx.firing;kick=firing&&!wasFiring?1:kick*Math.exp(-Math.max(0,dt)*20);wasFiring=firing;
   if(gun.visible&&!loadedProp&&createSidearm){const display=createSidearm();if(display){display.scale.multiplyScalar(.88);gun.add(display);loadedProp=true;}}
   aimWeight+=(Math.min(1,Math.max(0,Number(ctx.defending||ctx.aim||aim)||0))-aimWeight)*(1-Math.exp(-Math.max(0,dt)*12));
   const right=arms[1],shoulder=right[0].getWorldPosition(v);root.worldToLocal(shoulder);
   const armed=gun.visible?1:receive;
   right[2].getWorldPosition(point);
   goal.set(shoulder.x-.035,shoulder.y-.26+.19*Math.max(aimWeight,receive),shoulder.z-.19-.21*Math.max(aimWeight,receive));goal.y+=.018*kick;goal.z+=.021*kick;
   point.lerp(root.localToWorld(goal),armed);
   pose(right,point,root.localToWorld(pole.set(.44,shoulder.y-.23,.06)));
   if(gun.visible){
    curl(1,1);
    // The existing wrist drives the prop. Keep her low-ready/escort orientation independent of idle wrist roll.
    right[2].getWorldQuaternion(q);root.getWorldQuaternion(rootQ);
    aimQ.setFromEuler(angles.set(-.65*(1-aimWeight)+.075*kick,0,-.045));
    gun.quaternion.copy(q.invert().multiply(rootQ).multiply(aimQ));
   }
  }
 };
 return {model};
}
