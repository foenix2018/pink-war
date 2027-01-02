// AEGIS N-07 / NOX-1: native, non-combat fictional resource logistics.
// This ledger never touches the player's campaign nanites, weapons or credits.
import {rdPoint,rdLocal,RD_ORIGIN} from './aegis-rd-layout.js';
import {nanoStaffWorking} from './nano-techniciens.js';
export const CART_ASSET=new URL('./assets/aegis-rd/n07-chariot.glb.gz?v=1',import.meta.url);
export const RECEIVER_ASSET=new URL('./assets/aegis-rd/n07-recuperateur.glb.gz?v=1',import.meta.url);
export const LOGISTICS_STORAGE='pink-wars:aegis-n07-logistics:v1';
export const N07_LOGISTICS=Object.freeze({x:21.65,rackZ:54.25,dockZ:56.15,receiverZ:57.62,handleZ:-.96,handleY:1.02,operatorOffset:1.25,bedY:.49});
const C=N07_LOGISTICS,JOB='n07-collecte',EPS=.025;
const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v)),smooth=t=>t*t*(3-2*t),f=n=>Number.isFinite(n)?n:0;
const p=(x,z,y=0)=>rdPoint(x,z,y),local=v=>rdLocal(v.x,v.z),unwrap=x=>x?.root??x;
const body=(id,x,z,w,d,height,y=0)=>({id,kind:'rd-equipment',...p(x,z,y),hx:d/2,hz:w/2,height,mantle:false,traversalFloor:true,passageDoor:true});
export const NANO_RECEIVER_COLLIDER=Object.freeze(body('n07-recuperateur-mural',C.x,C.receiverZ,1.88,1.0,2.50));
function meshStats(root,low){let triangles=0,meshes=0;root.traverse(o=>{if(typeof o.userData?.name==='string')o.name=o.userData.name;if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;o.castShadow=false;o.receiveShadow=!low;o.userData.noWorldShadow=true;}});return{triangles,meshes};}
function releaseModel(root){if(!root)return;const gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const mat of [].concat(o.material||[])){if(!mat)continue;ms.add(mat);for(const v of Object.values(mat))if(v?.isTexture)ts.add(v);}});root.removeFromParent();for(const g of gs)g.dispose();for(const t of ts)t.dispose();for(const m of ms)m.dispose();}
export async function loadNanoLogisticsArt(T,rdRoot,{loadAsset,low=false}={}){
 const loaded=await Promise.allSettled([loadAsset(CART_ASSET),loadAsset(RECEIVER_ASSET)]),cart=unwrap(loaded[0].value),receiver=unwrap(loaded[1].value);
 if(loaded.some(v=>v.status!=='fulfilled')||!cart?.traverse||!receiver?.traverse){releaseModel(cart);releaseModel(receiver);throw Error('N-07 logistique : asset incomplet');}
 const stats={cart:meshStats(cart,low),receiver:meshStats(receiver,low)};
 const target=(o,n)=>o.getObjectByName(n),lift=target(cart,'CART_LIFT'),mast=target(cart,'CART_MAST_STAGE2'),fork=target(cart,'CART_FORK'),nose=target(cart,'CART_NOSE'),wheels=[0,1,2,3].map(i=>target(cart,'CART_WHEEL_'+i)),statusNode=target(receiver,'RECEIVER_STATUS');
 if(!lift||!mast||!fork||!nose||wheels.some(v=>!v)||!statusNode){releaseModel(cart);releaseModel(receiver);throw Error('N-07 logistique : pièces Blender nommées absentes');}
 const root=new T.Group();root.name='AEGIS / N-07 – chariot CH-07 et récupérateur RC-07';root.userData.toujoursVu=true;root.userData.planqueVivant=true;
 const cargo=new T.Group();cargo.name='N-07 / blocs sur plateau';cart.add(cargo);cart.position.set(C.x,0,C.rackZ);receiver.position.set(C.x,0,C.receiverZ);root.add(cart,receiver);rdRoot.add(root);
 const cartCollider=body('n07-chariot-collecte',C.x,C.rackZ,1.62,1.65,1.69),forkCollider=body('n07-fourche-collecte',C.x+.62,C.rackZ,.5,.88,.15,.45);forkCollider.noCollision=true;
 const handleCollider=body('n07-poignee-chariot',C.x,C.rackZ-.96,1.04,.12,.15,.96);
 const bases={lift:lift.position.clone(),mast:mast.position.clone(),fork:fork.position.clone(),nose:nose.position.clone(),scale:fork.scale.clone()};
 const statusMats=new Set();statusNode.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))if(m.emissive)statusMats.add(m);});let lastZ=C.rackZ,wheelAngle=0;
 function putCart(z){z=clamp(z,C.rackZ,C.dockZ);wheelAngle+=(z-lastZ)/.137;lastZ=z;cart.position.z=z;for(const w of wheels)w.rotation.x=wheelAngle;const q=p(C.x,z);Object.assign(cartCollider,{x:q.x,z:q.z});const h=p(C.x,z-.96,.96);Object.assign(handleCollider,{x:h.x,z:h.z,y:h.y});}
 function setLift(height=.48,extension=0){height=clamp(height,.44,2.63);const delta=height-.48;lift.position.y=bases.lift.y+delta;fork.position.y=bases.fork.y+delta;mast.position.y=bases.mast.y+Math.max(0,height-1.46);const length=.54+clamp(extension,0,2.1);fork.scale.x=bases.scale.x*length/.54;cartCollider.height=Math.max(1.69,height+1.14);
  const q=p(C.x+.62+length/2,lastZ,height-.07);Object.assign(forkCollider,{x:q.x,z:q.z,y:q.y,elevation:q.y,hz:length/2,hx:.44,height:.15,noCollision:extension<.025});}
 function setNose(open){nose.position.z=bases.nose.z+clamp(open)*.27;}
 function status(state){const hex=state==='loading'||state==='unloading'?'#65d6bc':state==='moving'?'#ffbf6a':state==='suspended'?'#a24f44':'#729bb4';for(const m of statusMats){m.emissive.set(hex);m.color?.set(hex);m.emissiveIntensity=state==='suspended'?.18:.65;}}
 return {root,cart,cargo,receiver,colliders:[cartCollider,forkCollider,handleCollider],robotColliders:[cartCollider,forkCollider],staticColliders:[{...NANO_RECEIVER_COLLIDER}],stats,putCart,setLift,setNose,status,dispose(){cargo.clear();root.removeFromParent();releaseModel(cart);releaseModel(receiver);}};
}
const heightOf=t=>t.type===0?.393:.282;
function overlap(p0,z,r=.40){if(!p0||Math.abs((p0.elevation??p0.y??RD_ORIGIN.y)-RD_ORIGIN.y)>.9)return false;const l=local(p0);return Math.abs(l.x-C.x)<.81+r&&Math.abs(l.z-z)<.98+r;}
function targetFor(z){return p(C.x,z-C.operatorOffset);}
// save whole machine inventory and cart position as one JSON value: no grants,
// no independent increment that can be replayed or create duplicate material.
export function createNanoLogistics(T,art,{machine,nox=null,storage=null,storageKey=LOGISTICS_STORAGE,working=nanoStaffWorking}={}){
 if(!art||!machine)return null;
 const cargo=[],temp=new T.Vector3(),vec=new T.Vector3();let cartZ=C.rackZ,mode='load',phase='idle',job=false,transition=null,disposed=false,savedEvery=0,notice=null,fault=null,lastAction='',retryWait=0,latestResidents=[],latestPlayer=null;
 const owns=()=>nox?.status?.()?.jobId===JOB;
 const stored=()=>machine.serializeStock?.();
 function save(){try{storage?.setItem(storageKey,JSON.stringify({version:1,stock:stored(),cartZ,mode,cargo:cargo.map(t=>t.id)}));return true;}catch{return false;}}
 function cargoY(token){let y=C.bedY;for(const t of cargo){if(t===token)return y+heightOf(t)/2;y+=heightOf(t);}return y+heightOf(token)/2;}
 function stack(){for(const t of cargo){if(t===transition?.token)continue;art.cargo.add(t.mesh);t.mesh.position.set(0,cargoY(t),0);t.mesh.visible=true;t.mesh.updateMatrix();}}
 function restore(){try{const raw=storage?.getItem(storageKey);if(!raw)return;const s=JSON.parse(raw);if(s?.version!==1||!['load','deliver','unload','return'].includes(s.mode)||!Number.isFinite(s.cartZ)||s.cartZ<C.rackZ-EPS||s.cartZ>C.dockZ+EPS)return;const tokens=machine.restoreStock?.(s.stock);if(!Array.isArray(tokens))return;cartZ=clamp(s.cartZ,C.rackZ,C.dockZ);mode=s.mode;const byId=new Map(tokens.map(t=>[t.id,t]));for(const id of s.cargo??[]){const t=byId.get(id);if(t){cargo.push(t);byId.delete(id);}}for(const t of byId.values())cargo.push(t);if(cargo.length&&mode==='return')mode=cartZ<C.dockZ-EPS?'deliver':'unload';if(!cargo.length&&cartZ>C.rackZ+EPS)mode='return';if(cargo.length===3&&mode==='load')mode='deliver';if(cargo.length||cartZ>C.rackZ+EPS)phase='suspended';}catch{notice='Historique local indisponible';}}
 restore();art.putCart(cartZ);stack();
 function moveCart(z){cartZ=clamp(z,C.rackZ,C.dockZ);art.putCart(cartZ);}
 function needsJob(){return cargo.length>0||cartZ>C.rackZ+EPS||machine.fullBatch()||(machine.collectionHold??machine.snapshot().collectionHold)&&(machine.stockedBlocks??machine.snapshot().stockedBlocks)>0;}
 function requestMove(z,{direct=false,push=false,reverse=false,player=null,residents=[]}={}){
  const guard=(old,next,observer)=>{const q=local(next),desired=clamp(q.z+C.operatorOffset,C.rackZ,C.dockZ);if(overlap(observer??latestPlayer,desired,.55))return false;if(latestResidents.some(o=>overlap(o,desired,.34)))return false;return true;};
  return nox?.moveTo(JOB,targetFor(z),{yaw:-Math.PI/2,direct,push,reverse,canStep:direct?guard:undefined,gesture:direct?'push':'idle'});
 }
 function grip(){nox?.grip?.(JOB,()=>{const q=nox.position(),z=phase==='push'||phase==='return'?clamp(local(q).z+C.operatorOffset,C.rackZ,C.dockZ):cartZ;return{left:p(C.x+.30,z+C.handleZ,C.handleY),right:p(C.x-.30,z+C.handleZ,C.handleY)};});}
 function at(z){return nox?.atTarget(JOB,targetFor(z),.035);}
 function goalAfterApproach(){
  if(mode==='return'&&cartZ>C.rackZ+EPS&&!cargo.length)return 'return';
  if(mode==='unload'||cartZ>=C.dockZ-EPS&&cargo.length)return 'unload';
  if(mode==='deliver'||cartZ>C.rackZ+EPS&&cargo.length||cargo.length>=3)return 'deliver';
  return 'load';
 }
 function start(){if(!nox?.available?.()||!nox.reserve(JOB))return false;fault=null;job=true;if(!requestMove(cartZ)){nox.release(JOB);job=false;notice='NOX : accès au chariot en attente';return false;}phase='approach';notice='NOX rejoint le chariot CH-07';if(mode!=='return')machine.setCollectionHold(true);save();return true;}
 function release(reason){if(owns()){nox.grip?.(JOB,null);nox.release(JOB);}job=false;phase='suspended';notice=reason;retryWait=1.2;save();}
 function startLoad(){
  const inv=machine.snapshot().bayInventory??[],bay=inv.findIndex(Boolean);if(bay<0){if(cargo.length){mode='deliver';phase='loaded';save();return;}mode='load';machine.setCollectionHold(false);release('Baies libres');phase='idle';return;}
  const source=machine.rackPosition(bay),token=machine.takeBlock(bay);if(!token){fault='Collecte en attente de lot complet';release(fault);return;}
  const endY=cargoY(token);cargo.push(token);art.root.add(token.mesh);token.mesh.position.copy(source);token.mesh.visible=true;
  transition={kind:'load',token,elapsed:0,duration:Math.max(2.4,nox.poseDuration?.('grab')??1.33),from:source.clone(),to:new T.Vector3(C.x,endY,cartZ)};
  nox.pose(JOB,'grab');nox.grip?.(JOB,null);phase='loading';notice='NOX récupère le bloc de la baie '+(bay+1);save();
 }
 function startUnload(){
  const token=cargo.at(-1);if(!token){mode='return';machine.setCollectionHold(false);phase='unloaded';save();return;}
  const from=new T.Vector3(C.x,cargoY(token),cartZ);art.root.add(token.mesh);token.mesh.position.copy(from);
  transition={kind:'unload',token,elapsed:0,duration:Math.max(2.05,nox.poseDuration?.('drop')??1.87),from,to:new T.Vector3(C.x,1.06,C.receiverZ+.12)};
  nox.pose(JOB,'drop');nox.grip?.(JOB,null);phase='unloading';notice='Dépôt vers la réserve murale RC-07';save();
 }
 function animate(dt){
  const a=transition;if(!a)return false;a.elapsed+=dt;const t=clamp(a.elapsed/a.duration),token=a.token,half=heightOf(token)/2;
  if(a.kind==='load'){
   const lift=smooth(clamp(t/.25)),pull=smooth(clamp((t-.25)/.43)),down=smooth(clamp((t-.68)/.32));const travelX=a.from.x+(a.to.x-a.from.x)*pull;const h=a.from.y+(a.to.y-a.from.y)*down;
   art.setLift(.48+(a.from.y-half-.48)*lift+(a.to.y-half-(a.from.y-half))*down,Math.max(0,(a.from.x-C.x-.62-.54)*(lift*(1-pull))));
   token.mesh.position.set(travelX,h,a.from.z+(a.to.z-a.from.z)*pull);
  }else{
   const liftProgress=smooth(clamp(t/.26)),feed=smooth(clamp((t-.22)/.60)),settle=smooth(clamp((t-.82)/.18));const raised=Math.max(a.from.y,1.28+half);
   art.setNose(feed*(1-settle));art.setLift(.48+(raised-half-.48)*liftProgress*(1-settle),0);
   token.mesh.position.set(C.x,a.from.y+(raised-a.from.y)*liftProgress+(a.to.y-raised)*settle,a.from.z+(a.to.z-a.from.z)*feed);
  }
  token.mesh.updateMatrix();if(t<1)return true;transition=null;art.setLift();art.setNose(0);
  if(a.kind==='load'){stack();if(cargo.length>=3)mode='deliver';phase='loaded';lastAction='Baie '+(token.bay+1)+' libérée';}
  else{if(!machine.commitBlock(token)){fault='Réserve : dépôt non confirmé, bloc conservé';stack();release(fault);return false;}token.mesh.removeFromParent();cargo.pop();stack();phase='deposited';lastAction='Bloc '+token.id+' déposé';if(!cargo.length){mode='return';machine.setCollectionHold(false);}}
  if(!owns())job=false;save();return false;
 }
 function update(dt,{player=null,residents=[],visible=true}={}){
  if(disposed)return;dt=clamp(f(dt),0,.08);savedEvery+=dt;retryWait=Math.max(0,retryWait-dt);latestResidents=residents;latestPlayer=player;art.root.visible=!!visible;
  const staffed=!!working();
  if((job&&!owns())||(!staffed&&owns())){if(!staffed&&owns()){nox.grip?.(JOB,null);nox.release(JOB);}job=false;notice=staffed?'Collecte suspendue : rappel prioritaire de NOX':'Atelier fermé · collecte suspendue';phase='suspended';save();}
  // Finish only an already-begun transfer to leave no suspended loose block.
  // The local lift is safe autonomous equipment; never initiate work after hours.
  if(transition){animate(dt);art.status(staffed?'loading':'suspended');if(!job)phase='suspended';return;}
  if(!staffed){phase='suspended';art.status('suspended');if(savedEvery>8){save();savedEvery=0;}return;}
  if(fault&&fault.startsWith('Réserve')){art.status('suspended');return;}
  if(!job){if(!needsJob()){phase='idle';notice=null;art.status('idle');if(savedEvery>8){save();savedEvery=0;}return;}if(retryWait>0||!start()){if(retryWait===0)retryWait=1.2;phase='waiting';notice='En attente de NOX disponible ou reconstruit';art.status('suspended');return;}}
  // With the cart attached to a real native route, only follow the actual robot.
  if(phase==='push'||phase==='return'){
   const pos=nox.position(),l=local(pos);if(Math.abs(l.x-C.x)<.16&&Math.abs(pos.elevation-RD_ORIGIN.y)<.2)moveCart(l.z+C.operatorOffset);
   const end=phase==='push'?C.dockZ:C.rackZ;
   if(at(end)){moveCart(end);nox.grip?.(JOB,null);if(phase==='return'){mode='load';job=false;nox.release(JOB);phase='idle';notice='Chariot stationné · cycle terminé';machine.setCollectionHold(false);save();}else{mode='unload';phase='arrived';save();}}
   else if(nox.status()?.phase==='indisponible'){release('Déplacement interrompu, chariot conservé');}
   art.status('moving');if(savedEvery>3){save();savedEvery=0;}return;
  }
  if(phase==='approach'&&!at(cartZ)){if(nox.status()?.phase==='indisponible')release('NOX : passage indisponible');return;}
  const next=goalAfterApproach();
  if(next==='load'){mode='load';startLoad();art.status('loading');}
  else if(next==='unload'){mode='unload';startUnload();art.status('unloading');}
  else{const returning=next==='return';mode=next;const end=returning?C.rackZ:C.dockZ;
   if(requestMove(end,{direct:true,push:!returning,reverse:returning,player,residents})){phase=returning?'return':'push';notice=returning?'NOX ramène le chariot':'NOX pousse le chariot vers RC-07';grip();save();art.status('moving');}
   else{release('NOX : passage du chariot occupé');}}
  if(savedEvery>8){save();savedEvery=0;}
 }
 function snapshot(){const stock=machine.snapshot(),state=stored(),delivered=state?.delivered??[],cartMass=cargo.reduce((s,t)=>s+t.mass,0);return{loaded:true,phase,mode,job:owns(),status:notice??(phase==='idle'?'Collecte automatique prête':'En attente'),fault,cart:{x:C.x,z:cartZ,blocks:cargo.length,mass:cartMass},receiver:{x:C.x,z:C.receiverZ,blocks:stock.removedBlocks??0,mass:delivered.reduce((s,t)=>s+t.mass,0)},inventory:{rack:stock.stockedBlocks,transit:stock.inTransitBlocks,central:stock.removedBlocks,produced:stock.totalBlocks},lastAction,model:art.stats};}
 return {update,snapshot,save,art,dispose(){if(disposed)return;save();if(owns()){nox.grip?.(JOB,null);nox.release(JOB);}if(transition?.token)transition.token.mesh.removeFromParent();for(const t of cargo)t.mesh.removeFromParent();disposed=true;art.dispose();}};
}
