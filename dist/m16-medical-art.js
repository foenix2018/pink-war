import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {MED_ASSETS} from './m16-medical-meshes.js';
import {bedsidePlan,MEDICAL_LINK,MEDICAL_WINDOW,OBSERVATION_SHELL} from './m16-medical-plan.js';

export function medicalKit(T,{root,mats,geo,inst,box,beam,light,mesh,sign,compact,photoKit=null}){
 const technical=createTechnicalFloorKit(T,root,{low:compact});
 const Y=12,owned=[],b=(m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m);
 const part=(name,m,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>inst('med-'+name,m,x,y,z,sx,sy,sz,rx,ry,rz);
 const bar=(m,a,c,d=.034)=>beam(a,c,d,m,'cyl');
 const use=o=>{owned.push(o);return o;};
 const colored=(name,color,roughness,metalness=0,extra={})=>{
  const m=use(new T.MeshStandardMaterial({color,roughness,metalness,...extra}));mats[name]=m;return m;
 };
 for(const [name,v] of Object.entries(MED_ASSETS)){
  const g=use(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(v.p,3));g.setIndex(v.i);g.computeVertexNormals();geo['med-'+name]=g;
 }
 colored('medEnamel',0xc6cdca,.49,.25);
 colored('medGray',0x535f64,.46,.56);
 colored('medChrome',0xa2b4bc,.3,.67,{emissive:0x39454a,emissiveIntensity:.23});
 colored('medBlanket',0x617c8c,.92,0,{side:T.DoubleSide});
 colored('medFabric',0x40525b,.90,0,{side:T.DoubleSide});
 colored('medLiner',0x657376,.88,.06);
 colored('medRose',0x753e4b,.87,.04);
 colored('medIvory',0xd1dde1,.28,.05,{emissive:0xbce7ff,emissiveIntensity:1.55});
 colored('medAid',0xc9eef8,.26,.05,{emissive:0x6ab5d7,emissiveIntensity:.89});
 colored('medWarm',0xc7ae8b,.37,.03,{emissive:0xffc28a,emissiveIntensity:1.15});

 function canvas(w,h,paint,linear=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const t=use(new T.CanvasTexture(c));if(!linear)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
 }
 function rand(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};}
 const floorTex=()=>canvas(1024,1024,(ctx,w,h)=>{
  const dice=rand(1603);const id=ctx.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=(j*w+i)*4,n=83+13*Math.sin(i*.012+j*.017)+7*Math.cos(j*.093+Math.sin(i*.011)*3)+7*Math.sin(i*.044-j*.058)+13*(dice()-.5);
   id.data[k]=n*.89;id.data[k+1]=n;id.data[k+2]=n*1.044;id.data[k+3]=255;
  }
  ctx.putImageData(id,0,0);
  for(let i=0;i<42;i++){
   const x=dice()*w,y=dice()*h,r=10+dice()*68;const f=ctx.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,'#1b2b326a');f.addColorStop(1,'#19252b00');ctx.fillStyle=f;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let row=1;row<=7;row++){
   const y=row*128+(row%3)*7;ctx.lineWidth=1.6;ctx.strokeStyle='#27343a67';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y+10);ctx.stroke();ctx.strokeStyle='#929f9d43';ctx.beginPath();ctx.moveTo(0,y+2);ctx.lineTo(w,y+12);ctx.stroke();
   for(let j=1;j<8;j++){const x=j*133+row%3*34+(Math.sin(row*j)*18);ctx.strokeStyle='#34404580';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2,Math.min(h,y+126));ctx.stroke();}
  }
 });
 const floorRough=()=>canvas(384,384,(ctx,w,h)=>{
  const d=rand(16039);ctx.fillStyle='#bdbdbd';ctx.fillRect(0,0,w,h);
  for(let i=0;i<75;i++){const x=d()*w,y=d()*h,r=7+d()*46,f=ctx.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,'#323232b0');f.addColorStop(.5,'#4d4d4d88');f.addColorStop(1,'#55555500');ctx.fillStyle=f;ctx.save();ctx.translate(x,y);ctx.scale(1,.58+d()*.38);ctx.translate(-x,-y);ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();}
 },true);
 const floor=colored('medFloor',0xadbcc7,.77,.16);
 const floorFallback=()=>{floor.map=floorTex();floor.roughnessMap=floorRough();};
 if(photoKit)photoKit.bind(floor,'rubber',floorFallback);else floorFallback();
 const plaster=()=>canvas(512,512,(ctx,w,h)=>{
  const d=rand(913),id=ctx.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=(j*w+i)*4,a=Math.sin(i*.067+Math.sin(i*.11))*.5+Math.sin(i*.018+j*.017)*.3+Math.sin(j*.025)*.3;
   const n=134+a*11+d()*22-39*Math.pow(j/h,3)+11*Math.cos(i*.024+j*.027);
   id.data[k]=n*.96;id.data[k+1]=n;id.data[k+2]=n*1.015;id.data[k+3]=255;
  }
  ctx.putImageData(id,0,0);
  for(let i=0;i<170;i++){
   const x=d()*w,y=d()*h,s=d()*12;ctx.fillStyle=i%4?'#313d4520':'#b0c1c728';ctx.fillRect(x,y,1+d()*2,2+s);
  }
 });
 const wallMat=colored('medWallFacing',0xb7c4c9,.84,.025);
 const wallFallback=()=>{wallMat.map=plaster();};
 if(photoKit)photoKit.bind(wallMat,'plaster',wallFallback);else wallFallback();
 const foldedBlanket=use(mats.medBlanket.clone());
 if(photoKit){photoKit.bind(foldedBlanket,'linen');photoKit.bind(mats.medFabric,'linen');}
 const faces=use(new T.PlaneGeometry(1,1));
 const scopes=[1,2].map(n=>{
  const map=canvas(256,160,(c,w,h)=>{
   c.fillStyle='#081720';c.fillRect(0,0,w,h);c.fillStyle='#183644';c.fillRect(2,2,252,23);
   c.font='bold 14px monospace';c.fillStyle='#c9e6ef';c.fillText('PINK   OBS/'+String(n).padStart(2,'0'),8,18);
   for(let j=0;j<3;j++){
    const y=49+j*36;c.strokeStyle='#224253';c.lineWidth=1;
    for(let i=13;i<=175;i+=15){c.beginPath();c.moveTo(i,y-9);c.lineTo(i,y+10);c.stroke();}
    c.strokeStyle=['#7ddfc9','#65bdff','#f2ca84'][j];c.lineWidth=2;c.beginPath();c.moveTo(8,y);
    for(let i=8;i<181;i+=2){const u=(i+11*j+n*8)%42,k=u===14?-12:u===16?10:u===18?-5:Math.sin(i*(.12+j*.026))*2.5;c.lineTo(i,y+k);}
    c.stroke();c.fillStyle=c.strokeStyle;c.font='bold 21px monospace';c.fillText(['72','97','15'][j],198,y+7);
   }
   c.fillStyle='#577f8d';c.font='11px monospace';c.fillText('MÉMOIRE LOCALE  /  LECTURE',8,151);
  });
  return use(new T.MeshBasicMaterial({map}));
 });
 const glass=use(new T.MeshPhysicalMaterial({color:0x92beda,roughness:.22,metalness:.12,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}));
 function plane(mat,x,y,z,w,h,rx=0,ry=0){const o=mesh(faces,mat,x,y,z);o.rotation.set(rx,ry,0);o.scale.set(w,h,1);o.receiveShadow=true;return o;}
 function floorAt(x,z,w,d,y=12.067){plane(floor,x,y,z,w,d,-Math.PI/2);}
 function coldFixture(x,fixY,z,yaw,near=false,corridor=false){
  part('lensHousing','medGray',x,fixY,z,1,1,1,0,yaw,0);
  for(const s of [-1,1]){
   const u=x+Math.sin(yaw)*s*.100,v=z+Math.cos(yaw)*s*.100;
   inst('box',near?'medWarm':'medIvory',u,fixY-.079,v,1.81,.035,.092,0,yaw,0);
  }
  if(corridor)for(const s of [-1,1])bar('medChrome',[x+Math.cos(yaw)*s*.73,fixY+.074,z-Math.sin(yaw)*s*.73],[x+Math.cos(yaw)*s*.73,16.23,z-Math.sin(yaw)*s*.73],.053);
  const l=light(x,fixY-.24,z,near?0xffc397:0xbbe9ff,corridor?(near?63:69):121,10);
  l.localPriority=corridor?4.8:3.1;
 }
 function wall(p){
  if(!p.id.startsWith('medical-'))return false;
  const {x,z,y,w,d,h}=p,across=w>d,side=across?Math.sign(70-z):Math.sign(-45-x),yaw=across?(side>0?0:Math.PI):side*Math.PI/2;
  const f=(mat,u,yy,span,ht,off=.006)=>{
   const a=p.id===MEDICAL_WINDOW&&Math.abs(u)<4.03&&yy>1.38&&yy<3.48;
   if(a)return;
   plane(mat,across?x+u:x+side*(w*.5+off),y+yy,across?z+side*(d*.5+off):z+u,span,ht,0,yaw);
  };
  if(p.id===MEDICAL_WINDOW){
   b('concrete',x,y+.68,z,w,1.36,d);b('concrete',x,y+4.77,z,w,2.46,d);
   for(const s of [-1,1])b('concrete',x+s*5.15,y+2.42,z,1.71,2.13,d);
   b('medGray',x,y+1.40,z+.15,8.52,.118,.251);
   b('medGray',x,y+3.46,z+.15,8.52,.095,.253);
   for(let j=0;j<=4;j++)b('medGray',x-4.25+j*2.125,y+2.43,z+.15,.086,2.09,.24);
   for(let j=0;j<4;j++)plane(glass,x-3.1875+j*2.125,y+2.43,z+.148,2.045,1.958);
   b('medChrome',x,y+1.352,z+.37,8.47,.074,.47);
   // Observation glazing is set above a shallow retractable storage bank.
   for(let j=0;j<4;j++){
    const xx=x-3.15+j*2.10;
    b('medLiner',xx,y+.687,z+.332,2.025,1.08,.109);
    for(const k of [-1,1]){
     b('medEnamel',xx+k*.50,y+.704,z+.399,.957,.873,.054);
     bar('medGray',[xx+k*.207,y+.83,z+.46],[xx+k*.207,y+1.02,z+.46],.014);
    }
   }
   for(const a of OBSERVATION_SHELL)b('concrete',a.x,a.y+a.h*.5,a.z,a.w,a.h,a.d);
   floorAt(x,54.47,8.13,3.38);
   b('medGray',x,y+.81,53.42,7.86,.13,.69);
   for(let j=0;j<4;j++){
    const xx=x-2.88+j*1.92;
    part('scope','medGray',xx,y+1.30,53.5);
    plane(scopes[j%2],xx,y+1.32,53.57,.458,.27);
    b('medEnamel',xx,y+.41,53.42,.51,.73,.60);
   }
   coldFixture(x-2.04,15.61,54.18,0);coldFixture(x+2.04,15.61,54.18,0);
  }else b('concrete',x,y+h*.5,z,w,h,d);
  // Individual concrete pours and vertically varied weathering, not a tiled wall stripe.
  const length=across?w:d;
  const cuts=p.id===MEDICAL_WINDOW?[-length*.5,-4.25,4.25,length*.5]:[-length*.5,-length/6,length/6,length*.5];
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],e=cuts[i],u=(a+e)/2,span=e-a-.05;
   if(p.id===MEDICAL_WINDOW&&i===2){f(wallMat,u,.68,span,1.36);f(wallMat,u,4.77,span,2.45);}
   else f(wallMat,u,3,span,5.98);
   if(p.id!==MEDICAL_WINDOW||i!==2)f(mats.medRose,u,1.52,span,.235,.014);
  }
  b('medLiner',x+(across?0:side*.31),y+.207,z+(across?side*.31:0),across?w:.10,.27,across?.10:d);
  return true;
 }
 function bed(p){
  const {x,z,y}=p,{back,side,cartX,cartZ,curtainZ}=bedsidePlan(p);
  const a=(m,xx,yy,zz,w,h,d)=>b(m,x+side*xx,y+yy,z+zz,w,h,d);
  const P=(u,v,k)=>[x+side*u,y+v,z+k];
  // Rolling chassis with separate real caster forks, hubs and retractable lifting struts.
  for(const dx of [-.84,.84])for(const dz of [-.316,.316]){
   inst('cyl','rubber',...P(dx,.109,dz),.108,.060,.108,Math.PI/2);
   inst('cyl','medChrome',...P(dx,.109,dz+.036),.050,.021,.050,Math.PI/2);
   a('medGray',dx,.225,dz,.076,.133,.085);
  }
  for(const s of [-1,1]){
   bar('medGray',P(-.87,.265,s*.30),P(.87,.265,s*.30),.068);
   bar('medChrome',P(-.62,.29,s*.24),P(.48,.775,s*.24),.036);
   bar('medGray',P(.67,.29,s*.24),P(-.41,.77,s*.24),.052);
   a('medRose',s*.69,.315,-.36,.137,.049,.097);
  }
  part('stretcherPan','medChrome',x,y+.799,z);
  part('mattress','medBlanket',x,y+.920,z);
  part('pillow','medEnamel',x-side*.686,y+1.045,z,1,1,1,0,0,side*.065);
  for(const s of [-1,1]){
   part('guard','medChrome',x,y+.912,z+s*.434);
   for(const t of [-1,1])a('medGray',t*.65,.914,s*.433,.068,.094,.069);
   part('endRail','medChrome',x+s*1.062,y+.815,z,1,1,1,0,Math.PI/2,0);
   part('endPanel','medEnamel',x+s*1.10,y+.953,z);
   for(const t of [-1,1])a(t>0?'medRose':'medGray',s*1.13,1.02,t*.23,.013,.047,.081);
  }
  // Folded blanket wraps down the exposed side, with a continuous notched hem.
  const g=use(new T.PlaneGeometry(.96,1.002,compact?9:16,9)),v=g.attributes.position;
  for(let i=0;i<v.count;i++){
   const u=v.getX(i),t=v.getY(i),drop=Math.max(0,Math.abs(t)-.355);
   v.setXYZ(i,u+.011*Math.sin(t*7),.997-drop*1.08+Math.sin(u*19+t*6)*(.007+drop*.08),t+Math.sign(t)*drop*.012);
  }
  g.computeVertexNormals();mesh(g,foldedBlanket,x+side*.31,y,z);
  // Width of the cart, and the low-height collision, match bedsidePlan.
  const C=(m,yy,w,h,d)=>b(m,cartX,y+yy,cartZ,w,h,d);
  C('medGray',.27,.55,.09,.506);C('medEnamel',.66,.541,.72,.504);
  for(const s of [-1,1])for(const t of [-1,1])
   inst('cyl','rubber',cartX+s*.209,y+.073,cartZ+t*.171,.073,.042,.073,Math.PI/2);
  part('cartTop','medChrome',cartX,y+1.048,cartZ);
  for(let j=0;j<3;j++){
   a('medLiner',-1.071,.482+j*.18,back*.91,.025,.166,.446);
   bar('medChrome',[cartX+side*.300,y+.503+j*.18,cartZ-.133],[cartX+side*.300,y+.503+j*.18,cartZ+.133],.012);
  }
  bar('medGray',[cartX,13.07,cartZ],[cartX,13.48,cartZ],.044);
  const yaw=side*Math.PI/2;
  part('scope','medGray',cartX,13.606,cartZ,1,1,1,0,yaw,0);
  plane(scopes[p.z<70?0:1],cartX+side*.067,13.622,cartZ,.459,.262,0,yaw);
  const lead=[[cartX-side*.056,13.46,cartZ],[cartX+side*.09,13.20,cartZ],[cartX+side*.21,12.92,cartZ-back*.142],[x-side*.73,12.887,z+back*.36],[x-side*.56,13.004,z+back*.27]];
  for(let j=1;j<lead.length;j++)bar('rubber',lead[j-1],lead[j],.0145);
  // Pleated geometry hangs from individual rollers under the roof, with irregular folds and hem.
  const start=x-1.48,len=p.z<70?2.91:2.55,top=15.71;
  b('medChrome',start+len*.5,top,curtainZ,len+.31,.064,.067);
  for(const q of [-1,1]){
   const xx=start+len*.5+q*1.05;
   bar('medGray',[xx,top,curtainZ],[xx,17.984,curtainZ],.026);
   b('medGray',xx,17.94,curtainZ,.19,.107,.136);
  }
  const n=compact?43:67,cur=use(new T.PlaneGeometry(len,2.87,n,6)),cv=cur.attributes.position;
  for(let i=0;i<cv.count;i++){
   const u=cv.getX(i),v=cv.getY(i),f=(v+1.435)/2.87,ph=u*(p.z<70?27.4:31.3)+.61*Math.sin(u*3.1)+(1-f)*.62;
   cv.setXYZ(i,u,v+.028*Math.cos(ph*.74)*(1-f),Math.sin(ph)*(.050+(1-f)*.047)+.025*Math.cos(u*6+v));
  }
  cur.computeVertexNormals();mesh(cur,mats.medFabric,start+len*.5,top-1.496,curtainZ);
  for(let j=0;j<=7;j++){
   const xx=start+(j+.1)*len/7.23;
   bar('medChrome',[xx,top-.074,curtainZ],[xx,top+.011,curtainZ],.013);
  }
  coldFixture(x,17.69,z-back*.49,0);
  for(const s of [-1,1])bar('medChrome',[x+s*.76,17.75,z-back*.49],[x+s*.76,18.015,z-back*.49],.041);
  return true;
 }
 function connector(){
  for(const p of MEDICAL_LINK)b('concrete',p.x,p.y+p.h*.5,p.z,p.w,p.h,p.d);
  for(const s of [-1,1]){
   const z=70+s*4.12;
   b('medLiner',-74.5,12.36,z,25.25,.53,.215);
   b('medRose',-74.5,13.53,z,25.25,.292,.064);
   for(const h of [15.22,15.42])bar('medChrome',[-87.07,h,z],[-61.94,h,z],.05);
   for(let j=0;j<5;j++){
    const x=-84.60+j*5.03;
    b('medGray',x,14.06,z,.27,3.99,.23);
    b('medChrome',x,12.23,z,.39,.45,.36);
    b('medGray',x,16.04,70,.292,.28,8.54);
    b('medGray',x+.49,14.95,z-s*.081,.46,.63,.24);
   }
  }
  for(let j=0;j<6;j++)coldFixture(-84.80+j*4.19,15.89,70,0,j===0,true);
 }
 function room(){
  technical.add('medical',{x:-45,z:70,w:34,d:28},{y:12.067,details:true,approach:{axis:'x',side:-1,centre:-45,width:3.3}});
  for(const z of [56.33,83.67])for(const x of [-59.34,-52.25,-37.72,-31.36]){
   // Clipped two-line service conduits run on concrete, not across the observation glass.
   if(z<70&&x>-40)continue;
   bar('medGray',[x,14.77,z],[x,17.98,z],.075);
   b('medChrome',x,15.15,z,.277,.399,.144);
   b('medGray',x,15.16,z+Math.sign(70-z)*.085,.207,.315,.052);
  }
  // Diagonal paint motif stays on concrete, off doors and eye-level displays.
  for(const zz of [56.34,83.66]){
   const dir=Math.sign(70-zz);
   const fitX=-57.22;
   b('medLiner',fitX,14.18,zz,3.54,.56,.154);
   b('medGray',fitX,14.49,zz+dir*.060,3.56,.075,.195);
   for(const i of [-1,0,1]){
    const x=fitX+i*1.03;
    b('medEnamel',x,14.18,zz+dir*.088,.481,.265,.083);
    for(const k of [-1,1]){
     const px=x+k*.127;
     inst('cyl',k<0?'medAid':'medRose',px,14.18,zz+dir*.146,.047,.044,.047,Math.PI/2);
    }
    const vertical=[x,14.47,zz+dir*.07],upper=[x,15.58,zz+dir*.07];
    bar('medGray',vertical,upper,.025);
   }
   b('medGray',fitX,15.66,zz+dir*.066,2.68,.169,.192);
   b('medAid',fitX,15.551,zz+dir*.114,2.49,.051,.114);
   const l=light(fitX,15.423,zz+dir*.32,0xc0e2f2,48,7.85);l.localPriority=1.6;
  }
  const geo=use(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute([-.68,0,0,.04,0,0,.70,.47,0,-.02,.47,0],3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
  for(const z of [56.318,83.682])for(const x of [-55.33,-54.39]){
   const panel=mesh(geo,mats.medRose,x,13.56,z);panel.scale.set(.74,.67,1);if(z>70)panel.rotation.y=Math.PI;
  }
  for(const x of [-54.8,-44.7,-35.1])coldFixture(x,17.71,70,0);
  for(const x of [-54.8,-44.7,-35.1])for(const s of [-1,1])bar('medGray',[x+s*.73,17.76,70],[x+s*.73,18.04,70],.043);
 }
 return {wall,bed,connector,room,dispose(){technical.dispose();for(const o of owned)o.dispose();}};
}
