// M01 only: authored exterior car, visual substitution without a new collision.
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
export const M01_WRECK = Object.freeze({
  source:'https://tevy.dev/models/wrecked-sedan',
  license:'CC0-1.0', version:'v1',
  normal:'./assets/m01/cc0/wrecked-sedan-v1-lod1.glb',
  low:'./assets/m01/cc0/wrecked-sedan-v1-lod2.glb'
});
export function fitWreckToEnvelope(T,model,{length,width,height}){
  // The M01 proxy uses +X as the long axis; GLB may use +Z.
  const orient=new T.Group();orient.add(model);
  let box=new T.Box3().setFromObject(orient),size=box.getSize(new T.Vector3());
  if(size.z>size.x)orient.rotation.y=Math.PI/2;
  orient.updateMatrixWorld(true);
  box=new T.Box3().setFromObject(orient);size=box.getSize(new T.Vector3());
  if(![size.x,size.y,size.z,length,width,height].every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid M01 car bounds');
  const scale=Math.min(length/size.x,width/size.z,height/size.y);
  const centre=box.getCenter(new T.Vector3());
  orient.scale.setScalar(scale);
  orient.position.set(-centre.x*scale,-box.min.y*scale,-centre.z*scale);
  orient.updateMatrixWorld(true);
  return orient;
}
export async function installM01WreckedCar(T,vehicle,{length,width,height,low=false,loader}={}){
  if(!loader&&typeof window==='undefined')return false;
  vehicle.userData.cc0Wreck='loading';
  try{
    const gltf=await (loader||new GLTFLoader()).loadAsync(low?M01_WRECK.low:M01_WRECK.normal);
    if(!gltf.scene)throw Error('Missing scene');
    const model=fitWreckToEnvelope(T,gltf.scene,{length,width,height});
    let meshes=0;
    model.traverse(o=>{if(o.isMesh){meshes++;o.castShadow=!low;o.receiveShadow=true;}});
    if(!meshes)throw Error('Empty car model');
    // Keep the original renderable until the replacement is fully available.
    for(const child of [...vehicle.children])child.visible=false;
    model.name='VESPER / berline abandonnee CC0 tevy v1';
    vehicle.add(model);
    vehicle.userData.cc0Wreck='loaded';
    return true;
  }catch(error){
    vehicle.userData.cc0Wreck='fallback';
    console.warn('M01 CC0 car unavailable; keeping authored fallback',error);
    return false;
  }
}
