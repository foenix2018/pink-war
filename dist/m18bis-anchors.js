import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {ANCHORS as A,CORE_ACCESS as C} from './m18bis-layout.js';

export async function buildAnchors18Bis(T,root,{compact}){
 const group=new T.Group();group.name='18 bis / Contrôle des ancrages';root.add(group);
 const kit=new Assembly(),steel=(color,roughness=.68,metalness=.31)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const lit=(color,emissive,emissiveIntensity)=>new T.MeshStandardMaterial({color,emissive,emissiveIntensity,roughness:.36});
 const m={wall:steel(0x454954,.78,.11),rib:steel(0x292a32),edge:steel(0x626671),floor:steel(0x656877,.64,.18),dark:steel(0x25282e,.69,.15),
  rack:steel(0x454d59),plate:steel(0x686972,.58,.47),amber:steel(0x998253),pink:lit(0x964160,0xff358f,1.66),white:lit(0x9ea5b0,0xdfebff,1.50),status:lit(0x38a7b9,0x29bdda,.8)};
 const put=(mat,g,at=null)=>{
  const uv=['floor','wall','plate'].includes(mat)?metricUvs(g,at,mat==='floor'?2.4:3.1):null;
  kit.add(uv??g,m[mat],uv?null:at,false);uv?.dispose();g.dispose();
 };
 const b=(k,x,y,z,w,h,d,r=0,rx=0,ry=0)=>put(k,r&&!compact?bevelBox(w,h,d,Math.min(w,h,d,r*3)/3,1):new T.BoxGeometry(w,h,d),matrix([x,y,z],[rx,ry,0]));
 const tube=(m,points,r,n=13)=>put(m,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),compact?8:n,r,6,false));
 const bar=(m,a,b,r)=>put(m,limb(a,b,r,r,6));
 const c=A.link,depth=c.zFront-c.zBack,cz=(c.zFront+c.zBack)/2;
 b('floor',c.x,-.075,cz,c.w+.25,.15,depth+.13);
 b('wall',c.x,c.h+.085,cz,c.w+.42,.17,depth+.05);
 for(const side of [-1,1]){
  const x=c.x+side*(c.w*.5+.11);
  b('wall',x,c.h*.5,cz,.22,c.h,depth);
  b('rib',x-side*.10,.185,cz,.094,.36,depth-.08);
  for(let i=0;i<5;i++)b('edge',x-side*.08,1.59,c.zFront-.58-i*1.14,.095,3.04,.104,.015);
 }
 for(let i=0;i<3;i++){
  const z=c.zFront-.78-i*1.86;
  b('rib',c.x,c.h-.072,z,c.w*.83,.13,.282,.02);
  b('white',c.x,c.h-.14,z,c.w*.68,.032,.141,.008);
  b('dark',c.x,.005,z,c.w-.26,.006,.071);
 }
 const w=A.xRight-A.xLeft,d=A.zFront-A.zBack,x=(A.xRight+A.xLeft)/2,z=(A.zFront+A.zBack)/2,h=A.h;
 b('floor',x,-.087,z,w+.20,.17,d+.03);
 const technical=createTechnicalFloorKit(T,group,{low:compact});
 technical.add('ancrages',A,{y:.012,approach:false});
 b('dark',x,h+.087,z,w+.38,.17,d+.24);
 for(const xx of [A.xLeft,A.xRight])b('wall',xx,h*.5,z,.28,h,d);
 for(const [lo,hi] of [[A.xLeft,C.x-C.link.w*.5],[C.x+C.link.w*.5,A.xRight]])b('wall',(lo+hi)*.5,h*.5,A.zBack,hi-lo,h,.28);
 b('wall',C.x,(h+C.link.h)*.5,A.zBack,C.link.w+.018,h-C.link.h,.28);
 for(const [lo,hi] of [[A.xLeft,c.x-c.w*.5],[c.x+c.w*.5,A.xRight]])b('wall',(lo+hi)*.5,h*.5,A.zFront,hi-lo,h,.30);
 b('wall',c.x,(h+c.h)*.5,A.zFront,c.w+.018,h-c.h,.30);
 const surf=new T.TextureLoader().loadAsync('./assets/urban/concrete-neutral.webp').then(src=>{
  src.wrapS=src.wrapT=T.RepeatWrapping;src.colorSpace=T.SRGBColorSpace;src.anisotropy=4;m.floor.map=src;m.floor.needsUpdate=true;
  const raw=document.createElement('canvas');raw.width=256;raw.height=256;
  const rc=raw.getContext('2d');rc.fillStyle='#b9b9b9';rc.fillRect(0,0,256,256);
  rc.globalAlpha=.52;rc.drawImage(src.image,0,0,256,256);
  const relief=new T.CanvasTexture(raw);relief.wrapS=relief.wrapT=T.RepeatWrapping;
  for(const key of ['floor','wall','plate']){
   m[key].roughnessMap=relief;
   if(!compact){m[key].bumpMap=relief;m[key].bumpScale=key==='floor'?.026:.012;}
   m[key].needsUpdate=true;
  }
 }).catch(()=>{});
 for(let i=0;i<7;i++){
  const xx=A.xLeft+.62+i*2.35;
  b('rib',xx,3.29,A.zBack+.15,.23,6.17,.27,.021);
  b('edge',xx,h-.23,z,.19,.38,d-.23,.019);
  b('rib',xx,3.65,A.zBack+.135,1.88,.085,.20,.013);
  b('rib',xx,5.19,A.zBack+.135,1.88,.085,.20,.013);
 }
 for(let i=0;i<6;i++){
  const zz=A.zFront-1.6-i*2.23;
  b('rib',x,h-.24,zz,w-.18,.28,.22,.022);
  for(const xx of [x-3.68,x+3.46]){
   b('edge',xx,h-.40,zz,1,.09,.26);
   b(i%3?'white':'pink',xx,h-.462,zz,.86,.032,.118,.007);
  }
  for(const xx of [A.xLeft+.17,A.xRight-.17])b('rib',xx,3.27,zz,.29,5.9,.197,.016);
 }
 for(let i=0;i<6;i++){
  const zz=A.zFront-1.74-i*2.38;
  b('dark',x,.006,zz,w-.42,.007,.033);
 }
 for(const xx of [x-3.36,x+3.36])b('edge',xx,.005,z,.041,.008,d-.3);
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
  const zz=A.zFront-1.62-j*2.16,xx=A.xLeft+1.49+i*3.06+(j%2?.28:0);
  b('floor',xx,.0015,zz,3.008,.007,2.11);
  if(i===2||i===3)b('rib',xx,.006,zz+1.02,2.90,.004,.024);
 }
 const p=A.stage,k=A.stairs;
 b('rib',(p.x0+p.x1)*.5,p.rise*.5,(p.z0+p.z1)*.5,p.x1-p.x0,p.rise,p.z1-p.z0,.027);
 b('floor',(p.x0+p.x1)*.5,p.rise-.045,(p.z0+p.z1)*.5,p.x1-p.x0,.09,p.z1-p.z0);
 for(let i=0;i<k.steps;i++){
  const dz=(k.z1-k.z0)/k.steps,y=(i+1)*p.rise/k.steps,zz=k.z1-(i+.5)*dz;
  b('rack',(k.x0+k.x1)*.5,y*.5,zz,k.x1-k.x0,y,dz+.015,.010);
  b('edge',(k.x0+k.x1)*.5,y,zz+dz*.37,k.x1-k.x0-.048,.025,.054,.005);
  for(let j=0;j<5;j++)b('dark',k.x0+.28+j*((k.x1-k.x0-.56)/4),y+.008,zz-.034,.268,.012,.029);
 }
 const rail=(a,d)=>{bar('edge',a,d,.049);bar('rib',[a[0],a[1]-.42,a[2]],[d[0],d[1]-.42,d[2]],.025);};
 for(const xx of [k.x0+.05,k.x1-.05]){
  rail([xx,.94,k.z1],[xx,p.rise+.94,k.z0]);
  for(let i=0;i<=3;i++){const y=p.rise*i/3,zz=k.z1-i*(k.z1-k.z0)/3;bar('edge',[xx,y,zz],[xx,y+.94,zz],.033);}
 }
 for(const [a,d] of [[[p.x0,p.rise+.94,p.z1],[k.x0,p.rise+.94,p.z1]],[[k.x1,p.rise+.94,p.z1],[p.x1,p.rise+.94,p.z1]],[[p.x1,p.rise+.94,p.z1],[p.x1,p.rise+.94,p.z0]]]){
  rail(a,d);for(let i=0;i<=3;i++)bar('edge',[a[0]+(d[0]-a[0])*i/3,p.rise,a[2]+(d[2]-a[2])*i/3],[a[0]+(d[0]-a[0])*i/3,p.rise+.94,a[2]+(d[2]-a[2])*i/3],.032);
 }
 // The recessed racks follow a diagonal receding line like the reference.
 // Profiles, molded cases, vents, fasteners, handles and looms stay in grouped materials.
 for(const [i,r] of A.racks.entries()){
  const ground=p.rise,C=Math.cos(r.yaw),S=Math.sin(r.yaw);
  const local=(u,y,v)=>[r.x+u*C+v*S,ground+y,r.z-u*S+v*C];
  const R=(m,u,y,v,w,h,d,rr=0)=>{const [x,y0,z]=local(u,y,v);b(m,x,y0,z,w,h,d,rr,0,r.yaw);};
  R('rib',0,2.01,-.072,1.18,4.02,1.00,.035);
  R('plate',0,.23,.05,1.24,.43,1.08,.045);
  R('dark',0,1.80,.467,.94,2.35,.105,.018);
  R('rack',0,3.56,.351,1.12,.95,.46,.039);
  R(i%2?'plate':'edge',.017,3.58,.571,.84,.70,.039,.017);
  R('dark',-.234,3.64,.599,.224,.299,.019,.008);
  R('status',-.235,3.66,.613,.077,.045,.009);
  for(const s of [-1,1]){
   for(const y of [2.12,3.86])R('edge',s*.575,y,.01,.095,y<3?2.54:.61,.997,.014);
   R('plate',s*.512,2.00,.494,.108,2.50,.156,.016);
   R('rib',s*.512,2.29,.582,.104,1.11,.050,.008);
   R('pink',s*.512,2.29,.610,.046,.99,.028,.007);
   R('edge',s*.50,.68,.478,.22,.21,.237,.013);
   for(const y of [3.32,3.81])R('dark',s*.367,y,.597,.049,.043,.018,.006);
   const p1=local(s*.31,4.02,-.18),p2=local(s*.32,4.48,-.18),p3=local(s*.35,4.89,-.42);
   tube('dark',[p1,p2,p3,[p3[0]-.23,6.11,p3[2]-.50],[A.xLeft+.64,6.23,r.z-.51]],.060,15);
   const u=local(s*.26,1.22,.58),v=local(s*.26,.58,.57);
   tube('rib',[u,local(s*.31,1.05,.58),local(s*.22,.83,.62),v],.036,9);
  }
  for(let j=0;j<7;j++){
   const y=1.04+j*.225;
   R(j%3?'rack':'plate',0,y,.518,.805,.151,.126,.012);
   for(let v=0;v<4;v++)R(v===(i+j)%4?'status':'dark',-.318+v*.061,y,.587,.027,.039,.018,.004);
   R('dark',.158,y,.592,.325,.025,.025,.003);
   R('edge',.338,y,.592,.041,.093,.027,.006);
  }
  R('rib',0,2.83,.453,1.08,.245,.242,.018);
  R('pink',0,2.84,.583,1.01,.055,.041,.005);
  for(let q=0;q<4;q++)R('dark',.29,3.31+q*.079,.60,.218,.019,.014,.003);
 }
 // Routed ceiling bus and wall shadow lines bring out depth without extra emissive clutter.
 for(const xx of [A.xLeft+.64,A.xLeft+.96]){
  bar('rib',[xx,6.14,A.zFront-1.42],[xx,6.14,A.zBack+.4],.069);
 }
 for(let i=0;i<6;i++)b('edge',A.xLeft+.80,6.08,A.zFront-2.36-i*2.15,.42,.078,.152,.012);
 for(const xx of [A.xLeft+.24,A.xRight-.24]){
  const side=Math.sign(xx-A.x);
  for(const y of [1.01,2.85,4.54])b('rib',xx,y,z,.112,.089,d-.24,.014);
  for(let i=0;i<6;i++){
   const zz=A.zFront-2.28-i*2.05;
   b('edge',xx+side*.045,2.13,zz,.061,1.77,1.74,.013);
   b('rack',xx-side*.02,2.13,zz,.081,1.63,1.60,.013);
  }
 }
 // The service wall now reads as a built, bolted partition. Its return
 // sits against the wall, clear of the route around the console.
 for(const xx of [5.65,7.23,11.86,13.43]){
  b('rib',xx,3.54,A.zBack+.20,1.36,5.88,.18,.015);
  b('wall',xx,2.38,A.zBack+.313,1.25,2.91,.068,.011);
  b('wall',xx,4.87,A.zBack+.313,1.25,1.99,.068,.011);
  for(const sy of [1.01,3.81,4.02,5.86])for(const sx of [-.54,.54])b('edge',xx+sx,sy,A.zBack+.355,.054,.051,.030,.007);
  b('edge',xx,3.91,A.zBack+.353,1.18,.044,.043,.005);
 }
 for(const xx of [5.21,6.51]){
  b('rib',xx,4.36,A.zBack+.40,.20,3.34,.26,.018);
  for(const yy of [3.25,4.18,5.46])b('edge',xx,yy,A.zBack+.50,.27,.112,.187,.013);
  tube('dark',[[xx,6.17,A.zBack+1.30],[xx,5.94,A.zBack+.80],[xx+.16,5.58,A.zBack+.48],[xx+.16,1.08,A.zBack+.46]],.051,17);
 }
 b('edge',5.90,1.49,A.zBack+.41,.94,1.10,.28,.027);
 b('rib',5.90,1.49,A.zBack+.558,.79,.92,.085,.012);
 for(let j=0;j<5;j++)b('dark',5.90,1.20+j*.089,A.zBack+.609,.58,.026,.018);
 // Steel closure plates break up the black platform front and catch the lower practical.
 for(const xx of [3.91,4.76]){
  b('dark',xx,.54,p.z1+.023,.76,.83,.078,.018);
  b('rack',xx,.58,p.z1+.068,.62,.68,.054,.011);
  for(const sx of [-.22,.22])b('edge',xx+sx,.82,p.z1+.106,.038,.068,.030,.004);
 }
 b('rib',4.49,1.085,p.z1+.065,1.92,.116,.14,.016);
 b('pink',4.49,1.074,p.z1+.145,1.68,.041,.039,.004);
 const D=A.desk;
 for(const [sx,w,h] of [[-1.13,4.38,1.90],[2.02,1.53,1.79]]){
  const px=D.x+sx,sy=2.49,z0=D.z-.61;
  b('edge',px,sy,z0,w+.18,h+.17,.215,.025);
  b('dark',px,sy,z0+.105,w+.076,h+.08,.06,.012);
  const title=w>2?['CONTRÔLE','DES ANCRAGES']:['VALIDATION','DU PROTOCOLE'];
  display(T,group,title,w,h,px,sy,z0+.143,w>2);
  b('pink',px,sy-h*.5-.035,z0+.092,w*.95,.031,.048,.005);
  for(const off of [-.18,.18])tube('dark',[[px+off,sy+h/2-.06,z0-.13],[px+off,4.65,z0-.3],[px+off*.9,5.77,z0-.65],[px+off*.72,6.22,z0-1.08]],.055);
 }
 // Wet tracks under the work light, broken into broad reflected bands.
 const wet=document.createElement('canvas');wet.width=160;wet.height=160;
 const ctx=wet.getContext('2d');
 function smear(x,y,w,h,near,far){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,near);g.addColorStop(.58,far);g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 smear(105,65,41,71,'rgba(221,76,151,.37)','rgba(178,52,119,.10)');
 smear(55,82,30,58,'rgba(159,157,190,.23)','rgba(87,82,141,.09)');
 smear(28,50,24,44,'rgba(241,147,189,.30)','rgba(125,69,106,.11)');
 for(let i=0;i<30;i++){
  const t=(i*173)%97;
  smear(29+(i*61)%107,25+t,6+(i*9)%13,.7+(i%3)*.65,'rgba(237,181,225,.15)','rgba(121,85,134,.06)');
 }
 const gloss=new T.CanvasTexture(wet);gloss.colorSpace=T.SRGBColorSpace;
 const sheen=new T.Mesh(new T.PlaneGeometry(10.48,5.25),new T.MeshBasicMaterial({
  map:gloss,transparent:true,opacity:compact?.53:.69,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
 }));
 sheen.rotation.x=-Math.PI*.5;sheen.position.set(6.78,.013,-176.89);group.add(sheen);
 // Ceiling ladders and cable bundles have visible support hooks and wall drops.
 for(const left of [true,false]){
  const xx=left?1.52:11.34, zz=-183.58;
  for(const side of [-.25,.25])b('rib',xx+side,5.83,zz,.059,.095,6.88);
  for(let i=0;i<12;i++){
   const z=zz+3.06-i*.55;
   b('edge',xx,5.83,z,.48,.041,.092,.008);
   if(i%3===0)for(const side of [-.28,.28])bar('rib',[xx+side,5.79,z],[xx+side,6.39,z],.022);
  }
  for(let i=0;i<4;i++)tube(i===2?'edge':'dark',[
   [xx-.20+i*.13,5.88,zz+3.42],[xx-.20+i*.13,5.88,zz-.32],
   [xx-.20+i*.13,5.81,zz-3.23],[xx+.19+i*.13,5.44,A.zBack+.44],[xx+.30+i*.13,4.87,A.zBack+.23]],.027+i*.004,15);
 }
 const e=A.exit; b('rib',e.x,3.48,e.z,e.w,.31,.24,.033);
 for(const dx of [-e.w*.5,e.w*.5])b('edge',e.x+dx,1.6,e.z+.12,.19,3.2,.27,.024);
 b('pink',e.x,3.17,e.z+.13,e.w*.70,.036,.10);
 const local=new T.PointLight(0xff529e,compact?36:78,10.7,2);
 local.position.set(D.x-1.62,4.26,D.z+2.04);local.visible=false;group.add(local);
 const fill=compact?null:new T.PointLight(0xe4ddf0,64,11.8,2);
 if(fill){fill.position.set(1.82,5.30,-181.95);fill.visible=false;group.add(fill);}
 const out=kit.build(group);for(const q of kit.items)q.geometry.dispose();kit.items.length=0;
 const [{GLTFLoader},bytes]=await Promise.all([import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(new URL('./assets/m18bis/ancrages-pupitre.glb.gz',import.meta.url),{expectedBytes:453468,valid:b=>String.fromCharCode(...b.slice(0,4))==='glTF'}),surf]);
 const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 model.name='18 bis / Pupitre des ancrages Blender';model.position.set(D.x,0,D.z);group.add(model);
 return {racks:A.racks.length,screens:2,steps:k.steps,blender:1,batches:out.length,updateLights(p){const on=p.z<c.zFront&&p.z>=A.zBack-1;local.visible=on;if(fill)fill.visible=on;}};
}
function display(T,root,title,w,h,x,y,z,main){
 const c=document.createElement('canvas');c.width=main?720:320;c.height=340;
 const g=c.getContext('2d'),W=c.width;
 g.fillStyle='#101e2c';g.fillRect(0,0,W,340);
 g.strokeStyle='#21334b';g.lineWidth=1;
 for(let a=15;a<W;a+=17){g.beginPath();g.moveTo(a,12);g.lineTo(a,328);g.stroke();}
 for(let a=14;a<340;a+=17){g.beginPath();g.moveTo(12,a);g.lineTo(W-13,a);g.stroke();}
 g.strokeStyle='#4b8492';g.strokeRect(11,11,W-22,318);
 g.fillStyle='#92bfd0';g.font='600 13px monospace';g.fillText(main?'HELIX / SYNOPTIQUE':'HELIX / AUTORISATION',21,33);
 g.textAlign='center';g.fillStyle='#e2f5fc';g.font=(main?'bold 37px':'bold 29px')+' sans-serif';
 for(const [i,text] of title.entries())g.fillText(text,W/2,80+i*40);
 g.lineWidth=2;g.strokeStyle='#e46ab1';g.fillStyle='#7250b2';
 if(main){
  g.beginPath();g.moveTo(200,218);g.lineTo(W-200,218);g.stroke();
  for(let i=0;i<3;i++){
   const x=W/2+(i-1)*142;g.beginPath();
   for(let v=0;v<=6;v++){const a=v*Math.PI/3,u=x+30*Math.cos(a),q=218+30*Math.sin(a);v?g.lineTo(u,q):g.moveTo(u,q);}
   g.fill();g.stroke();g.fillStyle='#b9e8ef';g.font='600 18px monospace';g.fillText('A-0'+(i+1),x,282);g.fillStyle='#7250b2';
  }
 }else{
  g.strokeStyle='#76acb4';g.strokeRect(W/2-73,167,146,69);
  g.fillStyle='#d5eff6';g.font='600 20px monospace';g.fillText('EN ATTENTE',W/2,210);
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
 o.position.set(x,y,z);root.add(o);
}
