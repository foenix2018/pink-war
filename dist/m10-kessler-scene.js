import {DOTO_CANVAS} from './doto-canvas.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export const KESSLER_SETS=Object.freeze({
 crown:Object.freeze({x:0,y:12,z:-57.10,yaw:0,tag:'LIAISON PRIVÉE'}),
 archives:Object.freeze({x:24.77,y:12,z:-68.73,yaw:-Math.PI/2,tag:'SUPERVISION / HELIX'})
});
export function kesslerPhase(done=[],call=null,age=Infinity){
 const has=id=>done.includes(id);
 const lockdown=has('archives')&&!has('confinement');
 const live=age>=0&&age<18&&((call==='kessler'&&!has('archives'))||(call==='capture'&&lockdown));
 return {lockdown,live,key:lockdown?'restricted':has('confinement')?'cleared':has('kessler')?'linked':'ready',set:call==='capture'?'archives':'crown'};
}

// The old Blender feed is packed together with the other research geometry.
export function stripLegacyKessler(T,geometry,material){
 if(!['steel','screen','rose','ice'].includes(material)||!geometry.index)return 0;
 const source=geometry.index.array,xyz=geometry.attributes.position.array,keep=new source.constructor(source.length);
 let n=0;
 const legacy=i=>Math.abs(xyz[i])<=5.05&&xyz[i+1]>=12.34&&xyz[i+1]<=17.85&&xyz[i+2]>=-57.10&&xyz[i+2]<=-56.48;
 for(let i=0;i<source.length;i+=3){
  if(legacy(source[i]*3)&&legacy(source[i+1]*3)&&legacy(source[i+2]*3))continue;
  keep[n++]=source[i];keep[n++]=source[i+1];keep[n++]=source[i+2];
 }
 if(n!==source.length)geometry.setIndex(new T.BufferAttribute(keep.slice(0,n),1));
 return (source.length-n)/3;
}

