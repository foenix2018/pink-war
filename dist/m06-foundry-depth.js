import {m06UseEastReturn,renderM06EastReturn} from './m06-east-return.js';
import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
import {AREAS} from './m06-layout.js';

// Mid-distance transport infrastructure, outside the fence and before the far chimneys.
export const FOUNDRY_FEEDERS=Object.freeze([
 {x:-132,z:72,w:16,d:22,h:13},
 {x:-139,z:37,w:19,d:24,h:17},
 {x:137,z:69,w:17,d:26,h:15},
 {x:-129,z:-67,w:15,d:22,h:15}
].map(Object.freeze));
const profiles=Object.freeze({
 voie:{y:7.8,mode:'shell'},coulee:{y:6.25,mode:'heat'},chaine:{y:8.25,mode:'service'},coeur:{y:8.3,mode:'signal'},quai:{y:5.86,mode:'shell'}
});
export function m06DepthPlan(obstacles,{low=false}={}){
 const wallBays=[];
 for(const a of AREAS){
  const cfg=profiles[a.id];if(!cfg)continue;
  for(const w of obstacles.filter(o=>o.kind==='wall'&&(o.y||0)===0&&o.look==='brick')){
   const wide=w.hx>w.hz,u=wide?'x':'z',n=wide?'z':'x',hu=wide?'hx':'hz',hn=wide?'hz':'hx';
   const f=wide?a.z1:a.x1,b=wide?a.z2:a.x2;
   let side=0;
   if(Math.abs(w[n]-f)<.16)side=1;
   if(Math.abs(w[n]-b)<.16||(a.id==='coeur'&&wide&&Math.abs(w[n]-(-20))<.05))side=-1;
   if(!side)continue;
   const lo=Math.max(w[u]-w[hu]+.27,(wide?a.x1:a.z1)+.57),hi=Math.min(w[u]+w[hu]-.27,(wide?a.x2:a.z2)-.57);
   if(hi-lo<3.8||w.height<cfg.y+1.4)continue;
   const N=Math.max(1,Math.floor((hi-lo)/(low?10:7.4)));
   for(let i=0;i<N;i++)wallBays.push({id:a.id,wide,side,offset:w[n]+side*w[hn],u:lo+(i+.5)*(hi-lo)/N,w:(hi-lo)/N-.48,...cfg});
  }
 }
 return {wallBays,feeders:FOUNDRY_FEEDERS};
}

