import {gunzipSync} from './vendor/fflate.module.js';
import {installWatch} from './m05-watch.js';

const base='./assets/m05/crue/';
// WebGPU exige un pas multiple de quatre octets. L’alpha plein garde les mêmes teintes sous WebGL.
export function tideGeometry(T,v,ix){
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

export function createTide(T,root,rooms,low){
 const stats={rooms:0,triangles:0,hidden:0,ready:false};
 const sectors=[],small=[],fittings=[],materials=new Map();
 let watch;
 const loader=new T.TextureLoader();
 const images=['ressac','diffusion','limon'].map(name=>loader.loadAsync(base+name+'.png').then(tex=>{
  tex.channel=1;
  if(name==='limon')tex.wrapS=T.RepeatWrapping;
  return tex;
 }).catch(e=>{console.warn('Ligne 9 / texture',name,e);return null;}));
 async function load(){
  const response=await fetch(base+'travees.json.gz');
  if(!response.ok)throw Error('travées '+response.status);
  const bytes=new Uint8Array(await response.arrayBuffer());
  const data=JSON.parse(new TextDecoder().decode(bytes[0]===31?gunzipSync(bytes):bytes));
  for(const id of [...rooms.map(r=>r.id),'camera','turret']){
   if(!data[id]?.fonte||!data[id]?.feu)throw Error('Modèle absent '+id);
  }
  const models={},lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  const glow=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.235,
   blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,toneMapped:false,fog:false});
  const casing=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.43,metalness:.31});
  for(const [id,batches] of Object.entries(data)){
   const group=new T.Group();group.name='Ligne 9 / crue / '+id;
   for(const [kind,[v,ix]] of Object.entries(batches)){
    const geo=tideGeometry(T,v,ix);
    const mesh=new T.Mesh(geo,kind==='feu'?lamps:kind==='halo'?glow:casing);mesh.name=kind;
    mesh.receiveShadow=kind==='fonte';mesh.matrixAutoUpdate=false;group.add(mesh);stats.triangles+=ix.length/3;
   }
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
  const uv=new Float32Array(2*p.count);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   uv[2*i]=wall?(x+z)/6:.5+x/200;
   uv[2*i+1]=wall?y/6:.5+z/200;
  }
  g.setAttribute('uv1',new T.BufferAttribute(uv,2));
  const key=mesh.material.uuid+wall;
  if(!materials.has(key)){
   const m=mesh.material.clone();
   m.aoMap=wall?salt:wet;m.roughnessMap=m.aoMap;
   if(!wall){m.lightMap=light;m.lightMapIntensity=2.1;m.emissiveMap=light;m.emissive.setHex(0xffffff);m.emissiveIntensity=.087;m.roughness=.74;m.metalness=Math.min(.29,m.metalness);}
   materials.set(key,m);
  }
  mesh.material=materials.get(key);
 }
 async function install(architecture){
  try{
   const [maps,models]=await Promise.all([Promise.all(images),load(),architecture]);
   for(const [,group] of sectors)root.add(group);
   watch=installWatch(T,root,models);
   root.updateMatrixWorld(true);
   const patina=new T.TextureLoader().load('./assets/ligne9/l9-concrete_wall_006_diff_512.jpg');
   patina.wrapS=patina.wrapT=T.RepeatWrapping;
   const casing=sectors[0][1].getObjectByName('fonte').material;
   casing.map=patina;casing.needsUpdate=true;
   // Coordonnées en mètres dans le repère du modèle (même texture pour tous les lots).
   const textured=new Set();
   root.traverse(o=>{
    if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry.attributes.position)return;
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
    if(parent.startsWith('M05 / structure / ')&&o.material.isMeshStandardMaterial)weather(o,true,maps);
    if(parent.startsWith('Blender / surface-')&&o.material.isMeshStandardMaterial){
     o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;
     if(b.max.y<.09||parent==='Blender / surface-rue')weather(o,false,maps);
    }
    // Ne jamais modifier visible, qui appartient aux portes, capteurs, effets et LOD.
    if(!low||o.layers.mask!==1||!o.frustumCulled||!o.visible)return;
    if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
    const s=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);
    if(s.radius<8&&s.center.lengthSq()>1)small.push([o,s.center,s.radius]);
   });
   lastX=Infinity;stats.ready=true;
  }catch(e){stats.error=String(e);console.warn('Ligne 9 / crue',e);}
 }
 // Les accessoires fixes partagent des lots qui traversent plusieurs salles.
 // Ne resoumettre leurs matrices que si la liste des instances retenues a changé.
 function batch(mesh,list){
  if(!low||list.length<2)return;
  const source=mesh.instanceMatrix.array.slice();
  const bounds=list.map(([x,,z,w,,d])=>[x,z,(58+Math.hypot(w,d)*.5)**2]);
  fittings.push({mesh,source,bounds,active:new Uint8Array(list.length).fill(1)});
 }
 let lastX=Infinity,lastZ=Infinity,bx=Infinity,bz=Infinity;
 function update(eye){
  if(Math.abs(eye.x-lastX)+Math.abs(eye.z-lastZ)<.7)return;
  lastX=eye.x;lastZ=eye.z;
  if(!watch)return;
  for(const [r,g]of sectors){
   const d=Math.max(0,r.x1-eye.x,eye.x-r.x2,r.z1-eye.z,eye.z-r.z2);
   g.visible=d<(low?14:25);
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
   const hidden=d>(r+54)**2;
   mesh.layers.mask=hidden?0:1;
   if(hidden)stats.hidden++;
  }
 }
 return {stats,install,batch,update,get watch(){return watch;}};
}
