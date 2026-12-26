import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';

export const STASE_CARE_ASSET=new URL('./assets/m13/stase-care.pwm.gz',import.meta.url);
export const isStaseDesk=id=>id==='stase-console'||id==='stase-console-east';
export function staseCarePlan(layout){
 return {bench:layout.DETAIL_PROPS.filter(s=>isStaseDesk(s.id)),
  pod:layout.TANKS.filter(s=>s.id.startsWith('stase-pod-')).map(t=>({x:t.x+1.02,y:t.y,z:t.z+.51,t}))};
}
export function staseCareMode(done=[]){
 return done.includes('quarantine-data')?'liberee':done.includes('stase-power')?'isolee':'maintien';
}
const STATES={maintien:['MAINTIEN ACTIF','#e4ac73',0xf3a764],isolee:['CIRCUIT ISOLÉ','#a7d6ed',0x82c9e8],liberee:['CELLULES LIBÉRÉES','#a9e3cb',0x73dcb5]};
function screen(T){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=192;
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 function draw(mode){
  const [msg,c]=STATES[mode];
  ctx.fillStyle='#061820';ctx.fillRect(0,0,512,192);
  ctx.fillStyle='#17313d';ctx.fillRect(0,0,512,38);
  ctx.fillStyle=c;ctx.font='bold 22px monospace';ctx.fillText('PINK / SURVEILLANCE STASE',16,27);
  ctx.font='bold 29px monospace';ctx.fillStyle='#d9e8e9';ctx.fillText(msg,16,80);
  ctx.font='19px monospace';ctx.fillStyle='#95aeb8';ctx.fillText('ALIM.',16,125);ctx.fillText('CELLULES',16,162);
  for(let i=0;i<5;i++){
   const x=150+i*64;ctx.fillStyle='#304d55';ctx.fillRect(x,104,53,24);ctx.fillRect(x,141,53,24);
   ctx.fillStyle=c;ctx.fillRect(x,104,53,3);ctx.fillStyle='#d4e4e6';ctx.fillText(String(i+1).padStart(2,'0'),x+14,160);
  }
  map.needsUpdate=true;
 }
 return {map,draw};
}
export function createStaseCare(T,parent,layout,mats,{fetchImpl=globalThis.fetch,photoKit=null}={}){
 const group=new T.Group();group.name='M13 / postes et maintien de stase';parent.add(group);
 const sites=staseCarePlan(layout);
 const palette={dark:mats.dark.clone(),metal:mats.steel.clone(),
  shell:new T.MeshStandardMaterial({color:0x91a6a8,roughness:.72,metalness:.15,emissive:0x7d8f91,emissiveIntensity:.13,roughnessMap:mats.steel.roughnessMap}),
  rubber:new T.MeshStandardMaterial({color:0x535550,roughness:.76}),
  signal:new T.MeshStandardMaterial({color:0xe9a46e,emissive:0xf3a764,emissiveIntensity:.56,roughness:.58})};
 palette.dark.color.setHex(0x647078);palette.metal.color.setHex(0x95a3a7);palette.metal.roughness=.74;
 const display=screen(T);palette.display=new T.MeshBasicMaterial({color:display?0xffffff:0x446876,map:display?.map??null,toneMapped:false});
 const shade=createContactShadows(T,group,sites.bench.length,{rectangular:true,opacity:.59,name:'Ombres douces / postes de stase'});
 shade.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shade.update(sites.bench.map(s=>({x:s.x,y:s.y+.024,z:s.z,w:s.w*1.14,d:s.d*1.28})));});
 const pose=new T.Matrix4();
 function make(geometry,key,kind,x=0,y=0,z=0){
  const at=sites[kind],o=new T.InstancedMesh(geometry,palette[key],at.length);
  for(const [i,s] of at.entries())o.setMatrixAt(i,pose.makeTranslation(s.x+x,s.y+y,s.z+z));
  o.name=kind+' / '+key;o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);return o;
 }
 let mode='loading',triangles=0,bytes=0,state='maintien',disposed=false;
 display?.draw(state);
 const fallback=[
  make(new T.BoxGeometry(2.35,.122,1.10),'shell','bench',0,.76),
  ...[-.93,.93].map(x=>make(new T.BoxGeometry(.185,.72,.84),'metal','bench',x,.36))
 ];
 function remove(o){o.geometry.dispose();o.dispose?.();o.removeFromParent();}
 const ready=(async()=>{
  try{
   const r=await fetchImpl(STASE_CARE_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Équipements de stase indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>2400||model.primitives.length!==10||new Set(model.primitives.map(a=>a.material)).size!==10||model.primitives.some(a=>{const [k,m]=a.material.split('-');return !sites[k]||!Object.hasOwn(palette,m)||m==='display';})){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Équipements de stase hors budget');
   }
   await photoKit?.ready;
   if(disposed){for(const a of model.primitives)a.geometry.dispose();return false;}
   if(model.primitives.some(a=>a.material.endsWith('-shell')&&a.geometry.attributes.uv))photoKit?.bindEnamel(palette.shell);
   for(const {geometry,material} of model.primitives){const [k,m]=material.split('-');make(geometry,m,k);triangles+=(geometry.index?.count??geometry.attributes.position.count)/3*sites[k].length;}
   make(new T.PlaneGeometry(.656,.207),'display','bench',.28,1.086,-.059);triangles+=4;
   for(const o of fallback)remove(o);
   mode='blender';bytes=packed.byteLength;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 function update(done=[]){
  const next=staseCareMode(done);if(next===state)return;state=next;const c=STATES[next][2];
  palette.signal.color.setHex(c);palette.signal.emissive.setHex(c);display?.draw(next);
 }
 return {ready,update,stats:()=>({mode,state,triangles,bytes,batches:group.children.length-1,desks:sites.bench.length,pods:sites.pod.length,shadows:shade.mesh.count}),
  dispose(){if(disposed)return;disposed=true;unwatch();shade.dispose();for(const o of [...group.children])remove(o);
   display?.map.dispose();for(const m of Object.values(palette))m.dispose();group.removeFromParent();}};
}
