import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {hardwareDisplay} from './hardware-display.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';

export const ARCHIVE_POST_ASSET=new URL('./assets/m13/archive-poste.pwm.gz',import.meta.url);
const TYPES={'archive-console':'desk','archive-ups':'ups'};
export const isM13ArchivePost=id=>Object.hasOwn(TYPES,id);
export function createM13ArchivePost(T,parent,mats,fixtures,{fetchImpl=globalThis.fetch,light}={}){
 const group=new T.Group();group.name='M13 / mobilier du poste de consultation';parent.add(group);
 const sites=Object.fromEntries(fixtures.filter(p=>isM13ArchivePost(p.id)).map(p=>[TYPES[p.id],p]));
 if(!sites.desk||!sites.ups)return {ready:Promise.resolve(false),stats:()=>({mode:'absent'}),dispose:()=>group.removeFromParent()};
 const palette={dark:mats.dark.clone(),metal:mats.steel.clone(),
  shell:new T.MeshStandardMaterial({color:0x5c737c,roughness:.72,metalness:.27,roughnessMap:mats.steel.roughnessMap}),
  blue:new T.MeshStandardMaterial({color:0x426b86,roughness:.51,emissive:0x365e8c,emissiveIntensity:.39}),
  amber:new T.MeshStandardMaterial({color:0xbf9152,roughness:.6,emissive:0xbb7d2f,emissiveIntensity:.61}),
  paper:new T.MeshStandardMaterial({color:0xc2b59b,roughness:.94})};
 palette.dark.color.setHex(0x5c6974);palette.metal.color.setHex(0x8597a5);palette.metal.roughness=.76;
 const map=hardwareDisplay(T,'pinkArchive');
 palette.screen=new T.MeshBasicMaterial({map,color:map?0xffffff:0x346281,toneMapped:false});
 const shade=createContactShadows(T,group,2,{rectangular:true,opacity:.58,name:'Ombres douces / poste de consultation'});
 shade.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shade.update(Object.values(sites).map(s=>({x:s.x,y:s.y+.024,z:s.z,w:s.w*1.14,d:s.d*1.24})));});
 function make(g,key,kind,x=0,y=0,z=0){
  const at=sites[kind],o=new T.Mesh(g,palette[key]);o.rotation.y=Math.PI;o.position.set(at.x-x,at.y+y,at.z-z);
  o.name=kind+' / '+key;o.userData.noWorldShadow=true;o.receiveShadow=true;group.add(o);return o;
 }
 const temporary=[
  make(new T.BoxGeometry(2.62,.105,1.22),'metal','desk',0,.76),
  ...[-1.08,1.08].map(x=>make(new T.BoxGeometry(.172,.70,.90),'dark','desk',x,.35)),
  make(new T.BoxGeometry(2.42,2.18,1.49),'dark','ups',0,1.094)
 ];
 let mode='loading',triangles=0,bytes=0,disposed=false,screenglow;
 function remove(o){o.removeFromParent();o.geometry.dispose();}
 const ready=(async()=>{
  try{
   const r=await fetchImpl(ARCHIVE_POST_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Mobilier des archives indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),p=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(p.triangles<=0||p.triangles>2700||p.primitives.length!==10||new Set(p.primitives.map(a=>a.material)).size!==10||p.primitives.some(a=>{const [k,m]=a.material.split('-');return !sites[k]||!Object.hasOwn(palette,m)||m==='screen';})){
    for(const a of p.primitives)a.geometry.dispose();throw Error('Mobilier des archives hors budget');
   }
   for(const {geometry,material} of p.primitives){const [kind,part]=material.split('-');make(geometry,part,kind);}
   make(new T.PlaneGeometry(.675,.249),'screen','desk',-.35,1.064,-.127);
   const s=sites.desk;screenglow=light?.(s.x+.35,s.y+1.36,s.z-.35,0x93d8ff,3.8,2.7);
   for(const o of temporary)remove(o);
   mode='blender';triangles=p.triangles+2;bytes=packed.byteLength;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,stats:()=>({mode,triangles,bytes,batches:group.children.length-1,shadows:shade.mesh.count}),dispose(){
  if(disposed)return;disposed=true;if(screenglow)screenglow.intensity=0;unwatch();shade.dispose();for(const o of [...group.children])remove(o);
  for(const m of Object.values(palette))m.dispose();group.removeFromParent();
 }};
}
