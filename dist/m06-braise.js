import {gunzipSync} from './vendor/fflate.module.js';
import {installWatch} from './m06-sentinelles.js';

const base='./assets/m06/braise/';
// The large images are world-space baked AO/light gradients, not high-frequency albedo.
// 1024² keeps the in-scene light/shadow pattern while reducing two mipmapped RGBA maps.
export function compactBraiseBake(tex,limit=1024,makeCanvas=()=>document.createElement('canvas')){
 const image=tex?.image,w=image?.width??0,h=image?.height??0;if(!w||!h||Math.max(w,h)<=limit)return false;
 const canvas=makeCanvas(),ratio=limit/Math.max(w,h);canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));
 const ctx=canvas.getContext('2d');if(!ctx)return false;try{ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,canvas.width,canvas.height);}catch{return false;}tex.image=canvas;tex.needsUpdate=true;return true;
}
export function braiseSectorVisible(room,eye,wasVisible,{low=false,mobile=false}={},player=null){
 const distance=p=>p?Math.hypot(Math.max(0,room.x1-p.x,p.x-room.x2),Math.max(0,room.z1-p.z,p.z-room.z2)):Infinity;
 // Preload before the boundary, retain longer while turning/backtracking, include the avatar in 3P.
 const threshold=low?(wasVisible?25:19):mobile?(wasVisible?43:32):(wasVisible?44:37);
 return Math.min(distance(eye),distance(player))<threshold;
}
// WebGPU exige un pas multiple de quatre octets. L’alpha plein garde les mêmes teintes sous WebGL.
export function foundryGeometry(T,v,ix){
 const pos=new Float32Array(v.length/4*3),rgba=new Uint8Array(v.length);
 const color=new T.Color();
 for(let i=0,k=0;i<v.length;i+=4,k+=3){
  pos[k]=v[i]*.001;pos[k+1]=v[i+1]*.001;pos[k+2]=v[i+2]*.001;
  color.setHex(v[i+3]);rgba[i]=Math.round(color.r*255);rgba[i+1]=Math.round(color.g*255);rgba[i+2]=Math.round(color.b*255);rgba[i+3]=255;
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(pos,3));
 geo.setAttribute('color',new T.BufferAttribute(rgba,4,true));
 geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();
 return geo;
}

