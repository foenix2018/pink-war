#!/usr/bin/env node
// Génère les images aériennes du menu Histoire : dist/art/story-map/chapter-NN.webp.
// Chaque image est dessinée depuis la géométrie réelle du niveau (obstacles de collision : bâtiments, murs,
// dalles, passerelles, falaises, arbres) en vue du dessus oblique, à la même emprise que dist/story-map-data.js
// (les points du menu se posent donc exactement dessus). Aucun rendu 3D, aucune génération par IA.
// Usage : node tools/build-story-map-images.mjs [chapitres…]   (ex. 20 7 ; sans argument : les 20)
import {mkdirSync,writeFileSync} from 'node:fs';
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

// ───────── Dessin (exécuté dans le navigateur)
function paint(spec){
 const {W,H,k,b,pad,rects,paths,dots,obs,seed,palette}=spec;
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 let r=seed;const rnd=()=>{r=(r*1664525+1013904223)>>>0;return r/4294967296;};
 const S=k*spec.f;                                   // pixels par mètre
 const X=x=>(x-b[0])*S+pad*spec.f,Y=z=>(b[3]-z)*S+pad*spec.f;
 // Sol : dégradé sombre, grain, quadrillage.
 const bg=g.createRadialGradient(W*.5,H*.45,W*.1,W*.5,H*.5,W*.75);bg.addColorStop(0,palette.groundA);bg.addColorStop(1,palette.groundB);
 g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let i=0;i<W*H/260;i++){g.fillStyle=`rgba(${palette.grain},${(rnd()*.07).toFixed(3)})`;g.fillRect(rnd()*W,rnd()*H,1+rnd()*2,1+rnd()*2);}
 // Zones (dalles de sol des salles / aires) sous les volumes.
 const fillOf={a:palette.zoneA,r:palette.zoneR,f:palette.zoneF,l:palette.zoneL,b:'rgba(0,0,0,0)'};
 for(const q of rects){
  if(q[4]==='b')continue;
  const x=X(q[0]),y=Y(q[3]),w=(q[2]-q[0])*S,h=(q[3]-q[1])*S;
  g.fillStyle=fillOf[q[4]]||palette.zoneA;g.fillRect(x,y,w,h);
  g.strokeStyle=palette.zoneEdge;g.lineWidth=1.2;g.strokeRect(x+.5,y+.5,w,h);
 }
 // Routes et sentiers du niveau.
 g.lineCap='round';g.lineJoin='round';
 for(const p of paths){g.beginPath();for(let i=0;i<p.length;i+=2)g[i?'lineTo':'moveTo'](X(p[i]),Y(p[i+1]));g.strokeStyle='rgba(20,26,34,.85)';g.lineWidth=Math.max(6,S*7);g.stroke();g.strokeStyle='rgba(255,196,110,.28)';g.lineWidth=1.4;g.setLineDash([S*2,S*3]);g.stroke();g.setLineDash([]);}
 // Volumes : ombres puis blocs triés par altitude du sommet.
 const kindOf=o=>/^(trunk|tree|arbre)/i.test(o.k)?'tree':/cliff|falaise|rock|cave-wall/i.test(o.k)||o.s==='rock'?'rock':/garde-corps|^post$|fence|barri/i.test(o.k)?'rail':null;
 const solid=obs.filter(o=>o.hx>0&&o.hz>0&&o.h>=.25&&Number.isFinite(o.x)&&Number.isFinite(o.z)&&!/ceiling|plafond|^light|lamp/i.test(o.k));
 const lift=o=>kindOf(o)==='rock'?Math.min(3.5,o.h*.12):Math.min(9,o.h*.45+o.y*.15);          // décalage oblique du toit (m)
 const top=o=>o.y+o.h;
 solid.sort((a,b)=>top(a)-top(b)||a.z-b.z);
 const shadowDx=.55,shadowDy=-.35;                   // lumière venant du nord-ouest
 g.fillStyle='rgba(0,4,12,.34)';
 for(const o of solid){
  const hh=Math.min(14,top(o)*.55);if(hh<.3||o.h<.9||kindOf(o)==='tree'||kindOf(o)==='rail')continue;
  const x0=X(o.x-o.hx),x1=X(o.x+o.hx),y0=Y(o.z+o.hz),y1=Y(o.z-o.hz),dx=hh*shadowDx*S,dy=-hh*shadowDy*S*.9;
  g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y0);g.lineTo(x1+dx,y0+dy);g.lineTo(x1+dx,y1+dy);g.lineTo(x1,y1);g.lineTo(x0,y1);g.closePath();g.fill();
 }
 const panelLines=(x,y,w,h)=>{if(w<S*9||h<S*9)return;g.strokeStyle='rgba(0,8,20,.16)';g.lineWidth=1;g.beginPath();for(let u=S*4;u<w;u+=S*4){g.moveTo(x+u,y);g.lineTo(x+u,y+h);}for(let v=S*4;v<h;v+=S*4){g.moveTo(x,y+v);g.lineTo(x+w,y+v);}g.stroke();};
 const shade=(hex,m)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*m)));return `rgb(${f(n>>16)},${f((n>>8)&255)},${f(n&255)})`;};
 for(const o of solid){
  const kind=kindOf(o),lf=lift(o)*S,x0=X(o.x-o.hx),x1=X(o.x+o.hx),yb0=Y(o.z+o.hz),yb1=Y(o.z-o.hz);
  const base=palette.surface[o.s]||palette.surface.default,tall=Math.min(1,top(o)/18);
  if(kind==='tree'){
   const cx=(x0+x1)/2,cy=(yb0+yb1)/2,rad=S*(o.h>5?2.6:2.1);
   g.fillStyle='rgba(2,10,6,.5)';g.beginPath();g.arc(cx+S*1.5,cy+S*.9,rad*.95,0,7);g.fill();
   g.fillStyle=shade(palette.tree,.55+rnd()*.25);g.beginPath();g.arc(cx,cy-lf*.35,rad,0,7);g.fill();
   g.fillStyle=shade(palette.tree,1.0+rnd()*.5);g.beginPath();g.arc(cx-rad*.25,cy-lf*.35-rad*.25,rad*.55,0,7);g.fill();continue;}
  if(kind==='rail'){g.fillStyle='rgba(205,230,255,.55)';g.fillRect(x0,yb1-lf*.3,Math.max(1.4,x1-x0),Math.max(1.4,yb0-yb1));continue;}
  const flat=o.w||o.h<.9&&o.y>.5;                    // dalle, passerelle, toiture praticable : plaque plate
  if(flat){
   if(o.y>1){g.fillStyle='rgba(0,5,14,.38)';g.fillRect(x0+S*.9*Math.min(3,o.y),yb1-0,(x1-x0),(yb0-yb1));}
   g.fillStyle=shade(base,.78+Math.min(.3,o.y*.014));g.fillRect(x0,yb1,x1-x0,yb0-yb1);panelLines(x0,yb1,x1-x0,yb0-yb1);
   g.strokeStyle='rgba(190,225,255,.28)';g.lineWidth=1;g.strokeRect(x0+.5,yb1+.5,x1-x0,yb0-yb1);continue;
  }
  // Faces visibles (sud et est en oblique) puis toit décalé vers le haut de l'écran.
  const rx0=x0,rx1=x1,ry0=yb1-lf,ry1=yb0-lf;
  g.fillStyle=shade(base,.52+.14*tall);g.beginPath();g.moveTo(x0,yb0);g.lineTo(x1,yb0);g.lineTo(rx1,ry1);g.lineTo(rx0,ry1);g.closePath();g.fill();     // face sud
  g.fillStyle=shade(base,.38+.12*tall);g.beginPath();g.moveTo(x1,yb0);g.lineTo(x1,yb1);g.lineTo(rx1,ry0);g.lineTo(rx1,ry1);g.closePath();g.fill();       // face est
  g.fillStyle=kind==='rock'?shade(palette.rock,.55+.35*tall):shade(base,.8+.45*tall);g.fillRect(rx0,ry0,rx1-rx0,ry1-ry0);
  if(kind!=='rock')panelLines(rx0,ry0,rx1-rx0,ry1-ry0);
  if(o.h>=2.2){g.strokeStyle=`rgba(180,220,255,${(.18+.3*tall).toFixed(2)})`;g.lineWidth=1;g.strokeRect(rx0+.5,ry0+.5,rx1-rx0,ry1-ry0);}
 }
 // Éclat des zones : léger voile coloré autour de chaque point de départ de zone (repère visuel, pas une donnée).
 for(const d of dots){const gx=X(d.x),gy=Y(d.z),rg=g.createRadialGradient(gx,gy,0,gx,gy,S*16);rg.addColorStop(0,palette.glow);rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(gx-S*16,gy-S*16,S*32,S*32);}
 // Vignette : bords sombres comme un relevé aérien de nuit.
 const vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,6,14,.42)');g.fillStyle=vg;g.fillRect(0,0,W,H);
 return c.toDataURL('image/webp',.84);
}

