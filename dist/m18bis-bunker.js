import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {BUNKER as B,CHAMBRE,bunkerBackWalls} from './m18bis-layout.js';

export async function buildBunker18Bis(T,root,{compact}){
 const group=new T.Group();group.name='18 bis / Bunker technique';root.add(group);
 const kit=new Assembly(),{x,z,zBack,zFront,xLeft,xRight,h}=B;
 const m=(color,roughness=.76,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const mats={
  wall:m(0x9b9d96,.85,.025),floor:m(0x747775,.50,.05),
  slate:m(0x656963,.64,.41),edge:m(0x69787b,.49,.5),body:m(0x4e5758,.68,.26),
  gasket:m(0x2d3536,.83,.15),steel:m(0x8e9794,.45,.56),
  wire:m(0x4b5960,.68,.35),rust:m(0x94684c,.72,.28),yellow:m(0xc69b56,.75,.05),
  white:new T.MeshBasicMaterial({color:0xe9f0e2,toneMapped:false}),
  warm:new T.MeshBasicMaterial({color:0xffe6c6,toneMapped:false}),
  green:new T.MeshBasicMaterial({color:0x9bddaf,toneMapped:false}),
  blue:new T.MeshBasicMaterial({color:0x9ac4d6,toneMapped:false}),
 };
 const textured=new Set(['wall','floor']);
 const add=(k,g,tr)=>{const a=textured.has(k)?metricUvs(g,tr,k==='floor'?3.45:3.06):null;
  kit.add(a??g,mats[k],a?null:tr,!compact&&!mats[k].isMeshBasicMaterial);a?.dispose();g.dispose();};
 const b=(k,x,y,z,w,h,d,r=.02,rx=0,ry=0,rz=0)=>add(k,r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),matrix([x,y,z],[rx,ry,rz]));
 const bar=(k,a,c,r,r2=r,n=8)=>add(k,limb(a,c,r,r2,n));
 const lamp=(x,y,z,color,intensity,length)=>{const l=new T.PointLight(color,intensity,length,2);l.position.set(x,y,z);group.add(l);};
 for(const k of ['wall','floor'])new T.TextureLoader().load('./assets/urban/concrete-neutral.webp',t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;mats[k].map=t;mats[k].needsUpdate=true;});
 // The lower slab and thick perimeter make a distinct volume after the archive hall.
 const w=xRight-xLeft,d=zFront-zBack;
 b('floor',x,-.058,z,w,.108,d,.032);
 const technical=createTechnicalFloorKit(T,group,{low:compact});
 technical.add('bunker',{x1:xLeft+.16,x2:xRight-.16,z1:zBack+.14,z2:zFront-.13},{y:.012,approach:{axis:'x',side:1,centre:B.portal.x,width:B.portal.w}});
 b('wall',x,h+.11,z,w+.14,.26,d,.027);
 for(const wall of bunkerBackWalls)b('wall',wall.x,h*.5,zBack,wall.w,h,.29,.037);
 b('wall',CHAMBRE.portal.x,(h+3.31)/2,zBack,CHAMBRE.portal.w,h-3.31,.29,.032);
 for(const xx of [xLeft,xRight]){
  b('wall',xx,h*.5,z,.29,h,d,.036);
  b('gasket',xx+(xx===xLeft?.16:-.16),.15,z,.067,.30,d-.27,.012);
  for(let i=0;i<5;i++){
   const zz=zFront-(i+.55)*4.81;
   b('body',xx+(xx===xLeft?.222:-.222),h*.49,zz,.29,h*.98,.29,.021);
   b('edge',xx+(xx===xLeft?.261:-.261),h-.29,zz,.46,.17,.46,.023);
  }
 }
 for(const s of [-1,1]){
  const xx=x+s*1.75;
  b('wall',xx,2.14,zFront-.41,.42,4.27,.91,.039);
  b('edge',xx,1.68,zFront-.69,.184,3.39,.19,.021);
 }
 b('wall',x,4.09,zFront-.41,3.81,1.1,.92,.035);
 b('slate',x,3.584,zFront-.85,3.48,.194,.097,.022);
 b('white',x,3.487,zFront-.90,2.69,.041,.087,.014);
 // Galvanised duct spine with flanges and an angled return bolted above the cells.
 const ductX=7.39;
 for(let i=0;i<9;i++){
  const zz=zFront-1.45-i*2.57;
  b('steel',ductX,4.014,zz,1.209,.60,2.52,.053);
  b('gasket',ductX,4.014,zz+1.265,1.247,.642,.065,.016);
  b('edge',ductX,4.014,zz+1.225,1.277,.68,.093,.017);
  for(const s of [-1,1]){
   b('edge',ductX+s*.647,4.277,zz+.64,.087,.526,.133,.012);
   b('slate',ductX+s*.647,4.543,zz+.64,.244,.079,.235,.012);
  }
  b('wire',ductX-.762,4.146,zz,.097,.088,2.59,.010);
 }
 for(const yy of [3.41,3.62]){
  const zz=-91.88-(yy-3.41)*3.1;
  bar('edge',[xLeft+.23,yy-.49,zz],[5.53,yy,zz],.125);
  bar('edge',[5.53,yy,zz],[ductX-.46,3.92,zz],.125);
  b('slate',xLeft+.24,yy-.49,zz,.225,.382,.43,.018);
 }
 // Low-ceiling louvre strips, cable tray and task lights, all mounted.
 const tx=14.52;
 for(let j=0;j<12;j++){
  const zz=zFront-1.27-j*1.93;
  for(const s of [-1,1])b('wire',tx+s*.27,4.27,zz,.070,.078,1.91,.013);
  for(let i=0;i<4;i++)b('edge',tx,4.249,zz+(i-1.5)*.451,.57,.055,.083,.012);
  b('edge',tx,4.529,zz,.598,.045,.099,.009);
  for(const xx of [tx-.22,tx+.22])bar('gasket',[xx,4.302,zz],[xx,4.561,zz],.022);
 }
 for(const [i,zz] of [-82.16,-85.72,-89.62,-93.41,-97.58,-101.14].entries()){
  const xx=i%2?11.27:10.86;
  b('gasket',xx,4.40,zz,2.54,.18,.47,.031);
  b('edge',xx,4.285,zz,2.43,.067,.41,.023);
  for(const k of [-.099,.099])b('white',xx,4.238,zz+k,2.19,.031,.090,.012);
  lamp(xx,4.10,zz,i%3===0?0xcbdfe0:0xe5eddf,i%2?62:78,9.3);
 }
 // Six paired, bolted electrical sections. These are visual game assets:
 // status lamps and faceplates are not new controls.
 for(const [i,p] of B.cells.entries()){
  const xx=p.x,zz=p.z,v=xx+p.w/2;
  b('gasket',xx,.157,zz,p.w,.314,p.d,.042);
  b(i%3===0?'body':'slate',xx,1.411,zz,p.w,2.31,p.d,.037);
  b('body',xx,2.626,zz,p.w+.027,.142,p.d+.015,.023);
  b('gasket',v+.018,1.499,zz,.049,1.993,p.d-.109,.026);
  b(i%3===0?'slate':'body',v+.047,1.487,zz,.047,1.947,p.d-.184,.023);
  b('gasket',v+.075,2.09,zz,.031,.335,.54,.017);
  b('blue',v+.097,2.122,zz,.017,.155,.38,.012);
  b('edge',v+.075,1.49,zz+.405,.085,.283,.091,.012);
  b('gasket',v+.076,.805,zz,.028,.390,.79,.016);
  for(let j=0;j<5;j++)b('edge',v+.095,.668+j*.064,zz,.037,.021,.735,.008);
  b('green',v+.099,1.77,zz-.229,.021,.057,.086,.009);
  b('warm',v+.099,1.77,zz-.086,.021,.047,.067,.009);
  for(const s of [-1,1])for(const yy of [.552,2.369])b('steel',v+.071,yy,zz+s*.51,.026,.067,.058,.009);
  const c=document.createElement('canvas');c.width=128;c.height=64;const d=c.getContext('2d');
  d.fillStyle='#b7a16b';d.fillRect(0,0,128,64);d.fillStyle='#303531';d.font='700 36px monospace';d.fillText('C'+(i+1),31,44);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const tag=new T.Mesh(new T.PlaneGeometry(.220,.109),new T.MeshBasicMaterial({map:t}));tag.rotation.y=Math.PI/2;tag.position.set(v+.081,1.649,zz+.213);group.add(tag);
  const pz=zz+.30;
  bar('wire',[xx-.36,2.70,pz],[xx-.36,3.257,pz],.052);
  bar('wire',[xx-.36,3.257,pz],[xx+.048,3.547,pz],.052);
  bar('wire',[xx+.048,3.547,pz],[xx+.048,4.140,pz],.052);
  b('edge',xx+.049,4.177,pz,.241,.077,.155,.012);
 }
 // Access-side vent banks on both shear walls.
 for(const [xx,zz] of [[xLeft+.19,-83.58],[xRight-.19,-86.05],[xRight-.19,-99.17]]){
  const s=xx<x?1:-1;
  b('gasket',xx,3.27,zz,.18,.98,1.27,.048);
  b('edge',xx+s*.102,3.28,zz,.038,.865,1.16,.028);
  for(let j=0;j<6;j++)b('gasket',xx+s*.142,2.905+j*.123,zz,.061,.052,1.063,.008,0,0,s*.22);
 }
 const reserve=B.reserve;
 b('body',reserve.x,.665,reserve.z,1.30,1.33,2.44,.053);
 b('edge',reserve.x,1.34,reserve.z,1.34,.110,2.48,.027);
 for(let i=0;i<4;i++){
  const zz=reserve.z+(i-1.5)*.568;
  b('slate',reserve.x-.669,.808,zz,.056,.796,.526,.027);
  b('steel',reserve.x-.706,1.06,zz,.036,.045,.268,.01);
 }
 for(let i=0;i<20;i++){
  const zz=zFront-.69-i*1.14;
  b('gasket',8.49,.001,zz,.173,.016,1.102,.008);
  for(let j=0;j<5;j++)b('edge',8.49,.014,zz+(j-2)*.178,.141,.012,.022,.005);
 }
 for(const s of [-1,1]){
  const xx=x+s*1.52;
  b('gasket',xx,1.66,zBack+.247,.22,3.32,.30,.029);
  b('edge',xx,1.67,zBack+.396,.173,3.243,.086,.015);
  for(let j=0;j<8;j++)if(j%2===0)b('yellow',xx,.27+j*.397,zBack+.446,.150,.106,.017,.005,0,0,.37);
  b('body',x+s*2.35,1.669,zBack+.265,1.43,3.33,.16,.03);
  b('edge',x+s*1.78,1.64,zBack+.372,.079,.320,.064,.012);
  for(const h of [.59,2.22])b('slate',x+s*2.35,h,zBack+.373,1.18,.164,.088,.015);
 }
 b('edge',x,3.371,zBack+.267,3.42,.156,.259,.025);
 b('white',x,3.312,zBack+.401,2.36,.047,.089,.009);
 lamp(x,3.184,zBack+.731,0xe7ead5,42,6.4);
 const c=document.createElement('canvas');c.width=594;c.height=228;const ctx=c.getContext('2d');
 ctx.fillStyle='#272e2e';ctx.font='700 67px sans-serif';ctx.fillText('BUNKER',31,90);ctx.fillText('TECHNIQUE',31,166);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const letters=new T.Mesh(new T.PlaneGeometry(2.93,1.24),new T.MeshBasicMaterial({map:tex,alphaTest:.14,transparent:true,depthWrite:false,toneMapped:false}));
 letters.rotation.y=Math.PI/2;letters.position.set(xLeft+.159,2.95,-83.86);group.add(letters);
 const mesh=kit.build(group);for(const q of kit.items)q.geometry.dispose();kit.items.length=0;
 const url=new URL('./assets/m18bis/bunker-etabli.glb.gz',import.meta.url);
 const [{GLTFLoader},bytes]=await Promise.all([import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(url,{expectedBytes:433452,valid:b=>String.fromCharCode(...b.slice(0,4))==='glTF'})]);
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 scene.position.set(B.bench.x,0,B.bench.z);scene.rotation.y=Math.PI/2;scene.name='18 bis / établi de maintenance Blender';group.add(scene);
 scene.traverse(o=>{if(o.isMesh){o.castShadow=!compact;o.receiveShadow=true;}});
 lamp(B.bench.x+.21,2.12,B.bench.z,0xffd0a4,26,4.8);
 return {blender:1,cells:B.cells.length,ductSections:9,ceilingLamps:6,batches:mesh.length};
}
