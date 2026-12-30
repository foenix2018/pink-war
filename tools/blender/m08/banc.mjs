// banc du niveau 8 : node banc.mjs <dossier> [art=./m08-art-nano.js] [qualité] [vues…] — rend le décor seul, une image par point de vue
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import fs from 'node:fs';
export const VUES=[
['01-entree',-25,93,-25,70,2.2],['02-guerite-entree',-13,79,-38,78,1.6],['03-porche-quai',-14,83,10,82,2],
['04-quai',-1,86,44,66,2.6],['05-guichet',11.2,57.5,12,64,1.5],['06-camions',52,90,46,40,3],['07-quais-chargement',30,58,40,30,3.4],['08-quai-est',88,75,30,62,3],
['09-ateliers',-9,60,-60,50,3],['10-chaine-nord',-34,18,-74,24,1.6],['11-passerelle',-30,39,-70,24,1.5,5],['12-fond-ateliers',-82,55,-30,28,3],['13-sas',-16,24,-4,20,2.2],
['14-centre',-2,20,20,0,5],['15-noeud',10,-10,20,0,2],['16-centre-nord',38,24,8,-20,5],
['17-couloir',-8,-10,-44,-10,2.2],['18-securite',-48,-6,-90,-22,2],['19-pupitre',-79,-25,-84,-31,1.2],['20-drones',-70,4,-93,0,2],
['21-archives',-70,-43,-66,-96,2],['22-extraction',-55,-56,-64,-66,1.5],['23-allee-archives',-62,-92,-62,-60,2],
['24-galerie',-32,-46,30,-44,2.6],['25-pied-tour',4,-36,8,-56,4],
['26-antichambre',38,-47,56,-60,2.6],['27-chambre',55,-61.5,55,-80,3],['28-kessler',62,-68,48,-78,2.6],
['29-cour-antenne',78,-66,92,-50,3],['30-rampe',87,-53,87,-78,6],['31-toit',82.5,-77,92,-91,2.4,6],
['32-couloir-est',86,-37,88,0,3],['33-ascenseur',84,-7,88.5,2,2]];
const [dir,art='./m08-art-nano.js',q='high',...sel]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const t0=Date.now(),b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1080,height:608}});p.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))});p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())});
await p.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));await p.goto('http://localhost:4173/blank.html');
console.log(JSON.stringify(await p.evaluate(async({art:mod,q})=>{
 const T=await import('./vendor/three.webgpu.min.js'),{WebGLRenderer}=await import('./vendor/three.module.min.js'),{createM08Art}=await import(mod),L=await import('./m08-layout.js');
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,1080/608,.06,1500),renderer=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(1080,608);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.5;scene.add(camera);
 const art=createM08Art(T,scene,{quality:q==='low'?'low':'normal',compactMirror:q==='low',renderer,accent:0x6fb8ff});art.build(L.buildCollisions());await art.ready;await art.tout?.();
 for(const d of L.DOORS)art.setDoor(d.id,true);
 window.show=([id,x,z,X,Z,h,y=0])=>{const Y=L.createTraversal().height(x,z,0,y+.5);camera.position.set(x,Y+1.67,z);camera.lookAt(X,Y+h,Z);camera.updateMatrixWorld(true);const player={x,z,elevation:Y,hp:100};
  for(let j=0;j<6;j++){try{art.setGuardView?.({stage:'fin',player,climbing:false,wall:()=>false});}catch{}art.update(10+j*.1,.1,camera,player);}
  renderer.render(scene,camera);renderer.render(scene,camera);return {img:renderer.domElement.toDataURL('image/jpeg',.93),c:renderer.info.render.calls,t:renderer.info.render.triangles};};
 return {geo:renderer.info.memory};
},{art,q})),((Date.now()-t0)/1000).toFixed(0)+' s');
const R={};for(const v of VUES){if(sel.length&&!sel.some(s=>v[0].includes(s)))continue;const r=await p.evaluate(v=>show(v),v);R[v[0]]=[r.c,r.t];fs.writeFileSync(`${dir}/${v[0]}.jpg`,Buffer.from(r.img.split(',')[1],'base64'));}
fs.writeFileSync(`${dir}/mesures${sel.length?'-'+sel[0]:''}.json`,JSON.stringify(R));console.log(JSON.stringify(R),((Date.now()-t0)/1000).toFixed(0)+' s');await b.close();
