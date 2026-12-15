import {attachCoreDischarge} from './m08-core-discharge.js?v=1';
import {fetchPinkBinary} from './pink-binary-payload.js';

export const JANUS_CORE_ASSET_BYTES=1589852; // measured from the GLB export
export function attachJanusInterconnectionCore(T,parent,o,{low=false,materials:M,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='JANUS / cœur d’interconnexion';group.position.set(o.x,o.y??0,o.z);parent.add(group);
 const discharge=attachCoreDischarge(T,group,{compact:low});
 const fallback=new T.Group();group.add(fallback);
 const assets=new Set(),pulse=[],badges=[];
 const lamp=new T.PointLight(0xff36a9,106,17.0,1.65);lamp.position.set(0,5.48,0);group.add(lamp);
 const stat={loaded:false,fallback:true,triangles:0,materials:0};
 let stopped=false;
 function mesh(g,m,p){
  const n=new T.Mesh(g,m);n.position.set(...p);fallback.add(n);n.receiveShadow=true;return n;
 }
 function simple(){
  mesh(new T.CylinderGeometry(3.43,3.83,.83,12),M.graphite,[0,.415,0]);
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3,x=Math.sin(a)*2.65,z=Math.cos(a)*2.65;
   mesh(new T.CylinderGeometry(.21,.28,12.7,6),M.steel,[x,7.23,z]);
   for(const y of [2.4,6.1,9.6,12.63]){
    const b=mesh(new T.BoxGeometry(1.37,1.33,.68),M.panel,[Math.sin(a+.52)*2.2,y,Math.cos(a+.52)*2.2]);b.rotation.y=a+.52;
    const c=mesh(new T.BoxGeometry(.78,.087,.032),M.ledMagenta,[Math.sin(a+.52)*2.556,y,Math.cos(a+.52)*2.556]);c.rotation.y=a+.52;
   }
  }
  for(const [y,h,r] of [[2.74,2.7,1.24],[6.36,2.95,1.08],[9.84,2.96,1.01],[13.07,2.6,.93]])
   mesh(new T.CylinderGeometry(r*.96,r,h,12),M.ledMagenta,[0,y,0]);
  mesh(new T.CylinderGeometry(.95,1.93,.79,12),M.steel,[0,14.4,0]);
 }
 simple();
 function dropFallback(){
  fallback.traverse(n=>{if(n.geometry)n.geometry.dispose();});
  fallback.clear();fallback.removeFromParent();
 }
 const ready=(async()=>{
  const url=new URL('./assets/m08/models/janus-interconnection.glb.gz?v=1',import.meta.url);
  const [{GLTFLoader},data]=await Promise.all([import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(url,{
    fetchImpl,expectedBytes:JANUS_CORE_ASSET_BYTES,valid:b=>String.fromCharCode(...b.slice(0,4))==='glTF'
  })]);
  if(stopped)return;
  const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),new URL('.',url).href);
  scene.traverse(n=>{
   if(!n.isMesh)return;
   if(stopped){n.geometry.dispose();n.material.dispose();return;}
   assets.add(n.geometry);assets.add(n.material);
   if(n.material.name==='JANUS Pulse')pulse.push(n.material);
   if(n.material.name==='JANUS Status')badges.push(n.material);
   if(M.coreHDRadiance&&/Inox|Tôle|Cuivre/.test(n.material.name)){
    n.material.envMap=M.coreHDRadiance;n.material.envMapIntensity=.66;
    n.material.roughness=Math.min(.52,n.material.roughness);
    n.material.needsUpdate=true;
   }
   n.castShadow=!low;n.receiveShadow=true;
   stat.triangles+=(n.geometry.index?.count??n.geometry.attributes.position.count)/3;
   stat.materials++;
  });
  if(!stopped){dropFallback();group.add(scene);stat.loaded=true;stat.fallback=false;}
 })().catch(error=>{if(!stopped)console.warn('JANUS / cœur détaillé indisponible :', error);});
 return {ready,stats:()=>({...stat,discharge:discharge.stats()}),update(t,eye){
  const p=eye?.position??eye;
  discharge.update(t,stat.loaded&&p&&Math.hypot(p.x-o.x,p.z-o.z)<27);
  const swell=.5+.5*Math.sin(t*1.41);
  lamp.intensity=(low?99:128)+swell*(low?20:30);
  for(const m of pulse)m.emissiveIntensity=(low?1.66:1.88)+swell*.47;
  for(const m of badges)m.emissiveIntensity=.58+.18*Math.sin(t*2+.7);
 },dispose(){
  if(stopped)return;stopped=true;discharge.dispose();group.removeFromParent();dropFallback();assets.forEach(x=>x.dispose());assets.clear();
 }};
}
