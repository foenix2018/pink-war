import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {metricUvs} from './m19bis-front-materials.js';
import {SEPARATION as S, separationWalls, separationRearPanes} from './m18bis-layout.js';

// Volume pass: no relighting of the existing five rooms or campaign logic.
export async function buildSeparation18Bis(T,root,{compact}){
 const group=new T.Group();group.name='18 bis / laboratoire de séparation';root.add(group);
 const kit=new Assembly(),w=S.xRight-S.xLeft,x=(S.xRight+S.xLeft)/2,z=(S.zFront+S.zBack)/2,d=S.zFront-S.zBack;
 const std=(color,roughness=.76,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const m={wall:std(0x697077),tile:std(0x6f7478,.69),dark:std(0x232b34),steel:std(0x3c4650,.49,.5),body:std(0x969da0,.55,.3),
  black:std(0x111921),edge:std(0x546675,.47,.47),amber:std(0x9d7740,.7),violet:std(0x907ba6,.52,.35),
  brass:std(0x94784c,.57,.60),lined:std(0x83878b,.67,.24),screen:std(0x192631,.62),glass:new T.MeshStandardMaterial({color:0x9cb6c1,roughness:.29,metalness:.20,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false})};
 let transform=null;
 const put=(mat,g,at=null)=>{
  if(transform)at=at?transform.clone().multiply(at):transform;
  const uv=mat==='wall'||mat==='tile'?metricUvs(g,at,mat==='tile'?1.81:3.4):null;
  kit.add(uv??g,m[mat],uv?null:at,false);uv?.dispose();g.dispose();
 };
 const b=(mat,x,y,z,w,h,d,r=0,rx=0)=>put(mat,r&&!compact?bevelBox(w,h,d,Math.min(w,h,d,r*3)/3,1):new T.BoxGeometry(w,h,d),matrix([x,y,z],[rx,0,0]));
 const source=new T.TextureLoader();
 source.loadAsync('./assets/urban/concrete-neutral.webp').then(src=>{
  for(const [k,strength,base] of [['wall',.37,220],['tile',.24,222]]){
   const c=document.createElement('canvas');c.width=c.height=256;
   const ctx=c.getContext('2d');ctx.fillStyle='rgb('+base+','+base+','+base+')';ctx.fillRect(0,0,256,256);
   ctx.globalAlpha=strength;ctx.drawImage(src.image,0,0,256,256);
   const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   m[k].map=tex;m[k].needsUpdate=true;
  }
  src.dispose();
 }).catch(()=>{});
 const bar=(mat,start,end,r,r2=r,n=8)=>put(mat,limb(start,end,r,r2,n));
 const ring=(mat,cx,y,cz,r,thick)=>put(mat,new T.TorusGeometry(r,thick,6,40),matrix([cx,y,cz],[Math.PI/2,0,0]));
 b('wall',x,-.087,z,w+.14,.158,d+.16,.018);
 for(const p of separationWalls)b('wall',p.x,S.h/2,p.z,p.w,S.h,p.d,.015);
 b('wall',x,S.h+.055,z,w,.16,d);
 // Actual ceiling trays between the longer members; access hatches frame the large opening.
 for(let i=0;i<5;i++){
  const zz=S.zFront-1.28-i*3.23;
  for(const [xx,ww] of [[6.92,4.27],[11.68,3.98],[16.91,3.71]]){
   b('wall',xx,5.635,zz,ww,.106,2.57,.013);
   b('edge',xx,5.567,zz-1.195,ww+.075,.065,.114,.010);
   for(const sg of [-1,1]){
    const x0=xx+sg*(ww/2-.121);
    b('dark',x0,5.567,zz,.052,.049,2.41,.006);
   }
  }
 }
 for(const zz of [S.workshop.z+.97,S.workshop.z-3.10]){
  const xx=9.37;
  b('edge',xx,5.417,zz,.94,.096,.61,.015);
  b('dark',xx,5.358,zz,.77,.033,.46,.009);
  for(const sg of [-1,1])b('lined',xx+sg*.272,5.337,zz,.148,.026,.434,.007);
 }

 for(const side of [S.xLeft+.28,S.xRight-.28]){
  b('steel',side,.19,z,.14,.38,d-.17,.018);
  for(const yy of [4.71,4.92,5.12])bar('edge',[side,yy,S.zFront-.15],[side,yy,S.zBack+.16],.042);
 }
 for(let i=0;i<7;i++){
  const zz=S.zFront-1.10-i*3.52;
  b('steel',x,5.38,zz,w-.32,.42,.25,.022);
  for(const xx of [S.xLeft+.31,S.xRight-.31]){
   b('steel',xx,2.71,zz,.33,5.42,.34,.018);
   b('body',xx,.17,zz,.46,.34,.49,.02);
  }
  b('body',7.88,5.30,zz+.64,3.52,.083,.32,.014);
  b('body',13.39,5.30,zz+.64,2.71,.083,.32,.014);
 }
 // Cable ladders rest on steel hangers; the two equipment walls stay out of the walking lane.
 for(const xx of [7.03,12.41]){
  for(const off of [-.22,.22])bar('edge',[xx+off,5.08,S.zFront-.31],[xx+off,5.08,S.zBack+.44],.035);
  for(let i=0;i<20;i++){
   const zz=S.zFront-.56-i*1.17;
   b('steel',xx,5.061,zz,.52,.055,.078);
   if(i%4===0)for(const x of [xx-.20,xx+.20])bar('edge',[x,5.09,zz],[x,5.70,zz],.022);
  }
 }
 for(const zz of [-124.52,-129.54,-136.45]){
  const xx=S.xRight-.30;
  b('edge',xx,1.37,zz,.31,2.74,1.78,.036);
  for(const ofz of [-.41,.41]){
   const zp=zz+ofz;
   b('body',xx-.184,1.56,zp,.074,2.17,.799,.018);
   b('black',xx-.232,1.62,zp+.277,.034,.23,.036);
   b('screen',xx-.234,2.31,zp,.038,.27,.39,.009);
   for(let j=0;j<4;j++)b('dark',xx-.234,.58+j*.071,zp,.031,.023,.47);
  }
  bar('edge',[xx,2.64,zz],[xx,5.04,zz],.065);
 }
 // Service spine, with three independent ducts over the preparation bay.
 for(const xx of [5.26,8.29,11.01]){
  const z0=S.workshop.z-.134,z1=S.zBack+.44;
  b('edge',xx,5.17,(z0+z1)/2,.47,.23,z0-z1,.022);
  for(let i=0;i<8;i++){
   const zz=z0-.86-i*1.52;
   b('steel',xx,5.17,zz,.52,.264,.098,.013);
   for(const sg of [-1,1])bar('edge',[xx+sg*.23,5.29,zz],[xx+sg*.23,5.65,zz],.025);
  }
  for(const zz of [z0-2.1,z0-7.9]){
   b('steel',xx,5.016,zz,.36,.069,.71,.009);
   for(let j=0;j<7;j++)b('black',xx,4.981,zz+(j-3)*.089,.284,.013,.028);
  }
 }
 // Partition and short annex form a second depth plane behind the open bay.
 m.partition=m.glass.clone();m.partition.opacity=.19;
 const bay=S.rearBay,cz=bay.z;
 for(const p of separationRearPanes){
  const n=Math.max(1,Math.ceil(p.w/1.26)),step=p.w/n;
  b('edge',p.x,.29,cz,p.w,.58,.161,.014);
  for(let i=0;i<n;i++){
   const xx=p.x-p.w*.5+(i+.50)*step;
   b('partition',xx,1.91,cz,step-.076,2.52,.022);
   b('steel',xx-step/2+.033,1.96,cz,.075,2.82,.16,.012);
  }
  b('steel',p.x,3.22,cz,p.w,.14,.193,.018);
  b('wall',p.x,4.52,cz,p.w,2.45,.181);
 }
 for(const s of [-1,1]){
  const xx=bay.x+s*bay.w*.5;
  b('steel',xx,1.58,cz,.115,3.16,.22,.015);
  b('edge',xx+s*.102,1.61,cz-.105,.085,3.21,.074,.009);
  b('dark',xx+s*.115,1.14,cz+.016,.052,.23,.053,.008);
 }
 b('steel',bay.x,3.21,cz,bay.w+.12,.19,.23,.018);
 b('wall',bay.x,4.53,cz,bay.w,2.39,.18);
 b('body',bay.x,.002,cz,bay.w,.006,.31,.007);
 const storage=S.rearCabinet,count=5,span=storage.w/count;
 for(let i=0;i<count;i++){
  const xx=storage.x-storage.w/2+(i+.5)*span;
  b('steel',xx,1.12,storage.z,span-.014,2.24,storage.d,.019);
  b(i%2?'body':'edge',xx,1.40,storage.z+storage.d/2+.022,span-.081,1.47,.049,.008);
  b('body',xx,.49,storage.z+storage.d/2+.022,span-.084,.327,.049,.008);
  b('dark',xx+span*.23,1.14,storage.z+storage.d/2+.055,.053,.196,.03,.006);
  for(const yy of [.27,.39])b('dark',xx,yy,storage.z+storage.d/2+.055,span*.55,.029,.03,.006);
 }
 // Controlled storage: shelves and specimen transport cases behind the glass.
 for(let i=0;i<5;i++){
  const xx=storage.x-storage.w/2+(i+.50)*span,z=storage.z+storage.d/2+.088;
  b('steel',xx,2.28,z-.075,span-.075,.050,.38,.012);
  for(const off of [-.21,.19]){
   b(i%2?'body':'edge',xx+off,2.394,z-.05,.26,.18,.26,.022);
   b('steel',xx+off,2.394,z+.086,.081,.046,.017,.007);
  }
  for(const y of [.76,1.93])b('lined',xx,y,z,.45,.024,.016,.005);
 }
 // Far wall is laid out as a glazed sample area and a row of safe counter instruments.
 for(let i=0;i<4;i++){
  const xx=storage.x-storage.w/2+(i+.67)*span,z=storage.z+storage.d/2-.195;
  b('edge',xx,2.573,z,.71,.24,.247,.014);
  for(const yy of [2.499,2.637])b('lined',xx,yy,z+.136,.635,.033,.036,.006);
  for(let j=0;j<3;j++){
   const x=xx+(j-1)*.177;
   b('dark',x,2.566,z+.129,.140,.113,.020,.006);
   b(j===2?'brass':'screen',x,2.566,z+.143,.091,.064,.016,.005);
  }
  bar('steel',[xx,2.686,z],[xx,3.37,z],.026,.028,8);
 }
 // Preparation compartment: distinct low ceiling underneath the tall service hall.
 const fit=S.workshop,cy=S.workshopCeiling,ww=fit.xRight-S.xLeft;
 for(let j=0;j<7;j++){
  const dz=(fit.z-S.zBack)/7,zz=fit.z-(j+.50)*dz;
  for(let i=0;i<4;i++){
   const dx=ww/4,xx=S.xLeft+(i+.50)*dx;
   b('body',xx,cy+.071,zz,dx-.035,.121,dz-.023);
   b('edge',xx,cy+.004,zz+dz/2-.022,dx-.008,.034,.062);
   if(i%2===0&&j<5){
    b('lined',xx,cy-.025,zz-.11,dx-.50,.060,.219);
    for(const oo of [-.072,.072])b('body',xx,cy-.056,zz-.11+oo,dx-.55,.011,.032);
   }
  }
  for(const x of [S.xLeft+.18,fit.xRight-.18]){
   b('steel',x,cy-.13,zz,.24,.21,dz-.018);
   for(const zOff of [-dz*.29,dz*.28]){
    b('edge',x,cy-.25,zz+zOff,.16,.069,.31);
    for(let k=0;k<4;k++)b('dark',x,cy-.292,zz+zOff+(k-1.5)*.064,.126,.013,.028);
   }
  }
 }
 // Bio-preparation cabinet and sample hatches at the right edge of the working bay.
 const h=S.prepIsland;
 b('body',h.x,.535,h.z,h.w,.98,h.d,.041);
 b('edge',h.x,1.043,h.z,h.w+.07,.105,h.d+.025,.018);
 b('steel',h.x,1.487,h.z+.71,h.w,.803,.307,.022);
 b('steel',h.x,1.487,h.z-.71,h.w,.803,.307,.022);
 b('body',h.x,1.93,h.z,h.w, .105,h.d,.030);
 b('lined',h.x-.443,1.91,h.z,.075,.161,h.d-.248,.016);
 b('partition',h.x-.476,1.57,h.z,.022,.519,h.d-.415);
 b('edge',h.x-.484,1.299,h.z,.060,.058,h.d-.553,.012);
 for(let i=0;i<3;i++){
  const zz=h.z+(i-1)*.471;
  b('edge',h.x-.451,.632,zz,.071,.386,.402,.015);
  b('lined',h.x-.495,.711,zz,.028,.039,.159,.006);
 }
 for(let i=0;i<3;i++){
  const zz=h.z+(i-1)*.29;
  b('steel',h.x+.08,1.114,zz,.33,.041,.203,.010);
  bar('body',[h.x+.07,1.133,zz],[h.x+.07,1.30,zz],.045,.045,10);
  bar('edge',[h.x+.07,1.285,zz],[h.x+.07,1.325,zz],.052,.052,10);
 }
 for(const zz of [h.z-.44,h.z+.44]){
  bar('edge',[h.x+.28,1.964,zz],[h.x+.28,3.54,zz],.050,.048,8);
  bar('brass',[h.x+.28,3.54,zz],[fit.xRight-.12,3.59,zz],.037,.035,8);
 }
 // The raised leaf parks above the portal. The continuous footing below is open
 // and the shaft can be reached without unloading or changing camera.
 const end=S.rearAccess;
 b('dark',end.x,4.34,end.z+.183,end.w,2.38,.20,.030);
 b('steel',end.x,4.35,end.z+.303,end.w-.197,2.24,.11,.016);
 b('wall',end.x,(S.h+end.h)/2,S.zBack,end.w,S.h-end.h,.31);
 for(const side of [-1,1]){
  const x=end.x+side*(end.w*.5+.092);
  b('edge',x,end.h*.5,end.z+.238,.174,end.h+.012,.27,.026);
  b('lined',x,end.h*.50,end.z+.376,.071,end.h-.104,.039,.010);
  b('dark',end.x+side*.21,4.16,end.z+.371,.164,.123,.064,.012);
  b('lined',end.x+side*.21,4.185,end.z+.408,.108,.023,.027,.005);
 }
 b('edge',end.x,end.h+.029,end.z+.251,end.w+.35,.174,.329,.024);
 b('dark',end.x+.47,end.h-.082,end.z+.388,.397,.065,.016,.006);
 b('amber',end.x+.61,end.h-.08,end.z+.405,.045,.040,.026,.004);
 b('lined',end.x,.005,end.z+.46,end.w+.07,.007,.53,.012);
 for(let i=0;i<5;i++)b('black',end.x,.010,end.z+.257+i*.091,end.w-.097,.003,.026);
 // Labels, handles and dividers turn the secondary bay into a sample store.
 const sw=S.sampleWall;
 b('steel',sw.x,1.12,sw.z,sw.w,2.24,sw.d,.026);
 for(let i=0;i<5;i++){
  const z=sw.z+(i-2)*.538;
  b(i%2?'body':'edge',sw.x+.354,1.48,z,.055,1.348,.485,.014);
  b('dark',sw.x+.386,1.49,z+.126,.024,.20,.052,.008);
  b('lined',sw.x+.384,1.83,z,.020,.071,.286,.006);
  b('body',sw.x+.354,.499,z,.053,.364,.488,.013);
  for(const yy of [.40,.47])b('black',sw.x+.384,yy,z,.028,.017,.308,.005);
 }
 b('edge',sw.x,.133,sw.z,sw.w+.052,.182,sw.d+.038,.012);
 bar('brass',[sw.x,2.10,sw.z+.85],[sw.x,3.54,sw.z+.85],.042,.042,8);
 bar('brass',[sw.x,3.54,sw.z+.85],[end.x-.491,3.59,end.z+.55],.040,.038,8);
 // Deep bench returns: service rail, hose clips and back-mounted modules rather
 // than unsupported boxes. All fittings stay against the existing workshop wall.
 const wxSlot=S.xLeft+.295, zNear=S.workshop.z-2.02,zFar=S.rearBay.z+.56;
 for(const yy of [1.73,2.88])bar('edge',[wxSlot,yy,zNear],[wxSlot,yy,zFar],.047,.047,8);
 for(let i=0;i<5;i++){
  const zz=zNear-(i+.55)*(zNear-zFar)/5;
  b('edge',wxSlot,2.37,zz,.21,.56,.63,.020);
  b('body',wxSlot+.121,2.37,zz,.052,.47,.544,.010);
  b('screen',wxSlot+.154,2.409,zz,.028,.157,.296,.006);
  for(const zOff of [-.209,.209])b('lined',wxSlot+.147,2.22,zz+zOff,.035,.092,.069,.007);
  bar('steel',[wxSlot,2.62,zz],[wxSlot,2.90,zz],.034,.032,8);
  bar('brass',[wxSlot+.035,2.09,zz],[wxSlot+.035,1.67,zz],.025,.025,7);
 }
 for(const zz of [zNear+.12,zFar-.18]){
  b('steel',wxSlot,2.31,zz,.306,1.50,.109,.019);
  bar('edge',[wxSlot,2.98,zz],[wxSlot,3.54,zz],.049,.045,8);
 }
 // Measured mechanical wall zones have attached conduit and service panels.
 const rear= S.zBack+.18;
 for(const yy of [2.67,2.80,3.02])bar('edge',[S.xLeft+.29,yy,rear],[11.52,yy,rear],.033);
 for(const xx of [4.67,7.92,10.22]){
  b('edge',xx,3.43,rear,.20,.63,.18,.015);
  bar('steel',[xx,3.59,rear],[xx,5.08,rear],.042);
 }
 // Secondary linings and boxed pilasters on the workshop wall give depth at the main opening.
 for(const side of [S.xLeft+.054,S.workshop.xRight-.121]){
  for(let i=0;i<6;i++){
   const zz=S.workshop.z-1.10-i*1.72;
   b('lined',side,2.22,zz,.059,3.99,1.68,.016);
   b('edge',side+Math.sign(8-side)*.036,1.08,zz,.092,.147,1.68,.012);
   b('dark',side+Math.sign(8-side)*.035,4.27,zz,.032,.087,1.69,.004);
   b('edge',side,2.28,zz-.842,.14,4.02,.105,.012);
  }
 }
 b('edge',8.01,4.63,S.workshop.z-2.27,5.86,.125,1.23,.019);
 for(let i=0;i<7;i++)b('dark',8.01,4.557,S.workshop.z-1.82-i*.131,5.73,.024,.049,.006);
 // Remove the industrial-room void seen above the inner opening: cross braces
 // and continuous lateral box beams tie the partition into the tall hall frame.
 for(const side of [S.xLeft+.24,S.xRight-.25]){
  b('edge',side,5.08,z,.27,.216,d-.64,.014);
  for(let i=0;i<7;i++){
   const zz=S.zFront-1.10-i*3.52;
   const sg=Math.sign(x-side);
   bar('steel',[side,4.82,zz],[side+sg*.78,5.30,zz],.038,.040,7);
   b('steel',side+sg*.14,4.93,zz,.19,.27,.22,.013);
  }
 }
 for(const zz of [S.workshop.z+.96,S.workshop.z-4.9]){
  b('steel',x,5.33,zz,w-.55,.16,.31,.013);
  b('edge',x,5.223,zz,w-.63,.069,.389,.012);
  for(let i=0;i<5;i++){
   const xx=S.xLeft+.63+i*2.88;
   b('body',xx,5.19,zz,.185,.049,.18,.012);
   for(const sg of [-1,1])bar('brass',[xx+sg*.043,5.144,zz],[xx+sg*.043,5.180,zz],.018,.021,6);
  }
 }
 // Recessed electrical distribution on the left of the laboratory threshold.
 const wx=S.xLeft+.30,wz=S.workshop.z+.52;
 b('edge',wx,1.34,wz,.36,2.50,.90,.031);
 b('body',wx+.206,1.64,wz,.090,1.25,.84,.014);
 b('black',wx+.259,1.91,wz,.022,.371,.594,.009);
 b('screen',wx+.276,1.942,wz,.012,.27,.48);
 for(let i=0;i<3;i++)b(i===0?'amber':'edge',wx+.266,1.61,wz-.17+i*.15,.034,.064,.073,.009);
 for(const zOff of [-.24,.24]){
  bar('edge',[wx,2.56,wz+zOff],[wx,5.02,wz+zOff],.046);
  b('steel',wx,3.98,wz+zOff,.16,.11,.21,.014);
 }
 // Repeated upright casework carries separate mechanical layers on the two sides.
 for(const xSide of [S.xLeft+.155,S.xRight-.155]){
  const inward=Math.sign(x-xSide);
  for(let i=0;i<5;i++){
   const zz=S.zFront-1.42-i*2.88;
   b('edge',xSide+inward*.042,2.34,zz,.128,.16,2.67,.008);
   b('steel',xSide+inward*.077,2.29,zz,.08,.04,2.52,.005);
   for(const zOff of [-1.25,1.25])b('lined',xSide+inward*.067,2.36,zz+zOff,.137,.199,.092,.008);
  }
 }
 // Layered overhead service deck: carries the ducts, buried conduit and removable grilles.
 for(const side of [5.92,10.32,14.54,17.90]){
  const front=S.zFront-.28,back=S.zBack+.48,len=front-back;
  for(const off of [-.26,.26])bar('edge',[side+off,5.50,front],[side+off,5.50,back],.037,.037,6);
  for(let i=0;i<15;i++){
   const zz=front-(i+.55)*len/15;
   b('steel',side,5.464,zz,.57,.063,.078);
   if(i%3===0)for(const sg of [-1,1])bar('steel',[side+sg*.21,5.49,zz],[side+sg*.21,5.69,zz],.018,.018,6);
  }
  for(const off of [-.115,0,.115])bar(off===0?'brass':'dark',[side+off,5.511,front],[side+off,5.511,back],.016,.016,6);
 }
 for(const zz of [S.workshop.z+.97,S.workshop.z-3.60,S.workshop.z-7.63]){
  const xx=8.24;
  b('edge',xx,5.403,zz,1.30,.079,.88,.015);
  b('black',xx,5.351,zz,1.15,.058,.72,.01);
  for(let i=0;i<10;i++)b('lined',xx,5.316,zz+(i-4.5)*.064,1.079,.024,.027,.005);
 }
 // Vertical pipe risers, flanges and support clamps make both reveals read as structure.
 const fl=S.workshop,face=fl.z+.285;
 for(const [x,turn] of [[4.47,.66],[10.61,-.39],[11.52,.47]]){
  for(const side of [-1,1]){
   const xx=x+side*.073;
   bar('steel',[xx,.40,face],[xx,4.92,face],.049,.049,8);
   bar('brass',[xx,4.92,face],[xx+turn,5.10,face-.042],.043,.041,8);
   for(const y of [.51,2.52,4.69]){
    bar('edge',[xx,y-.043,face],[xx,y+.043,face],.066,.066,8);
    b('steel',xx,y,face-.066,.16,.13,.117,.012);
   }
  }
  b('dark',x,1.30,face,.236,.51,.155,.014);
  b('body',x,1.34,face+.089,.19,.276,.033,.007);
 }
 for(const [n,p] of S.bayServices.entries()){
  const x=p.x,z=p.z;
  b('steel',x,1.18,z,p.w,2.36,p.d,.033);
  for(const side of [-1,1])b('lined',x+side*(p.w/2-.078),1.53,z+.17,.122,.94,p.d-.14,.015);
  b('dark',x,1.69,z+p.d/2+.033,p.w-.15,.631,.072,.018);
  b('screen',x,1.79,z+p.d/2+.073,p.w-.208,.307,.022,.006);
  for(let row=0;row<4;row++)b('black',x,.57+row*.069,z+p.d/2+.085,p.w-.20,.022,.034,.005);
  for(const sg of [-1,1]){
   const xx=x+sg*.126;
   bar('brass',[xx,2.33,z],[xx,4.64,z],.037,.037,8);
   bar('steel',[xx,4.64,z],[xx+sg*.12,5.31,z+.19],.034,.029,8);
  }
  if(n===0){
   for(const off of [-.16,0,.16])b('amber',x+off,1.46,z+p.d/2+.084,.038,.052,.022,.006);
   for(let j=0;j<2;j++){
    const y=2.49+j*.225, dd=p.d-.118-j*.06;
    b('dark',x,y,z,p.w-.078-j*.045,.223,dd,.018);
    b('edge',x,y,z+dd/2+.016,p.w-.123-j*.04,.156,.036,.008);
    for(const sg of [-1,1])b('steel',x+sg*.21,y,z+dd/2+.047,.10,.043,.041,.005);
   }
  }
 }
 // Measured frame around the actual room opening; no collision sheet across it.
 const shop=S.workshop,fx=shop.x,zz=shop.z;
 for(const side of [-1,1]){
  const xx=fx+side*shop.w/2;
  b('dark',xx,1.72,zz+.085,.22,3.44,.45,.027);
  b('steel',xx,1.69,zz+.292,.086,3.26,.105,.015);
  b('edge',xx,2.88,zz+.373,.142,.69,.085,.011);
  for(const yy of [.37,1.82,2.71])b('body',xx,yy,zz+.397,.071,.043,.033,.005);
  b('steel',xx,1.29,zz-.445,.145,2.57,.14,.014);
  b('amber',xx,1.035,zz+.352,.043,.66,.016);
 }
 b('dark',fx,3.49,zz+.085,shop.w+.27,.32,.46,.018);
 b('steel',fx,3.65,zz+.137,shop.w+.24,.11,.52,.012);
 // Industrial reveal with a visible return and door pocket, not a floating frame.
 for(const sg of [-1,1]){
  const x=fx+sg*(shop.w/2+.116);
  b('edge',x,1.66,zz-.276,.089,3.28,.45,.013);
  b('black',x,1.66,zz-.055,.051,3.12,.043,.005);
  b('lined',x,1.66,zz-.527,.110,3.3,.066,.007);
 }
 b('edge',fx,3.49,zz-.327,shop.w+.165,.179,.49,.013);
 b('dark',fx,3.292,zz-.207,shop.w-.114,.051,.186,.007);
 for(const sg of [-1,1])b('lined',fx+sg*(shop.w/2+.16),.14,zz-.14,.22,.266,.44,.026);
 b('steel',fx,.004,zz+.013,shop.w-.018,.008,S.sillDepth,.004);
 for(const oz of [-.135,-.084,-.033,.018,.069,.120])b('edge',fx,.010,zz+oz,shop.w-.062,.005,.014);
 b('wall',fx,(S.h+3.65)/2,zz,shop.w,S.h-3.65,.22);
 // A segmented metal fascia takes the painted lettering on the main row.
 for(let j=0;j<5;j++){
  const ww=shop.w/5;
  b('wall',fx+(j-2)*ww,4.36,zz+.107,ww-.015,1.16,.031,.006);
  for(const yy of [3.83,4.87])b('edge',fx+(j-2)*ww,yy,zz+.131,ww-.055,.032,.011);
 }
 b('body',fx,3.347,zz-.026,shop.w-.28,.052,.17,.011);
 b('black',fx+shop.w/2-.44,3.51,zz+.335,.48,.12,.02,.004);
 b('amber',fx+shop.w/2-.32,3.51,zz+.349,.081,.079,.014);
 // Continuous safety border with alternating hard-wear gaps at the door.
 for(const zOff of [.65,1.30]){
  const ww=(shop.w+.44)/12;
  for(let i=0;i<12;i+=2)b('amber',fx+(i-5.0)*ww,.004,zz+zOff,ww*1.52,.006,.064);
 }
 for(const sx of [-1,1]){
  const ex=fx+sx*(shop.w*.5+.22);
  for(const zOff of [.18,.47,.86,1.19])b('amber',ex,.004,zz+zOff,.064,.006,.202);
 }
 for(let i=0;i<4;i++)b('amber',11.16+i*.36,.005,-129.77,.25,.006,.086);

 b('amber',fx,.004,zz+.69,shop.w,.007,.075);
 const c=S.core,glassR=c.r-.085,dr=c.r-2.61,capY=c.glassTop;
 // Curved pressure shell with a continuous rubber seal and bolted radial shoes.
 for(const [y,r1,r2,h] of [[.13,2.60,2.60,.26],[.32,2.52,2.59,.18],[.46,2.54,2.45,.09],[capY,2.59,2.45,.17],[5.43,2.42,2.38,.16],[5.57,2.22,2.22,.13]]){
  put('steel',new T.CylinderGeometry(r1+dr,r2+dr,h,48),matrix([c.x,y,c.z]));
 }
 put('glass',new T.CylinderGeometry(glassR,glassR,capY-.55,48,1,true),matrix([c.x,(capY+.45)*.5,c.z]));
 for(let i=0;i<12;i++){
  const a=i/12*Math.PI*2, sx=Math.sin(a),sz=Math.cos(a);
  const x=c.x+sx*(2.554+dr),z=c.z+sz*(2.554+dr);
  bar('edge',[x,.49,z],[x,capY-.045,z],.045,.049,8);
  bar('dark',[c.x+sx*(2.501+dr),.54,c.z+sz*(2.501+dr)],[c.x+sx*(2.501+dr),capY-.095,c.z+sz*(2.501+dr)],.024,.024,6);
  for(const yy of [.40,capY+.021]){
   const xx=c.x+sx*(2.486+dr),zz=c.z+sz*(2.486+dr);
   b('steel',xx,yy,zz,.136,.152,.135,.014);
   bar('body',[xx+sx*.074,yy,zz+sz*.074],[xx+sx*.091,yy,zz+sz*.091],.026,.028,6);
  }
  if(i%3===0)bar('edge',[c.x+sx*(2.13+dr),5.41,c.z+sz*(2.13+dr)],[c.x+sx*(1.98+dr),5.64,c.z+sz*(1.98+dr)],.063,.055,8);
 }
 for(const y of [.49,1.34,capY-.053])ring('steel',c.x,y,c.z,2.54+dr,.050);
 for(const y of [.56,capY-.114])ring('dark',c.x,y,c.z,2.51+dr,.028);
 for(const angle of [1.50,2.03,2.55,3.10]){
  const x=c.x+Math.sin(angle)*(glassR-.20),z=c.z+Math.cos(angle)*(glassR-.20);
  b('edge',x,.255,z,.24,.37,.31,.024);
  bar('brass',[x,.44,z],[x,1.15,z],.057,.042,8);
  bar('steel',[x,1.15,z],[c.x+Math.sin(angle)*1.94,1.30,c.z+Math.cos(angle)*1.94],.043,.043,8);
  bar('edge',[x,capY-.30,z],[x,capY+.04,z],.053,.052,8);
 }

 // Suspended neural model: the harness pinches into a narrow waist between two nested couplers.
 const nx=c.x+c.model.dx,nz=c.z+c.model.dz;
 // The upper flange bears on actual suspended supports up to the ceiling.
 for(let i=0;i<8;i++){
  const a=i/8*Math.PI*2;
  const x=c.x+Math.sin(a)*(2.18+dr),z=c.z+Math.cos(a)*(2.18+dr);
  b('edge',x,5.668,z,.339,.154,.288,.021);
  bar('steel',[x,5.44,z],[x,5.65,z],.081,.059,10);
  bar('lined',[x,5.57,z],[x,5.66,z],.097,.097,8);
 }
 for(const zz of [nz-.73,nz+.49])
  bar('edge',[c.x-1.11,5.59,zz],[c.x+1.66,5.59,zz],.065,.065,8);
 for(const [y,r,t] of [[1.63,1.13,.052],[1.78,1.30,.079],[1.91,1.13,.037],[4.87,1.15,.049],[5.00,c.model.r,.072],[c.model.top,1.38,.041]]){
  ring(y===1.78||y===5.00?'steel':'violet',nx,y,nz,r,t);
 }
 for(const [y,r,h] of [[1.58,1.10,.10],[1.78,.29,.12],[3.38,.30,.27],[5.13,.77,.13]]){
  put('edge',new T.CylinderGeometry(r*.89,r,h,32),matrix([nx,y,nz]));
 }
 bar('black',[nx,.40,nz],[nx,1.62,nz],.34,.22,16);
 bar('black',[nx,5.12,nz],[nx,5.40,nz],.28,.34,16);
 const profile=[[1.86,1.13],[2.22,.84],[2.70,.43],[3.13,.32],[3.48,.37],[3.89,.49],[4.51,.88],[4.98,1.34]];
 for(let i=0;i<12;i++){
  const a=i/12*Math.PI*2;
  const knots=profile.map(([y,r],j)=>new T.Vector3(nx+Math.cos(a+j*.135)*r,y,nz+Math.sin(a+j*.135)*r));
  const path=new T.CatmullRomCurve3(knots);
  put('violet',new T.TubeGeometry(path,compact?15:24,i%4===0?.033:.022,6,false));
  for(const p of [knots[0],knots.at(-1)])bar('body',[p.x,p.y-.046,p.z],[p.x,p.y+.043,p.z],.046,.034,8);
  if(i%2===0){
   const x=nx+Math.cos(a)*1.13,z=nz+Math.sin(a)*1.13;
   bar('steel',[x,.55,z],[x,1.66,z],.037,.033,6);
  }
 }
 for(const [yy,r] of [[2.91,.365],[3.36,.365],[4.32,.68]])ring('violet',nx,yy,nz,r,.020);
 // Label follows the true curvature; no floating plaque in front of the glass.
 const mark=document.createElement('canvas');mark.width=256;mark.height=100;
 const mc=mark.getContext('2d');mc.fillStyle='#ced9df';mc.font='bold 34px sans-serif';
 mc.fillText('MODÈLE',12,42);mc.fillText('NEURAL',12,82);
 const decal=new T.CanvasTexture(mark);decal.colorSpace=T.SRGBColorSpace;
 const decalGeo=new T.PlaneGeometry(.86,.41,12,1),verts=decalGeo.attributes.position;
 const theta=-.91;
 for(let i=0;i<verts.count;i++){
  const a=theta+verts.getX(i)/(glassR+.020);
  verts.setXYZ(i,c.x+Math.sin(a)*(glassR+.020),3.37+verts.getY(i),c.z+Math.cos(a)*(glassR+.020));
 }
 decalGeo.computeBoundingSphere();
 const stenc=new T.Mesh(decalGeo,new T.MeshBasicMaterial({map:decal,transparent:true,side:T.DoubleSide,depthWrite:false}));
 stenc.renderOrder=2;group.add(stenc);
 // Real work surfaces stand on frames and leave the measured aisles open.
 for(const [index,p] of S.tables.entries()){
  b('body',p.x,.94,p.z,p.w,.089,p.d,.017);
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const xx=p.x+sx*(p.w/2-.078),zp=p.z+sz*(p.d/2-.079);
   b('steel',xx,.44,zp,.076,.88,.076);
  }
  b('steel',p.x,.232,p.z,p.w-.15,.065,p.d-.15);
  if(index===4){
   // The reference island is a closed two-pedestal cabinet, not an empty table.
   for(const [side,width] of [[-1,.70],[1,.59]]){
    const xx=p.x+side*.48,face=p.z+p.d/2-.022;
    b('body',xx,.453,p.z,width,.765,p.d-.06,.026);
    b('steel',xx,.092,p.z,width-.055,.121,p.d-.085,.013);
    for(let i=0;i<3;i++){
     const y=.26+i*.222;
     b('lined',xx,y,face,width-.042,.198,.039,.009);
     b('edge',xx,y+.059,face+.023,.197,.028,.021,.005);
     b('dark',xx+width*.29,y+.067,face+.025,.045,.023,.012);
    }
    for(const zOff of [-.24,.24])b('edge',xx+side*(width/2-.017),.51,p.z+zOff,.024,.591,.025,.005);
   }
   b('steel',p.x,.825,p.z,1.665,.081,p.d-.10,.016);
   b('lined',p.x,.963,p.z-.37,p.w-.053,.041,.09,.010);
   continue;
  } // the Blender optics assembly occupies this worktop

  // Each laboratory bench has a distinct function and footprint.
  if(index===0){
   const z=p.z+.92,xx=p.x+.13;
   b('body',xx,.984,z,.47,.091,1.39,.018);
   for(const sg of [-1,1]){
    const zz=z+sg*.52;
    bar('steel',[xx,1.00,zz],[xx,1.90,zz],.031,.031,8);
    b('steel',xx,1.91,zz,.27,.12,.17,.018);
   }
   bar('lined',[xx,1.91,z-.57],[xx,1.91,z+.57],.075,.075,8);
   for(const off of [-.32,-.05,.26]){
    const zz=z+off;
    b('edge',xx,1.72,zz,.26,.23,.22,.025);
    bar('brass',[xx,1.66,zz],[xx,1.43,zz],.029,.025,9);
    bar('steel',[xx,1.46,zz],[xx,1.39,zz],.044,.049,9);
   }
  }else if(index===1){
   const x=p.x+.49,z=p.z-.16;
   b('body',x,1.098,z,1.09,.308,.50,.032);
   b('dark',x,1.12,z+.261,.87,.21,.036,.012);
   for(const sg of [-1,1]){
    const xx=x+sg*.29;
    b('steel',xx,1.12,z+.278,.34,.163,.049,.008);
    b('screen',xx,1.132,z+.308,.24,.086,.009,.005);
    b('edge',xx,1.072,z+.309,.173,.027,.012,.004);
   }
   for(let i=0;i<5;i++)b('black',x+(i-2)*.034,1.13,z+.285,.012,.070,.013);
  }else if(index===2){
   const zz=p.z+.65;
   b('body',p.x,1.24,zz,.67,.566,.89,.036);
   b('edge',p.x,1.25,zz+.454,.60,.485,.053,.019);
   b('screen',p.x-.085,1.30,zz+.488,.282,.242,.029,.008);
   for(const off of [-.22,-.15,-.08])b('black',p.x+.207,1.42+off,zz+.489,.049,.025,.02);
   b('lined',p.x,1.47,zz+.486,.31,.025,.022,.005);
  }else if(index===3){
   const zz=p.z-.16;
   b('steel',p.x,1.014,zz,.97,.061,.55,.013);
   for(let j=0;j<6;j++){
    const x=p.x+(j-2.5)*.136;
    bar('body',[x,1.052,zz],[x,1.232,zz],.042,.042,10);
    bar('edge',[x,1.222,zz],[x,1.272,zz],.049,.049,10);
   }
  }
  if(index===1||index===3){
   const xx=p.x-.28;
   b('body',xx,.47,p.z-.14,.61,.66,.57,.027);
   for(let i=0;i<3;i++){
    const yy=.26+i*.194;
    b('edge',xx,yy,p.z+.156,.58,.161,.064,.013);
    b('steel',xx,yy+.045,p.z+.205,.217,.024,.044,.006);
   }
  }
  for(const [xx,zz] of [[p.x-.27,p.z-.41],[p.x+.27,p.z+.41]]){
   b('steel',xx,1.006,zz,.23,.051,.23,.012);
   bar('body',[xx,1.028,zz],[xx,1.37,zz],.077,.077);
   bar('edge',[xx,1.37,zz],[xx,1.42,zz],.081,.058);
  }
  for(const zz of [p.z-p.d*.24,p.z+p.d*.24]){
   b('edge',p.x,1.07,zz,.35,.17,.48,.019);
   b('screen',p.x,1.25,zz-.101,.32,.30,.038,.009,-.15);
  }
 }
 const q=S.console;
 const rotate=new T.Matrix4().makeRotationY(q.yaw);
 const pivot=new T.Vector3(q.x,0,q.z);
 transform=new T.Matrix4().makeTranslation(pivot.x,0,pivot.z).multiply(rotate).multiply(new T.Matrix4().makeTranslation(-pivot.x,0,-pivot.z));
 // Folded worktop and independent pedestal skins come from Blender.
 b('edge',q.x,.983,q.z-.071,q.w-.26,.041,.067,.006);
 for(let i=0;i<3;i++){
  const xx=q.x+(i-1)*1.13;
  b('body',xx,1.06,q.z+.14,.29,.034,.115,.008);
  b('edge',xx+.071,1.084,q.z+.145,.091,.022,.051,.005);
 }
 b('steel',q.x,1.426,q.z-.254,q.w-.06,1.02,.16,.024,-.23);
 // Three real display sizes: controls, calibration, wide resonance trace.
 const displayWidths=[.770,1.11,1.49],displayPanels=[];
 let left=q.x-1.715;
 for(let i=0;i<displayWidths.length;i++){
  const w=displayWidths[i],xx=left+w*.5;
  displayPanels.push({x:xx,w});
  b('black',xx,1.465,q.z-.174,w,.73,.067,.017,-.23);
  b('screen',xx,1.478,q.z-.134,w-.086,.628,.036,.009,-.23);
  b('edge',xx+w*.39,1.171,q.z-.114,.063,.023,.039,.005,-.23);
  left+=w+.038;
 }
 b('edge',q.x,.95,q.z+.506,3.43,.035,.057,.006);
 b('brass',q.x-1.41,.981,q.z+.287,.235,.027,.093,.008);
 for(const shift of [0,.063,.126]){
  b('black',q.x-1.49+shift,1.005,q.z+.294,.045,.022,.054,.006);
 }
 for(const offset of [1.29,1.47,1.63]){
  bar('edge',[q.x+offset,.956,q.z+.408],[q.x+offset,1.014,q.z+.408],.035,.030,10);
  b('black',q.x+offset,1.012,q.z+.429,.011,.013,.024);
 }
 b('black',q.x,.967,q.z+.239,1.08,.031,.24,.011);
 for(let row=0;row<4;row++)for(let col=0;col<14;col++){
  const xx=q.x+(col-6.5)*.064;
  b('edge',xx,.986,q.z+.170+row*.038,.051,.011,.029);
 }
 for(const xOff of [-1.52,1.52]){
  b('edge',q.x+xOff,.336,q.z-.21,.166,.67,.40,.021);
  b('black',q.x+xOff,.45,q.z-.19,.212,.077,.45,.010);
 }
 bar('steel',[q.x-1.42,.64,q.z-.46],[q.x+1.42,.64,q.z-.46],.091,.081,10);
 for(let i=0;i<4;i++){
  const xx=q.x+(i-1.5)*.076;
  bar('dark',[xx,1.16,q.z-.41],[xx,.67,q.z-.42],.014,.014,6);
 }

 for(let i=0;i<6;i++)b(i===4?'amber':'edge',q.x+1.50-(i%3)*.127,.966,q.z+.15+Math.floor(i/3)*.105,.084,.027,.063,.007);
 const displayCanvas=document.createElement('canvas');displayCanvas.width=768;displayCanvas.height=144;
 const dc=displayCanvas.getContext('2d');dc.fillStyle='#19232b';dc.fillRect(0,0,768,144);
 dc.fillStyle='#31414b';dc.fillRect(10,11,225,17);dc.fillRect(269,11,230,17);dc.fillRect(524,11,229,17);
 dc.fillStyle='#c9d9db';dc.font='600 13px monospace';
 dc.fillText('08 / ACQUISITION',17,24);dc.fillText('HELIX / PROTOCOLE',280,24);dc.fillText('RÉSONANCE / CANAUX',535,24);
 for(let i=0;i<5;i++){
  const yy=50+i*15;dc.strokeStyle='#435864';dc.beginPath();dc.moveTo(20,yy+7);dc.lineTo(232,yy+7);dc.stroke();
  dc.fillStyle='#788b90';dc.fillRect(23,yy,27+(i%3)*16,4);
  dc.fillStyle=i===3?'#bc9d68':'#80a1a2';dc.fillRect(119,yy,40+(i%2)*18,4);
 }
 dc.fillStyle='#e2e8e8';dc.font='bold 30px sans-serif';dc.fillText('CALIBRAGE',275,65);dc.fillText('RÉSONANCE',275,99);
 dc.fillStyle='#84a1a7';dc.font='12px monospace';dc.fillText('PRÊT POUR VALIDATION',277,125);
 for(let j=0;j<5;j++){
  const yy=43+j*18;dc.strokeStyle='#364b58';dc.beginPath();dc.moveTo(527,yy);dc.lineTo(751,yy);dc.stroke();
 }
 for(const [i,color] of [[0,'#a4c4d2'],[1,'#697d9c']]){
  dc.strokeStyle=color;dc.lineWidth=1.5;dc.beginPath();
  for(let t=0;t<220;t++){
   const yy=83+i*20+Math.sin(t*.084+i)*(7+Math.sin(t*.038)*11)+Math.sin(t*.31+i)*6;
   t===0?dc.moveTo(529+t,yy):dc.lineTo(529+t,yy);
  }
  dc.stroke();
 }
 const screenMap=new T.CanvasTexture(displayCanvas);screenMap.colorSpace=T.SRGBColorSpace;
 for(let i=0;i<displayPanels.length;i++){
  const p=displayPanels[i],g=new T.PlaneGeometry(p.w-.106,.58),uv=g.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))/3);
  const a=new T.Mesh(g,new T.MeshBasicMaterial({map:screenMap}));
  a.rotation.x=-.23;a.position.set(p.x,1.48,q.z-.113);a.updateMatrix();a.applyMatrix4(transform);group.add(a);
 }
 transform=null;
 const cv=document.createElement('canvas');cv.width=512;cv.height=160;
 const ctx=cv.getContext('2d');ctx.fillStyle='#222b31';ctx.font='bold 50px sans-serif';ctx.fillText('LABORATOIRE',16,68);ctx.fillText('DE SÉPARATION',16,126);
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;
 const sign=new T.Mesh(new T.PlaneGeometry(3.28,1.025),new T.MeshBasicMaterial({map:tx,alphaTest:.3}));sign.position.set(fx-.61,4.29,zz+.129);group.add(sign);
 const technical=createTechnicalFloorKit(T,group,{low:compact});
 technical.add('separation',{x1:S.xLeft+.08,x2:S.xRight-.08,z1:S.zBack+.08,z2:S.zFront-.08},{y:.012,nominal:.82,approach:{axis:'x',side:1,centre:S.entry.x,width:S.entry.w}});
 const meshes=kit.build(group);for(const q of kit.items)q.geometry.dispose();
 const url=new URL('./assets/m18bis/separation-optique.glb.gz',import.meta.url);
 const chassisUrl=new URL('./assets/m18bis/separation-pupitre.glb.gz',import.meta.url);
 const valid=b=>String.fromCharCode(...b.slice(0,4))==='glTF';
 const [{GLTFLoader},bytes,chassisBytes]=await Promise.all([
  import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(url,{expectedBytes:148892,valid}),
  fetchPinkBinary(chassisUrl,{expectedBytes:207636,valid})
 ]);
 const unpack=bytes=>new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const [{scene:model},{scene:chassis}]=await Promise.all([unpack(bytes),unpack(chassisBytes)]);
 const desk=S.tables[4];model.position.set(desk.x,.985,desk.z);model.name='18 bis / optique Blender';
 chassis.position.set(q.x,0,q.z);chassis.rotation.y=q.yaw;chassis.name='18 bis / pupitre de calibration Blender';
 group.add(model,chassis);
 return {shell:1,workbenches:S.tables.length,ringFrames:3,console:1,batches:meshes.length,blender:2};
}
