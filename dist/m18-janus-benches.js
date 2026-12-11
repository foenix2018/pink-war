import {fetchPinkBinary} from './pink-binary-payload.js';

export const JANUS_BENCHES=Object.freeze({
 's18-sector-1-0-furn':{file:'janus-banc-optique',bytes:147384,light:0xffc68b},
 's18-sector-1-1-furn':{file:'janus-preparation-vitree',bytes:198876,light:0xb8e6ff},
});
const isBench=id=>Object.hasOwn(JANUS_BENCHES,id);

// These local volumes follow the visible slabs, legs and heads. In the
// preparation station the clear gap below the sash is not an invisible wall.
function solids(p){
 const prep=p.type==='samples',bolt=prep?[.216,.49,-.44]:[-.211,.49,-.42];
 const parts=[
  [0,.94,0,.481,.054,.858],
  ...[-.39,.39].flatMap(x=>[-.735,.735].map(z=>[x,.481,z,.051,.437,.05])),
  [...bolt,.18,.31,.26],
 ];
 if(prep)parts.push(
  [-.381,1.414,-.648,.022,.4105,.023],[.381,1.414,-.648,.022,.4105,.023],
  [-.381,1.414,.219,.022,.4105,.023],[.381,1.414,.219,.022,.4105,.023],
  [0,1.823,-.213,.401,.0425,.45],[0,1.441,-.654,.3675,.3385,.019],
  [0,1.548,.224,.367,.2275,.0095,'glass'],[-.38,1.532,-.218,.0085,.246,.399,'glass'],[.38,1.532,-.218,.0085,.246,.399,'glass'],
  [0,1.316,.234,.3635,.0225,.0245],
 );
 else parts.push(
  [-.337,1.305,.236,.083,.237,.163],[-.105,1.652,.236,.238,.066,.163],
  [-.168,1.087,.236,.22,.067,.163],[.341,1.29,.235,.065,.246,.061],
  [-.132,1.372,.235,.104,.082,.093],[.235,1.372,.235,.106,.082,.093],
  [.135,1.163,-.495,.193,.163,.0325],
 );
 const s=Math.sin(p.face),c=Math.cos(p.face);
 return parts.map(([x,y,z,hx,hy,hz,surface='metal'])=>({
  x:p.x+x*c+z*s,y:p.y+y,z:p.z-x*s+z*c,axes:[[c,0,-s],[0,1,0],[s,0,c]],
  halves:[hx,hy,hz],surface
 }));
}

export function fitJanusShotVolumes(collision,plans){
 const specs=new Map(plans.filter(p=>isBench(p.id)).map(p=>[p.id,p]));
 return collision.flatMap(c=>{
  const m=c.id?.match(/^(s18-sector-1-[01]-furn)-part-(\d+)$/),p=m&&specs.get(m[1]);
  if(!p)return [c];
  const i=+m[2];
  if(i>=6)return [];
  if(i>0)return [c];
  const shotParts=solids(p),max=shotParts.reduce((v,q)=>Math.max(v,q.y+q.halves[1]),p.y);
  return [{...c,shotParts,shotBounds:{x:p.x,y:p.y,z:p.z,hx:p.w*.5,hz:p.d*.5,height:max-p.y}}];
 });
}
export function attachJanusBenches(T,root,plans,options={}){
 return attachHelixBenches(T,root,plans,JANUS_BENCHES,'m18-janus',options);
}
export function attachHelixBenches(T,root,plans,specs,folder,{compact=false,fallback,light}={}){

 const mounted=new Set(),pending=[],models=[],seconds={};
 let disposed=false;
 const selected=plans.filter(p=>Object.hasOwn(specs,p.id));
 const loader=import('./vendor/s19-gltf-loader.js');
 for(const p of selected){
  const cfg=specs[p.id],url=new URL('./assets/'+folder+'/'+cfg.file+'.glb.gz',import.meta.url);
  pending.push(Promise.all([loader,fetchPinkBinary(url,{expectedBytes:cfg.bytes,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})]).then(async([{GLTFLoader},bytes])=>{
   const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',url).href);
   let count=0;scene.traverse(o=>{
    if(!o.isMesh)return;
    const transparent=o.material.transparent;
    if(transparent){o.material.depthWrite=false;o.renderOrder=4;}
    o.castShadow=!compact&&!transparent;o.receiveShadow=!transparent;
    count+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
   });
   if(disposed){clear(scene);return;}
   scene.position.set(p.x,p.y+.011,p.z);scene.rotation.y=p.face;
   scene.name='M18 / '+cfg.file;root.add(scene);models.push(scene);
   mounted.add(p.id);seconds[p.id]=count;
  }).catch(()=>{if(!disposed){const m=fallback([p]);models.push(m);}}));
  const x=p.x+Math.sin(p.face)*.60;
  light(x,p.y+2.16,p.z,cfg.light,p.type==='samples'?10:7,7.5);
 }
 function clear(scene){
  scene.removeFromParent();scene.traverse(o=>{
   if(o.isMesh){o.geometry.dispose();o.material.dispose();}
  });
 }
 return {ready:Promise.all(pending),stats:()=>({blender:mounted.size,triangles:{...seconds}}),
  dispose(){disposed=true;for(const m of models){if(m.isObject3D)clear(m);else m.dispose();}}};
}
