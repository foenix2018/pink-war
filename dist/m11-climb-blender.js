import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createM11Construction} from './m11-construction.js';
import {buildM11ClimbFrame} from './m11-climb-frame.js?v=clearance-1';

const parts=['steel','paint','edge','dark','gold','warm'];
const noop=()=>{};
export const M11_CLIMB_RESOURCE=new URL('./assets/m11/montee-civile.pwm.gz',import.meta.url);
export function createM11BlenderClimb(T,parent,M,{low=false,fetchImpl=fetch}={}){
 const root=new T.Group();root.name='La Traversée / limons Blender';parent.add(root);
 const layout=buildM11ClimbFrame({box:noop,rod:noop,quad:noop,sector:noop},{low});
 const meshes=[];let native=null,disposed=false,modelBytes=0,mode='loading',triangles=0;
 const ready=(async()=>{
  try{
   const res=await fetchImpl(M11_CLIMB_RESOURCE);
   if(!res.ok)throw Error('M11 / limons '+res.status);
   const payload=new Uint8Array(await res.arrayBuffer());
   if(disposed)return;
   const decoded=gunzipSync(payload),data=parsePWM(T,decoded.buffer.slice(decoded.byteOffset,decoded.byteOffset+decoded.byteLength));
   if(data.triangles<=0||data.triangles>6500||data.primitives.length!==parts.length||
      new Set(data.primitives.map(p=>p.material)).size!==parts.length||
      data.primitives.some(p=>!parts.includes(p.material)||!M[p.material])){
    for(const p of data.primitives)p.geometry.dispose();
    throw Error('M11 / schéma des limons invalide');
   }
   for(const p of data.primitives){
    const o=new T.Mesh(p.geometry,M[p.material]);o.name='M11 / limon civil · '+p.material;
    o.userData.noWorldShadow=true;o.receiveShadow=!o.material.isMeshBasicMaterial;root.add(o);meshes.push(o);
   }
   mode='blender';modelBytes=payload.byteLength;triangles=data.triangles;
  }catch{
   if(disposed)return;
   // Production fallback uses the same original rails, lights and stair envelopes.
   native=createM11Construction(T,root,M,{low});buildM11ClimbFrame(native,{low});native.finish();mode='native';
  }
 })();
 return {
  ready,sources:layout.sources,
  stats:()=>({...layout,mode,modelBytes,triangles:mode==='native'?native.stats().triangles:triangles,batches:mode==='native'?native.stats().batchCount:meshes.length}),
  update(camera){native?.update(camera);},
  dispose(){if(disposed)return;disposed=true;native?.dispose();for(const m of meshes)m.geometry.dispose();root.clear();root.removeFromParent();}
 };
}
