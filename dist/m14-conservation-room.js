import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';
export const OLD_CONSERVATION_FURNITURE='s14-data-0-furn';
export const CONSERVATION_ROOM=Object.freeze({x:-18.562,y:32,z:-50.72});
export const CONSERVATION_ASSETS=[new URL('./assets/m14/archive-conservation.pwm.gz',import.meta.url),new URL('./assets/m14/archive-conservation-compact.pwm.gz',import.meta.url)];
export function conservationCollisions(){
 const p=CONSERVATION_ROOM;
 const b=(id,x,z,hx,hz,height)=>({id:'m14-conservation-'+id,kind:'mobilier de conservation',x:p.x+x,z:p.z+z,hx,hz,y:p.y,height,navPad:.07});
 return [...[-1,1].flatMap(q=>[-1.52,.83].map((x,i)=>b('shelf-'+q+'-'+i,x,q*2.37,1.145,.466,3.08))),
  b('flat-files',2.92,0,.574,1.249,1.58)];
}
export function attachM14Conservation(T,parent,{compact=false,fetchImpl=globalThis.fetch,photoKit=null,canvasFactory=()=>globalThis.document?.createElement('canvas')}={}){
 const root=new T.Group();root.name='M14 / conservation des Archives';root.position.set(CONSERVATION_ROOM.x,CONSERVATION_ROOM.y,CONSERVATION_ROOM.z);parent.add(root);
 const make=(color,emissive,roughness=.54,metalness=.31)=>new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:.37});
 const palette={dark:make(0x28343d,0x39464d),steel:make(0x778893,0x697f89),tan:make(0xbc9d74,0x836948,.84,.03),paper:make(0xe4ddca,0x9b9b84,.90,.02),slate:make(0x536673,0x364b59,.67,.24)};
 const mesh=(g,m)=>{const o=new T.Mesh(g,m);o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);return o;};
 const fallback=conservationCollisions().map(p=>{
  const o=mesh(new T.BoxGeometry(p.hx*2,p.height,p.hz*2),palette.slate);o.position.set(p.x-CONSERVATION_ROOM.x,p.height/2,p.z-CONSERVATION_ROOM.z);return o;
 });
 const shadows=createContactShadows(T,root,fallback.length,{opacity:.60,rectangular:true});
 shadows.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shadows.update(conservationCollisions().map(p=>({x:p.x-CONSERVATION_ROOM.x,z:p.z-CONSERVATION_ROOM.z,y:.022,w:p.hx*2+.18,d:p.hz*2+.19})));});
 const tags=[];let mode='loading',triangles=0,bytes=0,draws=0,disposed=false;
 function addLabel(z,label){
  const c=canvasFactory();if(!c)return;
  c.width=320;c.height=100;const ctx=c.getContext('2d');if(!ctx)return;
  ctx.fillStyle='#21313a';ctx.fillRect(0,0,320,100);
  ctx.fillStyle='#dfcfb4';ctx.font='bold 30px monospace';ctx.fillText(label,18,44,284);
  ctx.font='600 19px monospace';ctx.fillText('RÉSERVE / 14',18,78,284);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});
  const o=mesh(new T.PlaneGeometry(.496,.165),m);o.position.set(-2.755,2.38,z);o.rotation.y=-Math.PI/2;
  tags.push({texture,m});
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(CONSERVATION_ASSETS[+compact],{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Conservation indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>(compact?9500:18000)||packed.length>(compact?130000:240000)||model.primitives.length!==5||new Set(model.primitives.map(a=>a.material)).size!==5||model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Conservation hors budget');
   }
   await photoKit?.ready;
   if(disposed){for(const p of model.primitives)p.geometry.dispose();return false;}
   if(model.primitives.some(p=>p.material==='steel'&&p.geometry.attributes.uv))photoKit?.bind(palette.steel,'metal');
   for(const p of model.primitives)mesh(p.geometry,palette[p.material]).name='Conservation / '+p.material;
   addLabel(-2.37,'FONDS A');addLabel(2.37,'FONDS B');
   for(const o of fallback){o.geometry.dispose();o.removeFromParent();}
   triangles=model.triangles;bytes=packed.length;draws=model.primitives.length+tags.length;mode='blender';return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,stats:()=>({mode,triangles,bytes,draws}),dispose(){if(disposed)return;disposed=true;unwatch();shadows.dispose();for(const o of root.children)o.geometry?.dispose();for(const m of Object.values(palette))m.dispose();for(const d of tags){d.texture.dispose();d.m.dispose();}root.removeFromParent();}};
}
