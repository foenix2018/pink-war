import {unit,smooth,reducedInteractionMotion} from './interaction-motion.js';
import {createNanoMotePool,nanoNoise as rnd} from './nano-particle-visual.js?v=organique-1';

export function createNanoReloadBeam(T,scene,color){
 const root=new T.Group();root.name='Recharge / flux nano organique';root.visible=false;scene.add(root);
 const beamGeometry=new T.CylinderGeometry(1,1,1,12,1,true);
 const material=(tint,opacity)=>new T.MeshBasicMaterial({color:tint,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 // The transfer is mostly small particles, with a much finer threaded light.
 const halo=new T.Mesh(beamGeometry,material(color,.19)),core=new T.Mesh(beamGeometry,material(0xffffff,.52));
 for(const beam of [halo,core])beam.userData.noWorldShadow=true;
 const reduced=reducedInteractionMotion(),count=reduced?18:52,contact=reduced?3:8,motes=createNanoMotePool(T,root,count+contact,'Transfert nano / poussière, filaments et contact');
 motes.tint(color);root.add(halo,core);
 const axis=new T.Vector3(),up=new T.Vector3(0,1,0),side=new T.Vector3(),normal=new T.Vector3(),mid=new T.Vector3();
 function update(source,target,time,progress,gain=1){
  root.visible=true;progress=unit(progress);gain=unit(gain);time=Number.isFinite(time)?time:0;
  const length=axis.subVectors(target,source).length();
  if(length<.015){root.visible=false;motes.hide();return;}
  axis.divideScalar(length);side.crossVectors(axis,up);
  if(side.lengthSq()<.001)side.set(1,0,0);else side.normalize();
  normal.crossVectors(axis,side);mid.copy(source).lerp(target,.5);
  const energy=(.15+.85*smooth(Math.min(progress,1-progress)*10))*gain*(reduced?.65:1),flicker=reduced?1:.95+.05*Math.sin(time*61);
  halo.position.copy(mid);halo.quaternion.setFromUnitVectors(up,axis);halo.scale.set(.011*flicker,length,.011*flicker);halo.material.opacity=.19*energy;
  core.position.copy(mid);core.quaternion.copy(halo.quaternion);core.scale.set(.0028*flicker,length,.0028*flicker);core.material.opacity=.52*energy;
  for(let i=0;i<count;i++){
   const travel=reduced?(i+.5)/count:((time*(1.9+(i%7)*.09)+i*.6180339887)%1+1)%1;
   const phase=(reduced?0:time)*(8+2*rnd(i+9))+i*2.39996+4.4*travel;
   const radius=(.005+.037*Math.sin(Math.PI*travel))*(.26+.78*rnd(i+410));
   const a=Math.cos(phase)*radius,b=Math.sin(phase)*radius;
   const x=source.x+axis.x*length*travel+side.x*a+normal.x*b;
   const y=source.y+axis.y*length*travel+side.y*a+normal.y*b;
   const z=source.z+axis.z*length*travel+side.z*a+normal.z*b;
   const pulse=reduced?1:.82+.18*Math.sin(time*21+i*1.63)**2;
   const size=(.019+.014*rnd(i+92))*(i%11===0?1.35:1)*pulse*(.66+.34*energy);
   motes.put(i,x,y,z,size,size*(i%8===0?1.54:1.1),size*.90,phase*.69);
  }
  // Soft corona around the end of the stream, not a faceted solid block.
  for(let i=0;i<contact;i++){
   const t=(reduced?0:time)*10.4+i*2.39996,rad=(.007+.017*rnd(i+81))*(.55+.45*progress),a=Math.cos(t)*rad,b=Math.sin(t)*rad;
   const along=.007*Math.sin(t*.7),size=(.021+.011*rnd(i+193))*(.6+.4*flicker);
   motes.put(count+i,target.x+side.x*a+normal.x*b+axis.x*along,target.y+side.y*a+normal.y*b+axis.y*along,target.z+side.z*a+normal.z*b+axis.z*along,size,size*1.18,size*.83,t);
  }
  motes.finish(count+contact,.87*energy);
 }
 return {update,hide(){root.visible=false;motes.hide();},get visible(){return root.visible;},dispose(){
  root.removeFromParent();motes.dispose();beamGeometry.dispose();halo.material.dispose();core.material.dispose();
 }};
}
