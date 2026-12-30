import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const ARCHIVE_CONTROL_ASSET=new URL('./assets/m13/archive-controls.pwm.gz',import.meta.url);
const MAP={'archives':'entry','archive-backup':'copy','archive-exit':'exit'};
const LABELS={entry:['ACCÈS ARCHIVES','LECTEUR DE SECTEUR'],copy:['COPIE LOCALE','SERVEUR DE SECOURS'],exit:['SORTIE','DÉVERROUILLAGE LOCAL']};
const STATE={veille:[0x587383,'EN VEILLE'],disponible:[0x53cde8,'PRÊT'],enCours:[0xf6bd6d,'EN COURS'],termine:[0x77deae,'CONFIRMÉ']};
export const isM13ArchiveControl=id=>id==='archive-backup'||id==='archive-exit';
export function archiveControlPlacement(layout){
 const rack=layout.RACKS.find(r=>r.id==='rack-2-1');
 const controls=layout.OBJECTIVE_STATIONS.filter(p=>isM13ArchiveControl(p.id));
 return !rack?controls:[{id:'archives',x:rack.x-rack.w*.50+.012,y:rack.y,z:rack.z+rack.d*.245,yaw:-Math.PI/2,mount:true},...controls];
}
export function archiveControlSignal(id,{done=[],active=[],hold=null,stageId=null}={}){
 if(done.includes(id))return {mode:'termine',step:12};
 if((hold?.id??hold?.name)===id){
  const progress=hold.total>0?1-hold.remaining/hold.total:0;
  return {mode:'enCours',step:Math.max(0,Math.min(11,Math.floor(progress*12)))};
 }
 return {mode:active.includes(id)||id==='archives'&&stageId==='archives'?'disponible':'veille',step:0};
}

function screenTexture(T,kind){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=512;c.height=224;
 const ctx=c.getContext('2d');if(!ctx)return null;
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 function draw({mode,step}){
  const accent='#'+STATE[mode][0].toString(16).padStart(6,'0');
  ctx.fillStyle='#061521';ctx.fillRect(0,0,512,224);
  ctx.fillStyle='#152e3d';ctx.fillRect(0,0,512,44);
  ctx.fillStyle=accent;ctx.fillRect(22,16,11,11);
  ctx.font='bold 23px monospace';ctx.fillText('ORDRE / ARCHIVES BIO-LAB',50,31);
  ctx.fillStyle='#d3e6ee';ctx.font='bold 38px monospace';ctx.fillText(LABELS[kind][0],22,96);
  ctx.fillStyle='#8baab9';ctx.font='19px monospace';ctx.fillText(LABELS[kind][1],22,132);
  ctx.fillStyle=accent;ctx.font='bold 21px monospace';ctx.fillText(STATE[mode][1],22,198);
  for(let n=0;n<12;n++){ctx.fillStyle=n<step?accent:'#314451';ctx.fillRect(279+n*17,181,12,16);}
  t.needsUpdate=true;
 }
 return {map:t,draw};
}

