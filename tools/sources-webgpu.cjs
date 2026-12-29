// Validation hors écran du décor complet dans le navigateur, sans attendre la présentation par le compositeur.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',
  args:['--enable-unsafe-webgpu','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 try{
  const p=await browser.newPage();
  p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,200));});
  await p.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));
  await p.goto('http://127.0.0.1:4173/blank.html');
  await p.evaluate(async()=>{
   const T=await import('./vendor/three.webgpu.min.js'),{createM07Art}=await import('./m07-art.js'),L=await import('./m07-layout.js');
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,16/9,.06,670),renderer=new T.WebGPURenderer({antialias:false});
   await renderer.init();
   if(!renderer.backend.isWebGPUBackend)throw Error('WebGPU non disponible');
   const art=createM07Art(T,scene,{quality:'low',webgpu:true});
   art.build(L.buildCollisions());await art.ready;
   if(!art.sources.stats().triangles)throw Error('Sources');
   const target=new T.RenderTarget(320,180);renderer.setRenderTarget(target);
   window.render=async([x,y,z,X,Y,Z])=>{
    camera.position.set(x,y,z);camera.lookAt(X,Y,Z);
    for(let i=0;i<10;i++)art.update(i*.1,.1,camera,{x,z,elevation:y-1.67});
    const device=renderer.backend.device;
    device.pushErrorScope('validation');
    await renderer.renderAsync(scene,camera);
    const err=await device.popErrorScope();
    if(err)throw Error(err.message);
    const pixels=await renderer.readRenderTargetPixelsAsync(target,0,0,320,180);
    return new Set(pixels).size;
   };
  });
  for(const view of [[-84,3.27,94,-84,5,82],[-80,5.3,55,-70,5,30],[10,3.29,-37,17,7,-52],
    [75,5.47,-5.7,75,5.9,-11],[53,4.87,6,56,5.6,22],[72,4.53,35,90,7,46]]){
   const values=await p.evaluate(v=>window.render(v),view);
   console.log(view,values);assert.ok(values>32);
  }
 }finally{await browser.close();}
})();
