import {MeshoptSimplifier} from './vendor/meshopt_simplifier.js';
const meshoptReady=Promise.resolve(MeshoptSimplifier.ready).then(()=>MeshoptSimplifier.supported,()=>false);
import {ARMOR_STAGES} from './armor-progression.js';
import {astraFinish,ASTRA_FINISHES,followAstraFinish,paintAstraPlate} from './astra-colors.js';
import {paintAstraShell} from './hero-astra.js';
import {rdLabPoint,rdLocal} from './aegis-rd-layout.js?v=rd6-grand-hall';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';

// Campaign availability and fabrication ownership are deliberately separate.
// R&D never writes the nano profile. A replay of an early chapter cannot
// erase designs which are already validated in the real campaign.
export function rdResearchPlan(profile={},missionTarget=null,hero='ghju'){
 const chapters=(profile.completed||[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=20);
 const completed=chapters.length?Math.max(...chapters):0;
 const target=Number.isInteger(missionTarget)&&missionTarget>=1&&missionTarget<=20?missionTarget:0;
 const chapter=Math.max(1,Math.min(20,Math.max(completed+1,target)));
 const first=chapter>=15?5:chapter>=12?4:chapter>=9?3:chapter>=5?2:1;
 const current=ARMOR_STAGES.reduce((n,s)=>s.chapter<=chapter?s.level:n,1);
 hero=hero==='lylu'?'lylu':'ghju';const other=hero==='ghju'?'lylu':'ghju';
 const slots=[2.6,5.7,8.8].map((x,i)=>{
  const stage=first+i,a=ARMOR_STAGES[stage-1],who=i===1?other:hero;
  return {id:'rd-prototype-'+(i+1),stage,hero:who,name:a.name,chapter:a.chapter,status:stage<=current?'VALIDÉE':stage===current+1?'ESSAIS':'DÉVELOPPEMENT',...rdLabPoint(x,40.5,.31)};
 });
 return {chapter,completed,current,slots};
}

// Spatially compact the evaluated native mesh, preserving boundaries between
// materials and protecting UVs, normals and tints in the error metric.
// Used only by the static laboratory exhibits, never the active hero rig.
export function optimizeRDMesh(b,ratio=1,error=0.008){
 const count=b.position.length/3,attrs=new Float32Array(count*10),pos=Float32Array.from(b.position),map=new Uint32Array(count),seen=new Map();
 let unique=0;
 for(let i=0;i<count;i++){
  const a=[...b.normal.slice(i*3,i*3+3),...b.uv.slice(i*2,i*2+2),...b.uv1.slice(i*2,i*2+2),...b.color.slice(i*3,i*3+3)].map(Math.fround);
  const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],key=[x,y,z,...a].join(',');
  let dest=seen.get(key);
  if(dest===undefined){dest=unique++;seen.set(key,dest);pos.set([x,y,z],dest*3);attrs.set(a,dest*10);}
  map[i]=dest;
 }
 seen.clear();
 const idx=Uint32Array.from(b.index,i=>map[i]),positions=pos.subarray(0,unique*3),attributes=attrs.subarray(0,unique*10);
 const weights=[.16,.16,.16,.45,.45,.45,.45,.35,.35,.35];
 let result=idx,meshError=0;
 if(ratio<1&&idx.length>=240){
  const wanted=Math.max(60,Math.floor(idx.length*ratio/3)*3);
  [result,meshError]=MeshoptSimplifier.simplifyWithAttributes(idx,positions,3,attributes,10,weights,null,wanted,error,['ErrorAbsolute','Permissive','RegularizeLight']);
 }
 const [remap,n]=MeshoptSimplifier.compactMesh(result),out={position:new Float32Array(n*3),normal:new Float32Array(n*3),uv:new Float32Array(n*2),uv1:new Float32Array(n*2),color:new Float32Array(n*3),index:n<65536?Uint16Array.from(result):result,error:meshError};
 for(let i=0;i<unique;i++){
  const d=remap[i];if(d>=n)continue;const a=i*10;
  out.position.set(positions.subarray(i*3,i*3+3),d*3);out.normal.set(attributes.subarray(a,a+3),d*3);
  out.uv.set(attributes.subarray(a+3,a+5),d*2);out.uv1.set(attributes.subarray(a+5,a+7),d*2);out.color.set(attributes.subarray(a+7,a+10),d*3);
 }
 return out;
}

