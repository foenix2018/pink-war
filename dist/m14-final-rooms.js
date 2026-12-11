import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';

// Local axis +Z follows the face of the furniture, not a campaign route.
const set=(key,old,x,y,z,yaw,parts)=>Object.freeze({key,old,x,y,z,yaw,parts,asset:new URL('./assets/m14/final-'+key+'.pwm.gz',import.meta.url)});
export const M14_FINAL_ROOMS=[
 set('index','s14-data-1-furn',-35.32,32,-44.33,Math.PI,[...[-1.17,1.17].flatMap(x=>[[x,0,.93,.462,.94],[x,1.095,.28,.266,1.07]]),...[-1.64,0,1.64].map(x=>[x,-1.03,.72,.298,1.335])]),
 set('register','s14-admin-0-furn',-114.68,20,10.12,Math.PI/2,[[0,.35,1.51,.462,.94],[.55,-.84,.28,.266,1.07],...[-1.27,0,1.27].map(x=>[x,-1.415,.607,.373,1.55])]),
 set('screening','s14-access-0-furn',-116.30,8,67.284,Math.PI/2,[[0,0,1.065,.462,.94],[.36,-.96,.28,.266,1.07],...[-.88,0,.88].map(x=>[x,-1.436,.425,.343,1.55])]),
 set('aid','s14-arena-0-furn',94.23,56,-66.05,0,[[-.642,0,.478,1.025,1.05],[.807,-.66,.541,.35,1.46]]),
 set('evac','s14-evac-0-furn',84.04,8,103.66,Math.PI/2,[...[-1.07,.3,1.55].map(x=>[x,-.516,.56,.342,1.24]),[.248,1.208,.563,.46,1.01]]),
];
export const replacesM14Furniture=id=>M14_FINAL_ROOMS.some(r=>r.old===id);

function roomColliders(s){
 const co=Math.round(Math.cos(s.yaw)),si=Math.round(Math.sin(s.yaw));
 return s.parts.map(([u,v,hu,hv,height],i)=>({id:'m14-final-'+s.key+'-'+i,kind:'mobilier sectoriel',x:s.x+u*co+v*si,z:s.z-u*si+v*co,hx:Math.abs(hu*co)+Math.abs(hv*si),hz:Math.abs(hu*si)+Math.abs(hv*co),y:s.y,height,navPad:.07}));
}
export const m14FinalRoomCollisions=()=>M14_FINAL_ROOMS.flatMap(roomColliders);
export function attachM14FinalRooms(T,parent,{fetchImpl=globalThis.fetch}={}){
 const root=new T.Group();root.name='M14 / programme des annexes';parent.add(root);
 const make=(color,emissive,roughness=.54,metalness=.31)=>new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:.39});
 const palette={dark:make(0x293740,0x354752),steel:make(0x7d919e,0x748591),tan:make(0xba9c72,0x897154,.88,.04),paper:make(0xdcd6c7,0x9b9b84,.88,.02),slate:make(0x526677,0x374b56)};
 const add=(g,m,p)=>{const o=new T.Mesh(g,m);o.receiveShadow=true;o.userData.noWorldShadow=true;p.add(o);return o;};
 const shadows=createContactShadows(T,root,32,{opacity:.58,rectangular:true});
 shadows.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shadows.update(m14FinalRoomCollisions().map(p=>({x:p.x,z:p.z,y:p.y+.021,w:p.hx*2+.13,d:p.hz*2+.14})));});
 let disposed=false;
 const states=Object.fromEntries(M14_FINAL_ROOMS.map(s=>[s.key,{mode:'loading',triangles:0,bytes:0}]));
 const ready=Promise.all(M14_FINAL_ROOMS.map(async s=>{
  const g=new T.Group();g.name='Annexe / '+s.key;g.position.set(s.x,s.y,s.z);g.rotation.y=s.yaw;root.add(g);
  const fallback=s.parts.map(([u,v,hu,hv,h])=>{const o=add(new T.BoxGeometry(hu*2,h,hv*2),palette.slate,g);o.position.set(u,h/2,v);return o;});
  try{
   const r=await fetchImpl(s.asset,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Annexe indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>4200||packed.length>50000||model.primitives.length<3||model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Annexe hors budget');
   }
   for(const p of model.primitives)add(p.geometry,palette[p.material],g);
   for(const o of fallback){o.geometry.dispose();o.removeFromParent();}
   states[s.key]={mode:'blender',triangles:model.triangles,bytes:packed.length};return true;
  }catch{if(!disposed)states[s.key].mode='native';return false;}
 }));
 return {ready,stats:()=>states,dispose(){if(disposed)return;disposed=true;unwatch();shadows.dispose();root.traverse(o=>o.geometry?.dispose());for(const m of Object.values(palette))m.dispose();root.removeFromParent();}};
}
