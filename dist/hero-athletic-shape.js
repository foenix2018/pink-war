// Bind-pose shape driven by the same joints as the clothes and exposed skin.
// The axes retain their length. Muscle volumes taper before elbows, wrists,
// knees and ankles, so grips, foot contact and existing clips keep their fit.
const smooth=(a,b,x)=>{
 const u=Math.max(0,Math.min(1,(x-a)/(b-a)));
 return u*u*(3-2*u);
};

const RLH_BONES={
 Hips:'Pelvis',Spine:'Spine',Spine1:'Spine',Spine2:'Chest',Neck:'Neck',
 ...Object.fromEntries(['Left','Right'].flatMap(side=>Object.entries({
  Shoulder:'Shoulder',Arm:'UpperArm',ForeArm:'ForeArm',Hand:'Hand',
  UpLeg:'Thigh',Leg:'Shin',Foot:'Foot'
 }).map(([name,target])=>[side+name,target+'_'+side[0]])))
};
const nameOf=bone=>RLH_BONES[bone.name.replace(/^mixamorig:?/,'')]??bone.name;
const ARMOR_MESH=/^(?:RLH (?:fabric|band|reflect|stitch)|AÉGIS IV suit)$/i;

function bindVolumes(T,mesh,hero,armored){
 const {bones,boneInverses}=mesh.skeleton;
 const nodes=new Map();
 for(let i=0;i<bones.length;i++){
  const name=nameOf(bones[i]);
  if(!nodes.has(name))nodes.set(name,new T.Vector3().setFromMatrixPosition(boneInverses[i].clone().invert()));
 }
 const volumes=new Map(),add=(region,end,radial,start,peak,finish)=>{
  if(!nodes.has(region)||!nodes.has(end))return;
  const origin=nodes.get(region),axis=nodes.get(end).clone().sub(origin),length=axis.length();
  if(length>.025)volumes.set(region,{origin,axis:axis.divideScalar(length),length,radial,start,peak,finish,upperArm:region.startsWith('UpperArm_')});
 };
 const ghju=hero==='ghju';
 for(const side of ['L','R']){
  add('UpperArm_'+side,'ForeArm_'+side,ghju?.48:.50,-.22,.28,.99);
  add('ForeArm_'+side,'Hand_'+side,.28,.03,.34,.92);
  add('Thigh_'+side,'Shin_'+side,ghju?.25:.27,-.10,.35,.93);
  add('Shin_'+side,'Foot_'+side,ghju?.13:.18,.02,.31,.89);
 }
 const pelvis=nodes.get('Pelvis'),neck=nodes.get('Neck');
 const chestHeight=neck&&pelvis?neck.y-pelvis.y:0;
 const front=armored?-1:1;
 return {
  bones:bones.map(b=>{
   const name=nameOf(b);
   if(/^(Pelvis|Spine\d*|Chest|Shoulder_[LR])$/.test(name))return chestHeight>.15?'torso':null;
   return volumes.get(name)??null;
  }),pelvis,chestHeight,front,ghju
 };
}

