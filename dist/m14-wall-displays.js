import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const WALL_DISPLAY_ASSET=new URL('./assets/m14/wall-display.pwm.gz',import.meta.url);
const labels={overview:'SUPERVISION NEURALE',optics:'BANC D’ANALYSE OPTIQUE',samples:'SUIVI DES ÉCHANTILLONS'};
export function planM14WallDisplays(plan,walls){
 const rooms=plan.rooms.filter(r=>r.room==='lab').sort((a,b)=>a.id.localeCompare(b.id));
 const screens=rooms.slice(0,2).flatMap((r,i)=>{
  const mount=plan.walls.find(w=>w.id===r.id+'-back');if(!mount)return [];
  const face=Math.sign(r.door.x-mount.x);
  return [{id:i?'samples':'optics',wall:mount.id,x:mount.x+face*mount.w/2,y:r.y+2.03,z:r.z,
    yaw:face*Math.PI/2,scale:.82}];
 });
 const n=walls.find(w=>w.id==='lab-n-1-1');
 if(n)screens.push({id:'overview',wall:n.id,x:-109.6,y:n.y+2.55,z:n.z+n.d/2,yaw:0,scale:1.13});
 return screens;
}

export function paintResearchScreen(ctx,id,state){
 const tone=state==='complete'?'#82cfb5':state==='scan'?'#94dcf4':'#dfb178';
 ctx.fillStyle='#0b151e';ctx.fillRect(0,0,768,352);
 ctx.fillStyle='#182a36';ctx.fillRect(0,0,768,62);
 ctx.font='700 25px monospace';ctx.fillStyle='#c9dfe6';ctx.fillText(labels[id],27,39);
 ctx.font='16px monospace';ctx.fillStyle=tone;ctx.fillText(id==='overview'?'RECHERCHE / SYNTHÈSE':id==='optics'?'INSTRUMENTATION / OPT-02':'PRÉPARATION / LOTS',27,94);
 ctx.strokeStyle='#2c505e';ctx.lineWidth=1.5;ctx.strokeRect(26,111,439,171);ctx.strokeRect(485,111,256,171);
 const rows=id==='samples'?['Rangement A','Rangement B','Inventaire local','Aucun transfert actif']:id==='optics'?['Étalonnage optique','Référence locale','Mesure spectrale','Profil non attribué']:['Interface 01','Interface 02','Interface 03','Interface 04'];
 if(id==='samples'){
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
   const x=48+i*80,y=129+j*46;
   ctx.fillStyle=(i===3&&j===1)?'#536859':'#1c3441';ctx.fillRect(x,y,59,32);
   ctx.font='14px monospace';ctx.fillStyle='#9fb7c0';ctx.fillText('0'+(j+1)+'-'+(i+1),x+8,y+20);
  }
 }else{
  ctx.strokeStyle='#1d3947';ctx.lineWidth=1;
  for(let i=1;i<7;i++){const x=26+i*62;ctx.beginPath();ctx.moveTo(x,111);ctx.lineTo(x,282);ctx.stroke();}
  for(let i=1;i<4;i++){const y=111+i*42;ctx.beginPath();ctx.moveTo(26,y);ctx.lineTo(465,y);ctx.stroke();}
  for(let j=0;j<3;j++){
   ctx.beginPath();ctx.strokeStyle=['#7abfc9','#73949e',tone][j];ctx.lineWidth=2;
   for(let i=0;i<82;i++){
    const x=41+i*5, y=225-j*26+Math.sin(i*.22+j)*6-Math.exp(-((i-41-j*8)**2)/72)*(26-j*4);
    if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
   }ctx.stroke();
  }
 }
 for(const [i,row] of rows.entries()){
  const y=141+i*39;ctx.strokeStyle='#233a47';ctx.beginPath();ctx.moveTo(501,y+12);ctx.lineTo(726,y+12);ctx.stroke();
  ctx.fillStyle=tone;ctx.fillRect(504,y-10,9,9);ctx.fillStyle='#b9ced4';ctx.font='16px monospace';ctx.fillText(row,526,y);
 }
 ctx.fillStyle='#182a36';ctx.fillRect(0,301,768,51);
 ctx.font='16px monospace';ctx.fillStyle='#a1b7c0';ctx.fillText('CONVERGENCE  /  NIVEAU 14',27,332);
 ctx.fillStyle=tone;ctx.textAlign='right';
 ctx.fillText(state==='complete'?'RELEVÉ VALIDÉ':state==='scan'?'SCAN EN COURS':'VEILLE / RÉSEAU LOCAL',740,332);
 ctx.textAlign='left';
}

