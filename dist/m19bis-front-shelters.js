import {fetchPinkBinary} from './pink-binary-payload.js';
import {SHELTER_FURNITURE} from './m19bis-front-shelter-plan.js';

const ASSET=new URL('./assets/m19bis/front-shelters.glb.gz',import.meta.url);

export function installFrontShelters(T,root,BUNKERS,height,material){
 const standby=new Map(),parts=new Map();
 for(const b of BUNKERS){
  const y=height(b.x,b.z),p=SHELTER_FURNITURE[b.id];
  const anchor=new T.Group();anchor.name='Intérieur '+p.node;anchor.position.set(b.x,y,b.z);root.add(anchor);
  parts.set(p.node,anchor);
  const placeholder=new T.Group();anchor.add(placeholder);standby.set(p.node,placeholder);
  for(const f of p.fixtures){
   const mesh=new T.Mesh(new T.BoxGeometry(f.hx*2,f.h,f.hz*2),material);
   mesh.position.set(f.x,f.h/2,f.z);placeholder.add(mesh);
  }
 }
 let count=0,status='loading';
 const stats=()=>({count,status});
 const ready=Promise.all([
  import('./vendor/s19-gltf-loader.js'),
  fetchPinkBinary(ASSET,{expectedBytes:387192,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})
 ]).then(([{GLTFLoader},bytes])=>new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',ASSET).href))
  .then(({scene})=>{
   const models=[...parts].map(([name,anchor])=>{
    const mesh=scene.getObjectByName(name);
    if(!mesh||!mesh.children.length)throw Error('Missing shelter '+name);
    return {name,anchor,mesh};
   });
   for(const {name,anchor,mesh} of models){
    const placeholder=standby.get(name);
    for(const o of placeholder.children)o.geometry.dispose();
    placeholder.removeFromParent();
    anchor.add(mesh);count++;
   }
   status='blender';
  }).catch(()=>{status='fallback';});
 return {ready,stats};
}