function makeDeltas(T,mesh,hero,armored){
 const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
 if(!position||!skinIndex||!skinWeight)return null;
 const volumes=bindVolumes(T,mesh,hero,armored),matrix=mesh.bindMatrix,inverse=matrix.clone().invert();
 const local=new T.Vector3(),world=new T.Vector3(),offset=new T.Vector3(),radial=new T.Vector3(),fitted=new T.Vector3();
 const indices=[],deltas=[];
 const underJersey=!armored&&hero==='lylu'&&mesh.material.name==='Skin / warm neutral';
 for(let i=0;i<position.count;i++){
  local.fromBufferAttribute(position,i);
  world.copy(local).applyMatrix4(matrix);
  offset.set(0,0,0);
  for(let k=0;k<4;k++){
   const weight=skinWeight.getComponent(i,k),volume=volumes.bones[skinIndex.getComponent(i,k)];
   if(!volume||weight<=0)continue;
   if(volume==='torso'){
    const {pelvis,chestHeight,ghju,front}=volumes,t=(world.y-pelvis.y)/chestHeight;
    const rib=smooth(.14,.66,t)*(1-smooth(.91,1.10,t)),hips=smooth(-.23,.08,t)*(1-smooth(.10,.43,t));
    const width=world.x-pelvis.x,depth=world.z-pelvis.z;
    const flank=ghju?smooth(.045,.16,Math.abs(width)):1;
    offset.x+=width*((.09+.13*flank)*rib+.075*hips)*weight;
    offset.z+=depth*((depth*front<0?.29:ghju?.025:.16)*rib+.09*hips)*weight;
   }else{
    radial.copy(world).sub(volume.origin);
    const along=radial.dot(volume.axis),t=along/volume.length;
    const bulk=smooth(volume.start,volume.peak,t)*(1-smooth(volume.peak,volume.finish,t));
    const sleeveClearance=underJersey&&volume.upperArm?.58+.42*smooth(.37,.84,t):1;
    radial.addScaledVector(volume.axis,-along);
    offset.addScaledVector(radial,weight*volume.radial*bulk*sleeveClearance);
   }
  }
  if(offset.lengthSq()<1e-10)continue;
  const length=offset.length(),limit=armored?.018:.059;
  if(length>limit)offset.multiplyScalar(limit/length);
  fitted.copy(world).add(offset).applyMatrix4(inverse).sub(local);
  indices.push(i);deltas.push(fitted.x,fitted.y,fitted.z);
 }
 if(!indices.length)return null;
 return {base:position,indices:Uint32Array.from(indices),deltas:Float32Array.from(deltas)};
}

/** Independent per-hero vertex buffers. Facial targets, bones and animation tracks stay in their authored bind frame. */
export function createAthleticShape(T,root,{hero='lylu',armored=false}={}){
 let progress=0,prepared=false,verts=0;
 const shapes=[],restored=[];
 function prepare(){
  prepared=true;
  const cache=new Map();
  root.traverse(mesh=>{
   if(!mesh.isSkinnedMesh||mesh.userData.heroAuthoring||armored&&!ARMOR_MESH.test(mesh.name))return;
   if(!armored&&/(hair|shoe|boot|sole|eyebrow|eyelash|sclera|pupil|iris|teeth|tongue)/i.test(mesh.material.name))return;
   const source=mesh.geometry.attributes.position;
   if(!cache.has(source)){
    const shape=makeDeltas(T,mesh,hero,armored);
    cache.set(source,shape);
    if(shape){
     shape.position=source.clone();
     shape.position.setUsage(T.DynamicDrawUsage);
     shapes.push(shape);verts+=shape.indices.length;
    }
   }
   const shape=cache.get(source);
   if(!shape)return;
   // Civil GLBs own their geometry. Campaign actors share their stock maillages.
   if(armored){restored.push([mesh,mesh.geometry]);mesh.geometry=mesh.geometry.clone();}
   mesh.geometry.setAttribute('position',shape.position);
   mesh.geometry.boundingBox=null;mesh.geometry.boundingSphere=null;
  });
 }
 function set(next){
  const level=Math.min(1,Math.max(0,Number(next)||0));
  if(prepared&&level===progress)return;
  if(!prepared&&armored&&level===0)return;
  if(!prepared)prepare();
  progress=level;
  const factor=armored?level*.32:hero==='lylu'?level:-.11+level*1.11;
  for(const {base,indices,deltas,position} of shapes){
   for(let j=0;j<indices.length;j++){
    const i=indices[j],k=j*3;
    position.setXYZ(i,base.getX(i)+deltas[k]*factor,base.getY(i)+deltas[k+1]*factor,base.getZ(i)+deltas[k+2]*factor);
   }
   position.needsUpdate=true;
  }
 }
 return {
  set,snapshot:()=>({progress,vertices:verts}),
  dispose(){
   for(const [mesh,source] of restored){mesh.geometry.dispose();mesh.geometry=source;}
  }
 };
}