export async function fetchM06Feeders(fetchImpl=globalThis.fetch){
 const response=await fetchImpl(new URL('./assets/m06/models/feeders.glb.gz?v=blender-100',import.meta.url),{signal:AbortSignal.timeout?.(12000)});
 if(!response.ok||!response.body)throw Error('Sous-stations Blender : '+response.status);
 const decoded=new Response(response.body.pipeThrough(new DecompressionStream('gzip')));
 const [bytes,{GLTFLoader}]=await Promise.all([decoded.arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 return scene;
}
export function attachM06Feeders(T,asset,root,horizon,M,{low=false}={}){
 const nodeMap=new Map(asset.children.map(n=>[n.name.replace(/_/g,' '),n]));
 if(!FOUNDRY_FEEDERS.every((_,i)=>nodeMap.has('Feeder '+i)))return 0;
 const lots=[new Assembly(),new Assembly()],oldMaterials=new Set(),temp=new Set(),finishes=new Map();
 const select=role=>{
  const alias=low?({steel:'plate',scrapBlue:'corrugated'}[role]||role):role;
  const src=M[alias]||M.steel;
  if(!finishes.has(src)){
    const m=src.clone();
    if(m.isMeshStandardMaterial){
     m.color.lerp(new T.Color(0x99a3ae),.24);
     m.emissive.copy(m.color).lerp(new T.Color(0x8c9dad),.38);
     m.emissiveIntensity=.33;
     if(m.map)m.emissiveMap=m.map;
    }
    finishes.set(src,m);
  }
  return finishes.get(src);
 };
 for(const [i,p] of FOUNDRY_FEEDERS.entries()){
   const node=nodeMap.get('Feeder '+i),y=horizon?.height(p.x,p.z)??0;
   node.position.set(p.x,y,p.z);node.updateWorldMatrix(true,true);
   const lot=lots[p.x<0?0:1];
   node.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry,mat=o.material,m=select(mat.name);
    oldMaterials.add(mat);temp.add(g);boxUV(T,g,m.userData?.tile||2);
    lot.add(g,m,o.matrixWorld,false);
   });
 }
 const count=lots.reduce((total,lot)=>{
 const added=lot.build(root);for(const n of added)n.name='Blender / sous-stations';
 for(const item of lot.items)item.geometry.dispose();lot.items.length=0;
 return total+added.length;
 },0);
 for(const m of oldMaterials)m.dispose();for(const g of temp)g.dispose();
 return count;
}
export function createM06FoundryDepth(T,scene,horizon){
 let asset=null;
 let photoSky=false,facts={wallBays:0,feeders:0,pieces:0};
 new T.TextureLoader().load('./assets/cc0-m06-env/fonderie-industrial-sunset.webp',t=>{
  t.name='Vesper-Nord / crépuscule photographique CC0';t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;
  scene.background=t;scene.backgroundRotation.y=1.61;scene.backgroundIntensity=.81;scene.backgroundBlurriness=.012;
  horizon?.usePhotographicSky?.();photoSky=true;
 });
 return {
  async prepare(){
   try{asset=await fetchM06Feeders();}catch(e){console.warn('Sous-stations de repli :',e.message);}
  },
  build(obstacles,M,box,{low=false,quad=null,root=scene}={}){
   const {wallBays,feeders}=m06DepthPlan(obstacles,{low});let pieces=0,eastReturns=0,eastTriangles=0;
   const B=(m,x,y,z,w,h,d)=>{box(m,x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2,{skip:[]});pieces++;};
   for(const p of wallBays){
    if(quad&&m06UseEastReturn(p)){eastTriangles+=renderM06EastReturn(p,M,quad);eastReturns++;continue;}
    const R=(m,u,y,w,h,t)=>B(m,p.wide?u:p.offset+p.side*(.018+t/2),y,p.wide?p.offset+p.side*(.018+t/2):u,p.wide?w:t,h,p.wide?t:w);
    const m=p.mode==='heat'?M.refractory:p.mode==='signal'?M.graphite:M.oxidised;
    R(m,p.u,p.y,p.w,1.66,.08);
    for(const s of [-1,1]){
     R(M.steel,p.u+s*p.w*.46,p.y,.165,1.71,.19);
     R(M.plate,p.u,p.y+s*.87,p.w+.13,.097,.225);
    }
    R(M.dark,p.u,p.y+.13,p.w*.69,.51,.133);
    for(let i=0;i<5;i++)R(p.mode==='shell'?M.corrugated:M.plate,p.u,p.y-.045+i*.098,p.w*.66,.043,.175);
    if(p.mode==='service')for(const s of [-1,1])R(M.oxidised,p.u+s*p.w*.32,p.y-1.42,.19,1.16,.22);
   }
   const feederBatches=asset?attachM06Feeders(T,asset,root,horizon,M,{low}):0;asset=null;
   if(!feederBatches)for(const {x,z,w,d,h} of feeders){
    const base=horizon?.height(x,z)??0;
    B(M.concrete,x,base+.55,z,w+1,5.1,d+1);
    B(M.corrugated,x,base+(h+3.1)/2,z,w,h-3.1,d);
    B(M.steel,x,base+h,z,w+.70,.47,d+.88);
    B(M.oxidised,x+w*.14,base+h+1.7,z+d*.05,w*.63,3.8,d*.66);
    B(M.steel,x+w*.14,base+h+3.65,z+d*.05,w*.69,.38,d*.72);
    for(const sx of [-1,1]){
     B(M.steel,x+sx*w*.34,base+h*.55,z-d*.50-.16,.52,h*.80,.30);
     B(M.plate,x-sx*w*.31,base+h*.58,z+d*.50+.18,.49,h*.86,.34);
    }
    const signNear=x<0?1:-1; // light well on the face visible from the valley, not a wayfinding sign.
    const S=x+signNear*w*.5;
    B(M.dark,S+signNear*.14,base+h*.73,z,.26,.88,d*.77);
    for(let i=0;i<7;i++)B(M.plate,S+signNear*.29,base+h*.73,z+(i-3)*d*.105,.05,.53,d*.063);
    for(const k of [-1,1])B(M.oxidised,x+k*w*.31,base+h+3.9,z-d*.26,.48,7.8,.51);
   }
   facts={wallBays:wallBays.length,feeders:feeders.length,pieces,eastReturns,eastTriangles,feederBatches};
  },
  stats:()=>({...facts,photoSky}),
 };
}
