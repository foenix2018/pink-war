import {makeOrdreDefenses} from './ordre-defense-models.js?v=4';
import {segmentBox} from './world-collision.js';
import {trackArmorTarget} from './armor-contact.js';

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

// Une seule géométrie par matière et par pièce mobile (socle, tête, capots, viscères) : un appareil coûtait une centaine
// d'appels de dessin, deux fois quand son ombre est recalculée. L'œil, l'éclat et les voyants restent séparés, ils changent.
export function fuseOrdreHardware(T,model){
 const seuls=new Set([model.eye,model.burst,...model.signals]),pivots=new Set([model.root,model.head,model.interior,...model.parts.map(p=>p.o)]),fondus=[];
 const v=new T.Vector3(),n=new T.Vector3(),M=new T.Matrix4(),N=new T.Matrix3();
 for(const pivot of pivots){
  if(pivot.isMesh)continue;
  const lots=new Map(),visite=(g,m)=>{for(const o of g.children){
   if(pivots.has(o)||seuls.has(o))continue;
   o.updateMatrix();const q=m.clone().multiply(o.matrix);
   if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&!o.material.transparent&&o.visible&&o.geometry.attributes.normal){if(!lots.has(o.material))lots.set(o.material,[]);lots.get(o.material).push([o,q]);}
   visite(o,q);}};
  visite(pivot,new T.Matrix4());
  for(const [material,pieces] of lots){
   if(pieces.length<2)continue;
   let nv=0,ni=0;for(const [{geometry:g}] of pieces){nv+=g.attributes.position.count;ni+=g.index?.count??g.attributes.position.count;}
   const P=new Float32Array(nv*3),R=new Float32Array(nv*3),U=new Float32Array(nv*2),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let b=0,k=0;
   for(const [o,m] of pieces){
    const {position,normal,uv}=o.geometry.attributes,index=o.geometry.index,inverse=m.determinant()<0;M.copy(m);N.getNormalMatrix(M);
    for(let i=0;i<position.count;i++){v.fromBufferAttribute(position,i).applyMatrix4(M).toArray(P,(b+i)*3);n.fromBufferAttribute(normal,i).applyMatrix3(N).normalize().toArray(R,(b+i)*3);if(uv){U[(b+i)*2]=uv.getX(i);U[(b+i)*2+1]=uv.getY(i);}}
    const c=index?.count??position.count,lit=i=>b+(index?index.getX(i):i);
    for(let i=0;i<c;i+=3){I[k++]=lit(i);I[k++]=lit(i+(inverse?2:1));I[k++]=lit(i+(inverse?1:2));}
    b+=position.count;
   }
   const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(P,3));geometry.setAttribute('normal',new T.BufferAttribute(R,3));geometry.setAttribute('uv',new T.BufferAttribute(U,2));geometry.setIndex(new T.BufferAttribute(I,1));
   const f=new T.Mesh(geometry,material);f.name='ORDRE / pièces fondues';f.castShadow=pieces[0][0].castShadow;f.receiveShadow=pieces[0][0].receiveShadow;
   for(const [o] of pieces){for(const e of [...o.children])o.parent.attach?.(e);o.removeFromParent();}
   pivot.add(f);fondus.push(f);
  }
 }
 return fondus;
}