// Exact indexed capture of the evaluated native mesh. Like freezeShowcase,
// this preserves skin deformation, vertex normals, colour, two UV sets and
// material groups, but stores each source vertex once instead of expanding
// every triangle corner (important for a three-suit display on iPhone).
export function freezeRDNative(T,source,{optimize=false,budget=54000}={}){
 source.updateWorldMatrix(true,true);
 const inverse=source.parent?source.parent.matrixWorld.clone().invert():new T.Matrix4(),groups=new Map(),textureCopies=new Map(),materials=new Set();
 const bounds=new T.Box3(),point=new T.Vector3(),normal=new T.Vector3(),matrix=new T.Matrix4(),instance=new T.Matrix4(),weightedNormal=new T.Vector3(),boneNormal=new T.Vector3();
 const textureCopy=t=>{if(!textureCopies.has(t)){const c=t.clone();c.needsUpdate=true;textureCopies.set(t,c);}return textureCopies.get(t);};
 const copyMaterial=m=>{const c=m.clone();c.vertexColors=true;for(const k of Object.keys(c))if(c[k]?.isTexture)c[k]=textureCopy(c[k]);materials.add(c);return c;};
 source.traverseVisible(mesh=>{
  if(!mesh.isMesh||mesh.userData.heroAuthoring||!mesh.geometry?.attributes.position)return;
  mesh.skeleton?.update();
  const geometry=mesh.geometry,p=geometry.attributes.position,n=geometry.attributes.normal;
  const boneNormals=mesh.isSkinnedMesh?mesh.skeleton.bones.map((_,i)=>new T.Matrix3().getNormalMatrix(new T.Matrix4().copy(mesh.bindMatrixInverse).multiply(new T.Matrix4().fromArray(mesh.skeleton.boneMatrices,i*16)).multiply(mesh.bindMatrix))):null;
  const ranges=Array.isArray(mesh.material)?geometry.groups:[{start:0,count:geometry.index?.count||p.count,materialIndex:0}];
  const count=mesh.isInstancedMesh?mesh.count:1,tint=new T.Color(1,1,1);
  for(let inst=0;inst<count;inst++){
   matrix.copy(inverse).multiply(mesh.matrixWorld);tint.setRGB(1,1,1);if(mesh.isInstancedMesh){mesh.getMatrixAt(inst,instance);matrix.multiply(instance);if(mesh.instanceColor)mesh.getColorAt(inst,tint);}
   const normalMatrix=new T.Matrix3().getNormalMatrix(matrix),reflected=matrix.determinant()<0;
   for(const range of ranges){
    const original=Array.isArray(mesh.material)?mesh.material[range.materialIndex]:mesh.material;
    if(!original||original.opacity===0)continue;
    if(!groups.has(original))groups.set(original,{material:copyMaterial(original),position:[],normal:[],uv:[],uv1:[],color:[],index:[],hasColor:true});
    const b=groups.get(original),end=Math.min(range.start+range.count,geometry.index?.count||p.count),remap=new Map();
    for(let j=range.start;j+2<end;j+=3)for(const k of reflected?[0,2,1]:[0,1,2]){
     const i=geometry.index?geometry.index.getX(j+k):j+k;let out=remap.get(i);
     if(out===undefined){
      out=b.position.length/3;remap.set(i,out);
      if(mesh.isSkinnedMesh)mesh.getVertexPosition(i,point);else point.fromBufferAttribute(p,i);
      point.applyMatrix4(matrix);bounds.expandByPoint(point);b.position.push(point.x,point.y,point.z);
      if(n)normal.fromBufferAttribute(n,i);else normal.set(0,1,0);
      if(mesh.isSkinnedMesh){
       const si=geometry.attributes.skinIndex,sw=geometry.attributes.skinWeight;weightedNormal.set(0,0,0);
       for(let a=0;a<4;a++){const w=sw.getComponent(i,a);if(w)weightedNormal.addScaledVector(boneNormal.copy(normal).applyMatrix3(boneNormals[si.getComponent(i,a)]),w);}normal.copy(weightedNormal).normalize();
      }
      normal.applyMatrix3(normalMatrix).normalize();b.normal.push(normal.x,normal.y,normal.z);
      for(const key of ['uv','uv1']){const attr=geometry.attributes[key];b[key].push(attr?attr.getX(i):0,attr?attr.getY(i):0);}
      if(b.hasColor){const c=original.vertexColors?geometry.attributes.color:null;b.color.push((c?c.getX(i):1)*tint.r,(c?c.getY(i):1)*tint.g,(c?c.getZ(i):1)*tint.b);}
     }b.index.push(out);
    }
   }
  }
 });
 const root=new T.Group();root.userData.toujoursVu=true;let triangles=0,vertices=0,maxError=0;
 const originalTriangles=[...groups.values()].reduce((s,b)=>s+b.index.length/3,0);
 const ratio=Math.min(1,budget/Math.max(1,originalTriangles));
 for(const original of groups.values()){
  const b=optimize?{...original,...optimizeRDMesh(original,ratio)}:original;maxError=Math.max(maxError,b.error||0);
  const g=new T.BufferGeometry();
  for(const [key,size]of [['position',3],['normal',3],['uv',2],['uv1',2]])g.setAttribute(key,new T.Float32BufferAttribute(b[key],size));
  if(b.hasColor)g.setAttribute('color',new T.Float32BufferAttribute(b.color,3));
  g.setIndex(new T.BufferAttribute((b.position.length/3<65536?Uint16Array:Uint32Array).from(b.index),1));
  g.computeBoundingSphere();const mesh=new T.Mesh(g,b.material);mesh.castShadow=false;mesh.receiveShadow=false;mesh.userData.noWorldShadow=true;root.add(mesh);triangles+=b.index.length/3;vertices+=b.position.length/3;
 }
 return{root,bounds,triangles,originalTriangles,maxError,vertices,batches:root.children.length,dispose(){root.removeFromParent();for(const m of root.children)m.geometry.dispose();for(const m of materials)m.dispose();for(const t of textureCopies.values())t.dispose();}};
}

