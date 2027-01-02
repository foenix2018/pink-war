// AEGIS N-07, authored Blender V4, native Three.js integration.
// Fictional workshop inventory only; this controller grants no campaign loot.
export const TREATMENT_ASSET=new URL('./assets/aegis-rd/nano-treatment-v4.glb.gz?v=n07-v4-1',import.meta.url);
export const TREATMENT_PLACEMENT=Object.freeze({position:[26,0,46.5],yaw:-Math.PI/2,scale:1});
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),finite=v=>Number.isFinite(Number(v))?Number(v):0;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const dynamic=new Set([1,2,3,4,5,7,8,9,10,12,13,16,17,18,19,20,21,23,24,26,27,28,29,30]);
// Nineteen authored V4 steel lamellae; wrap each whole slat around the two
// conveyor rollers, not each vertex independently. All stay in one GPU batch.
const beltPitch=.173*1.3,beltCount=19,beltSpan=beltCount*beltPitch,beltMax=-2.61*1.3+beltPitch*.5;
function makeBelt(geometry){
 const attribute=geometry.attributes.position;
 const original=new Float32Array(attribute.array),centers=new Float32Array(attribute.count);
 for(let i=0;i<attribute.count;i++)centers[i]=-2.61*1.3-clamp(Math.round((-2.61*1.3-original[i*3])/beltPitch),0,beltCount-1)*beltPitch;
 attribute.setUsage(35048 /* DynamicDrawUsage */);geometry.boundingSphere.radius+=beltPitch;
 return {attribute,original,centers,travel:-1};
}
function moveBelt(belt,travel){
 const distance=((travel%beltSpan)+beltSpan)%beltSpan;
 if(Math.abs(distance-belt.travel)<1e-8)return;
 belt.travel=distance;const p=belt.attribute.array;
 for(let i=0;i<belt.centers.length;i++){
  const center=belt.centers[i],offset=((beltMax-center+distance)%beltSpan+beltSpan)%beltSpan;
  p[i*3]=belt.original[i*3]+beltMax-offset-center;
 }
 belt.attribute.needsUpdate=true;
}
const vec=(x=0,y=0,z=0)=>[x,y,z];
/** Pose in the original unscaled Blender Z-up coordinates. Real model coordinates
 * are B·p, with B = rotation X(-π/2) × diag(1.30,1.20,1).
 * Pivot transforms, including liquid levels, are mapped to GLTF by conjugation. */
