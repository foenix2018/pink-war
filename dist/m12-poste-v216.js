import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {ENTRY_CONTROL_SUPERSTRUCTURE as b} from './m12-refuge-shell-plan.js';

export function mountM12AccessPost216(T,parent,M,{compact,reflection}){
 const root=new T.Group();root.name='N12 / Étage technique du poste AEGIS';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit216/'+name+'.glb.gz?v=216',import.meta.url),castShadow:()=>false});
 let dead=false,env=null;
 const fallback=[];
 function box(x,y,z,w,h,d,m){
  const g=new T.BoxGeometry(w,h,d),o=new T.Mesh(g,M[m]);
  o.position.set(x,y,z);o.userData.noWorldShadow=true;root.add(o);fallback.push(o);
 }
 const key='poste AEGIS';
 const ready=Promise.all([kit.set(key,{standard:'poste-acces-v216',compact:'poste-acces-v216-compact',limit:160_000}),reflection??null]).then(([,sky])=>{
  if(dead)return;const h=kit.handle(key);
  if(!h){
   const f=b.z+b.d/2;
   box(b.x,b.y+b.h/2,b.z,b.w,b.h,b.d,'concrete');
   box(b.x,b.y+b.h-.13,b.z,b.w+.14,.26,b.d+.16,'steel');
   for(const s of [-1,1])box(b.x+s*(b.w/2-.16),b.y+b.h/2,f+.058,.13,b.h-.29,.096,'steel');
   box(b.x,b.y+1.41,f+.059,2.38,.88,.12,'dark');
   for(let j=0;j<5;j++)box(b.x,b.y+1.12+j*.145,f+.125,2.17,.036,.042,'steel');
   return;
  }
  if(sky){env=sky.clone();env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;}
  h.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;
   const m=o.material;
   if(/verre clair/.test(m.name)){
    m.transparent=true;m.opacity=.32;m.depthWrite=false;m.forceSinglePass=true;m.side=T.DoubleSide;
    m.envMap=env;m.envMapIntensity=.54;
   }else if(!/ambre/.test(m.name)){
    const concrete=/beton/.test(m.name),src=concrete?M.concrete:M.steel;
    m.normalMap??=src?.normalMap;m.normalScale?.set(.67,.53);
    m.roughnessMap??=src?.roughnessMap;
    if(concrete)m.map??=src?.map;
   }
   m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback:fallback.length,reflections:!!env}),dispose(){
  dead=true;for(const m of fallback)m.geometry.dispose();
  kit.dispose();env?.dispose();root.removeFromParent();
 }};
}
