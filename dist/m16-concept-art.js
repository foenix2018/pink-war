import {CARRIER} from './m16-concept-luminaire-mesh.js?v=m16-concept-final-1';
import {CONCEPT_SOLIDS,CONCEPT_SECTORS} from './m16-concept-plan.js';
const pink=0xf2447e, blue=0x9ddef5, warm=0xffc690;
const Y=12;
function atlas(T,w,h,paint,owned){
 const a=document.createElement('canvas');a.width=w;a.height=h;paint(a.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;owned.push(tex);return tex;
}
function mapMat(T,t,owned){
 const m=new T.MeshStandardMaterial({map:t,transparent:true,roughness:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 owned.push(m);return m;
}
export function archiveConservation(p,{box,beam,light,compact}){
 if(!p.id.startsWith('archives-prop-'))return false;
 const {x,y,z,w,d,h}=p,fac=z+d*.49;
 box(x,y+h/2,z,w,h,d,'walnut');box(x,y+.13,z,w,.26,d,'dark');
 box(x,y+2.72,z,w,.16,d,'dark');box(x,y+1.54,z+d*.33,w-.15,2.13,d*.28,'archiveAcoustic');
 for(const s of [-1,1])box(x+s*(w*.5-.07),y+1.53,fac,.14,2.48,.21,'walnut');
 box(x,y+1.53,fac,.07,2.45,.17,'steel');
 for(let i=0;i<5;i++){
  const yy=y+.38+i*.45;
  box(x,yy,fac,w-.19,.071,.42,'walnut');
  const n=compact?5:8;
  for(let j=0;j<n;j++){
   const u=x+(j/(n-1)-.5)*(w-.57);
   const k=i===0?'archiveSage':(j+i)%4===0?'bookcloth':j%3?'archiveAlcove':'paperFixture';
   box(u,yy+.205,fac+.016,(w-.73)/n,.33-((i+j)%3)*.035,.311,k);
   box(u,yy+.163,fac+.177,.13,.057,.020,i===0?'steel':'paperFixture');
  }
 }
 box(x,y+2.636,fac+.12,w-.46,.115,.22,'dark');
 box(x,y+2.569,fac+.168,w-.73,.038,.108,'warm');
 beam([x+w*.43,y+2.65,fac+.04],[x+w*.43,y+2.67,z-d*.32],.028,'dark');
 light(x,y+2.49,fac+.43,warm,47,7.3);
 return true;
}
export function renderM16Concept(T,L,{root,box,beam,light,mats,geo,inst,mesh,sign,banner,compact}){
 const owned=[],tiles={},sealSources=[];let sealState=false;
 const b=(material,x,y,z,w,h,d,yaw=0)=>box(x,y,z,w,h,d,material,yaw);
 const rib=(material,a,c,r=.076)=>beam(a,c,r,material,'cyl');
 const feed=(material,pts,r=.048)=>{for(let i=1;i<pts.length;i++)rib(material,pts[i-1],pts[i],r);};
 const lens=(x,y,z,u,material,power,color,priority=0)=>{
  const o=light(x,y,z,color,power,u);o.localPriority=priority;
 };
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(CARRIER.position,3));shape.setIndex(CARRIER.index);shape.computeVertexNormals();
 geo.conceptCarrier=shape;owned.push(shape);
 const railLamp=(x,y,z,yaw,material,{width=1.6,power=33,color=warm,headroom=.42,priority=4.8}={})=>{
  inst('conceptCarrier','dark',x,y,z,width,1,.42,0,yaw,0);
  b(material,x,y-.044,z,width*.98,.034,.23,yaw);
  for(const s of [-1,1]){
   const u=x+Math.cos(yaw)*s*width*.38,v=z-Math.sin(yaw)*s*width*.38;
   b('steel',u,y+headroom*.52,v,.092,headroom,.096);
  }
  lens(x,y-.23,z,11.6,material,power,color,priority);
 };
 const select=id=>L.ROOMS.find(r=>r.id===id);
 const decal=(key,w,h,paint)=>tiles[key]??=mapMat(T,atlas(T,512,256,paint,owned),owned);
 const groundArt=(m,x,z,w,d,at=Y+.055)=>{
  const o=mesh(new T.PlaneGeometry(w,d),m,x,at,z);o.rotation.x=-Math.PI*.5;return o;
 };
 // 01: tie the visible upper bands to the cast approach, rather than a new route.
 for(const s of [-1,1]){
  const x=-150+s*8.15;
  b('steel',x,18.00,82.71,.365,.64,.19);
  feed('dark',[[x,18.60,82.74],[x,18.13,82.87],[x-s*.69,17.93,82.87],[x-s*.69,16.86,82.88]],.047);
  for(const a of [17.02,17.68,18.23])b('steel',x-s*.69,a,82.90,.133,.071,.11);
 }
 // 02: reading islands retain real consoles. Build the overhead bays and a face
 // of labelled records on the solid walls, not in the cross-corridor.
 const ar=select('archives');
 for(const x of [-116.6,-93.4]){
  railLamp(x,17.41,63.4,0,'warm',{power:153,headroom:.59});
  railLamp(x,17.40,76.4,0,'warm',{power:88,headroom:.59});
  for(const z of [56.31,83.69]){
   b('walnut',x,15.36,z,1.05,1.5,.043);
   for(let j=0;j<3;j++){
    const u=x+(j-1)*.25;
    b('paperFixture',u,15.41+(j%2)*.34,z+Math.sign(70-z)*.035,.194,.295,.018);
    b('walnut',u,15.42+(j%2)*.34,z+Math.sign(70-z)*.047,.122,.179,.012);
   }
  }
 }
 // 03: medical dividers and suspended rails over the existing beds.
 const curtainTex=atlas(T,160,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);
  for(let i=0;i<=24;i++)g.addColorStop(i/24,i%4===0?'#84aab5':i%4===2?'#2b424d':'#4c6875');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#618593';c.fillRect(0,14,w,6);c.fillRect(0,h-8,w,5);
 },owned);
 const drape=new T.MeshStandardMaterial({map:curtainTex,side:T.DoubleSide,roughness:.91});owned.push(drape);
 for(const p of L.PROPS.filter(p=>p.material==='medbed')){
  const {x,z}=p,s=x<-45?-1:1,xx=x+s*1.41;
  b('steel',xx,15.23,z,.16,.12,2.51);
  for(const j of [-1,1])rib('steel',[xx,15.21,z+j*1.04],[xx,17.99,z+j*1.04],.054);
  const g=new T.PlaneGeometry(1.84,2.54,compact?9:18,1),v=g.attributes.position;
  for(let i=0;i<v.count;i++)v.setZ(i,.060*Math.cos(v.getX(i)*25.0));
  g.computeVertexNormals();owned.push(g);
  mesh(g,drape,xx,13.90,z-.20).rotation.y=Math.PI/2;
  for(const j of [-.74,0,.74])b('dark',xx,15.18,z+j,.105,.15,.058);
  railLamp(x,17.41,z,0,'blue',{power:137,color:blue,headroom:.59});
  // Patient-monitor base and leads sit behind the original bed frame.
  const a=x-1.10;
  b('steel',a,13.38,z+.64,.14,.53,.17);
  b('dark',a,13.69,z+.65,.68,.44,.21);
  b('blue',a,13.70,z+.772,.55,.31,.05);
  for(let j=0;j<5;j++)b('dark',a+(j-2)*.074,13.69+Math.sin(j*2.7)*.04,z+.803,.082,.021,.013);
  feed('dark',[[a,13.56,z+.67],[a,13.27,z+.57],[a+.15,13.14,z+.44]],.021);
 }
 // 04: twin apparatus. Added arms run upward, leaving live optics and text alone.
 for(const [x,kind,color] of [[-54.15,'blue',blue],[-35.8,'pink',pink]]){
  for(const s of [-1,1]){
   const u=x+s*2.36;
   feed('steel',[[u,12.28,-7.11],[u,16.18,-7.11],[u,17.98,-8.27],[u,19.29,-10.10]],.108);
   feed(kind,[[u+s*.145,13.67,-7.03],[u+s*.145,16.04,-7.03],[u+s*.145,17.85,-8.18]],.044);
   for(const yy of [14.2,15.4,16.0])b('dark',u,yy,-7.14,.36,.15,.31);
  }
  railLamp(x,17.60,-5.7,0,kind,{power:87,color,headroom:1.75});
 }
 // The glazed upper band leaves the original central opening unobstructed.
 for(const z of [-17.62]){
  b('dark',-45,17.86,z,11.5,.42,.18);
  for(let i=0;i<5;i++){
   const x=-45+(i-2)*2.21;
   b('steel',x,18.99,z,.086,2.1,.14);
   b('glass',x,18.94,z+.099,2.05,1.96,.062);
   b('dark',x,20.03,z,2.15,.095,.15);
  }
 }
 const memorial=decal('memory-seal',5.2,5.2,(c,w,h)=>{
  c.strokeStyle='rgba(197,63,105,.57)';c.lineWidth=7;c.beginPath();c.ellipse(w/2,h/2,w*.37,h*.37,0,0,Math.PI*2);c.stroke();
  c.fillStyle='rgba(197,63,105,.39)';c.font='900 83px sans-serif';c.textAlign='center';c.fillText('PINK',w/2,h*.61);
 });
 groundArt(memorial,-45,1.10,5.8,5.8);
 // 05: conduits run on the wall bays, and ladder tray and clamps attach to roof.
 for(const s of [-1,1]){
  const x=30+s*16.40;
  for(const [h,c,r] of [[4.64,'steel',.29],[4.12,s<0?'redPaint':'steel',.17]]){
   for(const [a,d] of [[-13.6,-5.55],[5.55,13.6]]){
    feed(c,[[x,Y+2.91,a+.21],[x,Y+3.89,a+.21],[x,Y+h,a+1.17],[x,Y+h,d]],r);
    const mid=(a+d)*.5;
    for(const z of [mid-2.0,mid+.32,mid+2.07])b('dark',x,Y+h,z,.69,.66,.114);
   }
  }
 }
 for(const zz of [-12.2,-4.2,4.2,12.2]){
  railLamp(30,17.42,zz,0,'warm',{power:74,headroom:.58});
  b('steel',33.7,17.64,zz,.31,.44,7.91);
  for(let i=0;i<(compact?5:8);i++)b('dark',33.7,17.42,zz+(i-(compact?2:3.5))*.86,.78,.063,.071);
 }
 for(const s of [-1,1])for(let i=0;i<5;i++){
  const xx=30+s*3.13, zz=(i-2)*4.65;
  b('dark',xx,Y+.041,zz,.54,.017,1.94);
  for(let j=0;j<(compact?4:7);j++)b('steel',xx,Y+.053,zz+(j-(compact?1.5:3))*.254,.46,.017,.041);
 }
 // 06: actual refuge wall supports the closed secondary shutter. The working
 // opening is the original central ten metres, not the pictured side leaf.
 for(let k=0;k<11;k++){
  const z=(k-5)*2.1;
  b('grate',30,Y+.050,z,2.03,.026,1.96);
  for(const a of [-1,1])b('dark',30+a*1.10,Y+.051,z,.092,.03,2.04);
 }
 const sx=39.42,sz=-50.40;
 mats.conceptSeal=mats.warm.clone();owned.push(mats.conceptSeal);
 b('dark',sx,14.47,sz,7.54,4.85,.108);b('gateSlat',sx,14.26,sz-.083,6.89,4.23,.081);
 for(const s of [-1,1]){
  b('steel',sx+s*3.49,14.43,sz-.129,.22,4.70,.31);
  b('dark',sx+s*.14,14.28,sz-.162,.184,4.09,.092);
  b('red',sx+s*.29,14.40,sz-.222,.065,.75,.05);
  b('conceptSeal',sx+s*3.80,14.45,sz-.24,.134,.45,.183);
  sealSources.push(light(sx+s*3.62,14.45,sz-.91,0xffb56a,47,8.5));
 }
 const stripes=decal('security-stripes',5,4,(c,w,h)=>{
  for(const s of [-1,1]){
   c.save();c.translate(w/2,0);c.scale(s,1);c.fillStyle='rgba(175,77,109,.72)';
   c.beginPath();c.moveTo(w*.14,h*.57);c.lineTo(w*.46,h*.13);c.lineTo(w*.48,h*.24);c.lineTo(w*.16,h*.68);c.closePath();c.fill();
   c.restore();
  }
 });
 const warning=mesh(new T.PlaneGeometry(6.75,4.09),stripes,sx,14.23,sz-.143);warning.rotation.y=Math.PI;
 // 07 and 09: solid architecture explicitly shares the render and collision plan.
 for(const p of CONCEPT_SOLIDS){
  if(p.id.startsWith('tunnel-'))continue; // drawn by the arch assembly below
  b('concrete',p.x,p.y+p.h*.5,p.z,p.w,p.h,p.d);
  if(p.id==='arena-tour-aegis')continue;
  if(p.id.startsWith('arena')){
   b('steel',p.x,p.y+p.h+.039,p.z,p.w+.12,.13,1.0);
   for(let i=0;i<Math.floor(p.w/2.5);i++){const x=p.x-p.w/2+1.15+i*2.50;b('dark',x,p.y+p.h*.52,p.z+.425,.059,p.h-.41,.045);}
   for(const x of [p.x-p.w*.28,p.x+p.w*.28]){
    b('dark',x,p.y+p.h-1.03,p.z+.487,.61,.41,.13);
    b('warm',x,p.y+p.h-1.029,p.z+.577,.48,.21,.062);
    lens(x,p.y+p.h-1.15,p.z+.93,13.0,'warm',143,0xe3e9f2,5.6);
   }
   for(const s of [-1,1]){
    const x=p.x+s*p.w*.31;
    b('concrete',x,p.y+2.69,p.z+.296,1.24,5.2,.26);
    b('steel',x,p.y+4.41,p.z+.501,1.25,.25,.19);
    b('dark',x,p.y+.515,p.z+.446,1.22,.42,.081);
   }
   banner?.([p.x,p.y+3.13,p.z+.55],1.29,2.26,false,'ORDRE');
  }
 }
 const tower=CONCEPT_SOLIDS.find(p=>p.id==='arena-tour-aegis');
 b('dark',tower.x,18.24,tower.z,3.85,1.47,4.06);
 for(const ss of [-1,1]){
  const zz=tower.z+ss*2.05;
  b('glass',tower.x,18.42,zz,3.38,.67,.092);
  for(const x of [tower.x-.80,tower.x+.80])b('steel',x,18.42,zz+.05,.09,.75,.112);
 }
 b('red',tower.x,19.98,tower.z+.14,.37,.19,.36);
 b('steel',tower.x,20.00,tower.z,3.98,.18,4.21);
 for(const a of [-1,1]) for(const q of [-1,1]){
  const x=tower.x+a*1.83,z= tower.z+q*1.94;
  b('dark',x,20.51,z,.152,.88,.153);
  b('red',x,20.979,z,.19,.098,.19);
 }
 // 08: form supports fitted to the rock vault, cable bundles live outboard.
 for(const z of [6.8,13.7,20.6,27.5,34.4]){
  for(const s of [-1,1]){
   const xx=105+s*6.86;
   feed('dark',[[xx,12.25,z],[xx,15.40,z],[105+s*5.38,16.81,z],[105+s*2.79,17.42,z],[105,17.69,z]],.156);
   b('concrete',xx,12.24,z,.71,.48,.87);
   b('steel',xx,15.14,z,.31,.32,.49);
  }
  railLamp(105,17.21,z,0,'warm',{power:121,headroom:.48});
 }
 for(const s of [-1,1])for(const h of [1.32,1.78,4.84]){
  const x=105+s*6.87,kind=s>0&&h===1.78?'redPaint':'steel';
  feed(kind,[[x,Y+h,5.9],[x,Y+h,35.42]],h===4.84?.06:.14);
  for(const z of [7.2,13.7,20.6,27.5,34.4])b('dark',x,Y+h,z,.34,.36,.125);
 }
 b('dark',111.85,15.27,29.03,.22,1.04,2.12);
 sign('AEGIS RELAIS',111.71,15.27,29.03,1.89,.71,'#a9ddf5',{yaw:-Math.PI/2,sub:'TRANSMISSIONS'});
 light(111.35,15.10,29.03,blue,42,7.7);
 // 09: dark and warm engineering apron around the same aircraft and extraction.
 const runway=decal('evac-ring',12,12,(c,w,h)=>{
  c.strokeStyle='rgba(225,169,61,.79)';c.lineWidth=6;c.beginPath();
  const r=.385;
  for(let i=0;i<=8;i++){const a=i*Math.PI/4+Math.PI/8,x=w*(.5+Math.cos(a)*r),y=h*(.5+Math.sin(a)*r);if(i)c.lineTo(x,y);else c.moveTo(x,y);}
  c.closePath();c.stroke();
 });
 groundArt(runway,135,110,23.5,23.5,Y+.072);
 for(const s of [-1,1])for(const k of [-10,-5,0,5,10]){
  b('dark',135+k,Y+.062,110+s*12.44,.34,.125,.23);
  b('red',135+k,Y+.13,110+s*12.44,.22,.043,.19);
 }
 for(const z of [104.22,107.11,110.10,113.18]){
  railLamp(154.49,18.13,z,Math.PI/2,'warm',{power:130,headroom:.50,priority:7.0});
 }
 for(const x of [155.22,159.62,163.33])b('steel',x,18.26,108.70,.23,.27,10.66);
 b('dark',153.98,17.91,108.70,.23,.67,9.10);
 sign('AEGIS',153.84,17.91,108.70,3.22,.55,'#dcdfeb',{yaw:-Math.PI/2,sub:'EXTRACTION / REFUGE'});
 for(const x of [148.47,151.53]){
  b('steel',x,12.26,119.54,.18,.18,4.84);
  b('steel',x,12.96,120.30,.204,.85,.23);
  feed('steel',[[x,12.35,118.03],[x,12.74,118.27],[x,13.16,118.85]],.081);
  b('red',x,13.71,118.60,.14,.12,.17);
 }
 b('dark',150,14.06,117.38,1.68,.56,.67);
 b('glass',150,14.08,117.02,1.38,.37,.075);
 return {setSeal(value){
  sealState=!!value;const c=sealState?0xf14159:0xffb56a;
  mats.conceptSeal.color.setHex(c);mats.conceptSeal.emissive.setHex(c);
  for(const l of sealSources){l.color=c;l.intensity=sealState?67:47;}
 },stats:()=>({sealState,zones:CONCEPT_SECTORS.length,newShellParts:CONCEPT_SOLIDS.length,medicalCurtains:L.PROPS.filter(p=>p.material==='medbed').length}),
  dispose(){for(const o of owned)o.dispose();}};
}
