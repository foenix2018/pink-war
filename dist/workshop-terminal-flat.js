// Silhouette du terminal de l’atelier SANS contexte WebGL (profil compact : iPhone, économie, mode sûr).
// La planque a retiré la 3D du terminal sur mobile pour ne pas créer un second contexte WebGL (stabilité, voir
// docs/planque-seuils-et-atelier-mobile.md) : on n’y voyait plus aucune silhouette. Cette vue relit les mêmes silhouettes
// capturées hors ligne (workshop-terminal-baked.js) et les projette à la main dans un canevas 2D :
//  · remplissage = triangles regroupés en tranches de profondeur, additionnés (lueur plus dense là où la matière
//    s’empile, comme un hologramme) — dessiné au repos seulement ;
//  · arêtes vives = segments les plus longs d’abord, trois bandes de profondeur (proches nettes, lointaines pâles) ;
//    pendant le geste, un sous-ensemble seulement.
// Même interface que createTerminalView (workshop-terminal-view.js) : show, resize, render, project, rotate, zoom, reset…
import {inflate,parseBakedSilhouette,GROUPS} from './workshop-terminal-baked.js?v=terminal-plat-1';

const FOV=28*Math.PI/180,TAN=Math.tan(FOV/2);
const QUICK_EDGES=14000,REST_EDGES=48000,SETTLE_MS=160,MAX_PIXELS=1.4e6,MAX_CACHED=2;
const FILL_BINS=5;

