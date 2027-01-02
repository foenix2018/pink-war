// N09 lossless resource ownership. Texture Source describes decoded pixels;
// view repeat/offset remain independent. Three shares WebGL storage only for
// compatible upload settings (same source, colour, sampler). No downsampling.
import {readRefugePWM} from './refuge-boot-assets.js?v=boot-budget-1';
export function createM09TextureSources({loader}){
 const sources=new Map();let decoded=0,views=0,pixels=0,viewPixels=0,closed=false;
 function view(path,color){
  const key=JSON.stringify([path,!!color]);let e=sources.get(key);
  if(!e){
   e={first:true,promise:null};sources.set(key,e);
   e.promise=Promise.resolve().then(()=>loader.loadAsync(path)).then(t=>{
    if(closed){t.dispose();throw Error('N09 texture source libérée');}
    const im=t.image;e.pixels=(im?.naturalWidth||im?.width||0)*(im?.naturalHeight||im?.height||0);pixels+=e.pixels;decoded++;return t;
   });
  }
  return e.promise.then(base=>{
   if(closed)throw Error('N09 texture source libérée');
   // Preserve the first texture as actual owner; every other view clones
   // independent UV settings and shares its Source. The caller applies
   // exactly the same wrap/color/anisotropy settings to all such views.
   const t=e.first?base:base.clone();e.first=false;views++;viewPixels+=e.pixels;return t;
  });
 }
 return {view,stats:()=>({decoded,views,pixels,viewPixels,sharedViews:views-decoded,avoidedMipRGBABytes:Math.round((viewPixels-pixels)*16/3)}),clear(){closed=true;sources.clear();}};
}
// Shared proven streaming PWM1 reader, with HTTP auto-decompression and
// the preexisting fflate fallback. parsePWM owns copies of all output arrays.
export async function readM09Compiled(T,response,parse){
 const payload=await readRefugePWM(response),downloadBytes=payload.downloadBytes,decodedBytes=payload.decodedBytes;
 try{return {...parse(T,payload.buffer),downloadBytes,decodedBytes};}
 finally{payload.buffer=null;}
}
// All petal transforms are within their immutable origin, ±2m horizontal
// sway and [0,20]m fall; a conservative .14m half-diagonal covers rotation.
export function createM09PetalBudget(T,origins,{sway=2,fall=20,padding=.14}={}){
 const box=new T.Box3(),point=new T.Vector3(),frustum=new T.Frustum(),projection=new T.Matrix4(),world=new T.Sphere();
 for(const p of origins){box.expandByPoint(point.set(p.x-sway-padding,p.y-fall-padding,p.z-sway-padding));box.expandByPoint(point.set(p.x+sway+padding,p.y+padding,p.z+sway+padding));}
 const sphere=box.getBoundingSphere(new T.Sphere());
 function visible(eye,mesh){
  if(!eye?.isCamera||eye.isArrayCamera)return true;
  eye.updateMatrixWorld(true);mesh.updateWorldMatrix(true,false);projection.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
  frustum.setFromProjectionMatrix(projection,eye.coordinateSystem);return frustum.intersectsSphere(world.copy(sphere).applyMatrix4(mesh.matrixWorld));
 }
 return {box,sphere,visible};
}
