import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
const CUTS={"ceramic":{"total":2192,"ranges":[[2116,2191]]},"steel":{"total":27494,"ranges":[[24066,27493]]},"ice":{"total":27020,"ranges":[[26644,27019]]},"dark":{"total":3566,"ranges":[[2616,3565]]},"glass":{"total":20,"ranges":[[0,19]]}};
export const HELIX_AEGIS_DOCK=Object.freeze({x:61,y:12,z:-70});
// Blender source from the pinned HELIX scene accounts for every face in those ranges.
export function stripLegacyHelixAegis(T,primitives){
 const candidates=Object.entries(CUTS).map(([m,c])=>{
  const hits=primitives.filter(p=>p.material===m&&p.geometry.index.count===c.total*3);
  return {hit:hits.length===1?hits[0]:null,ranges:c.ranges};
 });
 if(candidates.some(o=>!o.hit))return 0;
 // Refuse to alter a changed building mesh with coincidentally similar range metadata.
 for(const {hit,ranges} of candidates){
  const pos=hit.geometry.attributes.position,index=hit.geometry.index.array;
  for(const [a,b] of ranges)for(let k=a*3;k<(b+1)*3;k++){
   const j=index[k],x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
   if(x<54.47||x>67.84||y<12.15||y>17.45||z<-77.78||z>-62.25)return 0;
  }
 }
 let removed=0;
 for(const {hit,ranges} of candidates){
  const g=hit.geometry,index=g.index.array;
  const count=ranges.reduce((n,[a,b])=>n+1+b-a,0),out=new index.constructor(index.length-count*3);
  let a=0,write=0;
  for(const [first,last] of ranges){
   const keep=index.subarray(a,first*3);out.set(keep,write);write+=keep.length;a=(last+1)*3;
  }
  out.set(index.subarray(a),write);g.setIndex(new T.BufferAttribute(out,1));removed+=count;hit.triangles-=count;
 }
 return removed;
}
const A='Navette AEGIS / référence taxi aérien';
export function mountHelixNavette(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / navette d’évacuation du quai';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,mountOrigin:HELIX_AEGIS_DOCK,
  configureMaterial:m=>{if(m.name.startsWith('verriere')){m.transparent=true;m.opacity=.44;m.alphaTest=0;m.depthWrite=false;m.forceSinglePass=true;m.side=T.DoubleSide;m.envMap=env;m.envMapIntensity=.85;}},
  assetURL:name=>new URL('./assets/m10/refit189/'+name+'.glb.gz?v=189',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&m.name.startsWith('acier')});
 const ready=kit.set(A,{standard:'aegis-aerotaxi-dubai',compact:'aegis-aerotaxi-dubai-compact',limit:975_000});
 return {ready,get replacing(){return !!kit.handle(A);},
  surface(metal){
   kit.handle(A)?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const src=m.name.startsWith('acier')?metal:null;
    if(!src)return;
    m.normalMap??=src.normalMap;m.roughnessMap??=src.roughnessMap;m.normalScale.set(m.name.includes('chauffe')?.25:.17,m.name.includes('chauffe')?.18:.14);m.needsUpdate=true;
   });
  },
  hide(){group.visible=false;},
  stats:()=>({kit:kit.stats()[A]??{loaded:false}}),
  dispose(){kit.dispose();group.removeFromParent();}
 };
}
