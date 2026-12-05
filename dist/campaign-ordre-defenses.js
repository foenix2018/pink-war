import {makeOrdreDefenses} from './ordre-defense-models.js?v=4';
import {segmentBox} from './world-collision.js';

// Keep each animated shell on its own pivot. Only identical opaque pieces
// with the same parent are instanced (bolts, mounts, small inserts).
export function batchOrdreHardware(T,model){
 const batches=[],keep=new Set([model.eye,model.burst,...model.signals]);
 const visit=g=>{
  for(const node of [...g.children])if(!node.isMesh)visit(node);
  const runs=new Map();
  for(const o of g.children){
   if(!o.isMesh||o.isInstancedMesh||keep.has(o)||Array.isArray(o.material)||o.material.transparent||!o.visible)continue;
   const key=o.geometry.uuid+':'+o.material.uuid;
   if(!runs.has(key))runs.set(key,[]);
   runs.get(key).push(o);
  }
  for(const run of runs.values())if(run.length>=2){
   const b=new T.InstancedMesh(run[0].geometry,run[0].material,run.length);
   for(const [i,o] of run.entries()){o.updateMatrix();b.setMatrixAt(i,o.matrix);g.remove(o);}
   b.instanceMatrix.needsUpdate=true;b.name='ORDRE / série de pièces fixes';g.add(b);batches.push(b);
  }
 };
 visit(model.root);
 return batches;
}

export function createCampaignOrdreDefenses(T,scene,placements,{notice=()=>{}}={}){
 const models=makeOrdreDefenses(T,[...new Set(placements.map(p=>p.id))]);
 const batching=[];
 const entries=placements.map(spec=>{
  const model=models.props.find(p=>p.id===spec.id);
  if(!model)throw Error('Modèle ORDRE absent : '+spec.id);
  batching.push(...batchOrdreHardware(T,model));
  model.root.position.set(spec.x,spec.y,spec.z);model.root.rotation.y=spec.yaw;
  return {spec,model,box:{x:spec.x,y:spec.y+.065,z:spec.z,hx:spec.halfX,hz:spec.halfZ,height:spec.height-.065}};
 });
 models.root.name='Défenses ORDRE · équipements de mission';scene.add(models.root);
 const trace=new T.Mesh(new T.CylinderGeometry(.026,.013,1,7,1),new T.MeshBasicMaterial({color:0xfa698d,toneMapped:false,transparent:true,opacity:.67,depthWrite:false}));
 trace.name='ORDRE · impulsion de zone';trace.visible=false;scene.add(trace);
 const beamTop=new T.Vector3(),beamEnd=new T.Vector3(),delta=new T.Vector3(),up=new T.Vector3(0,1,0);
 let locked=false,enabled=false,detected=false,chargeAt=Infinity,readyAt=0,beamUntil=-1,revision=0;
 function setPhase({active=false,neutralized=false}={}){
  enabled=active&&!neutralized;locked=neutralized;
  if(!enabled){detected=false;chargeAt=Infinity;trace.visible=false;beamUntil=-1;}
 }
 function reset(){models.reset();locked=enabled=detected=false;readyAt=0;chargeAt=Infinity;beamUntil=-1;trace.visible=false;revision=0;}
 function findHit(start,end,near=1){
  let target=null;
  for(const entry of entries){
   if(entry.model.health===0)continue;
   const hit=segmentBox(start,end,entry.box);
   if(hit!==null&&hit<near){target={t:hit,entry,id:entry.spec.id};near=hit;}
  }
  return target;
 }
 function impact(target,game){
  if(!target||!models.hit(target.id,game.time))return false;
  revision++;
  const dead=target.entry.model.health===0;
  if(dead)notice(target.entry.spec.name+' · HORS SERVICE',1.8);
  game.event('hit',{playerSource:true,defense:true});
  return true;
 }
 function update(game){
  const t=game.time,p=game.player;
  const near=entries.some(({spec})=>Math.hypot(p.x-spec.x,p.z-spec.z)<52);
  models.root.visible=near;
  if(near)models.update(t);
  const a=entries.find(x=>x.spec.id==='turret'&&x.model.health>0);
  const eye={x:p.x,y:p.elevation+.95,z:p.z};
  const alert=enabled&&game.state==='playing'&&entries.some(({spec,model})=>spec.id!=='turret'&&model.health>0&&Math.abs(spec.y-p.elevation)<1.9&&
   Math.hypot(spec.x-p.x,spec.z-p.z)<8.6&&!game.blocked({x:spec.x,y:spec.y+1.15,z:spec.z},eye));
  const canPulse=alert&&a&&Math.hypot(a.spec.x-p.x,a.spec.z-p.z)<8.9&&!game.blocked({x:a.spec.x,y:a.spec.y+.88,z:a.spec.z},eye);
  if(alert&&!detected){
   notice('ORDRE · SURVEILLANCE ACTIVE',1.9);
   const watcher=entries.find(({spec,model})=>spec.id!=='turret'&&model.health>0&&Math.abs(spec.y-p.elevation)<1.9&&
    Math.hypot(spec.x-p.x,spec.z-p.z)<8.6&&!game.blocked({x:spec.x,y:spec.y+1.15,z:spec.z},eye))?.spec;
   if(watcher)game.event?.('sensor-alert',{x:watcher.x,y:watcher.y+1.15,z:watcher.z,id:watcher.id,form:'sensor'});
  }
  detected=alert;
  if(!canPulse){chargeAt=Infinity;trace.visible=false;return;}
  if(chargeAt===Infinity&&t>=readyAt){chargeAt=t+.95;notice('BASTION · IMPULSION EN CHARGE',.9);}
  if(t>=chargeAt){
   const source={x:a.spec.x,y:a.spec.y+.86,z:a.spec.z};
   game.event?.('turret-shot',{...source,id:'bastion',form:'bastion',weapon:'bastion-pulse'});
   game.damage(7,source,{at:eye});chargeAt=Infinity;readyAt=t+3.1;beamUntil=t+.115;
   beamTop.set(source.x,source.y,source.z);beamEnd.set(eye.x,eye.y,eye.z);
   delta.subVectors(beamEnd,beamTop);
   const length=delta.length();
   if(length>.01){trace.position.copy(beamTop).lerp(beamEnd,.5);trace.quaternion.setFromUnitVectors(up,delta.normalize());trace.scale.y=length;}
  }
  trace.visible=t<beamUntil;
 }
 return{reset,setPhase,findHit,impact,update,snapshot:()=>({
  ...models.snapshot(),network:{enabled,locked,detected,charging:Number.isFinite(chargeAt),revision,batches:batching.length},
 }),dispose(){trace.removeFromParent();models.root.removeFromParent();trace.geometry.dispose();trace.material.dispose();for(const b of batching)b.dispose();}};
}
