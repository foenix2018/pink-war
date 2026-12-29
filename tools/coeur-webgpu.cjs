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
   const T=await import('./vendor/three.webgpu.min.js'),{createM06Art}=await import('./m06-art.js'),L=await import('./m06-layout.js');
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,16/9,.06,670),renderer=new T.WebGPURenderer({antialias:false});
   await renderer.init();
   if(!renderer.backend.isWebGPUBackend)throw Error('WebGPU non disponible');
   const art=createM06Art(T,scene,{quality:'low',webgpu:true});
   await art.prepareYard();art.build(L.buildCollisions());art.applyTail();await art.ready;
   if(!art.ember.stats.ready)throw Error(art.ember.stats.error);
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
  for(const view of [[0,1.67,88,0,5,66],[-39,1.67,74,-56,4,64],[-6,1.67,21,-12,4,4],[-19,6.17,48,-26,6,48],
    [46,1.67,30,68,4,31],[84,7.67,-15,60,8,-15],[4,1.67,-42,0,5,-70],[-77,1.67,-63,-86,2,-65]]){
   const values=await p.evaluate(v=>window.render(v),view);
   console.log(view,values);assert.ok(values>32);
  }
 }finally{await browser.close();}
})();
