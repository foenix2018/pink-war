// SY-05 tactical android, N-08 reference. Rigid skin batches, millimetre geometry.
import * as T from './vendor/three.webgpu.min.js';
import {SY05_RIFLE} from './enemy-weapon-layout.js';
const V=p=>new T.Vector3(...p), metres=p=>p.map(x=>x*.001);
const front=[0,0,-1],back=[0,0,1];
function stamping(points,out,depth,crown){
 const axis=V(out).normalize(),rim=points.map(V),n=rim.length;
 const centre=rim.reduce((c,p)=>c.add(p),new T.Vector3()).divideScalar(n);
 const normal=new T.Vector3();
 for(let i=0;i<n;i++)normal.add(new T.Vector3().crossVectors(rim[i].clone().sub(centre),rim[(i+1)%n].clone().sub(centre)));
 if(normal.dot(axis)<0)rim.reverse();
 const inner=rim.map(p=>p.clone().addScaledVector(axis,-depth));
 const bevel=rim.map(p=>p.clone().lerp(centre,.075).addScaledVector(axis,Math.min(3,depth*.34)));
 const top=centre.clone().addScaledVector(axis,crown),base=centre.clone().addScaledVector(axis,-depth);
 const pos=[],uv=[],u=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.9?V(back):V([0,1,0])).normalize(),v=new T.Vector3().crossVectors(axis,u);
 const span=a=>Math.max(1,...rim.map(p=>Math.abs(p.clone().sub(centre).dot(a))))*2;
 const w=span(u),h=span(v);
 function tri(a,b,c){for(const p of [a,b,c]){pos.push(p.x*.001,p.y*.001,p.z*.001);const d=p.clone().sub(centre);uv.push(.5+d.dot(u)/w,.5+d.dot(v)/h);}}
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  tri(inner[i],inner[j],rim[j]);tri(inner[i],rim[j],rim[i]);
  tri(rim[i],rim[j],bevel[j]);tri(rim[i],bevel[j],bevel[i]);
  tri(bevel[i],bevel[j],top);tri(inner[j],inner[i],base);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export const SY05_REVISION='sy05-tactical-1';
