import {mountBastion} from './bastion-rx-rig.js';
export {preloadBastion} from './bastion-rx-rig.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {BASTION_RX} from './m10-bastion-rx.js?v=rx2';

const materialColor=Object.freeze({
 carbon:0x202731,steel:0x68707a,black:0x070b11,oxide:0x654130,paint:0x8c4c35,mark:0xd9a269,
 hot:0xff944a,amber:0xffc98d,teal:0x8de4ec
});
const plans=new WeakMap();
function patinaMap(T){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas'),n=128;c.width=n;c.height=n;const ctx=c.getContext('2d');
 if(!ctx)return null;
 const pixels=ctx.createImageData(n,n);let seed=7751;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const dull=Math.max(0,Math.sin(.148*x+.062*y)*Math.cos(.093*y-.042*x)-.36);
  const c0=238-45*dull-rng()*17,i=(y*n+x)*4;
  pixels.data[i]=c0;pixels.data[i+1]=c0*.973;pixels.data[i+2]=c0*.956;pixels.data[i+3]=255;
 }
 ctx.putImageData(pixels,0,0);
 for(let i=0;i<48;i++){
  const x=rng()*128,y=rng()*128,d=2+rng()*9;
  ctx.strokeStyle=i%3?'rgba(33,23,20,.26)':'rgba(237,217,180,.35)';
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+d,y+.24*d);ctx.stroke();
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;return t;
}
function kit(T){
 if(plans.has(T))return plans.get(T);
 const standard=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const m={carbon:standard(materialColor.carbon,.53,.74),steel:standard(materialColor.steel,.37,.77),
  black:standard(materialColor.black,.9,.13),oxide:standard(materialColor.oxide,.84,.42),
  paint:standard(materialColor.paint,.69,.32),mark:standard(materialColor.mark,.61,.41),
  hot:glow(materialColor.hot),amber:glow(materialColor.amber),teal:glow(materialColor.teal)};
 const map=patinaMap(T);if(map)for(const id of ['paint','carbon','oxide','steel'])m[id].map=map;
 const groups=new Map(),tmp=new T.Object3D();
 function tess(name,g,mat,x,y,z,rx=0,ry=0,rz=0){
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();
  g.applyMatrix4(tmp.matrix);if(g.index){const old=g;g=g.toNonIndexed();old.dispose();}
  if(!groups.has(name))groups.set(name,new Map());
  const byMat=groups.get(name);if(!byMat.has(mat))byMat.set(mat,[]);byMat.get(mat).push(g);
 }
 function shell(name,x,y,z,w,h,d,m0,bevel=.035,r=0){
  const px=w*.5,py=h*.5,k=Math.min(.18,w*.18,h*.19),curve=new T.Shape();
  curve.moveTo(-px+k,-py);curve.lineTo(px-k,-py);curve.lineTo(px,-py+k);
  curve.lineTo(px,py-k);curve.lineTo(px-k,py);curve.lineTo(-px+k,py);curve.lineTo(-px,py-k);curve.lineTo(-px,-py+k);
  curve.closePath();
  const g=new T.ExtrudeGeometry(curve,{depth:d,steps:1,bevelEnabled:bevel>0,bevelThickness:bevel*.6,bevelSize:bevel,bevelSegments:1,curveSegments:1});
  g.translate(0,0,-d*.5);tess(name,g,m0,x,y,z,0,0,r);
 }
 function block(name,x,y,z,w,h,d,mat){tess(name,new T.BoxGeometry(w,h,d),mat,x,y,z);}
 function round(name,x,y,z,rt,rb,h,mat,axis='y',s=12){
  tess(name,new T.CylinderGeometry(rt,rb,h,s,1),mat,x,y,z,axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0);
 }
 function strut(name,x1,y1,z1,x2,y2,z2,r,mat,s=8){
  const p=new T.Vector3(x1,y1,z1),q=new T.Vector3(x2,y2,z2);const v=q.clone().sub(p);
  tmp.position.copy(p.lerp(q,.5));tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());tmp.updateMatrix();
  const indexed=new T.CylinderGeometry(r,r,v.length(),s,1),g=indexed.toNonIndexed();indexed.dispose();g.applyMatrix4(tmp.matrix);
  if(!groups.has(name))groups.set(name,new Map());
  const byMat=groups.get(name);if(!byMat.has(mat))byMat.set(mat,[]);byMat.get(mat).push(g);
 }
 // Interlocking cast armor, vented power frame, sealed viewport, fixed rear exchangers.
 shell('body',0,1.90,0,1.30,1.03,.82,'carbon',.07);
 shell('body',0,2.38,.025,1.43,.44,.77,'paint',.045);
 shell('body',0,1.46,.06,1.04,.36,.71,'steel',.041);
 shell('body',0,1.22,.11,.73,.32,.56,'black',.031);
 shell('body',0,2.84,-.075,.50,.40,.45,'steel',.045);
 shell('body',0,2.83,-.325,.43,.205,.048,'black',.027);
 block('body',0,2.838,-.359,.32,.051,.011,'amber');
 for(const s of [-1,1]){
  shell('body',s*.83,2.42,.022,.56,.47,.70,'carbon',.049,s*.1);
  shell('body',s*.83,2.46,.032,.445,.299,.724,'paint',.021,s*.1);
  for(const z of [-.22,.21])round('body',s*.77,2.609,z,.066,.066,.042,'steel','y',6);
  shell('body',s*.43,2.24,.473,.40,.74,.205,'steel',.042);
  shell('body',s*.43,2.24,.598,.335,.65,.045,'black',.022);
  for(let i=0;i<7;i++){
   block('body',s*.43,1.964+i*.092,.633,.313,.048,.052,'oxide');
   block('radiators',s*.43,1.992+i*.092,.655,.258,.019,.011,'hot');
  }
  for(const x of [s*.43-.145,s*.43+.145])for(const y of [2.55,1.94])
   round('body',x,y,.655,.029,.029,.041,'steel','z',6);
  for(const zz of [0,.16,.31])strut('body',s*.67,2.47,zz,s*.50,1.45,zz+.14,.042,'black');
 }
 // The central reactor sits inset; its armored shutter actually opens away.
 shell('core',0,1.88,-.414,.59,.63,.162,'black',.029);
 round('core',0,1.88,-.52,.252,.252,.124,'oxide','z',12);
 round('core',0,1.88,-.58,.192,.192,.149,'teal','z',12);
 for(let i=0;i<8;i++){
  const a=i/8*Math.PI*2;
  round('core',.226*Math.cos(a),1.88+.226*Math.sin(a),-.627,.031,.031,.04,'steel','z',6);
 }
 shell('chestLeft',-.174,1.88,-.542,.327,.57,.122,'paint',.033);
 shell('chestRight',.174,1.88,-.542,.327,.57,.122,'paint',.033);
 block('chestLeft',-.223,1.88,-.611,.052,.356,.023,'mark');
 block('chestRight',.223,1.88,-.611,.052,.356,.023,'mark');
 // Calf and suspension assemblies, mounting plates, and a visible amber knee eye.
 for(const s of [-1,1]){
  const n=s<0?'legL':'legR',x=s*.46;
  shell(n,x,.21,-.19,.555,.33,.79,'black',.043);
  shell(n,x,.32,-.21,.50,.10,.69,'steel',.026);
  shell(n,x,.675,.01,.46,.61,.40,'carbon',.033);
  shell(n,x,1.17,.04,.48,.30,.45,'paint',.029);
  round(n,x,.98,-.10,.181,.181,.23,'steel','z');
  round(n,x,.98,-.238,.143,.143,.075,'oxide','z');
  round(n,x,.98,-.29,.108,.108,.051,'amber','z');
  for(const dx of [-.17,.17]){
   strut(n,x+dx,.38,.09,x+dx,.90,.05,.052,'oxide');
   strut(n,x+dx,.78,.06,x+dx,1.19,.19,.037,'steel');
  }
  for(let i=0;i<3;i++)block(n,x,.135,-.48+i*.16,.47,.044,.081,'oxide');
 }
 // Droppable shield: profile, hinge, rails, recognizable silhouette and chevrons.
 shell('shield',0,0,0,2.03,1.64,.24,'carbon',.06);
 shell('shield',0,0,-.153,1.82,1.436,.096,'paint',.034);
 shell('shield',0,0,-.215,1.70,1.254,.025,'black',.023);
 for(const side of [-1,1]){
  shell('shield',side*.89,0,-.194,.153,1.24,.094,'steel',.025);
  shell('shield',side*.64,.232,-.235,.108,.60,.031,'mark',.01,side*-.38);
  for(const yy of [-.69,0,.69])round('shield',side*.853,yy,-.257,.052,.052,.056,'steel','z',6);
 }
 for(const y of [-.70,.70])shell('shield',0,y,-.132,1.84,.12,.112,'oxide',.025);
 block('shield',0,.407,-.235,.449,.044,.018,'hot');
 // Separate articulated hammer. The whole FX and depiction are game assets only.
 shell('arm',.93,2.07,-.04,.35,.48,.40,'carbon',.031,-.10);
 round('arm',.98,1.79,-.025,.17,.17,.31,'steel','z');
 shell('hammer',0,-.292,0,.236,.53,.238,'carbon',.04);
 round('hammer',0,-.77,0,.072,.089,.51,'steel','y');
 shell('hammer',0,-1.03,0,.62,.34,.49,'oxide',.065);
 shell('hammer',0,-1.037,-.27,.477,.218,.088,'steel',.043);
 block('hammer',0,-1.034,-.334,.282,.042,.032,'hot');
 // Bundle static draw calls by state and surface; only the moving assemblies remain independent.
 const built=[...groups].map(([name,map])=>[name,[...map].map(([k,all])=>{
  const merged=mergeGeometries(all,false);all.forEach(g=>g.dispose());return{geometry:merged,material:m[k]};
 })]);
 const ring=new T.RingGeometry(.9,1,48);ring.rotateX(-Math.PI/2);
 const value={built,ring};plans.set(T,value);return value;
}
export function createBastionModel(T,{low=false}={}){
 const {built,ring}=kit(T),root=new T.Group(),parts={};root.name='BASTION-RX';root.userData.form='bulwark';
 for(const [name,batch] of built){
  const g=new T.Group();g.name='rx-'+name;root.add(g);parts[name]=g;
  for(const o of batch)g.add(new T.Mesh(o.geometry,o.material));
 }
 const waveMaterial=new T.MeshBasicMaterial({color:0xff873f,side:T.DoubleSide,transparent:true,opacity:.8,depthWrite:false,toneMapped:false});
 const wave=new T.Mesh(ring,waveMaterial);wave.position.y=.044;wave.visible=false;root.add(wave);
 const attach={x:-1.04,y:1.44,z:-.85};parts.shield.scale.set(.68,1.35,1);parts.shield.position.set(attach.x,attach.y,attach.z);parts.hammer.position.set(1.05,1.90,.03);
 const drive=mountBastion(T,root,parts,waveMaterial,low);
 function fallback(e,time){
  const rx=e?.rx;if(!rx)return;
  const drop=rx.reactorOpen ? .27 : 0;
  parts.body.position.y=parts.radiators.position.y=parts.core.position.y=parts.chestLeft.position.y=parts.chestRight.position.y=parts.arm.position.y=-drop;
  parts.core.visible=rx.reactorOpen;parts.radiators.visible=rx.phase===1;
  parts.chestLeft.position.x=rx.reactorOpen?-.31:0;
  parts.chestRight.position.x=rx.reactorOpen ? .33 : 0;
  const speed=Math.hypot(e.motionX||0,e.motionZ||0),stride=rx.reactorOpen?0:Math.min(.13,speed*.053)*Math.sin(time*(rx.phase===3?9:5.7));
  parts.legL.position.z=stride;parts.legR.position.z=-stride;
  const wind=rx.windup,progress=wind?T.MathUtils.clamp((time-wind.began)/Math.max(.01,wind.until-wind.began),0,1):0;
  parts.hammer.position.y=1.90-drop;
  parts.hammer.rotation.x=wind?wind.kind==='burst'?-.24:-(.22+progress*1.72):rx.waveAt!==null?.64:stride;
  if(rx.phase===3){
   const t=Math.max(0,time-rx.changedAt);parts.shield.visible=t<.75;
   parts.shield.position.set(attach.x-1.6*t,attach.y-2.7*t,attach.z+.31*t);parts.shield.rotation.z=t*1.82;
  }else{
   parts.shield.visible=true;parts.shield.position.set(rx.reactorOpen?-1.64:attach.x,rx.reactorOpen?attach.y-.1:attach.y,rx.reactorOpen ? .05 : attach.z);parts.shield.rotation.z=0;
  }
 }
 root.userData.animate=(clock,_phase,_moving,e,time=clock)=>{
  const rx=e?.rx;if(!rx)return;
  if(!drive?.(e,time))fallback(e,time);
  const pulsing=rx.waveAt!=null;
  wave.visible=pulsing;
  if(pulsing){
   const r=Math.max(.2,Math.min(BASTION_RX.waveRadius,(time-rx.waveAt)*BASTION_RX.waveSpeed));
   wave.scale.set(r,1,r);waveMaterial.opacity=Math.max(.15,.83-r*.043);
  }
 };
 return root;
}
