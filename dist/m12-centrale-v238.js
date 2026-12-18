import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {resonanceReadout} from './m12-equipement-v236.js?v=238';
import {OPTICS_INSTALLATION_238 as blocks,OPTICS_SCREEN_238 as S,OPTICS_CALIBRATION_238 as optics,OPTICS_FOCUS_238 as focus} from './m12-optique-plan-v238.js?v=238';

export function createOpenSyncStation238(T,parent,mats,{compact}={}){
 const root=new T.Group();root.name='N12 / Centrale de synchronisation ouverte';parent.add(root);
 const key='centrale numerique resonance',owned=new Set(),extra=new T.Group();root.add(extra);
 let closed=false,state='veille',painted='',screen,tex,canvas,ctx,rackTex,rackCtx,beams=[],native=false,beamVisible=false,accentMaterials=[],brushed;
 function sharedBrushedTexture(){
  if(brushed)return brushed;
  const c=document.createElement('canvas'),n=compact?128:256;c.width=c.height=n;
  const g=c.getContext('2d'),im=g?.createImageData(n,n);
  if(!im)return mats.domeFloor.bumpMap;
  let seed=2380324;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let y=0;y<n;y++){
   const row=rand()*21-9;
   for(let x=0;x<n;x++){
    const i=4*(y*n+x),v=225+row+9*Math.sin(x/n*12.566+y/n*6.283)+12*(rand()-.5);
    im.data[i]=v;im.data[i+1]=v;im.data[i+2]=v;im.data[i+3]=255;
   }
  }
  g.putImageData(im,0,0);
  for(let i=0;i<42;i++){
   const x=rand()*n,y=rand()*n,w=5+rand()*n*.28;
   g.fillStyle=i%3?'rgba(75,84,86,.14)':'rgba(255,255,255,.42)';
   for(const a of [-n,0,n])g.fillRect(x+a,y,w,1);
  }
  brushed=new T.CanvasTexture(c);brushed.colorSpace=T.SRGBColorSpace;
  brushed.wrapS=brushed.wrapT=T.RepeatWrapping;brushed.anisotropy=compact?2:4;return brushed;
 }
 const asset=createM08BlenderRefit(T,root,{
  low:compact,assetURL:name=>new URL('./assets/m12/refit239/'+name+'.glb.gz?v=239',import.meta.url),
  reuseGeometry:true,castShadow:()=>false
 });
 function mesh(g,m,p){
  const o=new T.Mesh(g,m);if(p)o.position.set(...p);o.userData.noWorldShadow=true;extra.add(o);return o;
 }
 function fallback(){
  native=true;
  const steel=new T.MeshStandardMaterial({color:0x829aa5,roughness:.72,metalness:.27,emissive:0x70818b,emissiveIntensity:.23,map:mats.steel.map});
  const dark=new T.MeshStandardMaterial({color:0x344953,roughness:.76,metalness:.23,emissive:0x536874,emissiveIntensity:.19});
  owned.add(steel);owned.add(dark);
  const a=blocks[0],x0=(a.xmin+a.xmax)/2;
  for(const [z,y] of [[-47.79,19.89],[-46.40,20.20],[-44.90,19.62]]){
   mesh(new T.BoxGeometry(a.xmax-a.xmin,y-16,1.30),steel,[x0,(y+16)/2,z]);
   for(const v of [16.60,17.04,17.48,17.92,18.36,18.81,19.24])mesh(new T.BoxGeometry(.046,.306,1.15),dark,[a.xmin-.008,v,z]);
  }
  for(const b of blocks.slice(1)){
   const desk=b.id.startsWith('pupitre'),top=desk?17.85:17.04;
   mesh(new T.BoxGeometry(b.xmax-b.xmin,top-16,b.zmax-b.zmin),steel,[(b.xmax+b.xmin)/2,(16+top)/2,(b.zmax+b.zmin)/2]);
  }
  mesh(new T.BoxGeometry(.19,.51,1.025),dark,[S.x+.102,S.y,S.z]);
  const toward=new T.Vector3(...focus);
  for(const [i,p] of optics.entries()){
   const origin=new T.Vector3(...p),dir=toward.clone().sub(origin).normalize();
   origin.addScaledVector(dir,-.185);
   const optic=mesh(new T.CylinderGeometry(.13,.21,.38,compact?9:14),dark,origin.toArray());
   optic.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
   const m=new T.MeshBasicMaterial({color:i===0?0xff94cf:0x83ddff});owned.add(m);
   const lens=mesh(new T.CircleGeometry(.104,compact?10:16),m,p);lens.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir);
  }
  const groups=new Map();
  for(const o of [...extra.children]){
   const list=groups.get(o.material)??[];o.updateMatrix();list.push(o.geometry.applyMatrix4(o.matrix));groups.set(o.material,list);o.removeFromParent();
  }
  for(const [m,g] of groups){const merged=mergeGeometries(g,false);for(const v of g)v.dispose();if(merged)mesh(merged,m);}
 }
 function paint(){
  if(!ctx||state===painted)return;painted=state;
  const running=state==='sync'||state==='assaut';
  ctx.fillStyle='#101e28';ctx.fillRect(0,0,640,280);
  ctx.strokeStyle='#77939b';ctx.lineWidth=4;ctx.strokeRect(4,4,632,272);
  ctx.fillStyle='#ecf4ed';ctx.font='bold 39px monospace';ctx.fillText('CENTRALE AEGIS',24,52);
  ctx.font='bold 35px monospace';ctx.fillStyle=running?'#ffe2a1':'#c3d6d5';
  ctx.fillText({veille:'EN VEILLE',sync:'CALIBRATION ACTIVE',assaut:'BOUCLIER ACTIF',transfert:'FIN DE SYNCHRO'}[state],24,106);
  ctx.font='bold 27px monospace';ctx.fillStyle='#ffd2e6';ctx.fillText('GAB-1',28,159);
  ctx.fillStyle='#b8ebff';ctx.fillText('CAR-14',355,159);
  ctx.fillStyle=running?'#ee8bbe':'#475262';ctx.fillRect(24,181,279,12);
  ctx.fillStyle=running?'#7bcee8':'#475262';ctx.fillRect(351,181,263,12);
  ctx.fillStyle='#ccd9d8';ctx.font='bold 28px monospace';
  ctx.fillText(running?'AMPLIFICATION +15 %':state==='transfert'?'TRANSFERT VERS LE RELAIS':'DEUX CANAUX OPTIQUES',24,244);
  tex.needsUpdate=true;
  if(rackCtx){
   const g=rackCtx;g.fillStyle='#192832';g.fillRect(0,0,768,224);
   for(const [i,caption,tone] of [[0,'GAB-1','#eaa0be'],[1,'CAR-14','#80cbe3']]){
    const x=i*384;
    g.strokeStyle='#5e7d86';g.lineWidth=4;g.strokeRect(x+4,4,376,216);
    g.font='bold 34px monospace';g.fillStyle='#e2edef';g.fillText(caption,x+23,45);
    g.font='22px monospace';g.fillStyle=running?tone:'#b2c1c6';g.fillText(running?'CANAL SYNCHRONISÉ':'CANAL EN ATTENTE',x+23,192);
    g.strokeStyle=tone;g.lineWidth=5;g.beginPath();
    for(let k=0;k<57;k++){
     const y=114+(running?24:7)*Math.sin(k*.30+i*.65)*(.6+.4*Math.sin(k*.17));
     if(k===0)g.moveTo(x+23,y);else g.lineTo(x+23+k*5.9,y);
    }
    g.stroke();
   }
   rackTex.needsUpdate=true;
  }
 }
 function installLiveParts(){
  canvas=document.createElement('canvas');canvas.width=640;canvas.height=280;ctx=canvas.getContext('2d');
  tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=compact?2:4;
  const panelMat=new T.MeshBasicMaterial({map:tex,toneMapped:false});owned.add(panelMat);
  screen=mesh(new T.PlaneGeometry(S.w,S.h),panelMat,[S.x,S.y,S.z]);screen.rotation.y=-Math.PI*.5;screen.name='Centrale AEGIS / écran opérationnel';
  const rackCanvas=document.createElement('canvas');rackCanvas.width=768;rackCanvas.height=224;rackCtx=rackCanvas.getContext('2d');
  rackTex=new T.CanvasTexture(rackCanvas);rackTex.colorSpace=T.SRGBColorSpace;rackTex.anisotropy=compact?2:4;
  const rm=new T.MeshBasicMaterial({map:rackTex,toneMapped:false});owned.add(rm);
  const two=[-47.78,-44.89].map((z,i)=>{
   const g=new T.PlaneGeometry(.68,.29);const uv=g.getAttribute('uv');
   for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+i)*.5);
   return g.rotateY(-Math.PI*.5).translate(15.730,18.38,z);
  });
  const displays=mesh(mergeGeometries(two,false),rm);displays.name='Centrale AEGIS / télémétrie des deux canaux';
  for(const geo of two)geo.dispose();
  const up=new T.Vector3(0,1,0);
  for(const [i,a] of optics.entries()){
   const v=new T.Vector3(...a),d=new T.Vector3(...focus).sub(v),len=d.length();
   for(const [radius,opacity] of compact?[[.018,.29]]:[[.016,.31],[.068,.068]]){
    const material=new T.MeshBasicMaterial({color:i===0?0xf9a4cd:0x83dffb,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});owned.add(material);
    const o=mesh(new T.CylinderGeometry(radius*.76,radius,len,compact?5:7,1,true),material,v.clone().addScaledVector(d,.5).toArray());
    o.quaternion.setFromUnitVectors(up,d.clone().normalize());o.visible=false;o.renderOrder=3;
    beams.push({o,base:opacity,i});
   }
  }
  paint();
 }
 const ready=asset.set(key,{standard:'centrale-synchro-x239',compact:'centrale-synchro-x239-compact',limit:580_000}).then(()=>{
  if(closed)return;
  const a=asset.handle(key);
  if(!a)fallback();
  else a.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;
   const m=o.material;
   if(/acier|zinc|graphit|metal|bake|vertex|trim|shell|black/i.test(m.name)){
    m.map=sharedBrushedTexture();m.bumpMap=m.map;m.bumpScale=.036;
    m.color.multiplyScalar(.82);m.metalness=Math.min(.48,m.metalness);
    m.roughness=Math.max(.61,m.roughness);m.needsUpdate=true;
   }
   if(/optique|verre/.test(m.name))accentMaterials.push(m);
  });
  installLiveParts();
 });
 function update(active,stage,t){
  state=resonanceReadout(active,stage);paint();
  beamVisible=state==='sync';
  for(const {o,base,i} of beams){o.visible=beamVisible;if(beamVisible)o.material.opacity=base*(.68+.27*Math.sin(t*1.72+i*.51));}
  for(const m of accentMaterials)m.emissiveIntensity=beamVisible?.92:.38;
 }
 return {ready,update,stats:()=>({...asset.stats()[key],mode:state,roof:false,native,emitters:optics.length,beams:beamVisible,screen:!!screen}),
  dispose(){if(closed)return;closed=true;asset.dispose();for(const o of extra.children)o.geometry.dispose();for(const m of owned)m.dispose();tex?.dispose();rackTex?.dispose();brushed?.dispose();extra.clear();root.removeFromParent();}};
}
