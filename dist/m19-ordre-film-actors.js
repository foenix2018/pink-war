import {ordreFilmFrame} from './m19-ordre-cinematic.js';
// Presentation is made from the existing rig and authored outfit. The player
// collision body remains at the relay; only the cinematic pose is displaced.
export function poseOrdreFilmActors(T,actors,frame,dt){
 for(const pose of frame.actors){
  const rig=actors[pose.id];if(!rig?.model)continue;
  const m=rig.model;m.root.visible=true;m.root.position.set(...pose.position);m.root.rotation.set(0,pose.yaw,0,'YXZ');
  m.animate(frame.time,false,0,0,0,Math.max(.001,Math.min(dt||.016,.08)),{campaignClock:true,moving:false,speed:0,velocity:{x:0,y:0,z:0},grounded:true,airborne:false,bareHead:false,aim:false,firing:false,preview:true});
  // Head turns on the actual native bone with small, restrained acting.
  const head=m.actor?.bone?.('Head');
  if(head&&pose.headYaw){
   const q=new T.Quaternion(),axis=new T.Vector3(0,1,0);head.parent?.getWorldQuaternion(q);axis.applyQuaternion(q.invert());
   head.quaternion.premultiply(q.setFromAxisAngle(axis,pose.headYaw));head.updateWorldMatrix(false,true);m.actor?.skeleton?.update();
  }
 }
}

// Fit the actual selected helmet rather than a fixed world point. The head
// measurement is cached per rig/outfit; only the bone transform is sampled
// per frame. Never adjust the player collision body or authored geometry.
const closeupBounds=new WeakMap();
export function ordreHeroHeadBounds(T,model){
 const bone=model?.actor?.bone?.('Head')??model?.head;
 const helmet=model?.shadowUnit?.helmet;
 const group=helmet?.visible&&helmet.anchor?helmet.anchor:bone;
 if(!group)return null;
 group.updateWorldMatrix(true,true);
 const box=new T.Box3(),temp=new T.Box3();
 group.traverseVisible(o=>{
  if(!o.isMesh||!o.geometry)return;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  if(o.geometry.boundingBox){temp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);box.union(temp);}
 });
 return box.isEmpty()?null:box;
}
export function fitOrdreHeroCloseup(T,camera,frame,actor){
 const m=actor?.model,head=m?.actor?.bone?.('Head')??m?.head;
 if(!head||!m?.root)return frame;
 const origin=head.getWorldPosition(new T.Vector3()),stage=m.equipmentLevel??0;
 let fit=closeupBounds.get(m);
 if(!fit||fit.stage!==stage||!fit.measured&&frame.time>=fit.nextCheck){
  const box=ordreHeroHeadBounds(T,m),size=box?.getSize(new T.Vector3()),center=box?.getCenter(new T.Vector3());
  const usable=size&&Number.isFinite(size.y)&&size.y>=.14&&size.y<=.70&&size.x<1&&size.z<1;
  fit={stage,dy:usable?center.y-origin.y:-.10,height:usable?size.y:.36,width:usable?Math.max(size.x,size.z):.32,measured:!!usable,nextCheck:frame.time+.75};
  // If an optional helmet is still loading, retry on a subsequent close-up.
  closeupBounds.set(m,fit);
 }
 const fov=frame.fov,aspect=Math.max(.35,camera.aspect||16/9),tan=Math.tan(fov*Math.PI/360);
 const distance=Math.max(1.05,fit.height/(2*tan*.38),fit.width/(2*tan*aspect*.72));
 const side=frame.shot==='ghju'?-1:1;
 // Centre the helmet inside the available picture (8% top, 19% bottom).
 // A slightly lower aim puts the head above the full canvas centre.
 const cy=origin.y+fit.dy,target=[origin.x,cy-fit.height*.17,origin.z];
 const eye=[origin.x+distance,cy+fit.height*.07,origin.z+side*distance*.16];
 return {...frame,eye,look:target,closeup:{hero:frame.shot,headHeight:fit.height,headWidth:fit.width,measured:fit.measured,anchor:[origin.x,cy,origin.z]}};
}

