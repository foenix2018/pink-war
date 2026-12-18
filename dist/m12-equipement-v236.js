import {keepWestWingGeometry} from './m12-optique-plan-v238.js?v=238';
import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function resonanceReadout(active,stage){
 if(active)return stage==='assaut'?'assaut':'sync';
 if(['relais','extraction','evacuation','fin'].includes(stage))return 'transfert';
 return 'veille';
}
export const SYNC_SCREEN=Object.freeze({x:16.226,y:17.663,z:-46.30,w:1.482,h:.507});
export function createResonanceMissionKit236(T,parent,mats,{compact,omitOptical=false}){
 const root=new T.Group();root.name='N12 / Équipement mission Résonance';parent.add(root);
 const key='equipement mission resonance';
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit236/'+name+'.glb.gz?v=236',import.meta.url),castShadow:()=>false});
 const retained=new Set();
 let mode='veille',painted='',screen,medical,closed=false,triangles=0;
 function label(name,{x,y,z,w,h},yaw){
  const c=document.createElement('canvas');c.width=512;c.height=192;
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=compact?2:4;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
  mesh.name=name;mesh.position.set(x,y,z);mesh.rotation.y=yaw;mesh.userData.noWorldShadow=true;root.add(mesh);
  return {tex,mesh,ctx:c.getContext('2d')};
 }
 function draw(){
  if(!screen||painted===mode)return;painted=mode;
  const ctx=screen.ctx,active=mode==='sync'||mode==='assaut';if(!ctx)return;
  ctx.fillStyle='#13222b';ctx.fillRect(0,0,512,192);
  ctx.strokeStyle='#4b6d79';ctx.lineWidth=4;ctx.strokeRect(4,4,504,184);
  ctx.font='bold 34px monospace';ctx.fillStyle='#edf6f1';ctx.fillText('RÉSONANCE AEGIS',21,49);
  const state={veille:'EN VEILLE',sync:'SYNCHRONISATION',assaut:'BOUCLIER ACTIF',transfert:'FIN DE SYNCHRO'}[mode];
  const who=active?'GAB-1 / CAR-14':mode==='transfert'?'CIVILS : TRIAGE':'CIRCUIT EN ATTENTE';
  ctx.font='bold 26px monospace';ctx.fillStyle=active?'#e1e9ab':'#b8c5c6';ctx.fillText(state,22,91);
  if(active){ctx.fillStyle='#ff91c4';ctx.fillRect(22,108,224,6);ctx.fillStyle='#7ed7f5';ctx.fillRect(266,108,224,6);}
  else{ctx.fillStyle='#354b54';ctx.fillRect(22,108,468,6);}
  ctx.font='bold 25px monospace';ctx.fillStyle='#c9d8db';ctx.fillText(who,22,152);
  if(active){ctx.fillStyle='#e3db9b';ctx.fillText('+15 % DÉGÂTS',311,152);}
  screen.tex.needsUpdate=true;
 }
 const ready=kit.set(key,{standard:'equipement-resonance-v236',compact:'equipement-resonance-v236-compact',limit:195_000}).then(()=>{
  if(closed)return;
  const h=kit.handle(key);if(!h)return;
  const meshesToOmit=[];
  h.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;
   if(omitOptical){
    const g=keepWestWingGeometry(T,o.geometry);o.geometry.dispose();
    if(!g){meshesToOmit.push(o);return;}
    o.geometry=g;retained.add(g);
   }
   triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
   const m=o.material;if(/acier|groupes/.test(m.name)){
    m.normalMap??=mats.steel.normalMap;m.normalScale?.set(.30,.26);m.roughnessMap=mats.steel.roughnessMap;m.needsUpdate=true;
   }
  });
  for(const o of meshesToOmit)o.removeFromParent();
  if(!omitOptical)screen=label('AEGIS / état réel de Résonance',SYNC_SCREEN,-Math.PI/2);
  medical=label('AEGIS / rangement des secours',{x:-6.525,y:17.539,z:-46.8,w:.562,h:.104},Math.PI/2);
  if(medical.ctx){const g=medical.ctx;g.fillStyle='#2c3b38';g.fillRect(0,0,512,192);g.fillStyle='#f0eee3';g.font='bold 86px sans-serif';g.fillText('SECOURS',38,128);medical.tex.needsUpdate=true;}
  draw();
 });
 return {ready,setState(active,stage){mode=resonanceReadout(active,stage);draw();},
  stats:()=>({...kit.stats()[key],mode,screen:!!screen,triangles}),
  dispose(){if(closed)return;closed=true;kit.dispose();for(const g of retained)g.dispose();retained.clear();for(const m of [screen,medical])if(m){m.mesh.geometry.dispose();m.mesh.material.dispose();m.tex.dispose();}root.clear();root.removeFromParent();}};
}
