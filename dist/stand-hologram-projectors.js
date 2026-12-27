// Presentation only. Fixtures are the original Blender-authored M07 floodlight
// head + collar, extracted without new geometry; no light/shadow or combat logic.
// Actual stand: transverse trusses at z=16.86-6n, under flange y≈5.34;
// suspended screens 11.4/-6.6/-24.6. A beam must originate in the target bay.
export const PROJECTOR_BAYS=Object.freeze([
 {min:11.4,max:17.4,z:16.86},{min:-6.6,max:11.4,z:4.86},
 {min:-24.6,max:-6.6,z:-13.14},{min:-64,max:-24.6,z:-31.14}
]);
export const PROJECTOR_ANCHORS=Object.freeze(PROJECTOR_BAYS.flatMap((b,bay)=>[-6,0,6].map(x=>Object.freeze({x,z:b.z,y:5.25,bay}))));
export function projectorBay(z){return PROJECTOR_BAYS.findIndex(b=>z>=b.min&&z<b.max);}
export function pickProjector(t,used=new Set()){
 const bay=projectorBay(t.z);if(bay<0)return -1;
 let best=-1,score=Infinity;for(let i=0;i<PROJECTOR_ANCHORS.length;i++){
  const a=PROJECTOR_ANCHORS[i];if(a.bay!==bay||used.has(i))continue;
  const d=(a.x-t.x)**2+(a.z-t.z)**2;if(d<score){score=d;best=i;}
 }return best;
}
export function projectorFade(t,time){
 if(!t?.hologram)return 0;
 const rise=Math.max(0,Math.min(1,(time-t.born)/.45));
 const fall=t.hit?Math.max(0,1-(time-(t.hitAt??time))/.42):1;
 return rise*fall>1e-5?rise*fall:0;
}
// Three tapered crossed ribbons, not an opaque cone; per-pixel smooth soft edge
// from shared tiny texture, depth-tested against the hall. No real-time lights.
function rayGeometry(T){
 const p=[],uv=[],ix=[];
 for(let i=0;i<3;i++){const a=i*Math.PI/3,x=Math.cos(a),z=Math.sin(a),b=p.length/3;
  p.push(-x*.015,0,-z*.015,x*.015,0,z*.015,x,1,z,-x,1,-z);uv.push(0,0,1,0,1,1,0,1);ix.push(b,b+1,b+2,b,b+2,b+3);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeBoundingSphere();return g;
}
function glowTex(T,beam){
 const N=32,p=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x+.5)/N*2-1,v=(y+.5)/N*2-1;
  const a=beam?Math.pow(Math.max(0,1-Math.abs(u)),2.8)*(.65+.35*(1-y/N)):Math.max(0,1-Math.hypot(u,v))**2.5;
  p.set([102,224,255,Math.round(255*a)],(y*N+x)*4);
 }
 const t=new T.DataTexture(p,N,N,T.RGBAFormat);t.needsUpdate=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;return t;
}
export function createStandHologramProjectors(T,root,{compact=false,loader=null}={}){
 const group=new T.Group();group.name='Stand · projection holographique plafond';group.visible=false;root.add(group);
 const rayG=rayGeometry(T),haloG=new T.PlaneGeometry(1,1),rayTex=glowTex(T,true),haloTex=glowTex(T,false);
 const proto=new T.MeshBasicMaterial({map:rayTex,color:0x84e7ff,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false});
 const haloProto=new T.MeshBasicMaterial({map:haloTex,color:0xc2f4ff,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false});
 const max=compact?2:3,pool=Array.from({length:max},()=>{const ray=new T.Mesh(rayG,proto.clone()),halo=new T.Mesh(haloG,haloProto.clone());
  ray.name='Faisceau holographique';halo.name='Halo d’arrivée';ray.visible=halo.visible=false;
  ray.userData.noWorldShadow=halo.userData.noWorldShadow=true;ray.renderOrder=4;halo.renderOrder=4;halo.rotation.x=-Math.PI/2;group.add(ray,halo);return{ray,halo,id:null,fixture:-1};
 });
 const obj=new T.Object3D(),origin=new T.Vector3(),aim=new T.Vector3(),dir=new T.Vector3(),up=new T.Vector3(0,1,0),forward=new T.Vector3(0,0,1),down=new T.Vector3(0,-1,0);
 const dark=new T.Color(0x536270),lit=new T.Color(0x82e9ff),c=new T.Color(),q=new T.Quaternion(),lower=new T.Vector3();
 let pos=PROJECTOR_ANCHORS,model=null,loading=null,error='',disposed=false,active=0,activeIds=[],blenderMode=true,enabled=false;
 function chosenAnchors(blender){return PROJECTOR_ANCHORS.map(a=>({...a,y:blender?5.25:4.88}));}
 function fixtureTransform(i,target=null,alpha=0){
  const a=pos[i];obj.position.set(a.x,a.y-.31,a.z);dir.copy(down);
  if(target){dir.set(target.x-obj.position.x,(target.y??0)-obj.position.y,target.z-obj.position.z).normalize();}
  obj.quaternion.setFromUnitVectors(forward,dir);obj.scale.setScalar(1);obj.updateMatrix();
  if(model){model.head.setMatrixAt(i,obj.matrix);model.lens.setMatrixAt(i,obj.matrix);c.copy(dark).lerp(lit,alpha);model.lens.setColorAt(i,c);}
  return origin.copy(forward).multiplyScalar(.17).applyQuaternion(obj.quaternion).add(obj.position);
 }
 function mountTransforms(){
  if(!model)return;
  for(let i=0;i<pos.length;i++){
   const a=pos[i];obj.position.set(a.x,a.y-.03,a.z);obj.quaternion.identity();obj.scale.setScalar(1);obj.updateMatrix();model.mount.setMatrixAt(i,obj.matrix);fixtureTransform(i);
  }
  for(const inst of Object.values(model)){inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();}
  if(model.lens.instanceColor)model.lens.instanceColor.needsUpdate=true;
 }
 function prepare(){
  if(loading||disposed)return loading;
  const get=loader|| (async()=>{const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');return new GLTFLoader().loadAsync(new URL('./assets/stand/projector-head.glb',import.meta.url).href);});
  loading=Promise.resolve().then(get).then(gltf=>{
   const m={};for(const [id,n] of [['head','Head'],['lens','Lens'],['mount','Mount']]){
    const mesh=gltf.scene.getObjectByName(n);if(!mesh?.isMesh)throw Error('Projecteur incomplet : '+n);
    const mat=id==='lens'?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):mesh.material;
    m[id]=new T.InstancedMesh(mesh.geometry,mat,pos.length);m[id].name='Projecteur plafond · '+n;m[id].userData.noWorldShadow=true;m[id].castShadow=m[id].receiveShadow=false;
    if(id==='lens')mesh.material.dispose();
   }
   if(disposed){for(const i of Object.values(m)){i.geometry.dispose();i.material.dispose();}return false;}
   model=m;group.add(...Object.values(m));mountTransforms();return true;
  }).catch(e=>{error=String(e?.message||e);return false;});return loading;
 }
 function update(sim,{enabled:next=true,blender=true}={}){
  if(disposed)return;enabled=!!next&&!!sim&&sim.mode==='training';group.visible=enabled;
  if(blender!==blenderMode){blenderMode=blender;pos=chosenAnchors(blender);mountTransforms();}
  if(!enabled){active=0;activeIds=[];for(const p of pool){p.ray.visible=p.halo.visible=false;p.id=null;p.fixture=-1;}return;}
  prepare();
  const used=new Set(),assign=new Map(),targets=(sim.trainingActive&&sim.trainingDrill==='enemies'?(sim.targets||[]):[]).filter(t=>projectorFade(t,sim.time)>0).slice(0,max);
  // Retain a projector across motion in the same bay; switch only at a baffle.
  for(const t of targets){const old=pool.find(p=>p.id===t.id)?.fixture,b=projectorBay(t.z);
   if(old>=0&&pos[old]?.bay===b&&!used.has(old)){used.add(old);assign.set(t.id,old);}
  }
  for(const t of targets)if(!assign.has(t.id)){const i=pickProjector(t,used);if(i>=0){used.add(i);assign.set(t.id,i);}}
  active=0;activeIds=[];
  if(model)for(let i=0;i<pos.length;i++)if(!used.has(i))fixtureTransform(i);
  for(let i=0;i<pool.length;i++){
   const p=pool[i],t=targets[i],fixture=t?assign.get(t.id):undefined,fade=t?projectorFade(t,sim.time):0,visible=!!model&&fixture!==undefined&&fade>0;
   p.ray.visible=p.halo.visible=visible;p.id=t?.id??null;p.fixture=fixture??-1;if(!visible)continue;
   const height=t.profile?.height||1.7,hover=t.actor?.elevation??t.profile?.hover??0;
   // Visual focus follows real rendered actor rather than stale spawn coordinates.
   aim.set(t.x,Number.isFinite(t.y)?t.y:hover+height*.55,t.z);
   const from=fixtureTransform(fixture,aim,fade);dir.subVectors(aim,from);const len=dir.length();
   if(len<.08){p.ray.visible=p.halo.visible=false;continue;}
   p.ray.position.copy(from);p.ray.quaternion.setFromUnitVectors(up,dir.multiplyScalar(1/len));
   const width=Math.min(1.05,Math.max(.25,(t.profile?.width||1)*.34));
   p.ray.scale.set(width,len,width);p.ray.material.opacity=fade*(compact?.27:.34)*(.94+.06*Math.sin(sim.time*11+fixture));
   p.halo.position.set(t.x,Math.max(.015,hover-.02),t.z);p.halo.scale.setScalar(width*2.7);p.halo.material.opacity=fade*.35;
   active++;activeIds.push({id:t.id,fixture,from:from.toArray(),to:aim.toArray()});
  }
  if(model){model.head.instanceMatrix.needsUpdate=model.lens.instanceMatrix.needsUpdate=true;if(model.lens.instanceColor)model.lens.instanceColor.needsUpdate=true;}
 }
 return {root:group,update,prepare,stats:()=>({ready:!!model,anchors:pos.length,active,activeIds,error,drawCalls:!!model?3+active*2:0,maxBeams:max,enabled,blender:blenderMode}),dispose(){
  disposed=true;group.removeFromParent();for(const p of pool){p.ray.material.dispose();p.halo.material.dispose();}
  if(model)for(const m of Object.values(model)){m.geometry.dispose();m.material.dispose();m.dispose?.();}
  rayG.dispose();haloG.dispose();rayTex.dispose();haloTex.dispose();proto.dispose();haloProto.dispose();
 }};
}
