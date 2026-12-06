export const M20_WORKSHOP=Object.freeze({
 'story-0-0':{kind:'fielddesk',plate:['JOURNAL DE GARDE',1.80,-.335,1.10]},
 'story-0-1':{kind:'bunk'},
 'story-1-0':{kind:'spool'},
 'story-1-2':{kind:'breaker',plate:['DISTRIBUTION LOCALE',2.77,.744,1.41]},
 'story-2-1':{kind:'battery',plate:['RÉSERVE / ÉNERGIE',2.08,.880,.95]},
 'story-4-1':{kind:'display',plate:['ARCHIVES FAMILIALES',2.67,.020,1.59]},
 'story-4-2':{kind:'bench'},
 'story-5-1':{kind:'bench'},
 'story-5-2':{kind:'fielddesk',plate:['JOURNAL DE GARDE',1.80,-.335,1.10]},
 'story-6-2':{kind:'spool'},
 'story-8-2':{kind:'battery',plate:['RÉSERVE / ÉNERGIE',2.08,.880,.95]},
 'story-0-2':{kind:'radio',plate:['FRÉQUENCE AEGIS',1.57,.628,1.35]},
 'story-1-1':{kind:'pump',plate:['CIRCUIT DE RETOUR',.33,1.016,1.50]},
 'story-2-2':{kind:'archive',plate:['ARCHIVE / PINK',2.68,.846,1.38]},
 'story-3-2':{kind:'memorydesk',plate:['SOUVENIRS / 04',1.98,.100,1.43]},
 'story-4-0':{kind:'archive',plate:['ARCHIVE / PINK',2.68,.846,1.38]},
 'story-5-0':{kind:'memorial',plate:['GABRIELLE / CARLA',2.65,-.269,2.4]},
 'story-6-1':{kind:'barricade'},
 'story-7-2':{kind:'breaker',plate:['DISTRIBUTION LOCALE',2.77,.744,1.41]},
 'story-8-0':{kind:'workbench',plate:['ATELIER / AUBE',2.46,-.744,1.66]},
});
export const M20_WORKSHOP_RADIUS=76;
export const workshopDistance=(eye,p)=>Math.hypot(eye.x-p.x,eye.z-p.z);

export function createM20Workshop(T,parent){
 const props=[],cached=new Map(),loadQueue=[];
 let disposed=false,loading=false;
 const fallbackMaterial=new T.MeshStandardMaterial({color:0x345360,roughness:.65,metalness:.22});
 // One shaped, shared shell for the distant LOD; not a separate texture or load.
 const outline=new T.Shape();
 [[-.50,.08],[-.40,0],[.40,0],[.50,.08],[.50,.86],[.37,1],[-.37,1],[-.50,.86]]
  .forEach(([x,y],i)=>i?outline.lineTo(x,y):outline.moveTo(x,y));
 outline.closePath();
 const shell=new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false});shell.translate(0,0,-.5);

 function add(p){
  const spec=M20_WORKSHOP[p.id];if(!spec)return null;
  const root=new T.Group();root.name='M20 / Blender / '+p.id;
  root.position.set(p.x,p.y,p.z);parent.add(root);
  // Distant silhouette only; no new colliders or mission effects.
  const tall=spec.kind==='archive'||spec.kind==='breaker'||spec.kind==='memorial';
  const h=tall?p.h*.83:Math.min(p.h*.43,1.22);
  const placeholder=new T.Mesh(shell,fallbackMaterial);
  placeholder.scale.set(p.w*.78,h,p.d*.55);root.add(placeholder);placeholder.receiveShadow=true;
  props.push({p,spec,root,placeholder,state:'idle'});return spec;
 }
 async function model(kind){
  const path=new URL('./assets/m20-workshop/'+kind+'.glb.gz',import.meta.url);
  const [res,{GLTFLoader}]=await Promise.all([fetch(path),import('./vendor/s19-gltf-loader.js')]);
  if(!res.ok)throw Error('Équipement N20 : '+res.status);
  const raw=await res.arrayBuffer(),bytes=new Uint8Array(raw);
  const buf=bytes[0]===0x1f&&bytes[1]===0x8b
   ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
   :raw;
  const result=await new GLTFLoader().parseAsync(buf,new URL('.',path).href);
  result.scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
  return result.scene;
 }
 function pump(){
  if(loading||disposed||!loadQueue.length)return;
  loading=true;
  const piece=loadQueue.shift(),key=piece.spec.kind;
  let task=cached.get(key);
  if(!task){task=model(key);cached.set(key,task);}
  task.then(source=>{
   if(disposed)return;
   piece.placeholder.removeFromParent();
   piece.root.add(source.clone(true));piece.state='ready';
  }).catch(()=>{piece.state='fallback';}).finally(()=>{loading=false;pump();});
 }
 return {
  add,
  update(camera){
   if(!camera?.position)return;
   const near=props.filter(s=>s.state==='idle'&&workshopDistance(camera.position,s.p)<M20_WORKSHOP_RADIUS)
    .sort((a,b)=>workshopDistance(camera.position,a.p)-workshopDistance(camera.position,b.p));
   for(const p of near){p.state='queued';loadQueue.push(p);}
   pump();
  },
  stats:()=>Object.fromEntries(props.map(s=>[s.p.id,s.state])),
  dispose(){
   disposed=true;
   for(const p of props)p.root.removeFromParent();
   shell.dispose();fallbackMaterial.dispose();
   const disposeModel=scene=>{const materials=new Set();scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();materials.add(o.material);}});for(const m of materials)m.dispose();};
   for(const p of cached.values())p.then(disposeModel).catch(()=>{});
  },
 };
}
