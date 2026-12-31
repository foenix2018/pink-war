import {readVesper,furnishVesper} from './i2-vesper.js?v=1';
import {registerCampaignFixture} from './campaign-optics.js?v=1';
import {i2RailVisible} from './i2-tunnel-kit.js';
import {i2PlatformCanopy} from './i2-platform-kit.js';
import {i2AuxIndicator} from './i2-motor-kit.js';
import {i2PostalWagon} from './i2-train-kit.js';
import {i2ServiceProgress,i2ServiceShutter} from './i2-service-kit.js';
// Interlude II: scene kit only. The original grid, patrol AI, collisions and story are owned by i2-play.js.
import {I2_THEME,I2_MATERIALS,decorateTile} from './i2-dressing.js?v=i2-postal-final-1';
import {installProbeS19V3,S19_V3_ASSET} from './probe-s19-v3.js';
import {i2OpticState,i2OpticOpacity,i2CurrentControl} from './i2-optic-feedback.js';

import {i2StationSpec,i2StationState} from './i2-station-kit.js';

const I2_LITE=new URL('./assets/enemies/sonde-s19-i2-lite.glb',import.meta.url).href;
let liteProbe=null,probeDetail='full';
function loadLiteProbe(){
 return liteProbe??=import('./vendor/s19-gltf-loader.js').then(async({GLTFLoader,cloneS19})=>{
  const loader=new GLTFLoader();
  try{
   const {scene}=await loader.loadAsync(I2_LITE);
   probeDetail='lite';return {scene,cloneS19};
  }catch{
   const {scene}=await loader.loadAsync(S19_V3_ASSET);
   probeDetail='full-fallback';return {scene,cloneS19};
  }
 });
}

