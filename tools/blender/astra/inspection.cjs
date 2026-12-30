// Captures orthographiques sur le squelette du jeu. Servir dist/ sur le port 4181.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const dest=process.argv[2]||'/tmp/astra';
fs.mkdirSync(dest,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage();
 p.on('pageerror',console.error);
 await p.route('**/studio',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
 await p.goto((process.env.ASTRA_ORIGIN||'http://127.0.0.1:4181')+'/studio');
 p.on('console',m=>console.log(m.text().slice(0,200)));
 const results=await p.evaluate(async()=>{
 const files={};
 const T=await import('./vendor/three.webgpu.min.js'),{WebGLRenderer}=await import('./vendor/three.module.min.js');
 const scene=new T.Scene(),r=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 r.setSize(1500,1050);
const can=document.createElement('canvas');can.width=1024;can.height=512;const ctx=can.getContext('2d');ctx.fillStyle='#100c0a';ctx.fillRect(0,0,1024,512);
for(const [x,y,w,h,t]of [[0,0,1024,112,'#888288'],[75,126,56,126,'#ffffff'],[477,137,37,77,'#ffffff'],[595,100,170,93,'#c7c1bc'],[201,140,100,51,'#eeeeff'],[842,150,87,98,'#ffffff'],[0,395,1024,110,'#383435']]){ctx.fillStyle=t;ctx.fillRect(x,y,w,h)}
const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.mapping=T.EquirectangularReflectionMapping;scene.environment=tex;scene.environmentIntensity=1;
scene.background=new T.Color(0x282527);
function light(x,y,z,c,k){const l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l)}
light(-3,6,3,0xffeee0,3.8);light(4,6,-3,0xfff5ef,3.45);light(-4,1,-1,0xffeeee,.82);scene.add(new T.HemisphereLight(0xfff8ef,0xe3ccbe,.69));
const {installPinkWarsSoldier}=await import('./level2-player.js'),{poseUnarmedForInspection}=await import('./hero-posing.js'),{createGlove}=await import('./hands.js')

const {setAstraFinish}=await import('./astra-colors.js');
const sheet=document.createElement('canvas');
sheet.width=1500;sheet.height=1120;
const g=sheet.getContext('2d');
g.fillStyle='#282527';g.fillRect(0,0,sheet.width,sheet.height);
const names=['ghju','lylu','autre'];
const duo=document.createElement('canvas');duo.width=1100;duo.height=1120;
const panel=duo.getContext('2d');panel.fillStyle='#282527';panel.fillRect(0,0,1100,1120);
const boots=document.createElement('canvas');boots.width=1440;boots.height=610;
const pair=boots.getContext('2d');pair.fillStyle='#282527';pair.fillRect(0,0,1440,610);
r.setScissorTest(true);
for(const [column,hero] of names.entries()){
 setAstraFinish(hero,'ivory');
 const model=new T.Group();scene.add(model);
 const rig=await installPinkWarsSoldier(T,model,hero),m=rig.model,s=m.shadowUnit;
 m.root.visible=true;m.setLevel(7);
const gloves=[createGlove(rig.kit.gloves,{mirror:true,sleeve:false,arm:false}),createGlove(rig.kit.gloves,{sleeve:false,arm:false})];m.root.add(...gloves);
await Promise.all([s.gear.ready,s.suit.ready,s.outfits.ready,s.astra.ready,s.ultimate.ready,s.airBoots.ready,s.helmet.ready,s.arm?.ready,s.helmet.faceReady]);poseUnarmedForInspection(m,gloves);m.root.updateMatrixWorld(true);

const plate=s.astra.batches.find(m=>m.name.endsWith('corps/ivoire'));
if(!plate||!s.airBoots.visible)throw Error('Astra ou PW-B06 indisponible');
for(let i=0;!plate.material.map.image&&i<120;i++)await new Promise(r=>setTimeout(r,50));
model.scale.setScalar(1/m.root.scale.x);

const bones={},skin=[];
model.updateMatrixWorld(true);
const inverse=m.root.matrixWorld.clone().invert();
for(let i=0;i<m.actor.bones.length;i++){
 const b=m.actor.bones[i],bind=m.actor.data.bones[i].inverse;
 bones[b.name.slice(9)]={bind,pose:inverse.clone().multiply(b.matrixWorld).multiply(new T.Matrix4().fromArray(bind)).toArray(),parent:b.parent?.name?.slice(9)};
}
m.root.traverseVisible(o=>{
 if(!o.isMesh||o.name.startsWith('Astra'))return;
 const geo=o.geometry,pos=geo.attributes.position;
 const p=new T.Vector3(),v=[],t=inverse.clone().multiply(o.matrixWorld);
 for(let i=0;i<pos.count;i++){
  p.fromBufferAttribute(pos,i);if(o.isSkinnedMesh)o.applyBoneTransform(i,p);p.applyMatrix4(t);
  for(const a of p.toArray())v.push(Math.round(10000*a));
 }
 const ix=geo.index?Array.from(geo.index.array):[];
 skin.push({name:o.name,v,ix,tint:o.name==='AÉGIS IV suit'?0x262227:o.material.color?.getHex()??0x272327});
});

files[hero+'.json']=JSON.stringify({hero,bones,skin});
function closeup(){
 const cam=new T.OrthographicCamera(-.18,.18,.13,-.13,.01,8);
 const target=new T.Vector3(.16,.16,-.079);
 cam.position.copy(target).add(new T.Vector3(-3.65,.85,-1.7));cam.lookAt(target);
 model.rotation.y=0;
 r.setViewport(0,0,720,520);r.setScissor(0,0,720,520);r.render(scene,cam);
}
function shoot(i,yaw,y,h){
 const w=500*h/1050;
 const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.01,8);
 cam.position.set(0,y,-4);cam.lookAt(0,y,0);
 model.rotation.y=yaw;r.setViewport(500*i,0,500,1050);r.setScissor(500*i,0,500,1050);
 r.render(scene,cam);
}
for(const [i,yaw] of [0,-Math.PI/2,Math.PI].entries())shoot(i,yaw,.945,2.08);
files[hero+'.png']=r.domElement.toDataURL().split(',')[1];console.log('Capture '+hero);
const x=column*500;
g.drawImage(r.domElement,0,0,500,1050,x,0,500,1050);
g.fillStyle=['#ff587f','#51b5ff','#fff'][column];
g.font='600 21px monospace';g.textAlign='center';g.fillText(hero.toUpperCase().split('').join(' '),x+250,1060);
g.fillRect(x+230,1090,40,2);
if(hero==='ghju'){
 for(const [j,color]of ['ivory','black'].entries()){
  setAstraFinish(hero,color);
  if(j===1){
   for(const [i,yaw] of [0,-Math.PI/2,Math.PI].entries())shoot(i,yaw,.945,2.08);
   files['noir.png']=r.domElement.toDataURL().split(',')[1];
  }
  const label=j===0?'I V O I R E':'N O I R   B R I L L A N T';
  panel.drawImage(r.domElement,0,0,500,1050,25+j*550,0,500,1050);
  panel.fillStyle='#e7e1da';panel.textAlign='center';panel.font='500 19px monospace';panel.fillText(label,275+j*550,1062);
  closeup();
  pair.drawImage(r.domElement,0,530,720,520,j*720,0,720,520);
  pair.fillStyle='#e7e1da';pair.textAlign='center';pair.font='500 19px monospace';pair.fillText(label,360+j*720,558);
 }
 files['Finitions.png']=duo.toDataURL().split(',')[1];
 files['PW-B06.png']=boots.toDataURL().split(',')[1];
}
rig.dispose();scene.remove(model);
}
files['Porteurs.png']=sheet.toDataURL().split(',')[1];
r.dispose();
return files;
 });
 for(const [name,data]of Object.entries(results))fs.writeFileSync(path.join(dest,name),data,name.endsWith('.png')?'base64':'utf8');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
