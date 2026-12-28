import * as T from './vendor/three.webgpu.min.js';

// Millimetres in the native neutral pose, front toward -Z. Positive X is the right arm.
const C='uc_carbon',D='uc_edge',F='uc_strap',P='uc_pouch',M='uc_metal',L='uc_glow',A='uc_glow2';
function builder(){
 const buffers=new Map(),cells=new Map();let side=1,span=1;
 function tri(m,a,b,c){
  if(!buffers.has(m))buffers.set(m,[]);
  const dst=buffers.get(m);
  for(const [x,y,z] of side<0?[a,c,b]:[a,b,c])dst.push(x*side*span*.001,y*.001,z*.001);
 }
 const quad=(m,a,b,c,d)=>{tri(m,a,b,c);tri(m,a,c,d)};
 function plate(m,pts,depth=14,bevel=3,raise=2){
  if(m===L||m===A)cells.set(m,(cells.get(m)||0)+1);
  const n=pts.length,center=pts.reduce((a,p)=>a.map((v,k)=>v+p[k]/n),[0,0,0]);
  const inset=pts.map(([x,y,z])=>[x+Math.sign(center[0]-x)*Math.min(bevel,Math.abs(center[0]-x)*.28),y+Math.sign(center[1]-y)*Math.min(bevel,Math.abs(center[1]-y)*.28),z-bevel*.7]);
  const back=pts.map(([x,y,z])=>[x,y,z+depth]),peak=[center[0],center[1],center[2]-raise-bevel*.7];
  const cw=pts.reduce((v,p,i)=>v+p[0]*pts[(i+1)%n][1]-p[1]*pts[(i+1)%n][0],0)<0;
  for(let i=0;i<n;i++){
   const j=(i+1)%n,u=cw?i:j,v=cw?j:i;
   tri(m,peak,inset[u],inset[v]);if(bevel)quad(m,inset[u],pts[u],pts[v],inset[v]);quad(m,pts[u],back[u],back[v],pts[v]);tri(m,[center[0],center[1],center[2]+depth],back[v],back[u]);
  }
 }
 function box(m,x,y,z,w,h,d=10,b=3,tilt=0){
  const a=w/2,k=h/2,c=Math.min(b*1.65,a*.5,k*.5);
  plate(m,[[-a+c,k],[a-c,k],[a,k-c],[a,-k+c],[a-c,-k],[-a+c,-k],[-a,-k+c],[-a,k-c]].map(([u,v])=>[x+u*Math.cos(tilt)-v*Math.sin(tilt),y+v*Math.cos(tilt)+u*Math.sin(tilt),z]),d,b,0);
 }
 function rail(m,points,w){
  for(let i=1;i<points.length;i++){
   const [x,y,z]=points[i-1],[u,v,t]=points[i],f=w*.5/Math.hypot(u-x,v-y),dx=(v-y)*f,dy=(x-u)*f;
   plate(m,[[x-dx,y-dy,z],[u-dx,v-dy,t],[u+dx,v+dy,t],[x+dx,y+dy,z]],2,0,0);
  }
 }
 function ring(m,rows,n=16){
  const at=([y,x,z,w,d],i)=>{let a=2*Math.PI*i/n;return [x+w*Math.sin(a),y,z-d*Math.cos(a)]};
  for(let i=0;i<n;i++){
   for(let j=1;j<rows.length;j++){let lo=rows[j-1],hi=rows[j];quad(m,at(lo,i),at(hi,i),at(hi,i+1),at(lo,i+1))}
   for(let j of [0,rows.length-1]){
    let r=rows[j],p=[r[1],r[0],r[2]];
    tri(m,p,at(r,i+(j?1:0)),at(r,i+(j?0:1)));
   }
  }
 }
 function finish(){
  const primitives=[];
  for(const [material,p] of buffers){
   const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));geometry.computeVertexNormals();
   const uv=[];for(let i=0;i<p.length;i+=3)uv.push((p[i]+p[i+2]*.49)*4,p[i+1]*4);
   geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));primitives.push({material,geometry,triangles:p.length/9,cells:cells.get(material)||0});
  }
  return {primitives};
 }
 function mirror(fn){for(side of [1,-1])fn(side);side=1}
 return {plate,box,rail,ring,quad,mirror,finish,scale:n=>span=n,sign:s=>side=s};
}
export function carbonSixPiece(name,male=false){
 const {plate,box,rail,ring,mirror,finish,scale,sign}=builder();
 if(name==='uc_chest'){
  scale(male?1.055:1);
  ring(D,[[1290,0,12,131,117],[1340,0,11,166,135],[1425,0,15,186,149],[1490,0,22,174,135],[1530,0,23,129,114]],16);
  ring(F,[[1498,0,21,111,102],[1552,0,20,106,108],[1587,0,20,96,98],[1616,0,20,89,87]]);
  ring(D,[[1541,0,17,107,111],[1557,0,17,110,107],[1586,0,21,101,103],[1596,0,21,95,96]]);
  ring(F,[[1550,0,14,106,106],[1557,0,15,111,112],[1563,0,15,109,110]]);
  box(D,0,1385,-166,64,200,70,6);box(M,0,1419,-178,47,18,14,2);box(A,0,1419,-181,39,5,4,1);
  box(D,0,1350,-185,15,153,19,3);
  mirror(()=>{
   plate(F,[[79,1580,-68],[119,1576,-58],[154,1441,-111],[110,1427,-149]],80,4);
   for(let j=0;j<3;j++)box(j===1?M:D,112+j*6,1556-j*27,-102-j*15,49,22,39,3,.29);
   box(F,119,1528,-125,32,12,8,2,.29);
   plate(D,[[13,1320,-170],[22,1417,-163],[86,1486,-136],[135,1471,-115],[181,1419,-75],[179,1349,-79],[116,1289,-124],[71,1296,-151]],60,5,8);
   plate(C,[[23,1397,-183],[79,1471,-151],[113,1480,-130],[166,1435,-99],[181,1383,-78],[157,1349,-114],[108,1292,-148],[32,1311,-176]],43,4,17);
   plate(C,[[29,1394,-189],[77,1467,-156],[112,1477,-135],[73,1406,-184]],10,2,2);
   plate(C,[[30,1389,-187],[74,1400,-190],[152,1433,-128],[176,1389,-99],[143,1349,-153],[108,1296,-164],[31,1315,-184]],13,3,11);
   const p=[[108,1299,-173],[119,1320,-176],[151,1354,-155],[166,1372,-136]];
   rail(D,p,7);rail(L,p.map(([x,y,z])=>[x,y,z-2]),2.8);
   rail(A,[[146,1462,-112],[161,1441,-108]],3);
   for(let i=0;i<3;i++)box(D,150-i*8,1319-i*33,-72,55,33,127,5,.32);
  });
  plate(C,[[-87,1495,-134],[-63,1542,-110],[63,1542,-110],[87,1495,-134],[54,1477,-149],[-54,1477,-149]],45,5,10);
  box(D,0,1510,-164,103,43,33,6);box(M,0,1510,-168,83,28,8,3);box(L,0,1510,-173,69,18,6,2);box(A,0,1510,-175,54,9,3,1);
  box(C,0,1413,114,234,167,61,9);box(D,0,1458,156,98,63,29,5);
 }
 if(name==='uc_abdomen'){
  scale(male?1.06:.96);
  ring(F,[[1010,0,1,152,134],[1104,0,6,146,134],[1190,0,9,141,118],[1320,0,10,151,121]]);
  box(D,0,1255,-149,36,151,51,4);
  mirror(()=>{
   plate(C,[[9,1306,-161],[94,1319,-143],[109,1256,-121],[81,1218,-136],[13,1221,-145]],48,4,4);
   rail(A,[[44,1306,-164],[44,1264,-162]],3);rail(L,[[98,1272,-140],[92,1252,-141]],2.5);
   box(D,61,1196,-136,117,43,41,4);
  });
 }
 if(name==='uc_belt'){
  ring(F,[[982,0,0,170,135],[1038,0,0,180,144],[1119,0,0,167,137],[1169,0,0,154,132]]);
  box(D,0,1093,-158,65,112,48,5);box(M,0,1100,-166,34,41,10,4);
  mirror(()=>{
   box(P,108,1093,-129,95,107,81,7,.078);box(C,108,1118,-137,98,54,20,5,.078);
   box(P,52,1097,-169,84,124,44,6);box(C,52,1125,-176,84,58,18,5);
   for(let i=0;i<4;i++)box(i%2?L:A,24+31*i,1112,i<3?-182:-146,17,3.3,4,.65);
   box(D,137,1028,-96,41,61,62,4,.24);rail(L,[[133,1042,-112],[133,1024,-112],[141,1018,-112]],3.5);
  });
 }
 if(name.endsWith('_L'))sign(-1);
 if(name.startsWith('uc_arm_')){
  ring(F,[[1250,264,39,59,61],[1340,238,39,82,84],[1430,207,37,85,91],[1492,174,34,78,78]]);
  ring(C,[[1424,241,24,71,87],[1455,241,24,91,114],[1517,226,23,101,117],[1585,213,26,64,79],[1602,206,27,42,45]],12);
  plate(C,[[143,1545,-73],[221,1607,-42],[264,1577,-54],[330,1496,-48],[317,1436,-68],[251,1411,-98],[175,1437,-105]],88,6,28);
  plate(C,[[152,1542,-86],[221,1595,-64],[284,1528,-97],[248,1448,-124],[178,1443,-114]],27,4,6);
  plate(D,[[202,1509,-128],[264,1499,-127],[253,1446,-133],[211,1443,-134]],20,2,1);
  for(let y of [1488,1472])rail(L,[[212,y+10,-138],[233,y,-140],[254,y+10,-138]],5);
  rail(A,[[270,1572,-66],[307,1528,-71]],4);
  for(let j=0;j<2;j++){
   let x=260+j*19,y=1407-j*62;
   plate(C,[[x-38,y+20,-49],[x+21,y+35,-61],[x+58,y-38,-25],[x+31,y-57,-52],[x-11,y-42,-63]],69,5,8);
  }
  for(let y of [1252,1280])box(D,264,y,-36,116,22,105,4,.32);
 }
 if(name.startsWith('uc_forearm_')){
  ring(D,[[1029,318,-26,55,59],[1049,316,-16,63,76],[1157,295,18,87,105],[1219,276,39,82,91],[1244,270,42,62,78]]);
  plate(C,[[216,1202,-53],[238,1236,-60],[337,1233,-57],[369,1180,-86],[373,1048,-93],[313,1022,-110],[263,1058,-101]],71,6,18);
  plate(C,[[242,1205,-82],[281,1218,-88],[304,1162,-116],[305,1056,-114],[265,1088,-109]],22,4,6);
  plate(C,[[299,1218,-99],[344,1217,-90],[365,1168,-100],[365,1080,-116],[329,1038,-119],[308,1060,-121]],29,4,7);
  const p=[[319,1200,-122],[321,1146,-133],[325,1057,-136]];
  rail(D,p,12);rail(L,p.map(([x,y,z])=>[x,y,z-3]),5);
  for(let j=0;j<3;j++)rail(A,[[272+j*6,1188-j*32,-119],[275+j*6,1166-j*32,-123]],3.3);
  // Taper into the wrist ring instead of a horizontal slab across the hand.
  ring(D,[[1001,319,-33,45,49],[1015,319,-31,51,55],[1038,317,-26,59,61]],12);
  ring(F,[[1002,319,-34,47,51],[1009,319,-34,50,53],[1013,319,-34,49,53]],12);
  plate(D,[[272,1045,-92],[317,1034,-110],[367,1053,-95],[363,1027,-91],[321,1010,-94],[279,1024,-83]],32,3,3);
 }
 if(name.startsWith('uc_thigh_')){
  ring(F,[[592,114,-24,71,79],[708,118,-19,84,89],[873,116,-7,98,105],[961,104,-4,88,84]]);
  for(let y of [872,932])ring(P,[[y,114,-5,104,116],[y+32,111,-6,106,114]]);
  box(M,127,891,-121,55,35,16,2,-.18);
  box(D,174,924,-115,108,148,98,8,-.06);box(P,173,912,-128,91,121,34,6,-.06);
  box(P,174,968,-138,104,41,38,5,-.06);box(F,174,928,-137,25,84,15,2);box(M,174,939,-141,9,24,7,1);
  ring(D,[[599,111,-19,82,94],[713,115,-20,92,102],[805,117,-9,93,106]]);
  plate(C,[[37,785,-87],[87,817,-127],[172,833,-121],[212,821,-76],[196,731,-90],[143,702,-122],[73,723,-128]],61,5,11);
  rail(L,[[144,807,-142],[150,742,-148],[160,733,-143]],4);
  rail(A,[[129,790,-144],[134,742,-150]],2.2);
  plate(C,[[60,711,-108],[113,705,-131],[179,701,-122],[203,666,-96],[187,607,-116],[133,579,-132],[64,605,-118]],76,4,11);
  rail(L,[[151,695,-146],[160,685,-148],[155,619,-152],[147,610,-151],[146,596,-147]],4.4);
  rail(A,[[177,659,-137],[175,627,-139]],3);
 }
 if(name.startsWith('uc_shin_')){
  ring(D,[[164,138,-3,58,66],[210,134,-5,72,78],[387,120,-16,82,93],[479,119,-24,77,83],[537,113,-22,73,78]]);
  plate(C,[[33,565,-101],[64,586,-116],[98,559,-149],[157,562,-145],[193,578,-112],[202,515,-115],[170,452,-136],[81,449,-136],[47,480,-118]],96,6,9);
  plate(D,[[59,551,-129],[116,535,-162],[182,548,-136],[158,462,-144],[84,460,-145]],20,4,5);
  for(let j=0;j<3;j++)rail(j===1?A:L,[[65+j*5,539-j*27,-151],[68+j*5,523-j*27,-151]],3);
  plate(C,[[47,443,-101],[100,435,-129],[174,444,-126],[201,424,-105],[206,251,-86],[193,194,-97],[131,178,-112],[77,200,-99]],80,5,9);
  plate(C,[[80,432,-130],[147,438,-145],[172,423,-134],[181,205,-113],[137,187,-123],[89,202,-112]],30,4,5);
  rail(L,[[135,429,-153],[136,396,-153]],11);rail(L,[[144,270,-141],[149,204,-133]],12);
  for(let j=0;j<6;j++)rail(j%2?L:A,[[61+j*3,417-j*31,-131+j*3],[63+j*3,398-j*31,-130+j*3]],3.2);
  box(D,139,186,-90,105,24,111,3);
 }
 return finish();
}

