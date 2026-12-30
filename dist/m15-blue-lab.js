import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {attachBlueLabVault} from './m15-blue-lab-vault.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {LAB,LAB_BLUE,BLUE_PODS,LAB_STRUCTURE,LAB_STAIRS,LAB_STEPS} from './m15-blue-lab-spec.js?v=1';

const ART='./assets/m15-memoire/relief-visages-bleu-pale.webp';
export function createBlueLab(T,{root,light,concrete,floor,compact=false}){
 const lab=new T.Group();lab.name='PINK / Salle de hibernation de Gabrielle et Carla';root.add(lab);
 const M={
  concrete:concrete.clone(), edge:new T.MeshStandardMaterial({color:0x51555a,roughness:.69,metalness:.37}),
  alloy:new T.MeshStandardMaterial({color:0x8c9295,roughness:.42,metalness:.64}),
  dark:new T.MeshStandardMaterial({color:0x30353b,roughness:.68,metalness:.30}),
  seal:new T.MeshStandardMaterial({color:0x151b21,roughness:.95}),
  bedding:new T.MeshStandardMaterial({color:0x344653,roughness:.98,emissive:0x253847,emissiveIntensity:.22}),
  suit:new T.MeshStandardMaterial({color:0x78838b,roughness:.97,emissive:0x2d3d46,emissiveIntensity:.15}),
  piping:new T.MeshStandardMaterial({color:0x627783,roughness:.87}),
  skin:new T.MeshStandardMaterial({color:0xb59483,roughness:.83,emissive:0x503f38,emissiveIntensity:.20}),
  gabyHair:new T.MeshStandardMaterial({color:0x614d44,roughness:.96}),
  carlaHair:new T.MeshStandardMaterial({color:0x29272b,roughness:.95}),
  ice:new T.MeshBasicMaterial({color:LAB_BLUE,toneMapped:false}),
  white:new T.MeshBasicMaterial({color:0xd9e1d7,toneMapped:false}),
  amber:new T.MeshBasicMaterial({color:0xe9a767,toneMapped:false}),
  red:new T.MeshBasicMaterial({color:0xfd374b,toneMapped:false}),
  slab:floor.clone(),
  lens:new T.MeshPhysicalMaterial({color:LAB_BLUE,metalness:.04,roughness:.24,transmission:0,transparent:true,opacity:.159,depthWrite:false,side:T.DoubleSide}),
 };
 M.concrete.color.setHex(0x64666a);M.concrete.roughness=.91;M.slab.color.setHex(0x46525b);M.slab.roughness=.34;
 const owned=new Set(),mapped=[],states=new Map(),fixedFrames=new Set();let atlas,disposed=false,surfaceReady=false;
 // N15 V99: reuse the already resident, physically scanned steel of the corridor.
 // No map clones, no additional decode, no new light/geometry runtime allocation.
 function applyEquipmentSurface(surface){
  if(disposed||!surface?.map)return false;
  for(const [mat,color,normal,rough] of [[M.alloy,0xc0cbd2,.45,.56],[M.edge,0x9ca8af,.38,.76],[M.dark,0x657785,.32,.82]]){
   mat.map=surface.map;mat.normalMap=surface.normalMap||null;mat.roughnessMap=surface.roughnessMap||null;
   mat.color.setHex(color);mat.normalScale.set(normal,normal);mat.roughness=rough;mat.needsUpdate=true;
  }
  return true;
 }

 const unit=new T.BoxGeometry(1,1,1),ball=new T.SphereGeometry(1,compact?10:18,compact?7:13),cyl=new T.CylinderGeometry(1,1,1,compact?8:12);
 const d=new T.Object3D(),up=new T.Vector3(0,1,0),buckets=new Map();
 function stash(parent,mat,g,x,y,z,sx=1,sy=1,sz=1,rotation=null){
  d.position.set(x,y,z);d.scale.set(sx,sy,sz);d.quaternion.identity();if(rotation)d.quaternion.copy(rotation);d.updateMatrix();
  const part=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(d.matrix);
  if(!buckets.has(parent))buckets.set(parent,new Map());const group=buckets.get(parent);
  if(!group.has(mat))group.set(mat,[]);group.get(mat).push(part);
 }
 const cube=(p,m,x,y,z,w,h,depth)=>stash(p,m,unit,x,y,z,w,h,depth);
 const oval=(p,m,x,y,z,w,h,depth)=>stash(p,m,ball,x,y,z,w,h,depth);
 const tube=(p,m,points,r,n=13)=>{
  const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  const g=new T.TubeGeometry(curve,n,r,compact?6:8,false);
  stash(p,m,g,0,0,0);g.dispose();
 };
 function rod(p,m,a,b,r1,r2=r1){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),middle=A.lerp(B,.5);
  const g=Math.abs(r1-r2)<.00001?cyl:new T.CylinderGeometry(r2/r1,1,1,compact?8:12);
  stash(p,m,g,...middle.toArray(),r1,v.length(),r1,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  if(g!==cyl)g.dispose();
 }
 function cutRect(path,x0,y0,x1,y1,r){
  path.moveTo(x0+r,y0);path.lineTo(x1-r,y0);path.quadraticCurveTo(x1,y0,x1,y0+r);
  path.lineTo(x1,y1-r);path.quadraticCurveTo(x1,y1,x1-r,y1);path.lineTo(x0+r,y1);
  path.quadraticCurveTo(x0,y1,x0,y1-r);path.lineTo(x0,y0+r);path.quadraticCurveTo(x0,y0,x0+r,y0);
  return path;
 }
 function rim(p,m,out,inside,z,depth){
  const s=cutRect(new T.Shape(),...out);
  if(inside)s.holes.push(cutRect(new T.Path(),...inside));
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:compact?4:9});stash(p,m,g,0,0,z);g.dispose();
 }
 function framedMap(p,region,w,h,x,y,z,shape=false){
  const geometry=shape?new T.CircleGeometry(1,24).scale(w/2,h/2,1):new T.PlaneGeometry(w,h);
  const a=geometry.attributes.uv,[sx,sy,sw,sh]=region;
  for(let i=0;i<a.count;i++)a.setXY(i,(sx+sw*a.getX(i))/1672,1-(sy+sh*(1-a.getY(i)))/941);
  if(shape){const v=geometry.attributes.position;for(let i=0;i<v.count;i++)v.setZ(i,.014*(1-Math.hypot(v.getX(i)/(w/2),v.getY(i)/(h/2))));v.needsUpdate=true;geometry.computeVertexNormals();}
  const mat=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,side:T.FrontSide});
  const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.visible=false;p.add(o);mapped.push(o);owned.add(geometry);return o;
 }
 for(const s of LAB_STRUCTURE)if(!s.id.startsWith('garde-corps-'))cube(lab,s.kind==='concrete'?M.concrete:M.edge,s.x,s.y+s.h/2,s.z,s.w,s.h,s.d);
 const {x:X,y:Y,z:Z}=LAB;
 const ceilingVaults=attachBlueLabVault(T,{materials:M,stash,parent:lab,compact});
 // Brushed plates separated by seams, with cable drains and low runway lighting.
 const technical=createTechnicalFloorKit(T,lab,{low:compact});
 technical.add('laboratoire-bleu',{x:X,z:Z,w:LAB.width-.22,d:LAB.depth-.22},{y:Y+.047,details:false});
 const half=LAB.width/2,front=LAB.depth/2;
 for(const side of [-1,1]){
  const corner=X+side*3.1,rail=X+side*5.36,inner=X+side*6.66;
  cube(lab,M.edge,corner,Y+2.49,Z+front-.12,.15,4.98,.37);
  cube(lab,M.alloy,corner+side*.11,Y+2.49,Z+front-.15,.077,4.98,.35);
  for(let j=0;j<6;j++){
   const zz=Z-3.83+j*1.49;
   cube(lab,M.seal,X+side*3.83,Y+.043,zz,.42,.023,1.34);
   for(let k=0;k<8;k++)cube(lab,M.edge,X+side*3.83,Y+.056,zz-.54+k*.151,.39,.010,.038);
   cube(lab,M.white,X+side*1.18,Y+.052,zz,.045,.009,1.10);
   if(zz>Z-2.2)cube(lab,M.edge,rail,Y+4.87,zz,.083,1.0,.084);
   cube(lab,M.dark,inner,Y+3.6,zz,.24,7.19,.25);
   if(j%2===0){
    cube(lab,M.red,inner-side*.151,Y+6.01,zz,.042,1.16,.077);
    cube(lab,M.white,X+side*5.4,Y+4.07,zz,.12,.038,1.12);
   }
  }
  for(const yy of [4.67,5.34]){
   cube(lab,M.alloy,rail,Y+yy,Z+.955,.067,.067,6.36);
   cube(lab,M.alloy,X+side*3.70,Y+yy,Z-3.31,.067,.067,2.09);
   cube(lab,M.alloy,X+side*6.01,Y+yy,Z+4.12,1.30,.067,.065);
  }
  for(let j=0;j<4;j++)cube(lab,M.seal,inner,Y+.23+j*1.42,Z,.083,.045,8.64);
  light(X+side*5.1,Y+6.8,Z,0xed3c4e,12,7.3);
  light(X+side*5.4,Y+3.78,Z+.05,0xc2d7e5,18,6.6);
  // Articulated maintenance arm on each bench, with visible pins and a folded tool.
  const A=[X+side*6.10,Y+1.30,Z-.02],B=[X+side*6.05,Y+2.44,Z-.59],C=[X+side*5.77,Y+2.01,Z+.14],E=[X+side*5.64,Y+1.70,Z+.16];
  cube(lab,M.alloy,X+side*6.15,Y+1.03,Z+.58,1.04,.065,2.34);
  rod(lab,M.edge,A,B,.16,.13);rod(lab,M.alloy,B,C,.13,.083);rod(lab,M.dark,C,E,.061);
  for(const j of [A,B,C])oval(lab,M.alloy,...j,.16,.16,.15);
  for(const q of [-1,1])rod(lab,M.edge,E,[E[0]+q*.056,E[1]-.12,E[2]+.06],.023);
  const screens=new T.Group();screens.position.set(X+side*6.06,Y+1.52,Z+1.04);screens.rotation.y=side*.28;lab.add(screens);
  cube(screens,M.dark,0,0,0,.81,.48,.068);cube(screens,M.seal,0,0,.039,.71,.39,.013);
  for(let k=0;k<8;k++){
   const x=-.28+k*.08,xx=x+.071,f=v=>.11*Math.sin((v+.3)*19.5)*Math.max(.5,1.02-Math.abs(v));
   rod(screens,M.ice,[x,f(x),.049],[xx,f(xx),.049],.007);
  }
  for(let k=0;k<4;k++)cube(screens,M.amber,-.28+k*.054,-.138,.050,.024,.012,.007);
 }
 for(const step of LAB_STEPS){
  cube(lab,M.edge,step.x,step.y+step.h/2,step.z,step.w,step.h,step.d);
  cube(lab,M.white,step.x,step.y+step.h-.027,step.z+step.d*.5+.002,step.w-.12,.023,.022);
 }
 for(const s of LAB_STAIRS)for(const side of [-1,1]){
  const x=s.x+side*.718;
  rod(lab,M.dark,[x,Y+.05,s.front],[x,Y+4.37,s.back],.074);
  for(const h of [.56,1.05])rod(lab,M.alloy,[x,Y+h,s.front],[x,Y+4.37+h,s.back],.031);
  for(let i=0;i<6;i++){
   const k=i/5,zz=s.front+(s.back-s.front)*k,yy=Y+4.37*k;
   cube(lab,M.edge,x,yy+.52,zz,.054,1.04,.054);
  }
 }
 // The clinical work bays below each gallery keep the upper and lower levels visually connected.
 for(const side of [-1,1])for(const zz of [Z-3.35,Z-1.54]){
  const cx=X+side*6.48;cube(lab,M.dark,cx,Y+1.73,zz,.38,1.96,1.28);
  for(const dy of [1.01,1.65,2.32]){
   cube(lab,M.alloy,cx-side*.125,Y+dy,zz,.49,.055,1.20);
   for(let j=0;j<5;j++){
    const ex=cx-side*.15,ez=zz-.43+j*.216;
    rod(lab,M.bedding,[ex,Y+dy+.042,ez],[ex,Y+dy+.29,ez],.066);
    rod(lab,M.ice,[ex,Y+dy+.13,ez],[ex,Y+dy+.199,ez],.067);
   }
  }
  for(const zz2 of [zz-.60,zz+.60])cube(lab,M.alloy,cx-side*.31,Y+1.74,zz2,.06,2.03,.053);
 }
 cube(lab,M.edge,X,Y+4.96,Z+front-.12,6.2,.18,.42);
 for(const side of [-1,1]){
  const x=X+side*4.75;
  cube(lab,M.dark,x,Y+7.86,Z-.8,.67,.40,7.26);
  cube(lab,M.alloy,x,Y+7.61,Z-.8,.20,.09,7.29);
  for(let z=Z-3.5;z<Z+3.7;z+=.52)cube(lab,M.edge,x,Y+7.58,z,.64,.04,.08);
 }
 // Central transfer stack suspended behind the console. Its red is separate from the pale-blue pods.
 const cz=Z-2.36;
 function ring(radius,y,mat,segments=40){
  const g=new T.TorusGeometry(radius,.048,5,segments),r=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
  stash(lab,mat,g,X,y,cz,1,1,1,r);g.dispose();
 }
 rod(lab,M.dark,[X,Y+2.2,cz],[X,Y+7.9,cz],.225,.17);
 rod(lab,M.red,[X,Y+2.44,cz+.21],[X,Y+7.77,cz+.21],.062);
 for(const [dy,r] of [[3.46,.63],[4.19,.94],[5.16,1.58],[6.62,2.22]]){
  ring(r,Y+dy,M.edge,compact?30:42);ring(r*.95,Y+dy-.082,dy>5?M.white:M.red,compact?30:42);
 }
 for(const side of [-1,1])rod(lab,M.edge,[X+side*2.15,Y+6.62,cz],[X+side*2.95,Y+8.13,cz],.064);
 light(X,Y+5.72,cz+.85,0xf33e4a,25,9);
 // A small personal photograph at the bench and instruments on the lower control stack.
 cube(lab,M.dark,X-5.83,Y+1.12,Z+1.36,.40,.10,.27);
 cube(lab,M.alloy,X-5.83,Y+1.303,Z+1.29,.34,.29,.05);
 framedMap(lab,[208,478,54,60],.274,.239,X-5.83,Y+1.303,Z+1.322);
 for(let i=0;i<5;i++){
  const h=1.13+i*.108;
  cube(lab,M.dark,X,Y+h,Z-.117,.60,.087,.042);
  if(i<3)for(let j=-1;j<=1;j++)cube(lab,M.amber,X+j*.11,Y+h,Z-.088,.046,.026,.015);
 }
 for(const side of [-1,1])oval(lab,M.amber,X+side*.15,Y+1.68,Z-.111,.097,.097,.012);
 const faces=[[606,251,48,62],[1033,251,49,65]];
 function cloth(parent,rows){
  const n=compact?11:15,xyz=[],uv=[],indices=[];
  for(const [x,y,z,rx,rz] of rows)for(let k=0;k<=n;k++){
   const a=k/n*2*Math.PI;
   const crease=1+.025*Math.sin(a*5+y*19)+.013*Math.cos(a*7-y*17);
   xyz.push(x+Math.sin(a)*rx*crease,y,z+Math.cos(a)*rz*crease);uv.push(k/n,y);
  }
  for(let i=0;i<rows.length-1;i++)for(let k=0;k<n;k++){
   const a=i*(n+1)+k,b=a+n+1;
   indices.push(a,b+1,b,a,a+1,b+1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();stash(parent,M.suit,g,0,0,0);g.dispose();
 }

 for(const [i,p] of BLUE_PODS.entries()){
  const cup=new T.Group();cup.name=p.label+' / capsule bleu pâle';cup.position.set(p.x,p.y,p.z);lab.add(cup);
  const shell=new T.Group();shell.rotation.x=-.11;cup.add(shell);fixedFrames.add(cup);fixedFrames.add(shell);
  rim(cup,M.edge,[-1.04,.105,1.04,.50,.187],null,-.775,1.60);
  rim(cup,M.alloy,[-.93,.19,.93,.45,.124],null,.826,.027);
  for(const s of [-1,1]){
   for(let j=0;j<5;j++)cube(cup,M.seal,s*.759,.235+j*.032,.859,.16,.017,.024);
   rod(cup,M.alloy,[s*.635,.29,.883],[s*.635,.411,.883],.022);
  }
  rim(shell,M.dark,[-.99,.40,.99,3.14,.36],null,-.82,1.43);
  rim(shell,M.edge,[-1.02,.37,1.02,3.17,.35],[-.81,.61,.81,2.933,.265],.55,.29);
  rim(shell,M.alloy,[-1.013,.418,1.013,3.14,.33],[-.918,.50,.918,3.032,.30],.842,.037);
  rim(shell,M.seal,[-.884,.557,.884,2.984,.296],[-.819,.618,.819,2.914,.254],.875,.028);
  rim(shell,M.bedding,[-.637,.635,.637,2.795,.25],null,.61,.055);
  rim(shell,M.bedding,[-.30,2.10,.30,2.57,.14],null,.663,.049);
  for(const side of [-1,1]){
   cube(shell,M.ice,side*.764,1.82,.875,.044,1.61,.031);
   for(const h of [.72,1.22,1.76,2.27,2.71])oval(shell,M.alloy,side*.941,h,.888,.034,.034,.012);
   for(const h of [1.01,2.61])cube(shell,M.edge,side*.945,h,.882,.119,.14,.08);
  }
  cube(shell,M.ice,0,2.813,.872,.93,.049,.021);
  const doors=[-1,1].map(q=>{
   const leaf=new T.Group();leaf.position.set(q*.816,0,.912);shell.add(leaf);
   const sg=q<0?cutRect(new T.Shape(),-.819,.618,.003,2.914,.10):cutRect(new T.Shape(),-.003,.618,.819,2.914,.10);
   const g=new T.ShapeGeometry(sg,8);owned.add(g);
   const mesh=new T.Mesh(g,M.lens);mesh.position.set(-q*.816,0,0);mesh.renderOrder=4;leaf.add(mesh);
   return{leaf,q};
  });
  const body=new T.Group();body.name=p.label+' / corps en tenue de stase';body.position.z=.692;shell.add(body);
  // Clothed, sculpted volumetric bodies: separate shoulders, sleeves, legs, hands and hair.
  cloth(body,[
   [0,1.112,.045,.112,.026],[0,1.156,.046,.202,.074],[0,1.238,.045,.237,.094],[0,1.345,.052,.223,.090],
   [0,1.476,.052,.189,.078],[0,1.630,.047,.212,.090],[0,1.781,.048,.238,.091],[0,1.894,.044,.248,.082],
   [0,1.966,.040,.198,.071],[0,2.018,.041,.108,.053],[0,2.048,.041,.084,.045]
  ]);
  rod(body,M.skin,[0,2.038,.071],[0,2.143,.071],.071);
  for(const q of [-1,1]){
   cloth(body,[[q*.342,1.297,.071,.044,.035],[q*.330,1.376,.064,.053,.041],[q*.319,1.522,.060,.062,.047],
    [q*.299,1.619,.054,.068,.053],[q*.267,1.778,.039,.079,.063],[q*.230,1.890,.035,.092,.073],[q*.222,1.955,.033,.055,.055]]);
   oval(body,M.skin,q*.346,1.230,.084,.044,.082,.030);
   oval(body,M.skin,q*.321,1.255,.107,.016,.034,.017);
   cloth(body,[[q*.111,.623,.060,.055,.049],[q*.121,.704,.058,.068,.055],[q*.122,.805,.060,.075,.061],
    [q*.122,.891,.056,.084,.068],[q*.119,.975,.053,.094,.077],[q*.116,1.085,.047,.115,.086],[q*.111,1.211,.045,.127,.089],[q*.103,1.273,.041,.094,.073]]);
   oval(body,M.dark,q*.111,.563,.093,.069,.094,.072);
   for(let f=0;f<3;f++){const yy=.83+f*.092;tube(body,M.piping,[[q*.078,yy+.018,.126],[q*.118,yy,.137],[q*.163,yy+.013,.126]],.0042,5);}
  }
  tube(body,M.piping,[[0,2.04,.129],[0,1.75,.143],[0,1.45,.148],[0,1.27,.134]],.007,9);
  const hair=i?M.carlaHair:M.gabyHair;
  oval(body,hair,0,2.238,.038,.153,.213,.112);
  for(const q of [-1,1])tube(body,hair,[[q*.074,2.402,.048],[q*.142,2.310,.051],[q*.154,2.169,.051],[q*.208,2.078,.047],[q*.212,2.005,.047]],i?.039:.033,10);
  oval(body,M.skin,0,2.235,.093,.119,.158,.082);
  for(const q of [-1,1])tube(body,hair,[[q*.016,2.246,.164],[q*.047,2.241,.171],[q*.078,2.247,.159]],.0042,5);
  const face=framedMap(body,faces[i],.186,.245,0,2.232,.177,true);face.name=p.label+' / teint et traits du concept';
  const blueLight=light(p.x,p.y+2.42,p.z+1.18,LAB_BLUE,8,4.8);
  const indicatorMat=new T.MeshStandardMaterial({color:LAB_BLUE,emissive:LAB_BLUE,emissiveIntensity:.82,roughness:.35});
  const ig=new T.BoxGeometry(.115,.058,.032);owned.add(ig);const lamp=new T.Mesh(ig,indicatorMat);lamp.position.set(.56,.392,.786);cup.add(lamp);
  rod(lab,M.dark,[p.x,Y+3.10,p.z-.21],[p.x,Y+6.65,p.z-.21],.66,.47);
  for(const [h,r] of [[3.18,.78],[3.62,.73],[4.21,.66],[5.42,.59],[6.50,.54]])
   rod(lab,M.alloy,[p.x,Y+h-.08,p.z-.21],[p.x,Y+h+.08,p.z-.21],r);
  rod(lab,M.red,[p.x,Y+3.77,p.z+.49],[p.x,Y+6.49,p.z+.49],.044);
  for(const q of [-1,1])for(let j=0;j<3;j++)
   tube(lab,M.seal,[[p.x+q*(.42+j*.12),Y+3.36,p.z-.30],[p.x+q*(.77+j*.13),Y+3.70,p.z-.62],[p.x+q*(.95+j*.12),Y+5.46,p.z-.94],[p.x+q*(.67+j*.12),Y+7.69,p.z-1.25]],.058,17);
  states.set(p.id,{shell,doors,figure:body,indicatorMat,podLight:blueLight,color:LAB_BLUE,open:false,physical:true});
 }
 // The cases and their supports never move; fold their batches into the room.
 // The glass leaves, human figures and indicator materials keep separate ownership.
 lab.updateMatrixWorld(true);
 const roomBatch=buckets.get(lab),worldToRoom=new T.Matrix4().copy(lab.matrixWorld).invert();
 for(const frame of fixedFrames){
  const matrix=new T.Matrix4().multiplyMatrices(worldToRoom,frame.matrixWorld);
  const own=buckets.get(frame);if(!own)continue;
  for(const [mat,parts] of own){
   if(!roomBatch.has(mat))roomBatch.set(mat,[]);
   for(const g of parts)roomBatch.get(mat).push(g.applyMatrix4(matrix));
  }
  buckets.delete(frame);
 }
 let batches=0,triangles=0;
 for(const [parent,b] of buckets)for(const [mat,parts] of b){
  const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());if(!g)continue;
  const mesh=new T.Mesh(g,mat);mesh.receiveShadow=false;mesh.userData.noWorldShadow=true;parent.add(mesh);owned.add(g);batches++;triangles+=g.attributes.position.count/3;
 }
 unit.dispose();ball.dispose();cyl.dispose();
 const ready=typeof document==='undefined'?Promise.resolve():new T.TextureLoader().loadAsync(new URL(ART,import.meta.url).href).then(t=>{
  if(disposed){t.dispose();return;}
  atlas=t;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  for(const m of mapped){m.material.map=t;m.material.needsUpdate=true;m.visible=true;}surfaceReady=true;
 }).catch(()=>{});
 return{root:lab,states,ready,applyEquipmentSurface,stats:()=>({ceilingVaults,batches,triangles,surfaceReady,pods:[...states].map(([id,s])=>({id,open:s.open,body:s.figure.visible,blue:s.color}))}),
 dispose(){disposed=true;technical.dispose();lab.removeFromParent();atlas?.dispose();for(const d of owned)d.dispose();for(const m of mapped)m.material.dispose();for(const m of Object.values(M))m.dispose();for(const s of states.values())s.indicatorMat.dispose();}};
}