export function createCampaignOrdreDefenses(T,scene,placements,{notice=()=>{},radius=52}={}){
 const models=makeOrdreDefenses(T,[...new Set(placements.map(p=>p.id))]);
 const batching=[];
 const entries=placements.map(spec=>{
  const model=models.props.find(p=>p.id===spec.id);
  if(!model)throw Error('Modèle ORDRE absent : '+spec.id);
  batching.push(...fuseOrdreHardware(T,model));
  model.root.position.set(spec.x,spec.y,spec.z);model.root.rotation.y=spec.yaw;
  const visualTargetId=model.root.uuid;
  trackArmorTarget(scene,{id:visualTargetId},model.root);
  return {spec,model,visualTargetId,box:{x:spec.x,y:spec.y+.065,z:spec.z,hx:spec.halfX,hz:spec.halfZ,height:spec.height-.065}};
 });
 models.root.name='Défenses ORDRE · équipements de mission';scene.add(models.root);
 let locked=false,enabled=false,detected=false,chargeAt=Infinity,readyAt=0,revision=0,partie=null,decalage=0,horloge=0;
 // Une seule horloge : le combat d'une zone est une autre partie que la marche, avec son propre temps.
 function heure(game){
  if(game!==partie){partie=game;decalage=horloge-game.time;}
  return horloge=Math.max(horloge,game.time+decalage);
 }
 function setPhase({active=false,neutralized=false}={}){
  enabled=active&&!neutralized;locked=neutralized;
  if(!enabled){detected=false;chargeAt=Infinity;}
 }
 function reset(){models.reset();locked=enabled=detected=false;readyAt=0;chargeAt=Infinity;revision=0;}
 function findHit(start,end,near=1){
  let target=null;
  for(const entry of entries){
   if(entry.model.health===0)continue;
   const hit=segmentBox(start,end,entry.box);
   if(hit!==null&&hit<near){target={t:hit,entry,id:entry.spec.id,visualTargetId:entry.visualTargetId};near=hit;}
  }
  return target;
 }
 function impact(target,game){
  if(!target||!models.hit(target.id,heure(game)))return false;
  revision++;
  const dead=target.entry.model.health===0;
  if(dead)notice(target.entry.spec.name+' · HORS SERVICE',1.8);
  game.event('hit',{playerSource:true,defense:true});
  return true;
 }
 function update(game){
  const t=heure(game),p=game.player;
  const near=entries.some(({spec})=>Math.hypot(p.x-spec.x,p.z-spec.z)<radius);
  models.root.visible=near;
  if(near)models.update(t);
  const a=entries.find(x=>x.spec.id==='turret'&&x.model.health>0);
  const eye={x:p.x,y:p.elevation+.95,z:p.z};
  const alert=enabled&&game.state==='playing'&&entries.some(({spec,model})=>spec.id!=='turret'&&model.health>0&&Math.abs(spec.y-p.elevation)<1.9&&
   Math.hypot(spec.x-p.x,spec.z-p.z)<8.6&&!game.blocked({x:spec.x,y:spec.y+1.15,z:spec.z},eye));
  const source=a&&{x:a.spec.x,y:a.spec.y+.86,z:a.spec.z};
  const canPulse=alert&&source&&Math.hypot(source.x-p.x,source.z-p.z)<8.9&&!game.blocked(source,eye);
  if(alert&&!detected){
   notice('ORDRE · SURVEILLANCE ACTIVE',1.9);
   const watcher=entries.find(({spec,model})=>spec.id!=='turret'&&model.health>0&&Math.abs(spec.y-p.elevation)<1.9&&
    Math.hypot(spec.x-p.x,spec.z-p.z)<8.6&&!game.blocked({x:spec.x,y:spec.y+1.15,z:spec.z},eye))?.spec;
   if(watcher)game.event?.('sensor-alert',{x:watcher.x,y:watcher.y+1.15,z:watcher.z,id:watcher.id,form:'sensor'});
  }
  detected=alert;
  if(!canPulse){chargeAt=Infinity;return;}
  if(chargeAt===Infinity&&t>=readyAt){chargeAt=t+.95;notice('BASTION · IMPULSION EN CHARGE',.9);}
  if(t>=chargeAt){
   game.event?.('turret-shot',{...source,id:'bastion',form:'bastion',weapon:'bastion-pulse',discharge:'bastion',beamTo:eye});
   game.damage(7,source,{at:eye});chargeAt=Infinity;readyAt=t+3.1;
  }
 }
 return{reset,setPhase,findHit,impact,update,snapshot:()=>({
  ...models.snapshot(),network:{enabled,locked,detected,charging:Number.isFinite(chargeAt),revision,batches:batching.length},
 }),dispose(){
  for(const {model} of entries)model.root.removeFromParent();
  models.root.removeFromParent();
  for(const b of batching)b.geometry.dispose();
 }};
}