function rng(seed){
 let x=seed|0;
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
}
function enamel(T){
 const tiles=new Map(),finishes=new Map();
 function tile(key){
  if(tiles.has(key))return tiles.get(key);
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d'),random=rng(521+key.charCodeAt(0)*1337);
  const image=g.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const k=(y*256+x)*4,v=Math.min(255,Math.max(150,218+random()*30+8*Math.sin(x*.109+y*.06)+7*Math.cos(y*.14-x*.074)));
   image.data[k]=v;image.data[k+1]=v;image.data[k+2]=v;image.data[k+3]=255;
  }
  g.putImageData(image,0,0);
  if(key==='stone'){
   for(let i=0;i<94;i++){
    const x=random()*256,y=random()*256,R=4+random()*29;
    const blot=g.createRadialGradient(x,y,0,x,y,R);blot.addColorStop(0,i%3?'#14212a2b':'#f9ffff26');blot.addColorStop(1,'#42576500');
    g.fillStyle=blot;g.fillRect(x-R,y-R,2*R,2*R);
   }
   for(let i=0;i<270;i++){g.fillStyle=i%2?'#252d343b':'#fff4';g.fillRect(random()*256,random()*256,1+random()*2,1.15);}
  }else if(key==='tread'){
   for(let i=0;i<13;i++)for(let j=0;j<13;j++){
    g.save();g.translate(i*21+3,j*21+3);g.rotate(((i+j)%2?1:-1)*.86);
    g.fillStyle='#19232c80';g.fillRect(-2,-6,5,13);g.fillStyle='#fff9';g.fillRect(-2,-6,2,12);g.restore();
   }
  }else if(key==='hazard'){
   g.fillStyle='#20262b';for(let i=-5;i<10;i++){
    g.beginPath();g.moveTo(i*56,0);g.lineTo(i*56+25,0);g.lineTo(i*56-127,256);g.lineTo(i*56-152,256);g.fill();
   }
  }else if(key==='paper'){
   for(let i=0;i<40;i++){g.fillStyle=i%3?'#804c2141':'#fff4';g.fillRect(0,(i*6.37)%256,256,.75);}
   g.fillStyle='#8c60292b';g.fillRect(0,0,9,256);g.fillRect(247,0,9,256);
  }else{
   for(let i=0;i<410;i++){
    const x=random()*256,y=random()*256;
    g.fillStyle=i%3?'#fff2':'#171e2270';g.fillRect(x,y,key==='brush'?12+random()*83:2+random()*12,.55+random()*.85);
   }
   g.strokeStyle='#242e344b';g.lineWidth=2;g.strokeRect(2,2,252,252);
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tiles.set(key,tex);return tex;
 }
 return key=>{
  if(finishes.has(key))return finishes.get(key);
  const [color,roughness,metalness,pattern,opacity=1]=I2_MATERIALS[key];
  const m=pattern?new T.MeshStandardMaterial({color,roughness,metalness,opacity,transparent:opacity<1,depthWrite:opacity===1,map:tile(pattern),bumpMap:tile(pattern),bumpScale:pattern==='tread'?.025:pattern==='stone'?.027:.009}):
   new T.MeshBasicMaterial({color,toneMapped:false});
  finishes.set(key,m);return m;
 };
}
export function createWorld(T,host,onBuild){
 let art,decor,contact;
 async function prepare(){
  try{art=await readVesper(T)}catch(e){console.warn('I2 • décor de secours',e)}
 }
 const box=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,12),ball=new T.SphereGeometry(.5,12,8),roller=tube.clone().rotateZ(Math.PI/2);
 const shape=new T.Shape();
 for(const [i,[x,y]] of [[-.43,-.5],[.43,-.5],[.5,-.43],[.5,.43],[.43,.5],[-.43,.5],[-.5,.43],[-.5,-.43]].entries())(i?shape.lineTo:shape.moveTo).call(shape,x,y);
 shape.closePath();
 const bevel=new T.ExtrudeGeometry(shape,{depth:.88,bevelEnabled:true,bevelSize:.034,bevelThickness:.045,bevelSegments:1,curveSegments:1});
 bevel.center();bevel.computeBoundingBox();const size=bevel.boundingBox.getSize(new T.Vector3());bevel.scale(1/size.x,1/size.y,1/size.z);
 // Normalize the extruded shape’s cap/side UVs to the same system as the box template.
 const uv=bevel.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+.5,uv.getY(i)+.5);uv.needsUpdate=true;
 const set={box,tube,ball,roller,bevel},mat=enamel(T),dummy=new T.Object3D();
 let serviceExit,auxLamp,trainFar;
 let group,hemi,sun,train,dust,lights,beacon,theme,batches,lamps,tablets,dynamicRay,labels,clockStats,powered,blackout,glows,sondes,haloMap,scanMap;
 const shadow=new T.MeshBasicMaterial({color:0x101419,opacity:.23,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const shaft=new T.PlaneGeometry(1,1).rotateX(-Math.PI*.5),plate=new T.PlaneGeometry(1,1);
 function add(dest,key,x,y,z,w,h,d,shape='box',rot=0,roll=0){
  const geom=set[shape],m=mat(key);
  if(dest.isGroup){const p=new T.Mesh(geom,m);p.position.set(x,y,z);p.scale.set(w,h,d);p.rotation.set(0,rot,roll);dest.add(p);return p;}
  const id=key+'/'+shape;
  if(!dest.has(id))dest.set(id,{geom,m,parts:[]});
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,rot,roll);dummy.updateMatrix();
  dest.get(id).parts.push(dummy.matrix.clone());
 }
 function batch(dest,source,onBatch){
  let count=0;
  for(const [id,{geom,m,parts}] of source){
   const inst=new T.InstancedMesh(geom,m,parts.length);
   for(let i=0;i<parts.length;i++)inst.setMatrixAt(i,parts[i]);
   inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();dest.add(inst);onBatch?.(id,inst,m);count+=parts.length;
  }
  return count;
 }
 function sign(text,x,y,z,scale,color,angle=null){
  const c=document.createElement('canvas');c.width=384;c.height=100;const g=c.getContext('2d');
  g.fillStyle='#13222b';g.fillRect(0,0,384,100);
  g.strokeStyle='#436477';g.lineWidth=4;g.strokeRect(2,2,380,96);
  g.fillStyle=color;g.fillRect(13,16,6,68);g.font='800 44px system-ui';g.textAlign='center';g.fillText(text,197,66,326);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const o=angle===null?new T.Sprite(new T.SpriteMaterial({map:tex})):new T.Mesh(plate,new T.MeshBasicMaterial({map:tex}));
  o.scale.set(scale,scale*100/384,1);if(angle!==null)o.rotation.y=angle;
  o.position.set(x,y,z);group.add(o);labels.push(o);return o;
 }
 function makeTrain(){
  train=new T.Group();train.name='Convoi postal';group.add(train);const b=new Map(),p=(...a)=>add(b,...a);
  for(let n=0;n<3;n++)i2PostalWagon((k,x,y,z,...a)=>p(k,x,y,z+n*5.2,...a),n);
  batch(train,b);
 }
 function stationDisplay(spec){
  const c=document.createElement('canvas');c.width=384;c.height=192;
  const g=c.getContext('2d'),accent=spec.accent;
  g.fillStyle='#192632';g.fillRect(0,0,384,192);
  for(let y=2;y<192;y+=4){g.fillStyle='#b8e4ff0b';g.fillRect(0,y,384,1);}
  g.strokeStyle='#768f9e';g.lineWidth=4;g.strokeRect(2,2,380,188);
  g.fillStyle=accent;g.fillRect(12,13,5,45);g.font='800 32px system-ui';g.fillText(spec.title,28,47,334);
  g.fillStyle='#a5bdc8';g.font='700 18px monospace';g.fillText('VESPER / '+spec.tag,27,73);
  g.strokeStyle=accent;g.fillStyle=accent;g.lineWidth=2;
  if(spec.style==='registre'||spec.style==='preuve'){
   for(let i=0;i<4;i++){const y=104+i*17;g.strokeRect(28,y-7,8,8);g.fillRect(49,y-5,122+(i*29%71),2);}
   g.strokeRect(285,91,57,70);g.fillRect(296,106,35,3);g.fillRect(296,120,31,2);g.fillRect(296,134,25,2);
  }else if(spec.style==='plan'){
   g.beginPath();g.moveTo(38,148);g.lineTo(117,148);g.lineTo(117,104);g.lineTo(234,104);g.lineTo(234,138);g.lineTo(337,138);g.stroke();
   for(const [x,y] of [[38,148],[117,148],[117,104],[234,104],[234,138],[337,138]])g.fillRect(x-4,y-4,8,8);
  }else if(spec.style==='sas'){
   g.strokeRect(137,90,110,73);g.beginPath();g.moveTo(192,91);g.lineTo(192,162);g.stroke();g.fillRect(178,124,5,14);g.fillRect(201,124,5,14);
  }else{
   g.beginPath();g.moveTo(41,143);g.lineTo(107,143);g.lineTo(107,111);g.lineTo(206,111);g.lineTo(206,143);g.lineTo(335,143);g.stroke();
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=2;return new T.MeshBasicMaterial({map:tex,color:0xbbc5c6,toneMapped:false});
 }
 function makeStation(item,sector){
  const spec=i2StationSpec(sector,item.k);
  const o=item.o=new T.Group();o.name='Pupitre '+item.k+' / '+spec.title;o.position.set(item.x,0,item.z);group.add(o);
  if(decor)o.add(decor.mesh('Borne'));
  else{
  const b=new Map(),p=(...a)=>add(b,...a);
  p('iron',0,.085,0,.81,.17,.71,'bevel');p('dark',0,.51,0,.64,.85,.58,'bevel');
  p('paint',0,.55,.301,.51,.61,.038,'bevel');p('edge',.175,.53,.324,.035,.16,.022,'bevel');
  // Cable glands and black corrugated feeds are recessed into each station’s base.
  for(const x of [-.215,.215]){
   p('edge',x,.255,-.30,.115,.078,.115,'tube');
   p('rubber',x,.17,-.31,.066,.16,.066,'tube');
   p('iron',x,.114,.28,.041,.018,.041,'tube');
  }
  for(const y of [.40,.455,.51,.565,.62])p('dark',-.117,y,.323,.162,.016,.012,'bevel');
  p('iron',0,1.015,0,.81,.11,.70,'bevel');
  p('dark',0,1.185,-.172,.65,.36,.25,'bevel');
  p('edge',0,1.203,-.044,.582,.31,.022,'bevel');
  if(spec.style==='courant'){
   p('warning',0,1.081,.146,.35,.024,.195,'bevel');
   p('dark',0,1.115,.143,.213,.063,.151,'bevel');
   p('rust',0,1.155,.177,.163,.042,.063,'bevel');
  }else if(spec.style==='preuve'){
   p('iron',0,1.078,.14,.56,.035,.251,'bevel');
   p('paper',.045,1.103,.14,.42,.039,.22,'bevel');
   p('cream',.041,1.126,.14,.38,.012,.191,'bevel');
  }else{
   for(let i=0;i<7;i++)p('rubber',-.219+i*.073,1.083,.113,.054,.023,.091,'bevel');
   p('dark',.282,1.08,.177,.131,.020,.185,'bevel');
   p('rust',.282,1.109,.177,.072,.036,.072,'tube');
  }
  batch(o,b);}
  const display=item.display=new T.Mesh(plate,stationDisplay(spec));
  display.position.set(0,1.203,decor?.062:-.031);display.scale.set(.55,.275,1);display.name='Écran / '+spec.title;
  o.add(display);labels.push(display);
  item.status=add(o,'window',0,.994,.356,.47,.036,.02,'bevel');
  item.mark=sign(item.k==='P'?'DOSSIER':item.k==='L'?'LUMIÈRE':spec.tag+'  '+spec.title,item.x,1.82,item.z,1.10,spec.accent);
  const contact=new T.Mesh(shaft,shadow);contact.position.set(item.x,.012,item.z);contact.scale.set(1.16,1,1.02);group.add(contact);
 }
 function softHalo(){
  if(haloMap)return haloMap;
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),a=g.createRadialGradient(32,32,1,32,32,31.9);
  for(const [x,opacity] of [[0,.78],[.12,.51],[.31,.24],[.57,.063],[1,0]])a.addColorStop(x,'rgba(255,255,255,'+opacity+')');
  g.fillStyle=a;g.fillRect(0,0,64,64);
  haloMap=new T.CanvasTexture(c);haloMap.colorSpace=T.SRGBColorSpace;return haloMap;
 }
 function softScan(){
  if(scanMap)return scanMap;
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),im=g.createImageData(64,64);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const radius=1-y/63,edge=Math.sin(Math.PI*x/63);
   const v=Math.round(255*Math.pow(Math.max(0,edge),.45)*Math.min(1,radius*6)*(1-Math.pow(radius,5)*.8));
   const j=(y*64+x)*4;im.data[j]=im.data[j+1]=im.data[j+2]=v;im.data[j+3]=255;
  }
  g.putImageData(im,0,0);scanMap=new T.CanvasTexture(c);return scanMap;
 }
 function makeDrone(d){
  const o=d.o=new T.Group();o.name='Patrouille S-19';group.add(o);
  const fallback=new T.Group();o.add(fallback);
  const b=new Map(),p=(...a)=>add(b,...a);
  p('iron',0,.02,0,1.05,.46,.91,'bevel');p('dark',0,-.21,0,.78,.14,.67,'bevel');
  p('dark',0,.025,.443,.59,.29,.26,'bevel');p('red',0,.032,.566,.28,.14,.056,'ball');
  p('glass',0,.036,.591,.201,.102,.049,'ball');p('red',0,.034,.620,.101,.056,.031,'ball');
  for(const a of [-1,1]){
   p('iron',a*.51,.02,0,.46,.155,.20,'bevel');
   p('dark',a*.813,.023,0,.48,.25,.48,'tube');
   p('edge',a*.813,.15,0,.43,.075,.43,'tube');
   p('red',a*.813,-.122,0,.24,.04,.24,'tube');
  }
  batch(fallback,b);
  // Only the visual from the real campaign probe is mounted; the level AI, cones and interaction remain authoritative.
  const native=new T.Group(),pelvis=new T.Group();
  native.scale.setScalar(.78);native.position.y=-.55*.78;native.rotation.y=Math.PI;pelvis.position.y=.55;
  native.add(pelvis);o.add(native);
  const mobile=globalThis.matchMedia?.('(pointer:coarse)').matches??false;
  const asset=installProbeS19V3(native,pelvis,{showOpenDucts:true,...((mobile||decor)?{load:loadLiteProbe}:{})});
  const rec={native,asset};sondes.push(rec);
  asset?.ready.then(ok=>{
   if(!ok||native.parent!==o)return;
   asset.visual.traverse(m=>{
    if(!m.isMesh)return;
    // The exported Blender helper has no surface material. Do not show it as a white hull.
    if((m.userData?.name??m.name)==='Icosphere'||m.name==='Icosphere'){m.visible=false;return;}
    // Patrols outside the camera need not draw the full campaign probe.
    if(!m.isSkinnedMesh){if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();m.frustumCulled=true;}
   });
   fallback.visible=false;
  });
  d.s19=asset;
  const glow=new T.Sprite(new T.SpriteMaterial({map:softHalo(),transparent:true,opacity:.24,depthWrite:false,depthTest:true,toneMapped:false,blending:T.AdditiveBlending}));
  glow.position.set(0,.09,.57);glow.scale.set(.55,.55,1);o.add(glow);rec.glow=glow;d.opticGlow=glow;d.opticMode=null;
  const geo=new T.BufferGeometry(),uv=new Float32Array(22*6);
  for(let j=0;j<22;j++)uv.set([.5,0,j/22,1,(j+1)/22,1],j*6);
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(22*9),3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  d.cone=new T.Mesh(geo,new T.MeshBasicMaterial({alphaMap:softScan(),transparent:true,opacity:.155,side:T.DoubleSide,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));
  d.cone.frustumCulled=false;group.add(d.cone);d.scanFootprint=new Float32Array(23*2);
 }
 function build(grid,sector,drones,items){
  decor?.dispose();decor=null;
  if(group){
   for(const o of labels){o.material.map.dispose();o.material.dispose();}
   group.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
   for(const o of dynamicRay){o.geometry.dispose();o.material.dispose();}
   for(const halo of glows)halo.material.dispose();
   for(const {native,asset,glow} of sondes){
    glow.material.dispose();
    // Isolate only mutable emissive clones; loaded asset geometries and immutable materials are shared.
    for(const name of ['IRIS 05 / glowing ruby tracking annulus','IRIS 07 / ruby emission eye','IRIS 08 / photonic central pupil','Bottom sensor red emitter']){
     const m=asset?.visual?.getObjectByName(name);if(m?.isMesh)m.material?.dispose();
    }
    native.removeFromParent();
   }
   dust.geometry.dispose();dust.material.dispose();host.remove(group);
  }
  theme=I2_THEME[sector];host.background=new T.Color(theme.sky);host.fog=new T.FogExp2(host.background,theme.fog);
  group=new T.Group();group.name='i2-world';host.add(group);
  labels=[];lamps=[];dynamicRay=[];train=null;batches=new Map();tablets=items;powered=[];blackout=false;glows=[];sondes=[];
  hemi=new T.HemisphereLight(theme.light,0x687078,theme.ambient);group.add(hemi);
  sun=new T.DirectionalLight(sector===3?0xffdbac:0xd9e6f4,theme.sun);sun.position.set(-7,12,5);group.add(sun);
  let partCount,batchCount;
  auxLamp=serviceExit=null;
  if(art){
   host.background.setHex([0x18344a,0x183540,0x172b32,0x292424,0x1d3946][sector]);
   host.fog.color.copy(host.background);host.fog.density=.044;
   decor=furnishVesper(T,group,art,grid,sector,host.background);
   partCount=decor.parts.length;batchCount=group.children.length;
   train=decor.train;trainFar=(grid.length-1)*3;
   for(const light of decor.lights){
    lamps.push(light);
    registerCampaignFixture(group,{position:[light[0],light[4],light[2]],color:light[3],size:[1.45,.034,.22],kind:'ceiling',active:()=>!blackout});
   }
   for(const {title,x,y,z} of decor.boards)sign(title,x,y,z,2.77,'#ffcb8b',0);
   for(const [j,row] of grid.entries())for(const [i,k] of [...row].entries()){
    if(k!=='T')continue;
    for(const [dx,dz,angle] of [[0,1,0],[0,-1,Math.PI],[1,0,Math.PI/2],[-1,0,-Math.PI/2]]){
     if(!'#T'.includes(grid[j+dz][i+dx]))sign('PASSAGE BAS',i*3+dx*1.51,1.48,j*3+dz*1.51,1.43,'#ffb571',angle);
    }
   }
  }else{
  const p=(...a)=>add(batches,...a);
  for(let j=0;j<grid.length;j++)for(let i=0;i<grid[j].length;i++){
   decorateTile(p,grid,sector,i,j);
   const k=grid[j][i],x=i*3,z=j*3,r=(13*j+17*i)%7;
   if(k==='S'){
    const y=sector===2?2.91:3.65;
    p('iron',x,y,z-2.68,3.06,.81,.115);
    sign(theme.name,x,y,z-2.613,2.96,'#ffb571',0);
   }
   if(k==='T'){
    for(const [di,dj,angle] of [[0,1,0],[0,-1,Math.PI],[1,0,Math.PI/2],[-1,0,-Math.PI/2]]){
     if(!grid[j+dj]?.[i+di]||'#T'.includes(grid[j+dj][i+di]))continue;
     sign('PASSAGE BAS',x+di*1.50,1.51,z+dj*1.50,1.26,'#ffb571',angle);
    }
   }
   if(k!=='#'&&k!=='T'&&(k==='D'||k==='S'||(i%4===0&&j%3===0))){
    const ly=sector===0?4.7:sector===2?2.91:5.72,warm=sector===3||r%3===0;
    const led=warm?'amber':'white';
    p('iron',x,ly,z,2.14,.20,.55,'bevel');
    p('dark',x,ly-.110,z,1.98,.058,.40,'bevel');
    for(const side of [-1,1]){
     p('glass',x,ly-.145,z+side*.093,1.85,.034,.112,'bevel');
     for(let n=0;n<10;n++)p(led,x-.827+n*.182,ly-.170,z+side*.093,.132,.014,.084,'box');
    }
    p('iron',x- .70,ly+.33,z,.068,.62,.068);p('iron',x+.70,ly+.33,z,.068,.62,.068);
    lamps.push([x,ly-.33,z,warm?0xffa970:0x83d3f0,ly-.223]);registerCampaignFixture(group,{position:[x,ly-.17,z],color:warm?0xffa970:0x83d3f0,size:[1.85,.034,.22],kind:'ceiling',active:()=>!blackout});
   }
  }
  if(sector===0)i2PlatformCanopy(p,(...light)=>{lamps.push(light);registerCampaignFixture(group,{position:[light[0],light[4]??light[1],light[2]],color:light[3],size:[.6,.05,.20],kind:'ceiling',active:()=>!blackout});},grid);
  // Reuse a light in the existing pool for Mara's lamp, without increasing the light count.
  if(sector===3)lamps.push([20.24,1.78,-.16,0xffb978,1.84,3.8,.47]);
  partCount=batch(group,batches,(id,mesh,on)=>{if(/^(white|amber|teal)\//.test(id))powered.push({mesh,on});}),batchCount=batches.size;batches.clear();
  auxLamp=null;
  if(sector===2&&grid[6]?.[13]==='#'&&grid[7]?.[13]==='A'){
   auxLamp=add(group,'amber',39-.94,2.43,18+1.01,.26,.052,.031,'bevel');
   auxLamp.name='État moteur auxiliaire';auxLamp.command=items.find(o=>o.k==='A');
   sign('MOTEUR AUXILIAIRE',39,2.91,19.483,2.37,'#ffc498',0);
  }
  serviceExit=null;
  if(sector===4){
   const exitX=grid[1].indexOf('X')*3,before=items.filter(o=>o.k==='A'||o.k==='B');
   if(exitX>=0){
    const leaves=[-1,1].map(side=>{
     const root=new T.Group();root.name='Vantail de sortie '+side;
     root.position.set(exitX+side*.409,0,1.01);group.add(root);
     const parts=new Map();i2ServiceShutter((...args)=>add(parts,...args),side);batch(root,parts);
     return {root,side};
    });
    serviceExit={leaves,exitX,before,at:null,progress:0};
    sign('VOIE DE SERVICE',exitX,2.77,1.519,1.95,'#f3bf85',0);
   }
  }
  if(!sector){trainFar=(grid.length-1)*3;makeTrain();}
  }
  for(const item of items){
   if(decor&&sector===3&&item.k==='X'){
    item.mark=sign('MARA VOSS',21,1.7,1.7,1.16,'#ffc586');
    item.desk=true;
   }else makeStation(item,sector);
  }
  contact??=new T.Mesh(shaft,new T.MeshBasicMaterial({map:softHalo(),color:0x030711,transparent:true,opacity:.88,depthWrite:false}));
  contact.visible=false;contact.name='Ombre de contact';group.add(contact);
  for(const d of drones){makeDrone(d);dynamicRay.push(d.cone);}
  lights=Array.from({length:3},()=>{const l=new T.PointLight(0xffaa64,0,10,1.7);group.add(l);return l;});
  glows=lights.map(()=>{
   const material=new T.SpriteMaterial({map:softHalo(),transparent:true,opacity:.23,depthWrite:false,depthTest:true,toneMapped:false,blending:T.AdditiveBlending});
   const sprite=new T.Sprite(material);sprite.name='Halo LED local';sprite.visible=false;
   group.add(sprite);return sprite;
  });
  beacon=new T.PointLight(0xe4c8a9,2,4.2,1.8);group.add(beacon);
  const cols=grid[0].length,rows=grid.length,r=rng(3364+sector),arr=[],drops=sector===0?390:200;
  for(let i=0;i<drops;i++){
   const x=sector===0?20.36+r()*1.28+1.5:r()*cols*3-1.5,y=r()*8,z=r()*rows*3-1.5;arr.push(x,y,z,x+(sector?.018:.059),y+(sector?.016:.145),z);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));
  dust=new T.LineSegments(geo,new T.LineBasicMaterial({color:sector?0xc0c0ad:0xc2e9fe,transparent:true,opacity:sector?.19:.36,depthWrite:false}));group.add(dust);
  clockStats={sector,partCount,batchCount,drops};
  onBuild?.(group);
 }
 function draw(p,t,off,drones,items,ray,trainZ){
  if(train){train.position.set(21,0,trainZ);train.visible=i2RailVisible(trainZ,trainFar);}
  dust.position.y=train?-(t*7%3):.28*Math.sin(t*.43);
  const dist2=a=>(a[0]-p.x)**2+(a[2]-p.z)**2;
  lamps.sort((a,b)=>dist2(a)-dist2(b));
  for(let i=0;i<lights.length;i++){
   const l=lights[i],a=lamps[i],g=glows[i];l.intensity=a&&!off?(a[5]??(i===0?37:30)):0;
   g.visible=!!a&&!off&&dist2(a)<324;
   if(a){
    l.position.set(a[0],a[1],a[2]);l.color.setHex(a[3]);
    if(g.visible){
     g.position.set(a[0],a[4]-.11,a[2]);g.material.color.setHex(a[3]);
     const distance=Math.sqrt(dist2(a));
     g.material.opacity=Math.max(.1,.45-distance*.012);g.scale.set(a[6]??2.6,a[6]===undefined?.89:a[6]*.54,1);
    }
   }
  }
  if(blackout!==Boolean(off)){
   blackout=Boolean(off);
   for(const lamp of powered)lamp.mesh.material=blackout?mat('dark'):lamp.on;
  }
  hemi.intensity=off?theme.ambient*.32:theme.ambient;
  sun.intensity=off?theme.sun*.29:theme.sun;
  beacon.position.set(p.x,p.height+.45,p.z);beacon.intensity=off?1.8:2.7;
  if(auxLamp){
   const key=i2AuxIndicator(auxLamp.command,off);
   if(auxLamp.finish!==key){auxLamp.finish=key;auxLamp.material=mat(key);}
  }
  const next=i2CurrentControl(tablets);
  decor?.draw(t,off,next);
  if(serviceExit){
   const e=serviceExit,unlocked=e.before.length===2&&e.before.every(o=>o.used);
   const dt=e.at===null?0:t-e.at;
   e.progress=e.at===null&&unlocked?1:i2ServiceProgress(e.progress,unlocked,dt);
   e.at=t;
   const f=e.progress*e.progress*(3-2*e.progress);
   for(const {root,side} of e.leaves)root.position.x=e.exitX+side*(.409+.646*f);
  }
  for(const item of items){
   const state=i2StationState(item,next,off),now=state==='active';
   item.mark.visible=state!=='done'&&state!=='sleep'&&(now||(item.x-p.x)**2+(item.z-p.z)**2<49);
   item.mark.position.y=1.82+(now?.035*Math.sin(t*2):0);
   if(item.desk){item.mark.visible=now&&Math.hypot(p.x-21,p.z-1.6)>4.4;continue;}
   const displayState=state+Number(Boolean(off));
   if(item.displayState!==displayState){
    item.displayState=displayState;
    item.status.material=mat(now?'amber':state==='done'?(off?'dark':'teal'):state==='sleep'?'dark':item.k==='L'?'teal':'window');
    item.display.material.color.setHex(now?0xffffff:state==='sleep'?0x39464d:state==='done'?(off?0x283237:0x789894):0xa4b4bf);
   }
  }
  for(const d of drones){
   d.o.position.set(d.x,1.84+.12*Math.sin(t*3),d.z);d.o.rotation.y=d.angle;d.cone.visible=d.o.visible=!d.down;
   if(d.down)continue;
   const mode=i2OpticState(d,t),opacity=i2OpticOpacity(mode,t,off);
   if(mode!==d.opticMode){
    d.opticMode=mode;d.cone.material.color.setHex(mode.hex);d.opticGlow.material.color.setHex(mode.hex);
   }
   // Keep the stealth footprint on the HUD; the actual GLB now supplies the world-space scanner and eye.
   const hasProbeEye=!!d.s19?.visual?.getObjectByName('PW / reflet optique');d.opticGlow.visible=!hasProbeEye;d.cone.visible=!hasProbeEye;d.cone.material.opacity=opacity;
   d.opticGlow.material.opacity=Math.min(.48,opacity*1.4);
   d.s19?.animate(t,{aimPitch:.13+.08*Math.sin(t*1.9)},t);
   // The radar and the rendered fan share these samples; gameplay sensing stays independent.
   const a=d.cone.geometry.attributes.position,edges=d.scanFootprint;
   for(let j=0;j<23;j++){
    const angle=d.angle+(j/11-1)*.52,D=ray(d,angle,off?5:10);
    edges[j*2]=d.x+Math.sin(angle)*D;edges[j*2+1]=d.z+Math.cos(angle)*D;
   }
   for(let j=0;j<22;j++){
    a.setXYZ(j*3,d.x,d.o.position.y,d.z);
    a.setXYZ(j*3+1,edges[j*2],.08,edges[j*2+1]);
    a.setXYZ(j*3+2,edges[j*2+2],.08,edges[j*2+3]);
   }
   a.needsUpdate=true;
  }
 }
 function playerShadow(pl,visible){
  if(!contact)return;
  contact.visible=!!visible&&pl.elevation<1.6;
  if(contact.visible){
   contact.position.set(pl.x,.017,pl.z);
   contact.scale.set(1.48+pl.elevation*.4,1,1.88);
   contact.material.opacity=.94*(1-pl.elevation*.55);
  }
 }
 return {prepare,build,draw,shadow:playerShadow,stats:()=>({blender:!!decor,...clockStats,probeDetail,sondes:sondes?.filter(r=>!!r.asset?.visual).length??0,halos:glows?.filter(o=>o.visible).length??0,helpers:sondes?.filter(r=>r.asset?.visual?.getObjectByName('Icosphere')?.visible).length??0,control:i2CurrentControl(tablets??[])}),get group(){return group;}};
}
