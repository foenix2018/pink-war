import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {CORE_ACCESS as A,CORE_SIGNS,coreSignFont} from './m18bis-layout.js';

export async function buildCoreAccess18Bis(T,root,{compact}){
 const group=new T.Group();group.name='18 bis / Accès au cœur';root.add(group);
 const kit=new Assembly(),x=A.x,g=A.door,z=g.z,pi=Math.PI;
 const st=(color,roughness=.69,metalness=.36)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const lit=(color,emissive,emissiveIntensity)=>new T.MeshStandardMaterial({color,emissive,emissiveIntensity,roughness:.43});
 const m={concrete:st(0x818087,.85,.07),slab:st(0x4d525f,.69,.19),cleat:st(0x595c63,.72,.21),steel:st(0x48515d,.61,.41),edge:st(0x64707b,.52,.45),
  dark:st(0x242936,.76,.29),amber:st(0x91845e,.68,.34),wire:st(0x2d303a,.65,.41),pink:lit(0x9e4b7e,0xff42a6,2.4),warm:lit(0xc3ac91,0xffd5aa,1.58),
  glass:st(0x607583,.33,.32),print:st(0x8e9296,.81,.11)};
 const put=(mat,geo,at=null)=>{
  const uv=['concrete','slab','print'].includes(mat)?metricUvs(geo,at,mat==='concrete'?2.9:2.4):null;
  kit.add(uv??geo,m[mat],uv?null:at,false);uv?.dispose();geo.dispose();
 };
 const b=(m,x,y,z,w,h,d,r=0,rx=0)=>put(m,r&&!compact?bevelBox(w,h,d,Math.min(w,h,d,r*3)/3,1):new T.BoxGeometry(w,h,d),matrix([x,y,z],[rx,0,0]));
 const bar=(m,a,b,r,r2=r,n=6)=>put(m,limb(a,b,r,r2,n));
 const tube=(m,points,r,n=13)=>put(m,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),compact?8:n,r,6,false));
 const face=(m,pts,zf,zb)=>{
  const shape=new T.Shape();shape.moveTo(...pts[0]);for(const p of pts.slice(1))shape.lineTo(...p);shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:zf-zb,bevelEnabled:false,steps:1,curveSegments:1});
  put(m,g,matrix([0,0,zb]));
 };
 const loader=new T.TextureLoader();
 const texture=Promise.all([
  loader.loadAsync('./assets/urban/concrete-neutral.webp'),
  loader.loadAsync('./assets/urban/paving-neutral.webp'),
 ]).then(([concrete,paving])=>{
  const size=compact?192:320;
  const make=()=>{const c=document.createElement('canvas');c.width=c.height=size;return c;};
  const wall=make(),wc=wall.getContext('2d'),wet=make(),fc=wet.getContext('2d');
  const relief=make(),rc=relief.getContext('2d'),rough=make(),rr=rough.getContext('2d');
  let seed=91091;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  wc.fillStyle='#b9b8b2';wc.fillRect(0,0,size,size);
  wc.globalAlpha=.73;wc.drawImage(concrete.image,0,0,size,size);wc.globalAlpha=1;
  rc.fillStyle='#838383';rc.fillRect(0,0,size,size);
  rc.globalAlpha=.60;rc.drawImage(concrete.image,0,0,size,size);rc.globalAlpha=1;
  fc.fillStyle='#9da1a7';fc.fillRect(0,0,size,size);
  fc.globalAlpha=.54;fc.drawImage(paving.image,0,0,size,size);fc.globalAlpha=1;
  rr.fillStyle='#d2d2d2';rr.fillRect(0,0,size,size);
  // Board joints gently break the wall grain. Meter-scale weathering follows gravity.
  const scale=size/256;
  for(const band of [3,67,133,197]){
   wc.fillStyle='#494b4e23';wc.fillRect(0,band*scale,size,1.33*scale);
   wc.fillStyle='#f6ead63b';wc.fillRect(0,(band+1.4)*scale,size,.64*scale);
   rc.fillStyle='#555';rc.fillRect(0,band*scale,size,1.01*scale);
   for(let j=0;j<21;j++){
    const x=rand()*size,y=(band+rand()*12)*scale,h=(9+rand()*80)*scale,w=(.45+rand()*2.2)*scale;
    const g=wc.createLinearGradient(x,y,x,y+h);
    g.addColorStop(0,j%4?'rgba(42,43,43,.27)':'rgba(98,73,55,.24)');
    g.addColorStop(.31,'rgba(58,52,48,.15)');g.addColorStop(1,'rgba(59,50,45,0)');
    wc.fillStyle=g;wc.fillRect(x,y,w,h);
   }
  }
  for(let i=0;i<580;i++){
   const x=rand()*size,y=rand()*size,r=(rand()*.63+.20)*scale;
   wc.fillStyle=i%4?'#27272133':'#f1e7d929';wc.fillRect(x,y,r,r*(1+rand()));
   rc.fillStyle=i%4?'#686868':'#a9a9a9';rc.fillRect(x,y,r,r);
  }
  // Patchy wetness affects roughness separately from color.
  for(let i=0;i<9;i++){
   const x=rand()*size,y=rand()*size,r=(23+rand()*57)*scale;
   for(const dx of [-size,0,size])for(const dy of [-size,0,size]){
    const a=fc.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);
    a.addColorStop(0,'rgba(27,31,40,.17)');a.addColorStop(1,'rgba(54,58,66,0)');
    fc.fillStyle=a;fc.fillRect(x+dx-r,y+dy-r,r*2,r*2);
    const b=rr.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);
    b.addColorStop(0,'rgba(62,62,62,.34)');b.addColorStop(1,'rgba(62,62,62,0)');
    rr.fillStyle=b;rr.fillRect(x+dx-r,y+dy-r,r*2,r*2);
   }
  }
  const tex=(canvas,colors=false)=>{
   const t=new T.CanvasTexture(canvas);if(colors)t.colorSpace=T.SRGBColorSpace;
   t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
  };
  m.slab.map=tex(wet,true);m.slab.roughnessMap=tex(rough);
  m.concrete.map=tex(wall,true);m.print.map=m.concrete.map;
  if(!compact){
   m.concrete.bumpMap=tex(relief);m.concrete.bumpScale=.046;
   const stone=make(), sc=stone.getContext('2d');sc.drawImage(paving.image,0,0,size,size);
   m.slab.bumpMap=tex(stone);m.slab.bumpScale=.020;
  }
  for(const k of ['slab','concrete','print'])m[k].needsUpdate=true;
  concrete.dispose();paving.dispose();
 }).catch(()=>{});
 const L=A.link,depth=L.zFront-L.zBack,cz=(L.zBack+L.zFront)/2;
 b('slab',x,-.077,cz,L.w+.19,.152,depth+.19);
 b('concrete',x,L.h+.079,cz,L.w+.52,.16,depth+.08);
 for(const side of [-1,1]){
  const xx=x+side*(L.w/2+.116);
  b('concrete',xx,L.h*.5,cz,.232,L.h,depth+.08);
  b('steel',xx-side*.111,.18,cz,.096,.36,depth-.07);
  bar('edge',[xx-side*.095,2.77,L.zFront-.24],[xx-side*.095,2.77,L.zBack+.20],.032);
  for(let i=0;i<5;i++)b('steel',xx-side*.086,1.62,L.zFront-.56-i*1.52,.146,3.21,.171,.014);
 }
 for(let i=0;i<4;i++){
  const zz=L.zFront-.86-i*2.00;
  b('dark',x,L.h-.069,zz,1.42,.128,.249,.016);
  b('warm',x,L.h-.14,zz,1.23,.035,.126,.008);
  b('dark',x,.006,zz,L.w-.42,.006,.062);
 }
 // Closed shoulders and genuinely sealed ground fill the playable edge.
 const k=A.stairs,front=A.zFront,back=A.zBack,w=A.xRight-A.xLeft;
 b('slab',x,-.141,(front+back)/2,w+.42,.28,front-back+.30);
 for(const side of [-1,1]){
  const xx=side<0?A.xLeft:A.xRight;
  b('concrete',xx,.82,(front+back)/2,.39,1.64,front-back+.30,.02);
  b('steel',xx,1.652,(front+back)/2,.47,.108,front-back+.15,.009);
  for(let i=0;i<8;i++){
   const zz=front-1.11-i*3.47;
   b('concrete',xx,.68,zz,.72,1.37,.64,.027);
   b('edge',xx,1.40,zz,.76,.082,.67,.011);
  }
  const lo=side<0?A.xLeft:x-L.w/2,hi=side<0?x-L.w/2:x+L.w/2;
  const left=side<0?lo:hi,right=side<0?hi:A.xRight;
  b('concrete',(left+right)/2,2.19,front+.10,right-left,4.38,.34);
 }
 // Pavement plates with staggered joints, service drains and lane seams.
 for(let i=0;i<9;i++){
  const zz=front-1.26-i*2.67;
  for(let j=0;j<4;j++){
   const xx=x+(j-1.5)*2.71+(i%2?.185:-.165);
   b('slab',xx,.002,zz,2.68,.010,2.63);
  }
  if(i<8)for(const side of [-1,1]){
   const xx=x+side*5.25;
   b('steel',xx,.006,zz,.234,.011,.722,.005);
   for(let j=0;j<6;j++)b('dark',xx,.012,zz-.31+j*.122,.170,.008,.036);
  }
 }
 for(const r of A.rails){
  const front=r.z+r.d/2,back=r.z-r.d/2,xx=r.x;
  b('concrete',xx,.18,r.z,.32,.36,r.d,.012);
  b('steel',xx,.373,r.z,.37,.056,r.d,.010);
  for(let i=0;i<=12;i++){
   const zz=front-(front-back)*i/12;
   b('steel',xx,.875,zz,.063,.95,.064,.008);
   b('edge',xx,.384,zz,.169,.074,.16,.008);
   if(i%2===0){
    const direction=Math.sign(xx-x);
    b('dark',xx-direction*.162,.56,zz,.202,.193,.49,.024);
    b('warm',xx-direction*.273,.56,zz,.026,.107,.352,.008);
   }
  }
  bar('amber',[xx,1.33,front],[xx,1.33,back],.045,.045,7);
  bar('steel',[xx,.91,front],[xx,.91,back],.031);
 }
 // The high left terrace descends on the far side of the main approach.
 // It gives the concept's asymmetrical rail silhouette without pretending it is the player route.
 const ter=A.terrace,tx=(ter.x0+ter.x1)*.5,tw=ter.x1-ter.x0;
 const ty=z=>ter.y0+(ter.y1-ter.y0)*(z-ter.z0)/(ter.z1-ter.z0);
 const q=(mat,a,b,c,d)=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));
  g.computeVertexNormals();put(mat,g);
 };
 q('concrete',[ter.x1,0,ter.z1],[ter.x1,0,ter.z0],[ter.x1,ter.y0,ter.z0],[ter.x1,ter.y1,ter.z1]);
 q('concrete',[ter.x0,0,ter.z0],[ter.x0,0,ter.z1],[ter.x0,ter.y1,ter.z1],[ter.x0,ter.y0,ter.z0]);
 q('slab',[ter.x0,ter.y1,ter.z1],[ter.x1,ter.y1,ter.z1],[ter.x1,ter.y0,ter.z0],[ter.x0,ter.y0,ter.z0]);
 b('concrete',tx,ter.y1*.5,ter.z1,tw,ter.y1,.14);
 b('concrete',tx,ter.y0*.5,ter.z0,tw,ter.y0,.14);
 for(const side of [-1,1]){
  const xx=tx+side*(tw*.5-.09);
  for(const [dy,key,r] of [[.98,'amber',.036],[.51,'steel',.022]]){
   bar(key,[xx,ter.y0+dy,ter.z0],[xx,ter.y1+dy,ter.z1],r);
  }
  for(let i=0;i<11;i++){
   const zz=ter.z0+(ter.z1-ter.z0)*i/10,y=ty(zz);
   b('steel',xx,y+.49,zz,.053,.99,.053,.006);
   b('cleat',xx,y-.027,zz,.181,.069,.156,.008);
   if(i%2===0&&side>0){
    b('dark',ter.x1+.043,y-.34,zz,.131,.224,.49,.023);
    b('warm',ter.x1+.119,y-.34,zz,.031,.110,.342,.006);
   }
  }
 }
 for(let i=0;i<k.steps;i++){
  const dz=(k.zFront-k.zBack)/k.steps,y=(i+1)*k.rise/k.steps,zz=k.zFront-(i+.5)*dz;
  b('concrete',x,y*.5,zz,k.w,y,dz+.015,.010);
  b('edge',x,y,zz+dz*.43,k.w-.064,.022,.054,.005);
 }
 b('slab',x,k.rise-.073,(k.zBack+back)*.5,k.w,.146,k.zBack-back+.04,.012);
 // Polygonal frame is built from eight trimmed steel segments; separate concrete buttresses carry it.
 const oct=(r,i)=>[x+r*Math.cos(i*pi/4+pi/8),g.y+r*Math.sin(i*pi/4+pi/8)];
 const strip=(mat,r0,z0,r1,z1,i)=>{
  const pt=(r,j,zz)=>[...oct(r,j),zz];
  const a=pt(r0,i,z0),b=pt(r0,i+1,z0),c=pt(r1,i+1,z1),d=pt(r1,i,z1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
  g.computeVertexNormals();
  // Every surface, including steel, needs UVs in the merged material batch.
  const at=new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2);
  g.setAttribute('uv',at);put(mat,g);
 };
 for(let i=0;i<8;i++){
  const bottom=i===5||i===6;
  face('concrete',[oct(7.86,i),oct(7.86,i+1),oct(6.48,i+1),oct(6.48,i)],z+.65,z-1.49);
  if(!bottom){
   strip('concrete',7.46,z+.68,7.23,z+1.01,i);
   strip('concrete',7.23,z+1.01,6.83,z+1.03,i);
   strip('steel',6.83,z+1.03,6.60,z+.95,i);
   strip(i%2?'steel':'edge',6.60,z+.95,6.30,z+.55,i);
   strip('dark',6.30,z+.55,6.12,z+.16,i);
   strip('steel',6.12,z+.16,5.83,z+.040,i);
  }else{
   strip('concrete',7.40,z+.670,6.67,z+.82,i);
   strip('steel',6.67,z+.82,6.16,z+.13,i);
  }
  for(const t of [.18,.47,.77]){
   const [u,v]=oct(6.99,i),[xx,yy]=oct(6.99,i+1),px=u+(xx-u)*t,py=v+(yy-v)*t;
   if(py<1.13)continue;
   b('steel',px,py,z+1.046,.151,.146,.16,.020);
   b('edge',px,py,z+1.139,.083,.073,.042,.011);
  }
 }
 // The octagon is backed by a dark jamb disk so no sky leaks around the round leaf.
 const doorBacking=new T.Mesh(new T.CircleGeometry(6.20,8,Math.PI/8),m.dark);
 doorBacking.position.set(x,g.y,z-.57);group.add(doorBacking);
 // Behind the raised leaf, a real, walkable threshold joins the next chapter.
 const far=-229.84,frontOfThroat=-223.45,middle=(far+frontOfThroat)*.5,w0=4.85,d0=frontOfThroat-far;
 b('slab',x,.466,middle,w0+.16,.148,d0+.12);
 b('concrete',x,4.91,middle,w0+.42,.23,d0+.19);
 b('dark',x,2.78,far,w0+.30,4.49,.28);
 for(const side of [-1,1]){
  const xx=x+side*(w0*.5+.100);
  b('concrete',xx,2.71,middle,.20,4.53,d0+.09);
  for(let i=0;i<5;i++){
   const zz=frontOfThroat-.56-i*1.14;
   b('steel',xx-side*.10,2.71,zz,.21,4.30,.16,.012);
   b('steel',xx-side*.12,.72,zz,.12,.27,.87,.012);
  }
  b('pink',xx-side*.17,1.52,middle,.040,.072,d0-.25,.007);
 }
 for(let i=0;i<3;i++){
  const zz=frontOfThroat-.76-i*1.81;
  b('steel',x,4.70,zz,w0-.14,.18,.23,.015);
  b('warm',x,4.584,zz,2.66,.047,.145,.007);
  b('edge',x,.548,zz,w0-.19,.017,.106,.005);
 }
 // Fixed control beside the right rail, not in the walking axis.
 b('dark',14.12,.13,-213.54,.70,.245,.57,.031);
 b('steel',14.12,.66,-213.54,.68,.94,.55,.033);
 b('edge',14.12,1.14,-213.50,.68,.18,.59,.017);
 b('glass',14.12,1.15,-213.18,.49,.136,.040,.008);
 b('pink',14.12,1.03,-213.21,.185,.05,.034,.006);
 for(const sign of [-1,1]){
  const p=(u,v)=>[x+sign*u,v];
  face('concrete',[p(5.36,.51),p(13.45,.51),p(13.45,12.24),p(11.18,12.24),p(9.29,11.05),p(7.23,9.42),p(6.36,8.07)],z+.82,z-2.85);
  // A continuous sloped concrete mantle replaces the detached tower shoulders.
  face('concrete',[p(3.43,12.72),p(5.91,10.36),p(7.42,8.43),p(11.36,10.79),p(13.42,11.84),p(13.42,12.53),p(9.55,13.18),p(7.70,13.94),p(5.72,15.08),p(3.43,16.79)],z-.04,z-2.25);
  const shoulder=sign<0?16.01:15.74;
  face('concrete',[p(3.55,13.09),p(6.41,10.64),p(7.42,12.96),p(7.42,shoulder),p(3.55,shoulder+.2)],z+.43,z-2.62);
  for(const dx of [4.1,5.63,7.05]){
   const u=x+sign*dx;
   b('steel',u,shoulder-1.42,z+.49,.055,2.50,.111,.008);
   for(const y of [shoulder-.47,shoulder-2.69])b('edge',u,y,z+.562,.139,.118,.053,.008);
  }
  // Actual stepped abutments and maintenance chases give depth to the old blank slabs.
  for(const [u,ww,top] of [[7.42,.97,9.98],[10.98,1.56,11.05]]){
   const f=[p(u-ww*.52,1.25),p(u+ww*.53,1.25),p(u+ww*.44,top-.86),p(u+ww*.20,top),p(u-ww*.24,top),p(u-ww*.47,top-.47)];
   face('concrete',f,z+1.57,z+.49);
   const cx=x+sign*u;
   b('cleat',cx,1.39,z+1.45,ww+.19,.582,.641,.030);
   for(const yy of [3.71,6.78,top-.60])b('steel',cx,yy,z+1.58,ww*.83,.139,.174,.017);
  }
  for(const y of [2.41,4.12,8.48]){
   const xx=x+sign*8.15;
   b('dark',xx,y,z+.993,.95,.374,.108,.017);
   for(let j=0;j<4;j++)b('edge',xx,y-.108+j*.068,z+1.066,.79,.023,.039,.006);
  }
  for(const [dx,y] of [[8.0,6.71],[9.93,6.91],[11.65,7.36]]){
   const xx=x+sign*dx;
   b('concrete',xx,y,z+.92,1.80,y*1.67,.226,.018);
   for(let j=0;j<4;j++)b('cleat',xx,.77+j*2.69,z+1.044,1.776,.044,.032,.005);
   for(let i=0;i<4;i++)b('dark',xx+sign*.82,2.1+i*2.35,z+1.049,.030,.31,.023);
  }
  for(const [dx,h] of [[9.13,11.17],[11.17,12.2]]){
   const xx=x+sign*(dx+.18);
   b('cleat',xx,h*.5,z+1.07,.112,h,.185,.015);
  }
  // Uplight sockets and a magenta guide bar remain attached to the jambs.
  for(const y of [2.28,3.44]){
   b('dark',x+sign*6.64,y,z+1.27,.28,1.04,.39,.029);
   b('edge',x+sign*6.68,y,z+1.47,.24,.89,.080,.016);
   b('pink',x+sign*6.62,y,z+1.521,.072,.77,.027,.009);
  }
  for(const dx of [6.56,7.21]){
   b('steel',x+sign*dx,1.09,z+1.28,.32,.25,.50,.017);
   b('warm',x+sign*dx,1.225,z+1.22,.19,.031,.26,.004);
  }
  // Outlying service gantries, cable hooks and vertical risers seen against the sky.
  const xx=x+sign*(sign<0?11.27:12.50);
  const width=sign<0?3.48:2.44, deck=sign<0?6.32:6.96;
  const zz=d=>z+.70+d*.68;
  b('steel',xx,deck,zz(5.23),width,.28,7.03,.021);
  // The left service hall stays in the middle distance, not over the approach.
  const bodyX=x+sign*14.37;
  const bodyH=sign<0?4.64:8.52;
  b('concrete',bodyX,bodyH*.5,z+5.62,3.12,bodyH,12.76,.024);
  if(sign<0){
   b('steel',bodyX,6.06,z+5.62,3.20,.24,12.74,.021);
   b('concrete',bodyX,7.53,z+2.01,2.88,3.03,5.42,.022);
   b('edge',bodyX,9.11,z+2.01,3.13,.14,5.45,.017);
   for(let i=0;i<6;i++){
    const zz=z+.39+2.26*i;
    b('steel',bodyX+1.30,5.31,zz,.198,1.42,.176,.015);
    b('edge',bodyX+1.95,6.61,zz,.049,1.03,.053,.009);
   }
   for(const y of [6.66,7.14])bar(y>7?'amber':'edge',[bodyX+1.95,y,z+.25],[bodyX+1.95,y,z+11.82],.031);
  }else{
   b('concrete',bodyX,9.21,z+4.00,2.88,2.86,8.91,.023);
   b('steel',bodyX,10.68,z+4.05,3.07,.20,9.04,.019);
  }
  for(let i=0;i<5;i++){
   const z0=z+1.41+i*2.15,u=bodyX-sign*1.63;
   b('steel',u,bodyH*.49,z0,.22,bodyH*.98,.28,.015);
   const h=sign<0?2.36:5.88;
   b('dark',u,h,z0+.62,.151,1.04,.86,.013);
   b('glass',u-sign*.071,h,z0+.62,.028,.76,.62,.007);
   for(const side of [-.22,.22])b('edge',u-sign*.10,h,z0+.62+side,.048,.81,.035,.005);
  }
  for(const yy of (sign<0?[1.38,3.63,4.59]:[2.41,3.03,7.36]))b('steel',bodyX-sign*1.60,yy,z+5.71,.19,.084,12.39,.012);
  b('concrete',x+sign*8.80,1.06,z+.29,4.91,2.11,2.80,.022);
  for(const dz of [2.55,5.88,9.76]){
   const z0=zz(dz);
   b('concrete',xx,deck*.50,z0,1.18,deck-.10,1.02,.024);
   b('cleat',xx,.36,z0,1.48,.69,1.29,.021);
   b('edge',xx,deck-.25,z0,width-.10,.25,.25,.020);
   for(const lane of [-1,1]){
    const f=xx+lane*width*.43;
    bar('steel',[xx,deck-2.26,z0],[f,deck-.32,z0],.119,.092,8);
    b('dark',f,deck-.29,z0,.275,.208,.31,.022);
   }
  }
  for(const dx of [-width*.45,width*.45]){
   const u=xx+dx;
   for(let i=0;i<5;i++){const z0=zz(1.10+i*2.20);bar('steel',[u,deck+.14,z0],[u,deck+1.14,z0],.036);}
   bar('amber',[u,deck+1.14,zz(1.04)],[u,deck+1.14,zz(10.41)],.035);
   bar('edge',[u,deck+.64,zz(1.04)],[u,deck+.64,zz(10.41)],.025);
  }
  for(let i=0;i<3;i++){
   const u=xx+sign*(.45+i*.35);
   tube('steel',[[u,1.14,z+1.16],[u,4.36,z+1.16],[u,deck+.32,z+1.39],[u,deck+1.26,z+2.36],[u,deck+1.30,zz(8.41)]],.099-i*.013,16);
   for(const y of [2.31,4.05,deck-.12])b('edge',u,y,z+1.18,.27,.12,.324,.011);
  }
  b('concrete',xx,10.39,z-1.95,3.82,5.52,4.26,.023);
  for(let i=0;i<3;i++)b('glass',xx+(i-1)*1.037,11.28,z+.20,.66,1.03,.095,.01);
 }
 // Exposed pair of elbows on the left tower: a readable reference landmark.
 for(let i=0;i<3;i++){
  const u=x-12.40+i*.33;
  tube(i===1?'edge':'steel',[[u,.76,z+3.19],[u,3.55,z+3.19],[u,6.58,z+3.19],
   [u+.60,7.83,z+2.94],[u+2.04,8.28,z+2.60],[u+3.82,8.30,z+2.35]],.139-i*.021,22);
  for(const yy of [1.32,3.43,5.84]){
   b('dark',u,yy,z+3.21,.43,.13,.43,.018);
   bar('steel',[u,yy,z+3.09],[u,yy,z+.92],.056);
  }
  b('steel',u+3.78,8.30,z+2.35,.41,.42,.42,.024);
 }
 // Heavy guardrails along the right roof line; upward silhouettes left remain shorter.
 for(const side of [-1,1]){
  const y=side>0?12.42:10.91,front=z+.58;
  for(let i=0;i<6;i++){
   const u=x+side*(8.92+i*.78);
   bar('steel',[u,y,front],[u,y+.89,front],.037);
  }
  for(const dy of [.42,.89])bar('edge',[x+side*8.92,y+dy,front],[x+side*12.82,y+dy,front],.041);
 }
 for(let i=0;i<7;i++){
  const xx=x-4.9+i*1.63;
  b('steel',xx,k.rise+.030,z+.45,1.58,.064,.34,.008);
  b('dark',xx,k.rise+.071,z+.45,1.49,.018,.052);
  for(const side of [-.61,.61])b('cleat',xx+side,k.rise+.077,z+.55,.052,.025,.060,.005);
 }
 // Tower is clipped by sky, with a steel channel, paired pistons and pink spine.
 b('concrete',x,15.48,z-1.52,6.88,6.78,3.20,.025);
 b('dark',x,15.64,z+.15,3.99,6.45,.31,.020);
 for(const dx of [-1.49,-1.03,1.03,1.49]){
  bar('steel',[x+dx,11.8,z+.43],[x+dx,18.79,z+.43],.149,.119,8);
  for(const y of [12.13,13.43,15.07,16.86,18.27])b('edge',x+dx,y,z+.48,.35,.155,.33,.012);
 }
 for(let i=0;i<7;i++)b('steel',x,12.04+i*1.04,z+.42,1.23,.104,.206,.011);
 for(const side of [-1,1]){
  const xx=x+side*2.35;
  b('concrete',xx,15.34,z+.18,.82,6.51,.64,.022);
  b('edge',xx,12.41,z+.58,.93,.28,.45,.023);
  b('steel',xx,15.78,z+.51,.39,4.78,.32,.018);
  for(const y of [13.7,14.58,15.45,16.33,17.21])b('dark',xx,y,z+.687,.27,.12,.028,.007);
 }
 b('dark',x,15.25,z+.57,.33,6.66,.25,.021);
 b('pink',x,15.28,z+.72,.146,6.42,.096,.014);
 for(const side of [-1,1])bar('wire',[x+side*.49,12.14,z+.50],[x+side*1.88,17.72,z+.78],.065);
 // The same layout drives the entire flush-faced sign bay and its stenciled ink.
 for(const sign of CORE_SIGNS){
  const u=x+sign.dx;
  b('print',u,sign.y,z+sign.dz-.154,sign.w+.15,sign.h+.13,.30,.011);
  for(const sx of [-1,1])for(const sy of [-1,1]){
   b('cleat',u+sx*(sign.w*.5-.093),sign.y+sy*(sign.h*.5-.085),z+sign.dz+.008,.042,.041,.023,.005);
  }
 }
 const decals=signs(T,group,x,z);
 const courtSky=dusk(T,group,x);
 const light=new T.PointLight(0xea469c,compact?47:69,11.8,2);light.position.set(x,4.26,z+3.26);light.visible=false;group.add(light);
 const fill=compact?null:new T.PointLight(0xbcc9ef,260,32,2);
 if(fill){fill.position.set(x-4.50,9.15,z+12.0);fill.visible=false;group.add(fill);}
 const seals=glows(T,group,x,z);
 const out=kit.build(group);for(const q of kit.items)q.geometry.dispose();kit.items.length=0;
 const [{GLTFLoader},bytes]=await Promise.all([import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(new URL('./assets/m18bis/coeur-porte.glb.gz',import.meta.url),{expectedBytes:1263076,valid:b=>String.fromCharCode(...b.slice(0,4))==='glTF'}),texture]);
 const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const wear=steelFinish(T);
 model.traverse(o=>{
  if(!o.isMesh)return;
  for(const mat of (Array.isArray(o.material)?o.material:[o.material])){
   if(!['acier','fonte','anthracite'].includes(mat.name))continue;
   mat.map=wear;
   if(!compact){mat.bumpMap=wear;mat.bumpScale=.021;}
   mat.needsUpdate=true;
  }
 });
 model.name='18 bis / Porte du cœur Blender';model.position.set(x,g.y,z);group.add(model);
 return {steps:k.steps,segments:36,signs:decals,halos:seals,blender:1,batches:out.length,setDoorOpen(v){const ay=g.y+13.3*Math.max(0,Math.min(1,v));model.position.y=ay;doorBacking.position.y=ay;},updateLights(p){const on=p.z<A.zFront-1.5;light.visible=on;courtSky.visible=on;if(fill)fill.visible=on;}};
}
function steelFinish(T){
 const c=document.createElement('canvas');c.width=c.height=256;
 const ctx=c.getContext('2d');ctx.fillStyle='#a5aab1';ctx.fillRect(0,0,256,256);
 let seed=21740;
 const f=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<19;i++){
  const x=f()*256,y=f()*256,r=f()*34+8;
  for(const dx of [-256,0,256])for(const dy of [-256,0,256]){
   const g=ctx.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);
   g.addColorStop(0,i%3?'rgba(58,62,73,.21)':'rgba(116,84,66,.24)');g.addColorStop(1,'rgba(50,45,41,0)');
   ctx.fillStyle=g;ctx.fillRect(x+dx-r,y+dy-r,r*2,r*2);
  }
 }
 for(let i=0;i<1700;i++){
  const a=f()*.17;ctx.fillStyle=i%4?'rgba(34,37,43,'+a+')':'rgba(220,218,206,'+a+')';
  ctx.fillRect(f()*256,f()*256,f()*1.38+.23,1+f()*10.5);
 }
 for(let i=0;i<57;i++){
  ctx.strokeStyle=i%3?'rgba(69,69,67,.23)':'rgba(226,224,216,.22)';
  ctx.lineWidth=.21+f()*.51;const x=f()*254,y=f()*234;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.7+f()*4,y+11+f()*54);ctx.stroke();
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 // GLB authored UVs use bottom-left coordinates before glTF's UV flip.
 tex.flipY=false;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}
