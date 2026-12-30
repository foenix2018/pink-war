const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 for(const ok of [true,false]){
 const p=await browser.newPage();
 await p.route('**/studio',r=>r.fulfill({contentType:'text/html',body:'<body/>'}));
 if(!ok)await p.route('**/goeland.glb.gz*',r=>r.fulfill({status:404}));
 p.on('console',m=>{if(m.type()==='warning')console.log(m.text().slice(0,125))});
 await p.goto('http://127.0.0.1:4181/studio');
 const state=await p.evaluate(async()=>{
 const T=await import('./vendor/three.webgpu.min.js');
 const {createM18Rendu}=await import('./m18-rendu.js'),{loadGoelandFlight,spinGoeland}=await import('./goeland.js?v=1');
 const scene=new T.Scene(),r=createM18Rendu(T,scene,{compact:true,dossier:'m19-ile',niveaux:false});
 const flight=await loadGoelandFlight(T,r);
 spinGoeland(flight,.35);
 const {loadAegisRD}=await import('./aegis-rd-art.js');
 const rd=await loadAegisRD(T,{low:true});
 let old=0;rd.root.traverse(o=>{if(o.isMesh&&/^12.*GOÉLAND/i.test(o.name))old++});
 const rig=flight.goeland;
 return {rig:!!rig,hold:rig?.hold.visible,spin:rig?rig.rotors.map(o=>o.rotation.y):flight.pieces.get('rotor-1').rotation.y,triangles:flight.triangles,harness:flight.pieces.get('harnais')?.children.length,old,hangar:!!rd.goeland,truck:!!rd.t01};
 });
 console.log(state);assert.equal(state.hangar,ok);assert.equal(state.rig,ok);assert.ok(state.harness);assert.equal(state.old,ok?0:11);assert.ok(state.truck);
 assert.deepEqual(state.spin,ok?[.35,-.35,-.35,.35]:.35);
 await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
