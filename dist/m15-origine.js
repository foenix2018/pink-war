/* N15 / Les quatre enfants. Authored Blender shells & alpine service equipment.
 * Native art stays visible until BOTH textures and replacement geometry are ready; never replace gameplay objects. */
import {PACKETS} from './m15-origine-index.js';
const DIR=new URL('./assets/m15-origine/',import.meta.url);
const V103_ART=new Set(["lab-suite-0", "lab-suite-1", "lab-suite-2", "archives-suite-0", "archives-suite-1", "archives-suite-2", "archives-suite-3", "pods-suite-0", "pods-suite-1", "data-suite-0", "data-suite-1", "data-suite-2", "data-suite-3", "destruct-suite-0", "destruct-suite-1", "destruct-suite-2", "destruct-suite-3"]);
const V100_ART=new Set(["access","archives-suite-0","archives-suite-1","archives-suite-2","archives-suite-3","arena","data-suite-0","data-suite-1","data-suite-2","data-suite-3","destruct-suite-0","destruct-suite-1","destruct-suite-2","destruct-suite-3","lab-suite-0","lab-suite-1","lab-suite-2","lab-suite-3","pods-suite-0","pods-suite-1","roc-0-c","roc-0","roc-1-c","roc-1","roc-2-c","roc-2","security"]);
export function unpackStation(a,T){
 const d=new DataView(a.buffer,a.byteOffset,a.byteLength);if(a.length<40||d.getUint32(0,true)!==0x4d353150)throw Error('Paquet N15 invalide');
 const n=d.getUint32(4,true),l=d.getUint32(8,true),step=d.getUint32(12,true);
 if(!n||l%3||(step!==2&&step!==4)||40+n*16+l*step!==a.length)throw Error('Paquet N15 incomplet');
 const pos=new Float32Array(n*3),normal=new Int8Array(n*3),col=new Uint8Array(n*3),uv=new Uint16Array(n*2),idx=step===2?new Uint16Array(l):new Uint32Array(l);
 const lo=[0,1,2].map(j=>d.getFloat32(16+j*4,true)),s=[0,1,2].map(j=>d.getFloat32(28+j*4,true));
 for(let b=40,i=0;i<n;i++,b+=16){
  for(let j=0;j<3;j++){pos[i*3+j]=lo[j]+s[j]*d.getUint16(b+2*j,true)/65535;normal[i*3+j]=d.getInt8(b+6+j);col[i*3+j]=d.getUint8(b+9+j);}
  uv[2*i]=d.getUint16(b+12,true);uv[2*i+1]=d.getUint16(b+14,true);
 }
 for(let i=0,b=40+n*16;i<l;i++,b+=step)idx[i]=step===2?d.getUint16(b,true):d.getUint32(b,true);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(normal,3,true));g.setAttribute('color',new T.BufferAttribute(col,3,true));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function attachOrigine(T,root,{compact=false,distanceCull=false}={}){
 const group=new T.Group();group.name='M15 / Massif PINK, atelier Blender';root.add(group);
 const mat=new T.MeshStandardMaterial({name:'M15 / émail, béton, tôlerie, matières du massif',color:0xffffff,roughness:1,metalness:1,vertexColors:true,emissive:0xffffff,emissiveIntensity:.39});
 const maps=[],fallback=new Map(),rocks=new Map(),loaded=new Map(),pending=new Set(),queue=[],errors=new Map(),controller=new AbortController();let viewPos=null;const roomMeshes=new Map();let alive=true,atlasOK=false,active=0,grid='',bytes=0,swap=0,waiters=[];
 const setVisible=(id,o)=>{if(!distanceCull||!viewPos||!(/-suite-|^plenum-/.test(id)))return;const a=PACKETS.find(p=>p[0]===id);if(!a)return;const d=Math.hypot(Math.max(a[1]-viewPos.x,0,viewPos.x-a[3]),Math.max(a[2]-viewPos.z,0,viewPos.z-a[4]));o.visible=d<=(o.visible?86:76);};
 const tag=(id,o)=>{if(!id)return;const m=id.startsWith('roc-')?rocks:fallback;if(!m.has(id))m.set(id,[]);m.get(id).push(o);};
 const loader=new T.TextureLoader();
 const mapReady=Promise.all([['albedo',['map']],['normal',['normalMap']],['orm',['roughnessMap','metalnessMap']],['emit',['emissiveMap']]].map(([name,props])=>new Promise((resolve,reject)=>{
  const t=loader.load(new URL(name+(compact&&name!=='emit'?'-compact':'')+'.webp',DIR).href,resolve,undefined,reject);t.colorSpace=(name==='albedo'||name==='emit')?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=compact?2:4;if(name==='emit'){t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;}for(const p of props)mat[p]=t;maps.push(t);
 }))).then(()=>{atlasOK=true;return true},e=>{errors.set('atlas',String(e));return false;});mat.normalScale.set(.74,.74);
 function notify(){if(!active&&!queue.length){for(const r of waiters)r();waiters=[];}}
 async function item(id){pending.add(id);active++;
  try{const r=await fetch(new URL(id+'.m15.gz'+(V103_ART.has(id)?'?v=103-architecture':V100_ART.has(id)?'?v=100-blender':''),DIR),{signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status);const raw=new Uint8Array(await r.arrayBuffer());let src=raw;
   if(raw[0]===31&&raw[1]===139){if(typeof DecompressionStream!=='undefined')src=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());else src=(await import('./vendor/fflate.module.js')).gunzipSync(raw);}
   if(!(await mapReady)||!alive)return;
   const g=unpackStation(src,T);loaded.set(id,g);bytes+=raw.length;
   if(id.startsWith('roc-')){for(const o of rocks.get(id)||[]){o.geometry=g;o.computeBoundingSphere();}return;}
   const o=new T.Mesh(g,mat);o.name='Massif PINK / '+id;o.receiveShadow=true;o.castShadow=!compact;o.updateMatrix();o.matrixAutoUpdate=false;group.add(o);roomMeshes.set(id,o);setVisible(id,o);
   for(const old of fallback.get(id)||[]){old.removeFromParent();if(old.isInstancedMesh)old.dispose?.();else if(old.userData.m15OwnedGeometry)old.geometry.dispose();swap++;}fallback.delete(id);
  }catch(e){if(alive)errors.set(id,String(e));}finally{active--;pending.delete(id);pump();}
 }
 function pump(){if(!alive)return;while(active<2&&queue.length){const id=queue.shift();if(errors.has('atlas'))continue;if(!loaded.has(id)&&!errors.has(id)&&!pending.has(id))void item(id);}notify();}
 function update(p){
  if(!p||!alive||errors.has('atlas'))return;const g=Math.floor(p.x/9)+','+Math.floor(p.z/9);if(g===grid)return;grid=g;viewPos={x:p.x,z:p.z};for(const [id,o] of roomMeshes)setVisible(id,o);
  const near=PACKETS.filter(s=>!s[0].startsWith('roc-')).map(([id,a,b,c,d])=>[id,Math.hypot(Math.max(a-p.x,0,p.x-c),Math.max(b-p.z,0,p.z-d))]).filter(t=>t[1]<=70).sort((a,b)=>a[1]-b[1]);
  queue.length=0;for(const id of [...near.slice(0,2).map(s=>s[0]),...[0,1,2].map(n=>'roc-'+n+(compact?'-c':'')),...near.slice(2).map(s=>s[0])])if(!loaded.has(id)&&!pending.has(id)&&!errors.has(id))queue.push(id);pump();
 }
 function idle(){return !active&&!queue.length?Promise.resolve():new Promise(r=>waiters.push(r));}
 function dispose(){alive=false;controller.abort();queue.length=0;group.removeFromParent();roomMeshes.clear();for(const g of loaded.values())g.dispose();for(const t of maps)t.dispose();mat.dispose();for(const r of waiters)r();waiters=[];}
 return {tag,update,idle,dispose,stats:()=>({ready:[...loaded.keys()],atlasOK,bytes,substituted:swap,distanceCulled:distanceCull?[...roomMeshes.values()].filter(o=>!o.visible).length:0,active,pending:queue.length,errors:Object.fromEntries(errors)})};
}
