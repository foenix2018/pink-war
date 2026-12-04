import {URBAN_ALBEDO} from './urban-surface-palette.js';
import {areaAt} from './m03-layout.js';

const patch=(area,material,x1,x2,z1,z2,y=.023,tint)=>Object.freeze({area,material,x1,x2,z1,z2,y,...(tint===undefined?{}:{tint})});
export const M03_GROUND_FINISH=Object.freeze({
 depot:'concrete',usine:'concrete','viaduc-ouest':'tarmac',retention:'gravel',annexe:'concrete',
 atelier:'concrete',a3:'concrete',fracture:'tarmac','voie-est':'tarmac',echangeur:'tarmac',gare:'concrete',avenue:'tarmac'
});
const annexe=Object.freeze({
 x1:-43.9,x2:-14.5,z1:14,z2:50,lip:.052,
 laneX1:-27.5,laneX2:-25.5,laneZ1:15
});
const A=annexe;
export const M03_ANNEX_ROLL_SEAMS=Object.freeze([
 ...[-41.9,-39.9,-37.9,-35.9,-33.9,-31.9,-29.9,-23.5,-21.5,-19.5,-17.5].map(x=>
  patch('annexe','vinylBorder',x,x+.009,A.z1+A.lip,A.z2-A.lip,.0466,0x87939d)),
 ...[A.laneX1,A.laneX2-.012].map(x=>
  patch('annexe','vinylBorder',x,x+.012,A.laneZ1,A.z2-A.lip,.0485,0x91a3b2))
]);
export const M03_INLAYS=Object.freeze([
 // The original bake's annex slab tops at 4 cm; skins start 3 mm above it.
 patch('annexe','vinylBorder',A.x1,A.x2,A.z1,A.z2,.043,0x43515e),
 patch('annexe','vinyl',A.x1+A.lip,A.x2-A.lip,A.z1+A.lip,A.z2-A.lip,.046,0xadb9c4),
 patch('annexe','vinyl',A.laneX1,A.laneX2,A.laneZ1,A.z2,.048,0x728a9f),
 patch('annexe','steel',-14.91,-14.51,27.5,33.5,.047),
 patch('atelier','concrete',19,41.45,17.1,41.32),
 patch('atelier','worn',27.15,33.05,17.18,41.22,.025),
 patch('atelier','drainFrame',37.26,37.78,19.1,39.6,.027),
 patch('atelier','grate',37.31,37.73,19.16,39.54,.031),
 patch('a3','pave',-19.33,-6.06,-41.3,-18.48,.018),
 patch('a3','steel',-17.26,-16.52,-27.9,-24.25),
 patch('viaduc-ouest','tarmac',-68,-15.21,-60.16,-51.91,.013),
 patch('viaduc-ouest','concrete',-74.4,-59.2,-61.76,-58.63,.023),
 patch('viaduc-ouest','steel',-73.2,-61.6,-59.46,-58.95,.027),
 patch('retention','aggregate',44,76.8,43.2,70.8,.021),
 patch('retention','concrete',51.3,61.8,44,68.6,.024),
 patch('retention','worn',54.9,57,45,68.45,.026),
 patch('depot','worn',23.24,52.3,-18.05,-11.89,.025),
 patch('depot','drainFrame',24.3,51.58,-21.7,-21.21,.026),
 patch('depot','grate',24.36,51.52,-21.65,-21.26,.031),
 patch('depot','steel',23.18,24.09,-18.28,-11.67,.029),
 patch('usine','concrete',-56.86,-23.14,-87.77,-62.14,.017),
 patch('usine','worn',-55.6,-28,-80.9,-72.14,.026),
 patch('usine','steel',-52.1,-28.3,-72.1,-71.56,.027),
 patch('usine','steel',-52.1,-28.3,-80.9,-80.36,.027),
 patch('fracture','pave',9.4,13.67,-97.5,-80.26,.014),
 patch('fracture','worn',-13.66,-10.6,-91.5,-81.4,.016),
 patch('voie-est','tarmac',16.15,61.85,-49.7,-34.65,.018),
 patch('voie-est','drainFrame',17.42,61.86,-35.28,-34.8,.021),
 patch('voie-est','grate',17.48,61.8,-35.23,-34.85,.023),
 patch('echangeur','tarmac',62.15,96.4,-71.84,-30.73,.014),
 patch('echangeur','worn',64.75,74.9,-69.43,-59.1,.017),
 patch('echangeur','worn',85.06,95.3,-70.19,-57.37,.017),
 patch('gare','concrete',62.12,96.44,-93.36,-72.18,.020),
 patch('gare','aggregate',63.2,96.27,-97.9,-93.85,.015),
 patch('gare','drainFrame',74.28,74.84,-92.96,-74.18,.026),
 patch('gare','grate',74.33,74.79,-92.9,-74.24,.031),
 patch('gare','steel',80.2,84.6,-87.15,-86.69,.026),
 patch('avenue','pave',10.95,13.72,44.5,65.2,.018),
 patch('avenue','pave',-13.72,-10.95,53.35,68.65,.018),
 patch('avenue','drainFrame',9.95,10.48,54,67.1,.019),
 patch('avenue','grate',10.0,10.43,54.06,67.04,.023)
]);

