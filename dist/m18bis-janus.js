import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {mountDaylightBays,planJanusDaylight} from './campaign-aperture-daylight.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {ARCHIVES,JANUS,janusWalls,SOLIDS} from './m18bis-layout.js';

export async function buildJanus18Bis(T,root,{compact,sunDirection=[5,12,23]}) {
 const group=new T.Group();group.name='18 bis / atelier de métrologie JANUS';root.add(group);
 const kit=new Assembly(),{x,z,zFront,zBack,xLeft,xRight}=JANUS;
 const m=(color,roughness=.76,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const mats={
  mineral:m(0x9b9891,.80,.02),floor:m(0x686966,.41,.13),metal:m(0x4e5658,.60,.44),
  ivory:m(0xbcbab1,.64,.20),dark:m(0x252322,.77,.24),steel:m(0x707777,.45,.56),
  slate:m(0x343b3c,.72,.24),rust:m(0x907050,.72,.28),yellow:m(0xc29d52,.76,.03),
  glass:new T.MeshStandardMaterial({color:0xafc9db,side:T.DoubleSide,transparent:true,opacity:.18,depthWrite:false,roughness:.27,metalness:.20}),
  cold:new T.MeshBasicMaterial({color:0xd9f4ff,toneMapped:false}),
  warm:new T.MeshBasicMaterial({color:0xffe6c6,toneMapped:false}),
  cyan:new T.MeshBasicMaterial({color:0x93bacd,toneMapped:false}),
 };
 const textured=new Set(['mineral','floor']);
 const add=(k,g,tr)=>{const a=textured.has(k)?metricUvs(g,tr,k==='floor'?3.4:3.1):null;kit.add(a??g,mats[k],a?null:tr,!compact&&!['glass','warm','cold','cyan'].includes(k));a?.dispose();g.dispose();};
 const b=(k,x,y,z,w,h,d,r=.02,rx=0,ry=0,rz=0)=>add(k,r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),matrix([x,y,z],[rx,ry,rz]));
 const bar=(k,a,c,r,r2=r,n=7)=>add(k,limb(a,c,r,r2,n));
 const patch=(k,p)=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([p[0],p[1],p[2],p[0],p[2],p[3]].flat(),3));
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));g.computeVertexNormals();add(k,g);
 };
 const lamp=(x,y,z,color,intensity,length)=>{const l=new T.PointLight(color,intensity,length,2);l.position.set(x,y,z);group.add(l);};
 for(const [k,path] of [['mineral','concrete-neutral.webp'],['floor','concrete-neutral.webp']]){
  new T.TextureLoader().load('./assets/urban/'+path,t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;mats[k].map=t;mats[k].needsUpdate=true;});
 }
 // Concrete envelope, sloped west glazing, and opaque east roof. No opaque
 // slab under the window: the glass is visible from the actual floor.
 b('floor',x,-.062,z,15.2,.12,17.74);
 const technical=createTechnicalFloorKit(T,group,{low:compact});
 technical.add('janus',{x1:xLeft+.15,x2:xRight-.15,z1:zBack+.15,z2:zFront-.15},{y:.012,approach:{axis:'x',side:1,centre:JANUS.gateX,width:JANUS.gateWidth}});
 for(const xx of [xLeft,xRight])b('mineral',xx,4.22,z,.23,8.48,17.72,.037);
 for(const wall of janusWalls.filter(p=>p.id.startsWith('janus-paroi-fond')))
  b('mineral',wall.x,4.32,wall.z,wall.w,8.64,wall.d,.046);
 const portal=ARCHIVES.portal;
 b('mineral',portal.x,6.12,zBack,portal.w,4.92,.27,.046);
 for(const d of [-1,1])b('steel',portal.x+d*portal.w*.50,1.82,zBack,.19,3.64,.41,.023);
 b('dark',portal.x,3.64,zBack,portal.w+.10,.16,.41,.027);
 b('warm',portal.x,3.55,zBack+.135,2.38,.05,.083,.012);
 const ridge=x+.42,edgeY=8.40,peak=12.02;
 const rr=(xx,yy,xx2,yy2,z0,z1,k)=>patch(k,[[xx,yy,z0],[xx2,yy2,z0],[xx2,yy2,z1],[xx,yy,z1]]);
 rr(ridge,peak,xRight,edgeY,zBack,zFront,'metal');
 rr(xRight,edgeY,ridge,peak,zBack,zFront,'metal');
 for(let i=0;i<8;i++){
  const z0=zBack+i*(zFront-zBack)/8,z1=zBack+(i+1)*(zFront-zBack)/8;
  rr(xLeft+.11,edgeY+.05,ridge-.13,peak-.058,z0+.05,z1-.05,'glass');
  bar('metal',[xLeft,edgeY,z0],[ridge,peak,z0],.106);
  bar('metal',[ridge,peak,z0],[xRight,edgeY,z0],.106);
  bar('steel',[xLeft,edgeY-.26,z0],[xRight,edgeY-.26,z0],.119);
  for(const a of [-1,1]){
   const xx=ridge+a*2.85,yy=peak-1.42;
   bar('metal',[ridge,edgeY-.27,z0],[xx,yy,z0],.062);
  }
  for(const a of [.33,.67]){
   const xx=xLeft+(ridge-xLeft)*a,yy=edgeY+(peak-edgeY)*a;
   bar('metal',[xx,yy,z0],[xx,yy,z1],.062);
  }
 }
 for(const zz of [zFront,zBack]){
  const p=[[xLeft,edgeY-.06,zz],[ridge,peak,zz],[xRight,edgeY-.06,zz],[xRight,edgeY-.08,zz]];
  patch('mineral',p);patch('mineral',p.slice().reverse());
 }
 for(const xx of [xLeft+.34,xRight-.31])for(const zz of [zFront-.6,zFront-4.25,zFront-8.42,zFront-12.61,zBack+.43]){
  b('metal',xx,4.11,zz,.42,8.22,.31,.033);
  b('dark',xx,.422,zz,.57,.843,.43,.042);
  b('steel',xx,6.83,zz,.50,.213,.40,.022);
 }
 for(const s of [-1,1]){
  const xx=s<0?xLeft+.26:xRight-.28;
  for(const h of [2.4,6.29]){
   bar(h>3?'metal':'rust',[xx,h,zFront-.37],[xx,h,zBack+.38],h>3?.126:.043);
   for(let i=0;i<7;i++)b('dark',xx,h,zFront-.8-i*2.61,.251,.128,.126,.012);
  }
  b('slate',xx,.19,z,.178,.376,16.9,.015);
 }
 // Warm work lights suspended from the trusses, not hovering.
 for(const [xx,zz,k] of [[7.94,-42.08,'warm'],[9.9,-46.94,'warm'],[14.7,-43.28,'cold']]){
  const y=5.38;
  for(const dx of [-.51,.51])bar('dark',[xx+dx,y,zz],[xx+dx,8.27,zz],.025);
  b('dark',xx,y,zz,1.42,.156,.41,.043);
  b(k,xx,y-.105,zz,1.24,.054,.308,.018);
  lamp(xx,y-.5,zz,k==='warm'?0xffd5a4:0xd5e9ff,k==='warm'?153:98,k==='warm'?13:11);
 }
 lamp(7.46,3.8,-41.99,0xffddb4,42,7);
 // Paint marks flush around the optics footprint.
 const q=JANUS.bench;
 for(const s of [-1,1]){
  b('yellow',q.x+s*2.32,.014,q.z,.061,.006,3.19);
  for(const zz of [q.z-1.59,q.z+1.59])b('yellow',q.x+s*1.76,.014,zz,1.13,.006,.061);
 }
 // Preparation is a real adjacent room with a walk-in opening in the front.
 // Two panes and the rear equipment are visible from the main aisle.
 for(const pan of JANUS.prepPanes){
  b('mineral',pan.x,.286,pan.z,pan.w,.573,.27,.023);
  b('metal',pan.x,3.43,pan.z,pan.w,.43,.29,.030);
  b('glass',pan.x,1.882,pan.z,pan.w-.114,2.59,.032,.006);
  for(const xx of [pan.x-pan.w*.49,pan.x,pan.x+pan.w*.49])b('steel',xx,1.83,pan.z,.076,2.72,.15,.014);
  for(const y of [.64,1.25,3.12])b('steel',pan.x,y,pan.z,pan.w,.066,.13,.012);
 }
 const px=14.85,pz=-48.33;
 b('mineral',11.9,1.83,pz,.20,3.65,7.1,.030);
 b('ivory',px,3.65,pz,5.91,.198,7.35,.025);
 b('dark',px,3.50,-44.67,1.57,.18,.38,.032);
 for(const xx of [14.03,15.67])b('steel',xx,1.69,-44.69,.13,3.36,.27,.035);
 for(const xx of [13.52,16.59]){
  b('ivory',xx,1.03,-48.98,1.73,.241,.75,.029);
  b('steel',xx,.519,-49.006,1.69,.91,.686,.043);
  for(const yy of [.289,.515,.739]){
   b('dark',xx,yy,-48.654,1.49,.119,.052,.014);b('ivory',xx,yy+.005,-48.612,.32,.034,.051,.009);
  }
  for(const sep of [-.62,.62])b('dark',xx+sep,.126,-49.006,.30,.243,.60,.024);
  b('dark',xx,1.421,-49.13,.54,.474,.101,.030);
  b('cyan',xx,1.444,-49.067,.448,.281,.022,.013);
  for(const s of [-.23,0,.23])b('rust',xx+s,1.176,-48.847,.146,.069,.334,.012);
 }
 for(const zz of [-46.66,-49.38]){b('dark',px,3.53,zz,2.68,.105,.26,.014);b('cold',px,3.452,zz,2.27,.048,.172,.009);
  lamp(px,3.23,zz,0xcdedff,55,6);}
 // Metal cabinetry and instrument station at the left of the optics bench.
 b('steel',5.13,.54,-47.48,1.86,.97,.72,.047);b('dark',5.13,1.07,-47.47,1.92,.109,.81,.031);
 for(const y of [.274,.461,.650,.829]){
  b('slate',5.13,y,-47.098,1.68,.151,.039,.011);b('steel',5.13,y,-47.054,.50,.036,.061,.007);
 }
 b('dark',5.21,1.78,-47.51,.96,.58,.12,.028);b('cyan',5.21,1.80,-47.439,.81,.429,.016,.011);
 bar('steel',[5.21,1.54,-47.53],[5.21,1.12,-47.53],.046);
 const sign=(text,x,y,z,w,h,sub='')=>{
  const c=document.createElement('canvas');c.width=640;c.height=192;const d=c.getContext('2d');
  d.fillStyle='#182023';d.textAlign='center';d.font='700 63px sans-serif';d.fillText(text,320,86,612);
  d.font='600 35px sans-serif';d.fillText(sub,320,135,612);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.16,depthWrite:false,toneMapped:false}));
  a.position.set(x,y,z);group.add(a);
 };
 sign('JANUS',6.40,5.48,zBack+.147,4.5,1.58,'ATELIER OPTIQUE');
 b('ivory',14.86,3.57,-44.47,4.77,.46,.054,.007);
 sign('PRÉPARATION',14.86,3.63,-44.434,3.48,.63,'DES ÉCHANTILLONS');
 const batch=kit.build(group);for(const q of kit.items)q.geometry.dispose();kit.items.length=0;
 const url=new URL('./assets/m18bis/janus-optique.glb.gz',import.meta.url);
 const [{GLTFLoader},bytes]=await Promise.all([import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(url,{expectedBytes:248924,valid:b=>String.fromCharCode(...b.slice(0,4))==='glTF'})]);
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 scene.position.set(q.x,0,q.z);scene.name='18 bis / banc optique Blender';group.add(scene);
 scene.traverse(o=>{if(o.isMesh){o.castShadow=!compact;o.receiveShadow=true;}});
 const collisions=SOLIDS.filter(o=>o.id!=='janus').map(o=>({...o,h:o.h??(o.id?.startsWith('janus-paroi')?8.5:2.1)}));
 const light=mountDaylightBays(T,group,planJanusDaylight(JANUS,sunDirection,collisions),{low:compact,sunDirection,dustStrength:.071,groundStrength:.80,name:'JANUS 18 bis · soleil dans l’atelier',radius:24,maxActive:compact?2:3});
 return {blender:1,glazed:8,prepPanes:JANUS.prepPanes.length,batches:batch.length,updateDaylight:light.update,daylight:light.stats};
}
