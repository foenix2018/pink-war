/* Chapitre 15 uniquement. Materiaux photographies CC0, memes metres; aucune modification de route ni de lumiere dynamique. */
const DIR=new URL('./assets/m15-origine/',import.meta.url),owners=new WeakMap();
export const stationR2For=scene=>owners.get(scene);
export function createStationR2(T,scene,{compact=false}={}){
 const maps=new Map(),sets=new Map(),owned=new Set(),pending=[],failures=[],clones=new Map();let stopped=false;
 const loader=new T.TextureLoader();
 function get(k){
  if(sets.has(k))return sets.get(k);
  const props=['c','n','orm'],j=Promise.all(props.map(ch=>loader.loadAsync(new URL('r2-'+k+'-'+ch+(compact?'-compact':'')+'.webp',DIR).href).then(t=>{
   if(stopped){t.dispose();return null;}t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=ch==='c'?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=compact?2:4;owned.add(t);return t;
  }).catch(()=>null))).then(([map,normalMap,orm])=>{if(!map||!normalMap||!orm){failures.push(k);return null;}maps.set(k,{map,normalMap,roughnessMap:orm,metalnessMap:orm});return maps.get(k);});
  sets.set(k,j);pending.push(j);return j;
 }
 function bind(m,k,{metalness=1,roughness=1,normal=.7,color=0xffffff,env=.18}={}){
  if(!m)return;let r= get(k).then(set=>{if(stopped||!set)return false;Object.assign(m,set,{metalness,roughness,envMapIntensity:env});m.color.setHex(color);m.normalScale.set(normal,normal);m.needsUpdate=true;return true;});pending.push(r);
 }
 function floor(r,id){
  const k=id==='archives'?'floor-archives':id==='lab'||id==='pods'||id==='laboratoire-bleu'?'floor-lab':'floor-steel';
  for(const o of r?.group?.children||[]){
   if(!o.material?.name?.includes('inox gris microbrossé'))continue;
   if(!clones.has(k)){
    const c=o.material.clone();c.name='N15 / '+k;c.envMap=null;c.color.setHex(0xa6a6a6);c.roughness=.92;c.metalness=.025;c.envMapIntensity=.10;clones.set(k,c);
    bind(c,k,{normal:k==='floor-steel'?.74:.70,metalness:k==='floor-steel'?.64:0,roughness:1,color:0xffffff,env:.12});
   }
   o.material=clones.get(k);
  }
  return r;
 }
 const api={bind,floor,stats:()=>({ready:[...maps.keys()],failed:[...failures],floorMaterials:clones.size,textureCount:owned.size}),ready:()=>Promise.all(pending),dispose(){if(stopped)return;stopped=true;for(const t of owned)t.dispose();for(const m of clones.values())m.dispose();owners.delete(scene);}};
 owners.set(scene,api);return api;
}