const lookup=Object.freeze({vinylBorder:'concrete',vinyl:'concrete',pave:'concrete',concrete:'concrete',steel:'metal',grate:'metal',drainFrame:'metal',tarmac:'tarmac',aggregate:'gravel'});
export function m03GroundSurface({x,z}){
 const area=areaAt(x,z);
 for(let i=M03_INLAYS.length-1;i>=0;i--){
  const p=M03_INLAYS[i];
  if(p.area===area&&x>p.x1&&x<p.x2&&z>p.z1&&z<p.z2)return lookup[p.material]||M03_GROUND_FINISH[area];
 }
 return M03_GROUND_FINISH[area]||'concrete';
}

// Subtle integral chips, not pits or cracks. A small repeated tile is
// generated locally, so the treatment neither downloads a map nor adds a
// normal map. Mipmaps keep the fine speckle stable down the corridor.
export function m03AnnexVinylTexture(T){
 const size=128,data=new Uint8Array(size*size*4);
 let seed=32497231;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<data.length;i+=4){
  const u=rand(),v=rand();
  const grey=u<.045?190+Math.floor(v*30):u>.975?250+Math.floor(v*6):232+Math.floor(v*15);
  data[i]=data[i+1]=data[i+2]=grey;data[i+3]=255;
 }
 const t=new T.DataTexture(data,size,size,T.RGBAFormat);
 t.name='Vinyle sanitaire / grain dans la masse';t.colorSpace=T.SRGBColorSpace;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t;
}

