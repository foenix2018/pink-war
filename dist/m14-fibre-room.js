import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';
export const OLD_FIBRE_FURNITURE='s14-locks-0-furn';
export const FIBRE_ROOM=Object.freeze({x:-23.48,y:44,z:-112.464,yaw:Math.PI});
export const FIBRE_ASSETS=[new URL('./assets/m14/fibre-distribution.pwm.gz',import.meta.url),new URL('./assets/m14/fibre-distribution-compact.pwm.gz',import.meta.url)];
export const FIBRE_CHANNELS=['A','B','C'];
export function fibreRoomCollisions(){
 const p=FIBRE_ROOM;
 const b=(id,x,z,hx,hz,height)=>({id:'m14-fibre-'+id,kind:'mobilier fibre',x:p.x-x,z:p.z-z,hx,hz,y:p.y,height,navPad:.07});
 return [...[-1.66,0,1.66].map((x,i)=>b('bay-'+i,x,0,.675,.566,2.77)),b('service',2.92,2.45,.53,1.01,1.04)];
}
export function attachM14Fibre(T,parent,{compact=false,fetchImpl=globalThis.fetch,photoKit=null,canvasFactory=()=>globalThis.document?.createElement('canvas')}={}){
 const root=new T.Group();root.name='M14 / distribution optique';root.position.set(FIBRE_ROOM.x,FIBRE_ROOM.y,FIBRE_ROOM.z);root.rotation.y=Math.PI;parent.add(root);
 const make=(color,emissive,roughness=.53)=>new T.MeshStandardMaterial({color,roughness,metalness:.37,emissive,emissiveIntensity:.34});
 const palette={dark:make(0x243241,0x405362),steel:make(0x81999f,0x657785),cable:make(0x202c3b,0x142a37,.73),red:make(0xb26269,0x8c3f49),blue:make(0x4389b3,0x376689),amber:make(0xb78a58,0x8e6e45)};
 const mesh=(g,m)=>{const o=new T.Mesh(g,m);o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);return o;};
 const fallback=fibreRoomCollisions().map(p=>{
  const o=mesh(new T.BoxGeometry(p.hx*2,p.height,p.hz*2),palette.dark);o.position.set(FIBRE_ROOM.x-p.x,p.height/2,FIBRE_ROOM.z-p.z);return o;
 });
 const shadows=createContactShadows(T,root,4,{opacity:.64,rectangular:true});
 shadows.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shadows.update(fibreRoomCollisions().map(p=>({x:FIBRE_ROOM.x-p.x,z:FIBRE_ROOM.z-p.z,y:.022,w:p.hx*2+.18,d:p.hz*2+.19})));});
 const tags=[],state=[false,false,false];let mode='loading',triangles=0,bytes=0,draws=0,disposed=false;
 function updateLabel(i){
  const d=tags[i];if(!d)return;
  const {ctx,texture}=d;ctx.fillStyle='#111f28';ctx.fillRect(0,0,384,76);
  ctx.font='bold 30px monospace';ctx.fillStyle='#d0e5ef';ctx.fillText('FIBRES / '+FIBRE_CHANNELS[i],12,49);
  ctx.font='bold 22px monospace';ctx.fillStyle=state[i]?'#ffcd85':'#8adcff';ctx.fillText(state[i]?'ISOLÉ':'RELIÉ',271,48);texture.needsUpdate=true;
 }
 function addLabel(i){
  const c=canvasFactory();if(!c)return;
  c.width=384;c.height=76;const ctx=c.getContext('2d');if(!ctx)return;
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});
  const o=mesh(new T.PlaneGeometry(.755,.151),m);o.position.set([-1.66,0,1.66][i],2.628,.436);
  tags[i]={ctx,texture,m};updateLabel(i);
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(FIBRE_ASSETS[compact?1:0],{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Répartiteur absent');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>(compact?8500:11200)||packed.length>(compact?113000:140000)||model.primitives.length!==6||new Set(model.primitives.map(a=>a.material)).size!==6||model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Répartiteur hors budget');
   }
   await photoKit?.ready;
   if(disposed){for(const p of model.primitives)p.geometry.dispose();return false;}
   if(model.primitives.some(p=>p.material==='steel'&&p.geometry.attributes.uv))photoKit?.bind(palette.steel,'metal');
   for(const p of model.primitives)mesh(p.geometry,palette[p.material]);
   for(let i=0;i<3;i++)addLabel(i);
   for(const o of fallback){o.geometry.dispose();o.removeFromParent();}
   triangles=model.triangles;bytes=packed.length;draws=model.primitives.length+tags.length;mode='blender';return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,setChannel(id,done){const i=FIBRE_CHANNELS.indexOf(id);if(i<0||state[i]===done)return;state[i]=done;updateLabel(i);},
  stats:()=>({mode,triangles,bytes,draws,channels:Object.fromEntries(FIBRE_CHANNELS.map((k,i)=>[k,state[i]?'isolé':'relié']))}),
  dispose(){if(disposed)return;disposed=true;unwatch();shadows.dispose();for(const o of root.children)o.geometry?.dispose();for(const m of Object.values(palette))m.dispose();for(const d of tags){d?.texture.dispose();d?.m.dispose();}root.removeFromParent();}
 };
}
