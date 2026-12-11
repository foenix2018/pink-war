import {fetchPinkBinary} from './pink-binary-payload.js';

const url=new URL('./assets/m19bis/bridge-bearing.glb.gz',import.meta.url);
export const BRIDGE_BEARING_BYTES=32496;
export const APPROACH_SPANS=7;
export const SERVICE_SPANS=16;
export const BRIDGE_APPROACH_PIERS=Object.freeze([214,236,258,278]);

export function bridgeApproachSpan(p,i){
 const step=(p.end-p.start)/19,x=p.start+2.49+i*step;
 return {x,from:x-step/2,to:x+step/2};
}
export function bridgeBearingSites(p){
 return BRIDGE_APPROACH_PIERS.flatMap(x=>[-1,1].map(s=>[x,p.y-4.04,p.z+s*4.4]));
}

export function detailBridgeApproachSpan(p,i,{block,bar},low=false){
 const {x,from,to}=bridgeApproachSpan(p,i),{y,z,halfWidth:w}=p,n=to-from;
 const downstream=i>=APPROACH_SPANS;
 const shallow=downstream&&low?0:.027;
 // The center pavement and steel maintenance strips partition the deck;
 // neither sits on top of a coincident surface.
 block('asphalt',[x,y-.16,z],[n-.022,.32,6.42],.031);
 for(const d of [-1,1]){
  const rz=z+d*w;
  block('brushed',[x,y-.158,z+d*3.79],[n-.026,.322,1.15],.023);
  block('brushed',[x,y-.36,z+d*4.5],[n-.025,.73,.61],.068);
  block('black',[x,y+.201,rz],[n-.025,.40,.16],.028);
  for(const off of [-1.68,0,1.68]){
   block('brushed',[x+off,y+.057,rz],[.32,.11,.44],shallow);
   block('iron',[x+off,y+.694,rz],[.114,1.29,.17],shallow);
  }
  for(const h of [.61,1.18])
   block('brushed',[x,y+h,rz],[n-.018,.12,.14],shallow);
  const inward=z+d*3.72;
  block('black',[x+1.33,y+.015,inward],[.46,.035,.61],.008);
  for(let n0=0;n0<5;n0++)block('brushed',[x+1.33+(n0-2)*.077,y+.041,inward],[.035,.023,.47],.003);
  block('black',[x,y-1.04,z+d*4.22],[n-.026,.36,.83],.048);
  bar('iron',[from+.12,y-1.22,z+d*4.36],[to-.13,y-4.75,z+d*4.36],.122,.110,6);
  bar('iron',[from+.12,y-4.75,z+d*4.36],[to-.13,y-1.22,z+d*4.36],.122,.110,6);
  block('black',[x,y-4.77,z+d*4.38],[n+.015,.38,.54],.053);
  if(downstream){
   const cable=z+d*4.86;
   bar('iron',[from+.12,y-.32,cable],[to-.12,y-.32,cable],.076,.076,6);
   for(const at of [from+.48,to-.48])
    block('brushed',[at,y-.31,z+d*4.73],[.32,.28,.41],low?0:.050);
   if(i>=12){
    block('black',[x-.73,y+.019,z+d*3.58],[.62,.023,.47],0);
    for(let k=0;k<4;k++)
     block('brushed',[x-.93+k*.133,y+.037,z+d*3.58],[.042,.022,.38],0);
   }
  }
  if(i%2===0){
   block('black',[x+.06,y+1.275,rz],[.43,.19,.28],.036);
   block(downstream&&i>=12?'hot':'blue',[x+.06,y+1.286,rz-d*.149],[.27,.064,.043],.012);
  }
 }
 if(i>0)block('brushed',[from+.002,y+.016,z],[.12,.025,8.35],.009);
 // Transverse floor beam, legible from below the walkway.
 block('brushed',[x+.32,y-.81,z],[.36,.71,8.79],.063);
}
export function detailBridgePedestal(p,{block,bar}){
 for(const [x,y,z] of bridgeBearingSites(p)){
  block('black',[x,y-0.037,z],[1.68,.125,1.46],.042);
  block('brushed',[x,y+1.40,z],[1.10,1.32,1.05],.086);
  block('brushed',[x,y+2.22,z],[1.56,.36,1.44],.064);
  bar('iron',[x-.60,y+.74,z],[x-1.86,y+1.96,z],.085,.087,6);
  bar('iron',[x+.60,y+.74,z],[x+1.86,y+1.96,z],.085,.087,6);
 }
}
export function mountBridgeBearings(T,group,p,fallback){
 let mounted=0;
 const ready=Promise.all([
  fetchPinkBinary(url,{expectedBytes:BRIDGE_BEARING_BYTES,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70}),
  import('./vendor/s19-gltf-loader.js')
 ]).then(async([bytes,{GLTFLoader}])=>{
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',url).href);
  scene.updateMatrixWorld(true);
  const targets=bridgeBearingSites(p),parts=[];
  scene.traverse(o=>{if(o.isMesh)parts.push(o);});
  if(parts.length!==2||parts.some(o=>!o.name.startsWith('BridgeBearingPart')))return;
  for(const o of parts){
   const mesh=new T.InstancedMesh(o.geometry,o.material,targets.length);
   for(const [i,t] of targets.entries())mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(...t).multiply(o.matrixWorld));
   mesh.name='10 / appareil d’appui du tablier';mesh.computeBoundingSphere();group.add(mesh);
  }
  fallback.visible=false;mounted=targets.length;
 }).catch(()=>{});
 return {ready,count:()=>mounted};
}
