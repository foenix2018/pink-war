import {sightPoint} from './sight-line.js';

// The world weapon and the camera reticle are intentionally distinct.
// Read the active hand's animated tip, never the shoulder camera.
export function readTpsMuzzle(T,model,hand,out=new T.Vector3()){
 const gun=model?.gun;
 if(!gun)return null;
 const tip=gun.userData?.flashFor?.(hand)||gun.userData?.flash;
 if(tip?.parent){tip.updateWorldMatrix(true,false);return tip.getWorldPosition(out);}
 if(!gun.localToWorld)return null;
 gun.updateWorldMatrix(true,false);
 return gun.localToWorld(out.set(0,.12,-.32));
}
export function tpsShotRay(T,{camera,model,hand,obstacles=[],enemies=[],fallback,origin=new T.Vector3(),direction=new T.Vector3()}){
 camera.updateMatrixWorld(true);camera.getWorldDirection(direction);
 const target=sightPoint(T,camera.position,direction,{obstacles,enemies,range:220});
 if(!readTpsMuzzle(T,model,hand,origin))origin.copy(fallback??camera.position);
 const aim=target.sub(origin);
 // A very close reticle hit need not send the rendered trail backwards
 // through the avatar. The real projectile's wall collision still applies.
 if(aim.lengthSq()>1e-8&&aim.dot(direction)>.02)direction.copy(aim).normalize();
 return {origin,direction};
}
export function tpsAimFrame(T,{camera,enabled,aiming,game,obstacles,enemies,cover}){
 cover?.syncShotHand(enabled?game:null);
 if(!enabled)return {};
 const pose=cover?.shoulderPose();
 if(!aiming)return pose??{};
 camera.updateMatrixWorld(true);
 return {...pose,aim:true,aimHand:game?.nextDualHand,
  aimTarget:sightPoint(T,camera.position,camera.getWorldDirection(new T.Vector3()),{
   obstacles:obstacles??game?.obstacles,enemies:enemies??game?.enemies,range:160})};
}
