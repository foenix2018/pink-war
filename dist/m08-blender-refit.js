import {boxUV} from './blender-models.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

const asset=(file)=>new URL('./assets/m08/refit128/'+file+'.glb.gz?v=128',import.meta.url);
const profileOf=({metalness,roughness,emissive,emissiveIntensity,transparent})=>({
 reflective:metalness>=.22&&!transparent,
 luminous:!!emissive&&emissive.getHex()>0&&(emissiveIntensity??1)>.25,
 gain:Math.min(1.12,.54+Math.max(0,metalness)*.50+(1-roughness)*.12)
});
export function createM08BlenderRefit(T,root,{low,env,micro,normal,assetURL=asset,fetchImpl=globalThis.fetch,configureMaterial,castShadow,mountOrigin,reuseGeometry=false,retainNode}={}){
 const mounted=new Set(),stats={},handles=new Map();let disposed=false;
 const load=(file,limit)=>fetchImpl(assetURL(file),{signal:AbortSignal.timeout?.(8500)}).then(async r=>{
  if(!r.ok||!r.body)throw Error('HTTP '+r.status);
  const bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if(bytes.byteLength>limit)throw Error('GLB hors budget');
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  return (await new GLTFLoader().parseAsync(bytes,'')).scene;
 });
 function attach(id,scene,placements){
  const out=new T.Group();out.name='JANUS / Blender · '+id;
  const materials=new Set(),textures=new Set(),sourceGeo=new Set(),buckets=new Map(),intermediate=[],retained=new Set(),parts=new Map();
  let triangles=0,reusedGeometryBytes=0;
  try{
   scene.updateMatrixWorld(true);
   scene.traverse(o=>{
    if(!o.isMesh)return;
    const source=o.material;
    if(Array.isArray(source))throw Error('GLB: sous-matériaux non regroupés');
    sourceGeo.add(o.geometry);for(const p of Object.values(source))if(p?.isTexture)textures.add(p);
    const geo=o.geometry.clone().applyMatrix4(o.matrixWorld);
    intermediate.push(geo);
    let pivot=o;
    if(retainNode)while(pivot&&!retainNode(pivot.name))pivot=pivot.parent;
    else pivot=null;
    let part=out;
    if(pivot){
     part=parts.get(pivot.name);
     if(!part){part=new T.Group();part.name=pivot.name;part.position.setFromMatrixPosition(pivot.matrixWorld);parts.set(part.name,part);out.add(part);}
     geo.translate(-part.position.x,-part.position.y,-part.position.z);
    }
    const key=source.uuid+'|'+(geo.attributes.color?'C':'N')+'|'+(pivot?.name??'');
    let batch=buckets.get(key);
    if(!batch){
     const m=source.clone(),design=profileOf(m);m.vertexColors=!!geo.attributes.color;
     if(design.reflective){
      m.envMap=env;m.envMapIntensity=design.gain;
      if(!m.normalMap){m.normalMap=normal;m.normalScale?.set(.21,.14);}
      // In Three the map multiplies the roughness factor, so use it only
      // on bright, otherwise flat exposed steel, not plastic/enamel.
      if(m.metalness>.57&&m.roughness>.33&&!m.roughnessMap)m.roughnessMap=micro;
     }
     configureMaterial?.(m,design);m.needsUpdate=true;materials.add(m);
     batch={material:m,geo:[],profile:design,part};buckets.set(key,batch);
    }
    const a=geo.attributes;
    if(!a.normal)geo.computeVertexNormals();
    if(!a.uv)boxUV(T,geo,1.3);
    for(const n of Object.keys(geo.attributes))if(!['position','normal','uv','color'].includes(n))geo.deleteAttribute(n);
    const g=geo.index?geo:geo.clone();if(!geo.index){g.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));intermediate.push(g);}
    batch.geo.push(g);triangles+=(g.index.count/3)*(placements?.length??1);
   });
   if(!buckets.size||triangles>110000)throw Error('Géométrie vide ou hors budget');
   for(const {material,geo,profile,part} of buckets.values()){
    const merged=geo.length===1?(reuseGeometry?geo[0]:geo[0].clone()):mergeGeometries(geo,false);if(!merged)throw Error('Attributs GLB incompatibles');
    let mesh;
    if(placements){
     const pose=new T.Object3D();mesh=new T.InstancedMesh(merged,material,placements.length);
     placements.forEach(({x,y=0,z,yaw=0,scale=[1,1,1]},i)=>{
      pose.position.set(x,y,z);pose.rotation.set(0,yaw,0);pose.scale.set(...scale);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
     });
     mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
    }else{
     mesh=new T.Mesh(merged,material);merged.computeBoundingSphere();
    }
    mesh.receiveShadow=!profile.luminous;mesh.castShadow=!profile.luminous&&(castShadow?.(material)??false);part.add(mesh);
    if(reuseGeometry&&geo.length===1){
     retained.add(merged);
     reusedGeometryBytes+=[...new Set([merged.index?.array,...Object.values(merged.attributes).map(a=>a.array)].filter(Boolean))].reduce((n,a)=>n+a.byteLength,0);
    }
   }
   if(mountOrigin)out.position.set(mountOrigin.x,mountOrigin.y,mountOrigin.z);
   root.add(out);
   return {root:out,parts,triangles,materials:materials.size,batches:buckets.size,instances:placements?.length??1,...(reuseGeometry?{reusedGeometryBytes}:{}),dispose(){
    out.removeFromParent();out.traverse(mesh=>mesh.geometry?.dispose());for(const m of materials)m.dispose();for(const t of textures)t.dispose();
   }};
  }catch(e){for(const m of materials)m.dispose();for(const t of textures)t.dispose();out.traverse(o=>o.geometry?.dispose());throw e;}
  finally{
   for(const g of sourceGeo)g.dispose();for(const g of intermediate)if(!retained.has(g))g.dispose();
   scene.traverse(o=>{if(o.isMesh){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());}});
  }
 }
 return {
  async set(id,{compact,standard,placements,limit=1_900_000},fallback=()=>{}){
   try{
    const scene=await load(low?compact:standard,limit);if(disposed)return;
    const mountedSet=attach(id,scene,placements);mounted.add(mountedSet);
    handles.set(id,mountedSet);const {dispose,root,parts,...numbers}=mountedSet;stats[id]={loaded:true,...numbers};
   }catch(e){if(!disposed){stats[id]={loaded:false};fallback();console.warn('JANUS repli '+id+': '+e.message);}}
  },
  stats:()=>({...stats}),handle:id=>handles.get(id),
  dispose(){disposed=true;for(const m of mounted)m.dispose();mounted.clear();handles.clear();}
 };
}