// Les vitrines conservent leurs matériaux propres après libération du personnage
// animé. Leur finition suit le même choix que les tenues portées et le vestiaire.
export function bindRDAstraFinish(root,hero){
 const seen=new Set();
 root.traverse(o=>{
  if(!o.isMesh)return;
  for(const material of Array.isArray(o.material)?o.material:[o.material]){
   if(!material||seen.has(material))continue;
   seen.add(material);
   if(material.name==='Astra / ivoire')followAstraFinish(hero,material,paintAstraShell);
   else if(material.name==='PW-B06 / Carbon'||/^RLH (hardPlate|ceramique|reflect|matelasse)(?:\.\d+)?$/.test(material.name))followAstraFinish(hero,material,paintAstraPlate);
  }
 });
}

async function nativeCapture(T,slot,loadHeroTexture,low){
 if(!await meshoptReady){const e=Error("Optimisation 3D indisponible sur ce navigateur");e.permanent=true;throw e;}
 const [{installPinkWarsSoldier},{poseUnarmedForInspection,SIX_HAND},{createGlove}]=await Promise.all([import('./level2-player.js'),import('./hero-posing.js'),import('./hands.js')]);
 const scratch=new T.Scene(),saved=globalThis.__PW_SOLDIER;
 let rig=null,gloves=[];
 try{
  rig=await installPinkWarsSoldier(T,scratch,slot.hero,undefined,{loadHeroTexture});
  const m=rig.model,su=m.shadowUnit;su.helmet.setFace(false);su.helmet.setPonytail(false);
  const parts=await Promise.all([su.gear.ready,su.suit.ready,su.outfits.ready,su.helmet.ready]);if(parts.some(v=>v!==true))throw Error('Équipement ou casque natif incomplet');
  if(!m.actor||!rig.kit)throw Error('Squelette héros original absent');
  m.setLevel(slot.stage);
  if(slot.stage>=5&&(!await su.airBoots.ready||!su.airBoots.visible))throw Error("La paire PW-B06 n’est pas encore prête");
  if(slot.stage===7){
   if(!await su.astra.ready||!su.astra.visible)throw Error('Pièces Astra incomplètes');
  }else if(slot.stage===6){
   await Promise.all([su.ultimate.ready,su.helmet.carbonReady,su.gear.ultimateCloth.ready,su.arm?.ready]);
   if(!su.ultimate.visible||!su.arm?.loaded||!su.helmet.ultimate)throw Error('Pièces Ultimate Carbon incomplètes');
  }else{
   await su.combat.ready;if(!su.combat.visible||su.combat.stage!==slot.stage)throw Error('Plaques officielles de la tenue '+slot.stage+' indisponibles');
  }
  su.helmet.settle?.();su.armour.restoreAttachments();
  gloves=[createGlove(rig.kit.gloves,{mirror:true,sleeve:false,arm:false}),createGlove(rig.kit.gloves,{sleeve:false,arm:false})];
  m.root.add(...gloves);m.root.position.set(0,0,0);m.root.rotation.set(0,0,0);m.root.visible=true;
  // No weapon, no stale holster or moving effects: this is the valid native
  // neutral pose, with the shared latest detached stage-VI glove geometry.
  poseUnarmedForInspection(m,gloves);
  su.gear.setStowed([],m.weapon,true);
  if(slot.stage===6){su.cape.update(0,'idle',.63);su.tabard.update(0,'idle',.63);}
  m.root.updateMatrixWorld(true);
  const c=freezeRDNative(T,m.root,{optimize:true,budget:low?50000:76000});
  if(!c.triangles||!Number.isFinite(c.bounds.min.y)){c.dispose();throw Error('Capture native vide');}
  if(slot.stage===7)bindRDAstraFinish(c.root,slot.hero);
  const carrier=new T.Group();carrier.name=slot.id+' / '+slot.hero.toUpperCase()+' · TENUE '+slot.stage+' · '+slot.status;
  carrier.rotation.y=Math.PI;carrier.add(c.root);
  const mid=c.bounds.getCenter(new T.Vector3());carrier.position.set(slot.x+mid.x,slot.y-c.bounds.min.y,slot.z+mid.z);
  carrier.userData.toujoursVu=true;carrier.userData.planqueVivant=true;
  return {...c,carrier,boots:slot.stage>=5?'PW-B06':null,gloves:'SIX_HAND '+SIX_HAND.width+'/'+SIX_HAND.length,source:'installPinkWarsSoldier · native static / meshoptimizer LOD',dispose(){carrier.removeFromParent();c.dispose();}};
 }finally{
  for(const g of gloves){g.removeFromParent();g.userData.dispose?.();}
  rig?.dispose();if(saved!==undefined)globalThis.__PW_SOLDIER=saved;else delete globalThis.__PW_SOLDIER;
 }
}