function dusk(T,group,x){
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const cx=c.getContext('2d'),im=cx.createImageData(512,256),d=im.data;
 for(let y=0;y<256;y++)for(let k=0;k<512;k++){
  const t=k*Math.PI*2/512,e=(y-126)/51;
  const clouds=(.53*Math.sin(10*t+.11*y)+.31*Math.sin(21*t-.043*y)+.24*Math.sin(41*t+.136*y)+.13*Math.sin(79*t+.25*y));
  const streak=Math.min(1,Math.max(0,clouds-.03)*.9*Math.exp(-e*e*.50)),mix=Math.max(0,1-Math.abs(e)*.8);
  const i=(y*512+k)*4;
  d[i]=66+47*mix+streak*31;d[i+1]=80+20*mix+streak*19;d[i+2]=109+18*mix+streak*19;d[i+3]=255;
 }
 cx.putImageData(im,0,0);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const sky=new T.Mesh(new T.SphereGeometry(101,24,14),new T.MeshBasicMaterial({map,side:T.BackSide,depthWrite:false,toneMapped:false,fog:false}));
 sky.position.set(x,5,-210);sky.renderOrder=-74;sky.visible=false;group.add(sky);return sky;
}
function signs(T,group,x,z){
 for(const sign of CORE_SIGNS){
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*sign.h/sign.w);
  const ctx=c.getContext('2d'),margin=42;
  const font=n=>'800 '+n+'px sans-serif';
  const size=coreSignFont(c.width,c.height,margin,sign.lines,(v,n)=>{
   ctx.font=font(n);return ctx.measureText(v).width;
  });
  const spacing=size*1.04;
  ctx.font=font(size);ctx.fillStyle='#21252b';ctx.textBaseline='middle';ctx.textAlign='center';
  for(let i=0;i<sign.lines.length;i++)ctx.fillText(sign.lines[i],c.width*.5,c.height*.5+spacing*(i-(sign.lines.length-1)/2));
  // Ink is painted on the metal face: no erosion passes through letter strokes.
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const p=new T.Mesh(new T.PlaneGeometry(sign.w,sign.h),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.96,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
  p.name='Signalétique '+sign.id;p.position.set(x+sign.dx,sign.y,z+sign.dz);group.add(p);
 }
 return CORE_SIGNS.length;
}
function glows(T,group,x,z){
 const c=document.createElement('canvas');c.width=c.height=72;
 const g=c.getContext('2d'),v=g.createRadialGradient(36,36,0,36,36,35);
 v.addColorStop(0,'rgba(255,255,255,.94)');v.addColorStop(.31,'rgba(255,255,255,.60)');
 v.addColorStop(.66,'rgba(255,255,255,.12)');v.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=v;g.fillRect(0,0,72,72);
 const map=new T.CanvasTexture(c);
 for(const [dx,y,d,w,h,a] of [[.02,6.28,.45,2.75,2.23,.20],[0,15.16,1.00,2.74,9.86,.39],[-6.58,2.83,1.22,2.30,4.02,.39],[6.58,2.83,1.22,2.30,4.02,.39]]){
  const s=new T.Sprite(new T.SpriteMaterial({map,color:0xff5eb8,opacity:a,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
  s.scale.set(w,h,1);s.position.set(x+dx,y,z+d);group.add(s);
 }
 const wet=new T.Mesh(new T.PlaneGeometry(4.05,8.75),new T.MeshBasicMaterial({map,color:0xe756a2,transparent:true,opacity:.20,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
 wet.rotation.x=-Math.PI*.5;wet.position.set(x,.016,z+9.35);group.add(wet);
 for(const side of [-1,1]){
  const s=new T.Mesh(new T.PlaneGeometry(1.48,7.34),new T.MeshBasicMaterial({map,color:0xffc994,transparent:true,opacity:.31,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  s.rotation.x=-Math.PI*.5;s.position.set(x+side*5.00,.017,z+8.83);group.add(s);
 }
 return 4;
}