export function createFlatTerminalView({T,canvas,hero,url=stage=>new URL(`./assets/terminal/silhouette-${hero}-${stage}.bin.gz`,import.meta.url),fetchImpl=(...a)=>fetch(...a)}){
 const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('Silhouette du terminal : canevas 2D indisponible');
 const cache=new Map();
 let current=null,data=null,shot=null,groups=null;
 let focus=[0,0,0],distance=1,yaw=0,pitch=0,baseYaw=0,basePitch=0,compact=false,sizeW=1,sizeH=1,ratio=1;
 let dirty=true,lastMove=0,drawnFull=false,token=0,disposed=false,bytes=0;
 const anchors=new Map();

 // Arêtes de chaque groupe triées de la plus longue à la plus courte : un sous-ensemble suffit pour le geste.
 function sortEdges(geo){
  const src=geo.attributes.position.array,n=src.length/6,len=new Float32Array(n),order=new Uint32Array(n);
  for(let i=0;i<n;i++){const k=i*6,dx=src[k+3]-src[k],dy=src[k+4]-src[k+1],dz=src[k+5]-src[k+2];len[i]=dx*dx+dy*dy+dz*dz;order[i]=i;}
  order.sort((a,b)=>len[b]-len[a]);
  const out=new Float32Array(src.length);
  for(let i=0;i<n;i++){const k=order[i]*6;out.set(src.subarray(k,k+6),i*6);}
  return out;
 }
 async function load(stage){
  if(cache.has(stage)){const hit=cache.get(stage);cache.delete(stage);cache.set(stage,hit);return hit;}
  const response=await fetchImpl(url(stage));
  if(!response.ok)throw Error('Silhouette indisponible : '+hero+' tenue '+stage);
  const raw=await response.arrayBuffer();bytes+=raw.byteLength;
  const parsed=parseBakedSilhouette(T,await inflate(raw),{normals:false});
  const entry={items:parsed.items,
   edges:new Map([...parsed.edgeGeometries].map(([g,geo])=>[g,sortEdges(geo)])),
   fill:new Map([...parsed.meshes].map(([g,geo])=>[g,{position:geo.attributes.position.array,index:geo.index.array}]))};
  for(const geo of parsed.meshes.values())geo.dispose();for(const geo of parsed.edgeGeometries.values())geo.dispose();
  cache.set(stage,entry);
  while(cache.size>MAX_CACHED){const [old]=cache.keys();if(cache.get(old)===data)break;cache.delete(old);}
  return entry;
 }

 // ── Caméra : même orbite que la vue 3D (champ 28°, recul ajusté au format du canevas). ─────────────────────────────────
 function camera(){
  const aspect=sizeW/sizeH,fit=Math.max(1,1.15/aspect),d=distance*fit*(compact?.8:1);
  const px=focus[0]+Math.sin(yaw)*Math.cos(pitch)*d,py=focus[1]+Math.sin(pitch)*d,pz=focus[2]+Math.cos(yaw)*Math.cos(pitch)*d;
  let fx=focus[0]-px,fy=focus[1]-py,fz=focus[2]-pz;const fl=Math.hypot(fx,fy,fz)||1;fx/=fl;fy/=fl;fz/=fl;
  // droite = avant × haut(0,1,0)
  let rx=-fz,ry=0,rz=fx;const rl=Math.hypot(rx,rz)||1;rx/=rl;rz/=rl;
  const ux=ry*fz-rz*fy,uy=rz*fx-rx*fz,uz=rx*fy-ry*fx;
  return{px,py,pz,fx,fy,fz,rx,ry,rz,ux,uy,uz,aspect};
 }
 // Projette `n` points (tableau x,y,z) ; écrit x,y en pixels CSS et la profondeur dans `out` (3 flottants par point).
 function projectAll(src,n,cam,out){
  const {px,py,pz,fx,fy,fz,rx,rz,ux,uy,uz,aspect}=cam,kx=sizeW*.5/(TAN*aspect),ky=sizeH*.5/TAN,cx=sizeW*.5,cy=sizeH*.5;
  for(let i=0;i<n;i++){
   const x=src[i*3]-px,y=src[i*3+1]-py,z=src[i*3+2]-pz,dz=x*fx+y*fy+z*fz,inv=dz>.02?1/dz:0;
   out[i*3]=cx+(x*rx+z*rz)*inv*kx;out[i*3+1]=cy-(x*ux+y*uy+z*uz)*inv*ky;out[i*3+2]=dz;
  }
 }

 const visibleGroups=()=>{const list=GROUPS[shot?.mode]||null;return[...data.edges.keys()].filter(g=>!list||list.includes(g));};
 const edgeOut=new Map();       // tampon de projection par groupe d’arêtes, réutilisé à chaque image

 function drawFill(cam){
  ctx.globalCompositeOperation='lighter';
  const ids=visibleGroups();
  // Profondeur de la silhouette : bornes sur les sommets du remplissage visible.
  let near=Infinity,far=-Infinity;const projected=[];
  for(const g of ids){
   const f=data.fill.get(g);if(!f)continue;
   const n=f.position.length/3,out=new Float32Array(n*3);projectAll(f.position,n,cam,out);projected.push([f,out]);
   for(let i=2;i<out.length;i+=3){const z=out[i];if(z<near)near=z;if(z>far)far=z;}
  }
  if(!(far>near))return;
  const paths=Array.from({length:FILL_BINS},()=>new Path2D()),span=(far-near)||1;
  for(const [f,out] of projected){
   const idx=f.index;
   for(let t=0;t<idx.length;t+=3){
    const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,z=(out[a+2]+out[b+2]+out[c+2])/3;
    if(out[a+2]<=.02||out[b+2]<=.02||out[c+2]<=.02)continue;
    const bin=Math.min(FILL_BINS-1,Math.max(0,Math.floor((z-near)/span*FILL_BINS))),p=paths[bin];
    p.moveTo(out[a],out[a+1]);p.lineTo(out[b],out[b+1]);p.lineTo(out[c],out[c+1]);p.closePath();
   }
  }
  // Tranche proche = plus lumineuse ; les tranches lointaines restent très sombres.
  for(let b=0;b<FILL_BINS;b++){const k=1-b/(FILL_BINS-1);ctx.fillStyle=`rgba(${Math.round(18+30*k)},${Math.round(78+70*k)},${Math.round(130+90*k)},${(.2+.22*k).toFixed(3)})`;ctx.fill(paths[b],'nonzero');}
  ctx.globalCompositeOperation='source-over';
 }

 function drawEdges(cam,limit){
  const ids=visibleGroups(),total=Math.max(1,totalEdges(ids));
  const bands=[new Path2D(),new Path2D(),new Path2D()];let near=Infinity,far=-Infinity;const projected=[];
  for(const g of ids){
   const all=data.edges.get(g),segments=all.length/6,n=Math.min(segments,Math.ceil(limit*segments/total));
   let out=edgeOut.get(all);if(!out){out=new Float32Array(all.length);edgeOut.set(all,out);}
   projectAll(all,n*2,cam,out);projected.push([out,n]);
   for(let i=2;i<n*6;i+=3){const z=out[i];if(z<near)near=z;if(z>far)far=z;}
  }
  const span=(far-near)||1;
  for(const [out,n] of projected){
   for(let i=0;i<n;i++){
    const k=i*6;if(out[k+2]<=.02||out[k+5]<=.02)continue;
    const z=((out[k+2]+out[k+5])*.5-near)/span,p=bands[z<.38?0:z<.68?1:2];
    p.moveTo(out[k],out[k+1]);p.lineTo(out[k+3],out[k+4]);
   }
  }
  ctx.lineCap='round';
  ctx.strokeStyle='rgba(58,154,214,.20)';ctx.lineWidth=.8;ctx.stroke(bands[2]);
  ctx.strokeStyle='rgba(110,196,240,.42)';ctx.lineWidth=.9;ctx.stroke(bands[1]);
  ctx.strokeStyle='rgba(165,228,255,.92)';ctx.lineWidth=1;ctx.stroke(bands[0]);
 }
 const totalEdges=ids=>ids.reduce((n,g)=>n+data.edges.get(g).length/6,0);

 function paint(full){
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,sizeW,sizeH);
  if(!data||!shot)return;
  const cam=camera();
  if(full)drawFill(cam);
  drawEdges(cam,full?REST_EDGES:QUICK_EDGES);
  drawnFull=full;
 }

 return{
  async show(item){
   const my=++token;
   if(item.model.kind==='weapon')return false;       // armes : carrousel photo de la planque, jamais cette vue
   const next=await load(item.model.stage);if(my!==token||disposed)return false;
   const s=next.items[item.id];if(!s)throw Error('Silhouette non capturée : '+item.id);
   data=next;shot=s;current={kind:'hero',item,mode:s.mode};
   const f=s.frame;focus=[...f.center];distance=f.distance;baseYaw=yaw=f.yaw;basePitch=pitch=f.pitch;
   anchors.clear();for(const [id,p] of Object.entries(s.anchors))anchors.set(id,p);
   dirty=true;drawnFull=false;lastMove=performance.now()-SETTLE_MS;return true;
  },
  resize(w,h,pixelRatio=Math.min(devicePixelRatio||1,2)){
   sizeW=Math.max(1,w);sizeH=Math.max(1,h);
   ratio=Math.min(pixelRatio,Math.sqrt(MAX_PIXELS/(sizeW*sizeH)));
   const cw=Math.round(sizeW*ratio),ch=Math.round(sizeH*ratio);
   if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;dirty=true;drawnFull=false;}
  },
  // Appelée à chaque image : ne redessine que si la vue a changé.
  render(){
   if(disposed||!data)return;
   const settled=performance.now()-lastMove>=SETTLE_MS;
   if(dirty){dirty=false;paint(settled);}
   else if(settled&&!drawnFull)paint(true);
  },
  project(){
   if(!data)return[];
   const cam=camera(),pt=new Float32Array(3),out=[];
   for(const [id,p] of anchors){
    projectAll(p,1,cam,pt);
    const nx=(pt[0]/sizeW-.5)*2,ny=(.5-pt[1]/sizeH)*2;
    out.push({id,x:pt[0],y:pt[1],inside:Math.abs(nx)<1.05&&Math.abs(ny)<1.05&&pt[2]>.02});
   }
   return out;
  },
  rotate(dx,dy){yaw-=dx*.008;pitch=Math.max(-1.1,Math.min(1.1,pitch+dy*.006));dirty=true;lastMove=performance.now();drawnFull=false;},
  zoom(k){distance=Math.max(.15,Math.min(8,distance*k));dirty=true;lastMove=performance.now();drawnFull=false;},
  reset(){yaw=baseYaw;pitch=basePitch;dirty=true;lastMove=performance.now();drawnFull=false;},
  compact(on){compact=!!on;dirty=true;drawnFull=false;},
  get current(){return current;},
  flat:true,
  snapshot:()=>({kind:current?.kind||null,shown:current?.item.id||null,anchors:anchors.size,flat:true,edges:data&&shot?totalEdges(visibleGroups()):0,cached:[...cache.keys()],downloadBytes:bytes,full:drawnFull}),
  dispose(){disposed=true;token++;cache.clear();edgeOut.clear();data=shot=current=null;anchors.clear();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);canvas.width=canvas.height=1;}
 };
}
