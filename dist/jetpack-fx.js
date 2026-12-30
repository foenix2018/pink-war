import * as T from './vendor/three.webgpu.min.js';
import {suitCapabilities} from './armor-progression.js';
import {createNPS03Model,NPS03_EXIT_Y,NPS03_OFFSET_Z,NPS03_SCALE} from './nps03-model.js?v=ajustement-229';

// Rig bind frame in metres. The attachment follows the upper back of the equipped armor.
export const JETPACK_MOUNT=Object.freeze({x:0,y:1.43,z:.205});
const BACK_CONTACT=.188,PAD_CLEARANCE=.017;
const SMOKE=56,LOW_FUEL=.2;
const clamp=T.MathUtils.clamp;

function flameGeometry(radius,length,hot,cool,segments=12){
 const g=new T.ConeGeometry(radius,length,segments,1,true);
 g.rotateZ(Math.PI);g.translate(0,-length/2,0);
 const p=g.attributes.position,color=new Float32Array(p.count*4),a=new T.Color(),h=new T.Color(hot),c=new T.Color(cool);
 for(let i=0;i<p.count;i++){
  const t=clamp(-p.getY(i)/length,0,1);a.copy(h).lerp(c,t);
  color.set([a.r,a.g,a.b,(1-t)**1.4*.95],i*4);
 }
 g.setAttribute('color',new T.BufferAttribute(color,4));return g;
}