export function applyOrdreFilmFrame(T,camera,room,time,actors,dt,{reduced=false}={}){
 let frame=ordreFilmFrame(room,time,{reduced,aspect:camera.aspect,available:{ghju:!!actors.ghju?.model,lylu:!!actors.lylu?.model}});
 poseOrdreFilmActors(T,actors,frame,dt);
 if(frame.shot==='ghju'||frame.shot==='lylu')frame=fitOrdreHeroCloseup(T,camera,frame,actors[frame.shot]);
 camera.position.set(...frame.eye);camera.lookAt(...frame.look);camera.fov=frame.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 return frame;
}
export function mountOrdreFilmOverlay(doc,{onSkip}={}){
 const root=doc.createElement('section');root.id='pw-ordre-cutscene';root.hidden=true;
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Confrontation avec ORDRE');
 const style=doc.createElement('style');style.textContent=`
 #pw-ordre-cutscene{position:fixed;inset:0;z-index:91;pointer-events:none;color:#edf0f7;font:14px/1.45 system-ui,sans-serif}
 #pw-ordre-cutscene[hidden]{display:none}
 body.pw-ordre-cutscene-active #use,body.pw-ordre-cutscene-active header,body.pw-ordre-cutscene-active #m02-touch-controls,body.pw-ordre-cutscene-active #state,body.pw-ordre-cutscene-active #panel,body.pw-ordre-cutscene-active #reticle,body.pw-ordre-cutscene-active #combat-hud{display:none!important}
 #pw-ordre-cutscene .bars{position:absolute;inset:0;border-top:clamp(24px,8vh,76px) solid #020407;border-bottom:clamp(60px,19vh,138px) solid #020407;box-sizing:border-box}
 #pw-ordre-cutscene .title{position:absolute;top:max(env(safe-area-inset-top),8px);left:max(env(safe-area-inset-left),16px);font-size:clamp(9px,1.35vw,13px);letter-spacing:.18em;color:#e3bac5;margin:0}
 #pw-ordre-cutscene button{position:absolute;top:max(6px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));pointer-events:auto;background:#18202dd9;color:#eef3fc;border:1px solid #6d7f91;border-radius:10px;padding:7px 12px;font:12px system-ui}
 #pw-ordre-cutscene .caption{position:absolute;left:8%;right:8%;bottom:max(12px,env(safe-area-inset-bottom));text-align:center;max-width:760px;margin:auto;font-size:clamp(13px,1.9vw,22px);text-wrap:balance;color:#eaf1f6}
 #pw-ordre-cutscene .speaker{display:block;color:#ff8fa9;font-weight:800;font-size:.81em;letter-spacing:.12em;margin-bottom:3px}
 #pw-ordre-cutscene .fade{position:absolute;inset:0;background:#020407;opacity:0;pointer-events:none}
 @media (orientation:portrait){#pw-ordre-cutscene .bars{border-top-width:10vh;border-bottom-width:15vh}#pw-ordre-cutscene .caption{bottom:max(24px,env(safe-area-inset-bottom));font-size:16px}}
 `;
 const bars=doc.createElement('div');bars.className='bars';const caption=doc.createElement('div');caption.className='caption';caption.setAttribute('aria-live','off');
 const speaker=doc.createElement('strong');speaker.className='speaker';const text=doc.createElement('span');caption.append(speaker,text);
 const title=doc.createElement('p');title.className='title';title.textContent='PINK WARS · DÉBRANCHER UN DIEU';
 const skip=doc.createElement('button');skip.type='button';skip.textContent='Passer la scène';skip.setAttribute('data-menu-back','');skip.onclick=()=>onSkip?.();
 const fade=doc.createElement('div');fade.className='fade';root.append(style,bars,caption,title,skip,fade);doc.body.append(root);
 let last=null;
 return {root,show(frame,{loading=false}={}){root.hidden=false;doc.body.classList.add('pw-ordre-cutscene-active');
  const line=frame?.cue?.beat,key=loading?'loading':line?.id??'';
  if(key!==last){last=key;speaker.textContent=loading?'ORDRE · CONNEXION':line?.speaker??'';speaker.style.color=line?.speaker==='LYLU'?'#86bfff':line?.speaker==='GHJU'?'#ff91c0':'#ff829e';text.textContent=loading?'Ouverture du canal de projection…':line?.text??'';caption.hidden=!loading&&!line;}
  fade.style.opacity=String(loading ? .42 : (frame?.fade??0));
 },hide(){root.hidden=true;last=null;doc.body.classList.remove('pw-ordre-cutscene-active');},dispose(){doc.body.classList.remove('pw-ordre-cutscene-active');root.remove();}};
}