// All horizontal finishes are batched by material. No geometry protrudes into
// the capsule. Fine metalwork is rendered as part of the corresponding batch.
export function buildM03FloorFinish(T,root,{low,rich}){
 const group=new T.Group();group.name='M03 / sols par usage et drainage';root.add(group);
 const loader=new T.TextureLoader(),cache=new Map();
 function tex(path,color){
  if(cache.has(path))return cache.get(path);
  const canvas=low?document.createElement('canvas'):null;
  if(canvas){canvas.width=canvas.height=256;const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#9da2a0';ctx.fillRect(0,0,256,256);}
  const loaded=loader.load('./assets/'+path,source=>{
   if(canvas){const ctx=canvas.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high';ctx.drawImage(source.image,0,0,256,256);t.needsUpdate=true;source.dispose();}
  },undefined,()=>{});
  const t=canvas?new T.CanvasTexture(canvas):loaded;
  if(color)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?2:6;
  cache.set(path,t);return t;
 }
 const source=(base,normal='normal')=>({d:base+'_diff_512.jpg',n:base+'_'+normal+'_512.jpg',r:base+'_rough_512.jpg'});
 const scans={
  c:source('cc0/concrete_floor'),r:source('cc0/asphalt_03'),p:source('cc0-m17/pavement_05','nor'),
  s:source('ligne9/l9-metal_plate','nor'),g:source('ligne9/l9-rusty_metal_grid','nor'),
  a:{d:'cc0/gravel_embedded_concrete_diff_512.jpg'}
 };
 const nearRoad={...scans.r,d:URBAN_ALBEDO.asphalt},walkway={...scans.p,d:URBAN_ALBEDO.paving},neutralConcrete={...scans.c,d:URBAN_ALBEDO.concrete};
 const surface=(name,color,opts={})=>{
  const {scan,roughness=.92,metalness=.01,coat=0,tile=2}=opts;
  const Material=rich&&coat?T.MeshPhysicalMaterial:T.MeshStandardMaterial;
  const m=new Material({
   name,color,roughness,metalness,
   ...(scan?{map:tex(scan.d,true),...(!low&&scan.n?{normalMap:tex(scan.n,false),normalScale:new T.Vector2(.36,.36)}:{}) ,...(!low&&scan.r?{roughnessMap:tex(scan.r,false)}:{})}:{}),
   ...(Material===T.MeshPhysicalMaterial?{clearcoat:coat,clearcoatRoughness:.48}:{})
  });
  m.userData.uvWorldTile=tile;return m;
 };
 const M={
  vinylBorder:surface('soudures et rives de l’annexe',0xffffff),
  vinyl:surface('vinyle lessivable de l’annexe',0xffffff,{tile:.65,roughness:.85,metalness:0}),
  concrete:surface('dalle lavée de Vesper',0xb7bcc3,{scan:neutralConcrete,tile:2.8}),
  worn:surface('route de manutention patinée',0x68737c,{scan:neutralConcrete,tile:2.8,roughness:.96}),
  tarmac:surface('enrobé de service',0x8c959f,{scan:nearRoad,tile:3.1,roughness:.8,coat:.35}),
  pave:surface('pavés piétons',0xaab5c2,{scan:walkway,tile:2.5,coat:.12}),
  aggregate:surface('granulats compactés',0x98958b,{scan:scans.a,tile:2.15,roughness:1}),
  drainFrame:surface('cadres en fonte et joints',0x273139,{roughness:.94,metalness:.26}),
  grate:surface('caillebotis avec fentes',0x9ca5a6,{scan:scans.g,tile:.48,metalness:.4}),
  steel:surface('plaque de visite vissée',0x9eabb0,{scan:scans.s,tile:1.04,metalness:.43}),
  paint:surface('jaune recyclé de sécurité',0xb39b55,{roughness:1})
 };
 M.vinyl.vertexColors=M.vinylBorder.vertexColors=true;
 M.vinyl.map=m03AnnexVinylTexture(T);
 const tone=new T.Color();
 let slots=0,joints=0;
 const batches=new Map();
 function flat(p){
  const {material,x1,x2,z1,z2,y}=p,m=M[material],tile=m.userData.uvWorldTile;
  let b=batches.get(m);if(!b)batches.set(m,b={pos:[],uv:[],normal:[],color:[],index:[]});
  const i=b.pos.length/3;b.pos.push(x1,y,z2,x2,y,z2,x2,y,z1,x1,y,z1);
  b.uv.push(x1/tile,z2/tile,x2/tile,z2/tile,x2/tile,z1/tile,x1/tile,z1/tile);
  for(let k=0;k<4;k++)b.normal.push(0,1,0);
  if(m.vertexColors){tone.setHex(p.tint??0xffffff);for(let k=0;k<4;k++)b.color.push(tone.r,tone.g,tone.b);}
  b.index.push(i,i+1,i+2,i,i+2,i+3);
 }
 for(const p of M03_INLAYS){
  flat(p);
  if(!['grate','steel'].includes(p.material))continue;
  const axis=p.x2-p.x1>p.z2-p.z1?'x':'z',y=p.y+.001,w=p.material==='grate'?.035:.017;
  const step=p.material==='grate'?(low?.52:.30):1.24,limit=axis==='x'?p.x2-p.x1:p.z2-p.z1;
  for(let t=step*.4;t<limit-.055;t+=step){
   flat(axis==='x'?patch(p.area,'drainFrame',p.x1+t,p.x1+t+w,p.z1+.035,p.z2-.035,y):patch(p.area,'drainFrame',p.x1+.035,p.x2-.035,p.z1+t,p.z1+t+w,y));slots++;
  }
 }
 for(const seam of M03_ANNEX_ROLL_SEAMS){flat(seam);joints++;}
 // Dock slabs separated by expansion joints; yellow is cured paint, not a beacon.
 for(let x=65.5;x<96;x+=4.5){
  flat(patch('gare','drainFrame',x,x+.026,-92.76,-73.25,.022));
  flat(patch('gare','paint',x+.31,x+2.35,-92.74,-92.65,.025));
  joints++;
 }
 for(let z=20;z<40;z+=4.2){flat(patch('atelier','drainFrame',19.12,41.35,z,z+.016,.027));joints++;}
 for(const [m,b] of batches){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(b.normal,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  if(m.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(b.color,3));
  g.setIndex(b.index);g.computeBoundingSphere();
  const mesh=new T.Mesh(g,m);mesh.name='M03 / '+m.name;mesh.receiveShadow=true;mesh.userData.webgpuShape='ground';group.add(mesh);
 }
 return Object.freeze({areas:Object.keys(M03_GROUND_FINISH).length,inlays:M03_INLAYS.length,slots,joints,batches:batches.size,maps:cache.size,textureSize:low?256:512});
}
