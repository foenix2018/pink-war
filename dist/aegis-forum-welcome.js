import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {finishMaterial} from './aegis-material-finishes.js';
import {DOTO_CANVAS} from './doto-canvas.js';
import {limb,loft,ball,bevelBox} from './geo.js';
import {domesticLine} from './aegis-domestic-lines.js';

export const FORUM_WELCOME=Object.freeze({
 id:'forum-welcome',room:'briefing',name:'Accueil AEGIS',action:'Consulter l’accueil',
 x:-16.72,z:17.75,radius:1.55,desk:{x:-16.72,z:15.72,w:3.85,d:1.02,h:1.13},
 board:{x:-16.72,z:13.33},locker:{x:-12.96,z:13.62,w:1.82,d:.86,h:2.17},
 operator:{id:'forum-intake',x:-16.35,z:14.63,yaw:0}
});
export const FORUM_DESTINATIONS=Object.freeze([
 {id:'canteen-service',label:'Réfectoire',sub:'Prendre un repas · au même étage'},
 {id:'quarter-clinic',label:'Clinique',sub:'Soins · rue des Passerelles'},
 {id:'hub-archive',label:'Bibliothèque',sub:'Archives · à l’étage'},
 {id:'rd-nanoforge',label:'Recherche et développement',sub:'Deuxième grotte · à travers la passerelle métallique'},
 {id:'briefing',label:'Briefing',sub:'Prochaine opération · dans le forum'}
].map(Object.freeze));

const desk=FORUM_WELCOME.desk,sign=FORUM_WELCOME.board,locker=FORUM_WELCOME.locker;

