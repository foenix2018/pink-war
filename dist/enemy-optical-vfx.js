// Cosmetic sprites only; camera depth test handles solid occluders without scene raycasts.
import * as T from './vendor/three.webgpu.min.js';
let glow,beam;const probeForms=new Set(['probe']), materials=new WeakMap(),radars=new WeakMap();
function tex(){
 if(glow)return glow;
 const c=globalThis.document?.createElement?.('canvas');
 if(c){c.width=128;c.height=64;}
 const ctx=c?.getContext?.('2d'),im=ctx?.createImageData?.(128,64)??{data:new Uint8Array(128*64*4)};
 for(let y=0;y<64;y++)for(let x=0;x<128;x++){let u=(x-63.5)/64,v=(y-31.5)/32,r=u*u*9+v*v;let a=Math.min(1,.8*Math.exp(-52*r)+.38*Math.exp(-8*r)+.29*Math.exp(-4*u*u-95*Math.abs(v)));let i=4*(y*128+x);im.data.set([255,255,255,Math.round(a*255)],i);}
 if(ctx?.putImageData){ctx.putImageData(im,0,0);glow=new T.CanvasTexture(c);}
 else {glow=new T.DataTexture(im.data,128,64);glow.needsUpdate=true;}
 return glow;
}
const entries=new WeakMap(),pos=new T.Vector3(),eye=new T.Vector3(),dir=new T.Vector3(),q=new T.Quaternion(),tmp=new T.Vector3();
const isRobot=new Set(['stalker','synth','spectre','sp09','seer','bulwark','listener','scuttler','sentinel','se04','brute','probe']);