export function buildSY05({armor,dark,servo,glow,optics,boneAt,assembly,thorax,pelvis,detail,ranged=true}){
 const fine=detail!=='low',body=assembly(thorax),hips=assembly(pelvis),armRig=[],legRig=[];
 const neck=boneAt('sensor-head',[0,1.718,.014],thorax),head=assembly(neck);
 const shell=armor.clone();shell.color.setHex(0x929096);shell.roughness=.69;shell.metalness=.73;shell.bumpScale=.0014;shell.name='SY-05 / worn battleship graphite';
 const edge=shell.clone();edge.color.setHex(0x67696f);edge.name='SY-05 / secondary armor';
 const ink=new T.MeshStandardMaterial({color:0xd9c8b7,roughness:.8,metalness:.2});ink.name='SY-05 / ivory stencil';
 const plate=(a,p,n=front,d=16,c=9,m=shell)=>a.add(stamping(p,n,d,c),m);
 const rod=(a,m,p,q,r,t=r)=>a.limb(m,metres(p),metres(q),r*.001,t*.001,m!==glow&&m!==optics);
 const box=(a,m,size,p,r=[0,0,0],bevel=3)=>a.box(m,metres(size),metres(p),r,bevel*.001,m!==glow&&m!==optics);
 const light=(a,p,q,r=3,m=glow)=>rod(a,m,p,q,r);
 function cable(a,points,r,m=dark){const curve=new T.CatmullRomCurve3(points.map(p=>V(metres(p))));a.add(new T.TubeGeometry(curve,fine?12:6,r*.001,fine?6:4,false),m);if(fine)for(let k=1;k<10;k+=2){const p=curve.getPoint(k/10),q=curve.getPoint(k/10+.018);rod(a,servo,p.multiplyScalar(1000).toArray(),q.multiplyScalar(1000).toArray(),r+1);}}
 function bolt(a,p,n=front,r=4){if(!fine)return;const q=p.map((v,i)=>v+n[i]*4);rod(a,dark,p,q,r);rod(a,servo,q,q.map((v,i)=>v+n[i]*1.3),r*.57);}
 function axle(a,[x,y,z],r,w,s){const d=(f,t,k,m)=>rod(a,m,[x+s*f,y,z],[x+s*t,y,z],k);d(-w,w,r,dark);d(w,w+5,r*.86,servo);d(w+5,w+10,r*.72,dark);d(w+10,w+14,r*.48,servo);d(w+14,w+16,r*.27,dark);if(fine)for(let i=0;i<6;i++)bolt(a,[x+s*(w+9),y+Math.sin(i*Math.PI/3)*r*.60,z+Math.cos(i*Math.PI/3)*r*.60],[s,0,0],3);}
 function badge(a,x,y,z,w){const p=[[x-w,y,z],[x+w,y,z],[x,y-w*1.35,z]];plate(a,p,front,6,1,dark);for(let i=0;i<3;i++)light(a,p[i].map((v,k)=>v+(k===2?-3:0)),p[(i+1)%3].map((v,k)=>v+(k===2?-3:0)),2.7);light(a,[x,y-6,z-4],[x,y-w*.78,z-4],2);}
 function stencil(a,str,x,y,z,size){if(!fine)return;const font={'S':'111100111001111','Y':'101101010010010','-':'000000111000000','0':'111101101101111','5':'111100111001111','N':'101111111111101','8':'111101111101111'};[...str].forEach((ch,k)=>{const g=font[ch];if(g)for(let j=0;j<15;j++)if(g[j]==='1')box(a,ink,[size*.88,size*.87,1.6],[x-(k*4+j%3)*size,y-Math.floor(j/3)*size,z],[0,0,0],0);});}
 // Central load path and neck, machined black beneath the layered shells.
 rod(body,dark,[0,1008,18],[0,1529,25],75,127);
 rod(body,dark,[0,1340,22],[0,1638,20],145,110);
 rod(body,servo,[0,1594,12],[0,1763,15],55,39);
 plate(body,[[-99,1632,-80],[0,1657,-96],[99,1632,-80],[70,1688,-62],[0,1701,-57],[-70,1688,-62]],front,23,9,edge);
 for(let i=0;i<5;i++)rod(body,dark,[0,1648+i*20,13],[0,1661+i*20,13],52-i*2);
 rod(hips,dark,[-147,1010,10],[147,1010,10],95);
 plate(hips,[[-95,1090,-110],[95,1090,-110],[81,1015,-142],[44,915,-100],[-44,915,-100],[-81,1015,-142]],front,50,12);
 for(let i=0;i<5;i++){const y=1083+i*56,w=77+i*10,z=-103-i*8;plate(body,[[-w,y+38,z],[w,y+38,z],[w-12,y+4,z-7],[0,y-9,z-15],[-w+12,y+4,z-7]],front,30,8,i%2?edge:shell);}
 // Domed, segmented combat helmet on a black gasket; sharp scarlet brow.
 const rings=[[1748,69,67,0],[1790,104,97,-5],[1852,122,111,-6],[1917,126,113,2],[1970,103,101,12],[2006,57,65,21],[2017,15,20,22]];
 const geo=new T.LatheGeometry(rings.map(([y,x])=>new T.Vector2(x*.001,y*.001)),14);
 geo.scale(.84,1,.79);head.add(geo,dark);
 // Crown panels follow two longitudinal seams, rather than a single spherical shell.
 for(let k=0;k<8;k++){const a0=(k+.05)*Math.PI/4,a1=(k+.95)*Math.PI/4;const point=(i,a)=>{const [y,x,z,o]=rings[i];return [Math.sin(a)*x,y,Math.cos(a)*z+o]};for(let row=3;row<6;row++){const a=(a0+a1)*.5;plate(head,[point(row,a0),point(row,a1),point(row+1,a1),point(row+1,a0)],[Math.sin(a)*.75,.65,Math.cos(a)*.75],8,5,row===3?edge:shell);}}
 plate(head,[[-104,1910,-90],[-64,1949,-111],[-35,1985,-90],[0,2004,-67],[35,1985,-90],[64,1949,-111],[104,1910,-90],[66,1909,-128],[0,1890,-150],[-66,1909,-128]],front,12,10,edge);
 plate(head,[[-48,1958,-110],[-28,1990,-96],[0,2010,-62],[28,1990,-96],[48,1958,-110],[25,1914,-142],[-25,1914,-142]],front,8,7);
 plate(head,[[-108,1843,-90],[0,1820,-128],[108,1843,-90],[78,1778,-81],[39,1737,-82],[-39,1737,-82],[-78,1778,-81]],front,66,8,dark);
 plate(head,[[-52,1808,-115],[0,1788,-139],[52,1808,-115],[39,1747,-94],[-39,1747,-94]],front,16,6,edge);
 for(const s of [-1,1]){
 const X=(x,y,z)=>[x*s,y,z],side=X(1,0,0),oblique=X(.55,0,-.8);
 const panel=(a,p,n=front,d=16,c=9,m=shell)=>plate(a,p.map(v=>X(...v)),n,d,c,m);
 // Recessed chevron lens and heavy frontal brow.
 panel(head,[[0,1903,-130],[63,1917,-109],[111,1898,-76],[112,1868,-84],[64,1848,-118],[0,1839,-145]],oblique,21,5,dark);
 panel(head,[[0,1911,-129],[62,1926,-108],[112,1905,-79],[116,1885,-78],[66,1878,-119],[0,1860,-150]],oblique,16,8);
 light(head,[0,1849,-150],X(66,1868,-122),6,optics);light(head,X(66,1868,-122),X(111,1882,-85),5,optics);
 panel(head,[[4,1837,-143],[67,1857,-120],[105,1874,-83],[97,1838,-85],[63,1781,-102],[31,1750,-112]],oblique,14,9);
 panel(head,[[45,1908,-130],[57,1960,-91],[81,1986,-37],[113,1945,9],[123,1900,-50],[92,1910,-95]],oblique,12,8);
 panel(head,[[108,1905,-51],[123,1935,12],[117,1894,89],[93,1815,81],[104,1817,-35]],side,15,6);
 axle(head,X(111,1892,16),38,13,s);rod(head,dark,X(134,1912,38),X(141,1985,62),12,8);rod(head,servo,X(141,1985,62),X(s===1?150:147,s===1?2051:2074,80),5,3);
 bolt(head,X(106,1836,-65),oblique);
 bolt(head,X(66,1955,-102),oblique);
 panel(head,[[74,1945,84],[97,1904,103],[93,1838,92],[50,1795,77],[48,1888,123]],back,15,7);
 for(let j=0;j<3;j++)light(head,X(60+j*10,1855,104),X(60+j*10,1878,112),2,dark);
 // Collar, ribs, split breastplate and ORDRE reactor.
 rod(body,dark,X(95,1503,34),X(278,1556,24),85,62);
 cable(body,[X(137,1608,70),X(205,1470,107),X(174,1323,86),X(102,1285,18)],12);
 cable(body,[X(129,1525,53),X(194,1450,-10),X(185,1337,-31),X(112,1291,-15)],9);
 for(let k=0;k<3;k++)panel(body,[[70,1310+k*40,-94],[160+k*17,1329+k*40,-67],[190+k*12,1345+k*40,1],[147,1304+k*40,52],[87,1289+k*40,12]],side,28,8,edge);
 panel(body,[[14,1629,-101],[119,1640,-76],[223,1594,-65],[224,1514,-102],[161,1409,-127],[52,1418,-171],[21,1473,-171]],oblique,52,16);
 panel(body,[[31,1592,-141],[125,1605,-116],[186,1570,-108],[167,1513,-149],[42,1504,-177]],front,20,8);
 panel(body,[[30,1500,-168],[165,1505,-148],[155,1438,-145],[72,1395,-146],[43,1431,-175]],front,18,8,edge);
 bolt(body,X(113,1587,-135));bolt(body,X(168,1553,-123));bolt(body,X(57,1462,-182));
 if(s===-1)stencil(body,'SY-05',-50,1560,-159,5.5);
 if(s===1)badge(body,91,1571,-178,26);
 // Rear armored backpack and exhausts.
 panel(body,[[15,1635,115],[135,1645,121],[199,1577,146],[171,1401,169],[90,1336,150],[32,1420,142]],back,40,13);
 for(let j=0;j<3;j++){const y=1085+j*78;panel(body,[[18,y+52,107],[85,y+58,111],[108,y+28,132],[80,y-7,124],[20,y-12,112]],back,26,10,edge);}
 cable(body,[X(110,1452,130),X(142,1344,164),X(116,1224,145),X(86,1108,92)],10);
 for(let j=0;j<5;j++)box(body,dark,[67,10,8],X(112,1510+j*20,184),[0,0,0],1);
 light(body,X(46,1565,177),X(46,1472,179),3);
 // Shoulder armor, thick but detached from the body for arm articulation.
 const S=X(263,1545,8),E=X(340,1262,35),W=X(382,977,-12);
 const upper=boneAt('arm-'+s+'-shoulder',metres(S),thorax),lower=boneAt('arm-'+s+'-elbow',metres(E),upper),wrist=boneAt('arm-'+s+'-wrist',metres(W),lower);
 const u=assembly(upper),l=assembly(lower),f=assembly(wrist);
 armRig.push({upper,lower,wrist,side:s});axle(u,S,83,64,s);rod(u,dark,S,E,56,37);
 panel(u,[[180,1594,-62],[235,1656,-71],[336,1650,-24],[400,1582,44],[361,1499,47],[279,1495,-75]],X(.36,1,-.28),36,17);
 panel(u,[[203,1599,-92],[265,1638,-107],[344,1607,-104],[384,1537,-66],[344,1496,-76],[263,1503,-103]],front,44,12);
 panel(u,[[340,1618,-82],[397,1584,22],[393,1513,70],[347,1475,26],[334,1517,-63]],side,28,12,edge);
 badge(u,s*294,1574,-120,27);bolt(u,X(253,1600,-115));bolt(u,X(342,1519,-94));
 panel(u,[[245,1486,-34],[311,1493,-50],[354,1426,-24],[350,1339,2],[303,1315,-15],[273,1383,-36]],front,52,14);
 panel(u,[[309,1493,22],[360,1449,66],[376,1351,74],[338,1328,20]],side,25,11);
 cable(u,[X(256,1500,52),X(282,1414,93),X(328,1325,89),X(353,1279,55)],8);
 light(u,X(315,1433,-52),X(332,1362,-32),5);
 axle(l,E,54,49,s);rod(l,dark,E,W,45,38);
 panel(l,[[297,1218,-30],[342,1250,-23],[395,1206,-20],[418,1133,-39],[398,1001,-67],[348,1006,-60],[336,1125,-56]],front,39,14);
 panel(l,[[390,1223,4],[420,1198,42],[426,1084,32],[409,1003,-14],[393,1056,-52]],side,25,9);
 panel(l,[[317,1184,77],[380,1200,83],[412,1088,64],[370,1033,28]],back,25,8,edge);
 panel(l,[[340,1197,-52],[391,1185,-47],[400,1136,-59],[365,1098,-71],[345,1127,-64]],front,11,7,edge);
 rod(l,servo,X(327,1204,37),X(350,1004,0),14,10);light(l,X(383,1181,-43),X(391,1110,-58),5);light(l,X(380,1077,-76),X(374,1024,-80),4);
 bolt(l,X(356,1206,-40));bolt(l,X(386,1045,-84));rod(l,dark,X(380,1020,-9),W,36,35);
 const hand=(x,y,z)=>[W[0]+x,W[1]+y,W[2]+z];
 rod(f,dark,W,hand(0,0,-52),32,26);
 plate(f,[hand(s*17,27,6),hand(s*31,24,-42),hand(s*29,-15,-64),hand(s*20,-28,-5)],side,19,6);
 for(let k=0;k<4;k++){const h=(k-1.5)*15;const chain=s===1?[hand(2,h,-25),hand(-7,h,-59),hand(-42,h,-62),hand(-56,h,-38)]:[hand(-4,-16,h-25),hand(22,-28,h-25),hand(57,-19,h-25),hand(68,6,h-25)];for(let j=0;j<3;j++)rod(f,j===1?servo:dark,chain[j],chain[j+1],9-j,7-j);}
 rod(f,servo,hand(0,21,0),hand(-s*36,30,-15),11,9);rod(f,dark,hand(-s*36,30,-15),hand(-s*49,15,-42),9,5);
 // Tactical belt and modular pouches, with defined rim, clasp and latch.
 panel(hips,[[69,1094,-65],[159,1107,-21],[218,1069,44],[192,1014,21],[133,1021,-89]],oblique,30,8,edge);
 for(let j=0;j<3;j++){const x=85+j*48,z=-155+j*24;box(hips,dark,[47,72,48],X(x,1045,z),[0,s*.14,0]);box(hips,shell,[42,32,8],X(x,1071,z-25),[0,s*.14,0]);box(hips,servo,[10,18,5],X(x,1045,z-28),[0,0,0],1);}
 // Human-proportioned forward knee, broad lower leg and solid segmented boots.
 const H=X(147,1007,8),K=X(178,552,-67),A=X(205,139,14);
 const thigh=boneAt('leg-'+s+'-hip',metres(H),pelvis),shin=boneAt('leg-'+s+'-knee',metres(K),thigh),foot=boneAt('leg-'+s+'-ankle',metres(A),shin);
 legRig.push({upper:thigh,lower:shin,foot,side:s,hip:metres(H),knee:metres(K),ankle:metres(A)});
 const v=assembly(thigh),c=assembly(shin),b=assembly(foot);axle(v,H,78,62,s);rod(v,dark,H,K,73,55);
 rod(v,servo,X(195,947,75),X(215,611,15),23,15);
 cable(v,[X(96,979,37),X(73,884,75),X(100,771,70),X(143,621,13)],10);
 panel(v,[[62,956,-57],[142,996,-83],[228,963,-67],[267,895,-58],[254,739,-105],[208,628,-122],[127,651,-116],[98,783,-94]],front,47,19);
 panel(v,[[230,971,-45],[273,918,28],[285,798,45],[265,677,-39],[235,632,-98],[223,756,-102]],side,35,13);
 panel(v,[[83,873,55],[151,929,104],[229,886,95],[247,712,67],[174,652,35],[114,743,74]],back,34,11,edge);
 panel(v,[[220,916,-69],[269,889,-53],[266,815,-78],[235,780,-98]],oblique,16,8,edge);
 light(v,X(242,892,-82),X(249,817,-99),6);
 bolt(v,X(127,946,-89));bolt(v,X(219,935,-82));bolt(v,X(200,673,-142));
 if(s===1)stencil(v,'N-08',s*206,888,-118,7);
 axle(c,K,65,66,s);rod(c,dark,K,A,62,47);rod(c,servo,X(135,509,-10),X(176,164,50),20,15);
 panel(c,[[121,580,-115],[177,607,-132],[239,573,-116],[243,493,-115],[198,459,-105],[132,486,-97]],front,28,13,edge);
 panel(c,[[119,479,-94],[185,491,-114],[254,459,-91],[270,365,-69],[248,202,-38],[217,160,-52],[161,195,-52],[149,353,-83]],front,42,18);
 panel(c,[[252,463,-51],[280,430,23],[292,331,72],[253,184,47],[229,176,-33],[244,358,-54]],side,33,12);
 panel(c,[[127,467,20],[213,475,42],[264,412,81],[246,265,90],[213,191,70],[158,263,58]],back,33,8,edge);
 panel(c,[[167,435,-112],[204,454,-117],[233,424,-105],[229,281,-66],[197,237,-65],[180,317,-90]],front,13,7,edge);
 light(c,X(252,409,-65),X(261,350,-60),5);bolt(c,X(170,443,-111));bolt(c,X(220,210,-60));
 axle(b,A,47,58,s);rod(b,dark,A,X(205,54,-38),51,52);
 box(b,dark,[153,25,257],X(205,16,-53),[0,s*.065,0],5);
 panel(b,[[137,102,-32],[205,150,-23],[268,109,-24],[279,53,-115],[258,35,-169],[151,35,-168],[131,60,-102]],front,38,12);
 for(let j=-1;j<=1;j++){const x=205+j*49;panel(b,[[x-23,65,-105],[x+23,65,-105],[x+25,43,-188],[x+19,22,-199],[x-19,22,-199],[x-25,43,-188]],[0,1,-.55],14,9,j===0?shell:edge);}
 panel(b,[[151,89,51],[257,89,51],[272,22,82],[142,22,82]],back,24,8);
 }
 if(!ranged)return {legRig,armRig,bladeRig:[],groundGun:null,gunSignal:null,sensorAnchor:[.047,1.867],hipHeight:1.007};
 // Long tactical energy rifle. Geometry and projectile origin share one layout.
 const {pivot:p,muzzle:m}=SY05_RIFLE,groundGun=boneAt('aimed-field-rifle',[p.x,p.y,p.z],thorax),gun=assembly(groundGun);
 const G=(x,y,z)=>[p.x*1000+x,p.y*1000+y,z];
 const gp=(mat,size,x,y,z,b=4)=>box(gun,mat,size,G(x,y,z),[0,0,0],b);
 gp(dark,[85,101,695],0,0,-247,8);gp(shell,[100,75,322],0,17,-209,9);gp(edge,[90,76,290],0,1,-503,8);
 gp(dark,[75,115,143],0,-17,112,7);gp(shell,[85,82,42],0,-16,184,5);
 gp(dark,[43,106,65],13,-78,-109,6);gp(shell,[44,143,87],0,-100,-247,5);
 gp(servo,[60,18,82],0,-167,-247,3);gp(dark,[68,48,122],0,72,-191,6);
 gp(shell,[53,43,105],0,92,-192,5);light(gun,G(0,94,-249),G(0,94,-251),9);
 rod(gun,dark,G(0,0,-607),G(0,0,m.z*1000),25,19);rod(gun,servo,G(0,0,-675),G(0,0,-780),17);
 gp(shell,[70,65,62],0,0,m.z*1000+33,7);rod(gun,dark,G(0,0,m.z*1000+9),G(0,0,m.z*1000),18);
 for(const s of [-1,1]){
 const side=(x,y,z)=>G(s*x,y,z);
 plate(gun,[side(50,30,-67),side(53,34,-260),side(58,8,-290),side(51,-33,-261),side(47,-41,-105)],[s,0,0],9,7,edge);
 plate(gun,[side(43,25,-364),side(50,31,-515),side(50,10,-617),side(46,-26,-561),side(44,-28,-390)],[s,0,0],10,5,shell);
 for(let k=0;k<8;k++)gp(dark,[9,14,19],s*49,38,-80-k*36,1);
 for(let k=0;k<5;k++)gp(dark,[10,35,14],s*47,2,-392-k*43,1);
 light(gun,G(s*53,8,-118),G(s*53,8,-263),4);
 light(gun,G(s*47,5,-385),G(s*47,5,-594),4);
 for(let k=0;k<4;k++)bolt(gun,G(s*51,-19,-96-k*45),[s,0,0],3);
 }
 const gunSignal=boneAt('weapon-ready-emitter',[m.x,m.y,m.z],groundGun);
 rod(assembly(gunSignal),glow,G(0,0,m.z*1000+3),G(0,0,m.z*1000),8);
 return {legRig,armRig,bladeRig:[],groundGun,gunSignal,sensorAnchor:[.047,1.867],hipHeight:1.007};
}