export function createRDResearch(T,{low=false,loadCapture=nativeCapture,clock=()=>performance.now()/1000}={}){
 const root=new T.Group();root.name='AEGIS / R&D · modèles officiels de tenues';root.userData.toujoursVu=true;root.userData.planqueVivant=true;root.visible=false;
 let plan=rdResearchPlan(),key='',generation=0,inflight=null,near=false,lastNear=-Infinity,retryAt=0,disposed=false;
 const captures=new Map(),errors=new Map(),permanent=new Set(),labels=new Map();let textureLoader=low?createRefugeHeroTextureLoader(T,384):createRefugeHeroTextureLoader(T,512);
 function clear(){for(const c of captures.values())c?.dispose();captures.clear();errors.clear();permanent.clear();for(const e of labels.values()){e.mesh.removeFromParent();e.mesh.geometry.dispose();e.material.dispose();e.texture.dispose();}labels.clear();}
 function updateLabels(){
  if(!near||typeof document==='undefined')return;
  for(const [i,s] of plan.slots.entries()){
   let e=labels.get(s.id);
   if(!e){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
    const material=new T.MeshBasicMaterial({map:texture,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2});
    const mesh=new T.Mesh(new T.PlaneGeometry(1.40,.23),material),p=rdLabPoint([2.6,5.7,8.8][i],37.875,.43);
    mesh.name='R&D / étiquette '+s.id;mesh.position.set(p.x,p.y,p.z);mesh.userData.noWorldShadow=true;root.add(mesh);e={mesh,material,texture,canvas,key:''};labels.set(s.id,e);
   }
   const finish=s.stage===7?ASTRA_FINISHES[astraFinish(s.hero)]:'';
   const key=s.stage+'/'+s.status+'/'+finish+'/'+(captures.has(s.id)?'r':errors.has(s.id)?'e':'p');if(key===e.key)continue;e.key=key;
   const c=e.canvas.getContext('2d');if(!c)continue;
   c.fillStyle='#101922';c.fillRect(0,0,512,96);c.strokeStyle=s.status==='VALIDÉE'?'#86e9c9':s.status==='ESSAIS'?'#ffcd88':'#7cbbe5';c.lineWidth=4;c.strokeRect(4,4,504,88);
   c.font='bold 34px sans-serif';c.fillStyle=c.strokeStyle;c.textAlign='center';c.fillText('T'+s.stage+'  '+s.status,256,43,496);
   c.font='bold 23px sans-serif';c.fillStyle='#e3eaf0';c.fillText(s.hero.toUpperCase()+' · '+(captures.has(s.id)?s.name+(finish?' · '+finish:''):errors.has(s.id)?'MODÈLE INDISPONIBLE':'PRÉPARATION DU MODÈLE'),256,77,490);e.texture.needsUpdate=true;
  }
 }
 function configure(profile,target,hero){
  const next=rdResearchPlan(profile,target,hero),k=next.slots.map(s=>s.hero+'/'+s.stage+'/'+s.status).join('|');plan=next;
  if(k!==key){key=k;generation++;clear();retryAt=0;}
 }
 function start(){
  if(inflight||disposed||!near||clock()<retryAt)return;
  const slot=plan.slots.find(s=>!captures.has(s.id)&&!errors.has(s.id))??plan.slots.find(s=>!captures.has(s.id)&&!permanent.has(s.id));if(!slot)return;
  const token=generation;
  inflight=Promise.resolve().then(()=>loadCapture(T,slot,textureLoader,low)).then(c=>{
   if(disposed||generation!==token||!near){c.dispose();return;}
   captures.set(slot.id,c);errors.delete(slot.id);root.add(c.carrier);
  }).catch(e=>{if(generation===token){errors.set(slot.id,String(e?.message||e));if(e?.permanent)permanent.add(slot.id);else retryAt=clock()+8;console.warn('AEGIS R&D / vraie tenue indisponible',slot.id,e);}})
   .finally(()=>{inflight=null;if(near)start();});
 }
 function update(p,profile,target,hero){
  configure(profile,target,hero);
  const local=p?rdLocal(p.x,p.z):null;
  near=!!local&&local.z>20.5&&local.z<47&&local.x>0&&local.x<15&&Math.abs((p.elevation??p.y??0)+4.6)<2.1;
  root.visible=near;
  if(near)for(const slot of plan.slots){const c=captures.get(slot.id);if(c)c.carrier.visible=Math.hypot(p.x-slot.x,p.z-slot.z)<(low?10.5:15);}
  if(near){lastNear=clock();updateLabels();start();}
  else if((captures.size||labels.size)&&clock()-lastNear>12){generation++;clear();textureLoader=createRefugeHeroTextureLoader(T,low?384:512);}
 }
 const snapshot=()=>({chapter:plan.chapter,completed:plan.completed,current:plan.current,near,loading:!!inflight,slots:plan.slots.map(s=>({...s,finish:s.stage===7?astraFinish(s.hero):null,loaded:captures.has(s.id),triangles:captures.get(s.id)?.triangles??0,originalTriangles:captures.get(s.id)?.originalTriangles??0,maxError:captures.get(s.id)?.maxError??0,vertices:captures.get(s.id)?.vertices??0,batches:captures.get(s.id)?.batches??0,source:captures.get(s.id)?.source??null,boots:captures.get(s.id)?.boots??null,gloves:captures.get(s.id)?.gloves??null,error:errors.get(s.id)??null}))});
 return{root,configure,update,snapshot,export(slot){return slot?captures.get(slot)?.carrier.toJSON()??null:null;},exportMesh(slot,i){const c=captures.get(slot);const m=c?.root?.children?.[i];return m?m.toJSON():null;},dispose(){disposed=true;generation++;clear();root.removeFromParent();}};
}