// The helmet is mounted on the existing head anchor, independent of the animated face and hair.
export function carbonSixHelmet(blue){
 const group=new T.Group(),hinge=new T.Group(),accent=blue?0x269dff:0xff148b;
 group.name='Ultimate Carbon VI / casque intégral';hinge.name='Visière articulée';hinge.position.set(0,1.719,.009);group.add(hinge);
 const steel=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const mats={[C]:steel(0x32313a,.62,.35),[D]:steel(0x111117,.42,.49),[M]:steel(0x54525c,.77,.33),
  [L]:new T.MeshBasicMaterial({color:accent,toneMapped:false}),[A]:new T.MeshBasicMaterial({color:blue?0x98ecff:0xff83c7,toneMapped:false}),
  glass:new T.MeshPhysicalMaterial({color:blue?0x063585:0x850439,emissive:accent,emissiveIntensity:.125,metalness:.46,roughness:.165,clearcoat:1,clearcoatRoughness:.11})};
 const put=(built,parent)=>{for(const {material,geometry} of built.primitives){
  const m=mats[material];m.name='Carbone VI / '+material;const mesh=new T.Mesh(geometry,m);mesh.name=m.name;
  if(parent===hinge)mesh.position.copy(hinge.position).negate();
  mesh.castShadow=!m.isMeshBasicMaterial;mesh.receiveShadow=true;parent.add(mesh);
 }};
 const shell=builder(),{ring,mirror,plate,box,rail}=shell;
 ring(D,[[1573,0,23,71,74],[1600,0,24,88,90],[1664,0,30,108,86],[1733,0,29,112,96],[1813,0,29,77,93]],20);
 ring(C,[[1713,0,17,112,129],[1733,0,16,114,130],[1773,0,18,106,122],[1808,0,23,90,104],[1833,0,24,66,79],[1845,0,24,33,45],[1848,0,23,11,20]],20);
 plate(C,[[-94,1731,-70],[-78,1794,-76],[-44,1833,-40],[0,1844,-29],[44,1833,-40],[78,1794,-76],[94,1731,-70],[61,1718,-117],[0,1710,-126],[-61,1718,-117]],22,3,7);
 plate(D,[[-40,1823,-66],[-23,1846,-18],[23,1846,-18],[40,1823,-66],[29,1723,-129],[-29,1723,-129]],23,3,3);
 plate(C,[[-26,1839,-32],[26,1839,-32],[26,1775,-119],[20,1761,-128],[-20,1761,-128],[-26,1775,-119]],19,3,4);
 box(D,0,1744,-134,49,26,34,3);
 mirror(()=>{
  plate(C,[[52,1818,-68],[81,1801,-58],[111,1752,-44],[112,1710,-45],[86,1719,-101]],46,3,3);
  box(D,108,1697,-30,30,82,88,5);box(C,113,1690,-36,23,55,71,4);
  plate(C,[[91,1710,-95],[109,1704,-61],[100,1637,-47],[58,1582,-70],[27,1579,-99],[54,1615,-122],[82,1658,-108]],59,4,6);
  rail(M,[[96,1683,-96],[87,1647,-100],[62,1613,-111],[32,1597,-118]],5);
  box(D,97,1764,-57,10,26,33,2,.34);
 });
 plate(C,[[-70,1624,-107],[-26,1603,-130],[0,1610,-138],[26,1603,-130],[70,1624,-107],[43,1587,-109],[17,1575,-119],[-17,1575,-119],[-43,1587,-109]],49,3,3);
 put(shell.finish(),group);
 const face=builder();
 function lens(x,y,d=0){return [x,y,-144+.0047*x*x+.0019*(y-1672)**2+d]}
 const rows=[[1609,23],[1615,44],[1633,66],[1660,87],[1686,95],[1713,94],[1720,88]];
 for(let i=1;i<rows.length;i++)for(let j=-10;j<10;j++){
  const at=(k,n)=>{let [y,w]=rows[k];return lens(w*n/10,y+6*(n/10)**2)};
  face.quad('glass',at(i-1,j),at(i,j),at(i,j+1),at(i-1,j+1));
 }
 face.mirror(()=>{
  const path=(m,points,w,d=-3)=>face.rail(m,points.map(([x,y])=>lens(x,y,d)),w);
  path(D,[[0,1716],[46,1716],[89,1722],[97,1712],[97,1682],[85,1652],[64,1626],[40,1610],[19,1605],[0,1605]],7);
  path(L,[[0,1617],[12,1617],[23,1611],[37,1615]],2.4,-5);
  path(L,[[61,1636],[76,1656],[82,1670]],2,-4);
  path(A,[[32,1711],[49,1712]],2.4,-6);
 });
 put(face.finish(),hinge);
 let target=0,triangles=0;
 group.traverse(o=>{if(o.isMesh)triangles+=o.geometry.attributes.position.count/3;});
 return {group,triangles,visor(open){target=open?1.12:0;return true},update(dt){hinge.rotation.x+=(target-hinge.rotation.x)*(1-Math.exp(-dt*12))},settle(){hinge.rotation.x=target},
  dispose(){group.traverse(o=>o.geometry?.dispose());for(const m of Object.values(mats))m.dispose();group.removeFromParent()}};
}
