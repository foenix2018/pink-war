import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {REFUGE_CAMP} from './m12-refuge-shell-plan.js';
import {civilBuildingParts,civilPartBox} from './rigid-civil-buildings.js';

export const isReplacedTriage217=(site,id)=>site.id==='m12-triage'&&id==='canopy';
export function mountM12Triage217(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Parvis de l’infirmerie';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit217/'+name+'.glb.gz?v=217',import.meta.url),castShadow:()=>false});
 const key='parvis AEGIS';
 let dead=false,back=null;
 const ready=kit.set(key,{standard:'parvis-triage-v217',compact:'parvis-triage-v217-compact',limit:120_000}).then(()=>{
  if(dead)return;const h=kit.handle(key);
  if(!h){
   const site=REFUGE_CAMP.find(s=>s.id==='m12-triage');
   const b=civilPartBox(site,civilBuildingParts(site).parts.find(p=>p.id==='canopy'));
   back=new T.Mesh(new T.BoxGeometry(b.w,b.h,b.d),M.paint);
   back.position.set(b.x,b.y,b.z);back.userData.noWorldShadow=true;root.add(back);return;
  }
  h.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/ambre/.test(m.name))return;
   const stone=/beton/.test(m.name),src=stone?M.concrete:M.steel;
   m.normalMap??=src?.normalMap;m.normalScale?.set(.68,.58);
   m.roughnessMap??=src?.roughnessMap;
   if(stone)m.map??=src?.map;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback:!!back}),dispose(){
  dead=true;back?.geometry.dispose();kit.dispose();root.removeFromParent();
 }};
}
