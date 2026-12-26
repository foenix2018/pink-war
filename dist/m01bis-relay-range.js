import {projectileContact} from './projectile-contact.js';
import {recoverStationEclipse} from './eclipse-knife.js?v=range-recovery-1';
// Shots between encounters hit visible station geometry without advancing a second AI simulation.
// Trace each pellet once at launch, then move it at the same speed as the encounter projectile.
// `props` (caméras, tourelles) : { findHit(départ, arrivée, max), impact(cible, partie) } ; un appareil ORDRE se détruit aussi hors combat.
export function createStationRange(T, targets, knifePlacement=null, props=null) {
 const ray=new T.Raycaster(),direction=new T.Vector3(),normalMatrix=new T.Matrix3(),normal=new T.Vector3();
 const hits=[],pending=new Map();
 function trace(object){
  if(!object?.visible)return;
  if(object.isMesh&&!object.userData.noProjectileContact){
   const material=object.material;
   if(material?.visible!==false&&!(material?.transparent&&material.opacity<.75))
    object.raycast(ray,hits);
  }
  for(const child of object.children)trace(child);
 }
 function visibleRoots(){
  const roots=targets().filter(root=>root?.visible);
  for(const root of roots)root.updateWorldMatrix(true,true);
  return roots;
 }
 function nearest(origin,dir,far,roots){
  ray.ray.origin.copy(origin);ray.ray.direction.copy(dir);ray.near=.015;ray.far=far;hits.length=0;
  let hit=null;for(const root of roots)trace(root);
  for(const h of hits)if(!hit||h.distance<hit.distance)hit=h;
  return hit;
 }
 const origin=new T.Vector3(),unit=new T.Vector3();
 function step(game,dt) {
  const events=[];let roots=null;
  for(let i=game.bullets.length-1;i>=0;i--){
   const b=game.bullets[i],speed=direction.set(b.vx,b.vy,b.vz).length();
   if(speed<.01){game.bullets.splice(i,1);continue;}
   let path=pending.get(b.id);
   if(!path){
    // Matrices change once per frame, even when a pellet group contains eight rays.
    roots??=visibleRoots();
    const hit=nearest(origin.set(b.x,b.y,b.z),unit.copy(direction).divideScalar(speed),Math.min(56,b.life*speed),roots);
    path={left:(hit?.distance??ray.far)/speed,impact:null};
    const reach=hit?.distance??ray.far,aim=ray.ray.direction;
    const prop=props&&!b.hostile&&!b.partner&&!b.companion&&!b.phaseKnife?props.findHit(b,{x:b.x+aim.x*reach,y:b.y+aim.y*reach,z:b.z+aim.z*reach},1):null;
    if(prop){
     const d=prop.t*reach;path.left=d/speed;path.prop=prop;
     path.impact={type:'impact',x:b.x+aim.x*d,y:b.y+aim.y*d,z:b.z+aim.z*d,surface:'metal',
      ...projectileContact(b,null,'torso',prop,{x:-aim.x,y:-aim.y,z:-aim.z}),
      bulletId:b.id,weapon:b.weapon,power:b.power,splash:b.splash,trailStart:{x:b.originX,y:b.originY,z:b.originZ}};
    }
    if(b.phaseKnife)path.knifePoint=hit?.point.clone()??new T.Vector3(b.x,b.y,b.z).addScaledVector(ray.ray.direction,ray.far);
    if(hit&&!prop){
     normal.copy(hit.normal||hit.face?.normal||T.Object3D.DEFAULT_UP).applyNormalMatrix(normalMatrix.getNormalMatrix(hit.object.matrixWorld));
     if(normal.dot(ray.ray.direction)>0)normal.negate();
     const materials=hit.object.material,m=Array.isArray(materials)?materials[hit.face?.materialIndex]:materials;
     path.impact={type:'impact',x:hit.point.x,y:hit.point.y,z:hit.point.z,
      surface:m?.metalness>.35?'metal':'concrete',normal:{x:normal.x,y:normal.y,z:normal.z},
      bulletId:b.id,weapon:b.weapon,power:b.power,splash:b.splash,
      ...(hit.object.userData.stationTag?{stationTag:hit.object.userData.stationTag,stationChannel:hit.object.userData.stationChannelForFace?.(hit.faceIndex)??hit.object.userData.stationChannel,hostile:!!b.hostile,companion:!!b.companion}:{}),
      trailStart:{x:b.originX,y:b.originY,z:b.originZ}};
    }
    pending.set(b.id,path);
   }
   path.left-=dt;
   if(path.left<=0){
    if(path.impact)events.push(path.impact);
    if(path.prop)props.impact(path.prop,game);
    if(path.knifePoint)game.settleEclipse?.(path.knifePoint,b,knifePlacement);
    pending.delete(b.id);game.bullets.splice(i,1);
   }else{b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;}
  }
  recoverStationEclipse(game,(a,b)=>{
   const distance=direction.set(b.x-a.x,b.y-a.y,b.z-a.z).length();
   if(distance<=.06)return false;
   ray.ray.origin.set(a.x,a.y,a.z);ray.ray.direction.copy(direction).divideScalar(distance);
   ray.near=.015;ray.far=distance-.035;hits.length=0;
   roots??=targets().filter(root=>root?.visible);
   for(const root of roots){root.updateWorldMatrix(true,true);trace(root);}
   return hits.length>0;
  });
  return events;
 }
 function sightOnTagHit(origin,dir,tag,focus){
  if(focus){
   focus.updateWorldMatrix(true,true);
   const candidate=nearest(origin,dir,56,[focus]);
   if(candidate?.object.userData.stationTag!==tag)return null;
  }
  const hit=nearest(origin,dir,56,visibleRoots());
  if(hit?.object.userData.stationTag!==tag)return null;
  return {point:hit.point,channel:hit.object.userData.stationChannelForFace?.(hit.faceIndex)??hit.object.userData.stationChannel};
 }
 return {step,sightOnTagHit,sightOnTag:(o,d,t,f)=>sightOnTagHit(o,d,t,f)?.point??null,clear(game){pending.clear();if(game)game.bullets.length=0;}};
}
