// SY-05 tactical android, N-08 reference. Rigid skin batches, millimetre geometry.
import * as T from './vendor/three.webgpu.min.js';
import {profile,loft,limb} from './geo.js';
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
 const bevel=rim.map(p=>p.clone().lerp(centre,.085).addScaledVector(axis,crown));
 const base=centre.clone().addScaledVector(axis,-depth);
 const pos=[],uv=[],u=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.9?V(back):V([0,1,0])).normalize(),v=new T.Vector3().crossVectors(axis,u);
 const span=a=>Math.max(1,...rim.map(p=>Math.abs(p.clone().sub(centre).dot(a))))*2;
 const w=span(u),h=span(v);
 function tri(a,b,c){for(const p of [a,b,c]){pos.push(p.x*.001,p.y*.001,p.z*.001);const d=p.clone().sub(centre);uv.push(.5+d.dot(u)/w,.5+d.dot(v)/h);}}
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  tri(inner[i],inner[j],rim[j]);tri(inner[i],rim[j],rim[i]);
  tri(rim[i],rim[j],bevel[j]);tri(rim[i],bevel[j],bevel[i]);
  tri(inner[j],inner[i],base);
 }
 const outline=bevel.map(p=>new T.Vector2(p.clone().sub(centre).dot(u),p.clone().sub(centre).dot(v)));
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(outline,[])){const a=bevel[i],b=bevel[j],c=bevel[k];if(b.clone().sub(a).cross(c.clone().sub(a)).dot(axis)<0)tri(a,c,b);else tri(a,b,c);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export const SY05_REVISION='sy05-tactical-2';
export function buildSY05({armor,dark,servo,glow,optics,boneAt,assembly,thorax,pelvis,detail,ranged=true}){
 const fine=detail!=='low',body=assembly(thorax),hips=assembly(pelvis),armRig=[],legRig=[];
 const neck=boneAt('sensor-head',[0,1.735,.014],thorax),head=assembly(neck);
 const shell=armor.clone();shell.color.setHex(0x737076);shell.roughness=.46;shell.metalness=.79;shell.bumpScale=.00067;shell.clearcoat=.08;shell.clearcoatRoughness=.38;shell.name='SY-05 / worn battleship graphite';
 const edge=shell.clone();edge.color.setHex(0x4c4a4e);edge.roughness=.54;edge.metalness=.72;edge.name='SY-05 / secondary armor';
 const ink=new T.MeshStandardMaterial({color:0xd9c8b7,roughness:.8,metalness:.2});ink.name='SY-05 / ivory stencil';
 const plate=(a,p,n=front,d=16,c=9,m=shell)=>a.add(stamping(p,n,d,c),m);
 const rod=(a,m,p,q,r,t=r)=>a.add(limb(metres(p),metres(q),r*.001,t*.001,fine?(r>25?12:6):6),m,null,m!==glow&&m!==optics);
 const box=(a,m,size,p,r=[0,0,0],bevel=3)=>{
 const [x,y,z]=size.map(v=>v*.5),q=Math.min(bevel,x*.4,y*.4),ring=[[-x+q,-y],[x-q,-y],[x,-y+q],[x,y-q],[x-q,y],[-x+q,y],[-x,y-q],[-x,-y+q]];
 const shape=new T.Shape(ring.map(([a,b])=>new T.Vector2(a*.001,b*.001)));
 const g=new T.ExtrudeGeometry(shape,{depth:2*z*.001,bevelEnabled:false,curveSegments:1});g.translate(0,0,-z*.001);g.rotateX(r[0]);g.rotateY(r[1]);g.rotateZ(r[2]);g.translate(...metres(p));a.add(g,m,null,m!==glow&&m!==optics);
 };
 const light=(a,p,q,r=3,m=glow)=>rod(a,m,p,q,r);
 function cable(a,points,r,m=dark){const curve=new T.CatmullRomCurve3(points.map(p=>V(metres(p))));a.add(new T.TubeGeometry(curve,fine?12:6,r*.001,fine?6:4,false),m);if(fine)for(let k=1;k<10;k+=2){const p=curve.getPoint(k/10),q=curve.getPoint(k/10+.018);rod(a,servo,p.multiplyScalar(1000).toArray(),q.multiplyScalar(1000).toArray(),r+1);}}
 function bolt(a,p,n=front,r=3.5){if(!fine)return;const q=p.map((v,i)=>v+n[i]*2.8);rod(a,servo,p,q,r,r*.79);}
 function axle(a,[x,y,z],r,w,s){const d=(f,t,k,m)=>rod(a,m,[x+s*f,y,z],[x+s*t,y,z],k);d(-w,w,r,dark);d(w,w+5,r*.86,servo);d(w+5,w+10,r*.72,dark);d(w+10,w+14,r*.48,servo);d(w+14,w+16,r*.27,dark);if(fine)for(let i=0;i<6;i++)bolt(a,[x+s*(w+9),y+Math.sin(i*Math.PI/3)*r*.60,z+Math.cos(i*Math.PI/3)*r*.60],[s,0,0],3);}
 function badge(a,x,y,z,w){const p=[[x-w,y,z],[x+w,y,z],[x,y-w*1.35,z]];plate(a,p,front,6,1,dark);for(let i=0;i<3;i++)light(a,p[i].map((v,k)=>v+(k===2?-3:0)),p[(i+1)%3].map((v,k)=>v+(k===2?-3:0)),2.7);light(a,[x,y-6,z-4],[x,y-w*.78,z-4],2);}
 function stencil(a,str,x,y,z,size){if(!fine)return;const font={'S':'111100111001111','Y':'101101010010010','-':'000000111000000','0':'111101101101111','5':'111100111001111','N':'101111111111101','8':'111101111101111'};[...str].forEach((ch,k)=>{const g=font[ch];if(g)for(let j=0;j<15;j++)if(g[j]==='1')box(a,ink,[size*.88,size*.87,1.6],[x-(k*4+j%3)*size,y-Math.floor(j/3)*size,z],[0,0,0],0);});}
 // The N-08 is an enclosed tactical chassis, not an exposed stick skeleton.
 // Waist segments overlap over a tapered core, with a central sternum insert.
 body.add(loft([[1.025,.105,.087,.014],[1.16,.112,.104,.017],[1.31,.155,.132,.013],[1.50,.218,.153,.008],[1.615,.193,.13,.021],[1.67,.121,.092,.03]],12),dark);
 rod(body,servo,[0,1607,12],[0,1763,15],55,39);
 plate(body,[[-117,1611,-89],[0,1658,-108],[117,1611,-89],[87,1687,-50],[0,1718,-49],[-87,1687,-50]],front,23,7,edge);
 for(let i=0;i<4;i++)rod(body,dark,[0,1678+i*14,13],[0,1688+i*14,13],49-i*2);
 rod(hips,dark,[-147,1010,10],[147,1010,10],100);
 plate(hips,[[-110,1097,-116],[110,1097,-116],[96,1019,-146],[47,929,-113],[-47,929,-113],[-96,1019,-146]],front,38,10,edge);
 for(let i=0;i<4;i++){const y=1084+i*67,w=84+i*13,z=-107-i*10;
  plate(body,[[-w,y+58,z+12],[-w*.57,y+65,z],[w*.58,y+65,z],[w,y+54,z+12],[w*.82,y+11,z],[w*.49,y-3,z-13],[-w*.51,y-3,z-13],[-w*.81,y+13,z]],front,22,6,i%2?edge:shell);
  if(fine){bolt(body,[-w*.60,y+40,z-4]);bolt(body,[w*.60,y+40,z-4]);}
 }
 // Lowered helmet: a dark internal liner, 12-sided polyhedral external shell;
 // the red visor is a thin recessed aperture, not a luminous full-face V.
 const rings=[[1748,56,69,2],[1787,82,102,0],[1830,107,117,-2],[1870,119,135,0],[1900,124,138,4],[1945,116,132,11],[1983,92,104,17],[2008,53,64,18],[2017,4,5,18]];
 head.add(loft(rings.map(([y,x,z,o])=>[y*.001,x*.00079,z*.00079,o*.001]),12),dark);
 const point=(i,a)=>{const [y,x,z,o]=rings[i];return [Math.sin(a)*x,y,-Math.cos(a)*z+o]};
 // Explicit longitudinal shell panels. Gaps follow the rib edges instead of
 // a second surface intersecting the helmet (no flickering on the forehead).
 for(let k=0;k<10;k++){
  const a0=(k+.018)*Math.PI/5,a1=(k+.982)*Math.PI/5,mid=(a0+a1)*.5;
  for(const [row,next] of [[4,5],[5,7],[7,8]]){
   const sweep=(row===5?Math.PI*.016:0);
   plate(head,[point(row,a0),point(row,a1),point(next,a1+sweep),point(next,a0+sweep)],[Math.sin(mid)*.72,.35+(row-4)*.17,-Math.cos(mid)*.72],8,3.8,(k===3||k===7)&&row===4?edge:shell);
  }
  if(k>=2&&k<=7)for(const [row,next] of [[1,3],[3,4]])plate(head,[point(row,a0),point(row,a1),point(next,a1),point(next,a0)],[Math.sin(mid)*.82,0,-Math.cos(mid)*.82],9,4,row===1?edge:shell);
 }
 // Faceted mandibular cage and inset respirator, kept dark around the optic.
 plate(head,[[-78,1841,-100],[0,1830,-137],[78,1841,-100],[68,1792,-92],[32,1748,-86],[-32,1748,-86],[-68,1792,-92]],front,36,4,dark);
 plate(head,[[-34,1823,-137],[0,1810,-143],[34,1823,-137],[32,1774,-112],[0,1755,-103],[-32,1774,-112]],front,10,4,edge);
 for(let k=0;k<3;k++)box(head,dark,[34-k*5,4,5],[0,1797-k*9,-133+k*3],[.03,0,0],0);
 for(const s of [-1,1]){
 const X=(x,y,z)=>[x*s,y,z],side=X(1,0,0),oblique=X(.55,0,-.8);
 const panel=(a,p,n=front,d=16,c=7,m=shell)=>plate(a,p.map(v=>X(...v)),n,d,c,m);
 // A shallow angular line wraps from the frontal slit to the temporal sensor.
 panel(head,[[0,1887,-143],[64,1891,-121],[113,1887,-75],[114,1854,-77],[63,1845,-125],[0,1840,-146]],oblique,10,2,dark);
 panel(head,[[0,1901,-141],[64,1908,-123],[113,1901,-76],[118,1888,-78],[65,1877,-128],[0,1868,-148]],oblique,17,5);
 light(head,[0,1857,-151],X(64,1865,-130),5.5);light(head,X(64,1865,-130),X(111,1878,-84),5.2);
 light(head,[0,1857,-155],X(64,1865,-134),3,optics);light(head,X(64,1865,-134),X(111,1878,-88),2.8,optics);
 panel(head,[[8,1838,-144],[63,1848,-127],[108,1872,-80],[100,1827,-78],[75,1790,-104],[39,1763,-111],[20,1794,-138]],oblique,16,5,edge);
 panel(head,[[55,1908,-121],[96,1903,-94],[114,1932,-44],[96,1964,-37],[74,1945,-93]],oblique,10,4);
 panel(head,[[97,1904,-64],[121,1928,2],[117,1882,68],[96,1822,83],[96,1804,-38]],side,17,5,edge);
 axle(head,X(111,1890,16),42,16,s);rod(head,dark,X(134,1912,32),X(137,1958,46),10,6);
 // Two compact asymmetrical aerials as on the N-08 reference.
 rod(head,servo,X(137,1958,46),X(s===1?146:142,s===1?2028:2044,70),5,2.4);
 bolt(head,X(103,1827,-71),oblique);bolt(head,X(67,1932,-106),oblique);
 for(let k=0;k<3;k++)light(head,X(67+k*9,1850,108),X(67+k*9,1874,113),1.8,dark);
 // Collar, ribs, split breastplate and ORDRE reactor.
 rod(body,dark,X(95,1503,34),X(278,1556,24),85,62);
 cable(body,[X(137,1608,70),X(205,1470,107),X(174,1323,86),X(102,1285,18)],12);
 cable(body,[X(129,1525,53),X(194,1450,-10),X(185,1337,-31),X(112,1291,-15)],9);
 cable(body,[X(216,1508,12),X(220,1428,48),X(155,1327,103),X(128,1242,79),X(111,1183,21)],10);
 cable(body,[X(183,1534,83),X(231,1469,117),X(212,1387,142),X(142,1296,119)],7);
 rod(body,servo,X(134,1275,47),X(91,1135,35),14,11);rod(body,dark,X(134,1275,47),X(111,1205,41),20,20);
 for(let i=0;i<3;i++){const y=1178+i*26;panel(body,[[70,y+24,22],[112,y+19,44],[121,y-10,32],[86,y-12,7]],side,10,3,edge);}
 for(let k=0;k<3;k++)panel(body,[[70,1310+k*40,-94],[160+k*17,1329+k*40,-67],[190+k*12,1345+k*40,1],[147,1304+k*40,52],[87,1289+k*40,12]],side,28,8,edge);
 panel(body,[[12,1629,-110],[90,1637,-115],[170,1620,-87],[227,1574,-67],[228,1501,-88],[180,1433,-124],[104,1415,-163],[34,1419,-179],[10,1498,-175]],oblique,44,8,edge);
 // Large individual slanted pectoral armour slabs, followed by lower wedge and side shell.
 panel(body,[[18,1626,-145],[93,1629,-130],[163,1608,-111],[206,1575,-97],[189,1513,-143],[113,1495,-174],[24,1500,-188]],front,30,7);
 panel(body,[[27,1490,-183],[106,1485,-177],[184,1507,-145],[167,1443,-151],[95,1414,-169],[48,1419,-177]],front,22,6);
 panel(body,[[171,1606,-105],[214,1581,-42],[243,1518,-9],[220,1450,-49],[182,1431,-109],[183,1520,-142]],oblique,20,7);
 for(let j=0;j<3;j++){const y=1363+j*29;panel(body,[[119,y+21,-109],[167,y+30,-80],[200,y+14,-53],[183,y-13,-91],[140,y-23,-117]],oblique,15,4,edge);}
 bolt(body,X(52,1608,-159));bolt(body,X(166,1580,-117));bolt(body,X(53,1463,-188));bolt(body,X(149,1449,-167));
 if(s===-1)stencil(body,'SY-05',-51,1571,-185,6);
 // small recessed side indicators; the central chest badge is added once below.
 light(body,X(195,1487,-104),X(173,1449,-125),4);
 light(body,X(190,1481,-113),X(171,1451,-132),2.1,optics);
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
 panel(body,[[156,1609,-63],[198,1656,-35],[252,1646,19],[285,1598,74],[240,1555,91],[174,1551,51]],X(.28,1,.08),24,6,edge);
 panel(u,[[182,1611,-67],[235,1687,-61],[334,1675,-13],[400,1622,45],[413,1555,56],[367,1501,32],[276,1515,-69]],X(.36,1,-.28),38,8);
 panel(u,[[205,1609,-87],[248,1655,-93],[332,1647,-92],[382,1582,-85],[373,1512,-77],[324,1494,-96],[269,1509,-108]],front,40,8);
 panel(u,[[233,1604,-113],[270,1626,-124],[339,1608,-117],[363,1567,-107],[343,1524,-112],[270,1524,-121]],front,12,4,edge);
 panel(u,[[340,1618,-82],[397,1584,22],[393,1513,70],[347,1475,26],[334,1517,-63]],side,28,12,edge);
 if(s===1)badge(u,s*296,1572,-131,28);else stencil(u,'N-08',s*252,1588,-134,4.7);bolt(u,X(253,1600,-127));bolt(u,X(342,1532,-120));
 panel(u,[[334,1659,-28],[388,1639,8],[412,1592,43],[395,1559,75],[361,1583,25]],side,15,4);
 for(let j=0;j<3;j++)box(u,dark,[5,9,38],X(406-j*6,1596+j*15,30),[.20,0,s*.10],1);
 cable(u,[X(253,1555,94),X(296,1528,121),X(327,1453,114),X(324,1415,77)],7);

 panel(u,[[234,1485,-52],[299,1513,-67],[353,1477,-57],[371,1408,-23],[359,1347,-29],[315,1315,-43],[272,1369,-57]],front,54,8);
 panel(u,[[271,1477,-76],[321,1491,-78],[353,1446,-55],[343,1391,-51],[299,1381,-73],[283,1425,-75]],front,12,5,edge);
 panel(u,[[290,1376,-64],[346,1380,-45],[355,1330,-29],[323,1308,-48]],front,13,4);
 panel(u,[[309,1493,22],[360,1449,66],[376,1351,74],[338,1328,20]],side,25,11);
 cable(u,[X(256,1500,52),X(282,1414,93),X(328,1325,89),X(353,1279,55)],8);
 light(u,X(320,1442,-80),X(339,1386,-58),6);light(u,X(320,1442,-84),X(339,1386,-62),2.8,optics);
 axle(l,E,53,47,s);rod(l,dark,E,W,53,42);panel(l,[[307,1280,-3],[352,1290,-15],[391,1261,0],[378,1219,-2],[325,1213,-19]],front,24,5,edge);
 panel(l,[[286,1224,-33],[344,1263,-35],[402,1227,-31],[430,1155,-43],[413,1010,-78],[354,984,-72],[327,1084,-65]],front,45,7);
 panel(l,[[314,1230,-55],[369,1236,-62],[411,1191,-46],[411,1133,-58],[343,1116,-81]],front,15,5,edge);
 panel(l,[[337,1103,-83],[406,1124,-76],[413,1040,-80],[386,1001,-90],[350,1015,-88]],front,13,5);
 panel(l,[[390,1223,4],[420,1198,42],[426,1084,32],[409,1003,-14],[393,1056,-52]],side,25,9);
 panel(l,[[317,1184,77],[380,1200,83],[412,1088,64],[370,1033,28]],back,25,8,edge);
 panel(l,[[340,1197,-52],[391,1185,-47],[400,1136,-59],[365,1098,-71],[345,1127,-64]],front,11,7,edge);
 rod(l,servo,X(327,1204,37),X(350,1004,0),14,10);light(l,X(379,1200,-68),X(391,1140,-77),5);light(l,X(379,1200,-71),X(391,1140,-80),2.4,optics);
 light(l,X(385,1086,-92),X(380,1026,-94),5);light(l,X(385,1086,-95),X(380,1026,-97),2.3,optics);
 bolt(l,X(356,1206,-40));bolt(l,X(386,1045,-84));rod(l,dark,X(380,1020,-9),W,36,35);
 const hand=(x,y,z)=>[W[0]+x,W[1]+y,W[2]+z];
 rod(f,dark,W,hand(0,0,-52),32,26);
 plate(f,[hand(s*17,27,6),hand(s*31,24,-42),hand(s*29,-15,-64),hand(s*20,-28,-5)],side,19,6);
 for(let k=0;k<4;k++){const h=(k-1.5)*15;const chain=s===1?[hand(2,h,-25),hand(-7,h,-59),hand(-42,h,-62),hand(-56,h,-38)]:[hand(-4,-16,h-25),hand(22,-28,h-25),hand(57,-19,h-25),hand(68,6,h-25)];for(let j=0;j<3;j++)rod(f,j===1?servo:dark,chain[j],chain[j+1],9-j,7-j);}
 if(fine)for(let k=0;k<4;k++){const h=(k-1.5)*15;const p=hand(s*30,h,-39);rod(f,edge,p,hand(s*30,h,-53),6,5);}
 rod(f,servo,hand(0,21,0),hand(-s*36,30,-15),11,9);rod(f,dark,hand(-s*36,30,-15),hand(-s*49,15,-42),9,5);
 // Tactical belt and modular pouches, with defined rim, clasp and latch.
 panel(hips,[[69,1094,-65],[159,1107,-21],[218,1069,44],[192,1014,21],[133,1021,-89]],oblique,30,8,edge);
 for(let j=0;j<3;j++){const x=70+j*57,z=-155+j*21;box(hips,dark,[54,92,56],X(x,1047,z),[0,s*.14,0]);box(hips,shell,[49,40,9],X(x,1075,z-29),[0,s*.14,0]);box(hips,edge,[42,44,7],X(x,1033,z-30),[0,s*.14,0]);box(hips,servo,[12,20,5],X(x,1050,z-34),[0,0,0],1);}
 panel(hips,[[124,1068,22],[187,1104,54],[239,1047,53],[228,941,18],[185,926,-28],[144,1004,-21]],side,26,7,edge);
 // Human-proportioned forward knee, broad lower leg and solid segmented boots.
 const H=X(147,1007,8),K=X(178,552,-67),A=X(205,139,14);
 const thigh=boneAt('leg-'+s+'-hip',metres(H),pelvis),shin=boneAt('leg-'+s+'-knee',metres(K),thigh),foot=boneAt('leg-'+s+'-ankle',metres(A),shin);
 legRig.push({upper:thigh,lower:shin,foot,side:s,hip:metres(H),knee:metres(K),ankle:metres(A)});
 const v=assembly(thigh),c=assembly(shin),b=assembly(foot);axle(v,H,78,62,s);rod(v,dark,H,K,73,55);
 rod(v,servo,X(195,947,75),X(215,611,15),23,15);
 cable(v,[X(96,979,37),X(73,884,75),X(100,771,70),X(143,621,13)],10);
 panel(v,[[59,960,-57],[142,1001,-87],[233,976,-77],[277,904,-69],[278,760,-99],[224,630,-130],[122,650,-125],[83,794,-102]],front,45,8,edge);
 panel(v,[[82,950,-89],[146,982,-105],[229,953,-91],[256,897,-95],[244,817,-121],[149,797,-137],[102,830,-119]],front,23,6);
 panel(v,[[101,816,-124],[149,788,-142],[243,807,-124],[258,750,-117],[223,673,-137],[158,660,-143],[129,713,-132]],front,23,6);
 panel(v,[[146,662,-142],[219,674,-134],[215,619,-122],[176,593,-128],[141,627,-139]],front,18,6,edge);
 panel(v,[[230,981,-48],[277,939,14],[298,818,40],[283,708,-27],[252,665,-100],[237,767,-115]],side,31,9);
 panel(v,[[278,937,-18],[305,892,10],[312,814,16],[295,764,-18],[277,792,-42]],side,17,4,edge);
 box(v,dark,[36,152,69],X(300,849,13),[.15,0,-s*.05],5);
 panel(v,[[318,923,-20],[323,912,40],[321,788,40],[311,778,-13]],side,10,4);
 panel(v,[[83,873,55],[151,929,104],[229,886,95],[247,712,67],[174,652,35],[114,743,74]],back,34,11,edge);
 panel(v,[[220,916,-69],[269,889,-53],[266,815,-78],[235,780,-98]],oblique,16,8,edge);
 light(v,X(263,899,-101),X(271,822,-113),6);light(v,X(266,899,-104),X(274,822,-116),2.8,optics);
 bolt(v,X(127,946,-89));bolt(v,X(219,935,-82));bolt(v,X(200,673,-142));
 if(s===1)stencil(v,'N-08',s*215,902,-133,7);
 axle(c,K,69,64,s);rod(c,dark,K,A,69,51);rod(c,servo,X(135,509,-10),X(176,164,50),20,15);
 panel(c,[[112,579,-118],[176,617,-137],[246,578,-123],[251,523,-133],[222,491,-125],[139,495,-121]],front,28,6,edge);
 panel(c,[[141,569,-148],[180,590,-158],[226,567,-144],[230,527,-151],[196,506,-150],[145,528,-143]],front,12,5);
 bolt(c,X(159,564,-156));bolt(c,X(213,540,-154));
 panel(c,[[232,574,-92],[258,568,-56],[269,517,-35],[245,473,-56],[226,492,-104]],side,13,4,edge);

 panel(c,[[110,487,-103],[184,515,-119],[259,484,-103],[281,386,-83],[267,208,-52],[228,153,-64],[151,183,-69],[136,354,-96]],front,42,8,edge);
 panel(c,[[115,475,-116],[174,490,-135],[193,423,-139],[175,252,-104],[153,198,-84],[137,346,-117]],front,23,6);
 panel(c,[[205,484,-131],[255,466,-117],[271,388,-103],[252,229,-73],[225,186,-80],[205,247,-116],[222,382,-135]],front,23,6);
 // Narrow central longitudinal recess plus the lower cap, not one flat shield.
 panel(c,[[177,442,-139],[203,462,-144],[221,406,-135],[201,266,-110],[185,248,-108]],front,8,3,dark);
 panel(c,[[155,248,-107],[193,263,-122],[249,239,-81],[244,190,-72],[217,153,-77],[171,171,-86]],front,18,4);
 panel(c,[[252,463,-51],[280,430,23],[292,331,72],[253,184,47],[229,176,-33],[244,358,-54]],side,33,12);
 panel(c,[[127,467,20],[213,475,42],[264,412,81],[246,265,90],[213,191,70],[158,263,58]],back,33,8,edge);
 
 light(c,X(255,445,-125),X(271,410,-112),4.8);
 for(let j=0;j<3;j++){const y=340-j*35;panel(c,[[259,y+23,-42],[284,y+11,-16],[279,y-7,1],[259,y-7,-39]],side,7,3,edge);}
 bolt(c,X(165,310,-119));bolt(c,X(232,360,-125));
bolt(c,X(170,443,-111));bolt(c,X(220,210,-60));
 axle(b,A,47,58,s);rod(b,dark,A,X(205,54,-38),51,52);
 box(b,dark,[170,27,269],X(205,16,-56),[0,s*.065,0],5);
 panel(b,[[125,108,-26],[205,151,-23],[285,110,-26],[294,65,-109],[280,39,-171],[137,39,-170],[117,66,-103]],front,38,8,edge);
 panel(b,[[142,96,-59],[205,130,-55],[270,96,-62],[276,58,-126],[257,47,-150],[151,47,-149],[135,65,-117]],front,20,6);
 for(let j=-1;j<=1;j++){const x=205+j*49;panel(b,[[x-23,65,-105],[x+23,65,-105],[x+25,43,-188],[x+19,22,-199],[x-19,22,-199],[x-25,43,-188]],[0,1,-.55],14,9,j===0?shell:edge);}
 panel(b,[[151,89,51],[257,89,51],[272,22,82],[142,22,82]],back,24,8);
 }
 // The reference places the strongest red identifier at the sternum.
 plate(body,[[-58,1615,-157],[0,1638,-171],[58,1615,-157],[48,1535,-184],[0,1497,-191],[-48,1535,-184]],front,22,7,edge);
 badge(body,0,1587,-197,33);
 plate(body,[[-29,1489,-185],[29,1489,-185],[40,1444,-167],[0,1420,-181],[-40,1444,-167]],front,12,4,dark);
 if(!ranged)return {legRig,armRig,bladeRig:[],groundGun:null,gunSignal:null,sensorAnchor:[.047,1.867],hipHeight:1.007};
 // Long tactical energy rifle. Geometry and projectile origin share one layout.
 const {pivot:p,muzzle:m}=SY05_RIFLE,groundGun=boneAt('aimed-field-rifle',[p.x,p.y,p.z],thorax),gun=assembly(groundGun);
 const G=(x,y,z)=>[p.x*1000+x,p.y*1000+y,z];
 const gp=(mat,size,x,y,z,b=4)=>box(gun,mat,size,G(x,y,z),[0,0,0],b);
 // Closed, angular receiver: avoid the V1 rectangular "bar" silhouette.
 const coreProfile=[[182,-30],[171,37],[98,43],[45,31],[15,45],[-64,53],[-251,47],[-334,31],[-365,15],[-597,19],[-626,-15],[-598,-44],[-347,-42],[-320,-66],[-235,-68],[-211,-42],[-68,-46],[22,-59],[51,-43],[106,-51],[172,-57]];
 const core=profile(coreProfile.map(([z,y])=>[z*.001,y*.001]),.079,.004);
 core.translate(p.x,p.y,0);gun.add(core,dark);
 // Fixed stock and raised upper receiver, magazine and trigger housing.
 gp(edge,[76,63,94],0,-10,133,4);gp(dark,[72,30,18],0,-8,183,3);
 gp(dark,[43,106,65],13,-78,-109,6);
 const mag=profile([[-270,-52],[-204,-57],[-217,-176],[-266,-183],[-290,-160]].map(([z,y])=>[z*.001,y*.001]),.046,.003);mag.translate(p.x,p.y,0);gun.add(mag,edge);
 gp(servo,[49,12,68],0,-175,-250,2);gp(dark,[63,18,286],0,58,-158,2);
 for(let k=0;k<12;k++)gp(edge,[57,12,10],0,67,-33-k*21,1);
 gp(dark,[45,42,91],0,83,-153,4);gp(shell,[47,36,68],0,88,-154,3);
 light(gun,G(0,87,-193),G(0,87,-195),7);
 rod(gun,dark,G(0,0,-590),G(0,0,m.z*1000),22,17);
 rod(gun,servo,G(0,0,-650),G(0,0,-801),14);
 gp(edge,[53,52,68],0,0,m.z*1000+34,4);
 rod(gun,dark,G(0,0,m.z*1000+8),G(0,0,m.z*1000),17);
 for(const s of [-1,1]){
 const side=(x,y,z)=>G(s*x,y,z);
 plate(gun,[side(41,32,22),side(45,34,-91),side(46,45,-162),side(49,33,-302),side(49,-17,-326),side(43,-37,-222),side(41,-30,-44)],[s,0,0],10,5,shell);
 plate(gun,[side(45,31,-338),side(46,29,-510),side(44,14,-625),side(42,-30,-592),side(48,-29,-360)],[s,0,0],10,4,edge);
 for(let k=0;k<5;k++)gp(dark,[8,26,13],s*49,4,-382-k*40,1);
 for(let k=0;k<5;k++)gp(dark,[7,12,18],s*53,28,-52-k*44,1);
 // The long energy rail is split into red glass and a bright internal filament.
 plate(gun,[side(54,4,-99),side(54,16,-126),side(54,16,-264),side(54,-9,-283),side(54,-11,-115)],[s,0,0],4,1,dark);
 light(gun,G(s*56,3,-120),G(s*56,3,-264),4.8);light(gun,G(s*58,3,-120),G(s*58,3,-264),2.4,optics);
 light(gun,G(s*52,1,-386),G(s*52,1,-590),5);light(gun,G(s*54,1,-386),G(s*54,1,-590),2.5,optics);
 for(let k=0;k<4;k++)bolt(gun,G(s*53,-21,-68-k*58),[s,0,0],3);
 }
 const gunSignal=boneAt('weapon-ready-emitter',[m.x,m.y,m.z],groundGun);
 rod(assembly(gunSignal),glow,G(0,0,m.z*1000+3),G(0,0,m.z*1000),8);
 return {legRig,armRig,bladeRig:[],groundGun,gunSignal,sensorAnchor:[.047,1.867],hipHeight:1.007};
}
