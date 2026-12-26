import {attachM16SecurityReader} from './m16-security-reader-blender.js?v=1';
import {SECURITY_SHUTTER as S,SECURITY_APPROACH,securitySignals} from './m16-security-plan.js?v=m16-security-1';

export function renderM16Security(T,{root,mats,box,beam,light,compact,photoKit=null}){
 const group=new T.Group();group.position.set(S.x,S.y,S.z);group.rotation.y=Math.PI;group.name='M16 / sas de capture';root.add(group);
 const owned=[],batches=new Map(),keep=o=>(owned.push(o),o);
 const unit=keep(new T.BoxGeometry(1,1,1)), fastener=keep(new T.CylinderGeometry(.055,.055,.033,6));
 fastener.rotateX(Math.PI*.5);
 function mesh(g,m,x=0,y=0,z=0,parent=group,shadow=true){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow&&!compact;o.receiveShadow=shadow;parent.add(o);return o;
 }
 function batch(g,m,x,y,z,w=1,h=1,d=1){
  if(!batches.has(g))batches.set(g,new Map());
  const byMat=batches.get(g);if(!byMat.has(m))byMat.set(m,[]);
  byMat.get(m).push([x,y,z,w,h,d]);
 }
 function cube(m,x,y,z,w,h,d,parent=group,live=false){
  if(parent===group&&!live){batch(unit,m,x,y,z,w,h,d);return;}
  const p=mesh(unit,m,x,y,z,parent);p.scale.set(w,h,d);return p;
 }
 const shell=mats.steel.clone();shell.color.setHex(0x89949e);shell.roughness=.91;shell.metalness=.22;keep(shell);
 const dark=mats.dark.clone();dark.color.setHex(0x41414a);dark.roughness=.82;dark.metalness=.18;keep(dark);
 const seam=new T.MeshStandardMaterial({color:0x171b22,roughness:.89,metalness:.16});keep(seam);
 const exp=mats.concrete.clone();exp.color.setHex(0x8e8585);exp.roughness=.93;keep(exp);
 function texture(w,h,draw,linear=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const a=keep(new T.CanvasTexture(c));if(!linear)a.colorSpace=T.SRGBColorSpace;a.anisotropy=compact?2:4;return a;
 }
 function rng(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
 const size=compact?256:512;
 const metalMap=()=>texture(size,size,(c,w,h)=>{
  const random=rng(7316),g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#93969a');g.addColorStop(.54,'#75797f');g.addColorStop(1,'#49464d');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<3800;i++){
   const x=random()*w,y=random()*h,a=.04+random()*.16,k=random()<.47?13:219;
   c.fillStyle='rgba('+k+','+k+','+k+','+a+')';c.fillRect(x,y,1+random()*1.8,1+random()*7.2);
  }
  for(let i=0;i<145;i++){
   const x=random()*w,y=random()*h,r=4+random()*38,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%3?'#26191730':'#c3a78a38');g.addColorStop(1,'#28212400');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let i=0;i<105;i++){
   const x=random()*w,y=random()*h;
   c.beginPath();c.strokeStyle=i%4?'#d8cace26':'#1c131658';c.lineWidth=.2+random()*1.5;
   c.moveTo(x,y);c.lineTo(x+random()*16-8,y+random()*24);c.stroke();
  }
 });
 const face=keep(new T.MeshStandardMaterial({color:0xb4abb5,roughness:.77,metalness:.20,bumpScale:.061}));
 const panels=keep(face.clone());panels.color.setHex(0x827a85);panels.metalness=.22;
 const pink=keep(face.clone());pink.color.setHex(0xe35780);pink.metalness=.04;pink.roughness=.91;
 const ivory=keep(face.clone());ivory.color.setHex(0xffffff);ivory.roughness=.89;
 let fallbackMap=null;
 for(const mat of [face,panels,pink,ivory]){const fallback=()=>{fallbackMap??=metalMap();mat.map=fallbackMap;mat.bumpMap=fallbackMap;};if(photoKit)photoKit.bind(mat,'shutter',fallback);else fallback();}
 const red=keep(new T.MeshStandardMaterial({color:0xff384b,emissive:0xff213f,emissiveIntensity:2.6,roughness:.37,toneMapped:false}));
 const confirmed=keep(red.clone());
 function shape(points){const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;}
 function prof(points,d,bevel,material,z=0,x=0,y=0,skipShadow=false){
  const g=keep(new T.ExtrudeGeometry(shape(points),{depth:d,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:compact?1:2,steps:1}));
  const p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)*.27+p.getZ(i)*.12+.5,p.getY(i)*.205+.012);
  const o=mesh(g,material,x,y,z,group,!skipShadow);return o;
 }
 const clip=(w,h,c=.50,base=0)=>[[-w/2,base],[w/2,base],[w/2,base+h-c],[w/2-c,base+h],[-w/2+c,base+h],[-w/2,base+h-c]];
 // Cement threshold and gasket are physically bracketed to the existing blind capture wall.
 prof(clip(8.39,5.08,.46,.02),.23,.078,exp,.03);
 prof(clip(7.46,4.87,.74,.03),.30,.096,dark,.24);
 prof(clip(7.10,4.61,.62,.045),.23,.066,shell,.52);
 prof(clip(6.50,4.43,.49,.06),.078,.032,seam,.77);
 cube(seam,0,.082,.6,7.63,.163,1.56);
 cube(shell,0,.166,.92,6.42,.093,.37);
 const latches=[];
 for(const side of [-1,1]){
  const mirrored=pts=>pts.map(([x,y])=>[side*x,y]);
  const body=[[.035,.13],[3.075,.13],[3.075,3.70],[2.58,4.289],[.035,4.289]];
  prof(mirrored(body),.235,.046,face,.72);
  prof(mirrored([[.14,.22],[.88,.22],[1.18,.54],[2.95,.54],[2.95,.19],[.14,.19]]),.10,.014,panels,1.00);
  prof(mirrored([[.61,.70],[2.88,.70],[2.88,3.53],[2.42,4.10],[.58,4.10],[.58,2.95],[1.04,2.56],[1.04,1.18]]),.071,.024,face,1.00);
  prof(mirrored([[.92,1.47],[2.86,3.02],[2.86,3.63],[.92,2.09]]),.014,.004,ivory,1.102,0,0,true);
  prof(mirrored([[.93,1.65],[2.86,3.19],[2.86,3.51],[.93,1.96]]),.015,.002,pink,1.123,0,0,true);
  // Raised stiffener and central clasp, with two independently housed red status inserts.
  prof(mirrored([[.10,.61],[.48,.61],[.89,1.14],[.89,1.75],[.40,2.16],[.09,2.12]]),.152,.040,dark,1.10);
  prof(mirrored([[.17,2.13],[.45,2.16],[1.14,2.71],[.93,2.99],[.58,2.80],[.19,2.53]]),.096,.026,shell,1.07);
  cube(red,side*.335,1.44,1.290,.067,.78,.022);
  const latch=cube(shell,side*.29,2.27,1.23,.43,.18,.16,group,true);latches.push({o:latch,side});
  for(const z of [.99,1.116])for(const [x,y] of [[.28,3.94],[1.95,3.94],[2.63,3.54],[2.79,1.02],[.26,.32],[.56,2.62]])batch(fastener,shell,x*side,y,z);
  for(const y of [.57,3.16]){cube(dark,side*3.00,y,1.01,.36,.53,.30);cube(shell,side*3.04,y,1.19,.32,.31,.16);}
  cube(shell,side*3.67,2.40,.56,.25,3.88,.42);
  cube(dark,side*3.67,.39,.61,.41,.69,.76);
  for(const y of [.75,1.36,3.31,4.12])batch(fastener,shell,side*3.58,y,.85);
  cube(dark,side*3.79,2.47,.78,.37,.76,.53);
  cube(shell,side*3.79,2.78,1.019,.42,.12,.19);
  cube(confirmed,side*3.79,2.50,1.058,.213,.41,.045);
  for(let j=0;j<4;j++)cube(seam,side*3.79,2.344+j*.102,1.090,.244,.026,.036);
 }
 cube(dark,0,4.66,.936,1.70,.29,.45);
 cube(red,0,4.625,1.174,1.43,.082,.042);
 for(const side of [-1,1])cube(shell,side*.822,4.66,1.126,.21,.19,.12);
 // Red floor lens pairs cast a localized spill; the rest of the concrete keeps neutral light.
 const emitters=[
  light(S.x,S.y+4.57,S.z-1.42,0xe64655,35,6.7),
  light(S.x-3.64,S.y+2.42,S.z-1.24,0xda4653,52,5.4),
  light(S.x+3.68,S.y+2.31,S.z-1.31,0xc9334b,59,5.8),
 ];
 for(const s of [-1,1]){
  cube(dark,s*3.11,.171,1.62,.29,.25,.23);cube(red,s*3.11,.221,1.752,.16,.075,.027);
 }
 const screens=[['CIRCUIT ARMÉ','ATTENTE CONSIGNE','#e2a5b6'],['VERROUILLAGE','VÉRIFICATION','#efbf7e'],['ACCÈS VERROUILLÉ','CIRCUIT ISOLÉ','#bbebc7']].map(([a,b,col],idx)=>texture(256,160,(c,w,h)=>{
  c.fillStyle='#192330';c.fillRect(0,0,w,h);for(let y=1;y<h;y+=5){c.fillStyle='#1f2b39';c.fillRect(0,y,w,2);}
  c.strokeStyle=col;c.lineWidth=2;c.strokeRect(8,8,240,143);c.font='bold 22px sans-serif';c.fillStyle=col;c.fillText(a,17,51);c.font='15px monospace';c.fillText(b,17,78);
  c.fillText('PINK / CAPTURE 06',17,119);for(let i=0;i<8;i++){c.globalAlpha=i<3+idx*2?.95:.23;c.fillRect(17+i*27,133,19,4);}
 }));
 const screen=keep(new T.MeshBasicMaterial({map:screens[0],toneMapped:false,side:T.DoubleSide}));
 const reader=new T.Group();reader.position.set(4.52,0,1.50);reader.rotation.y=-.18;reader.name='N16 / pupitre du sas de sécurité';group.add(reader);
 cube(seam,0,.13,0,.73,.26,.56,reader);cube(shell,0,.67,0,.32,1.08,.34,reader);
 const cradle=new T.Group();cradle.position.set(0,1.27,0);cradle.rotation.x=-.37;cradle.name='N16 / boîtier écran du sas';reader.add(cradle);
 cube(dark,0,0,.04,.65,.56,.24,cradle);cube(shell,0,.04,.167,.56,.45,.075,cradle);
 mesh(keep(new T.PlaneGeometry(.496,.338)),screen,0,.054,.21,cradle,false);
 for(const s of [-1,1]){cube(shell,s*.28,-.022,.19,.036,.43,.045,cradle);mesh(fastener,shell,s*.233,-.212,.202,cradle);}
 for(let i=0;i<5;i++)cube(confirmed,-.14+i*.07,-.145,.213,.031,.023,.022,cradle);
 const readerBlender=attachM16SecurityReader(T,reader,cradle,{compact,screen,confirmed});
 const floorFinish=texture(512,320,(c,w,h)=>{
  const random=rng(256),drop=(x,y,r,k)=>{const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,k);a.addColorStop(1,'#0c101800');c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2);};
  for(let i=0;i<235;i++)drop(random()*w,random()*h,4+random()*21,'#1c233033');
  drop(w*.23,h*.28,92,'#af263765');drop(w*.79,h*.28,95,'#a5273c58');drop(w*.50,h*.51,57,'#6f303547');
  c.fillStyle='#aa53645a';for(const x of [w*.12,w*.88]){c.beginPath();c.moveTo(x,h*.37);c.lineTo(x+(x<w/2?-13:13),h*.37);c.lineTo(x+(x<w/2?-43:43),h*.94);c.lineTo(x+(x<w/2?-29:29),h*.94);c.fill();}
  for(let i=0;i<150;i++){c.globalCompositeOperation='destination-out';c.globalAlpha=.22+random()*.26;c.fillRect(random()*w,random()*h,.3+random()*4,.4+random()*1.5);}
 });
 const floor=keep(new T.MeshStandardMaterial({map:floorFinish,transparent:true,opacity:.81,depthWrite:false,roughness:.54,metalness:0,polygonOffset:true,polygonOffsetFactor:-2}));
 const f=mesh(keep(new T.PlaneGeometry(10.61,8.5)),floor,0,.071,4.55,group,false);f.rotation.x=-Math.PI*.5;f.receiveShadow=true;f.renderOrder=2;
 // Keep the passage to the main objective centered; no free-standing new switch in the walk line.
 for(const p of SECURITY_APPROACH){
  box(p.x,p.y+p.h/2,p.z,p.w,p.h,p.d,'concrete');
  box(p.x,p.y+.13,p.z,p.w+.056,.18,p.d+.061,'steel');
 }
 for(const x of [24.54,35.46]){
  box(x,14.18,-49.94,.18,4.26,.38,'dark');
  box(x,14.52,-50.15,.095,.35,.095,'pink');
 }
 box(30,16.46,-49.95,4.29,.19,.30,'dark');box(30,16.345,-49.94,3.85,.049,.169,'warm');
 light(30,16.22,-50.5,0xffd0ab,64,10);
 const matrix=new T.Matrix4();
 for(const [geo,clusters] of batches)for(const [mat,items] of clusters){
  const instances=new T.InstancedMesh(geo,mat,items.length);
  for(const [i,[x,y,z,w,h,d]] of items.entries()){matrix.makeScale(w,h,d);matrix.setPosition(x,y,z);instances.setMatrixAt(i,matrix);}
  instances.computeBoundingSphere();instances.castShadow=!compact;instances.receiveShadow=true;group.add(instances);
 }
 let target=false,blend=0,phase='';
 function update(dt){
  blend=Math.max(0,Math.min(1,blend+(target?1:-1)*Math.max(0,dt)*1.45));
  const sig=securitySignals(target,blend);
  for(const {o,side} of latches)o.position.x=side*(.29-.145*sig.latch);
  if(sig.phase!==phase){
   phase=sig.phase;confirmed.color.setHex(sig.indicator);confirmed.emissive.setHex(sig.indicator);
   screen.map=screens[phase==='armed'?0:phase==='moving'?1:2];screen.needsUpdate=true;
   for(const e of emitters)e.color=sig.spill;
  }
 }
 update(0);
 return {ready:readerBlender.ready,setLocked(v){target=!!v;},update,stats:()=>({locked:target,phase,latch:blend,staticLeaf:true,pathOpen:true,readerBlender:readerBlender.report}),dispose(){readerBlender.dispose();group.removeFromParent();for(const o of owned)o.dispose();}};
}