export function createKesslerScene(T,root,{low=false}={}){
 const group=new T.Group();group.name='Couronne HELIX / liaisons de Kessler';group.userData.keepDynamic=true;root.add(group);
 const ms=(color,roughness=.60,metalness=.47)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const ceramic=ms(0xcecbc0,.67,.10),bronze=ms(0x9b7855,.43,.69),chassis=ms(0x242c38,.52,.57),absorber=ms(0x18202a,.87,.17),rim=ms(0xa6a7a5,.32,.71);
 const signal=new T.MeshBasicMaterial({color:0x74cbbc,toneMapped:false});
 const titleColor=new T.MeshBasicMaterial({color:0xffe6bc,toneMapped:false});
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,low?8:16),bevel=new T.CylinderGeometry(.78,1,1,8,1,false,Math.PI/8);
 const tmp=new T.Object3D(),panels=new Map(),assets=new Set(),mats=new Set([ceramic,bronze,chassis,absorber,rim,signal,titleColor]);
 let bones=null,body=null,loaded=false,disposed=false,since=null,kind=null,phase=kesslerPhase(),displayKey='';
 function p(g,m,x,y,z,w,h,d,geo=box,rx=0,ry=0,rz=0){
  if(!g.has(m))g.set(m,[]);tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();
  g.get(m).push((geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(tmp.matrix));
 }
 function emit(g,parent){for(const [m,meshes] of g){
  const merged=mergeGeometries(meshes);meshes.forEach(o=>o.dispose());
  if(merged){const mesh=new T.Mesh(merged,m);parent.add(mesh);assets.add(merged);}
 }}
 function signs(d,frame,w,y,z){
  const c=document.createElement('canvas');c.width=512;c.height=148;const ctx=c.getContext('2d');
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map,toneMapped:false});assets.add(map);mats.add(mat);
  const plane=new T.PlaneGeometry(w,w*148/512);assets.add(plane);
  const m=new T.Mesh(plane,mat);m.position.set(0,y,z);frame.add(m);
  return {ctx,map,d};
 }
 for(const [id,d] of Object.entries(KESSLER_SETS)){
  const wide=id==='crown',frame=new T.Group(),g=new Map(),span=wide?2.54:1.75,baseY=wide?1.26:.96;
  frame.name='HELIX / '+d.tag;frame.position.set(d.x,d.y,d.z);frame.rotation.y=d.yaw;group.add(frame);
  p(g,chassis,0,baseY+.91,-.165,span,2.1,.37);
  p(g,absorber,0,baseY+.92,.029,span-.24,1.9,.064);
  p(g,bronze,0,baseY-.17,.13,span+.29,.215,.37);
  p(g,ceramic,0,baseY+2.012,-.06,span+.26,.235,.36);
  p(g,chassis,0,baseY+1.88,.059,span+.13,.13,.26);
  for(const s of [-1,1]){
   const x=s*span*.492;
   p(g,bronze,x,baseY+.93,.114,.091,1.94,.205);
   p(g,rim,x,baseY+.94,.224,.031,1.72,.035);
   p(g,ceramic,x+s*.134,baseY+.94,.104,.15,1.99,.18,bevel,0,0,s*.035);
   p(g,signal,s*(span*.45),baseY+.29,.184,.070,.40,.038);
   p(g,signal,s*(span*.45),baseY+1.50,.178,.065,.30,.043);
   for(const y of [baseY+.19,baseY+1.67])p(g,rim,x,y,.245,.023,.020,.034,cyl,Math.PI/2);
  }
  for(let i=0;i<5;i++){
   const x=(i-2)*span*.21;
   p(g,bronze,x,baseY+1.89,.208,span*.18,.032,.136);
   p(g,titleColor,x,baseY+1.857,.237,span*.17,.023,.034);
   p(g,chassis,x,baseY-.102,.305,span*.197,.09,.062);
   p(g,signal,x,baseY-.096,.343,span*.128,.028,.012);
  }
  if(wide)for(const s of [-1,1])for(let i=0;i<4;i++){
   const x=s*(1.60+i*.30),zz=-.044-i*.062;
   p(g,bronze,x,2.42,zz,.103,2.95,.28,bevel,0,0,s*.053);
   p(g,ceramic,x+s*.065,2.52,zz-.025,.055,2.64,.15,box,0,0,s*.053);
  }
  // Diffused edge across the physical receiving frame. The actor is staged in its central aperture.
  p(g,chassis,0,baseY-.54,.152,span-.14,wide?.70:.49,.35);
  emit(g,frame);
  const slip=signs(d,frame,span-.3,baseY-.54,.337);
  const light=new T.PointLight(0xffdfb8,1,6.2,1.8);light.position.set(-.75,baseY+1.89,1.62);frame.add(light);
  panels.set(id,{frame,light,baseY,slip});
 }
 box.dispose();cyl.dispose();bevel.dispose();
 const ready=import('./vendor/s19-gltf-loader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL('./assets/m18-convergence/adrian-kessler.glb',import.meta.url).href))
 .then(glb=>{
  const model=glb.scene.getObjectByName('ADRIAN_KESSLER');
  if(!model)throw Error('Modèle Adrian Kessler absent');
  model.traverse(o=>{if(o.isMesh){assets.add(o.geometry);if(o.material)mats.add(o.material);}});
  if(disposed){for(const a of assets)a.dispose();for(const m of mats)m.dispose();return;}
  body=model;body.name='ADRIAN KESSLER / liaison privée';body.visible=false;
  bones=Object.fromEntries(['Chest','Head','UpperL','UpperR','ElbowL','ElbowR'].map(id=>[id,body.getObjectByName('ADRIAN_KESSLER_'+id)]));
  if(Object.values(bones).some(b=>!b))throw Error('Rig Adrian Kessler incomplet');
  group.add(body);loaded=true;
 }).catch(error=>console.warn('HELIX / liaison avec Kessler indisponible',error));
 function paint(key){
  const dict={ready:['CANAL PRIVÉ / EN ATTENTE','#9dc6bf'],linked:['LIAISON HELIX / ADRIAN KESSLER','#d7bb93'],restricted:['CONFINEMENT / ACCÈS VERROUILLÉS','#ff7161'],cleared:['CONFINEMENT LEVÉ / QUAI EST','#9ce1bc']};
  const [msg,col]=dict[key];signal.color.set(col);
  for(const {slip:{ctx,map,d}} of panels.values()){
   ctx.fillStyle='#061216';ctx.fillRect(0,0,512,148);
   ctx.strokeStyle=col;ctx.lineWidth=2;ctx.strokeRect(7,7,498,134);
   ctx.fillStyle=col;ctx.font='600 25px '+DOTO_CANVAS;ctx.fillText('HELIX / '+d.tag,21,49);
   ctx.font='600 21px '+DOTO_CANVAS;ctx.fillText(msg,21,103);map.needsUpdate=true;
  }
 }
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
 function update(t,done=[],speaking=false){
  const age=since===null?Infinity:t-since;
  phase=kesslerPhase(done,kind,age);
  if(displayKey!==phase.key){displayKey=phase.key;paint(phase.key);}
  for(const [id,node] of panels){
   const color=phase.lockdown?0xff653f:0xffdfb8;
   const intensity=phase.live&&phase.set===id?(phase.lockdown?18:13):phase.lockdown?8:1;
   if(node.lastColor!==color){node.light.color.set(color);node.lastColor=color;}
   if(node.light.intensity!==intensity)node.light.intensity=intensity;
  }
  if(!body)return;
  body.visible=phase.live;
  if(!phase.live)return;
  const {frame,baseY}=panels.get(phase.set);
  if(body.parent!==frame)frame.add(body);
  const waiting=phase.lockdown?.17:.04,talk=speaking&&!reduced?Math.sin(t*7.7)*.026:0;
  body.position.set(.03,baseY+.018,.283);body.scale.setScalar(phase.set==='archives'?.93:1.02);
  body.rotation.y=phase.lockdown?-.16:.034;
  const amt=phase.lockdown?.64:.23;
  bones.Head.rotation.x=waiting+talk;bones.Head.rotation.y=(reduced?0:Math.sin(t*1.35)*.045)+(phase.lockdown?-.07:.024);
  bones.Chest.rotation.x=.043+talk*.65;bones.Chest.rotation.y=phase.lockdown?-.14:0;
  bones.UpperR.rotation.x=-.25-amt;bones.UpperR.rotation.z=.10+amt*.16;bones.ElbowR.rotation.x=-.32-amt*.62;
  bones.UpperL.rotation.x=-.17-(speaking?.11:0);bones.ElbowL.rotation.x=-.27;
 }
 update(0);
 return{ready,update,call(id,t){if(!['kessler','capture'].includes(id))return;kind=id;since=t;},reset(){kind=null;since=null;},
  stats:()=>({...phase,loaded,actor:!!body?.visible,panels:panels.size}),
  dispose(){disposed=true;group.removeFromParent();for(const a of assets)a.dispose();for(const m of mats)m.dispose();}};
}
