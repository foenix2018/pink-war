import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
const A='HELIX / hall d’accueil et salons';
const fixture=(kind,x,z,hx,hz,height)=>Object.freeze({kind:'helix-hall-'+kind,x,z,hx,hz,y:6,height,surface:kind==='assise'?'fabric':'metal'});
export const HELIX_HALL_FIXTURES=Object.freeze([-1,1].flatMap(s=>[
 fixture('assise',s*15.1,-21.45,1.77,.57,1.13),fixture('assise',s*15.1,-26,1.77,.57,1.13),
 fixture('table',s*15.1,-23.73,.95,.50,.54),fixture('ecran',s*13.7,-32.62,2.52,.68,2.25),
 fixture('rangement',s*18.72,-29,.5,1.31,1.0)
]));
export const isHelixHallFixture=c=>c.kind.startsWith('helix-hall-');
export function attachHelixHall(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / hall meublé en Blender';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit192/'+name+'.glb.gz?v=192',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&/acier|mineral|textile/.test(m.name)});
 // Photograph of woven denim; same blue pigment and UVs as the existing GLB.
 const owned=new Set();let disposed=false;
 const textile={materials:0,textures:0,failed:0};
 const ready=kit.set(A,{standard:'hall-reception-helix',compact:'hall-reception-helix-compact',limit:1_300_000}).then(async()=>{
  if(disposed||!kit.handle(A))return;
  const targets=new Set();kit.handle(A).root.traverse(o=>{
   if(o.geometry?.attributes.uv&&o.material?.name==='textile acier bleute')targets.add(o.material);
  });
  if(!targets.size)return;const loader=new T.TextureLoader();
  const load=(file,srgb)=>loader.loadAsync(new URL('./assets/m10/hf/'+file,import.meta.url).href).then(t=>{
   if(disposed){t.dispose();return null;}
   t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
   t.repeat.setScalar(4);t.anisotropy=low?2:4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
   t.flipY=false;t.needsUpdate=true;owned.add(t);return t;
  }).catch(()=>{textile.failed++;return null;});
  const [map,normal]=await Promise.all([load('upholstery_diff_256.jpg',true),load('upholstery_nor_gl_128.jpg',false)]);
  if(disposed)return;
  for(const m of targets){
   if(map){m.map=map;m.color.multiplyScalar(1/.7147774651660725);}
   if(normal){m.normalMap=normal;m.normalScale.set(.55,.55);}
   // Roughness remains the original matte textile value; no extra map.
   m.needsUpdate=true;
  }
  textile.materials=targets.size;textile.textures=owned.size;
 });
 return {ready,get replacing(){return !!kit.handle(A);},stats:()=>({kit:kit.stats()[A]??{loaded:false},textile:{...textile}}),
  surface(deck,metal){
   kit.handle(A)?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const floor=/mineral|dalle/.test(m.name);const src=floor?deck:m.name.startsWith('acier')?metal:null;if(!src)return;
    if(floor)m.map??=src.map;
    m.normalMap??=src.normalMap;m.roughnessMap??=src.roughnessMap;
    m.normalScale.set(.16,.15);m.needsUpdate=true;
   });
  },dispose(){disposed=true;kit.dispose();for(const t of owned)t.dispose();owned.clear();group.removeFromParent();}
 };
}
