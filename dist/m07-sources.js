import {gunzipSync} from './vendor/fflate.module.js';
import {installWatch} from './m07-vigies.js';

const base='./assets/m07/sources/';
// WebGPU exige un pas multiple de quatre octets. L’alpha plein garde les mêmes teintes sous WebGL.
export function sourcesGeometry(T,v,ix){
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

// Projection métrique pour les ombres et la lumière réfléchie. Les objets
// mobiles et les eaux conservent leurs UV et leurs matériaux animés.
function project(T,geo,channel,object){
 const p=geo.attributes.position,uv=new Float32Array(p.count*2),v=new T.Vector3(),n=new T.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  if(channel===1){
   if(object)v.applyMatrix4(object.matrixWorld);
   uv[i*2]=(v.x+100+.0625)/200;uv[i*2+1]=(v.z+100+.0625)/200;
  }else{
   n.fromBufferAttribute(geo.attributes.normal,i);
   uv[i*2]=(Math.abs(n.x)>.65?v.z:v.x)*.58;
   uv[i*2+1]=(Math.abs(n.y)>.65?v.z:v.y)*.58;
  }
 }
 geo.setAttribute(channel?'uv1':'uv',new T.BufferAttribute(uv,2));
}

export function createSources(T,scene,root,world,compact){
 const owned=new Set(),zones=[],small=[],probes=[],stats={triangles:0,visible:0,draws:0};
 let watch,sky,disposed=false;
 const loader=new T.TextureLoader();
 const keep=resource=>{owned.add(resource);return resource;};
 const load=async path=>keep(await loader.loadAsync(path));
 const ready=Promise.all([
  fetch(base+'sources.json.gz').then(async r=>{
   if(!r.ok)throw Error('Les Sources · '+r.status);
   return JSON.parse(new TextDecoder().decode(gunzipSync(new Uint8Array(await r.arrayBuffer()))));
  }),...['patine','diffusion','crepuscule'].map(id=>load(base+id+'.png')),
  load('./assets/m07-architecture/textures/bark-base-256.png'),
  load('./assets/m07-architecture/textures/calcaire-base-256.png'),
  load('./assets/m07-proctree/hetre-leaf.webp')
 ]);
 async function install(){
  const [data,shade,bounce,dusk,bark,stone,limb]=await ready;
  if(disposed){dispose();return;}
  sky=dusk;sky.mapping=T.EquirectangularReflectionMapping;
  shade.channel=bounce.channel=1;
  for(const t of [bark,stone]){t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;}
  limb.colorSpace=T.SRGBColorSpace;
  const both={vertexColors:true,side:T.DoubleSide};
  const materials={
   bronze:new T.MeshStandardMaterial({...both,map:stone,roughness:.5,metalness:.26,color:new T.Color(2.2,2.2,2.2)}),
   bois:new T.MeshStandardMaterial({...both,roughness:.87,map:bark,color:new T.Color(3,3,3)}),
   feuille:new T.MeshLambertMaterial({...both,map:limb,alphaTest:.42,color:new T.Color(4.4,2.5,4.1)}),
   feu:new T.MeshBasicMaterial({...both,toneMapped:false}),
   halo:new T.MeshBasicMaterial({...both,toneMapped:false,transparent:true,opacity:.36,forceSinglePass:true,
      depthWrite:false,blending:T.AdditiveBlending})
  };
  Object.values(materials).forEach(keep);
  const surface=world.terrain;
  project(T,surface.geometry,1);
  // Le lointain et les berges empruntent la matière du sentier sans ses UV métriques.
  // Seul le terrain reçoit les deux cartes de 200 m.
  const terrainMaterials=surface.material;
  surface.material=terrainMaterials.map(m=>keep(m.clone()));
  for(const m of surface.material){
   if(!m.isMeshStandardMaterial)continue;
   m.aoMap=shade;m.aoMapIntensity=.98;m.roughnessMap=shade;m.emissiveMap=bounce;
   m.emissive.setHex(0xffffff);m.emissiveIntensity=.24;m.needsUpdate=true;
  }
  world.sun.color.setHex(0xffbf89);world.hemi.color.setHex(0x9ecae5);world.hemi.groundColor.setHex(0x5c5364);
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
   if(!o.isMesh||o.isSkinnedMesh||o.layers.mask!==1)return;
   if(o.parent.name.startsWith('SONDE S-19')){
    if(!probes.includes(o.parent))probes.push(o.parent);
    return;
   }
   const g=o.geometry,m=o.material;
   if(!g.attributes.normal&&m.isMeshStandardMaterial)g.computeVertexNormals();
   if(!g.attributes.uv&&g.attributes.normal&&(m.map?.channel===0||m.normalMap?.channel===0))project(T,g,0);
   if(!o.isInstancedMesh&&m.isMeshStandardMaterial&&/^(béton fatigué du quai|Béton de la dalle de secours|Seuil extérieur antidérapant)/i.test(m.name)){
    project(T,g,1,o);
    o.material=keep(m.clone());
    Object.assign(o.material,{aoMap:shade,aoMapIntensity:.91,roughnessMap:shade,emissiveMap:bounce,emissiveIntensity:.21});
    o.material.emissive.setHex(0xffffff);
   }
   // Les lots mobiles (sondes, portes, particules, flore instanciée) ont leur propre suivi.
   if(o.isInstancedMesh||!o.frustumCulled||o.parent.isCamera||o.userData.keepDynamic)return;
   if(!g.boundingSphere)g.computeBoundingSphere();
   const s=g.boundingSphere.clone().applyMatrix4(o.matrixWorld);
   if(s.radius<55)small.push({o,s});
  });
  const models={};
  for(const [id,batches]of Object.entries(data)){
   const group=new T.Group();group.name='M07 / Sources / '+id;
   let triangles=0;
   for(const [kind,[v,ix,uv]]of Object.entries(batches)){
    const geo=keep(sourcesGeometry(T,v,ix)),m=materials[kind];
    if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv.map(n=>n/6),2));
    else if(m.map)project(T,geo,0);
    const mesh=new T.Mesh(geo,m);mesh.name=kind;mesh.matrixAutoUpdate=false;
    mesh.receiveShadow=mesh.castShadow=kind==='bronze'||kind==='bois';
    group.add(mesh);triangles+=ix.length/3;
   }
   stats.triangles+=triangles;
   if(id==='camera'||id==='turret'){models[id]=group;continue;}
   const box=new T.Box3().setFromObject(group);
   root.add(group);zones.push({id,group,box,triangles});
  }
  watch=installWatch(T,root,models);
 }
 let lastX=Infinity,lastZ=Infinity,lastCave;
 const pivot=new T.Vector3();
 function update(cam,inCave){
  if(!sky)return;
  if(!inCave){
   scene.background=sky;scene.backgroundRotation.y=0;scene.backgroundBlurriness=0;scene.backgroundIntensity=.92;
   world.skyDome.visible=false;
   scene.fog.color.setHex(0x365568);scene.fog.density=compact ? .026 : .023;
   world.hemi.intensity*=.57;world.sun.intensity*=.65;scene.environmentIntensity=.22;
  }
  const p=cam.position;
  for(const o of probes)if(o.parent)o.visible=o.parent.getWorldPosition(pivot).distanceTo(p)<(compact?41:59);
  if(lastCave===inCave&&Math.abs(p.x-lastX)+Math.abs(p.z-lastZ)<.66)return;
  lastX=p.x;lastZ=p.z;lastCave=inCave;
  stats.visible=stats.draws=0;
  for(const {group,box,triangles,id} of zones){
   const caveMesh=id==='grotte'||id==='veille'||id==='cascade'&&p.z>-76;
   const cutoff=(compact?(id.startsWith('bois')?27:34):48)+(group.visible?4:0);
   group.visible=(!inCave||caveMesh)&&box.distanceToPoint(p)<cutoff;
   if(group.visible){stats.visible+=triangles;stats.draws+=group.children.length;}
  }
  for(const {o,s}of small)o.layers.mask=p.distanceTo(s.center)<s.radius+(inCave?21:compact?46:65)?1:0;
 }
 function dispose(){
  disposed=true;
  for(const r of owned)r.dispose();owned.clear();
  for(const {o} of small)o.layers.mask=1;
 }
 return {install,update,get watch(){return watch;},dispose,stats:()=>({...stats,vigies:watch?.snapshot()})};
}
