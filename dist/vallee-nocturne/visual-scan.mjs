import * as T from 'three';
import {makeTurrets,removeOldHeads} from './modeles.mjs';
import {createDetectors,tickDetectors} from './detection.mjs';
export function mountValleyScan(scene,gltf,cfg){
 const units=createDetectors(cfg),found=removeOldHeads(gltf);
 if(found!==4)throw Error('Les quatre anciens modèles doivent être remplacés.');
 const turrets=makeTurrets(scene,units);
 const terrain=gltf.getObjectByName('Terrain_sol'),props=[];
 gltf.traverse(o=>{if(o.isMesh&&/Schiste.fractur|Filon.oxyd/.test(o.name))props.push(o)});
 const obstacles=terrain?[terrain,...props.filter(o=>!terrain.getObjectById(o.id))]:props;
 let limits=new Map;
 for(const o of obstacles)limits.set(o,new T.Box3().setFromObject(o));
 const ray=new T.Raycaster(),qa=new T.Vector3(),qb=new T.Vector3(),v=new T.Vector3();
 function cast(a,b,epsilon=0){
  qa.set(a.x,a.y,a.z);qb.set(b.x,b.y,b.z);v.subVectors(qb,qa);
  ray.set(qa,v.normalize());ray.near=.035;ray.far=qa.distanceTo(qb)-epsilon;
  if(ray.far<=ray.near)return null;
  let hit=null;for(const o of obstacles){if(!ray.ray.intersectsBox(limits.get(o)))continue;
   const h=ray.intersectObject(o,true)[0];if(h&&(!hit||h.distance<hit.distance))hit=h;
  }return hit;
 }
 const meshes=units.map(()=>{const line=new T.Mesh(new T.CylinderGeometry(.13,.027,1,7,1,true),new T.MeshBasicMaterial({color:0x74cfff,transparent:true,opacity:.31,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
  const dot=new T.Mesh(new T.CircleGeometry(.38,15),new T.MeshBasicMaterial({color:0x74cfff,transparent:true,opacity:.36,depthWrite:false,blending:T.AdditiveBlending}));dot.rotation.x=-Math.PI*.5;scene.add(line,dot);return {line,dot,cached:null,recheck:0};});
 let a=new T.Vector3(),b=new T.Vector3(),q=new T.Vector3(),up=new T.Vector3(0,1,0);
 return{units,blocked:(a,b)=>!!cast(a,b,.018),step(p,time,dt,run){
  const live=!run||run.phase==='playing';
  const alarm=live&&tickDetectors(cfg,units,p,time,dt,(a,b)=>!!cast(a,b,.21));
  turrets.sync({turrets:units,time,player:p});
  for(let i=0;i<units.length;i++){
   const u=units[i],m=turrets.models.get(u.id),fx=meshes[i];
   m.health.visible=false;m.laser.visible=false;
   const mark=run?.gates.get(u.id)?.marked,t=mark||u.target||u.sweep||u;
   if(mark)m.pivot.rotation.y=Math.atan2(t.x-u.x,t.z-u.z);
   m.body.rotation.x=Math.atan2(u.y+1.79-t.y,Math.hypot(t.x-u.x,t.z-u.z));
   m.lens.getWorldPosition(a);u.muzzle={x:a.x,y:a.y,z:a.z};b.set(t.x,t.y,t.z);
   if(time>=fx.recheck){fx.recheck=time+.08;fx.cached=cast(a,b,.03)?.point||null;}
   if(fx.cached)b.copy(fx.cached);
   q.subVectors(b,a);const len=q.length();
   fx.line.position.copy(a).lerp(b,.5);fx.line.scale.y=len;fx.line.quaternion.setFromUnitVectors(up,q.normalize());
   fx.dot.position.copy(b);fx.dot.position.y+=.045;fx.line.visible=live&&len>.3;fx.dot.visible=live&&u.lockAt===null&&len>.3;
   const c=mark?0xffa26d:u.lockAt!==null&&u.contact?0xff3f71:0x68c8ff;fx.line.material.color.setHex(c);fx.dot.material.color.setHex(c);
  }
  return{alarm,contact:units.some(t=>t.contact),charge:Math.max(...units.map(t=>t.charge))};
 }};
}
