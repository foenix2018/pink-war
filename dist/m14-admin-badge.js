import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';
import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const BADGE_ASSET=new URL('./assets/m14/admin-badge.pwm.gz',import.meta.url);
export function badgeDeskCollisions(s){
 const a=Math.sin(s.yaw),b=Math.cos(s.yaw);
 const part=(name,u,v,w,d,y,height)=>({id:'m14-console-badge'+name,kind:'poste des habilitations',
  x:s.x+u*b+v*a,z:s.z-u*a+v*b,y:s.y+y,hx:Math.abs(b)*w+Math.abs(a)*d,
  hz:Math.abs(a)*w+Math.abs(b)*d,height,navPad:.08});
 return [part('',0,0,1.25,.535,0,1.1),part('-screen',-.42,-.19,.446,.14,1.205,.563)];
}

export function createM14BadgeDesk(T,parent,mats,station,fallback,{fetchImpl=globalThis.fetch,canvasFactory=()=>globalThis.document?.createElement('canvas')}={}){
 const root=new T.Group();root.name='Objectif physique / habilitations';root.position.set(station.x,station.y,station.z);
 root.rotation.y=station.yaw;root.visible=false;parent.add(root);
 const shade=createContactShadows(T,root,3,{opacity:.78,name:'Ombres de contact / habilitations'});
 shade.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shade.update([
  {x:-.84,y:.022,z:0,w:.88,d:1.13},
  {x:.86,y:.022,z:-.06,w:1.05,d:1.28},
  {x:0,y:.020,z:-.12,w:2.81,d:1.50},
 ]);});
 const dark=mats.dark.clone(),steel=mats.steel.clone(),red=mats.redPaint.clone();
 dark.emissive.setHex(0x46525b);dark.emissiveIntensity=.33;
 steel.emissive.setHex(0x57616a);steel.emissiveIntensity=.44;
 red.emissive.setHex(0x73383b);red.emissiveIntensity=.40;
 const cable=new T.MeshStandardMaterial({color:0x151f26,roughness:.72,emissive:0x1b313c,emissiveIntensity:.38});
 const lamp=new T.MeshBasicMaterial({color:0xffae80,toneMapped:false});
 const palette={dark,steel,red,cable,lit:lamp};
 const canvas=canvasFactory();
 if(canvas){canvas.width=512;canvas.height=284;}
 const ctx=canvas?.getContext('2d'),texture=ctx?new T.CanvasTexture(canvas):null;
 if(texture)texture.colorSpace=T.SRGBColorSpace;
 const screen=new T.MeshBasicMaterial({map:texture,color:texture?0xffffff:0x273b4d,toneMapped:false});
 let state='',mode='loading',disposed=false,triangles=0,bytes=0;
 const setState=(done,active)=>{
  const next=done?'imported':active?'ready':'waiting';if(state===next)return;
  state=next;
  const accent=done?'#80ecae':active?'#90dfff':'#ffb288';
  lamp.color.set(accent);
  if(!ctx)return;
  ctx.fillStyle='#0a141c';ctx.fillRect(0,0,512,284);
  ctx.fillStyle='#203340';ctx.fillRect(0,0,512,53);
  ctx.font='bold 22px monospace';ctx.fillStyle='#d9e8ef';ctx.fillText('ORDRE / ADMINISTRATION',23,34);
  ctx.font='15px monospace';ctx.fillStyle='#a2b9c9';ctx.fillText('TOUR DE CONVERGENCE   ·   POSTE 02',23,88);
  ctx.font='bold 23px monospace';ctx.fillStyle=accent;
  ctx.fillText(done?'HABILITATIONS COPIÉES':active?'ARCHIVE DISPONIBLE':'ARCHIVE EN ATTENTE',23,136);
  ctx.font='17px monospace';ctx.fillStyle='#a2b9c9';
  ctx.fillText(done?'Registre et droit de passage':'Registre des accès / secteurs',23,175);
  ctx.fillText(done?'Destination : Recherche':'Cartouche locale raccordée',23,207);
  ctx.fillStyle='#203340';ctx.fillRect(22,232,468,2);
  ctx.font='15px monospace';ctx.fillStyle=accent;ctx.fillText(done?'IMPORT TERMINÉ':active?'PRÊT POUR LA COPIE':'ATTENTE DE VALIDATION',23,258);
  texture.needsUpdate=true;
 };
 setState(false,false);
 function add(geometry,material){
  const o=new T.Mesh(geometry,material);o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);return o;
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(BADGE_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Modèle du poste indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>2300||packed.length>32000||model.primitives.length!==5||
      new Set(model.primitives.map(a=>a.material)).size!==5||model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Poste hors budget');
   }
   for(const p of model.primitives)add(p.geometry,palette[p.material]);
   add(new T.PlaneGeometry(.702,.390),screen).position.set(-.42,1.487,-.041);
   triangles=model.triangles;bytes=packed.length;mode='blender';root.visible=true;fallback.visible=false;
   return true;
  }catch{
   if(!disposed){
    mode='native';root.visible=true;
    const support=add(new T.BoxGeometry(2.5,.12,1.04),steel);support.position.y=1.04;
    for(const x of [-.92,.92])add(new T.BoxGeometry(.36,.98,.90),dark).position.set(x,.49,0);
   }
   return false;
  }
 })();
 return {ready,setState,stats:()=>({mode,state,triangles,bytes,batches:root.children.length-1,shadows:shade.mesh.count}),dispose(){
  if(disposed)return;disposed=true;unwatch();shade.dispose();for(const o of root.children)o.geometry.dispose();
  for(const a of Object.values(palette))a.dispose();texture?.dispose();screen.dispose();root.removeFromParent();
 }};
}
