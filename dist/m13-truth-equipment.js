import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';

export const TRUTH_ASSET=new URL('./assets/m13/truth-equipment.pwm.gz',import.meta.url);
const fixtureIds={desk:'truth-console',xfmr:'truth-transformer'};
export const isM13TruthEquipment=id=>Object.values(fixtureIds).includes(id);
export function truthEvidenceState(done=[]){
 return done.includes('truth-data')?'COPIE SÉCURISÉE':done.includes('verite')?'ANALYSE VALIDÉE':'ARCHIVES SCELLÉES';
}

export function createM13TruthEquipment(T,parent,mats,fixtures,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / traitement des preuves PINK';parent.add(group);
 const palette={dark:mats.dark.clone(),metal:mats.steel.clone(),
  enamel:new T.MeshStandardMaterial({color:0x758e97,roughness:.65,metalness:.27,roughnessMap:mats.steel.roughnessMap,emissive:0x3e555d,emissiveIntensity:.24}),
  pipe:new T.MeshStandardMaterial({color:0xab664e,roughness:.7,metalness:.20,emissive:0x623a2a,emissiveIntensity:.27}),
  lit:new T.MeshBasicMaterial({color:0xe9aa68,toneMapped:false})};
 palette.dark.color.setHex(0x536273);palette.dark.emissive.setHex(0x2b4052);palette.dark.emissiveIntensity=.31;
 palette.metal.color.setHex(0xa6b7bd);palette.metal.roughness=.69;
 palette.metal.emissive.setHex(0x42545b);palette.metal.emissiveIntensity=.28;
 const units={},fallback=[];
 function add(at,geometry,mat,x=0,y=0,z=0){
  const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.receiveShadow=true;o.userData.noWorldShadow=true;at.add(o);return o;
 }
 for(const [kind,id] of Object.entries(fixtureIds)){
  const s=fixtures.find(p=>p.id===id);if(!s)continue;
  const root=new T.Group();root.name=id;root.position.set(s.x,s.y,s.z);group.add(root);units[kind]={s,root};
  fallback.push(kind==='desk'?add(root,new T.BoxGeometry(2.34,.12,1.10),palette.metal,0,.82):
   add(root,new T.BoxGeometry(3.62,1.73,2.4),palette.enamel,0,.865));
  if(kind==='desk'){
   for(const x of [-.89,.89])fallback.push(add(root,new T.BoxGeometry(.15,.80,.78),palette.dark,x,.40));
   fallback.push(add(root,new T.BoxGeometry(1.30,.31,.10),palette.dark,-.14,1.087,-.161),
    add(root,new T.BoxGeometry(.095,.12,.16),palette.metal,-.14,.931,-.184));
  }
 }
 const canvas=typeof document==='undefined'?null:document.createElement('canvas');
 if(canvas){canvas.width=768;canvas.height=160;}
 const ctx=canvas?.getContext('2d'),map=ctx?new T.CanvasTexture(canvas):null;
 if(map)map.colorSpace=T.SRGBColorSpace;
 const screen=new T.MeshBasicMaterial({color:map?0xffffff:0x263e48,map,toneMapped:false});
 if(units.desk)add(units.desk.root,new T.PlaneGeometry(1.235,.251),screen,-.14,1.087,-.106);
 let mode='loading',state='',triangles=0,bytes=0,disposed=false;
 function update(done=[]){
  const next=truthEvidenceState(done);if(next===state)return;state=next;
  const accent=next==='COPIE SÉCURISÉE'?'#9ae6bd':next==='ANALYSE VALIDÉE'?'#90d9f3':'#edb681';
  palette.lit.color.setStyle(accent);if(!ctx)return;
  ctx.fillStyle='#061820';ctx.fillRect(0,0,768,160);ctx.fillStyle='#173443';ctx.fillRect(0,0,768,52);
  ctx.fillStyle='#b8d7e3';ctx.font='bold 34px monospace';ctx.fillText('PINK / PIÈCES À CONVICTION',24,39);
  ctx.fillStyle=accent;ctx.font='bold 37px monospace';ctx.fillText(next,24,112);map.needsUpdate=true;
 }
 update();
 const shade=createContactShadows(T,group,2,{rectangular:true,opacity:.57,name:'Ombres de contact / Vérité'});
 shade.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on)shade.update(Object.values(units).map(({s})=>({x:s.x,y:s.y+.027,z:s.z,w:s.w*1.14,d:s.d*1.20})));});
 const ready=(async()=>{
  try{
   if(Object.keys(units).length!==2)throw Error('Emprises Vérité absentes');
   const r=await fetchImpl(TRUTH_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Équipements Vérité indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>4000||model.primitives.length!==8||new Set(model.primitives.map(a=>a.material)).size!==8||
     model.primitives.some(p=>{const [k,m]=p.material.split('-');return !Object.hasOwn(units,k)||!Object.hasOwn(palette,m);})){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Équipements Vérité hors budget');
   }
   for(const p of model.primitives){const [k,m]=p.material.split('-');add(units[k].root,p.geometry,palette[m]).name=p.material;}
   for(const o of fallback){o.geometry.dispose();o.removeFromParent();}
   triangles=model.triangles+2;bytes=packed.length;mode='blender';return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,update,stats:()=>({mode,state,triangles,bytes,units:Object.keys(units).length,shadows:shade.mesh.count}),
  dispose(){if(disposed)return;disposed=true;unwatch();shade.dispose();group.traverse(o=>o.geometry?.dispose());map?.dispose();screen.dispose();
   for(const m of Object.values(palette))m.dispose();group.removeFromParent();}};
}