export function createM14WallDisplays(T,parent,mats,positions,{compact=false,fetchImpl=globalThis.fetch,canvasFactory=()=>globalThis.document?.createElement('canvas')}={}){
 const root=new T.Group();root.name='M14 / grands écrans de Recherche';parent.add(root);
 const dark=mats.dark.clone(),steel=mats.steel.clone();
 dark.color.setHex(0x293740);dark.emissive.setHex(0x2d3f4b);dark.emissiveIntensity=.46;
 steel.color.setHex(0x738a94);steel.emissive.setHex(0x4c6169);steel.emissiveIntensity=.46;
 const palette={dark,steel,lit:new T.MeshBasicMaterial({color:0xdfb178,toneMapped:false}),
  cable:new T.MeshStandardMaterial({color:0x1d2b33,roughness:.72,emissive:0x243b46,emissiveIntensity:.39})};
 const p=new T.Object3D();
 const frames=positions.map(s=>{p.position.set(s.x,s.y,s.z);p.rotation.y=s.yaw;p.scale.setScalar(s.scale);p.updateMatrix();return p.matrix.clone();});
 const displays=positions.map((s,i)=>{
  const canvas=canvasFactory();
  if(canvas){canvas.width=compact?512:768;canvas.height=compact?235:352;}
  const ctx=canvas?.getContext('2d'),tex=ctx?new T.CanvasTexture(canvas):null;
  if(ctx)ctx.setTransform(canvas.width/768,0,0,canvas.height/352,0,0);
  if(tex)tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map:tex,color:tex?0xd5e5e9:0x375661,toneMapped:false});
  const geo=new T.PlaneGeometry(2.694,1.176).translate(0,.031,.261);
  const mesh=new T.Mesh(geo,mat);mesh.applyMatrix4(frames[i]);mesh.name='Affichage mural / '+s.id;mesh.userData.noWorldShadow=true;root.add(mesh);
  return {id:s.id,tex,ctx,mesh};
 });
 let parts=[],mode='loading',triangles=0,bytes=0,state='',disposed=false;
 function setState(done,active){
  const next=done?'complete':active?'scan':'standby';if(next===state)return;state=next;
  palette.lit.color.setHex(done?0x82cfb5:active?0x94dcf4:0xdfb178);
  for(const s of displays)if(s.ctx){paintResearchScreen(s.ctx,s.id,state);s.tex.needsUpdate=true;}
 }
 function attach(primitives){
  parts=primitives.map(p=>{
   const m=new T.InstancedMesh(p.geometry,palette[p.material],frames.length);
   frames.forEach((f,i)=>m.setMatrixAt(i,f));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
   m.name='Boîtiers muraux / '+p.material;m.receiveShadow=true;m.userData.noWorldShadow=true;root.add(m);return m;
  });
 }
 function clear(){for(const m of parts){m.geometry.dispose();m.dispose();m.removeFromParent();}parts=[];}
 attach([{material:'dark',geometry:new T.BoxGeometry(3.04,1.51,.21).translate(0,0,.145)}]);
 setState(false,false);
 const ready=(async()=>{
  try{
   const r=await fetchImpl(WALL_DISPLAY_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Écran mural indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   if(packed.length>18000)throw Error('Écran hors budget');
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>1350||model.primitives.length!==4||new Set(model.primitives.map(a=>a.material)).size!==4||model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Écran hors budget');
   }
   clear();attach(model.primitives);mode='blender';bytes=packed.length;triangles=model.triangles;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,setState,stats:()=>({mode,state,triangles,bytes,displays:positions.length,batches:parts.length+displays.length}),dispose(){
  if(disposed)return;disposed=true;clear();
  for(const s of displays){s.mesh.geometry.dispose();s.mesh.material.dispose();s.tex?.dispose();}
  for(const m of Object.values(palette))m.dispose();root.removeFromParent();
 }};
}
