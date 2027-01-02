// Display-only transforms for the EXISTING Pink Wars props. All coordinates
// are the hero's neutral rig frame. Never touches input, inventory, hands,
// aiming, combat, or any of the authored Blender geometry.
const finite=v=>Number.isFinite(v);
export function carryThighLandmark(T,hip,knee,side){
 const a=hip.clone(),b=knee.clone();
 const sign=Math.abs(a.x)>.015?Math.sign(a.x):(side==='left'?-1:1);
 return {hip:a,knee:b,center:a.clone().lerp(b,.44),sign};
}
function boundsAtOrigin(T,item,scale,quaternion){
 item.position.set(0,0,0);item.scale.multiplyScalar(scale);item.quaternion.copy(quaternion);
 item.updateWorldMatrix(true,true);
 return new T.Box3().setFromObject(item);
}
function reduceHeight(T,item,box,height){
 const size=box.getSize(new T.Vector3());
 if(size.y<=height||size.y<=.001)return box;
 item.scale.multiplyScalar(height/size.y);item.updateWorldMatrix(true,true);return new T.Box3().setFromObject(item);
}
export function fitDorsalDisplay(T,item,{hero='lylu',civil=false,bodyBack=.22,packBack=null,scale=.9}={}){
 // Local -Z is the existing prop's long axis. Quarter-turn about that axis,
 // then pitch down: the wide side lies in the back's X/Y plane, NOT on edge.
 const q=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,Math.PI/2,'XYZ'));
 const ghju=hero==='ghju',top=civil?(ghju?1.38:1.50):(ghju?1.54:1.60),bottom=civil?(ghju?.57:.62):.62;
 let b=boundsAtOrigin(T,item,scale,q);
 if(b.isEmpty())return null;
 b=reduceHeight(T,item,b,top-bottom);
 const h=b.getSize(new T.Vector3()).y,c=b.getCenter(new T.Vector3());
 const centerY=T.MathUtils.clamp(civil?(ghju?1.12:1.23):1.23,bottom+h/2,top-h/2);
 const contact=finite(packBack)?Math.max(bodyBack,packBack):bodyBack;
 item.position.set(-c.x,centerY-c.y,contact+.009-b.min.z);
 item.updateMatrixWorld(true);
 return {box:b.clone().translate(item.position),contact,centerY};
}
export function fitThighDisplay(T,item,{landmark,side='right',outer,civil=false,hero='lylu'}={}){
 const l=landmark??carryThighLandmark(T,new T.Vector3(side==='left'?-.14:.14,civil?.94:1.04,0),new T.Vector3(side==='left'?-.15:.15,civil?.52:.60,0),side);
 const z=l.hip.clone().sub(l.knee).normalize(),x=new T.Vector3(1,0,0).addScaledVector(z,-z.x).normalize();
 if(x.lengthSq()<.5)x.set(1,0,0);const y=z.clone().cross(x).normalize();
 // Align the existing prop to its actual thigh, broad side out. Both
 // thighs move independently, and remain aligned while seated/crouching.
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
 let b=boundsAtOrigin(T,item,.78,q);if(b.isEmpty())return null;
 b=reduceHeight(T,item,b,Math.max(.15,l.hip.distanceTo(l.knee)*.72));
 const c=b.getCenter(new T.Vector3()),sign=l.sign;
 const contact=finite(outer)?outer:l.center.x+sign*(civil?(hero==='ghju'?.087:.098):.119);
 item.position.set(contact+sign*.007-(sign>0?b.min.x:b.max.x),l.center.y-c.y,l.center.z-c.z);
 item.updateMatrixWorld(true);
 return {box:b.clone().translate(item.position),contact,centerY:l.center.y,centerZ:l.center.z,sign};
}
export function armorCarrySurface(profile,landmarks){
 let bodyBack=-Infinity;const p=profile,backSlices=[];
 for(let iy=0;iy<p.ny;iy++){
  const y=p.y0+iy*p.step;if(y<.83||y>1.61)continue;
  let mid=-Infinity;
  for(let ix=0;ix<p.nx;ix++){
   const x=p.x0+ix*p.step;if(Math.abs(x)>.16)continue;
   const z=p.back[iy*p.nx+ix];if(finite(z)){bodyBack=Math.max(bodyBack,z);if(Math.abs(x)<.06)mid=Math.max(mid,z);}
  }
  if(finite(mid))backSlices.push([y,mid]);
 }
 const thighOuter={};
 for(const [side,l] of Object.entries(landmarks)){
  const owner=side==='left'?'LeftUpLeg':'RightUpLeg';let surface=-Infinity;
  for(const s of [p.surface?.back,p.surface?.front])if(s)for(let i=0;i<s.owners.length;i++){
   if(s.owners[i]!==owner||Math.abs(s.points[i*3+1]-l.center.y)>.15)continue;
   surface=Math.max(surface,l.sign*s.points[i*3]);
  }
  if(finite(surface)&&surface>Math.abs(l.center.x)+.025&&surface<.55)thighOuter[side]=surface*l.sign;
 }
 return {bodyBack:finite(bodyBack)&&bodyBack>.06&&bodyBack<.44?bodyBack+.004:null,thighOuter,backSlices};
}
// A single bounded sample of the actual civil skin, after its existing fit.
// Same neutral pose that the named bone anchors use. No new render assets.
export function civilCarrySurface(T,visual,root,landmarks){
 // SkinnedMesh.updateMatrixWorld, not merely Object3D.updateWorldMatrix,
 // refreshes the attached bind inverse after the model's 180° export turn.
 root.updateMatrixWorld(true);
 const meshes=[];let total=0;visual.traverse(o=>{if(!o.isSkinnedMesh||!o.geometry?.attributes.position||!o.geometry.attributes.skinIndex||!o.geometry.attributes.skinWeight)return;
  for(let n=o;n&&n!==root;n=n.parent)if(!n.visible)return;
  const material=(Array.isArray(o.material)?o.material:[o.material]).map(m=>m?.name||'').join(' ');
  if(!/Track jacket|Cotton tee|Oversized tee|Cargo joggers/i.test(material))return;
  meshes.push(o);total+=o.geometry.attributes.position.count;
 });
 const stride=Math.max(1,Math.ceil(total/52000)),v=new T.Vector3(),local=new T.Matrix4(),inv=root.matrixWorld.clone().invert();
 let bodyBack=-Infinity;const ext={left:-Infinity,right:-Infinity},backSlices=new Map();
 for(const o of meshes){
  o.skeleton?.update?.();local.multiplyMatrices(inv,o.matrixWorld);
  const a=o.geometry.attributes,si=a.skinIndex,sw=a.skinWeight;
  for(let i=0;i<a.position.count;i+=stride){
   let best=-1,index=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(w>best){best=w;index=si.getComponent(i,k);}}
   const n=o.skeleton.bones[index]?.name||'',side=n==='Thigh_L'?'left':n==='Thigh_R'?'right':null;
   const torso=/^(Pelvis|Spine|Spine1|Chest|Neck)$/.test(n);
   if(!torso&&!side)continue;
   o.getVertexPosition(i,v).applyMatrix4(local);
   if(torso&&Math.abs(v.x)<.15&&v.y>.73&&v.y<1.46){
    bodyBack=Math.max(bodyBack,v.z);
    // Central jacket surface by height: a tapered jacket may be much
    // shallower at the chest than at the pelvis. Keep the existing magnetic
    // saddle physically connected to it, rather than floating at max depth.
    if(Math.abs(v.x)<.055){const bin=Math.round(v.y/.04);backSlices.set(bin,Math.max(backSlices.get(bin)??-Infinity,v.z));}
   }
   if(side&&landmarks[side]&&Math.abs(v.y-landmarks[side].center.y)<.13)ext[side]=Math.max(ext[side],landmarks[side].sign*v.x);
  }
 }
 const thighOuter={};
 for(const [side,l] of Object.entries(landmarks))if(finite(ext[side])&&ext[side]>Math.abs(l.center.x)+.02&&ext[side]<.45)thighOuter[side]=l.sign*(ext[side]+.008);
 return {bodyBack:finite(bodyBack)&&bodyBack>.045&&bodyBack<.36?bodyBack+.008:null,thighOuter,backSlices:[...backSlices].map(([bin,z])=>[bin*.04,z])};
}
// Existing module's actual solid geometry, in the stow anchor's frame,
// never its smoke, animated plume, or an approximation of the prop itself.
export function visualPackCarrier(T,pack,rack){
 if(!pack?.visible||!pack.children.length)return null;
 rack.updateWorldMatrix(true,false);pack.updateWorldMatrix(true,true);
 const inv=rack.matrixWorld.clone().invert(),local=new T.Matrix4(),box=new T.Box3();let rear=-Infinity,central=null,outer=null;
 pack.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||/flame|impulsion|smoke|Jetpack \//i.test(o.name))return;
  for(let q=o;q&&q!==pack;q=q.parent)if(!q.visible)return;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(!o.geometry.boundingBox)return;
  box.copy(o.geometry.boundingBox).applyMatrix4(local.multiplyMatrices(inv,o.matrixWorld));
  if(box.min.x<=.17&&box.max.x>=-.17){
   if(box.max.z>rear){rear=box.max.z;outer=box.clone();}
   if(box.min.x<=.055&&box.max.x>=-.055&&(!central||box.max.z>central.max.z))central=box.clone();
  }
 });
 if(!finite(rear)||rear<=.13||rear>=.65)return null;
 const support=central??outer;
 return {back:rear,contact:support.max.z,y:(support.min.y+support.max.y)/2};
}
export function visualPackRear(T,pack,rack){return visualPackCarrier(T,pack,rack)?.back??null;}
