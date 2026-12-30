import {V103_ARCH,setV103ArchitectureEnabled,v103ArchitectureCollisions} from './m15-v103-architecture-spec.js';
import {gunzipSync} from './vendor/fflate.module.js';
const URL_ASSET=new URL('./assets/m15-memoire/n15-connected-architecture-v103.glb.gz?v=103',import.meta.url);
// The actual Blender walls replace hidden native reference meshes. The
// fallback is the new split structure, never the former obstructing wall.
export function mountV103Architecture(T,{root,mats,compact=false,light,surfaceReady}){
 const group=new T.Group();group.name='PINK / Architecture connectée V103';root.add(group);
 const fallback=new T.Group();fallback.name='PINK V103 / secours parois réellement ouvertes';group.add(fallback);
 const fallbackG=new Set(),ownedG=new Set(),ownedM=new Set(),local=[];let disposed=false,loaded=false,count=0;
 const ctrl=new AbortController();setV103ArchitectureEnabled(false);
 function box(x,y,z,w,h,d){
  const g=new T.BoxGeometry(w,h,d);fallbackG.add(g);const o=new T.Mesh(g,mats.concrete);o.name='V103 secours';o.position.set(x,y,z);o.userData.m15OwnedGeometry=true;fallback.add(o);
 }
 for(const p of V103_ARCH.openings){
  const side=(p.width-p.gap)/2;
  for(const q of [-1,1])box(p.x+q*(p.gap/2+side/2),p.y+p.height/2,p.z,side,p.height,p.depth);
  box(p.x,p.y+p.clearHeight+(p.height-p.clearHeight)/2,p.z,p.gap,p.height-p.clearHeight,p.depth);
  light?.(p.x,p.y+p.clearHeight-.18,p.z,p.sector==='archives'||p.sector==='destruct'?0xffdca8:0xb5e7ff,8,7.5);
 }
 const ready=(async()=>{
  try{
   const r=await fetch(URL_ASSET,{signal:ctrl.signal});if(!r.ok)throw Error('V103 architecture '+r.status);
   const b=gunzipSync(new Uint8Array(await r.arrayBuffer()));const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),new URL('./assets/m15-memoire/',import.meta.url).href);
   scene.updateMatrixWorld(true);await surfaceReady;if(disposed){scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});return;}
   const batches=new Map(),pool=new Map(),aliases=new WeakMap();
   scene.traverse(o=>{
    if(!o.isMesh)return;const prefix=o.name.split('__')[0];if(!batches.has(prefix))batches.set(prefix,new T.Group());
    const m=o.material;let shared=aliases.get(m)||pool.get(m.name);
    if(!shared){shared=m;pool.set(m.name,m);ownedM.add(m);
     const surface=m.name==='V103_concrete'?mats.concrete:/V103_(?:steel|dark)/.test(m.name)?mats.dark:null;
     if(surface?.map){m.map=surface.map;m.normalMap=surface.normalMap||null;m.roughnessMap=surface.roughnessMap||null;m.normalScale?.set(compact?.24:.36,compact?.24:.36);m.roughness=1;m.needsUpdate=true;}
    }else if(!aliases.has(m)&&m!==shared)m.dispose();
    aliases.set(m,shared);const clone=o.clone();clone.material=shared;clone.userData.m15OwnedGeometry=true;clone.userData.noCeilingCollision=false;clone.castShadow=!compact;clone.receiveShadow=true;clone.matrixAutoUpdate=false;clone.matrix.copy(o.matrixWorld);batches.get(prefix).add(clone);ownedG.add(clone.geometry);count++;
   });
   const expected=[...V103_ARCH.openings.map(p=>'Portal'+p.n),...V103_ARCH.spines.map(p=>'Spine'+p.n),'UpperDeck'];
   for(const name of expected)if(!batches.get(name)?.children.length)throw Error('Missing Blender structure '+name);
   for(const p of V103_ARCH.openings){const g=batches.get('Portal'+p.n);g.name=p.id;group.add(g);local.push({g,x:p.x,z:p.z,r:48});}
   for(const p of V103_ARCH.spines){const g=batches.get('Spine'+p.n);g.name=p.id;group.add(g);local.push({g,x:p.x,z:(p.z0+p.z1)/2,r:48});}
   const upper=batches.get('UpperDeck');upper.name='B2 / étage technique praticable';group.add(upper);local.push({g:upper,x:-94,z:-22,r:52});
   fallback.removeFromParent();for(const g of fallbackG)g.dispose();fallbackG.clear();loaded=true;setV103ArchitectureEnabled(true);
  }catch(e){if(!disposed)console.warn('N15 / architecture V103 — parois ouvertes de secours; étage désactivé',e.message);}
 })();
 return {ready,update(p){if(!compact||!p)return;for(const o of local)o.g.visible=Math.hypot(p.x-o.x,p.z-o.z)<o.r+(o.g.visible?8:0);},stats:()=>({loaded,meshes:count,materials:ownedM.size,upperColliders:v103ArchitectureCollisions().length,openings:V103_ARCH.openings.length}),dispose(){if(disposed)return;disposed=true;ctrl.abort();setV103ArchitectureEnabled(false);group.removeFromParent();for(const g of fallbackG)g.dispose();for(const g of ownedG)g.dispose();for(const m of ownedM)m.dispose();}};
}