export const FORUM_BYTES=461480;
export function loadAegisForumKit(read){
 return loadAegisAssemblyKit({
  url:new URL('./assets/aegis-blender/forum.glb.gz',import.meta.url),
  size:FORUM_BYTES,names:['forum-desk','forum-storage'],
  finishes:['Graphite','Steel','Blanket','Linen','Walnut','DarkWalnut']
 },read);
}
// Keep each source's original vertex/UV split. One indexed buffer per
// material preserves authored normals while avoiding duplicated corners.
export function mergeForumStatic(T,parts){
 const vertexCount=parts.reduce((n,g)=>n+g.attributes.position.count,0);
 const indexCount=parts.reduce((n,g)=>n+(g.index?.count??g.attributes.position.count),0);
 const pos=new Float32Array(vertexCount*3),nor=new Float32Array(vertexCount*3),uv=new Float32Array(vertexCount*2);
 const indices=new (vertexCount<=65536?Uint16Array:Uint32Array)(indexCount);
 let offset=0,i=0;
 for(const g of parts){
  const n=g.attributes.position.count;
  pos.set(g.attributes.position.array,offset*3);nor.set(g.attributes.normal.array,offset*3);
  if(g.attributes.uv)uv.set(g.attributes.uv.array,offset*2);
  if(g.index){for(let j=0;j<g.index.count;j++)indices[i++]=offset+g.index.array[j];}
  else for(let j=0;j<n;j++)indices[i++]=offset+j;
  offset+=n;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('normal',new T.BufferAttribute(nor,3));
 g.setAttribute('uv',new T.BufferAttribute(uv,2));
 g.setIndex(new T.BufferAttribute(indices,1));g.computeBoundingSphere();
 return g;
}
export function createForumWelcome(T,materials,floor,{low=false,finishes,forumKit}={}){
 const root=new T.Group();root.name='AEGIS / accueil des habitants';root.position.y=floor;
 const materialsOwned=[],geo=[],pool=new Map();
 function mat(color,roughness=.74,metalness=.1,props={}){
  const m=new T.MeshStandardMaterial({color,roughness,metalness,...props});materialsOwned.push(m);return m;
 }
 const steel=materials.get('Métal brossé')||mat(0x6a7779,.47,.6);
 const dark=materials.get('Cadres anthracite')||mat(0x252a31,.68,.33);
 const rubber=materials.get('Cuir et joints')||mat(0x272829,.86);
 const wood=mat(0x806454,.73),enamel=mat(0x5c776f,.65,.26),copper=mat(0xa48664,.53,.53);
 const paper=mat(0xd0c6a9,.85),fabric=mat(0x71624f,.94),boxBoard=mat(0x75634d,.94);
 const status=mat(0x90d9bd,.45,0,{emissive:0x90d9bd,emissiveIntensity:1.4});
 if(finishes){
  wood.color.setHex(0xb69b87);finishMaterial(wood,finishes,'walnut');
  enamel.map=steel.map;enamel.metalness=.22;
 }
 let authored=null;
 if(forumKit){
  const anchors=[['forum-desk',desk],['forum-storage',locker]].map(([name,spec])=>{
   const a=new T.Group();a.position.set(spec.x,0,spec.z);root.add(a);return [name,a];
  });
  try{
   authored=forumKit.mount(T,root,anchors,{Graphite:dark,Steel:steel,Blanket:enamel,Linen:paper,Walnut:wood,DarkWalnut:boxBoard},{low});
   for(const mesh of [...root.children])if(mesh.isMesh){
    if(!pool.has(mesh.material))pool.set(mesh.material,[]);
    pool.get(mesh.material).push(mesh.geometry);
    mesh.removeFromParent();
   }
  }catch{/* use original counter and shelves */}
  finally{for(const [,anchor] of anchors)anchor.removeFromParent();}
 }
 const local=(x,z)=>[x+desk.x,z+desk.z];
 function add(m,g,x=0,y=0,z=0){
  g.translate(x,y,z);
  if(!pool.has(m))pool.set(m,[]);pool.get(m).push(g);
 }
 const box=(m,x,y,z,w,h,d)=>add(m,new T.BoxGeometry(w,h,d),x,y,z);
 const workBox=(m,x,y,z,w,h,d)=>{const [a,b]=local(x,z);box(m,a,y,b,w,h,d);};
 const pipe=(m,points,r)=>add(m,domesticLine(T,points,r,{low}));
 const beam=(m,a,b,r)=>add(m,limb(a,b,r,r,low?7:10));
 const cyl=(m,x,y,z,r,h)=>add(m,new T.CylinderGeometry(r,r,h,low?9:13),x,y,z);
 // The counter is a chamfered island with an accessibly low pass at the left.
 // All sides and the continuous kick rail are grounded within the collision base.
 if(!authored){
 for(const [x,w,h] of [[-.965,1.90,.84],[.960,1.90,1.13]]){
  workBox(dark,x,.115,0,w-.15,.23,.70);
  workBox(enamel,x,(h-.10)/2,0,w-.027,h-.106,.89);
  const a=desk.x+x,b=desk.z;
  add(wood,bevelBox(w,.084,.994,.033,1),a,h-.042,b);
  workBox(steel,x,h-.074,.441,w-.025,.052,.091);
  for(const s of [-1,1]){
   workBox(dark,x+s*(w*.5-.073),h*.49,.422,.096,h-.21,.112);
   workBox(copper,x+s*(w*.5-.073),.22,.480,.032,.104,.019);
  }
  for(const yy of [.317,.57])workBox(steel,x,yy,.445,w-.13,.036,.027);
 }
 for(const s of [-1,1])for(const q of [-1,1])workBox(steel,s*1.59,.04,q*.351,.134,.075,.119);
 }
 // Staff-facing register on an articulated stand. Cabling is routed down
 // through the worktop behind the public face, not across the approach lane.
 const [rx,rz]=local(.964,-.16);
 cyl(steel,rx,1.154,rz,.102,.049);
 beam(steel,[rx,1.172,rz],[rx,1.402,rz-.033],.027);
 box(dark,rx,1.45,rz-.028,.503,.296,.073);
 box(status,rx-.184,1.363,rz+.011,.050,.016,.006);
 pipe(rubber,[[rx+.19,1.35,rz-.065],[rx+.19,1.30,rz-.142],[rx+.12,1.20,rz-.206],[rx+.08,1.13,rz-.214]],.019);
 workBox(steel,-1.34,.859,.125,.432,.035,.267);
 for(let i=0;i<5;i++)workBox(i%2?paper:boxBoard,-1.34+.008*i,.88+i*.012,.127,.391,.015,.228);
 workBox(dark,-.72,.868,-.152,.206,.055,.311);
 workBox(copper,-.72,.887,-.152,.181,.019,.286);
 workBox(paper,-.73,.901,-.14,.135,.009,.202);
 workBox(steel,1.24,1.149,.204,.31,.043,.168);
 for(let i=0;i<5;i++)workBox(enamel,1.24-.104+i*.052,1.177,.204,.038,.023,.102);
 // A sloped form tray and material samples are part of the staffed desk.
 // Its front remains under the approach face, rather than adding furniture
 // to the existing circulation lane.
 for(const [u,h,dz] of [[-.48,.861,.197],[-.44,.886,.13]]){
  const [x,z]=local(u,dz);
  add(enamel,bevelBox(.245,.035,.16,.012,1),x,h,z);
  for(let i=0;i<3;i++)box(i===2?copper:paper,x+(i-1)*.056,h+.025,z,.041,.012,.097);
 }
 const [tx,tz]=local(1.40,-.11);
 cyl(steel,tx,1.155,tz,.077,.045);
 beam(steel,[tx,1.167,tz],[tx+.013,1.452,tz-.043],.022);
 beam(dark,[tx+.013,1.452,tz-.043],[tx-.119,1.424,tz+.013],.023);
 add(paper,bevelBox(.257,.064,.117,.022,1),tx-.12,1.408,tz+.016);
 // The feed to the welcome board terminates in an exposed, screwed trunk.
 const wx=sign.x+2.52,wz=sign.z+.02;
 for(const h of [2.28,2.52,2.77])box(steel,wx,h,wz,.073,.042,.083);
 pipe(rubber,[[wx,2.28,wz],[wx,1.88,wz],[wx+.106,1.73,wz],[wx+.272,1.73,wz]],.019);
 box(dark,wx+.31,1.733,wz+.018,.136,.127,.067);
 // Wall-backed household stores, with a frame heavy enough to carry the
 // bins and folded blankets; three depth bands read from the approach.
 if(!authored){
 const {x:lx,z:lz}=locker;
 box(enamel,lx,1.13,lz-.29,1.76,2.025,.16);
 for(const s of [-1,1]){
  box(steel,lx+s*.843,1.12,lz,.072,2.09,.77);
  box(dark,lx+s*.841,1.11,lz+.389,.085,2.02,.054);
 }
 for(const y of [.169,.761,1.42,2.16]){
  box(steel,lx,y,lz,1.81,.061,.803);
  box(copper,lx,y+.018,lz+.379,1.79,.037,.039);
 }
 for(let i=0;i<3;i++){
  const x=lx+(i-1)*.52;
  box(boxBoard,x,.412,lz,.466,.42,.604);
  box(dark,x,.64,lz,.473,.06,.612);
  box(paper,x,.457,lz+.307,.27,.11,.016);
  for(let f=0;f<3;f++)add(fabric,ball([0,0,0],[.203,.048,.213],[low?7:10,6]),x,.822+f*.092,lz+.02);
  add(enamel,loft([[0,.133,.125],[.06,.144,.139],[.204,.133,.125],[.251,.071,.061]],low?8:12),x,1.471,lz-.02);
  cyl(copper,x,1.733,lz-.02,.063,.029);
 }
 }
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=304;
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const screen=new T.MeshBasicMaterial({map:texture,toneMapped:false});materialsOwned.push(screen);
 const bx=sign.x,bz=sign.z;
 box(dark,bx,2.254,bz,4.14,1.54,.19);
 for(const a of [-1,1])box(steel,bx+a*1.72,2.254,bz-.134,.202,1.31,.148);
 box(steel,bx,2.252,bz+.105,4.03,1.45,.048);
 for(const s of [-1,1]){
  box(copper,bx+s*1.978,2.243,bz+.137,.051,1.407,.049);
  for(const y of [1.579,2.908])box(dark,bx+s*1.923,y,bz+.164,.047,.049,.015);
 }
 add(screen,new T.PlaneGeometry(3.887,1.342),bx,2.251,bz+.132);
 pipe(rubber,[[bx+2.005,2.46,bz+.036],[bx+2.25,2.46,bz+.030],[bx+2.36,2.55,bz+.031],[bx+2.36,2.88,bz+.036],[bx+2.36,3.04,bz+.034]],.024);
 box(steel,bx+2.36,3.065,bz+.008,.216,.204,.158);
 box(copper,bx+2.36,2.756,bz+.030,.087,.033,.081);
 let key='',headline='';
 function update(info){
  if(key===info.tag)return;
  key=info.tag;headline=info.headline;
  ctx.fillStyle='#102126';ctx.fillRect(0,0,768,304);
  ctx.fillStyle=info.color;ctx.fillRect(17,17,734,3);
  ctx.font='bold 23px '+DOTO_CANVAS;ctx.fillText('AEGIS  /  ACCUEIL · '+key,34,59,700);
  ctx.fillStyle='#ecf2e7';ctx.font='bold 48px '+DOTO_CANVAS;ctx.fillText(headline,30,125,708);
  ctx.fillStyle='#cee1d6';ctx.font='26px '+DOTO_CANVAS;ctx.fillText(info.line,34,170,700);
  ctx.fillStyle='#486865';ctx.fillRect(32,196,704,2);
  ctx.fillStyle='#d9e8d8';ctx.font='bold 19px '+DOTO_CANVAS;
  ctx.fillText('RÉFECTOIRE · MÊME NIVEAU',34,234);
  ctx.fillText('CLINIQUE / ARCHIVES · NIVEAU HAUT',34,272);
  texture.needsUpdate=true;
 }
 let triangles=0,geometryBytes=0,unindexedBytes=0;
 for(const [m,pieces] of pool){
  const g=mergeForumStatic(T,pieces);pieces.forEach(g=>g.dispose());geo.push(g);triangles+=g.index.count/3;
  geometryBytes+=g.index.array.byteLength+g.attributes.position.count*32;unindexedBytes+=g.index.count*32;
  const mesh=new T.Mesh(g,m);mesh.receiveShadow=!low;mesh.matrixAutoUpdate=false;root.add(mesh);
 }
 return{root,update,snapshot:()=>({revision:1,headline,desk:true,receptionStock:true,blender:authored?{assemblies:authored.assemblies,batches:authored.batches,triangles:authored.triangles}:null,guideLinks:FORUM_DESTINATIONS.length,triangles,geometryBytes,unindexedBytes,draws:root.children.length}),
  dispose(){root.removeFromParent();geo.forEach(g=>g.dispose());materialsOwned.forEach(m=>m.dispose());texture.dispose();}};
}