export function createJetpackFX(root,anchor,{masculine=false}={}){
 root.updateMatrixWorld(true);
 const mount=new T.Group();mount.name='AÉGIS · NPS-03';mount.visible=false;
 const bindOrigin=anchor.worldToLocal(root.localToWorld(new T.Vector3(JETPACK_MOUNT.x,JETPACK_MOUNT.y,0)));
 const bindDepth=anchor.worldToLocal(root.localToWorld(new T.Vector3(JETPACK_MOUNT.x,JETPACK_MOUNT.y,1))).sub(bindOrigin);
 function setBackSurface(z=BACK_CONTACT){
  mount.position.copy(bindOrigin).addScaledVector(bindDepth,z+PAD_CLEARANCE);
 }
 setBackSurface();
 // The spine's bind axes differ from the root's axes.
 mount.quaternion.copy(anchor.getWorldQuaternion(new T.Quaternion()).invert().multiply(root.getWorldQuaternion(new T.Quaternion())));
 anchor.add(mount);
 const accent=masculine?0x79b9ed:0xf27ab8,lightColor=masculine?0x8acbff:0xf9b7db;
 let model=null,shownStage=1,advanced=false,age=0,output=0,gauge=1,readLit=-1,readTone=-1;
 let flames=[],burst,readout;
 const materials=[],geometries=[];
 const base=new T.Color(lightColor),amber=new T.Color(0xffb347),red=new T.Color(0xff3b30);
 const hot=new T.Color(0xfff2e0),grey=new T.Color(0x8d96a3),dim=new T.Color(0x27323d),color=new T.Color();
 const matrix=new T.Matrix4(),particle=new T.Vector3(),quaternion=new T.Quaternion(),scale=new T.Vector3();
 let smoke;
 function makeModule(){
  model=createNPS03Model(T,accent);mount.add(model.mount);
  const flame=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide});
  const outer=flameGeometry(.043,.40,0xffdca4,lightColor),inner=flameGeometry(.022,.23,0xffffff,0xffaa61,10);
  const gas=flameGeometry(.040,.25,0xffffff,0x71ddff);
  materials.push(flame);geometries.push(outer,inner,gas);
  flames=model.nozzles.map(nozzle=>{
   const exit=new T.Group();exit.position.y=NPS03_EXIT_Y;exit.scale.setScalar(1/NPS03_SCALE);exit.visible=false;nozzle.add(exit);
   const plume=new T.Mesh(outer,flame),core=new T.Mesh(inner,flame);plume.name=core.name='Jetpack / flame';exit.add(plume,core);
   return {nozzle,exit,plume,core};
  });
  burst=new T.Mesh(gas,flame);burst.name='NPS-03 / impulsion pneumatique';
  burst.position.set(0,-1.5*NPS03_SCALE,NPS03_OFFSET_Z+.08*NPS03_SCALE);burst.visible=false;mount.add(burst);
  const puff=new T.IcosahedronGeometry(1,1);
  const mist=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.13,depthWrite:false});
  materials.push(mist);geometries.push(puff);
  smoke=new T.InstancedMesh(puff,mist,SMOKE);smoke.name='Jetpack / smoke particles';smoke.frustumCulled=false;smoke.count=0;mount.add(smoke);
  smoke.setColorAt(0,base);
  // Five reserve indicators per side on the two convex nano cartridges.
  const lens=new T.SphereGeometry(.027,8,6);
  const screen=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});materials.push(screen);geometries.push(lens);
  readout=new T.InstancedMesh(lens,screen,10);readout.name='NPS-03 / jauges des réserves';model.mount.add(readout);
  for(let i=0;i<10;i++){
   matrix.makeTranslation(i<5?-1.02:1.02,-.69+(i%5)*.42,.768);readout.setMatrixAt(i,matrix);readout.setColorAt(i,base);
  }
 }
 let retract=false;
 function setStage(stage){
  const stowed=stage===7;
  if(stowed!==retract){retract=stowed;shownStage=-1;}
  const {doubleJump,jetpack}=suitCapabilities(stage);
  const visibleStage=jetpack?3:doubleJump?2:1;
  if(visibleStage===shownStage)return;
  shownStage=visibleStage;mount.visible=doubleJump&&!retract;
  if(doubleJump&&!model)makeModule();
  if(!model)return;
  model.setMode(jetpack);readout.visible=jetpack;
  if(advanced!==jetpack||!doubleJump){
   readLit=readTone=-1;output=0;smoke.count=0;burst.visible=false;
   for(const f of flames){f.exit.visible=false;f.nozzle.rotation.set(0,0,0);}
  }
  advanced=jetpack;
 }
 function update(dt,active,fuel=1,{pulse=0,lateral=0,forward=0,bodyPitch=null}={}){
  if(retract)mount.visible=!!active||pulse>0||output>.06;
  if(!mount.visible||!model||dt<=0)return;
  age+=dt;
  burst.visible=pulse>0;
  if(pulse>0){const power=Math.sin(Math.PI*clamp(pulse,0,1)*.86);burst.scale.set(1+.55*(1-pulse),.18+power,1+.55*(1-pulse));}
  if(!advanced)return;
  const running=!!active;
  output+=(Number(running)-output)*(1-Math.exp(-dt*(running?14:10)));
  gauge+=(clamp(fuel,0,1)-gauge)*(1-Math.exp(-dt*12));
  const low=running&&fuel<LOW_FUEL,sputter=low&&Math.sin(age*100)<-.15?.30:1;
  const tiltBlend=1-Math.exp(-dt*16);
  // Follow the smoothed lean through reversals. In forward flight direct
  // the plume past the cape, retaining a downward component at full tilt.
  const gimbal=bodyPitch==null ? -clamp(forward/3,-1,1)*.24
    : clamp(bodyPitch*(bodyPitch<0 ? .20 : -.16),-.24,.24);
  const tilt=running?gimbal:0;
  for(let i=0;i<flames.length;i++){
   const {nozzle,exit,plume,core}=flames[i];
   nozzle.rotation.x=T.MathUtils.lerp(nozzle.rotation.x,tilt,tiltBlend);
   nozzle.rotation.z=T.MathUtils.lerp(nozzle.rotation.z,running?-clamp(lateral/2,-1,1)*.24:0,tiltBlend);
   model.rotors[i].rotation.y+=dt*(2+28*output)*(i?1:-1);
   const flicker=.90+.11*Math.sin(age*43+i*2.7);
   exit.visible=output>.025;
   const length=output*flicker*sputter;
   plume.scale.set(.8+.24*output,length,.8+.24*output);core.scale.set(.90,length*.90,.90);
  }
  // Les dix voyants ne sont réécrits (et renvoyés au GPU) que lorsque leur état visible change.
  const lit=Math.ceil(gauge*5),tone=low&&Math.sin(age*38)<-.25?3:gauge>.45?0:gauge>.20?1:2;
  if(lit!==readLit||tone!==readTone){
   readLit=lit;readTone=tone;
   color.copy(tone===1?amber:tone===2?red:base);if(tone===3)color.copy(gauge>.45?base:gauge>.20?amber:red).multiplyScalar(.45);
   for(let i=0;i<10;i++)readout.setColorAt(i,i%5<lit?color:dim);
   readout.instanceColor.needsUpdate=true;
  }
  if(output<.015){smoke.count=0;return;}
  smoke.count=SMOKE;smoke.material.opacity=.13*output;
  for(let i=0;i<SMOKE;i++){
   const nozzle=flames[i%2].nozzle,seed=Math.floor(i/2),t=(age*.9+seed/(SMOKE/2))%1;
   const spread=.012+t*.08,swell=(.012+.055*Math.sqrt(t))*(1-.6*t*t)*output;
   particle.set(Math.sin(seed*7.3+age*4)*spread,NPS03_EXIT_Y*NPS03_SCALE-.028-t*.58,Math.cos(seed*3.9+age*3)*spread);
   particle.applyEuler(nozzle.rotation).addScaledVector(nozzle.position,NPS03_SCALE);particle.z+=NPS03_OFFSET_Z;
   scale.set(swell*1.15,swell*1.55,swell*1.15);matrix.compose(particle,quaternion,scale);smoke.setMatrixAt(i,matrix);
   color.copy(hot).lerp(base,Math.min(1,t*3.2)).lerp(grey,t);smoke.setColorAt(i,color);
  }
  smoke.instanceMatrix.needsUpdate=true;smoke.instanceColor.needsUpdate=true;
 }
 /** Sorties réelles des tuyères dans le monde (position, orientation : la flamme part vers −y). Vide sans réacteur monté. */
 const sortiesMonde=[0,1].map(()=>({position:new T.Vector3(),quaternion:new T.Quaternion()}));
 function sorties(){if(!mount.visible||!flames.length)return [];return flames.map((f,i)=>{const s=sortiesMonde[i]||(sortiesMonde[i]={position:new T.Vector3(),quaternion:new T.Quaternion()});f.exit.updateWorldMatrix(true,false);f.exit.getWorldPosition(s.position);f.exit.getWorldQuaternion(s.quaternion);return s;});}
 return {root:mount,setStage,setBackSurface,sorties,update,dispose(){
  mount.removeFromParent();model?.dispose();smoke?.dispose();readout?.dispose();
  for(const g of geometries)g.dispose();for(const m of materials)m.dispose();
 }};
}
