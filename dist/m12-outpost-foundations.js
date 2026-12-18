import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {drawM12Buildings,planM12Buildings} from './m12-refuge-buildings.js';
import {planM12ExteriorModules} from './m12-outpost-foundations-plan.js?v=refuge-strates-1';

export const OUTPOST_MODEL=new URL('./assets/m12/outpost-foundations.pwm.gz',import.meta.url);
export function createM12ExteriorModules(T,parent,mats,{compact=false,fetchImpl=globalThis.fetch,replacement=null}={}){
 const group=new T.Group();group.name='AEGIS / modules de versant';parent.add(group);
 const sites=planM12ExteriorModules(T);
 const sitesLayouts=planM12Buildings(sites.map(p=>[p.x,p.z,p.y,p.w,p.d,p.h]),[],
  {variant:['defence','service','quay','service','defence','civil'],scenery:true});
 let walls={triangles:0,batches:0},filteredTriangles=0;
 const replaced=site=>site&&replacement?.x===site.x&&replacement?.z===site.z;
 let removed=false;
 const model=new T.Group();group.add(model);
 const palette=Object.fromEntries([
  ['concrete','concrete',0x928d82],['galv','steel',0x7d8b8e],['deck','steel',0x718493],['roof','steel',0x89979b]
 ].map(([k,source,c])=>{
  const m=mats[source].clone();m.color.setHex(c);m.roughness=.85;m.metalness=k==='concrete'?.06:.22;
  m.emissive.setHex(c);m.emissiveIntensity=.075;return [k,m];
 }));
 let disposed=false,mode='loading',triangles=0,bytes=0;
 function add(o){o.receiveShadow=true;o.userData.noWorldShadow=true;model.add(o);}
 function fallback(){
  for(const s of sites){
   for(const f of s.feet){
    const h=s.y-f.bottom;
    const o=new T.Mesh(new T.CylinderGeometry(.76,.97,h,8),palette.concrete);
    o.position.set(f.x,s.y-h/2,f.z);add(o);
   }
   const o=new T.Mesh(new T.BoxGeometry(s.w+.35,.36,s.d+.35),palette.concrete);
   o.position.set(s.x,s.y-.18,s.z);add(o);
   if(!removed||!replaced(s))for(const side of [-1,1]){
    const roof=new T.Mesh(new T.BoxGeometry(s.w*.56,.17,s.d*1.05),palette.roof);
    roof.position.set(s.x+side*s.w*.249,s.y+s.h+.42,s.z);roof.rotation.z=-side*.23;add(roof);
   }
  }
  triangles=model.children.reduce((sum,o)=>sum+o.geometry.index.count/3,0);mode='native';
 }
 const ready=(async()=>{
  try{
   removed=!!(replacement&&await replacement.ready);
   if(disposed)return;
   walls=drawM12Buildings(T,group,removed?sitesLayouts.filter(p=>!replaced(p)):sitesLayouts,mats,{compact});
   const r=await fetchImpl(OUTPOST_MODEL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Assises des modules indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return;
   const raw=gunzipSync(packed),p=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(p.triangles<=0||p.triangles>5000||p.primitives.length!==4||p.primitives.some(q=>!palette[q.material])){
    for(const q of p.primitives)q.geometry.dispose();throw Error('Assises hors budget');
   }
   for(const {geometry,material} of p.primitives){
    if(removed&&material==='roof'){
     const idx=geometry.index,pos=geometry.attributes.position,newIdx=[];
     const v=i=>idx?idx.getX(i):i;
     for(let i=0;i<(idx?.count??pos.count);i+=3){
      const ids=[v(i),v(i+1),v(i+2)];
      const mean=get=>ids.reduce((sum,j)=>sum+get.call(pos,j),0)/3;
      if(Math.abs(mean(pos.getX)-replacement.x)<6.8&&Math.abs(mean(pos.getZ)-replacement.z)<8.6){filteredTriangles++;continue;}
      newIdx.push(...ids);
     }
     geometry.setIndex(newIdx);
    }
    add(new T.Mesh(geometry,palette[material]));
   }
   mode='blender';triangles=p.triangles-filteredTriangles;bytes=packed.byteLength;
  }catch{if(!disposed)fallback();}
 })();
 return {ready,stats:()=>({sites:sites.length,mode,triangles,bytes,batches:model.children.length,wallTriangles:walls.triangles,wallBatches:walls.batches,filteredTriangles}),dispose(){
  if(disposed)return;disposed=true;group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
  for(const m of Object.values(palette))m.dispose();group.clear();group.removeFromParent();
 }};
}
