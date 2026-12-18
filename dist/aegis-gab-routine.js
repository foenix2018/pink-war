import {merge} from './geo.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {GAB_HABIT_ORDER,gabHabitFrame,gabDoorForStep,isGabHabitArea,planGabHabit,gabRequestPlan} from './aegis-gab-habits.js';

export const GAB_ASSISTANT_URL=new URL('./assets/aegis-assistant/gab-1.glb.gz',import.meta.url);
export const GAB_SALON_SEAT=Object.freeze({x:-1.995,z:-1.50,height:.424,yaw:Math.PI/2});
const at=(x,z)=>Object.freeze({x,z});
const station=at(-1.13,1.30),sweep=at(-1.13,.14),sort=at(-1.13,-2.87),seatFront=at(-1.51,-1.50),seat=at(GAB_SALON_SEAT.x,GAB_SALON_SEAT.z);
const cycle=[
 ['idle',station,station,3.8,Math.PI],
 ['walk',station,sweep,2.25,Math.PI],
 ['ramasser',sweep,sweep,2.15,Math.PI],
 ['porter',sweep,sort,5.83,Math.PI],
 ['déposer',sort,sort,1.35,Math.PI],
 ['walk',sort,at(-1.13,-1.50),2.65,0],
 ['walk',at(-1.13,-1.50),seatFront,.78,-Math.PI/2],
 ['s’asseoir',seatFront,seat,1.30,Math.PI/2],
 ['assis',seat,seat,9.0,Math.PI/2],
 ['se lever',seat,seatFront,1.25,Math.PI/2],
 ['walk',seatFront,at(-1.13,-1.50),.76,Math.PI/2],
 ['walk',at(-1.13,-1.50),station,5.42,0]
];
export const GAB_CYCLE=cycle.reduce((sum,c)=>sum+c[3],0);
const smooth=u=>u*u*(3-2*u);
export function gabRoutineFrame(t){
 let local=(t%GAB_CYCLE+GAB_CYCLE)%GAB_CYCLE;
 for(const [name,a,b,d,yaw] of cycle){
  if(local<d){
   const u=local/d,chore=name==='s’asseoir'||name==='se lever';
   const q=chore?smooth(u):u;
   return {name,x:a.x+(b.x-a.x)*q,z:a.z+(b.z-a.z)*q,yaw,u,
    sitting:name==='assis'?1:name==='s’asseoir'?q:name==='se lever'?1-q:0,
    scrap:['idle','walk'].includes(name)&&t%GAB_CYCLE<6.05||name==='ramasser'&&u<.57?'sol':
     name==='ramasser'||name==='porter'||name==='déposer'&&u<.52?'main':name==='déposer'&&u<.86?'en vol':'bac'};
  }
  local-=d;
 }
 return gabRoutineFrame(0);
}
export function createGabAssistant(T,parent,{fetchImpl=globalThis.fetch,layout=null,doorRuntime=null}={}){
 const group=new T.Group();group.name='GAB-1 · châssis d’assistance de la planque';parent.add(group);group.visible=false;
 const anchor=new T.Group();group.add(anchor);anchor.position.set(station.x,0,station.z);
 const clothGeo=new T.BoxGeometry(.115,.023,.084),clothMat=new T.MeshStandardMaterial({color:0xa0b2aa,roughness:.92});
 const scrap=new T.Mesh(clothGeo,clothMat);scrap.rotation.y=.27;group.add(scrap);
 const binParts=[new T.BoxGeometry(.29,.035,.28).translate(0,.026,0)];
 for(const k of [-1,1]){
  binParts.push(new T.BoxGeometry(.035,.22,.29).translate(k*.134,.136,0),new T.BoxGeometry(.24,.22,.033).translate(0,.136,k*.134));
  binParts.push(new T.BoxGeometry(.045,.037,.316).translate(k*.130,.243,0),new T.BoxGeometry(.24,.037,.045).translate(0,.243,k*.132));
 }
 const expanded=binParts.map(x=>x.toNonIndexed()),binGeo=merge(expanded);
 for(const x of [...binParts,...expanded])x.dispose();
 const binMat=new T.MeshStandardMaterial({color:0x404c51,roughness:.8,metalness:.26});
 const collector=new T.Mesh(binGeo,binMat);collector.position.set(sort.x,.026,-3.36);collector.receiveShadow=true;group.add(collector);
 const shadow=createContactShadows(T,group,1,{opacity:.67,name:'Ombre de contact / GAB-1'});
 shadow.mesh.userData.noWorldShadow=true;shadow.mesh.material.toneMapped=false;
 const geo=new Set(),mats=new Set(),tex=new Set();
 const padBoxes=[new T.BoxGeometry(.196,.029,.113),new T.BoxGeometry(.043,.024,.072).translate(-.077,-.004,.033),new T.BoxGeometry(.043,.024,.072).translate(.077,-.004,.033),new T.BoxGeometry(.043,.008,.015).translate(-.048,.020,-.020),new T.BoxGeometry(.014,.008,.043).translate(-.048,.020,-.020)];
 for(const i of [-1,1])for(const j of [-1,1])padBoxes.push(new T.BoxGeometry(.011,.009,.011).translate(.048+i*.011,.020,-.018+j*.011));
 const padParts=padBoxes.map((g,i)=>{const a=g.toNonIndexed(),n=a.attributes.position.count,c=new Float32Array(n*3);
  const color=new T.Color(i<3?0x293d53:i<5?0xc1ccdc:i%2?0x60edc9:0xef5baf);
  for(let k=0;k<n;k++)color.toArray(c,k*3);a.setAttribute('color',new T.BufferAttribute(c,3));return a;});
 const padGeo=merge(padParts),padColors=new Float32Array(padGeo.attributes.position.count*3);
 let padOffset=0;for(const g of padParts){padColors.set(g.attributes.color.array,padOffset);padOffset+=g.attributes.color.array.length;}
 padGeo.setAttribute('color',new T.BufferAttribute(padColors,3));
 const padMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.40,roughness:.48});
 for(const g of [...padBoxes,...padParts])g.dispose();
 const pad=new T.Mesh(padGeo,padMat);pad.name='GAB-1 · manette Fracture';pad.visible=false;group.add(pad);
 let fiche=null,scrapStored=false;
 function outfitCard(){
  if(fiche||!globalThis.document)return fiche;
  const canvas=document.createElement('canvas');canvas.width=112;canvas.height=144;
  const c=canvas.getContext('2d');if(!c)return null;
  c.fillStyle='#061c2ad9';c.fillRect(1,1,110,142);
  c.strokeStyle='#7ed6d9';c.strokeRect(2,2,108,140);
  c.fillStyle='#52f0dd';c.font='bold 11px monospace';c.fillText('AEGIS / COMBI',7,17);
  c.fillStyle='#8fe4ed';c.font='9px monospace';c.fillText('CATALOGUE',9,134);
  const piece=(pts,fill)=>{c.beginPath();for(const [i,[x,y]] of pts.entries())i?c.lineTo(x,y):c.moveTo(x,y);c.closePath();c.fillStyle=fill;c.fill();c.stroke();};
  piece([[47,30],[64,30],[69,40],[65,50],[47,50],[43,40]],'#285c73');
  piece([[48,37],[64,37],[65,42],[46,42]],'#78fafa');
  piece([[37,54],[55,52],[72,54],[68,76],[58,84],[52,84],[42,77]],'#285c73');
  for(const sign of [-1,1]){c.save();c.translate(55,0);c.scale(sign,1);
   piece([[17,55],[26,61],[29,78],[24,96],[19,96],[21,81],[15,66]],'#344f76');
   piece([[6,82],[14,79],[17,93],[16,106],[20,122],[9,122],[5,106]],'#283b64');
   c.restore();}
  c.fillStyle='#f193df';c.fillRect(51,58,8,2);c.fillRect(48,65,14,2);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  fiche=new T.Mesh(new T.PlaneGeometry(.34,.44),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false}));
  fiche.name='GAB-1 · catalogue holographique des combinaisons';group.add(fiche);return fiche;
 }
 const heading=new T.Quaternion(),up=new T.Vector3(0,1,0),boneRotation=new T.Quaternion();
 const baseHip=new T.Vector3(),goal=new T.Vector3(),shoulder=new T.Vector3(),elbow=new T.Vector3(),bend=new T.Vector3(),ray=new T.Vector3(),end=new T.Vector3();
 const limbs=[],heights={};
 let command=null,sofaReserved=false;
 let navigation=null,agenda=0,plan=null,phaseTime=0,phaseIndex=0,awaiting=1.5,chore=false,choreTime=0,head=null,activity='idle',poseCount=0;
 const tmp=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),axis=new T.Vector3(),rot=new T.Quaternion(),par=new T.Quaternion(),world=new T.Quaternion();
 let mode='waiting',t=0,previous=null,view=null,rig=null,mixer=null,actions={},current=null,frame=gabRoutineFrame(0),triangles=0,bytes=0,disposed=false,grip=null,hips=null,walkRate=1;
 const legs=[];
 function remember(scene){scene.traverse(o=>{if(o.isMesh){geo.add(o.geometry);for(const m of [].concat(o.material)){mats.add(m);for(const tex0 of [m.map,m.emissiveMap,m.normalMap])if(tex0)tex.add(tex0);}
   o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;
   triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
 }});}
 function cleanup(){for(const g of geo)g.dispose();for(const m of mats)m.dispose();for(const x of tex){x.dispose();x.image?.close?.();}geo.clear();mats.clear();tex.clear();}
 async function load(){
  if(mode!=='waiting'||disposed)return false;
  mode='loading';
  try{
   const r=await fetchImpl(GAB_ASSISTANT_URL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Châssis indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   if(packed.byteLength>700000)throw Error('Châssis hors budget');
   const raw=gunzipSync(packed),{GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
   remember(gltf.scene);if(disposed){cleanup();return false;}
   rig=gltf.scene;anchor.add(rig);
   if(triangles>36000)throw Error('Maillage hors budget');
   const find=s=>rig.getObjectByName('mixamorig'+s)??rig.getObjectByName('mixamorig:'+s);
   hips=find('Hips');head=find('Head');grip=rig.getObjectByName('CARG1_Grip_R')??find('RightHand');
   for(const side of ['Left','Right']){
    legs.push(['UpLeg','Leg','Foot','ToeBase'].map(j=>find(side+j)));
    limbs.push(['Arm','ForeArm','Hand','HandMiddle1'].map(j=>find(side+j)));
   }
   for(const chain of [...limbs,...legs])if(chain.every(Boolean))heights[chain[0].name]=[chain[1].position.length(),chain[2].position.length()];
   mixer=new T.AnimationMixer(rig);
   for(const clip of gltf.animations)actions[clip.name]=mixer.clipAction(clip);
   if(!actions.Idle||!actions.Walk||!actions.Pickup||!hips||legs.some(l=>l.some(v=>!v)))throw Error('Squelette ou animations absents');
   actions.Pickup.setLoop(T.LoopOnce,1);actions.Pickup.clampWhenFinished=true;
   bytes=packed.byteLength;mode='ready';return true;
  }catch{if(rig){rig.removeFromParent();rig=null;}cleanup();if(!disposed)mode='unavailable';return false;}
 }
 function aim(bone,child,x,y,z,k){
  anchor.getWorldQuaternion(world);axis.set(x,y,z).normalize().applyQuaternion(world);
  turn(bone,child,axis,k);
 }
 function turn(bone,child,direction,k){
  if(!bone||!child||k<=0)return;
  bone.getWorldPosition(a);child.getWorldPosition(b);b.sub(a).normalize();
  rot.identity().slerp(boneRotation.setFromUnitVectors(b,direction),k);
  bone.parent.getWorldQuaternion(par);bone.quaternion.premultiply(world.copy(par).invert().multiply(rot).multiply(par));bone.updateMatrixWorld(true);
 }
 const dir=(x,y,z)=>axis.set(x,y,z).applyQuaternion(heading).normalize();
 function aimChain(chain,target,out,k,leg=false){
  const [joint,fore,hand]=chain,lengths=heights[joint?.name];
  if(!lengths||!joint||!fore||!hand)return;
  const [l1,l2]=lengths;
  joint.getWorldPosition(shoulder);ray.copy(target).sub(shoulder);
  const d=Math.min(l1+l2-.001,Math.max(Math.abs(l1-l2)+.001,ray.length()));ray.normalize();
  bend.set(out*(leg?.12:1),leg?-.94:-.43,leg?.24:-.46).applyQuaternion(heading);bend.addScaledVector(ray,-bend.dot(ray)).normalize();
  const along=(l1*l1-l2*l2+d*d)/(2*d);
  elbow.copy(shoulder).addScaledVector(ray,along).addScaledVector(bend,Math.sqrt(Math.max(0,l1*l1-along*along)));
  turn(joint,fore,elbow.sub(shoulder).normalize(),k);
  fore.getWorldPosition(end);turn(fore,hand,end.subVectors(target,end).normalize(),k);
 }
 function liftHip(y,k){
  const py=hips.getWorldPosition(baseHip).y;anchor.position.y+=(y-py)*k;anchor.updateMatrixWorld(true);
 }
 function bodyPose(f){
  const nap=f.rest||0,press=f.plank||0,play=f.name==='jeu',working=f.name==='réparation',chat=['discussion','compagnie','accompagne'].includes(f.name),check=f.name==='armes'||f.name==='tenues'||working||chat;
  heading.setFromAxisAngle(up,anchor.rotation.y);
  if(nap){
   liftHip(.535+Math.sin(f.elapsed*2.35)*.0025,nap);
   for(const [i,[thigh,shin,foot,toe]] of legs.entries()){
    turn(thigh,shin,dir(i===0?.12:-.12,-.12,1),nap);turn(shin,foot,dir(0,-.20,1),nap);
    turn(foot,toe,dir(0,.29,1),nap);
   }
   for(const [i,[joint,fore,hand]] of limbs.entries()){
    turn(joint,fore,dir(i===0?.12:-.12,.01,1),nap);turn(fore,hand,dir(i===0?-.44:.44,.12,.87),nap);
   }
  }else if(press){
   liftHip(.168-.062*f.rep,press);
   // Rotate about the pelvis, not the GLTF's ground-level origin; keep the
   // palms and toes anchored in the workout position through a full rep.
   hips.getWorldPosition(baseHip);
   anchor.position.x+=(f.x-baseHip.x)*press;anchor.position.z+=(f.z-baseHip.z)*press;
   anchor.updateMatrixWorld(true);
   for(const [i,chain] of legs.entries()){
    const out=i===0?1:-1;goal.set(out*.09,.070,-.297).applyQuaternion(heading);
    goal.x+=f.x;goal.z+=f.z;aimChain(chain,goal,out,press,true);
    turn(chain[2],chain[3],dir(0,-.59,-.81),press);
   }
   for(const [i,chain] of limbs.entries()){
    const out=i===0?1:-1;goal.set(out*.198,.045,.171).applyQuaternion(heading);
    goal.x+=f.x;goal.z+=f.z;aimChain(chain,goal,out,press);
    turn(chain[2],chain[3],dir(0,0,1),press);
   }
   if(head){head.rotateX(-.36*press);head.updateMatrixWorld(true);}
  }else if(play||check){
   hips.getWorldPosition(baseHip);
   for(const [i,chain] of limbs.entries()){
    const out=i===0?1:-1;
    const wave=play||working?(.008*Math.sin(f.elapsed*(i===0?8:11))):0;
    goal.set(out*(play?.069:.16),play?.095+wave:working?.235+wave:.075+.039*Math.sin(f.elapsed*1.35+i),play?.157:working?.174:.11).applyQuaternion(heading).add(baseHip);
    aimChain(chain,goal,out,play?.98:.53);
    turn(chain[2],chain[3],dir(-out*.25,play?-.12:.37,1),.68);
   }
   if(head){head.rotateY(play?.05*Math.sin(f.elapsed*2.3):f.name==='compagnie'?.57+.18*Math.sin(f.elapsed*1.15):.28*Math.sin(f.elapsed*1.15));head.rotateX(play?-.12+.08*Math.sin(f.elapsed*4):working?-.04+.075*Math.sin(f.elapsed*2.7):chat?-.12+.08*Math.sin(f.elapsed*2.3):-.43+.075*Math.sin(f.elapsed*1.6));head.updateMatrixWorld(true);}
   if(f.name==='tenues'){
    const view=outfitCard();if(view){view.visible=true;
     view.position.set(-.08,.24,.315).applyQuaternion(heading).add(baseHip);
     group.worldToLocal(view.position);view.rotation.set(-.20,anchor.rotation.y+Math.PI,0,'YXZ');
    }
   }
   if(play){
    limbs[0][2]?.getWorldPosition(a);limbs[1][2]?.getWorldPosition(b);pad.position.copy(a).lerp(b,.5);
    pad.position.addScaledVector(dir(0,.02,1),.056);group.worldToLocal(pad.position);
    pad.rotation.set(-.25+Math.sin(f.elapsed*1.6)*.12,anchor.rotation.y,Math.sin(f.elapsed*5.2)*.08,'YXZ');
   }
  }
 }
 function sit(k){
  if(!k)return;
  for(const [i,[thigh,shin,foot,toe]] of legs.entries()){
   aim(thigh,shin,i===0?.14:-.14,-.045,1,k);
   aim(shin,foot,0,-1,.12,k);
   aim(foot,toe,0,-.10,1,k);
  }
  const py=hips.getWorldPosition(tmp).y;
  anchor.position.y+=(GAB_SALON_SEAT.height+.043-py)*k;
  anchor.updateMatrixWorld(true);
 }
 function request(name,opts={}){
  if(mode!=='ready'||command?.name==='réparation'||name==='discussion'&&command)return false;
  const next=gabRequestPlan(name,frame,navigation,layout,opts);
  if(!next?.parts.length)return false;
  command={name,start:false,onStart:opts.onStart,onFinish:opts.onFinish};
  activity=name;plan=next;phaseTime=0;phaseIndex=0;chore=false;
  return true;
 }
 function cancelRequest(name){
  if(command?.name!==name)return false;
  command=null;plan=null;awaiting=t+2;
  if(frame.name==='walk'||frame.name==='discussion'||frame.name==='réparation')frame={...frame,name:'idle'};
  return true;
 }
 function update(time,player){
  const active=!player||isGabHabitArea(player);
  if(active&&mode==='waiting'&&time>.55)void load();
  const dt=previous===null?0:Math.min(.075,Math.max(0,time-previous));previous=time;view=player;
  group.visible=active&&mode==='ready';if(mode!=='ready'||!active&&command?.name!=='réparation')return;
  const seg=plan?.parts[phaseIndex],moving=seg?.name==='walk';
  const gap=active&&player?Math.hypot(player.x-frame.x,player.z-frame.z):Infinity;
  const walkingAway=moving&&gap>.32&&(seg.b.x-frame.x)*(frame.x-player.x)+(seg.b.z-frame.z)*(frame.z-player.z)>.03;
  const near=gap<.62&&!walkingAway&&(moving||chore&&!frame.sitting||['idle','s’asseoir','se lever','planche','debout'].includes(frame.name));
  const door=moving&&doorRuntime?gabDoorForStep(frame,seg.b,doorRuntime.states):null;
  if(door&&door.hold<1.6)doorRuntime.open(door.id);
  if(!near&&(!door||door.open>.86)){
   t+=dt;
   if(chore){
    choreTime+=dt;frame=gabRoutineFrame(choreTime);
    if(choreTime>=GAB_CYCLE){scrapStored=true;chore=false;frame=gabRoutineFrame(0);awaiting=t+1.5;}
   }else if(seg){
    phaseTime+=dt;frame=gabHabitFrame(seg,phaseTime);
    if(command&&!command.start&&[command.name,'compagnie'].includes(seg.name)){
     command.start=true;command.onStart?.();
    }
    if(phaseTime>=seg.d){
     phaseTime=0;phaseIndex++;
     if(phaseIndex===plan.parts.length){
      if(plan.startChore){chore=true;choreTime=0;}plan=null;awaiting=t+1.3;
      const finished=command;command=null;finished?.onFinish?.();
     }
    }
   }else if(t>=awaiting){
    const next=GAB_HABIT_ORDER[agenda++%GAB_HABIT_ORDER.length];
    plan=sofaReserved&&['jeu','sieste','rangement'].includes(next)?null:planGabHabit(next,frame,navigation,layout);
    activity=plan?next:'idle';phaseIndex=0;phaseTime=0;awaiting=t+1.3;
    if(plan?.startChore&&!plan.parts.length){chore=true;choreTime=0;plan=null;}
    if(!plan&&!chore)frame={...frame,name:'idle',sitting:0,rest:0,plank:0,scrap:'bac'};
   }
  }
  if(!active||player&&Math.hypot(player.x-frame.x,player.z-frame.z)>11){
   group.visible=false;return;
  }
  const desired=near||door&&door.open<=.86?'Idle':['walk','porter'].includes(frame.name)?'Walk':['ramasser','déposer'].includes(frame.name)?'Pickup':'Idle';
  if(current!==desired){
   const old=actions[current],next=actions[desired];next.reset().play();
   if(old)next.crossFadeFrom(old,.20,false);
   current=desired;
  }
  // Heading is interpolated, while the path is fixed to the open salon aisle.
  if(t===0)anchor.rotation.y=frame.yaw;
   const targetYaw=frame.yaw*(1-(frame.rest||0));
  const delta=Math.atan2(Math.sin(targetYaw-anchor.rotation.y),Math.cos(targetYaw-anchor.rotation.y));
  anchor.rotation.y+=delta*Math.min(1,dt*9);
  anchor.position.set(frame.x,.024,frame.z);
  anchor.rotation.x=0;anchor.rotation.z=0;anchor.rotation.order='YXZ';
  mixer.update(dt*walkRate);anchor.updateMatrixWorld(true);sit(frame.sitting);
  anchor.rotation.x=(frame.plank||0)*1.46-(frame.rest||0)*1.51;
  anchor.rotation.z=(frame.rest||0)*.10;
  anchor.updateMatrixWorld(true);if(fiche)fiche.visible=false;bodyPose(frame);pad.visible=frame.name==='jeu';poseCount++;
  const scrapPose=chore?frame.scrap:scrapStored?'bac':'sol';
  scrap.visible=scrapPose!=='bac';
  if((scrapPose==='main'||scrapPose==='en vol')&&grip){
   grip.getWorldPosition(tmp);group.worldToLocal(tmp);scrap.position.copy(tmp);scrap.position.y+=.018;
   if(scrapPose==='en vol'){
    const u=smooth((frame.u-.52)/.34);
    scrap.position.lerp(a.set(collector.position.x,.24,collector.position.z),u);
    scrap.position.y+=Math.sin(Math.PI*u)*.17;
   }
  }
  else scrap.position.set(sweep.x,.037,sweep.z-.27);
  shadow.update([{x:frame.x,y:.052,z:frame.z,w:frame.plank?.89:.65,d:frame.plank?.76:.58,visible:!frame.sitting}]);
 }
 return {root:group,load,update,request,cancelRequest,reserveSofa(value){sofaReserved=!!value;},setNavigation(nav){navigation=nav;},tvPlaying:()=>group.visible&&frame.name==='jeu',
  stats:()=>({mode,time:t,behavior:frame.name,activity,request:command?.name??null,x:frame.x,z:frame.z,sitting:frame.sitting,plank:frame.plank||0,rest:frame.rest||0,scrap:frame.scrap,triangles,bytes,visible:group.visible,playerNearby:!!view,poseCount}),dispose(){
  if(disposed)return;disposed=true;mixer?.stopAllAction();if(rig)mixer?.uncacheRoot(rig);shadow.dispose();cleanup();
  clothGeo.dispose();clothMat.dispose();binGeo.dispose();binMat.dispose();padGeo.dispose();padMat.dispose();if(fiche){fiche.geometry.dispose();fiche.material.map.dispose();fiche.material.dispose();}group.removeFromParent();
 }};
}