export function createM13ArchiveControls(T,parent,layout,mats,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / commandes de mission des archives';parent.add(group);
 const palette={dark:mats.dark.clone(),metal:mats.steel.clone(),
  shell:new T.MeshStandardMaterial({color:0x597282,roughness:.72,metalness:.27,emissive:0x314855,emissiveIntensity:.23}),
  screen:new T.MeshStandardMaterial({color:0x263e48,roughness:.52}),
  tray:new T.MeshStandardMaterial({color:0x698087,roughness:.64,metalness:.28}),
  lever:new T.MeshStandardMaterial({color:0xbf8e50,roughness:.57,metalness:.29})};
 palette.dark.color.setHex(0x536273);palette.metal.color.setHex(0x8597a5);palette.metal.roughness=.74;
 palette.dark.emissive.setHex(0x31404c);palette.dark.emissiveIntensity=.20;
 const stations={};
 for(const site of archiveControlPlacement(layout)){
  const kind=MAP[site.id],root=new T.Group();root.name='Commande des archives / '+site.id;
  root.userData.objectiveId=site.id;root.userData.automatic=site.id==='archives';root.position.set(site.x,site.y,site.z);root.rotation.y=site.yaw;group.add(root);
  const ledMaterial=new T.MeshBasicMaterial({color:STATE.veille[0],toneMapped:false});
  const lamp=new T.Mesh(new T.BoxGeometry(.091,.027,.014),ledMaterial);
  lamp.position.set(kind==='entry'?-.075:.205,kind==='entry'?1.321:kind==='copy'?1.31:1.280,kind==='entry'?.183:.262);root.add(lamp);
  const display=screenTexture(T,kind),panelMaterial=new T.MeshBasicMaterial({color:display?0xffffff:0x315062,map:display?.map??null,toneMapped:false});
  const panel=new T.Mesh(new T.PlaneGeometry(kind==='entry'?.213:.447,kind==='entry'?.170:.179),panelMaterial);
  panel.position.set(0,kind==='entry'?1.480:kind==='copy'?1.330:1.295,kind==='entry'?.177:.254);
  root.add(panel);
  const lite=new T.Mesh(new T.BoxGeometry(kind==='entry'?.31:.57,kind==='entry'?.48:1.49,kind==='entry'?.13:.48),palette.dark);
  lite.position.set(0,kind==='entry'?1.44:.75,-.025);root.add(lite);
  const data={site,root,kind,display,panel,lamp,lite,part:null,mode:'',step:-1};stations[site.id]=data;
 }
 let mode='loading',triangles=0,bytes=0,disposed=false;
 function update(t,dt,status){
  for(const [id,s] of Object.entries(stations)){
   const next=archiveControlSignal(id,status);
   if(s.mode!==next.mode||s.step!==next.step){s.mode=next.mode;s.step=next.step;s.lamp.material.color.setHex(STATE[s.mode][0]);s.display?.draw(next);}
   if(s.part){
    const target=s.kind==='copy'?(s.mode==='termine'?.041:s.mode==='enCours'?.018:0):s.mode==='termine'||s.mode==='enCours'?-.039:0;
    s.part.position.z=dt>0?T.MathUtils.damp(s.part.position.z,target,13,Math.min(dt,.1)):target;
   }
  }
 }
 update(0,0,{});
 const byKind=Object.fromEntries(Object.values(stations).map(s=>[s.kind,s]));
 const ready=(async()=>{
  try{
   const r=await fetchImpl(ARCHIVE_CONTROL_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Consoles d’archives indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>2400||model.primitives.length!==13||new Set(model.primitives.map(a=>a.material)).size!==13||model.primitives.some(a=>{const [k,m]=a.material.split('-');return !byKind[k]||!Object.hasOwn(palette,m);})){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Consoles d’archives hors budget');
   }
   for(const {geometry,material} of model.primitives){const [k,m]=material.split('-'),s=byKind[k];
    const o=new T.Mesh(geometry,palette[m]);o.name=k+' / '+m;o.receiveShadow=true;o.userData.noWorldShadow=true;s.root.add(o);
    if(m==='tray'||m==='lever')s.part=o;
   }
   for(const s of Object.values(stations)){s.lite.removeFromParent();s.lite.geometry.dispose();}
   mode='blender';triangles=model.triangles+42;bytes=packed.byteLength;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,update,stations,stats:()=>({mode,triangles,bytes,states:Object.fromEntries(Object.entries(stations).map(([id,s])=>[id,{mode:s.mode,step:s.step}]))}),
  dispose(){if(disposed)return;disposed=true;for(const s of Object.values(stations)){s.display?.map.dispose();s.panel.material.dispose();s.lamp.material.dispose();s.root.traverse(o=>o.geometry?.dispose());}
   for(const m of Object.values(palette))m.dispose();group.removeFromParent();}};
}