export function treatmentPose(group,state={}){
 const g=Number(group),p=clamp(finite(state.progress)),t=finite(state.time),print=state.mode==='print'||state.mode===1,bay=clamp(finite(state.bay),0,2),recipe=state.block===1?1:0;
 const pose={visible:true,pivot:vec(),translate:vec(),rotate:vec(),scale:vec(1,1,1)};
 const {translate:tr,rotate:rot,scale:sc,pivot:pv}=pose;
 if([1,9,10].includes(g)){
  const q=print?1:clamp(p/.26),slide=-.70+.77*smooth(.09,.30,q)+.35*smooth(.31,.52,q)+1.18*smooth(.73,1,q),lane=smooth(.33,.56,q),sort=lane*(1-smooth(.71,.91,q));
  tr[0]=slide;pose.visible=q<.99;
  if(g===9){pv[0]=-4.57;pv[2]=1.19;rot[1]=-sort*.30;tr[2]=sort*.10;tr[1]=-lane*.16;}
  if(g===10){pv[0]=-4.48;pv[2]=1.28;rot[1]=-sort*.18;tr[2]=sort*.17;tr[1]=lane*.46;}
 }else if(g===2){pv[2]=1.5;rot[0]=t*2.7;}
 else if(g===3){pv[2]=2.1;rot[1]=-t*3.1;}
 else if(g===4){if(print){const k=smooth(0,.13,p)*(1-smooth(.60,.65,p));tr[2]=-k*(1.04-.33*p);tr[0]=k*.19*Math.sin(t*4.6);}}
 else if(g===5||g===7||g===8){
  const d=print?p:0;tr[1]=-1.47*smooth(.65,.74,d);tr[0]=1.17*smooth(.74,.82,d);
  if(g!==8){const q=print?smooth(.12,.63,p):0;pose.visible=q>=.02&&((g===5&&recipe===0)||(g===7&&recipe===1));pv[2]=1.03;sc[2]=Math.max(.015,q);tr[2]=.70*bay*smooth(.82,.89,d);tr[0]+=1.23*smooth(.90,.98,d);}
 }else if(g===12||g===13){const q=print?2:p/.26;tr[2]=g===12?.93*smooth(0,.09,q)*(1-smooth(.43,.56,q)):.93*smooth(.57,.72,q)*(1-smooth(.99,1.20,q));}
 else if(g===16){const d=print?p:0;tr[2]=1.38*smooth(.61,.65,d)*(1-smooth(.76,.83,d));}
 else if(g===17){const d=print?p:0;tr[2]=.70*bay*smooth(.82,.89,d);tr[0]=1.23*smooth(.90,.98,d)-.42*smooth(.98,1,d);}
 else if(g===18||g===19){const q=print?2:p/.26,lowered=smooth(.28,.37,q)*(1-smooth(.56,.70,q)),outward=smooth(.37,.56,q)*(1-smooth(.63,.75,q));tr[2]=-.70*lowered;tr[1]=(g===18?-.19:.40)*outward;}
 else if(g===20||g===24||g===26){const amount=clamp(finite(g===20?state.tankFill:g===24?state.wasteFill:state.energyFill));pv[2]=g===20?1.20:g===24?.12:1.18;sc[2]=Math.max(.002,amount);pose.visible=amount>=.004;}
 else if(g===21)tr[2]=2.55*clamp(finite(state.tankFill));
 else if(g===27)tr[2]=2.32*clamp(finite(state.energyFill));
 else if([23,28,29,30].includes(g)){const k=g===23?0:g-27,start=.25+k*.022,finish=.58+k*.022,q=clamp((p-start)/(finish-start));
  pose.visible=!print&&p>=start&&p<finish;const chute=smooth(0,.24,q),belt=smooth(.24,.83,q),drop=smooth(.83,1,q);pv[0]=-2.52;pv[2]=.81;rot[1]=-drop*(-.8+k*.49);tr[1]=-1.10*chute;tr[0]=-3.28*belt-.34*drop;tr[2]=-.13*chute-.45*drop;
 }
 return pose;
}
function mergeModel(T,source,low){
 const assembled=new T.Group();assembled.name='N-07 — chaîne V4 / Blender';
 assembled.userData.toujoursVu=true;
 const buckets=new Map(),sourceGeos=new Set(),sourceMats=new Set(),geometries=new Set(),materials=new Set(),textures=new Set(),carriers=new Map(),emissive=[];
 let vertices=0,triangles=0,serial=0;const belts=[];
 const paths=new Map(),normal=new T.Matrix3(),v=new T.Vector3(),n=new T.Vector3();
 source.updateMatrixWorld(true);
 source.traverse(o=>{
  if(!o.isMesh)return;const geometry=o.geometry;if(!geometry?.attributes?.position)return;
  sourceGeos.add(geometry);const mats=Array.isArray(o.material)?o.material:[o.material];
  for(const mat of mats){if(!mat)continue;sourceMats.add(mat);for(const q of Object.values(mat))if(q?.isTexture)textures.add(q);}
  let ancestor=o;while(ancestor&&!Number.isInteger(ancestor.userData?.groupe))ancestor=ancestor.parent;
  let g=Number(ancestor?.userData?.groupe??0);if(g===11)g=0;
  const position=geometry.attributes.position,normalAttr=geometry.attributes.normal,uv=geometry.attributes.uv,index=geometry.index;
  const ranges=geometry.groups?.length?geometry.groups:[{start:0,count:index?.count??position.count,materialIndex:0}];
  normal.getNormalMatrix(o.matrixWorld);
  for(const range of ranges){
   const mat=mats[range.materialIndex??0];if(!mat||mat.name==='floor')continue; // remove only the standalone demo plane
   const key=g+'|'+(mat.name||mat.uuid);let bucket=buckets.get(key);
   if(!bucket){bucket={g,mat,pos:[],norm:[],uv:[],idx:[]};buckets.set(key,bucket);}
   const copied=new Map(),end=Math.min(range.start+range.count,index?.count??position.count);
   for(let p=range.start;p<end;p++){
    const i=index?index.getX(p):p;let vi=copied.get(i);
    if(vi===undefined){
     vi=bucket.pos.length/3;copied.set(i,vi);v.set(position.getX(i),position.getY(i),position.getZ(i)).applyMatrix4(o.matrixWorld);bucket.pos.push(v.x,v.y,v.z);
     if(normalAttr)n.set(normalAttr.getX(i),normalAttr.getY(i),normalAttr.getZ(i)).applyMatrix3(normal).normalize();else n.set(0,1,0);bucket.norm.push(n.x,n.y,n.z);
     bucket.uv.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
    }
    bucket.idx.push(vi);
   }
  }
 });
 for(const b of buckets.values()){
  let carrier=carriers.get(b.g);
  if(!carrier){carrier=new T.Group();carrier.name='N-07 / groupe '+b.g;carrier.matrixAutoUpdate=false;carriers.set(b.g,carrier);assembled.add(carrier);}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(b.norm,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  geometry.setIndex(new T.BufferAttribute(b.pos.length/3>65535?new Uint32Array(b.idx):new Uint16Array(b.idx),1));geometry.computeBoundingSphere();geometries.add(geometry);if(b.g===25)belts.push(makeBelt(geometry));
  const mat=b.mat.clone();materials.add(mat);
  if(mat.emissive&&mat.emissive.getHex()!==0)emissive.push({g:b.g,base:mat.emissiveIntensity,material:mat});
  const mesh=new T.Mesh(geometry,mat);mesh.name='N-07 / '+b.g+' / '+mat.name;mesh.castShadow=false;mesh.receiveShadow=!low;mesh.userData.noWorldShadow=true;mesh.userData.toujoursVu=true;carrier.add(mesh);
  vertices+=b.pos.length/3;triangles+=b.idx.length/3;serial++;
 }
 // The loaded source was private to this controller, and merged geometry no longer references it.
 for(const g of sourceGeos)g.dispose();for(const m of sourceMats)m.dispose();
 return {assembled,carriers,emissive,geometries,materials,textures,belts,triangles,vertices,batches:serial};
}
const rnd=i=>((Math.sin(i*12.9898+7.13)*43758.5453)%1+1)%1;
function makePath(points){const lengths=[];let total=0;for(let i=1;i<points.length;i++){total+=Math.hypot(...points[i].map((x,j)=>x-points[i-1][j]));lengths.push(total);}return {points,lengths,total};}
function pathPoint(path,u){const t=u*path.total;let i=path.lengths.findIndex(v=>t<=v);if(i<0)i=path.lengths.length-1;const l=i?path.lengths[i-1]:0,a=path.points[i],b=path.points[i+1],f=(t-l)/(path.lengths[i]-l||1);return a.map((v,j)=>v+(b[j]-v)*f);}
const inputMatter=makePath([[.60,-.34,1.76],[.87,-.34,1.76],[.87,.41,2.0],[.87,.41,3.54],[1.45,.41,3.54]]);
const outputMatter=makePath([[1.45,.35,1.24],[2.20,.35,1.27],[2.20,.08,1.27],[2.53,.08,1.47],[2.53,.51,2.28],[2.73,.51,2.28]]);
function makeParticles(T,root,low){
 const max=low?128:286,positions=new Float32Array(max*3),colors=new Float32Array(max*3),geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));geometry.setDrawRange(0,0);
 const material=new T.PointsMaterial({size:low?.035:.042,vertexColors:true,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true});
 const points=new T.Points(geometry,material);points.name='N-07 / matière en circuit fermé';points.frustumCulled=false;points.visible=false;root.add(points);
 let n=0;
 const add=(x,y,z,r,g,b)=>{if(n>=max)return;const i=n++*3;positions[i]=x*1.3;positions[i+1]=z;positions[i+2]=-y*1.2;colors[i]=r;colors[i+1]=g;colors[i+2]=b;};
 return {update(s,on){points.visible=!!on;if(!on)return;n=0;const p=s.progress,t=s.time,print=s.mode==='print';
  if(!print&&p>.20&&p<.95){if(p<.74)for(let i=0;i<(low?64:140);i++){const u=rnd(i+8),a=rnd(i+102)*Math.PI*2+t*(1.9+u),r=.10+.20*rnd(i+200),z=1.90+rnd(i+83)*.62+.04*Math.sin(t*2+i);add(-.25+r*Math.cos(a),-.13+r*Math.sin(a),z,.23,.74,1);}
   if(p>.42)for(let i=0;i<(low?44:90);i++){const [x,y,z]=pathPoint(inputMatter,(rnd(i+900)+t*.16)%1);add(x,y+.035*Math.sin(i),z+.035*Math.cos(i),1,.58,.16);}
  }else if(print&&p>.04&&p<.63){for(let i=0;i<(low?38:75);i++){const [x,y,z]=pathPoint(outputMatter,(rnd(i+1300)+t*.26)%1);add(x,y+.024*Math.sin(i),z+.024*Math.cos(i),1,.57,.14);}
   if(p>.12)for(let i=0;i<(low?42:89);i++){const q=(rnd(i+400)+t*.6)%1,a=rnd(i+800)*Math.PI*2,r=(.12+.25*rnd(i+70))*q;add(3.55+Math.cos(a)*r,-.01+Math.sin(a)*r,1.1+(1-q)*.52,1,.33,.68);}}
  geometry.setDrawRange(0,n);geometry.attributes.position.needsUpdate=true;geometry.attributes.color.needsUpdate=true;points.visible=n>0;
 },dispose(){root.remove(points);geometry.dispose();material.dispose();}};
}
export async function attachTreatment(T,rdRoot,{loadAsset,position=TREATMENT_PLACEMENT.position,yaw=TREATMENT_PLACEMENT.yaw,scale=1,low=false,asset=TREATMENT_ASSET}={}){
 if(typeof loadAsset!=='function')throw Error('N-07 : chargeur natif manquant');
 const loaded=await loadAsset(asset),source=loaded?.root??loaded;
 if(!source?.traverse)throw Error('N-07 : modèle Blender invalide');
 const merged=mergeModel(T,source,low),root=merged.assembled;
 if(!merged.carriers.has(20)||!merged.carriers.has(26)||!merged.carriers.has(5)||!merged.carriers.has(23))throw Error('N-07 : groupes modèle incomplets');
 root.position.set(...position);root.rotation.y=yaw;root.scale.setScalar(scale);root.visible=false;rdRoot.add(root);
 const B=new T.Matrix4().makeRotationX(-Math.PI/2).multiply(new T.Matrix4().makeScale(1.3,1.2,1)),invB=B.clone().invert();
 const a=new T.Matrix4(),b=new T.Matrix4(),r=new T.Matrix4(),euler=new T.Euler();
 const fx=makeParticles(T,root,low),rack=new T.Group();rack.name='N-07 / pièces stockées';root.add(rack);
 const durations={recycle:23,print:12,hold:3,waiting:1};
 let phase='recycle',elapsed=0,time=0,frameBudget=0,active=false,visible=false,disposed=false,phaseCount=0,beltTravel=0,stock=4,waste=1.4,energy=8,bay=0,block=0,massIn=0,gridImported=0,recoveredEnergy=0,wasteRemoved=0,substrateExported=0,energyDispatched=0;
 // The three physical shelving bays are an authoritative, cosmetic inventory.
 // The machine never recycles old blocks to free space. A lifted block reserves
 // its original bay until the carrier confirms delivery or restores that token.
 const slots=[null,null,null],reservations=[null,null,null],transit=new Map(),delivered=new Map();
 let batchRemaining=null,totalBlocks=0,removedBlocks=0,collectionHold=false,requestedRun=false,restoreApplied=false;
 const validBay=i=>Number.isInteger(i)&&i>=0&&i<slots.length;
 const stocked=()=>slots.filter(Boolean).length;
 const fullBatch=()=>stocked()===slots.length;
 function availableBay(start=0){for(let j=0;j<slots.length;j++){const i=(start+j)%slots.length;if(!slots[i]&&!reservations[i])return i;}return -1;}
 function values(){
  const p=clamp(elapsed/durations[phase]),progress=phase==='hold'?1:phase==='waiting'?0:p,rec=phase==='recycle'||phase==='waiting',manufacture=phase==='print'?smooth(.02,.65,p):0,recover=rec?smooth(.62,1,p):0,reject=rec?smooth(.24,.58,p):0;
  return {mode:rec?'recycle':'print',progress,time,tankFill:clamp((stock+4*recover-(block===0?3:1.5)*manufacture)/24),wasteFill:clamp((waste+1.5*reject)/16),energyFill:clamp((energy+2*recover-.8*manufacture)/18),bay,block,phase,active,visible,beltTravel};
 }
 function matrixFor(carrier,pose){
  const [px,py,pz]=pose.pivot,[dx,dy,dz]=pose.translate,[sx,sy,sz]=pose.scale;
  euler.set(...pose.rotate);a.makeTranslation(dx+px,dy+py,dz+pz);r.makeRotationFromEuler(euler);a.multiply(r);b.makeScale(sx,sy,sz);a.multiply(b);b.makeTranslation(-px,-py,-pz);a.multiply(b);
  carrier.matrix.copy(B).multiply(a).multiply(invB);carrier.matrixWorldNeedsUpdate=true;
 }
 const blockCenters=new Map();
 function centerFor(i,type){
  const key=i+':'+type;if(blockCenters.has(key))return blockCenters.get(key).clone();
  const carrier=merged.carriers.get(type===0?5:7);if(!carrier)return null;
  const copy=carrier.clone(true);
  matrixFor(copy,treatmentPose(type===0?5:7,{mode:'print',progress:1,block:type,bay:i}));
  copy.updateMatrixWorld(true);
  const center=new T.Box3().setFromObject(copy).getCenter(new T.Vector3());
  blockCenters.set(key,center.clone());return center;
 }
 function rdPosition(center){root.updateMatrix();return center.clone().applyMatrix4(root.matrix);}
 function rackPosition(i){
  if(!validBay(i))return null;const token=slots[i]??reservations[i],center=centerFor(i,token?.type??0);
  return center?rdPosition(center):null;
 }
 function putOnRack(token){
  const center=centerFor(token.bay,token.type);const mesh=token.mesh;
  mesh.removeFromParent();mesh.position.copy(center);mesh.quaternion.identity();mesh.scale.setScalar(1);
  mesh.updateMatrix();rack.add(mesh);mesh.updateWorldMatrix(true,true);slots[token.bay]=token;
 }
 const descriptor=item=>({id:item.id,type:item.type,mass:item.mass,bay:item.bay});
 function createToken(i,type,id){
  const carrier=merged.carriers.get(type===0?5:7),center=centerFor(i,type);if(!carrier||!center)return null;
  const copy=carrier.clone(true);copy.visible=true;
  matrixFor(copy,treatmentPose(type===0?5:7,{mode:'print',progress:1,block:type,bay:i}));
  copy.matrix.premultiply(new T.Matrix4().makeTranslation(-center.x,-center.y,-center.z));copy.matrixWorldNeedsUpdate=true;
  const mesh=new T.Group();mesh.name='N-07 / bloc '+id;mesh.userData.nanoBlock=id;mesh.add(copy);
  return Object.freeze({id,type,mass:type===0?3:1.5,bay:i,mesh});
 }
 function detachBlock(item){
  // The actual Blender piece is centered at its physical shelf position in
  // R&D-local coordinates; the cart can attach it with an ordinary transform.
  const mesh=item.mesh,center=centerFor(item.bay,item.type);
  mesh.removeFromParent();mesh.position.copy(rdPosition(center));mesh.quaternion.copy(root.quaternion);mesh.scale.copy(root.scale);mesh.updateMatrix();
 }
 function stockBlock(i,type){
  // The pending manufacturing destination is selected only among free,
  // unreserved bays. Never replace a live inventory item.
  if(!validBay(i)||slots[i]||reservations[i])return false;
  const id='n07-'+String(totalBlocks+1).padStart(6,'0'),token=createToken(i,type,id);if(!token)return false;
  totalBlocks++;putOnRack(token);return true;
 }
 function takeBlock(i){
  if(disposed||!validBay(i))return null;
  // Collection starts only with all three slots stocked; the authorized IDs
  // are latched so the second/third can be picked after the first was lifted.
  if(!batchRemaining){if(!fullBatch())return null;batchRemaining=new Set(slots.map(q=>q.id));}
  const item=slots[i];if(!item||!batchRemaining.has(item.id)||reservations[i])return null;
  batchRemaining.delete(item.id);if(!batchRemaining.size)batchRemaining=null;
  slots[i]=null;reservations[i]=item;transit.set(item.id,item);
  detachBlock(item);return item;
 }
 function validTransit(item){return !disposed&&item&&transit.get(item.id)===item&&reservations[item.bay]===item;}
 function returnBlock(item){
  if(!validTransit(item)||slots[item.bay])return false;
  reservations[item.bay]=null;transit.delete(item.id);putOnRack(item);
  if(!collectionHold&&!transit.size)batchRemaining=null;
  return true;
 }
 function commitBlock(item){
  if(!validTransit(item))return false;
  reservations[item.bay]=null;transit.delete(item.id);removedBlocks++;delivered.set(item.id,descriptor(item));
  // Object remains owned by the caller's visible cart/wall storage. The
  // machine no longer references it or counts it as available.
  if(!collectionHold&&!transit.size)batchRemaining=null;
  return true;
 }
 function setCollectionHold(value){
  if(disposed)return false;collectionHold=!!value;
  if(!collectionHold&&!transit.size)batchRemaining=null;
  update(0,requestedRun,{visible});return collectionHold;
 }
 function inTransitTokens(){return [...transit.values()];}
 function storedBlockVisual(meta){
  // Only metadata for an already committed token can be re-created as a
  // presentation mesh. This never creates, reserves or grants inventory.
  const item=meta&&delivered.get(meta.id);if(!item||item.type!==meta.type||item.mass!==meta.mass||item.bay!==meta.bay)return null;
  const token=createToken(item.bay,item.type,item.id);if(!token)return null;detachBlock(token);
  return token.mesh;
 }
 const ledgerFields=['massIn','gridImported','recoveredEnergy','wasteRemoved','substrateExported','energyDispatched'];
 function serializeStock(){
  return {version:1,serial:totalBlocks,totalBlocks,removedBlocks,phase,elapsed,time,frameBudget,beltTravel,phaseCount,stock,waste,energy,bay,block,collectionHold,
   slots:slots.map(item=>item?descriptor(item):null),transit:inTransitTokens().map(descriptor),delivered:[...delivered.values()].map(item=>({...item})),batchRemaining:batchRemaining?[...batchRemaining]:null,
   ledger:{massIn,gridImported,recoveredEnergy,wasteRemoved,substrateExported,energyDispatched}};
 }
 function restoreStock(state){
  // Only a freshly attached machine may import a state. This one-shot
  // contract prevents a reload/duplicate call from duplicating live tokens.
  if(disposed||restoreApplied||time!==0||totalBlocks!==0||stocked()||transit.size||!state||state.version!==1)return null;
  const int=(v,lo=0,hi=100000)=>Number.isInteger(v)&&v>=lo&&v<=hi;
  const num=(v,lo=0,hi=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)&&v>=lo&&v<=hi;
  const total=state.totalBlocks,removed=state.removedBlocks,ledger=state.ledger;
  if(!int(total)||state.serial!==total||state.phaseCount!==total||!int(removed,0,total)||!Object.hasOwn(durations,state.phase)||!num(state.elapsed,0,durations[state.phase])||
   !num(state.time,state.elapsed)||!num(state.frameBudget,0,.5)||!num(state.beltTravel,0,beltSpan)||!num(state.stock,0,24)||!num(state.waste,0,16)||!num(state.energy,0,18)||
   !validBay(state.bay)||!int(state.block,0,1)||typeof state.collectionHold!=='boolean'||!ledger||!ledgerFields.every(k=>num(ledger[k]))||
   !Array.isArray(state.slots)||state.slots.length!==slots.length||!Array.isArray(state.transit)||state.transit.length>slots.length||!Array.isArray(state.delivered)||state.delivered.length!==removed)return null;
  const seen=new Set(),occupied=new Set(),stockIds=new Set(),validItem=(item,location)=>{
   if(!item||typeof item.id!=='string'||!/^n07-[0-9]{6,}$/.test(item.id)||!validBay(item.bay)||!int(item.type,0,1)||item.mass!==(item.type===0?3:1.5)||seen.has(item.id))return false;
   const n=Number(item.id.slice(4));if(!int(n,1,total)||item.id!=='n07-'+String(n).padStart(6,'0'))return false;
   if(location==='slot'||location==='transit'){if(occupied.has(item.bay))return false;occupied.add(item.bay);}
   if(location==='slot')stockIds.add(item.id);seen.add(item.id);return true;
  };
  if(!state.slots.every((item,i)=>item===null||item?.bay===i&&validItem(item,'slot'))||
   !state.transit.every(item=>validItem(item,'transit'))||!state.delivered.every(item=>validItem(item,'delivered'))||seen.size!==total||
   state.phase!=='waiting'&&occupied.has(state.bay))return null;
  if(state.batchRemaining!==null&&(!Array.isArray(state.batchRemaining)||!state.batchRemaining.length||new Set(state.batchRemaining).size!==state.batchRemaining.length||!state.batchRemaining.every(id=>stockIds.has(id))))return null;
  // Build all real authored block visuals before writing any inventory.
  let savedSlots,savedTransit;
  try{
   savedSlots=state.slots.map(item=>item?createToken(item.bay,item.type,item.id):null);
   savedTransit=state.transit.map(item=>createToken(item.bay,item.type,item.id));
   if(savedSlots.some((v,i)=>state.slots[i]&&!v)||savedTransit.some(v=>!v))return null;
  }catch{return null;}
  totalBlocks=total;removedBlocks=removed;phase=state.phase;elapsed=state.elapsed;time=state.time;frameBudget=state.frameBudget;beltTravel=state.beltTravel;phaseCount=state.phaseCount;
  stock=state.stock;waste=state.waste;energy=state.energy;bay=state.bay;block=state.block;collectionHold=state.collectionHold;active=false;
  ({massIn,gridImported,recoveredEnergy,wasteRemoved,substrateExported,energyDispatched}=ledger);
  batchRemaining=state.batchRemaining?new Set(state.batchRemaining):null;
  for(const item of savedSlots)if(item)putOnRack(item);
  for(const item of savedTransit){reservations[item.bay]=item;transit.set(item.id,item);detachBlock(item);}
  for(const item of state.delivered)delivered.set(item.id,descriptor(item));
  restoreApplied=true;apply(values());return inTransitTokens();
 }
 function apply(s){
  for(const belt of merged.belts)moveBelt(belt,s.beltTravel);
  for(const [g,c] of merged.carriers){if(!dynamic.has(g))continue;const pose=treatmentPose(g,s);c.visible=pose.visible;if(c.visible)matrixFor(c,pose);}
  for(const LED of merged.emissive){let intensity=active&&visible?LED.base:0;if(intensity&&LED.g===22)intensity*=.66+.34*Math.sin(time*5.7);if(intensity&&LED.g===25)intensity*=s.mode==='recycle'&&s.progress>.24&&s.progress<.65?(.7+.3*Math.sin(time*9)):.15;if(intensity&&LED.g>=31&&LED.g<=33){const zone=(phaseCount%3)+31;intensity*=zone===LED.g?1:.14;}LED.material.emissiveIntensity=Math.max(0,intensity);}
  fx.update(s,active&&visible);
 }
 function advance(dt){
  if(phase==='recycle'){
   // Mechanical belt is stopped outside the reject-processing part of the lot.
   const start=.24*durations.recycle,end=.65*durations.recycle;
   const movement=Math.max(0,Math.min(elapsed+dt,end)-Math.max(elapsed,start));
   beltTravel=(beltTravel+.72*movement)%beltSpan;
  }
  elapsed+=dt;time+=dt;
  const duration=durations[phase];
  if(elapsed<duration)return;elapsed-=duration;
  if(phase==='recycle'){
   massIn+=5.5;gridImported+=3.4;recoveredEnergy+=2;
   const overflow=Math.max(0,stock+4-24);stock=Math.min(24,stock+4);substrateExported+=overflow;
   const excessReject=Math.max(0,waste+1.5-16);waste=Math.min(16,waste+1.5);wasteRemoved+=excessReject;
   const surplus=Math.max(0,energy+2-18);energy=Math.min(18,energy+2);energyDispatched+=surplus;phase='print';
  }else if(phase==='print'){stock=Math.max(0,stock-(block===0?3:1.5));energy=Math.max(0,energy-.8);phase='hold';}
  else if(phase==='hold'){
   if(!stockBlock(bay,block)){elapsed=durations.hold;return;}
   phaseCount++;block=phaseCount%2;const next=availableBay((bay+1)%slots.length);phase=next<0?'waiting':'recycle';if(next>=0)bay=next;else elapsed=0;
   if(stock>20){substrateExported+=stock-8;stock=8;}if(waste>14){wasteRemoved+=waste-2;waste=2;}if(energy>16){energyDispatched+=energy-12;energy=12;}
  }
 }
 apply(values());
 function update(dt,shouldRun=true,{visible:show=true}={}){
  if(disposed)return false;
  requestedRun=!!shouldRun;
  if(phase==='waiting'&&!collectionHold){const next=availableBay((bay+1)%slots.length);if(next>=0){bay=next;phase='recycle';elapsed=0;}}
  const run=requestedRun&&!collectionHold&&phase!=='waiting',changed=run!==active||!!show!==visible;active=run;visible=!!show;root.visible=visible;
  if(!active){if(changed)apply(values());return false;}
  frameBudget+=clamp(finite(dt),0,.25);
  // Maintain cosmetic stock while unobserved, but throttle animation to budget.
  const step=show?1/(low?24:30):.25;
  if(frameBudget<step&&!changed)return true;advance(frameBudget);frameBudget=0;if(phase==='waiting')active=false;if(show||changed||!active)apply(values());return active;
 }
 function snapshot(){return {...values(),loaded:!disposed,triangles:merged.triangles,vertices:merged.vertices,batches:merged.batches,bytes:loaded?.byteLength??null,placement:{position:[...position],yaw,scale},cycles:phaseCount,stockedBlocks:stocked(),totalBlocks,removedBlocks,inTransitBlocks:transit.size,collectionHold,awaitingPickup:phase==='waiting'&&fullBatch(),bayInventory:slots.map((item,i)=>item?{id:item.id,type:item.type,mass:item.mass,position:rackPosition(i).toArray()}:null),reservedBays:reservations.map(item=>item?.id??null),visualLedger:{massIn,gridImported,recoveredEnergy,wasteRemoved,substrateExported,energyDispatched}};}
 return {root,update,snapshot,get active(){return active;},get mode(){return phase==='recycle'||phase==='waiting'?'recycle':'print';},fullBatch,takeBlock,returnBlock,commitBlock,rackPosition,setCollectionHold,serializeStock,restoreStock,inTransitTokens,storedBlockVisual,get stockedBlocks(){return stocked();},get collectionHold(){return collectionHold;},get totalBlocks(){return totalBlocks;},setActive(on){return update(0,on,{visible});},dispose(){
  if(disposed)return;disposed=true;root.removeFromParent();fx.dispose();for(const g of merged.geometries)g.dispose();for(const m of merged.materials)m.dispose();for(const t of merged.textures)t.dispose();
 }};
}
