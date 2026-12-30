// banc du nouveau décor : node banc2.mjs <dossier> [high|iphone] [vues…]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import fs from 'node:fs';
const src=fs.readFileSync('banc.mjs','utf8');const VUES=eval(src.slice(src.indexOf('VUES=[')+5,src.indexOf('];',src.indexOf('VUES=['))+1));
const [dir,q='high',...sel]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const ZONES='entree quaio quaie atelo atele centre couloir secu arch galerie8 superv antenne exfil portes'.split(' ').filter(z=>fs.existsSync((process.env.DIST||'/home/user/pink-war/dist')+'/assets/m08-janus/'+z+'.bin.gz')||fs.existsSync((process.env.DIST||'/home/user/pink-war/dist')+'/assets/m08-janus/'+z+'.bin.gz'));
const t0=Date.now(),b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1080,height:608}});p.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,400))});p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())});
await p.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));await p.goto('http://localhost:'+(process.env.PORT||4173)+'/blank.html');
console.log(JSON.stringify(await p.evaluate(async({q,ZONES,CINE})=>{
 const T=await import('./vendor/three.webgpu.min.js'),{WebGLRenderer}=await import('./vendor/three.module.min.js'),{createM08Decor}=await import('./m08-decor.js'),L=await import('./m08-layout.js'),W=await import('./m08-nuit-world.js');
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,1080/608,.06,460),renderer=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(1080,608);renderer.toneMapping=T.ACESFilmicToneMapping;if(CINE){const m=await import('./cine-grade.js?'+Math.random());m.installCineGrade(renderer);}renderer.toneMappingExposure=1.12;scene.add(camera);
 const art=createM08Decor(T,scene,{compact:q==='iphone',low:false,renderer});for(const z of ZONES)await art.charger(z);
 let fini=ZONES.length===14;if(fini){art.finir(W.m08Collisions());for(const d of L.DOORS)art.setDoor(d.id,true);}await new Promise(r=>setTimeout(r,fini?4000:500));
 window.show=([id,x,z,X,Z,h,y=0])=>{const Y=L.createTraversal().height(x,z,0,y+.5);camera.position.set(x,Y+1.67,z);camera.lookAt(X,Y+h,Z);camera.updateMatrixWorld(true);const player={x,z,elevation:Y,hp:100};
  for(let j=0;j<6;j++){try{art.setGuardView?.({stage:'fin',player,climbing:false,wall:()=>false});}catch{}art.update(10+j*.5,.5,camera,player);}
  renderer.render(scene,camera);renderer.render(scene,camera);return {img:renderer.domElement.toDataURL('image/jpeg',.93),c:renderer.info.render.calls,t:renderer.info.render.triangles};};
 return {geo:renderer.info.memory,fini,stats:art.stats()};
},{q,ZONES,CINE:process.env.CINE||0})),((Date.now()-t0)/1000).toFixed(0)+' s');
const R={};for(const v of VUES){if(sel.length&&!sel.some(s=>v[0].includes(s)))continue;try{const r=await p.evaluate(v=>show(v),v);R[v[0]]=[r.c,r.t];fs.writeFileSync(`${dir}/${v[0]}.jpg`,Buffer.from(r.img.split(',')[1],'base64'));}catch(e){console.log(v[0],e.message.slice(0,160));}}
fs.writeFileSync(`${dir}/mesures${sel.length?'-'+sel[0]:''}.json`,JSON.stringify(R));console.log(JSON.stringify(R),((Date.now()-t0)/1000).toFixed(0)+' s');await b.close();
