// Capture hors ligne des silhouettes du terminal de l’atelier (planque) à partir du vrai rig animé du jeu.
// La planque ne charge aucun personnage animé supplémentaire : elle lit ces captures (workshop-terminal-baked.js).
//
// Usage : node tools/bake-terminal-silhouettes.mjs [lylu|ghju …]
// Chromium (Playwright) rend le rig avec SwiftShader ; un serveur statique local sert dist/.
//
// Contenu d’un fichier `dist/assets/terminal/silhouette-<héros>-<tenue>.bin.gz` :
//  [u32 longueur de l’en-tête][en-tête JSON][bourrage 4 octets][positions du remplissage i16×3][arêtes i16×3×2]
//  [indices i32], tous en codage différentiel (voir plus bas). Positions quantifiées au pas de 0,5 mm depuis le coin de la boîte englobante. Remplissage simplifié par
//  regroupement de sommets (8 mm) ; arêtes vives (32°) calculées sur la géométrie complète posée, comme l’aperçu.
//  Groupes : 0 corps, 1 tête et casque, 2 gant droit, 3 gant gauche, 4 module d’avant-bras.
//  `items` : pour chaque objet du terminal, mode d’isolement, cadrage et points des pièces posés sur la surface.
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {extname,join,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.js':'text/javascript','.json':'application/json','.html':'text/html','.wasm':'application/wasm','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.bin':'application/octet-stream','.glb':'model/gltf-binary','.gz':'application/gzip','.ktx2':'image/ktx2'};
const server=createServer(async(req,res)=>{
 try{
  const path=normalize(decodeURIComponent(new URL(req.url,'http://x').pathname)).replace(/^([/\\])+/,'');
  const file=join(root,path||'index.html');if(!file.startsWith(root))throw Error('hors racine');
  const body=await readFile(file);res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});res.end(body);
 }catch{res.writeHead(404,{'content-type':'text/html'});res.end('<!doctype html><title>404</title>');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'/opt/node-tools/node_modules/playwright/index.mjs');
const browser=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const heroes=process.argv.slice(2).filter(h=>['lylu','ghju'].includes(h));
const out=fileURLToPath(new URL('../dist/assets/terminal/',import.meta.url));
await mkdir(out,{recursive:true});

async function bakeHero(hero){
 const T=await import('/vendor/three.webgpu.min.js');
 const {loadTerminalHero}=await import('/workshop-terminal-hero-live.js');
 const {terminalItems}=await import('/workshop-terminal-catalog.js');
 const scene=new T.Scene(),h=await loadTerminalHero(T,scene,hero),results=[];
 const CELL=.008,v=new T.Vector3();
 const toBase64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s);};
 for(let stage=1;stage<=7;stage++){
  await h.setStage(stage);h.isolate('none');h.root.updateMatrixWorld(true);
  const g=h.groups();
  const groupOf=o=>{if(o.userData.astraHead)return 1;for(let p=o;p;p=p.parent){if(g.arm&&p===g.arm)return 4;if(p===g.rightGlove)return 2;if(p===g.leftGlove)return 3;if(g.head&&p===g.head)return 1;}return 0;};
  // Géométrie posée de chaque maillage visible (peau appliquée), comme le rendu de l’aperçu.
  const meshes=[];
  h.root.traverseVisible(o=>{
   if(!o.isMesh||o.isInstancedMesh||!o.geometry?.attributes?.position||o.userData.terminalSkip)return;
   const src=o.geometry,pos=src.attributes.position,posed=new Float32Array(pos.count*3);
   for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);if(o.isSkinnedMesh)o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld);posed[i*3]=v.x;posed[i*3+1]=v.y;posed[i*3+2]=v.z;}
   let index;
   if(src.index){const start=src.drawRange.start,count=Math.min(src.index.count-start,src.drawRange.count);index=Array.from(src.index.array.subarray(start,start+count));}
   else{const start=src.drawRange.start,count=Math.min(pos.count-start,src.drawRange.count);index=Array.from({length:count},(_,i)=>start+i);}
   meshes.push({group:groupOf(o),posed,index});
  });
  const box=new T.Box3();for(const m of meshes)for(let i=0;i<m.posed.length;i+=3)box.expandByPoint(v.set(m.posed[i],m.posed[i+1],m.posed[i+2]));
  // Pas de 0,5 mm : invisible à l’écran du terminal, et bien plus compressible qu’une quantification pleine.
  const offset=box.min.toArray(),step=Math.max(.0005,Math.max(...box.getSize(new T.Vector3()).toArray())/65535);
  const q=x=>Math.round(x/step);
  // Remplissage : regroupement de sommets par cellule de 8 mm, par groupe (plages contiguës).
  const fillPos=[],fillIdx=[],fillGroups=[],edgePos=[],edgeGroups=[];
  for(let group=0;group<5;group++){
   const list=meshes.filter(m=>m.group===group);if(!list.length)continue;
   const cells=new Map(),vertexStart=fillPos.length/3,indexStart=fillIdx.length,seen=new Set();
   const cell=(x,y,z)=>{const key=Math.floor((x-offset[0])/CELL)+','+Math.floor((y-offset[1])/CELL)+','+Math.floor((z-offset[2])/CELL);let id=cells.get(key);
    if(id===undefined){id=fillPos.length/3;cells.set(key,id);fillPos.push(q(x-offset[0]),q(y-offset[1]),q(z-offset[2]));}return id;};
   for(const m of list)for(let i=0;i+2<m.index.length;i+=3){
    const ids=[0,1,2].map(k=>{const j=m.index[i+k]*3;return cell(m.posed[j],m.posed[j+1],m.posed[j+2]);});
    if(ids[0]===ids[1]||ids[1]===ids[2]||ids[0]===ids[2])continue;
    const key=[...ids].sort((a,b)=>a-b).join(',')+(ids[0]<ids[1]?'+':'-');if(seen.has(key))continue;seen.add(key);fillIdx.push(...ids);
   }
   fillGroups.push({group,vertexStart,vertexCount:fillPos.length/3-vertexStart,indexStart,indexCount:fillIdx.length-indexStart});
   // Arêtes vives sur la géométrie complète posée, dédoublonnées après quantification.
   const start=edgePos.length/6,segments=new Set();
   for(const m of list){
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(m.posed,3));geo.setIndex(m.index);
    const e=new T.EdgesGeometry(geo,32),a=e.attributes.position.array;
    for(let i=0;i<a.length;i+=6){
     const p=[a[i],a[i+1],a[i+2],a[i+3],a[i+4],a[i+5]].map((x,k)=>q(x-offset[k%3]));
     const forward=p[0]<p[3]||p[0]===p[3]&&(p[1]<p[4]||p[1]===p[4]&&p[2]<=p[5]),key=(forward?p:[p[3],p[4],p[5],p[0],p[1],p[2]]).join(',');
     if(p[0]===p[3]&&p[1]===p[4]&&p[2]===p[5]||segments.has(key))continue;segments.add(key);edgePos.push(...p);
    }
    geo.dispose();e.dispose();
   }
   // Tri spatial des segments du groupe : des valeurs voisines se compressent mieux.
   const seg=[];for(let i=start*6;i<edgePos.length;i+=6)seg.push(edgePos.slice(i,i+6));
   seg.sort((a,b)=>a[1]-b[1]||a[0]-b[0]||a[2]-b[2]);edgePos.length=start*6;for(const sgm of seg)edgePos.push(...sgm);
   edgeGroups.push({group,start,count:edgePos.length/6-start});
  }
  // Objets du terminal montrés avec cette tenue : cadrage et points des pièces (posés sur la surface visible).
  const items={},wanted=[...terminalItems('suits'),...terminalItems('helmets'),...terminalItems('gear')].filter(i=>i.model.stage===stage);
  for(const item of wanted){
   const mode=h.isolate(item.model.focus)||'all';h.root.updateMatrixWorld(true);
   const f=h.frame(item.model.focus,mode),verts=[];
   h.root.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh)return;const p=o.geometry.attributes.position,stepV=Math.max(1,Math.floor(p.count/4000));for(let i=0;i<p.count;i+=stepV){v.fromBufferAttribute(p,i);if(o.isSkinnedMesh)o.applyBoneTransform(i,v);verts.push(v.clone().applyMatrix4(o.matrixWorld));}});
   const anchors={};
   for(const p of item.parts){
    const raw=h.anchor(p.anchor,item.model.focus);let best=null,d=Infinity;
    for(const w of verts){const dd=w.distanceToSquared(raw);if(dd<d){d=dd;best=w;}}
    anchors[p.id]=(best&&d<.0225?best:raw).toArray().map(x=>Math.round(x*1e5)/1e5);
   }
   items[item.id]={mode,frame:{center:f.center.toArray().map(x=>Math.round(x*1e5)/1e5),distance:f.distance,yaw:f.yaw,pitch:f.pitch,radius:f.radius||0},anchors};
   h.isolate('none');
  }
  // Codage différentiel (mieux compressé) : positions du remplissage depuis le sommet précédent, indices depuis
  // l’indice précédent, arêtes : premier point depuis celui du segment précédent, second point depuis le premier.
  const deltaPos=fillPos.map((x,i)=>i<3?x:x-fillPos[i-3]),deltaIdx=fillIdx.map((x,i)=>i?x-fillIdx[i-1]:x);
  const deltaEdges=edgePos.map((x,i)=>{const k=i%6,base=i-i%6;return k<3?(base?x-edgePos[base-6+k]:x):x-edgePos[base+k-3];});
  const header=JSON.stringify({version:2,hero,stage,offset,step,encoding:'delta',fill:{vertices:fillPos.length/3,indices:fillIdx.length,groups:fillGroups},edges:{segments:edgePos.length/6,groups:edgeGroups},items});
  const headerBytes=new TextEncoder().encode(header),pad=(4-(4+headerBytes.length)%4)%4;
  const parts=[new Uint32Array([headerBytes.length]),headerBytes,new Uint8Array(pad),new Int16Array(deltaPos),new Int16Array(deltaEdges),new Int32Array(deltaIdx)];
  const total=parts.reduce((n,p)=>n+p.byteLength,0),bytes=new Uint8Array(total);let k=0;
  for(const p of parts){bytes.set(new Uint8Array(p.buffer,p.byteOffset,p.byteLength),k);k+=p.byteLength;}
  results.push({stage,base64:toBase64(bytes),stats:{meshes:meshes.length,sourceTriangles:meshes.reduce((n,m)=>n+m.index.length/3,0),fillTriangles:fillIdx.length/3,fillVertices:fillPos.length/3,edges:edgePos.length/6,items:Object.keys(items)}});
 }
 return results;
}

const report={};
for(const hero of heroes.length?heroes:['lylu','ghju']){
 const page=await browser.newPage();
 page.on('pageerror',e=>console.warn(hero,'erreur de page',e.message));
 await page.goto(origin+'/capture-terminal');
 const results=await page.evaluate(bakeHero,hero);
 for(const r of results){
  const raw=Buffer.from(r.base64,'base64'),gz=gzipSync(raw,{level:9});
  await writeFile(join(out,`silhouette-${hero}-${r.stage}.bin.gz`),gz);
  report[`${hero}-${r.stage}`]={...r.stats,rawBytes:raw.length,gzipBytes:gz.length};
  console.log(hero,r.stage,JSON.stringify(report[`${hero}-${r.stage}`]));
 }
 await page.close();
}
await writeFile(join(out,'silhouettes-stats.json'),JSON.stringify(report,null,1)+'\n');
await browser.close();server.close();