const PALETTES={
 default:{groundA:'#22364f',groundB:'#0b1424',grain:'150,190,230',zoneA:'rgba(70,140,220,.24)',zoneR:'rgba(220,100,175,.22)',zoneF:'rgba(230,170,80,.12)',zoneL:'rgba(150,210,255,.10)',zoneEdge:'rgba(120,175,235,.40)',glow:'rgba(255,103,182,.20)',tree:'#2d5a3c',rock:'#6a625a',
  surface:{concrete:'#6f7f95',metal:'#8aa0b8',brick:'#99604f',rock:'#6a625a',glass:'#68c1e0',wood:'#8b6a48',default:'#7a8aa0'}},
 forest:{groundA:'#1a3527',groundB:'#08140d',grain:'140,200,150',zoneA:'rgba(90,170,120,.10)',zoneR:'rgba(200,170,90,.10)',zoneF:'rgba(230,170,80,.10)',zoneL:'rgba(150,210,255,.08)',zoneEdge:'rgba(150,210,160,.30)',glow:'rgba(255,103,182,.20)',tree:'#2f6a43',rock:'#7a736a',
  surface:{concrete:'#778390',metal:'#8aa0b8',brick:'#99604f',rock:'#7a736a',glass:'#68c1e0',wood:'#8b6a48',default:'#7a8a84'}},
 lab:{groundA:'#2a2a4a',groundB:'#0d0d1d',grain:'190,170,235',zoneA:'rgba(130,120,235,.24)',zoneR:'rgba(235,100,185,.22)',zoneF:'rgba(230,170,80,.12)',zoneL:'rgba(150,210,255,.10)',zoneEdge:'rgba(160,150,240,.42)',glow:'rgba(255,103,182,.22)',tree:'#2d5a3c',rock:'#6a625a',
  surface:{concrete:'#7e84a2',metal:'#9ba6c6',brick:'#9a6a78',rock:'#6a625a',glass:'#78c8ec',wood:'#8b6a48',default:'#868cab'}}
};
const paletteFor=n=>n===7?'forest':n>=13?'lab':'default';

const only=process.argv.slice(2).map(Number).filter(Boolean);
const {chromium}=createRequire(import.meta.url)('playwright');
mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch();
const page=await browser.newPage();
for(const map of STORY_MAPS){
 if(only.length&&!only.includes(map.n))continue;
 const P=projector(map),f=Math.min(1.5,1900/Math.max(P.W,P.H));
 const obs=await obstacles(map.n);
 const spec={W:Math.round(P.W*f),H:Math.round(P.H*f),f,k:P.k,pad:P.pad,b:map.b,rects:map.r,paths:map.p,dots:map.d.map(d=>({x:d.x,z:d.z})),obs,seed:map.n*7919+13,palette:PALETTES[paletteFor(map.n)]};
 const url=await page.evaluate(`(${paint.toString()})(${JSON.stringify(spec)})`);
 const buf=Buffer.from(url.split(',')[1],'base64'),file=join(OUT,`chapter-${String(map.n).padStart(2,'0')}.webp`);
 writeFileSync(file,buf);
 console.log(`chapitre ${String(map.n).padStart(2,'0')} : ${obs.length} volumes, ${spec.W}×${spec.H}, ${(buf.length/1024).toFixed(0)} Kio`);
}
await browser.close();
