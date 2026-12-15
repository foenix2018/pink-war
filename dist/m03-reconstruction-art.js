import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {attachM03ReconstructionWater} from './m03-reconstruction-water.js?v=pw-water-3';
import {attachM03OrderLooms} from './m03-order-looms.js';
import {createM03OrderProps,orderLightSpill} from './m03-order-props.js';
import {createM03FactoryMotion} from './m03-factory-motion.js';
import {createM03PerimeterLights} from './m03-perimeter-lights.js';

export function createM03Art(T,scene,{sector,compact=false,webgpu=false}){
  const {avenue,annexe,atelier,depot,ambulance,meta,mid={}}=sector;
  let powered=false, room=false, selectionHash='',factory,perimeter,order,looms;
  const taken=new Set(),power={annexe:false,viaduc:false,usine:true},movable={cellule:false,barriere:false,remorque:false},doorNodes=[],arms=[],terminal={Train:[],Rampe:[],Remorque:[],Bretelle:[]};
  const origins=new Map();
  const devices={kit:[],verin:[],cellules:[]},poweredMaterials=new Map();
  const originalName=o=>o.userData.name||o.name;
  const rig=new T.Group();rig.name='Ambulance d’Inès';rig.add(ambulance);
  const hemisphere=new T.HemisphereLight(0xa6c5ed,0x514c4a,1.08);
  const night=new T.DirectionalLight(0xb9cafa,1.36);night.position.set(-11,27,6);
  const lamps=Array.from({length:compact?3:6},()=>new T.PointLight(0xffffff,0,12,2));
  const localLights=[...meta.lights,...orderLightSpill.filter(l=>l.id.startsWith('Usine /')?!!mid.usine:!!meta.landmarks)];
  let roadWater=null;
 const tech=createTechnicalFloorKit(T,atelier,{low:compact});
  tech.add('atelier',{x1:11.05,x2:31.17,z1:-25.16,z2:-13.65},{y:.149,details:true,approach:false});
  function build(){
    roadWater?.dispose();
    roadWater=attachM03ReconstructionWater(T,[avenue,annexe,atelier,depot,...Object.values(mid)],{webgpu,compact});
    scene.background=new T.Color(0x0d1523);
    scene.fog=new T.FogExp2(0x1e2839,.011);
    scene.add(avenue,annexe,atelier,depot,...Object.values(mid),rig,hemisphere,night,...lamps);
    annexe.traverse(o=>{
      if(/Kit médical/.test(originalName(o)))devices.kit.push(o);
      if(!o.isMesh)return;
      if(compact&&o.material?.transmission>0){
        o.material.transmission=0;o.material.transparent=true;
        o.material.opacity=.26;o.material.depthWrite=false;
      }
      const mats=Array.isArray(o.material)?o.material:[o.material];
      for(const m of mats)if(m&&/dalle médicale|voyant sous tension|écran diagnostic/.test(m.name)){
        if(!poweredMaterials.has(m))poweredMaterials.set(m,m.emissiveIntensity);
        m.emissiveIntensity=0;
      }
    });
    for(const [root,id,prefix] of [[atelier,'verin','Vérin ·'],[depot,'cellules','Cellule ·']])
      root.traverse(o=>{if(originalName(o).startsWith(prefix))devices[id].push(o);});
    factory=createM03FactoryMotion(T,mid.usine);
    if(mid.perimetre)perimeter=createM03PerimeterLights(T,scene);
    order=createM03OrderProps(T,scene,{street:!!meta.landmarks,factory:!!mid.usine});
    looms=attachM03OrderLooms(T,scene,{depot:!!meta.bundles?.depot,poste:!!mid.poste,usine:!!mid.usine});
    looms.setCircuitPower('m03-poste',power.viaduc);
    mid.cour?.traverse(o=>{if(/^PW_Door_R-0[12]_/.test(originalName(o))){doorNodes.push(o);origins.set(o,o.position.clone());}});
    mid.relais?.traverse(o=>{if(/^PW_Bras_-?1_/.test(originalName(o))){arms.push(o);origins.set(o,{position:o.position.clone(),quaternion:o.quaternion.clone()});}});
    for(const root of [mid.echangeur,mid.gare])root?.traverse(o=>{
      const actor=/^PW_(Train|Rampe|Remorque|Bretelle)_/.exec(originalName(o))?.[1];
      if(actor){terminal[actor].push(o);origins.set(o,{position:o.position.clone(),quaternion:o.quaternion.clone()});}
    });

  }
  function setPower(zone,on){
    if(!(zone in power)||power[zone]===on)return;
    power[zone]=on;selectionHash='';
    if(zone==='usine'){factory?.setPower(on);order?.setPower(on);looms?.setCircuitPower('m03-usine',on);}
    if(zone==='viaduc')looms?.setCircuitPower('m03-poste',on);
    if(zone!=='annexe')return;
    powered=on;selectionHash='';
    for(const [m,intensity] of poweredMaterials)m.emissiveIntensity=on?intensity:0;
  }
  let doorAngle=0,gateAngle=0,haul=0,fall=0,depart=0,hadFinal=false;
  const xAxis=new T.Vector3(1,0,0);
  const zAxis=new T.Vector3(0,0,1);
  function setMovable(id,on){
    if(id in movable)movable[id]=Boolean(on);
  }
  function update(_time,dt,eye,player,{van,hold,missionId,attached=false,departure=false}={}){
    roadWater?.update(_time);
    const view=player||eye.position;
    factory?.update(dt,view.x,view.z);
    perimeter?.update(view);
    doorAngle=T.MathUtils.damp(doorAngle,Number(movable.cellule),8,dt);
    gateAngle=T.MathUtils.damp(gateAngle,Number(movable.barriere),5,dt);
    for(const o of doorNodes)o.position.z=origins.get(o).z+(originalName(o).includes('R-01')?-1:1)*2.08*doorAngle;
    for(const o of arms){
      const side=originalName(o).startsWith('PW_Bras_-1_')?-1:1;
      const origin=origins.get(o),pivot=new T.Vector3(side*7.26,1.16,-77.32);
      const ang=-side*1.466*gateAngle;
      o.position.copy(origin.position).sub(pivot).applyAxisAngle(zAxis,ang).add(pivot);
      o.quaternion.setFromAxisAngle(zAxis,ang).multiply(origin.quaternion);
    }
    const loading=hold?.name==='arrimage'?T.MathUtils.clamp(1-hold.remaining/hold.total,0,1):attached?1:0;
    if(departure){depart=Math.min(1,depart+dt*.11);hadFinal=true;}
    else if(hadFinal){hadFinal=false;depart=0;}
    const hauled=hold?.name==='treuil'?T.MathUtils.clamp(1-hold.remaining/hold.total,0,1):Number(movable.remorque);
    haul=T.MathUtils.damp(haul,hauled,7,dt);
    fall=T.MathUtils.damp(fall,movable.remorque?1:0,1.22,dt);
    for(const o of terminal.Remorque)o.position.x=origins.get(o).position.x-9.72*haul;
    for(const o of terminal.Train)o.position.z=origins.get(o).position.z-24*depart*depart;
    const rotate=(o,pivot,axis,angle)=>{
      const origin=origins.get(o);
      o.position.copy(origin.position).sub(pivot).applyAxisAngle(axis,angle).add(pivot);
      o.quaternion.setFromAxisAngle(axis,angle).multiply(origin.quaternion);
    };
    for(const o of terminal.Bretelle)rotate(o,new T.Vector3(-7.1,10.89,-137.83),zAxis,1.326*fall);
    for(const o of terminal.Rampe)rotate(o,new T.Vector3(-5.35,1.135,-172.89),xAxis,-.314*Math.min(1,depart*3));
    if(van){
      if(loading>0){
        const y=159.14+19.91*loading;
        const height=v=>.016+1.119*T.MathUtils.clamp((v-164)/8.89,0,1);
        const front=height(y+1.8),rear=height(y-1.8);
        rig.position.set(-5.35,(front+rear)*.5+.008,-y-24*depart*depart);
        rig.rotation.set(Math.atan2(front-rear,3.6),0,0);
      }else{
        rig.position.set(van.x,0,van.z);rig.rotation.set(0,van.yaw,0);
      }
    }
    const inside=view.x<-11&&view.x>-21.55&&view.z>-25.4&&view.z<-13.4?'Annexe /':
      view.x>11.1&&view.x<31.4&&view.z>-25.2&&view.z<-13.6?'Atelier /':
      view.x>11.1&&view.x<39.4&&view.z>-38&&view.z<-26.2?'Dépôt /':
      view.x<-11&&view.x>-47.3&&view.z<-81&&view.z>-93.2?'Usine /':
      view.x>-16.5&&view.x<11.15&&view.z<-169.6&&view.z>-218.2?'Gare /':false;
    if(inside!==room){room=inside;hemisphere.intensity=inside ? .37 : 1.08;night.intensity=inside ? .06 : 1.36;}
    const weld=!!factory?.flash()&&(view.x+24.5)**2+(view.z+87.9)**2<45;
    const emergency=l=>!power.usine&&l.id.startsWith('Usine / éclairage fixe ')&&
      (l.position[0]>-15||l.position[0]<-42)&&l.position[2]<-88;
    const key=[Math.floor(view.x/2),Math.floor(view.z/2),powered,inside,weld].join('/');
    if(key===selectionHash)return;
    selectionHash=key;
    const selected=localLights
      .filter(l=>l.watts>0&&l.watts<2000&&(!l.circuit||powered)&&(!l.id.startsWith('Poste /')||power.viaduc||l.id.includes('secours'))&&(!l.id.startsWith('Usine /')||power.usine||emergency(l)||l.id.includes('secours'))&&(!taken.has('cellules')||l.id!=='Dépôt / reflet des cellules')&&(!inside||l.id.startsWith(inside)))
      .map(l=>({l,d:(l.position[0]-view.x)**2+(l.position[2]-view.z)**2}))
      .filter(d=>d.d<160).sort((a,b)=>a.d-b.d).slice(0,lamps.length);
    lamps.forEach((lamp,i)=>{
      if(weld&&i===lamps.length-1){
        lamp.color.set(0xa6c8ff);lamp.position.set(-24.57,2.1,-87.88);
        lamp.intensity=18;lamp.distance=4;return;
      }
      const source=selected[i]?.l;
      if(!source){lamp.intensity=0;return;}
      lamp.color.setRGB(...source.color);
      lamp.position.set(...source.position);
      lamp.intensity=source.watts*(emergency(source) ? .06 : source.id.startsWith('Annexe /') ? .65 : .28);
      lamp.distance=source.id.startsWith('Annexe /')?6:14;
    });
  }
  function markDone(id,on=true){
    if(!devices[id])return;
    if(on) taken.add(id); else taken.delete(id);
    for(const o of devices[id])o.visible=!on;
    if(id==='cellules')selectionHash='';
  }
  return {sun:night,build,update,setPower,markDone,setMovable,setAvailable(){},openPortal(){},stats:()=>({roadWaterSurfaces:roadWater?.stats().patchMeshes??0,bundles:4+Object.keys(mid).length,annexePowered:powered,movable:{...movable},power:{...power},factory:factory?.stats(),perimeter:perimeter?.stats(),order:order?.stats(),looms:looms?.stats,props:{...Object.fromEntries(Object.entries(devices).map(([id,objects])=>[id,{total:objects.length,visible:objects.filter(o=>o.visible).length}]))}}),collapse:{trigger(){},restore(){},dispose(){tech.dispose();roadWater?.dispose();}}};
}
