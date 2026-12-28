// Serve dist on 4173. Usage from repository root: node tools/ligne9-capture.cjs <dir> [room …]
// L9_BASE=<git revision> restores the original JS of modified modules for the comparison.
// L9_WEBGPU=1 selects desktop quality and verifies the WebGPU backend.
// L9_WEBGPU=compact uses the mobile scene at 540 × 304 for a software adapter.
const compact=process.env.L9_WEBGPU==='compact',gpu=compact||process.env.L9_WEBGPU==='1';
const viewport=compact?{width:540,height:304}:{width:1080,height:608};
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright'),fs=require('fs');
fs.mkdirSync(process.argv[2],{recursive:true});
const views=[
['rue',0,5.86,-92,0,6.6,-84],['escalier',0,5.6,-83,0,1.8,-73],['hall',1,1.68,-70,-3,2,-54],['local',17,1.65,-62,24,1.36,-62],
['couloir1',0,1.65,-46,0,1.5,-29],['secours',3,1.65,-36,10,1.4,-37],['couloir2',4,1.65,-20,32,1.5,-20],
['halles',41,1.65,-20,64,3,-23],['couloirE',84,1.65,4,84,1.45,22],['abri',87,1.65,14,94,1.35,15],
['quai',84,1.65,38,53,2.4,44],['tunnel',25,1.65,36,0,1.6,36],['ventilation',-18,1.65,38.8,-18,1.4,44],
['pompes',-63,1.65,35,-86,4,36],['couloirEcluse',-76,1.65,53,-76,1.6,63],['sas',-76,1.65,65,-84,2.2,72],
['voie',-61,1.65,72,-41,2,72],['chambre',-35,1.65,72,-10,5,80],['orme',22,1.65,88,36,1.7,85],
['cerbere-corridor',44.3,1.65,78,52,1.8,78],['cerbere-arena',54,1.65,78,72,2.65,82],['cabine',44.4,1.65,86,49,1.4,86],
 ['rame',80,1.67,42,65,1.2,50],['preuves',-28,1.65,87,-34,3,95],['couchettes',91,1.65,14,93,1.24,19],
 ['bassin',53,1.65,-26,66,1.26,-21],['vigie',-69,1.65,41,-61,2.7,43]];
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:[...(gpu?['--enable-unsafe-webgpu','--enable-features=Vulkan','--use-vulkan=swiftshader','--disable-vulkan-surface','--disable-gpu-watchdog']:[]),'--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try {
const p=await browser.newPage({viewport});
p.on('pageerror',console.error);p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,320))});p.on('response',r=>{if(!r.ok())console.log(r.status(),r.url())});
if(process.env.L9_BASE)await p.route(/\/(ligne9-art|ligne9-layout|m05-flood-setpiece|m05-floor-finish|m05-flooded-depth|m05-pweis)\.js(\?.*)?$/,r=>{
 const file=new URL(r.request().url()).pathname;
 return r.fulfill({contentType:'text/javascript',body:execFileSync('git',['show',process.env.L9_BASE+':dist'+file])});
});
await p.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));await p.goto('http://127.0.0.1:4173/blank.html');
await p.evaluate(async ({webgpu,compact,viewport})=>{
const T=await import('./vendor/three.webgpu.min.js'), {WebGLRenderer}=await import('./vendor/three.module.min.js'), {createLigne9Art}=await import('./ligne9-art.js'),L=await import('./ligne9-layout.js'), {makeCerbereArena}=await import('./m05-cerbere-arena.js'),{mergeGeometries}=await import('./vendor/addons/utils/BufferGeometryUtils.js');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,1080/608,.06,400),renderer=webgpu?new T.WebGPURenderer({antialias:false}):new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
if(webgpu){
 await renderer.init();
 if(!renderer.backend.isWebGPUBackend)throw Error('WebGPU indisponible');
 document.body.style.margin=0;
 document.body.appendChild(renderer.domElement);
}
renderer.setSize(viewport.width,viewport.height);renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.08;scene.add(camera);
const arena=makeCerbereArena(T,mergeGeometries);scene.add(arena);
const art=createLigne9Art(T,scene,{quality:webgpu&&!compact?'high':'low',webgpu,camera});art.build(L.buildCollisions());await art.objectUpgradeReady;
const lamp=new T.SpotLight(0xf4f1e6,0,36,.46,.6,1.15);lamp.position.set(.12,.05,0);lamp.target.position.set(0,-.4,-6);camera.add(lamp,lamp.target);
window.show=async([id,x,y,z,X,Y,Z],i)=>{
camera.position.set(x,y,z);camera.lookAt(X,Y,Z);arena.visible=i===20;
art.setPower('station',i>=4?'secours':'off');lamp.intensity=art.dark(x,z)?70:0;
for(const d of L.DOORS)art.setDoor(d.id,i>=4||d.open);
if(i>=11)art.setWater('tunnel','drained');if(i>=16){art.setWater('voie','drained');art.reveal(true)}
for(let j=0;j<20;j++)art.update(10+j*.15,.15,camera);
if(webgpu){
 await renderer.compileAsync(scene,camera);
 renderer.render(scene,camera);
 await renderer.backend.device.queue.onSubmittedWorkDone();
 return {info:renderer.info.render};
}
renderer.render(scene,camera);return {img:renderer.domElement.toDataURL('image/jpeg',.95),info:renderer.info.render,stats:art.stats().tide};
};window.report=()=>art.stats()
},{webgpu:gpu,compact,viewport});
const a=await p.evaluate(()=>report());console.log(a.architectureBlender,a.phase2,a.tide);
for(const [i,v]of views.entries()){if(process.argv[3]&&!process.argv.slice(3).includes(v[0]))continue;
const r=await p.evaluate(([v,i])=>show(v,i),[v,i]);console.log(i,v[0],r.info.calls,r.info.triangles);
const path=process.argv[2]+'/'+String(i+1).padStart(2,'0')+'-'+v[0]+'.jpg';
if(gpu){
 if(!r.info.triangles)throw Error('Image vide '+v[0]);
 await p.screenshot({path,quality:94,timeout:140000});
}
else fs.writeFileSync(path,Buffer.from(r.img.split(',')[1],'base64'));
}
}finally{await browser.close()}
})()
