// PINK WARS N06. Static Blender visual equipment only; original missions, physics and HUD unchanged.
const templateNames=['MOULD_TRIPLE','MOULD_BLOCK','PALLET_LOAD','CABINET_LONG','CONSOLE','CABINET_ROW','SERVER','BARREL_PALLET','SHOP_GAUGE','SHOP_CUTOUT','SHOP_DISPATCH'];
const templates={moulds:'MOULD_TRIPLE','mould-block':'MOULD_BLOCK',pallets:'PALLET_LOAD',cabinet:'CABINET_LONG',console:'CONSOLE','cabinet-row':'CABINET_ROW',server:'SERVER',barrels:'BARREL_PALLET',grading:'SHOP_GAUGE',gauging:'SHOP_GAUGE',cutout:'SHOP_CUTOUT',dispatch:'SHOP_DISPATCH'};
const neighbors={voie:['voie','ferraille','coulee','cabine'],ferraille:['ferraille','voie'],coulee:['coulee','cabine','chaine','voie','coeur'],cabine:['cabine','coulee','voie','chaine'],chaine:['chaine','coulee','cabine'],coeur:['coeur','coulee','quai'],quai:['quai','coeur']};
// Conservative portal-aware occlusion, only for static equipment (not walls,
// actors, collision objects or quest markers). Use the actual opaque lower
// part of brick spans; the high glazing and all door gaps are preserved.
export function opaqueFoundryWallCovers(box,eye,w,margin=2.2){
 if(w.kind!=='wall'||w.look!=='brick'||w.door||!Number.isFinite(eye?.y))return false;
 const along=w.hx>w.hz,axis=along?'z':'x',cross=along?'x':'z',plane=w[axis],half=along?w.hx:w.hz;
 const top=(w.y||0)+w.height-(w.height>=12?3.3:0);
 if(eye[axis]<plane){if(box.min[axis]<=plane+.22)return false;}else if(box.max[axis]>=plane-.22)return false;
 const a=w[cross]-half+margin,b=w[cross]+half-margin,lo=(w.y||0)+.16,hi=top-margin;
 if(a>=b||lo>=hi)return false;
 for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
  const p={x,y,z},t=(plane-eye[axis])/(p[axis]-eye[axis]);if(!(t>0&&t<1))return false;
  const u=eye[cross]+(p[cross]-eye[cross])*t,v=eye.y+(y-eye.y)*t;
  if(u<a||u>b||v<lo||v>hi)return false;
 }return true;
}
export async function prepareM06Equipment(T,root,{low,compactFixtures=false,areaAt}){
 let source=null;
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const file=low||compactFixtures?'n06-foundry-equipment-compact.glb':'n06-foundry-equipment.glb';
  source=(await new GLTFLoader().loadAsync(new URL('./assets/m06/obj/'+file,import.meta.url).href)).scene;
  if(!root.parent)throw Error('World removed');
  source.updateMatrixWorld(true);
  const parts={},records=[],counts={},boundsAudit=[];let trianglesUnique=0,primitivesUnique=0;
  for(const name of templateNames){
   const node=source.getObjectByName(name);if(!node)throw Error('Missing template '+name);
   const inv=node.matrixWorld.clone().invert(),box=new T.Box3().setFromObject(node),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());const meshes=[];
   if(Math.min(size.x,size.y,size.z)<.1||!Number.isFinite(size.length()))throw Error('Invalid template dimensions '+name);
   node.traverse(o=>{if(o.isMesh){meshes.push({geometry:o.geometry,material:o.material,matrix:new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)});trianglesUnique+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;primitivesUnique++;}});
   if(!meshes.length)throw Error('Empty template '+name);parts[name]={size,center,bottom:box.min.y,meshes};
  }
  const group=new T.Group();group.name='M06 / matériel de fonderie Blender';const areas=new Map();
  const report={ready:true,variant:low||compactFixtures?'compact':'normal',counts,placements:0,trianglesUnique,primitivesUnique,batches:0,colliderContainment:[]};
  function place(o,kind=o.kind){
   const name=templates[kind],p=parts[name];if(!p)return false;
   const w=o.w??o.hx*2,d=o.d??o.hz*2,h=o.h??o.height,y=o.y??0;
   if(![o.x,o.z,w,d,h,y].every(Number.isFinite)||Math.min(w,d,h)<.1)return false;
   let yaw=0;
   if(kind==='cabinet')yaw=Math.PI/2;
   if(kind==='server'&&d>w)yaw=o.x<0?Math.PI/2:-Math.PI/2;
   if((kind==='cutout'||kind==='dispatch'||kind==='gauging'||kind==='grading')&&o.faceYaw)yaw=o.faceYaw;
   const along=Math.abs(Math.sin(yaw))>.5,W=along?d:w,D=along?w:d;
   // Fit the true authored mesh precisely into the pre-existing collision volume.
   // Preserve the actual footprint and centre at the original transform; the bottom stands on the old floor.
   const scale=new T.Vector3((W-.014)/p.size.x,(h-.010)/p.size.y,(D-.014)/p.size.z);
   if(Math.min(scale.x,scale.y,scale.z)<.25||Math.max(scale.x,scale.y,scale.z)>2.0)return false;
   const local=new T.Matrix4().makeTranslation(-p.center.x,-p.bottom,-p.center.z),placement=new T.Matrix4().compose(new T.Vector3(o.x,y,o.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),scale).multiply(local);
   const area=areaAt(o.x,o.z)||'open',cell=Math.floor(o.x/(low?34:23))+':'+Math.floor(o.z/(low?34:23));
   records.push({name,kind,p,placement,area,cell});counts[name]=(counts[name]||0)+1;report.placements++;
   report.colliderContainment.push({name,x:o.x,z:o.z,bottom:y,bounds:[w-.014,h-.010,d-.014],collider:[w,h,d]});
   return true;
  }
  let sealed=false,visibility='';const groupBounds=new Map(),batchBounds=[];let opaqueWalls=[];let lastX=Infinity,lastZ=Infinity,lastY=Infinity,lastPX=Infinity,lastPZ=Infinity;
  function seal(obstacles=[]){
   opaqueWalls=obstacles.filter(w=>w.kind==='wall'&&w.look==='brick'&&!w.door);
   if(sealed)return;sealed=true;
   // Instance identical template surfaces in spatial bins, allowing frustum rejection across vast halls.
   const bins=new Map(),tmp=new T.Matrix4();
   for(const r of records){
    const key=r.area+'|'+r.cell+'|'+r.name;
    if(!bins.has(key))bins.set(key,{...r,matrices:[]});bins.get(key).matrices.push(r.placement);
   }
   for(const [key,b] of bins){
    if(!areas.has(b.area)){const g=new T.Group();g.name='M06 secteur '+b.area;group.add(g);areas.set(b.area,g);}
    const sector=areas.get(b.area);
    for(const m of b.p.meshes){
     const inst=new T.InstancedMesh(m.geometry,m.material,b.matrices.length);inst.name='M06 / '+key;inst.castShadow=false;inst.receiveShadow=true;inst.userData.noWorldShadow=true;inst.userData.m06FixedBatch=true;
     b.matrices.forEach((v,i)=>inst.setMatrixAt(i,tmp.multiplyMatrices(v,m.matrix)));inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();sector.add(inst);report.batches++;
    }
   }
   root.add(group);group.updateMatrixWorld(true);
   if(compactFixtures&&!low)for(const [name,g] of areas){groupBounds.set(name,new T.Box3().setFromObject(g));for(const mesh of g.children)batchBounds.push([mesh,new T.Box3().setFromObject(mesh)]);}
  }
  function update(eye,player){
   if(!eye)return;
   if(compactFixtures&&!low){
    const p=player??eye;
    if(Math.abs(eye.x-lastX)+Math.abs(eye.z-lastZ)+Math.abs(eye.y-lastY)*10+Math.abs(p.x-lastPX)+Math.abs(p.z-lastPZ)<2)return;
    lastX=eye.x;lastZ=eye.z;lastY=eye.y;lastPX=p.x;lastPZ=p.z;
    for(const [name,g] of areas){const b=groupBounds.get(name);if(!b||b.isEmpty())continue;
     const near=e=>Math.hypot(Math.max(0,b.min.x-e.x,e.x-b.max.x),Math.max(0,b.min.z-e.z,e.z-b.max.z));
     g.visible=Math.min(near(eye),near(p))<(g.visible?72:62);
    }
    for(const [mesh,b] of batchBounds)mesh.visible=!opaqueWalls.some(w=>opaqueFoundryWallCovers(b,eye,w));
    return;
   }
   if(!low)return;const a=areaAt(eye.x,eye.z),b=player?areaAt(player.x,player.z):a;
   const key=a+'|'+b;if(visibility===key)return;visibility=key;
   for(const [name,g] of areas)g.visible=name==='open'||!a||!b||neighbors[name]?.includes(a)||neighbors[name]?.includes(b)||false;
  }
  return {place,seal,update,report};
 }catch(e){if(source){const g=new Set(),m=new Set(),t=new Set();source.traverse(o=>{if(o.geometry)g.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){m.add(mat);for(const v of Object.values(mat))if(v?.isTexture)t.add(v);}});g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());t.forEach(x=>x.dispose());}console.warn('M06 équipements Blender / repli',e.message);return null;}
}
