import {chargerChasseur} from './shaheen-c-hangar.js?v=1';
import {createMotorVisual} from './shaheen-motor-panel.js?v=1';
import {combatChasseur} from './shaheen-c-combat.js?v=2-tap';

export async function monterChasseur(T,scene,stationne,terrain,place,interieur){
 const frame=new T.Group(),visual=new T.Group(),root=stationne?.clone(true)??await chargerChasseur();
 frame.name='Shaheen C / vol';scene.add(frame);frame.add(visual);visual.add(root);
 root.position.set(0,.023,0);root.rotation.set(0,-Math.PI/2,0);root.visible=true;
 const get=n=>root.getObjectByName(n),axes=['AV_G','AV_D','AR_G','AR_D'];
 const rig={rotors:axes.map(k=>get('Rotor_'+k)),ramp:get('Verriere')};
 const moteurs=createMotorVisual(T,rig),pieds=axes.map(k=>get('Train_'+k)),regard=get('Regard'),manche=get('Manche');
 const sphere=get('Sphere'),ombre=get('B03_Ombre'),vitre=rig.ramp.children.find(o=>o.material?.transparent);
 const teinte=vitre.material.opacity;
 vitre.material=vitre.material.clone();vitre.material.depthWrite=false;vitre.material.side=T.DoubleSide;vitre.material.forceSinglePass=true;
 // L'ombre au sol ne suit ni le roulis de présentation ni le train rentrant.
 if(ombre){frame.add(ombre);ombre.rotation.y=-Math.PI/2;ombre.material=ombre.material.clone();}
 const combat=await combatChasseur(T,scene,root,terrain,place,interieur);
 const siege={x:0,z:-.76,y:.45,yaw:0,kind:'sit',tablet:false};
 let acteur,t=0;
 function personne(a){acteur=a;a.setSpots({pilote:siege});}
 function poser(e,dt,input,view){
  t+=dt;frame.position.set(e.x,e.y,e.z);frame.rotation.set(-Math.atan(e.pente||0),e.yaw,Math.atan(e.devers||0),'YXZ');
  const fp=e.mode==='pilote'&&view==='fps',hauteur=Math.max(0,e.y-e.sol),k=T.MathUtils.clamp((hauteur-.3)/1.8,0,1);
  if(ombre){ombre.position.y=.029-hauteur;ombre.visible=hauteur<2.8;ombre.material.opacity=1-hauteur/2.8;}
  const ouvert=e.ouvrants.cabine;
  rig.ramp.rotation.z=-.76*ouvert*ouvert*(3-2*ouvert);
  sphere.visible=!!(e.spheres.gaby||e.spheres.cara);
  vitre.material.opacity=fp?.054:teinte;
  pieds.forEach((p,i)=>{p.rotation.z=(i<2?1:-1)*k*2.26;});
  manche.rotation.x=-(input.x||0)*.20;manche.rotation.z=(input.z||0)*.22;
  moteurs.step(e,dt,input);
  if(!acteur)return;
  const dehors=e.mode==='pied',parent=dehors?scene:visual;
  if(acteur.root.parent!==parent)parent.add(acteur.root);
  if(dehors&&e.pied.externe)return;
  const q=dehors?e.pied:e.transition?(e.transition.pose??e.transition.from):siege;
  const vitesse=dehors?Math.hypot(q.vx,q.vz):0;
  acteur.update(t,dt,{position:{x:q.x,z:q.z,elevation:q.y},yaw:q.yaw,velocity:{x:q.vx||0,y:0,z:q.vz||0},
   visible:true,followCampaign:false,ground:()=>q.y,station:e.mode==='pilote'?'pilote':null,moving:vitesse>.04,speed:vitesse,crouched:!!q.crouched,
   ...(e.transition?{access:{poste:'pilote',entre:e.transition.kind==='monterC',edge:e.cote<0?'left':'right',progress:e.transition.progress}}:{})});
  if(e.transition){acteur.root.position.set(q.x,q.y,q.z);acteur.root.rotation.set(0,q.yaw,0);}
  acteur.root.visible=!(fp||dehors&&view==='fps');
 }
 const direction=new T.Vector3(),focus=new T.Vector3(),dst=new T.Vector3();
 function camera(cam,e,view,pitch,limite,abrite){
  if(view==='fps'){
   regard.getWorldPosition(cam.position);
   const tilt=.158-pitch;
   cam.up.set(0,1,0).transformDirection(visual.matrixWorld);
   cam.lookAt(direction.set(0,-Math.sin(tilt),-Math.cos(tilt)).transformDirection(visual.matrixWorld).add(cam.position));
   cam.up.set(0,1,0);cam.fov=2*Math.atan(Math.max(.423,.625/cam.aspect))*180/Math.PI;
  }else{
   const d=(cam.aspect<1?10:8.6)+e.allure*1.6;
   focus.set(e.x,e.y+1.4,e.z);
   dst.set(e.x+Math.sin(e.yaw)*d,e.y+3.45-pitch*3.1,e.z+Math.cos(e.yaw)*d);
   if(abrite)dst.y=Math.min(4.32,dst.y);
   limite(focus,dst);cam.position.copy(dst);cam.lookAt(focus);cam.fov=62+9*e.allure;
  }
 }
 return {root,frame,visual,rig,anchors:{seuil:get('Pilote')},poser,personne,camera,...combat};
}
