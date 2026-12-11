import {fetchPinkBinary} from './pink-binary-payload.js';
const url=new URL('./assets/m19bis/lift-guide.glb.gz',import.meta.url);
export const LIFT_GUIDE_BYTES=30148;
// The fixture envelopes stay outside the moving platform side rails. The
// supports are dressing only and never alter the player collider.
export const liftGuideSites=c=>[-1,1].flatMap((s,i)=>[-.31,.75].map(y=>({x:-.16+i*.18,y,z:s*(c.hz+.59),side:s})));
export function mountLiftGuideShoes(T,root,c,fallback){
 const sites=liftGuideSites(c);let count=0;
 const ready=Promise.all([
  fetchPinkBinary(url,{expectedBytes:LIFT_GUIDE_BYTES,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70}),
  import('./vendor/s19-gltf-loader.js')
 ]).then(async([bytes,{GLTFLoader}])=>{
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',url).href);
  scene.updateMatrixWorld(true);
  const parts=[];scene.traverse(o=>{if(o.isMesh)parts.push(o);});
  if(parts.length!==2||parts.some(o=>!o.name.startsWith('LiftGuidePart')))return;
  const attached=[];
  for(const o of parts){
   const m=new T.InstancedMesh(o.geometry,o.material,sites.length);
   for(const [i,s] of sites.entries()){
    const d=new T.Object3D();d.rotation.y=s.side<0?Math.PI:0;d.position.set(s.x,s.y,s.z);d.updateMatrix();
    m.setMatrixAt(i,d.matrix.clone().multiply(o.matrixWorld));
   }
   m.name='07 / galets de guidage';m.computeBoundingSphere();
   attached.push(m);
  }
  root.add(...attached);
  fallback.visible=false;count=sites.length;
 }).catch(()=>{});
 return {ready,count:()=>count};
}