const sceneBudgets=new WeakMap();
function joinBudget(root,item){
 let scene=root;while(scene.parent)scene=scene.parent;if(!scene.isScene)return;
 if(item.budget?.scene===scene)return;
 item.budget?.items.delete(item);let b=sceneBudgets.get(scene);
 if(!b){const mobile=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches;
  b={scene,items:new Set(),last:-1e9,max:mobile?6:14,scans:mobile?2:5};sceneBudgets.set(scene,b);
  const old=scene.onBeforeRender;
  scene.onBeforeRender=function(renderer,sc,cam,...args){old?.call(this,renderer,sc,cam,...args);const now=performance.now();
   if(now-b.last<100)return;b.last=now;cam.getWorldPosition(eye);let list=[];
   for(const a of b.items){a.admitted=false;a.showScan=false;if(a.released||!a.active||!alive(a.anchor)){a.sync();continue;}
    a.anchor.getWorldPosition(pos);const dist=pos.distanceToSquared(eye);if(dist<33*33){tmp.copy(pos).project(cam);if(Math.abs(tmp.x)<1.17&&Math.abs(tmp.y)<1.17&&tmp.z<1&&tmp.z>=-1)list.push([dist,a]);}a.sync();}
   list.sort((a,c)=>a[0]-c[0]);let rad=0;for(let i=0;i<Math.min(b.max,list.length);i++){const a=list[i][1];a.admitted=true;a.showScan=a.radar&&rad++<b.scans;a.sync();}
  };
 }
 b.items.add(item);item.budget=b;
}
function alive(o){for(;o;o=o.parent)if(!o.visible)return false;return true;}
export function optic(root,anchor,material,{color,axis=[0,0,-1],radius=.19,pos:offset=[0,0,0],radar=false,follow=null}={}){
 if(!root||!anchor||!material||entries.has(root))return;
 let sm=new T.SpriteMaterial({map:tex(),transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,toneMapped:false});
 let s=new T.Sprite(sm);s.name='PW / reflet optique';s.scale.set(radius*2.7,radius,1);s.position.fromArray(offset);anchor.add(s);
 const localAxis=new T.Vector3(...axis).normalize();let shaft;
 if(radar){
 // A narrow tapered optical sheet, not a terrain detector. Ordinary depth testing
 // clips the sheet at wall fragments; no gameplay or aiming ray is generated.
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.045,-1.7,-3.15,.045,-1.7,-3.15],3));
 let bm=new T.MeshBasicMaterial({color:0xff1622,side:T.DoubleSide,transparent:true,opacity:.25,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 shaft=new T.Mesh(geo,bm);shaft.name='PW / ligne scanner';anchor.add(shaft);shaft.position.copy(s.position);
 }
 let state={anchor,radar,admitted:true,showScan:true,active:true,released:false,sync(){s.visible=this.active&&this.admitted;if(shaft)shaft.visible=this.active&&this.showScan;},
 tick(now,off){if(follow)follow(s.position);this.active=!off;joinBudget(root,this);this.sync();if(shaft){shaft.rotation.y=.72*Math.sin(now*1.7);}sm.color.copy(color||material.emissive||material.color);if(!sm.color||Math.max(sm.color.r,sm.color.g,sm.color.b)<.008||material.visible===false||(material.emissive&&material.emissiveIntensity<=0)){this.active=false;this.sync();}},
 dispose(){state.released=true;state.budget?.items.delete(state);s.removeFromParent();sm.dispose();if(shaft){shaft.removeFromParent();shaft.geometry.dispose();shaft.material.dispose();}entries.delete(root);}};
 s.onBeforeRender=(renderer,scene,cam)=>{s.getWorldPosition(pos);cam.getWorldPosition(eye);dir.subVectors(eye,pos);let d=dir.length();dir.normalize();anchor.getWorldQuaternion(q);tmp.copy(localAxis).applyQuaternion(q);let cone=T.MathUtils.smoothstep(tmp.dot(dir),.02,.72);sm.opacity=.87*cone*(1-T.MathUtils.smoothstep(d,8,33));};
 root.addEventListener('removed',state.dispose);entries.set(root,state);return state;
}
export function attachS19(root,visual){
 const ruby=visual.getObjectByName('IRIS_07__ruby_emission_eye')||visual.getObjectByName('IRIS 07 / ruby emission eye');if(!ruby)return;
 return optic(root,visual,ruby.material,{radius:.27,color:new T.Color(0xff263a),pos:[0,.55,-.695],radar:true});
}
export function tickOptic(root,time,off=false){entries.get(root)?.tick(time,off);}
const scanned=new WeakMap();
export function updateRobotOptic(root,time,off){
 if(!isRobot.has(root.userData.form)||root.userData.form==='probe'||['sp09','se04','brute','sentinel'].includes(root.userData.form))return; // SP-09 ships with a dedicated locking glint; never double it.
 if(entries.has(root)){tickOptic(root,time,off);return;}
 const attempt=scanned.get(root)||{n:0,t:-Infinity};if(!root.visible||time-attempt.t<(attempt.n<3?1:6))return;
 attempt.n++;attempt.t=time;scanned.set(root,attempt);
 let top=null;const u=root.userData;
 if(u.form==='scuttler'&&u.optics){const bone=root.getObjectByName('rpt17-central-eye')||root.getObjectByName('pelvis');if(bone){optic(root,bone,u.optics,{pos:bone.name==='pelvis'?[0,.015,-.85]:[0,0,-.013],radius:.19});tickOptic(root,time,off);return;}}
 if(u.form==='spectre'){const h=root.getObjectByName('sensor-head');let mat;root.traverse(m=>{if(!mat&&m.isSkinnedMesh&&m.material?.isMeshBasicMaterial&&m.material.color?.r>.12&&m.material.color.r>m.material.color.g*1.6)mat=m.material;});if(h&&mat){optic(root,h,mat,{pos:[0,.101,-.162],radius:.19});tickOptic(root,time,off);return;}}
 root.traverse(m=>{
  if(!m.isMesh||!alive(m)||Array.isArray(m.material))return;const mat=m.material;
  const named=/\b(optique|optics|ruby emission eye|eye|visor)\b/i.test([m.name,mat?.name,mat?.userData?.reco1Key].join(' ').replace(/[_/]/g,' '));
  if(!mat||!named&&mat!==u.optics||(!mat.isMeshBasicMaterial&&!(mat.emissiveIntensity>0&&mat.emissive?.getHex())))return;
  if(/reactor|thoracic|weapon|muzzle/i.test([m.name,mat.name].join(' ')))return;
  const g=m.geometry,p=g?.attributes?.position;if(!p)return;
  // Restrict batched materials to the head-bone subset. Never place the flare at
  // a material centroid which also contains glowing body or weapon trims.
  let idx=-1,bone;const si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  if(m.isSkinnedMesh){idx=m.skeleton.bones.findIndex(b=>/^(sensor-head|mixamorigHead|head|head\.x|rpt17-central-eye|.*:head)$/i.test(b.name));if(idx<0&&m.material?.userData?.reco1Key==='optics'&&si)idx=si.getX(0);if(idx<0)return;bone=m.skeleton.bones[idx];}
  if(!named&&!bone)return;
  let min=new T.Vector3(Infinity,Infinity,Infinity),max=new T.Vector3(-Infinity,-Infinity,-Infinity),n=0;
  for(let i=0;i<p.count;i++){if(bone&&(si.getX(i)!==idx||sw.getX(i)<.6))continue;tmp.fromBufferAttribute(p,i);min.min(tmp);max.max(tmp);n++;}
  if(!n)return;
  const center=min.clone().add(max).multiplyScalar(.5);
  let forward=(u.reco1||u.form==='bulwark'||u.form==='sp09'||u.form==='sentinel')?1:-1;
  center.z=forward>0?max.z+.012:min.z-.012;
  let follow=null;
  if(bone){const bind=center.clone().applyMatrix4(m.bindMatrix).applyMatrix4(m.skeleton.boneInverses[idx]);if(m.bindMode==='detached'){const boundBone=bone;follow=p=>{p.copy(bind).applyMatrix4(boundBone.matrixWorld).applyMatrix4(m.bindMatrixInverse);};follow(center);bone=null;}else center.copy(bind);}
  let candidate={m,bone,center,forward,follow,score:(bone?4:0)+(named?2:0)+(mat===u.optics?3:0)};if(!top||candidate.score>top.score)top=candidate;
 });
 if(top){const {m,bone,center,forward,follow}=top;optic(root,bone||m,m.material,{axis:[0,0,forward],pos:center.toArray(),radius:.22,follow});tickOptic(root,time,off);}
}
// Pick a real front-facing vertex from an explicitly identified authored optical
// material. Names alone on arbitrary level props, humans and cores are not used.
export function authoredEye(owner,visual,mode){
 const visibleInModel=o=>{for(;o&&o!==visual;o=o.parent)if(!o.visible)return false;return true;};
 const tests={
  prime:(m,n)=>m==='Iris'&&n.some(s=>s==='Visor'),
  nyx:(m,n)=>m==='Iris'&&n.some(s=>s==='Mask'),
  cerbere:m=>m==='Optiques magenta',
  bastion:m=>m==='10 | Optique',
  brute:m=>m==='10 | Optique',
  se04:(m,n)=>/Cyan optic|Optical center/.test(m)&&n.some(s=>/head.optic/i.test(s)),
  sentinel:m=>m==='SE03_Optique'
 };
 if(entries.has(owner)||!tests[mode])return false;
 let best=null,front=['cerbere','bastion','brute','sentinel','se04'].includes(mode)?1:-1;const camMat=new T.Matrix4();visual.updateWorldMatrix(true,true);camMat.copy(visual.matrixWorld).invert();
 visual.traverse(m=>{const mat=m.material;if(!m.isMesh||!visibleInModel(m)||!mat?.emissive||!mat.emissiveIntensity||!mat.emissive.getHex())return;
  let tags=[];for(let p=m;p;p=p.parent){tags.push(p.name);if(p===visual)break;}if(!tests[mode](mat.name,tags))return;
  let pos=m.geometry?.attributes.position;if(!pos)return;
  const idx=m.geometry.attributes.skinIndex,weights=m.geometry.attributes.skinWeight;
  const head=m.skeleton?.bones.findIndex(b=>b.name==='Head')??-1;if((mode==='brute'||mode==='bastion')&&head<0)return;
  const t=new T.Vector3();for(let i=0;i<pos.count;i++){
   if(head>=0&&idx&&weights&&(idx.getX(i)!==head||weights.getX(i)<.6))continue;
   if(m.isSkinnedMesh)m.getVertexPosition(i,t);else t.fromBufferAttribute(pos,i);
   t.applyMatrix4(m.matrixWorld).applyMatrix4(camMat);
   const score=front*t.z-Math.abs(t.x)*.35;
   if(!best||score>best.score)best={score,m,i,mat};
  }
 });
 if(!best)return false;
 const {m,i,mat}=best,v=new T.Vector3(),axis=new T.Vector3(0,0,front),axisEnd=new T.Vector3();visual.localToWorld(axisEnd.copy(axis));let origin=visual.localToWorld(new T.Vector3());m.worldToLocal(axisEnd);m.worldToLocal(origin);axisEnd.sub(origin).normalize();
 const follow=p=>{m.getVertexPosition(i,v);p.copy(v).addScaledVector(axisEnd,.009);};
 let center=new T.Vector3();follow(center);optic(owner,m,mat,{axis:axisEnd.toArray(),pos:center.toArray(),radius:mode==='prime'?.52:mode==='nyx'?.29:.24,follow});return true;
}
