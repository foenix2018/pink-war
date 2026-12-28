import * as T from './vendor/three.webgpu.min.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {heroLight} from './hero-lights.js';
const source=new URL('./assets/hero-boots/pw-b06.glb.gz',import.meta.url);
let template=null;
async function loadBoot(){
 const [{GLTFLoader},bytes]=await Promise.all([import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(source,{expectedBytes:487296,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})]);
 return (await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',source).href)).scene;
}
// An immutable shared right boot, mirrored at bind time; no extra per-frame bone traversal, pose solver or jet forces.
const sharedBoot=()=>template??=(loadBoot().catch(e=>{template=null;throw e;}));
export function attachAirBoots(model,profile,{armour,onChange,load=sharedBoot}={}){
 let stage=0,pending=null,loaded=false,gone=false,visible=false;const batches=[],materials=[];
 const setContacts=newSoles=>model.setFootSoles?.(newSoles);
 let fittedSoles;
 function sync(n){stage=n;const active=loaded&&n>=5&&n<=6;
  if(active!==visible){visible=active;for(const m of batches)m.visible=active;setContacts(active?fittedSoles:armour.originalSoles);onChange?.();}
  if(n>=5&&n<=6&&!pending&&!gone)pending=load().then(build).catch(e=>{pending=null;console.warn('Bottes PW-B06 indisponibles : rangers conservées.',String(e));return false;});
 }
 function build(scene){
  if(gone)return false;
  const pool=new Map(),sole=[[],[]],positions=new T.Vector3(),normal=new T.Vector3();
  scene.updateMatrixWorld(true);
  for(const [j,side] of ['Left','Right'].entries()){
   const flip=j===0?-1:1,foot=model.actor.bone(side+'Foot'),shin=model.actor.bone(side+'Leg'),fi=model.actor.bones.indexOf(foot),si=model.actor.bones.indexOf(shin);
   const fit=armour.limbGroups.find(g=>g.name==='Shadow / segmented boot '+side);
   if(!fit||fi<0||si<0)throw Error('Ancrage pied/tibia absent');
   fit.updateMatrix();const invFoot=new T.Matrix4().fromArray(model.actor.data.bones[fi].inverse);
   const toBone=fit.matrix.clone().multiply(new T.Matrix4().makeScale(flip,1,1));
   const toRig=invFoot.clone().invert().multiply(toBone);
   scene.traverse(m=>{
    if(!m.isMesh)return;const pos=m.geometry.attributes.position,no=m.geometry.attributes.normal,uv=m.geometry.attributes.uv,mat=m.material,kind=m.userData.binding;
    if(!['Foot','Flex','Shin'].includes(kind))throw Error('Bind Blender invalide : '+m.name);
    const matName=mat.name;if(!pool.has(matName))pool.set(matName,{mat,P:[],N:[],U:[],I:[],W:[],F:[]});const v=pool.get(matName),offset=v.P.length/3,ix=m.geometry.index;
    const m4=toRig.clone().multiply(m.matrixWorld),m3=new T.Matrix3().getNormalMatrix(m4);
    for(let i=0;i<pos.count;i++){
     positions.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
     const sw=kind==='Shin'?1:kind==='Flex'?T.MathUtils.smoothstep(positions.y,.017,.077):0;
     if(kind==='Foot'&&positions.y<-.062){const p=positions.clone().applyMatrix4(toBone);sole[j].push({source:positions.clone(),p});}
     positions.fromBufferAttribute(pos,i).applyMatrix4(m4);v.P.push(positions.x,positions.y,positions.z);normal.fromBufferAttribute(no,i).applyMatrix3(m3).normalize();v.N.push(normal.x,normal.y,normal.z);
     v.U.push(uv?uv.getX(i):0,uv?uv.getY(i):0);v.I.push(fi,si,0,0);v.W.push(1-sw,sw,0,0);
    }
    const reflected=m4.determinant()<0;for(let i=0;i<(ix?.count??pos.count);i+=3)for(const d of reflected?[0,2,1]:[0,1,2])v.F.push(offset+(ix?ix.getX(i+d):i+d));
   });
  }
  // Support probes are the lowest actual tread vertices in longitudinal/lateral cells.
  fittedSoles=sole.map(arr=>{const cells=new Map();for(const q of arr){const p=q.source,k=Math.floor(p.x/.019)+':'+Math.floor(p.z/.018);if(!cells.has(k)||p.y<cells.get(k).source.y)cells.set(k,q);}return [...cells.values()].map(q=>q.p);});
  if(!fittedSoles.every(a=>a.length>=12))throw Error('Semelles sans contacts');
  for(const [name,v] of pool){
   const g=new T.BufferGeometry();for(const [key,data,size]of [['position',v.P,3],['normal',v.N,3],['uv',v.U,2],['skinWeight',v.W,4]])g.setAttribute(key,new T.Float32BufferAttribute(data,size));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(v.I,4));g.setIndex(v.F);
   const m=v.mat.clone();if(name==='Signal'){m.color.setHex(heroLight(profile));m.emissive.setHex(heroLight(profile));m.emissiveIntensity=1.6;}m.name='PW-B06 / '+name;materials.push(m);
   const o=new T.SkinnedMesh(g,m);o.name='PW-B06 / '+name;o.userData.pwAirBoot=true;o.layers.mask=model.root.layers.mask;model.root.add(o);o.bind(model.nativeSkeleton,new T.Matrix4());o.castShadow=name!=='Signal';o.receiveShadow=true;o.boundingSphere=new T.Sphere(new T.Vector3(0,.40,0),1.25);o.visible=false;batches.push(o);
  }
  loaded=true;sync(stage);return true;
 }
 return {sync,get ready(){return pending??Promise.resolve(false);},get visible(){return visible;},snapshot:()=>({stage,loaded,visible,batches:batches.length,triangles:batches.reduce((n,m)=>n+m.geometry.index.count/3,0),probes:fittedSoles?.map(a=>a.length)??[],accent:heroLight(profile)}),dispose(){gone=true;for(const o of batches){o.removeFromParent();o.geometry.dispose();}for(const m of materials)m.dispose();}};
}
