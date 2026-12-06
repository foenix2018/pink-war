#!/usr/bin/env node
// Génère les images aériennes du menu Histoire : dist/art/story-map/chapter-NN.webp.
// Chaque image est rendue depuis la géométrie réelle du niveau (obstacles de collision : bâtiments, murs,
// dalles, passerelles, falaises, arbres) : sol texturé peint en 2D + volumes en 3D vus du dessus (soleil bas,
// ombres portées, toitures, façades), voir tools/story-map-paint.js. Même emprise que dist/story-map-data.js :
// les points du menu se posent exactement dessus. Aucune génération par IA ; ce n'est pas une capture du jeu.
// Usage : node tools/build-story-map-images.mjs [chapitres…]   (ex. 20 7 ; sans argument : les 20)
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import http from 'node:http';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,join} from 'node:path';
import {createRequire} from 'node:module';

const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const OUT=join(ROOT,'dist','art','story-map');
const dist=name=>pathToFileURL(join(ROOT,'dist',name)).href;
const {STORY_MAPS}=await import(dist('story-map-data.js'));
const {projector}=await import(dist('story-map-model.js'));

const slim=o=>({x:o.x,z:o.z,hx:o.hx,hz:o.hz,y:o.y||0,h:o.height||0,s:o.surface||'',k:o.kind||'',w:!!o.walkableSurface});
async function obstacles(n){
 const f=String(n).padStart(2,'0');
 try{
  if(n===1){const L=await import(dist('level1-layout.js'));const E=await import(dist('m01-extension-layout.js'));return [...L.createLevel1Obstacles(),...E.extensionObstacles({open:[]})].map(slim);}
  if(n===2){const E=await import(dist('m02-extension-layout.js'));return E.extensionObstacles({open:[]}).map(slim);}
  if(n===3){const L=await import(dist('m03-layout.js'));return L.extraObstacles({open:[]}).map(slim);}
  if(n===5){const L=await import(dist('ligne9-layout.js'));return L.buildCollisions().map(slim);}
  const L=await import(dist(`m${f}-layout.js`));
  return L.buildCollisions([]).map(slim);
 }catch(e){console.warn('chapitre',n,'sans géométrie de collision :',e.message.slice(0,80));return [];}
}

const THEME_OF=n=>n===7?'forest':n===9?'garden':n===2||n===5?'under':n>=13?'lab':'urban';
const MIME={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.json':'application/json'};
const server=http.createServer((req,res)=>{
 const u=decodeURIComponent(req.url.split('?')[0]);
 if(u==='/__r.html'){res.setHeader('content-type','text/html');res.end('<!doctype html><meta charset="utf-8"><body><script type="module">import {renderChapter} from "/__paint.js";window.renderChapter=renderChapter;window.__ready=true;</script>');return;}
 const file=u==='/__paint.js'?join(ROOT,'tools','story-map-paint.js'):join(ROOT,'dist',u);
 if(!file.startsWith(ROOT)||!existsSync(file)){res.statusCode=404;res.end();return;}
 res.setHeader('content-type',MIME[file.slice(file.lastIndexOf('.'))]||'application/octet-stream');res.end(readFileSync(file));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const port=server.address().port;

const only=process.argv.slice(2).map(Number).filter(Boolean);
const {chromium}=createRequire(import.meta.url)('playwright');
mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const page=await browser.newPage();
page.on('console',m=>{if(m.type()==='error')console.warn('console:',m.text().slice(0,160));});
page.on('pageerror',e=>console.warn('erreur page :',String(e).slice(0,200)));
await page.goto(`http://127.0.0.1:${port}/__r.html`);
await page.waitForFunction('window.__ready===true');
const TILT=Number(process.env.TILT||16);
for(const map of STORY_MAPS){
 if(only.length&&!only.includes(map.n))continue;
 const P=projector(map),f=Math.min(1.5,1900/Math.max(P.W,P.H));
 const obs=await obstacles(map.n);
 const spec={W:Math.round(P.W*f),H:Math.round(P.H*f),f,k:P.k,pad:P.pad,b:map.b,rects:map.r,paths:map.p,dots:map.d.map(d=>({x:d.x,z:d.z})),obs,seed:map.n*7919+13,theme:THEME_OF(map.n),tilt:TILT};
 const res=await page.evaluate(s=>window.renderChapter(s),spec);
 const buf=Buffer.from(res.url.split(',')[1],'base64'),file=join(OUT,`chapter-${String(map.n).padStart(2,'0')}.webp`);
 writeFileSync(file,buf);
 console.log(`chapitre ${String(map.n).padStart(2,'0')} : ${obs.length} volumes (${res.cnt.body} corps, ${res.cnt.tree} arbres), ${spec.W}×${spec.H}, ${(buf.length/1024).toFixed(0)} Kio`);
}
await browser.close();server.close();
