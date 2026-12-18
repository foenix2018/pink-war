import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {railCollision} from './world-collision.js';
export const HELIX_QUAI_EDGES=Object.freeze([
 [[-112.71,2,35.28],[-80.32,2,35.28]], [[-112.72,2,35.30],[-112.72,2,70.73]],
 [[-112.71,2,70.73],[-84.30,2,70.73]],[[-71.70,2,70.73],[-65.28,2,70.73]],
 [[-65.28,2,70.72],[-65.28,2,43.98]]
]);
export const HELIX_QUAI_BALISES=Object.freeze([[-79.62,53.86],[-66.38,52.24]]);
export function helixQuaiEdgeParts(a,b){
 const d=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.ceil(d/2.82));
 const lift=(v,h)=>[v[0],v[1]+h,v[2]];
 const parts=[[.5,.033],[1.10,.049]].map(([h,r])=>({a:lift(a,h),b:lift(b,h),r,surface:'metal'}));
 for(let j=0;j<=n;j++){
  const t=(.072+(d-.144)*j/n)/d;
  const p=a.map((v,k)=>v+(b[k]-v)*t);parts.push({a:lift(p,.1),b:lift(p,1.128),r:.045,surface:'metal'});
 }
 return parts;
}
export function helixQuaiCollisions(){
 const rails=HELIX_QUAI_EDGES.map(([a,b])=>{
  const c=railCollision(a,b,1.145);
  return {...c,tag:'quai-helix-v197',shotParts:helixQuaiEdgeParts(a,b),shotBounds:{...c,hx:.17,hz:c.hz+.10,height:1.16}};
 });
 return [...rails,...HELIX_QUAI_BALISES.map(([x,z])=>({kind:'helix-balise-v197',x,z,y:2,hx:.212,hz:.196,height:.982,surface:'metal',navPad:.07}))];
}
export function attachHelixQuai197(T,root,{low,env,M}={}){
 const group=new T.Group();group.name='M11 / Quai de sortie HELIX';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit197/'+name+'.glb.gz?v=197',import.meta.url),
  castShadow:m=>!low&&/^acier|^beton/.test(m.name)});
 const id='Quai HELIX / traversée basse';
 const ready=kit.set(id,{standard:'quai-sortie-helix-v197',compact:'quai-sortie-helix-v197-compact',limit:730_000});
 return {ready,get replacing(){return !!kit.handle(id);},stats:()=>kit.stats()[id]??{loaded:false},
  surface(){
   kit.handle(id)?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const floor=/^asphalte|^pierre|^beton/.test(m.name),src=m.name.startsWith('asphalte')?M.yardAsphalt:m.name.startsWith('pierre')?M.yardConcrete:m.name.startsWith('acier')?M.steel:m.name.startsWith('beton')?M.yardConcrete:null;
    if(!src)return;
    if(floor)m.map??=src.map;
    m.normalMap??=src.normalMap;if(!m.name.startsWith('asphalte'))m.roughnessMap??=src.roughnessMap;
    m.normalScale.set(m.name.startsWith('asphalte')?.52:.32,m.name.startsWith('asphalte')?.44:.26);
    m.needsUpdate=true;
   });
  },dispose(){kit.dispose();group.removeFromParent();}
 };
}