export function createBraise(T,root,areas,low,scene,sky,sun,compactFixtures=false){
 const rooms=[...areas,{id:'pont',x1:47,x2:96,z1:-20,z2:4}];
 const stats={rooms:0,triangles:0,hidden:0,ready:false,visibleRooms:0,visibleTriangles:0,bakePixels:0};
 const sectors=[],small=[],fittings=[],materials=new Map();
 let watch;
 const resources=new Set();
 const loader=new T.TextureLoader();
 const images=['patine','diffusion','calamine'].map(name=>loader.loadAsync(base+name+'.png').then(tex=>{
  resources.add(tex);tex.channel=1;
  if(compactFixtures&&name!=='calamine')compactBraiseBake(tex);
  stats.bakePixels+=(tex.image?.width??0)*(tex.image?.height??0);
  if(name==='calamine')tex.wrapS=T.RepeatWrapping;
  return tex;
 }).catch(e=>{console.warn('M06 / texture',name,e);return null;}));
 async function load(){
  const response=await fetch(base+'travees.json.gz');
  if(!response.ok)throw Error('travées '+response.status);
  const bytes=new Uint8Array(await response.arrayBuffer());
  const data=JSON.parse(new TextDecoder().decode(bytes[0]===31?gunzipSync(bytes):bytes));
  for(const id of [...rooms.map(r=>r.id),'camera','turret']){
   if(!data[id]?.fonte||!data[id]?.feu)throw Error('Modèle absent '+id);
  }
  const models={},lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  const glow=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.33,
   blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,toneMapped:false,fog:false});
  const casing=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.43,metalness:.31});
  for(const m of [casing,lamps,glow])resources.add(m);
  for(const [id,batches] of Object.entries(data)){
   const group=new T.Group();group.name='M06 / Braise / '+id;
   for(const [kind,[v,ix]] of Object.entries(batches)){
    const geo=foundryGeometry(T,v,ix);
    resources.add(geo);
    const mesh=new T.Mesh(geo,kind==='feu'?lamps:kind==='halo'?glow:casing);mesh.name=kind;
    mesh.receiveShadow=kind==='fonte';mesh.matrixAutoUpdate=false;group.add(mesh);stats.triangles+=ix.length/3;
   }
   group.userData.braiseTriangles=Object.values(batches).reduce((n,[v,ix])=>n+ix.length/3,0);
   const room=rooms.find(r=>r.id===id);
   if(room){group.visible=false;sectors.push([room,group]);stats.rooms++;}
   else models[id]=group;
  }
  return models;
 }
 function weather(mesh,wall,maps){
  const [wet,light,salt]=maps;
  if(wall?!salt:!wet||!light)return;
  const g=mesh.geometry,p=g.attributes.position;
  const uv=new Float32Array(2*p.count),point=new T.Vector3();
  for(let i=0;i<p.count;i++){
   const {x,y,z}=point.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
   uv[2*i]=wall?(x+z)/6:.5+x/200;
   uv[2*i+1]=wall?y/14:.5+z/200;
  }
  g.setAttribute('uv1',new T.BufferAttribute(uv,2));
  const key=mesh.material.uuid+wall;
  if(!materials.has(key)){
   const m=mesh.material.clone();
   m.aoMap=wall?salt:wet;m.roughnessMap=m.aoMap;
   if(!wall){m.lightMap=light;m.lightMapIntensity=2.7;m.emissiveMap=light;m.emissive.setHex(0xffffff);m.emissiveIntensity=.16;m.roughness=.72;m.metalness=.22;}
   materials.set(key,m);resources.add(m);
  }
  mesh.material=materials.get(key);
 }
 // Commencer les transferts pendant le chargement du bâti.
 const relief=loader.loadAsync('./assets/ligne9/l9-metal_plate_diff_512.jpg').catch(()=>null);
 const packs=load().catch(error=>{stats.error=String(error);console.warn('M06 / Braise',error);return null;});
 async function install(architecture){
  const [maps,models,patina]=await Promise.all([Promise.all(images),packs,relief,architecture]);
  if(patina)resources.add(patina);
  if(!models)return;
  for(const [,group] of sectors)root.add(group);
  watch=installWatch(T,root,models);
  root.updateMatrixWorld(true);

  if(patina)patina.wrapS=patina.wrapT=T.RepeatWrapping;
  const casing=sectors[0][1].getObjectByName('fonte').material;
  casing.map=patina;casing.needsUpdate=true;
  // Coordonnées en mètres dans le repère du modèle (même texture pour tous les lots).
  const textured=new Set();
  root.traverse(o=>{
   if(!o.isMesh||o.isSkinnedMesh||!o.geometry.attributes.position)return;
   if(o.isInstancedMesh){
    if(low&&/^(Blender \/ |Luminaires \/ |M06 secteur )/.test(o.parent.name))batch(o);
    return;
   }
   const parent=o.parent.name;
   if(o.material===casing&&!textured.has(o.geometry)){
    textured.add(o.geometry);
    const {position:p,normal:n}=o.geometry.attributes;
    const uv=new Float32Array(p.count*2);
    for(let i=0;i<p.count;i++){
     const side=Math.abs(n.getX(i))>Math.abs(n.getZ(i));
     uv[i*2]=(side?p.getZ(i):p.getX(i))*.54;
     uv[i*2+1]=(Math.abs(n.getY(i))>.71?(side?p.getX(i):p.getZ(i)):p.getY(i))*.54;
    }
    o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
   }
   if(o.material===casing||parent.startsWith('M06 / Braise')||parent==='camera'||parent==='turret')return;
   if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
   const sphere=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);
   if(low&&sphere.radius<52&&o.layers.mask===1&&!/train|chariot|défilement/i.test(parent))small.push([o,sphere.center,sphere.radius]);
   if(!o.material.isMeshStandardMaterial||!o.material.map)return;
   const arch=o.name.startsWith('N06_ARCH_');
   if(arch&&/__(brick|soot|refractory|oxidised)$/.test(o.name))weather(o,true,maps);
   else if(arch&&/__(slab|ballast|asphalt|walkSlab|wornFloor|antiSkid|refractoryFloor|grid)$/.test(o.name))weather(o,false,maps);
   else if(sphere.radius>4&&/^(Parc |Sol et clôtures|Calepinage|M06 \/ (chemin|entrée intérieure|première travée|colonne de coordination|paroi arrière|voie de fret))/.test(parent)){
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    if(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).max.y<1)weather(o,false,maps);
   }
  });
  lastX=Infinity;stats.ready=true;
 }
 // Les lots fixes couvrent plusieurs halles. Conserver les volumes englobants complets
 // et ne transférer les matrices proches que si la liste des instances change.
 function batch(mesh){
  // Sur téléphone WebGL, le filtre V54 gère ces matrices, dont certaines sont partagées avec les émetteurs.
  if(compactFixtures&&(mesh.userData.m06FixedBatch||/^(Luminaires \/ |Blender \/ (transformer|rack)$)/.test(mesh.parent.name)))return;
  if(!mesh.count||mesh.instanceColor||mesh.morphTexture)return;
  mesh.computeBoundingSphere();
  const source=mesh.instanceMatrix.array.slice(),m=new T.Matrix4(),bounds=[];
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m);
   const b=mesh.geometry.boundingSphere.clone().applyMatrix4(m.premultiply(mesh.matrixWorld));
   bounds.push([b.center.x,b.center.z,(45+b.radius)**2]);
  }
  fittings.push({mesh,source,bounds,active:new Uint8Array(bounds.length).fill(1)});
 }
 const dusk=new T.Color(0x926054),haze=new T.Color(0x234052),smoke=new T.Color(0x581d2d);
 const cool=new T.Color(0x91cfff),amber=new T.Color(0xffbb78);
 const smooth=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 function atmosphere({x,z}){
  const outside=smooth(Math.max(z-60,Math.min(-x-27,z-25))/12),heart=smooth((-z-19)/16)*smooth((x+65)/14);
  const heat=smooth((32-Math.hypot(x-4,z-17))/20);
  sky.color.copy(cool).lerp(amber,.19*outside);sky.intensity=.88+.16*outside;
  sun.color.copy(cool).lerp(amber,outside+.24*heat);sun.intensity=.62+.72*outside;
  scene.backgroundIntensity=.27+.17*outside;
  scene.fog.color.copy(haze).lerp(smoke,heart*.72).lerp(dusk,outside*.61+heat*.39);
  scene.fog.density=.013-.005*outside+.001*heart;
 }
 let lastX=Infinity,lastZ=Infinity,bx=Infinity,bz=Infinity;
 function update(eye,player){
  if(Math.abs(eye.x-lastX)+Math.abs(eye.z-lastZ)<.7)return;
  lastX=eye.x;lastZ=eye.z;
  if(!watch)return;
  atmosphere(eye);
  stats.visibleRooms=stats.visibleTriangles=0;
  for(const [r,g]of sectors){
   g.visible=braiseSectorVisible(r,eye,g.visible,{low,mobile:compactFixtures},player);
   if(g.visible){stats.visibleRooms++;stats.visibleTriangles+=g.userData.braiseTriangles;}
  }
  if(Math.abs(eye.x-bx)+Math.abs(eye.z-bz)>3){
   bx=eye.x;bz=eye.z;stats.instancesHidden=0;
   for(const {mesh,source,bounds,active} of fittings){
    let changed=false;
    for(let i=0;i<active.length;i++){
     const [x,z,r2]=bounds[i],on=Number((bx-x)**2+(bz-z)**2<r2);
     if(active[i]!==on){changed=true;active[i]=on;}
    }
    if(changed){
     let n=0;
     for(let i=0;i<active.length;i++)if(active[i]){
      mesh.instanceMatrix.array.set(source.subarray(16*i,16*i+16),16*n++);
     }
     mesh.count=n;mesh.instanceMatrix.needsUpdate=true;
    }
    stats.instancesHidden+=active.length-mesh.count;
   }
  }
  stats.hidden=0;
  for(const [mesh,p,r]of small){
   const d=(p.x-eye.x)**2+(p.z-eye.z)**2;
   const hidden=d>(r+48)**2;
   mesh.layers.mask=hidden?0:1;
   if(hidden)stats.hidden++;
  }
 }
 function dispose(){
  for(const r of resources)r.dispose();
  resources.clear();
 }
 return {stats,install,update,dispose,get watch(){return watch;}};
}
